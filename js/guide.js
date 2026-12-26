// Guide de partie : étapes selon les extensions, et résolution des conflits militaires. Aucun affichage ici.
import { TOKEN_VALUES, MAX_SYMBOLS, tokenPoints } from './score.js';

const ROMAN = ['I', 'II', 'III'];
// Conflits maritimes : jetons du 1er et du 2e selon l'Âge. Le dernier perd 1, 2 ou 3 points.
const NAVAL = [[3, 1], [5, 3], [7, 5]];
export const turns = (ext) => 6 + ext.includes('cities') + ext.includes('armada');

// Chaque étape : clé stable (la position survit à un changement d'extension), titre, résumé, détails.
export function guideSteps(ext) {
  const has = (e) => ext.includes(e), steps = [];
  const add = (key, title, text, more) => steps.push({ key, title, text, more });
  add('setup', 'Mise en place', `Chacun : ${has('leaders') ? '6 pièces, 4 leaders' : '3 pièces'}, ${turns(ext) + 1} cartes`, []);
  if (has('leaders')) add('draft', 'Avant de jouer', 'Choisissez vos 4 leaders', ['Gardez un leader, passez les autres à droite, et recommencez jusqu’à en avoir quatre.', 'Chacun commence avec 6 pièces au lieu de 3.']);
  ROMAN.forEach((r, i) => {
    const n = i + 1, age = 'Âge ' + r, side = i === 1 ? 'droite' : 'gauche', t = turns(ext);
    if (has('leaders')) add('lead' + n, age, 'Jouez un leader', ['Tout le monde choisit en même temps : recruter le leader, l’utiliser pour une étape de Merveille, ou le vendre pour 3 pièces.', i === 2 && 'Le leader qui reste retourne dans la boîte, sauf pour Rome côté Nuit, qui le garde.']);
    add('play' + n, age, `${t} tours, passez à ${side}`, [`Distribuez ${t + 1} cartes à chacun.`, `Après chaque tour, passez votre main à ${side}.`, 'Au dernier tour, jouez une carte et défaussez l’autre.',
      i === 2 && 'C’est l’Âge des guildes, les cartes violettes.', has('edifice') && 'En construisant une étape de Merveille, vous pouvez payer pour participer à l’édifice, une fois par Âge.', has('edifice') && has('armada') && 'Pour une même étape : l’édifice ou la flotte, pas les deux.']);
    if (has('edifice')) add('edi' + n, age, 'Vérifiez l’édifice', ['S’il reste un pion sur la carte, l’édifice échoue : ceux qui n’ont pas participé subissent la pénalité, avant les conflits.', 'Si la pénalité ou la récompense touche des jetons militaires, corrige-les sur la ligne militaire.', `Qui ne peut pas la payer en entier prend une dette de −${[2, 3, 5][i]}.`]);
    add('mil' + n, age, 'Conflits militaires', [`Comparez votre force avec chaque voisin. Victoire : +${TOKEN_VALUES[i]}. Défaite : −1. Égalité : rien.`, has('cities') && 'Qui a un jeton Diplomatie doit l’utiliser, même s’il est le plus fort. Un seul par Âge : les autres attendent le suivant.', has('armada') && 'Un débarquement ajoute un conflit contre le joueur désigné par la carte. Ajoute-le dans « Régler ».', 'Touche « Régler » et indique qui gagne : l’app donne les jetons.']);
    if (has('armada')) add('nav' + n, age, 'Conflits maritimes', [`Comparez la puissance maritime de tous les joueurs. 1er : +${NAVAL[i][0]}. 2e : +${NAVAL[i][1]}. Dernier : −${n}.`, 'Égalité pour la 1re place : chacun prend le jeton du 2e, et personne d’autre n’en gagne. Égalité pour la 2e place : aucun jeton. Tous à égalité : rien.', 'Touche « Régler » et indique la force de chacun : l’app classe et note les points.']);
  });
  add('end', 'Fin de partie', 'Comptez vos points', ['Remplissez la feuille ligne par ligne. Touche le nom d’une catégorie pour savoir comment la compter.', 'Ensuite, touche « Terminer la partie ».']);
  return steps.map((s) => ({ ...s, more: s.more.filter(Boolean) }));
}

// Paires qui s'affrontent, dans l'ordre de la table. Avec Diplomatie, un joueur se retire et ses voisins se font face.
// En équipes, on n'affronte que l'adversaire voisin, pour 2 jetons (1 si l'un des deux a Diplomatie, 0 si les deux).
export function conflictPairs(count, teams, dip = []) {
  if (teams) {
    return Array.from({ length: count / 2 }, (_, k) => [2 * k + 1, (2 * k + 2) % count])
      .map(([a, b]) => ({ a, b, tokens: 2 - dip.includes(a) - dip.includes(b) })).filter((x) => x.tokens > 0);
  }
  const on = Array.from({ length: count }, (_, i) => i).filter((i) => !dip.includes(i));
  if (on.length < 2) return [];
  if (on.length === 2) return [{ a: on[0], b: on[1], tokens: 1 }];
  return on.map((a, i) => ({ a, b: on[(i + 1) % on.length], tokens: 1 }));
}
export const pairKey = ({ a, b }) => a + '-' + b;

