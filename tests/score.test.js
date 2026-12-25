import test from 'node:test';
import assert from 'node:assert/strict';
import { EXTENSIONS, bestScience, results, leaderboard, activeCategories } from '../js/score.js';
import { newGame, exportText, parseImport, mergeGames, cleanGame, unsaved, shouldRemind } from '../js/store.js';
import { canTeam, isRecord, podium, WONDERS, drawWonders, tokenPoints } from '../js/score.js';
import { applySea, applyWar, navalPoints, seaForce, warTokens, conflictPairs, guideSteps, pairKey, turns } from '../js/guide.js';
import { prepList } from '../js/prep.js';
import { ART } from '../js/art.js';
import { GROUPS, effectsOf } from '../js/effects.js';
import { CARDS, sourcesOf } from '../js/sources.js';
import { seatPosition, sit, tapSeat } from '../js/seats.js';
import { INFO } from '../js/rules.js';
import { CATEGORIES } from '../js/score.js';

const names = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
function game(n, entries = {}, extensions = []) {
  const g = newGame(names.slice(0, n).map((name) => ({ name, wonder: 'Rhodes' })), extensions);
  Object.assign(g.entries, entries);
  g.finished = true;
  return g;
}

test('science : exemples calculés à la main', () => {
  const cases = [
    [[0, 0, 0, 0], 0], [[1, 0, 0, 0], 1], [[1, 1, 1, 0], 10], [[2, 1, 1, 0], 13],
    [[3, 0, 0, 0], 9], [[2, 2, 2, 0], 26], [[3, 2, 1, 0], 21], [[4, 4, 4, 0], 76],
    [[1, 2, 1, 1], 18],  // 1 + 9 + 1 + 7, l'exemple de la maquette
    [[1, 1, 0, 1], 10],  // compléter le trio vaut mieux que doubler
    [[4, 1, 0, 1], 26],  // 25 + 1 : ici, empiler vaut mieux (trio = 16+1+1+7 = 25)
    [[3, 1, 0, 1], 18],  // 9 + 1 + 1 + 7 : ici, le trio vaut mieux (empiler = 17)
    [[0, 0, 0, 3], 10], [[0, 0, 0, 2], 4], [[2, 2, 0, 2], 26], [[0, 0, 0, 4], 16]
  ];
  for (const [s, points] of cases) assert.equal(bestScience(s).points, points, s.join());
});

test('science : le placement est toujours le meilleur (comparé à un calcul différent)', () => {
  // Contrôle indépendant : on place les symboles un par un, dans tous les ordres possibles.
  const plain = (n) => n[0] ** 2 + n[1] ** 2 + n[2] ** 2 + 7 * Math.min(...n);
  const brute = (n, w) => (w ? Math.max(...[0, 1, 2].map((i) => brute(n.map((x, k) => x + (k === i)), w - 1))) : plain(n));
  for (let a = 0; a <= 5; a++) for (let b = 0; b <= 5; b++) for (let c = 0; c <= 5; c++) for (let w = 0; w <= 4; w++) {
    const r = bestScience([a, b, c, w]);
    assert.equal(r.points, brute([a, b, c], w), [a, b, c, w].join());
    assert.equal(r.points, r.squares + 7 * r.sets);
    assert.equal(r.add[0] + r.add[1] + r.add[2], w);
  }
});

test('la feuille de la maquette donne les mêmes totaux et rangs', () => {
  const g = game(5, {
    mil: [9, 3, 18, -2, 5], coin: [11, 8, 4, 14, 9], won: [7, 10, 7, 10, 12], blue: [12, 21, 8, 14, 17],
    yel: [4, 0, 5, 6, 3], gui: [7, 8, 0, 9, null], lead: [6, 5, 4, 7, null], blk: [5, 8, 6, 3, null],
    debt: [-1, 0, -2, 0, null], nav: [3, 1, 7, -2, null], isl: [4, 2, 0, 6, null],
    sci: [[1, 2, 1, 1], [0, 1, 0, 0], [1, 0, 0, 0], [2, 1, 1, 0], null]
  }, ['leaders', 'cities']);
  const r = results(g);
  assert.deepEqual(r.totals, [70, 58, 48, 64, 40]);
  assert.deepEqual(r.ranks, [1, 3, 4, 2, 5]);
  assert.equal(r.empty, 5);
  g.extensions = ['armada'];
  assert.equal(results(g).totals[0], 70 - 6 - 5 + 1 + 3 + 4, 'Armada ajoute navals et îles, sans Leaders ni Cities');
});

