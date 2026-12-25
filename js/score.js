// Règles de calcul. Aucun affichage ici : ce fichier est testé seul (tests/score.test.js).

export const EXTENSIONS = {
  leaders: { name: 'Leaders', adds: 'Ajoute la ligne Leaders' },
  cities: { name: 'Cities', adds: 'Ajoute les cartes noires et les dettes' },
  armada: { name: 'Armada', adds: 'Ajoute les conflits navals et les îles' },
  edifice: { name: 'Edifice', adds: 'Ajoute les dettes des édifices ratés' }
};

// Merveilles : une Merveille avec `ext` vient de la boîte de cette extension.
export const WONDERS = [
  ...['Alexandrie', 'Babylone', 'Éphèse', 'Gizeh', 'Halicarnasse', 'Olympie', 'Rhodes'].map((name) => ({ name })),
  { name: 'Abou Simbel', ext: 'leaders' }, { name: 'Byzance', ext: 'cities' }, { name: 'Carthage', ext: 'edifice' },
  { name: 'Pétra', ext: 'cities' }, { name: 'Rome', ext: 'leaders' }, { name: 'Syracuse', ext: 'armada' }, { name: 'Ur', ext: 'edifice' }
];

function shuffle(list, random = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Tire `count` Merveilles différentes, avec leur face, parmi celles des extensions activées. `taken` : déjà attribuées.
export function drawWonders(count, extensions, taken = [], random = Math.random) {
  const pool = WONDERS.filter((w) => (!w.ext || extensions.includes(w.ext)) && !taken.includes(w.name));
  return shuffle(pool, random).slice(0, count).map((w) => ({ wonder: w.name, side: random() < 0.5 ? 'jour' : 'nuit' }));
}

// Une catégorie avec `ext` n'apparaît que si l'une de ces extensions est activée.
export const CATEGORIES = [
  { id: 'mil', label: 'Conflits militaires' },
  { id: 'coin', label: 'Trésor' },
  { id: 'won', label: 'Merveille' },
  { id: 'blue', label: 'Cartes bleues' },
  { id: 'yel', label: 'Cartes jaunes' },
  { id: 'gui', label: 'Cartes violettes' },
  { id: 'sci', label: 'Science' },
  { id: 'lead', label: 'Leaders', ext: ['leaders'] },
  { id: 'blk', label: 'Cartes noires', ext: ['cities'] },
  { id: 'debt', label: 'Dettes', ext: ['cities', 'edifice'] },
  { id: 'nav', label: 'Conflits navals', ext: ['armada'] },
  { id: 'isl', label: 'Îles', ext: ['armada'] }
];

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 7;
export const MAX_SYMBOLS = 15; // Cities et Armada permettent de dépasser 9 symboles identiques

// Jetons militaires : [victoires Âge I, Âge II, Âge III, défaites].
export const TOKEN_VALUES = [1, 3, 5, -1];
export const tokenPoints = (tokens) => tokens.reduce((sum, n, i) => sum + n * TOKEN_VALUES[i], 0);

export function activeCategories(extensions) {
  return CATEGORIES.filter((c) => !c.ext || c.ext.some((e) => extensions.includes(e)));
}

// Science : [compas, engrenages, tablettes, au choix].
// Essaie toutes les façons de placer les symboles « au choix » et garde la meilleure.
export function bestScience([compass, gear, tablet, wild]) {
  let top = null;
  for (let a = 0; a <= wild; a++) {
    for (let b = 0; b <= wild - a; b++) {
      const add = [a, b, wild - a - b];
      const n = [compass + add[0], gear + add[1], tablet + add[2]];
      const squares = n.reduce((sum, x) => sum + x * x, 0);
      const sets = Math.min(...n);
      const points = squares + sets * 7;
      if (!top || points > top.points) top = { points, squares, sets, n, add };
    }
  }
  return top;
}

// Points d'une case, ou null si elle n'est pas remplie.
export function cellPoints(game, cat, p) {
  const raw = game.entries[cat][p];
  if (raw === null) return null;
  if (cat === 'sci') return bestScience(raw).points;
  if (cat === 'coin') return Math.floor(raw / 3);
  return raw;
}

// Mode équipes (livrets Cities et Armada) : à 4 ou 6, par paires de voisins dans l'ordre de la liste.
export const canTeam = (count, extensions) => (count === 4 || count === 6) && (extensions.includes('cities') || extensions.includes('armada'));

// Détail, totaux et classement. À égalité de points, le plus de pièces l'emporte ;
// à égalité de pièces aussi, le rang est partagé. En équipes, `sums` additionne les deux équipiers
// et décide du classement ; `totals` reste le score de chacun.
export function results(game) {
  const cats = activeCategories(game.extensions).map((c) => c.id);
  const coins = game.players.map((_, p) => game.entries.coin[p] || 0);
  const detail = game.players.map((_, p) =>
    Object.fromEntries(cats.map((c) => [c, cellPoints(game, c, p)])));
  const totals = detail.map((d) => cats.reduce((sum, c) => sum + (d[c] || 0), 0));
  const size = game.teams ? 2 : 1;
  const pool = (a) => a.map((_, p) => a.slice(p - (p % size), p - (p % size) + size).reduce((x, y) => x + y, 0));
  const sums = pool(totals), purse = pool(coins);
  const ranks = sums.map((t, p) =>
    1 + sums.filter((u, q) => u > t || (u === t && purse[q] > purse[p])).length / size);
  const winners = ranks.flatMap((r, p) => (r === 1 ? [p] : []));
  const empty = detail.reduce((n, d) => n + cats.filter((c) => d[c] === null).length, 0);
  const score = sums[winners[0]];
  const tieBroken = winners.length === size && sums.filter((t) => t === score).length > size;
  return { detail, totals, sums, score, ranks, winners, empty, started: empty < cats.length * totals.length, tieBroken };
}

// Pour l'écran de fin. Une entrée par joueur, ou par équipe, dans l'ordre du classement.
// best : la catégorie où l'entrée dépasse le plus la moyenne des autres (absente si elle n'en dépasse aucune).
// edge : la catégorie où l'unique vainqueur a creusé le plus grand écart avec le 2e.
export function podium(game) {
  const r = results(game), size = game.teams ? 2 : 1, cats = Object.keys(r.detail[0]);
  const all = [];
  for (let p = 0; p < game.players.length; p += size) {
    const members = Array.from({ length: size }, (_, i) => p + i);
    all.push({ members, rank: r.ranks[p], score: r.sums[p], points: Object.fromEntries(cats.map((c) => [c, members.reduce((n, m) => n + (r.detail[m][c] || 0), 0)])) });
  }
  const top = (gap) => cats.map((cat) => ({ cat, gap: gap(cat) })).reduce((a, b) => (b.gap > a.gap ? b : a));
  for (const e of all) {
    const rest = all.filter((x) => x !== e);
    const t = top((c) => e.points[c] - rest.reduce((n, x) => n + x.points[c], 0) / rest.length);
    e.best = t.gap > 0 ? { cat: t.cat, points: e.points[t.cat] } : null;
  }
  const list = all.sort((a, b) => a.rank - b.rank);
  let edge = null;
  if (list[1].rank > 1 && !r.tieBroken) {
    const { cat } = top((c) => list[0].points[c] - list[1].points[c]);
    edge = { cat, mine: list[0].points[cat], theirs: list[1].points[cat] };
  }
  return { list, edge, tieBroken: r.tieBroken };
}

// Vrai si le score dépasse tous ceux que ce joueur a faits avant (au moins une partie plus ancienne).
export function isRecord(games, game, p) {
  const key = nameKey(game.players[p].name), mine = results(game).totals[p];
  const past = games.filter((g) => g.finished && g.id !== game.id && g.date < game.date)
    .flatMap((g) => g.players.flatMap((pl, i) => (nameKey(pl.name) === key ? [results(g).totals[i]] : [])));
  return past.length > 0 && mine > Math.max(...past);
}

export const nameKey = (name) => name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('fr');

// Palmarès : une ligne par joueur, calculée à partir des parties terminées.
export function leaderboard(games) {
  const byName = new Map();
  for (const g of [...games].sort((a, b) => a.date.localeCompare(b.date))) {
    const r = results(g);
    g.players.forEach((pl, p) => {
      const key = nameKey(pl.name);
      const row = byName.get(key) || { name: pl.name, games: 0, wins: 0, sum: 0, best: -Infinity };
      row.name = pl.name;
      row.games += 1;
      row.wins += r.ranks[p] === 1 ? 1 : 0;
      row.sum += r.totals[p];
      row.best = Math.max(row.best, r.totals[p]);
      byName.set(key, row);
    });
  }
  return [...byName.values()]
    .map((r) => ({ ...r, rate: Math.round((100 * r.wins) / r.games), average: Math.round(r.sum / r.games) }))
    .sort((a, b) => b.wins - a.wins || b.rate - a.rate || b.average - a.average || a.name.localeCompare(b.name, 'fr'));
}
