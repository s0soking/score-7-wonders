// Placement autour de la table. L'ordre des places suit le sens des aiguilles d'une montre, vu de dessus :
// la place suivante est donc le voisin de gauche.
import { h, openDialog } from './dom.js';

// Position d'une place, en pourcentage du dessin. La première est en bas.
export function seatPosition(i, count) {
  const a = (2 * Math.PI * i) / count;
  return { x: 50 - 40 * Math.sin(a), y: 50 + 36 * Math.cos(a) };
}

// Touche une place : la choisit, ou échange avec celle d'un joueur déjà choisi.
export function tapSeat({ seats, sel }, i) {
  if (sel === i) return { seats, sel: null };
  if (sel === null || !seats[sel]) return { seats, sel: i };
  const next = [...seats];
  [next[sel], next[i]] = [next[i], next[sel]];
  return { seats: next, sel: null };
}

// Touche un nom : l'assoit à la place choisie, sinon à la première place vide. Passe ensuite à la place vide suivante.
export function sit({ seats, sel }, who) {
  const at = sel ?? seats.indexOf(null), n = seats.length;
  if (at < 0) return { seats, sel };
  const next = [...seats];
  next[at] = who;
  const free = Array.from({ length: n }, (_, k) => (at + 1 + k) % n).find((k) => next[k] === null);
  return { seats: next, sel: free ?? null };
}

// `players` : { name, wonder, seated }. `done` reçoit les joueurs dans l'ordre de la table.
export function openSeats(players, team, done) {
  const label = (p) => p.name.trim() || 'Joueur ' + (players.indexOf(p) + 1);
  let state = { seats: players.map((p) => (p.seated ? p : null)), sel: null };
  state.sel = state.seats.includes(null) ? state.seats.indexOf(null) : null;
  const board = h('div', { class: 'board' }), names = h('div', { class: 'chips' }), error = h('p', { role: 'alert' });
  const hint = h('p', { class: 'hint-seat', role: 'status' });
  const set = (s) => { state = s; error.textContent = ''; draw(); };

  function draw() {
    const { seats, sel } = state, n = seats.length, key = document.activeElement?.dataset?.k;
    const left = players.filter((p) => !seats.includes(p));
    hint.textContent = sel !== null && seats[sel] ? `Touche la nouvelle place de ${label(seats[sel])}`
      : left.length ? 'Qui est assis à la place entourée ?' : 'Tout le monde est placé';
    if (sel === null && left.length) hint.textContent = 'Touche une place vide';
    board.replaceChildren(h('div', { class: 'tabletop' }, hint), ...seats.map((p, i) => {
      const { x, y } = seatPosition(i, n);
      return h('button', { type: 'button', 'data-k': 'seat' + i, style: { left: x + '%', top: y + '%' }, 'aria-pressed': String(sel === i),
        class: 'seat' + (p ? ' taken' : '') + (team ? ' team' + Math.floor(i / 2) : ''),
        'aria-label': `Place ${i + 1}${team ? `, équipe ${Math.floor(i / 2) + 1}` : ''} : ${p ? label(p) : 'vide'}`, onclick: () => set(tapSeat(state, i)) },
      p ? h('b', null, label(p)) : h('span', null, String(i + 1)), team && h('small', null, 'Équipe ' + (Math.floor(i / 2) + 1)));
    }));
    names.replaceChildren(...left.map((p) => h('button', { type: 'button', class: 'chip', 'data-k': 'sit' + players.indexOf(p), onclick: () => set(sit(state, p)) }, label(p))),
      ...(left.length ? [] : [h('button', { type: 'button', class: 'chip', 'data-k': 'clear', onclick: () => set({ seats: seats.map(() => null), sel: 0 }) }, 'Tout recommencer')]));
    if (key) d?.querySelector(`[data-k="${key}"]`)?.focus();
  }

  let d;
  draw();
  d = openDialog('Qui est assis où ?', h('div', null,
    h('p', null, team ? 'La table vue de dessus. Les équipiers sont côte à côte, de la même couleur.' : 'La table vue de dessus. Touche les noms en tournant autour de la table.'), board, names, error), [
    { label: 'Valider les places', kind: 'solid', act: () => {
      const left = state.seats.filter((p) => !p).length;
      if (left) { error.textContent = left > 1 ? `Il reste ${left} joueurs à placer.` : 'Il reste 1 joueur à placer.'; return false; }
      done(state.seats);
    } },
    { label: 'Annuler' }
  ]);
  d.classList.add('wide', 'seating');
}