test('trésor : 3 pièces = 1 point, arrondi en dessous', () => {
  const r = results(game(4, { coin: [2, 3, 8, 9] }));
  assert.deepEqual(r.totals, [0, 1, 2, 3]);
});

test('un total peut être négatif', () => {
  const r = results(game(3, { mil: [-6, 0, 1], debt: [-5, 0, 0] }, ['cities']));
  assert.deepEqual(r.totals, [-11, 0, 1]);
  assert.deepEqual(r.ranks, [3, 2, 1]);
});

test('Edifice : la ligne dettes et pions peut être positive', () => {
  const g = game(3, { debt: [4, -10, 0] }, ['edifice']);
  assert.deepEqual(results(g).totals, [4, -10, 0]);
  assert.deepEqual(parseImport(exportText([g])), [g]);
});

test('science : plus de 9 symboles identiques', () => {
  assert.equal(bestScience([10, 0, 0, 0]).points, 100);
});

test('égalité : le plus de pièces l’emporte, même sans point de plus', () => {
  const r = results(game(3, { coin: [3, 5, 0], blue: [10, 10, 2] }));
  assert.deepEqual(r.totals, [11, 11, 2]);
  assert.deepEqual(r.ranks, [2, 1, 3]);
  assert.equal(r.tieBroken, true);
});

test('égalité parfaite : victoire partagée, le suivant est 3e', () => {
  const g = game(4, { coin: [4, 4, 9, 0], blue: [20, 20, 5, 1] });
  const r = results(g);
  assert.deepEqual(r.ranks, [1, 1, 3, 4]);
  assert.deepEqual(r.winners, [0, 1]);
  assert.equal(r.tieBroken, false);
  assert.deepEqual(leaderboard([g]).filter((x) => x.wins).map((x) => x.name), ['A', 'B']);
});

test('les lignes dépendent des extensions', () => {
  const ids = (e) => activeCategories(e).map((c) => c.id).slice(7).join();
  assert.equal(ids([]), '');
  assert.equal(ids(['leaders']), 'lead');
  assert.equal(ids(['cities']), 'blk,debt');
  assert.equal(ids(['edifice']), 'debt');
  assert.equal(ids(['leaders', 'cities', 'armada', 'edifice']), 'lead,blk,debt,nav,isl');
});

test('palmarès : victoires, pourcentage, moyenne, record ; même joueur malgré la casse et les espaces', () => {
  const g1 = game(3, { blue: [10, 20, 30] }), g2 = game(3, { blue: [41, 20, 30] });
  g2.players[0].name = 'a ';
  const rows = leaderboard([g1, g2]);
  assert.equal(rows.length, 3);
  const a = rows.find((x) => x.name.trim().toLowerCase() === 'a');
  assert.deepEqual([a.games, a.wins, a.rate, a.average, a.best], [2, 1, 50, 26, 41]);
});

test('export puis import : rien ne se perd, pas de doublon', () => {
  const g = game(3, { sci: [[1, 2, 3, 1], null, [0, 0, 0, 0]], mil: [-3, 0, null] }, ['armada']);
  const back = parseImport(exportText([g]));
  assert.deepEqual(back, [g]);
  assert.equal(mergeGames([], back).added, 1);
  assert.deepEqual(mergeGames([g], back), { games: [g], added: 0, updated: 0, skipped: 0 });
});