// Jetons gagnés pendant un Âge : [victoires, défaites] par joueur. `war.picks` : gagnant de chaque paire, ou -1 pour une égalité.
// `war.boards` (Armada) : débarquements { a, b, w }, un conflit de plus entre a et b. Un seul jeton, même en équipes, et Diplomatie n'y change rien.
export function warTokens(count, teams, war) {
  const got = Array.from({ length: count }, () => [0, 0]);
  if (!war) return got;
  for (const pair of conflictPairs(count, teams, war.dip)) {
    const w = war.picks[pairKey(pair)];
    if (w !== pair.a && w !== pair.b) continue;
    got[w][0] += pair.tokens;
    got[w === pair.a ? pair.b : pair.a][1] += pair.tokens;
  }
  for (const { a, b, w } of war.boards || []) {
    if (w !== a && w !== b) continue;
    got[w][0] += 1;
    got[w === a ? b : a][1] += 1;
  }
  return got;
}

// Enregistre les conflits d'un Âge (0 à 2). Refaire un Âge remplace son résultat, sans toucher aux jetons ajoutés à la main.
export function applyWar(game, age, { picks, dip, boards = [] }) {
  const war = { picks, dip, boards };
  const n = game.players.length, before = warTokens(n, game.teams, game.wars[age]), after = warTokens(n, game.teams, war);
  game.wars[age] = war;
  const all = game.wars.map((w) => warTokens(n, game.teams, w));
  for (let p = 0; p < n; p++) {
    let t = game.tokens[p];
    if (t) {
      t = [...t];
      t[age] += after[p][0] - before[p][0];
      t[3] += after[p][1] - before[p][1];
    } else t = [all[0][p][0], all[1][p][0], all[2][p][0], all[0][p][1] + all[1][p][1] + all[2][p][1]];
    game.tokens[p] = t.map((x) => Math.max(0, Math.min(MAX_SYMBOLS, x)));
    game.entries.mil[p] = tokenPoints(game.tokens[p]);
  }
}

// Points maritimes d'un Âge, d'après la force de chacun. Chacun joue pour soi, même en équipes.
// Un nombre négatif (−force − 1) marque un joueur qui ne participe pas : il est ignoré du classement.
export const seaForce = (x) => (x < 0 ? -x - 1 : x);
export function navalPoints(age, all) {
  const forces = all.filter((x) => x >= 0);
  if (!forces.length) return all.map(() => 0);
  const top = Math.max(...forces), low = Math.min(...forces);
  if (top === low) return all.map(() => 0);
  const next = Math.max(...forces.filter((x) => x < top)), many = (v) => forces.filter((x) => x === v).length > 1;
  return all.map((x) => {
    if (x < 0) return 0;
    if (x === low) return -(age + 1);
    if (x === top) return NAVAL[age][many(top) ? 1 : 0];
    return x === next && !many(top) && !many(next) ? NAVAL[age][1] : 0;
  });
}

// Note les points maritimes d'un Âge. Refaire un Âge remplace son résultat et garde les points ajoutés à la main.
export function applySea(game, age, forces) {
  const zero = game.players.map(() => 0), old = game.seas[age], before = old ? navalPoints(age, old) : zero, after = navalPoints(age, forces);
  game.seas[age] = [...forces];
  game.entries.nav = game.entries.nav.map((v, p) => (v ?? 0) + after[p] - before[p]);
}

export function cleanSeas(seas, count) {
  return [0, 1, 2].map((i) => {
    const s = Array.isArray(seas) ? seas[i] : null;
    return Array.isArray(s) && s.length === count && s.every((x) => Number.isInteger(x) && x >= -100 && x <= 99) ? [...s] : null;
  });
}

// Vérifie ce qui est lu dans une sauvegarde.
export function cleanWars(wars, count) {
  return [0, 1, 2].map((i) => {
    const w = Array.isArray(wars) ? wars[i] : null;
    if (!w || typeof w.picks !== 'object' || !w.picks || !Array.isArray(w.dip)) return null;
    const ok = (x) => Number.isInteger(x) && x >= -1 && x < count;
    return { picks: Object.fromEntries(Object.entries(w.picks).filter(([k, v]) => /^\d-\d$/.test(k) && ok(v))), dip: w.dip.filter((x) => ok(x) && x >= 0),
      boards: (Array.isArray(w.boards) ? w.boards : []).filter((x) => x && ok(x.a) && ok(x.b) && x.a >= 0 && x.b >= 0 && x.a !== x.b && [x.a, x.b, -1].includes(x.w)).map(({ a, b, w: won }) => ({ a, b, w: won })) };
  });
}
