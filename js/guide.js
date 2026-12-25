// Guide de partie : étapes selon les extensions, et résolution des conflits militaires. Aucun affichage ici.
import { TOKEN_VALUES, MAX_SYMBOLS, tokenPoints } from './score.js';

const ROMAN = ['I', 'II', 'III'];
export const turns = (ext) => 6 + ext.includes('cities') + ext.includes('armada');

// Chaque étape : clé stable (la position survit à un changement d'extension), titre, résumé, détails.
export function guideSteps(ext) {
  const has = (e) => ext.includes(e), steps = [];
  const add = (key, title, text, more) => steps.push({ key, title, text, more });
  if (has('leaders')) add('draft', 'Avant de jouer', 'Choisissez vos 4 leaders', ['Gardez un leader, passez les autres à droite, et recommencez jusqu’à en avoir quatre.', 'Chacun commence avec 6 pièces au lieu de 3.']);
  ROMAN.forEach((r, i) => {
    const n = i + 1, age = 'Âge ' + r, side = i === 1 ? 'droite' : 'gauche', t = turns(ext);
    if (has('leaders')) add('lead' + n, age, 'Jouez un leader', ['Tout le monde choisit en même temps : recruter le leader, l’utiliser pour une étape de Merveille, ou le vendre pour 3 pièces.', i === 2 && 'Le leader qui reste ne sera pas joué.']);
    add('play' + n, age, `${t} tours, passez à ${side}`, [`Distribuez ${t + 1} cartes à chacun.`, `Après chaque tour, passez votre main à ${side}.`, 'Au dernier tour, jouez une carte et défaussez l’autre.',
      i === 2 && 'C’est l’Âge des guildes, les cartes violettes.', has('edifice') && 'En construisant une étape de Merveille, vous pouvez payer pour participer à l’édifice, une fois par Âge.']);
    if (has('edifice')) add('edi' + n, age, 'Vérifiez l’édifice', ['S’il reste un pion sur la carte, l’édifice échoue : ceux qui n’ont pas participé subissent la pénalité.', `Qui ne peut pas la payer en entier prend une dette de −${[2, 3, 5][i]}.`]);
    add('mil' + n, age, 'Conflits militaires', [`Comparez votre force avec chaque voisin. Victoire : +${TOKEN_VALUES[i]}. Défaite : −1. Égalité : rien.`, 'Touche « Régler » et indique qui gagne : l’app donne les jetons.']);
    if (has('armada')) add('nav' + n, age, 'Conflits navals', [`Comparez la force navale de tous les joueurs. 1er : +${[3, 5, 7][i]}. 2e : +${[1, 3, 5][i]}. Dernier : −${n}.`, 'Gardez vos jetons devant vous : leur total se note à la fin.']);
  });
  add('end', 'Fin de partie', 'Comptez vos points', ['Remplissez la feuille ligne par ligne. Touche le nom d’une catégorie pour savoir comment la compter.', 'Ensuite, touche « Terminer la partie ».']);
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
export function warTokens(count, teams, war) {
  const got = Array.from({ length: count }, () => [0, 0]);
  if (!war) return got;
  for (const pair of conflictPairs(count, teams, war.dip)) {
    const w = war.picks[pairKey(pair)];
    if (w !== pair.a && w !== pair.b) continue;
    got[w][0] += pair.tokens;
    got[w === pair.a ? pair.b : pair.a][1] += pair.tokens;
  }
  return got;
}

// Enregistre les conflits d'un Âge (0 à 2). Refaire un Âge remplace son résultat, sans toucher aux jetons ajoutés à la main.
export function applyWar(game, age, war) {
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

// Vérifie ce qui est lu dans une sauvegarde.
export function cleanWars(wars, count) {
  return [0, 1, 2].map((i) => {
    const w = Array.isArray(wars) ? wars[i] : null;
    if (!w || typeof w.picks !== 'object' || !w.picks || !Array.isArray(w.dip)) return null;
    const ok = (x) => Number.isInteger(x) && x >= -1 && x < count;
    return { picks: Object.fromEntries(Object.entries(w.picks).filter(([k, v]) => /^\d-\d$/.test(k) && ok(v))), dip: w.dip.filter((x) => ok(x) && x >= 0) };
  });
}