test('import : les fichiers abîmés sont refusés', () => {
  assert.throws(() => parseImport('bonjour'));
  assert.throws(() => parseImport('{"games":[]}'));
  assert.throws(() => parseImport('null'));
  const spoil = (f) => { const d = JSON.parse(exportText([game(3)])); f(d.games[0]); return JSON.stringify(d); };
  assert.throws(() => parseImport(spoil((g) => { g.entries.mil[0] = '12'; })));
  assert.throws(() => parseImport(spoil((g) => { g.entries.sci[0] = [1, 2]; })));
  assert.throws(() => parseImport(spoil((g) => { g.players.pop(); })));
  assert.throws(() => parseImport(spoil((g) => { delete g.entries.debt; })));
});

test('face Jour ou Nuit : conservée, et les parties de la première version restent lisibles', () => {
  const g = game(3);
  g.players[0].side = 'nuit';
  assert.deepEqual(parseImport(exportText([g])), [g]);
  delete g.players[0].side;
  assert.equal(cleanGame(g).players[0].side, '');
});

test('rappel d’export : 3 parties, ou une partie qui attend depuis 2 semaines', () => {
  const day = 864e5, now = Date.now(), at = (d) => new Date(now - d * day).toISOString();
  const make = (ages, lastExport = '') => ({ lastExport, games: ages.map((d) => ({ ...game(3), updated: at(d) })) });
  assert.equal(shouldRemind(make([]), now), false);
  assert.equal(shouldRemind(make([0, 1]), now), false);
  assert.equal(shouldRemind(make([0, 1, 2]), now), true);
  assert.equal(shouldRemind(make([15]), now), true);
  assert.equal(shouldRemind(make([15, 20, 30], at(10)), now), false);
  assert.equal(unsaved(make([5, 15], at(10))).length, 1);
});

test('chaque catégorie a son explication', () => {
  for (const c of CATEGORIES) assert.ok(INFO[c.id].what && INFO[c.id].how.length, c.id);
});

test('tirage : Merveilles différentes, limitées aux extensions activées, avec une face', () => {
  const sets = [[], ['leaders'], ['armada'], ['leaders', 'cities', 'armada', 'edifice']];
  for (const ext of sets) {
    const seen = new Set(), sides = new Set();
    for (let k = 0; k < 400; k++) {
      const d = drawWonders(7, ext);
      assert.equal(new Set(d.map((x) => x.wonder)).size, 7);
      d.forEach((x) => { seen.add(x.wonder); sides.add(x.side); });
    }
    const allowed = WONDERS.filter((w) => !w.ext || ext.includes(w.ext)).map((w) => w.name);
    assert.deepEqual([...seen].sort(), allowed.sort());
    assert.deepEqual([...sides].sort(), ['jour', 'nuit']);
  }
  assert.ok(!drawWonders(7, [], ['Rhodes']).some((d) => d.wonder === 'Rhodes'));
});

test('tirage : équitable, chaque Merveille a la même chance pour le premier joueur', () => {
  const n = {};
  for (let k = 0; k < 7000; k++) { const w = drawWonders(3, [])[0].wonder; n[w] = (n[w] || 0) + 1; }
  assert.equal(Object.keys(n).length, 7);
  let day = 0;
  for (let k = 0; k < 2000; k++) day += drawWonders(7, []).filter((d) => d.side === 'jour').length;
  assert.ok(day > 6600 && day < 7400, 'jour : ' + day);
  for (const x of Object.values(n)) assert.ok(x > 850 && x < 1150, JSON.stringify(n));
});

test('jetons militaires : somme, export, et anciennes parties sans détail', () => {
  assert.equal(tokenPoints([0, 2, 1, 2]), 9);
  assert.equal(tokenPoints([0, 0, 0, 6]), -6);
  const g = game(3);
  g.tokens = [[0, 2, 1, 2], null, null]; g.entries.mil[0] = 9;
  assert.deepEqual(parseImport(exportText([g])), [g]);
  g.entries.mil[0] = 12;
  assert.equal(cleanGame(g).tokens[0], null);
  delete g.tokens;
  assert.deepEqual(cleanGame(g).tokens, [null, null, null]);
  assert.equal(cleanGame(g).entries.mil[0], 12);
});

