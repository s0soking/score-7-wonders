// Photos personnelles des fiches d'effets. Prises par l'utilisateur, elles restent dans IndexedDB : ni envoi, ni export.
import { h, icon, openDialog } from './dom.js';
import { loadCardPhotos, saveCardPhoto } from './store.js';

const CAMERA = 'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.500 3.500 0 1 0 0 7a3.500 3.500 0 0 0 0-7';

// Réduit une image avant de l'enregistrer.
export async function shrink(file, max = 1600) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = h('canvas', { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8);
  } finally { URL.revokeObjectURL(url); }
}

let cache = null;
const slots = new Map();

// Bouton d'une fiche : appareil photo tant qu'il n'y a rien, sinon la vignette.
export function photoSlot(key, title) {
  const b = h('button', { type: 'button', class: 'snap', 'data-k': 'ph-' + key, onclick: () => (cache?.get(key) ? view(key, title) : pick(key, title)) });
  slots.set(key, { b, title });
  paint(key);
  if (!cache) loadCardPhotos().then((m) => { cache ??= m; for (const k of slots.keys()) paint(k); });
  return b;
}

function paint(key) {
  const { b, title } = slots.get(key), src = cache?.get(key);
  b.classList.toggle('full', !!src);
  b.setAttribute('aria-label', (src ? 'Voir ma photo : ' : 'Joindre une photo : ') + title);
  b.replaceChildren(src ? h('img', { src, alt: '' }) : icon(CAMERA, 24, 1.6));
}

function pick(key, title) {
  const input = h('input', { type: 'file', accept: 'image/*', onchange: async () => {
    const file = input.files[0];
    if (!file) return;
    try {
      const src = await shrink(file, 1000);
      await saveCardPhoto(key, src);
      (cache ??= new Map()).set(key, src);
      paint(key);
    } catch { openDialog('Photo non enregistrée', h('p', null, 'Cette image n’a pas pu être lue ou enregistrée. Essaie avec une autre photo.'), [{ label: 'Fermer', kind: 'solid' }]); }
  } });
  input.click();
}

function view(key, title) {
  const d = openDialog(title, h('div', { class: 'snap-view' }, h('img', { src: cache.get(key), alt: 'Ma photo : ' + title }), h('p', { class: 'dim' }, 'Ta photo reste sur cet iPad. Elle n’est pas dans l’export.')), [
    { label: 'Fermer', kind: 'solid' },
    { label: 'Changer la photo', act: () => pick(key, title) },
    { label: 'Retirer la photo', act: () => { saveCardPhoto(key, null).then(() => { cache.delete(key); paint(key); }).catch(() => {}); } }
  ]);
  return d;
}
