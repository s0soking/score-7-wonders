// Animations de navigation, sur des motifs antiques dessinés pour l'app. Courtes, et jamais pendant la saisie.
import { h } from './dom.js';
import { calm, play } from './reveal.js';

const OUT = 'cubic-bezier(.2,.8,.2,1)', NS = 'http://www.w3.org/2000/svg';

function layer(name, ...kids) {
  document.querySelectorAll('.motion').forEach((e) => e.remove());
  const e = h('div', { class: 'motion ' + name, 'aria-hidden': 'true' }, kids);
  document.body.append(e);
  return e;
}
// Retire le calque quand toutes ses animations sont finies, même si on les a écourtées en touchant l'écran.
const clear = (e, anims) => Promise.allSettled(anims.map((a) => a.finished)).then(() => e.remove());

function svg(width, height, d, w) {
  const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  for (const [k, v] of Object.entries({ viewBox: `0 0 ${width} ${height}`, width, height })) s.setAttribute(k, v);
  for (const [k, v] of Object.entries({ d, fill: 'none', stroke: 'currentColor', 'stroke-width': w })) p.setAttribute(k, v);
  s.append(p);
  return s;
}
// Méandre : un motif de 20 px répété sur toute la largeur.
const meander = (width) => svg(width, 14, Array.from({ length: Math.ceil(width / 20) }, (_, i) => `M${i * 20} 12.500h16v-11h-11v7h5.500v-3`).join('') + `M0 12.500h${width}`, 1.6);

// À l'ouverture de l'app : deux colonnes s'écartent.
export function opening() {
  if (calm()) return;
  const door = (side) => h('div', { class: 'door ' + side }, h('div', { class: 'column' }, h('i'), h('b'), h('i')));
  const left = door('left'), right = door('right'), e = layer('m-colonnes', left, right), easing = 'cubic-bezier(.6,0,.3,1)';
  clear(e, [[left, -101], [right, 101]].map(([d, x]) => play(d, [{ transform: 'none' }, { transform: `translateX(${x}%)` }], { duration: 1000, easing, fill: 'both' })));
}
// Entre deux écrans : des carreaux couvrent la page et s'effacent en diagonale.
export function mosaic() {
  if (calm()) return;
  const size = Math.ceil(Math.max(innerWidth, innerHeight) / 11), cols = Math.ceil(innerWidth / size), rows = Math.ceil(innerHeight / size);
  const tints = ['#1E1E21', '#26262A', '#1A1A1D', '#2B2B30', '#4A3D2A', '#1E4352'];
  const tiles = Array.from({ length: cols * rows }, (_, i) => h('i', { style: { background: tints[Math.floor(Math.abs(Math.sin((i % cols) * 12.9 + Math.floor(i / cols) * 78.2) * 437.5) % 1 * tints.length)] } }));
  const e = layer('m-mosaique', tiles);
  e.style.gridTemplateColumns = `repeat(${cols},${size}px)`;
  e.style.gridAutoRows = size + 'px';
  clear(e, tiles.map((t, i) => play(t, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.55)' }], { duration: 230, delay: ((i % cols) + Math.floor(i / cols)) * 14, easing: 'ease-in', fill: 'both' })));
}

// Changement d'Âge : le nom apparaît gravé sur une dalle.
export function carve(title) {
  if (calm()) return;
  const text = h('b', null, title), width = 260, slab = h('div', { class: 'slab' }, meander(width), text, meander(width)), e = layer('m-carve', slab);
  clear(e, [
    play(e, [{ opacity: 0 }, { opacity: 1, offset: .14 }, { opacity: 1, offset: .78 }, { opacity: 0 }], { duration: 1250, fill: 'both' }),
    play(slab, [{ transform: 'scale(1.1)' }, { transform: 'none' }], { duration: 260, easing: OUT }),
    play(text, [{ clipPath: 'inset(-10% 100% -10% 0)' }, { clipPath: 'inset(-10% 0 -10% 0)' }], { delay: 160, duration: 480, easing: 'ease-out' })
  ]);
}

// Règles : le repère glisse d'un chapitre à l'autre et le texte suit.
export function section(nav, from, text) {
  if (calm()) return;
  const now = nav?.querySelector('[aria-current]');
  if (now && from) {
    const a = now.getBoundingClientRect(), mark = h('span', { class: 'glide', 'aria-hidden': 'true' });
    Object.assign(mark.style, { left: now.offsetLeft + 'px', top: now.offsetTop + 'px', width: a.width + 'px', height: a.height + 'px' });
    nav.append(mark);
    now.classList.add('gliding');
    play(mark, [{ transform: `translate(${from.left - a.left}px,${from.top - a.top}px)`, width: from.width + 'px' }, { transform: 'none', width: a.width + 'px' }], { duration: 260, easing: OUT })
      .finished.finally(() => { mark.remove(); now.classList.remove('gliding'); });
  }
  if (text) play(text, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: OUT });
}