test('équipes : addition par paire, égalités et rangs', () => {
  const team = (won, coin) => { const g = game(won.length, { won, coin }, ['cities']); g.teams = true; return g; };
  let r = results(team([30, 20, 49, 2], [0, 0, 0, 0]));
  assert.deepEqual([r.totals, r.sums, r.ranks, r.winners, r.score], [[30, 20, 49, 2], [50, 50, 51, 51], [2, 2, 1, 1], [2, 3], 51]);
  r = results(team([10, 10, 5, 15], [1, 1, 2, 2]));
  assert.deepEqual([r.ranks, r.tieBroken], [[2, 2, 1, 1], true]);
  r = results(team([10, 10, 5, 15], [2, 1, 1, 2]));
  assert.deepEqual([r.ranks, r.tieBroken], [[1, 1, 1, 1], false]);
  // Les pièces se convertissent joueur par joueur : 2 + 2 pièces ne font pas 1 point.
  assert.deepEqual(results(team([0, 0, 0, 0], [2, 2, 0, 0])).sums, [0, 0, 0, 0]);
  assert.deepEqual(results(team([1, 1, 2, 2, 3, 3], [0, 0, 0, 0, 0, 0])).ranks, [3, 3, 2, 2, 1, 1]);
  assert.deepEqual(results(team([3, 3, 2, 4, 1, 1], [0, 0, 0, 0, 0, 0])).ranks, [1, 1, 1, 1, 3, 3]);
  const board = leaderboard([team([30, 20, 49, 2], [0, 0, 0, 0])]);
  assert.deepEqual(board.map((x) => [x.wins, x.average]), [[1, 49], [1, 2], [0, 30], [0, 20]]);
});

test('équipes : conditions, export et anciennes parties', () => {
  assert.ok(canTeam(4, ['cities']) && canTeam(6, ['armada']));
  assert.ok(!canTeam(4, ['leaders']) && !canTeam(5, ['cities']) && !canTeam(3, ['armada']));
  const g = game(4, {}, ['cities']); g.teams = true;
  assert.deepEqual(parseImport(exportText([g])), [g]);
  delete g.teams; assert.equal(cleanGame(g).teams, false);
  const five = game(5); five.teams = true; assert.equal(cleanGame(five).teams, false);
});

test('podium : écart décisif, point fort, égalités et équipes', () => {
  const g = game(3, { mil: [9, -2, 1], blue: [10, 14, 3], sci: [[2, 0, 0, 0], [1, 1, 1, 0], null] });
  // Totaux : 23, 22, 4. Contre le 2e, le premier creuse l'écart au militaire (11).
  let r = podium(g);
  assert.deepEqual(r.list.map((e) => [e.members[0], e.rank, e.score]), [[0, 1, 23], [1, 2, 22], [2, 3, 4]]);
  assert.deepEqual(r.edge, { cat: 'mil', mine: 9, theirs: -2 });
  assert.deepEqual(r.list.map((e) => e.best?.cat), ['mil', 'sci', undefined]);
  // Même score, plus de pièces : pas de catégorie décisive.
  r = podium(game(3, { won: [5, 5, 0], coin: [2, 1, 0] }));
  assert.deepEqual([r.edge, r.tieBroken, r.list[0].members[0]], [null, true, 0]);
  r = podium(game(3, { won: [5, 5, 5] }));
  assert.deepEqual([r.edge, r.list.map((e) => e.rank), r.list[0].best], [null, [1, 1, 1], null]);
  const t = game(4, { won: [1, 2, 10, 0], blue: [3, 3, 0, 1] }, ['cities']); t.teams = true;
  r = podium(t);
  assert.deepEqual(r.list.map((e) => [e.members, e.rank, e.score]), [[[2, 3], 1, 11], [[0, 1], 2, 9]]);
  assert.deepEqual(r.edge, { cat: 'won', mine: 10, theirs: 3 });
});

