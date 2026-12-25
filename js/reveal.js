// Tirage au sort en plein écran : une carte par joueur, distribuée puis retournée.
// Le résultat est déjà enregistré dans la liste dessous, l'animation ne fait que le montrer.
import { h, icon } from './dom.js';

const OUT = 'cubic-bezier(.16,.84,.3,1)';
let running = [];
let still = false;
// Animations coupées : par l'interrupteur des options, ou par le réglage de l'iPad.
export const setStill = (on) => { still = on; };
export const calm = () => still || matchMedia('(prefers-reduced-motion: reduce)').matches;
export function play(el, frames, opt) {
  const a = el.animate(frames, { fill: 'backwards', ...opt });
  running.push(a);
  return a;
}

// Toucher l'écran pendant l'animation la termine tout de suite.
addEventListener('pointerdown', () => { running.forEach((a) => a.finish()); running = []; }, true);

export function revealCards(players, icons, again) {
  const app = document.getElementById('app');
  const close = () => { stage.remove(); app.inert = false; };
  document.querySelector('.stage')?.remove();
  running = [];

  const list = players.map((p, i) => h('div', { class: 'wcard ' + p.side },
    h('div', { class: 'wback', 'aria-hidden': 'true' }, Array.from({ length: 6 }, () => h('i'))),
    h('div', { class: 'wfront' }, h('small', null, p.name.trim() || 'Joueur ' + (i + 1)), icon(icons[p.side], 16, .9),
      h('b', null, p.wonder), h('span', null, p.side === 'jour' ? 'Jour' : 'Nuit'))));
  const keep = h('button', { type: 'button', class: 'solid', 'data-k': 'keep', onclick: close }, 'Garder ce tirage');
  const stage = h('div', { class: 'stage', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Résultat du tirage' },
    h('div', { class: 'deal' }, list),
    h('div', { class: 'stage-bar' }, h('button', { type: 'button', class: 'ghost', 'data-k': 'again', onclick: again }, 'Relancer'), keep));
  document.body.append(stage);
  app.inert = true;
  keep.focus({ preventScroll: true });
  if (calm()) return;

  const all = stage.getBoundingClientRect();
  list.forEach((card, i) => {
    const r = card.getBoundingClientRect(), dx = all.width / 2 - r.left - r.width / 2, dy = all.height - r.top;
    play(card, [{ transform: `translate(${dx}px,${dy}px) rotate(${(i - players.length / 2) * 6}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: i * 70, duration: 420, easing: OUT });
    const at = 420 + players.length * 70 + i * 230;
    play(card.children[0], [{ transform: 'perspective(900px) rotateY(0)' }, { transform: 'perspective(900px) rotateY(90deg)' }], { delay: at, duration: 180, easing: 'ease-in' });
    play(card.children[1], [{ transform: 'perspective(900px) rotateY(-90deg)' }, { transform: 'perspective(900px) rotateY(0)' }], { delay: at + 180, duration: 340, easing: OUT });
  });
}
