// Règles de calcul. Aucun affichage ici : ce fichier est testé seul (tests/score.test.js).

export const EXTENSIONS = {
  leaders: { name: 'Leaders', adds: 'Ajoute la ligne Leaders' },
  cities: { name: 'Cities', adds: 'Ajoute les cartes noires et les dettes' },
  armada: { name: 'Armada', adds: 'Ajoute les conflits navals et les îles' },
  edifice: { name: 'Edifice', adds: 'Ajoute les dettes des édifices ratés' }
};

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

// Détail, totaux et classement. À égalité de points, le plus de pièces l'emporte ;
// à égalité de pièces aussi, le rang est partagé.
export function results(game) {
  const cats = activeCategories(game.extensions).map((c) => c.id);
  const coins = game.players.map((_, p) => game.entries.coin[p] || 0);
  const detail = game.players.map((_, p) =>
    Object.fromEntries(cats.map((c) => [c, cellPoints(game, c, p)])));
  const totals = detail.map((d) => cats.reduce((sum, c) => sum + (d[c] || 0), 0));
  const ranks = totals.map((t, p) =>
    1 + totals.filter((u, q) => u > t || (u === t && coins[q] > coins[p])).length);
  const winners = ranks.flatMap((r, p) => (r === 1 ? [p] : []));
  const empty = detail.reduce((n, d) => n + cats.filter((c) => d[c] === null).length, 0);
  const tieBroken = winners.length === 1 && totals.filter((t) => t === totals[winners[0]]).length > 1;
  return { detail, totals, ranks, winners, empty, started: empty < cats.length * totals.length, tieBroken };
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