test('record personnel : seulement face aux parties plus anciennes', () => {
  const at = (id, date, won) => Object.assign(game(3, { won }), { id, date });
  const a = at('a', '2026-01-01T00:00:00.000Z', [50, 60, 1]), b = at('b', '2026-01-02T00:00:00.000Z', [51, 60, 1]);
  assert.deepEqual([isRecord([a, b], b, 0), isRecord([a, b], b, 1), isRecord([a, b], a, 0)], [true, false, false]);
});

test('guide : étapes et nombre de tours selon les extensions', () => {
  assert.deepEqual(guideSteps([]).map((s) => s.key), ['setup', 'play1', 'mil1', 'play2', 'mil2', 'play3', 'mil3', 'end']);
  assert.deepEqual(guideSteps(['leaders', 'cities', 'armada', 'edifice']).map((s) => s.key).slice(0, 7), ['setup', 'draft', 'lead1', 'play1', 'edi1', 'mil1', 'nav1']);
  assert.deepEqual([[], ['cities'], ['armada'], ['cities', 'armada'], ['leaders', 'edifice']].map(turns), [6, 7, 7, 8, 6]);
  assert.deepEqual(guideSteps([]).filter((s) => /^play/.test(s.key)).map((s) => s.text), ['6 tours, passez à gauche', '6 tours, passez à droite', '6 tours, passez à gauche']);
});

test('conflits : paires de voisins, Diplomatie et équipes', () => {
  const keys = (...a) => conflictPairs(...a).map((x) => pairKey(x) + 'x' + x.tokens);
  assert.deepEqual(keys(3, false), ['0-1x1', '1-2x1', '2-0x1']);
  assert.deepEqual(keys(4, false, [1]), ['0-2x1', '2-3x1', '3-0x1']);
  assert.deepEqual(keys(4, false, [1, 3]), ['0-2x1']);
  assert.deepEqual(keys(3, false, [0, 1]), []);
  assert.deepEqual(keys(4, true), ['1-2x2', '3-0x2']);
  assert.deepEqual(keys(6, true, [1, 3, 4]), ['1-2x1', '5-0x2']);
});

test('conflits : jetons donnés, Âge refait, ajouts à la main conservés', () => {
  const g = game(3);
  applyWar(g, 0, { picks: { '0-1': 0, '1-2': -1, '2-0': 0 }, dip: [] });
  assert.deepEqual(g.tokens, [[2, 0, 0, 0], [0, 0, 0, 1], [0, 0, 0, 1]]);
  assert.deepEqual(g.entries.mil, [2, -1, -1]);
  applyWar(g, 1, { picks: { '0-1': 1, '1-2': 1, '2-0': 2 }, dip: [] });
  assert.deepEqual(g.entries.mil, [0, 5, 1]);
  g.tokens[0][2] += 1; g.entries.mil[0] += 5;
  applyWar(g, 0, { picks: { '0-1': 1, '1-2': 1, '2-0': -1 }, dip: [] });
  assert.deepEqual(g.tokens, [[0, 0, 1, 3], [2, 2, 0, 0], [0, 1, 0, 2]]);
  assert.deepEqual(parseImport(exportText([g])), [g]);
  // Total tapé au pavé : remplacé par les jetons des conflits connus.
  g.tokens[1] = null; g.entries.mil[1] = 40;
  applyWar(g, 2, { picks: { '0-1': -1, '1-2': -1, '2-0': -1 }, dip: [] });
  assert.equal(g.entries.mil[1], 8);
  const old = game(3); delete old.wars; delete old.step;
  assert.deepEqual([cleanGame(old).wars, cleanGame(old).step], [[null, null, null], '']);
});

