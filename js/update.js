// Détection des mises à jour. Une nouvelle version se télécharge en fond, puis attend que l'utilisateur touche l'icône.
let reg = null, reloading = false, notify = () => {};

export const updateReady = () => !!(reg?.waiting && navigator.serviceWorker.controller);

function follow(worker) {
  worker?.addEventListener('statechange', () => { if (worker.state === 'installed') notify(); });
}

export async function watchUpdates(onReady) {
  notify = onReady;
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloading) location.reload(); });
  try { reg = await navigator.serviceWorker.register('sw.js'); } catch { return; }
  follow(reg.installing);
  reg.addEventListener('updatefound', () => follow(reg.installing));
  if (updateReady()) notify();
  // L'iPad garde l'app ouverte des jours entiers : on revérifie à chaque retour dans l'app.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
}

export function applyUpdate() {
  if (!reg?.waiting) return location.reload();
  reloading = true;
  reg.waiting.postMessage('activer');
}

export async function checkUpdate() {
  if (!reg) return 'La vérification n’est pas possible ici.';
  if (updateReady()) return 'Une nouvelle version est prête.';
  try { await reg.update(); } catch { return 'Vérification impossible : pas de réseau.'; }
  return reg.installing || reg.waiting ? 'Nouvelle version trouvée, elle se télécharge.' : 'L’app est à jour.';
}
