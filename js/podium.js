// Écran de fin : podium, ce qui a fait la différence, et le point fort de chacun.
import { h, icon } from './dom.js';
import { play, calm } from './reveal.js';

const OUT = 'cubic-bezier(.16,.84,.3,1)';
const COLORS = ['#A9474E', '#B4945A', '#4F7BC4', '#B9932B', '#8E64BA', '#43946F'];

// `list` : une entrée par joueur ou par équipe, déjà classée. `buttons` : [texte, action, style].
export function showPodium({ title, reason, list, buttons }) {
  const app = document.getElementById('app');
  const onStep = list.slice(0, Math.max(3, list.filter((e) => e.rank === 1).length)), rest = list.slice(onStep.length);
  const place = (n, team) => (n === 1 ? (team ? '1re' : '1er') : n + 'e');
  const close = (act) => { stage.remove(); app.inert = false; act(); };

  // Ordre classique : 2e à gauche, 1er au centre, 3e à droite.
  const order = onStep.length === 3 ? [onStep[1], onStep[0], onStep[2]] : onStep;
  const steps = order.map((e) => h('div', { class: 'step r' + Math.min(e.rank, 3), 'data-rank': e.rank },
    h('div', { class: 'on' },
      e.record && h('div', { class: 'record' }, 'Record personnel'),
      h('b', null, e.name),
      h('small', null, e.detail, e.icon && icon(e.icon, 16, 1.5)),
      e.best && h('div', { class: 'c-' + e.best.id }, h('span', { class: 'strong' }, `${e.best.label} ${e.best.points}`))),
    h('div', { class: 'block' }, h('span', null, e.score), h('small', null, place(e.rank, e.team)))));

  const stage = h('div', { class: 'stage finish', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Résultat de la partie' },
    h('div', { class: 'headline' }, h('h1', null, title), reason && h('p', null, reason)),
    h('div', { class: 'podium' }, steps),
    rest.length > 0 && h('div', { class: 'others' }, rest.map((e) => h('div', { class: 'other' },
      h('small', null, place(e.rank, e.team)), h('span', null, h('b', null, e.name), e.best && h('small', null, `${e.best.label} ${e.best.points}`)), h('b', { class: 'pts' }, e.score)))),
    h('div', { class: 'stage-bar' }, buttons.map(([label, act, kind]) => h('button', { type: 'button', class: kind || 'ghost', 'data-k': 'p-' + label, onclick: () => close(act) }, label))));
  document.querySelector('.stage')?.remove();
  document.body.append(stage);
  app.inert = true;
  stage.querySelector('.solid')?.focus({ preventScroll: true });
  if (calm()) return;

  // Les marches montent de la dernière à la première.
  let end = 0;
  for (const el of steps) {
    const at = 150 + (3 - Math.min(+el.dataset.rank, 3)) * 520, first = el.dataset.rank === '1';
    play(el.lastChild, [{ transform: 'scaleY(0)' }, { transform: 'none' }], { delay: at, duration: 520, easing: OUT });
    play(el.firstChild, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { delay: at + 300, duration: 380, easing: OUT });
    if (first) end = at + 420;
  }
  for (const el of [stage.querySelector('.headline'), stage.querySelector('.others')]) if (el) play(el, [{ opacity: 0 }, { opacity: 1 }], { delay: end, duration: 420 });

  const paper = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  stage.prepend(paper);
  for (let i = 0; i < 48; i++) {
    const bit = h('i', { style: { background: COLORS[i % COLORS.length], left: Math.random() * 100 + '%' } });
    paper.append(bit);
    const drift = (Math.random() - .5) * 160;
    const a = play(bit, [{ transform: 'translateY(-30px)', opacity: 1 }, { transform: `translate(${drift}px,105vh) rotate(${(Math.random() - .5) * 1400}deg)`, opacity: .9 }],
      { delay: end + Math.random() * 700, duration: 1500 + Math.random() * 1100, easing: 'cubic-bezier(.3,.2,.7,1)' });
    a.onfinish = () => bit.remove();
  }
}