test('places : sens horaire, assise à la suite, échange et déplacement', () => {
  const [bas, gauche, haut, droite] = [0, 1, 2, 3].map((i) => seatPosition(i, 4));
  assert.ok(bas.y > 80 && haut.y < 20 && gauche.x < 20 && droite.x > 80);
  let s = { seats: [null, null, null], sel: 0 };
  s = sit(s, 'a');
  assert.deepEqual(s, { seats: ['a', null, null], sel: 1 });
  s = sit(tapSeat(s, 2), 'b');
  assert.deepEqual(s, { seats: ['a', null, 'b'], sel: 1 });
  s = sit(s, 'c');
  assert.deepEqual(s, { seats: ['a', 'c', 'b'], sel: null });
  assert.deepEqual(tapSeat(tapSeat(s, 0), 2), { seats: ['b', 'c', 'a'], sel: null });
  assert.deepEqual(tapSeat(tapSeat(s, 1), 1), { seats: ['a', 'c', 'b'], sel: null });
  assert.deepEqual(tapSeat({ seats: ['a', null], sel: 0 }, 1), { seats: [null, 'a'], sel: null });
});

test('conflits navals : classement et toutes les égalités du livret', () => {
  assert.deepEqual([0, 1, 2].map((a) => navalPoints(a, [5, 2, 3, 0])), [[3, 0, 1, -1], [5, 0, 3, -2], [7, 0, 5, -3]]);
  assert.deepEqual(navalPoints(0, [4, 2, 1]), [3, 1, -1]);
  assert.deepEqual(navalPoints(2, [5, 5, 3, 1]), [5, 5, 0, -3], '1ers à égalité : jeton du 2e');
  assert.deepEqual(navalPoints(1, [5, 3, 3, 1]), [5, 0, 0, -2], '2es à égalité : rien');
  assert.deepEqual(navalPoints(1, [5, 3, 1, 1]), [5, 3, -2, -2], 'derniers à égalité');
  assert.deepEqual(navalPoints(0, [5, 1, 1]), [3, -1, -1]);
  assert.deepEqual(navalPoints(0, [5, 5, 1]), [1, 1, -1]);
  assert.deepEqual(navalPoints(2, [2, 2, 2]), [0, 0, 0]);
});

test('conflits navals : points notés, Âge refait, ajouts à la main conservés', () => {
  const g = game(3);
  applySea(g, 0, [2, 1, 0]);
  applySea(g, 1, [2, 3, 1]);
  assert.deepEqual(g.entries.nav, [6, 6, -3]);
  g.entries.nav[2] = 0;
  applySea(g, 0, [0, 1, 2]);
  assert.deepEqual(g.entries.nav, [2, 6, 4]);
  assert.deepEqual(parseImport(exportText([g])), [g]);
  assert.deepEqual(cleanGame({ ...g, seas: [[1, 2], [1, 'x', 2], [0, 0, 3]] }).seas, [null, null, [0, 0, 3]]);
  const old = game(3); delete old.seas;
  assert.deepEqual(cleanGame(old).seas, [null, null, null]);
});

test('abordages : un jeton de plus, même en équipes et malgré Diplomatie', () => {
  const picks = { '1-2': 1, '3-0': -1 };
  assert.deepEqual(warTokens(4, true, { picks, dip: [], boards: [{ a: 0, b: 2, w: 0 }] }), [[1, 0], [2, 0], [0, 3], [0, 0]]);
  assert.deepEqual(warTokens(3, false, { picks: { '0-1': -1 }, dip: [2], boards: [{ a: 0, b: 2, w: 2 }, { a: 1, b: 2, w: -1 }] }), [[0, 1], [0, 0], [1, 0]]);
  const g = game(3), even = { '0-1': -1, '1-2': -1, '2-0': -1 };
  applyWar(g, 2, { picks: even, dip: [], boards: [{ a: 0, b: 1, w: 0 }, { a: 2, b: 1, w: 2 }] });
  assert.deepEqual(g.entries.mil, [5, -2, 5]);
  assert.deepEqual(parseImport(exportText([g])), [g]);
  applyWar(g, 2, { picks: even, dip: [], boards: [] });
  assert.deepEqual(g.entries.mil, [0, 0, 0]);
  g.wars[2].boards = [{ a: 1, b: 1, w: 1 }, { a: 0, b: 9, w: 0 }, null, { a: 0, b: 1, w: 2 }];
  assert.deepEqual(cleanGame(g).wars[2].boards, []);
  delete g.wars[2].boards;
  assert.deepEqual(cleanGame(g).wars[2].boards, []);
});

test('sources : chaque catégorie en a, avec des dessins connus, selon les extensions', () => {
  const all = Object.keys(EXTENSIONS);
  for (const c of CATEGORIES) {
    const list = sourcesOf(c.id, all);
    assert.ok(list.length, c.id);
    for (const e of c.ext || []) assert.ok(sourcesOf(c.id, [e]).length, c.id + ' ' + e);
    for (const [art] of list) typeof art[0] === 'string' ? assert.ok(ART[art[0]], art[0]) : art.forEach(([k]) => assert.ok(CARDS[k], k));
  }
  assert.equal(sourcesOf('gui', []).length, 4);
  assert.ok(!sourcesOf('mil', []).some(([, t]) => /abordage/i.test(t)));
});

test('conflits navals : un joueur peut rester à l’écart', () => {
  assert.deepEqual(navalPoints(0, [-6, 3, 2, 1]), [0, 3, 1, -1]);
  assert.deepEqual(navalPoints(1, [4, 2, -1]), [5, -2, 0]);
  assert.deepEqual(navalPoints(1, [4, -3, -1]), [0, 0, 0]);
  assert.deepEqual(navalPoints(1, [-1, -1, -1]), [0, 0, 0]);
  assert.deepEqual([-1, -6, 4].map(seaForce), [0, 5, 4]);
  const g = game(3);
  applySea(g, 0, [-3, 2, 1]);
  assert.deepEqual(g.entries.nav, [0, 3, -1]);
  assert.deepEqual(parseImport(exportText([g])), [g]);
});

test('effets : fiches complètes, dessins connus, filtrées par extension', () => {
  for (const g of GROUPS) {
    assert.ok(effectsOf(g, g.ext ? [g.ext] : []).length, g.id);
    for (const [arts, title, body, look, when, ext] of g.list) {
      assert.ok(title && body && look && when, title);
      assert.ok(!ext || EXTENSIONS[ext], title);
      for (const a of arts) assert.ok(ART[a.split(':')[0]], a);
    }
  }
  assert.equal(effectsOf(GROUPS.find((g) => g.id === 'violette'), []).length, 5);
});

test('mise en place : nombres selon les joueurs et les extensions', () => {
  const find = (n, ext) => Object.fromEntries(prepList(n, ext).flatMap((x) => x.items).map((x) => [x.id, x]));
  const all = ['leaders', 'cities', 'armada', 'edifice'];
  assert.deepEqual(Object.keys(find(3, [])), ['ages', 'guild', 'mix', 'bank', 'wonder', 'coins', 'hand']);
  for (let n = 3; n <= 7; n++) assert.match(find(n, []).guild.title, new RegExp(`^${n + 2} `));
  assert.deepEqual([3, 4, 5, 6, 7].map((n) => parseInt(find(n, ['edifice']).pawns.title)), [2, 3, 3, 4, 5]);
  assert.deepEqual([[], ['cities'], ['armada'], all].map((e) => parseInt(find(5, e).hand.title)), [7, 8, 8, 9]);
  assert.deepEqual([find(4, []).coins.title, find(4, ['leaders']).coins.title], ['3 pièces', '6 pièces']);
  assert.match(find(3, ['armada']).navy.text, /5 cartes marquées 4\+/);
  assert.doesNotMatch(find(4, ['armada']).navy.text, /marquées/);
  assert.equal(find(4, ['edifice']).debt.title, 'Les dettes');
  assert.match(find(4, all).debt.title, /Diplomatie/);
  for (const x of Object.values(find(7, all))) assert.ok(ART[x.art.split(':')[0]] && x.title && x.text, x.id);
});

test('mise en place : cases cochées conservées, anciennes parties acceptées', () => {
  const g = game(3); g.prep = ['ages', 'ages', 'coins', 7, '<b>'];
  assert.deepEqual(cleanGame(g).prep, ['ages', 'coins']);
  delete g.prep;
  assert.deepEqual(cleanGame(g).prep, []);
});
