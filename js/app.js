import { EXTENSIONS, MIN_PLAYERS, MAX_PLAYERS, MAX_SYMBOLS, TOKEN_VALUES, WONDERS, activeCategories, canTeam, drawWonders, isRecord, podium, tokenPoints, bestScience, cellPoints, results, leaderboard, nameKey } from './score.js';
import { newGame, load, save, storage, SIDES, exportText, parseImport, mergeGames, unsaved, shouldRemind, loadPhoto, savePhoto } from './store.js';
import { effectsPage } from './effects.js';
import { prepList } from './prep.js';
import { art } from './art.js';
import { sourceList } from './sources.js';
import { openSeats } from './seats.js';
import { guideSteps, conflictPairs, pairKey, applyWar, applySea, navalPoints, seaForce } from './guide.js';
import { INFO, RULES, BOOKLETS } from './rules.js';
import { watchUpdates, updateReady, applyUpdate, checkUpdate } from './update.js';
import { showPodium } from './podium.js';
import { mosaic, opening, carve, section } from './motion.js';
import { revealCards, setStill } from './reveal.js';
import { h, icon, openDialog } from './dom.js';

const VERSION = '1.10';
const OTHER = 'Autre merveille';

const SYMBOLS = [
  ['Compas', 'M16 5v4M16 9l-8 18M16 9l8 18M10.5 21h11', 'compas'],
  ['Engrenage', 'M16 11a5 5 0 1 0 0 10a5 5 0 1 0 0-10M16 4v4M16 24v4M4 16h4M24 16h4M7.500 7.500l3 3M21.500 21.500l3 3M24.500 7.500l-3 3M10.500 21.500l-3 3', 'engrenage'],
  ['Tablette', 'M7 27V12a9 8 0 0 1 18 0v15zM12 14h8M12 19h8', 'tablette'],
  ['Au choix', 'M16 4l3.500 8.500L28 16l-8.500 3.500L16 28l-3.500-8.500L4 16l8.500-3.500z']
];

const TOKENS = ['Âge I', 'Âge II', 'Âge III', 'Défaites'];

const ICONS = {
  back: 'M14.500 5l-7 7 7 7',
  dice: 'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM8 8v.010M16 8v.010M12 12v.010M8 16v.010M16 16v.010',
  home: 'M3 10.500L12 3l9 7.500V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  gear: 'M12.220 2h-.440a2 2 0 0 0-2 2v.180a2 2 0 0 1-1 1.730l-.430.250a2 2 0 0 1-2 0l-.150-.080a2 2 0 0 0-2.730.730l-.220.380a2 2 0 0 0 .730 2.730l.150.100a2 2 0 0 1 1 1.720v.510a2 2 0 0 1-1 1.740l-.150.090a2 2 0 0 0-.730 2.730l.220.380a2 2 0 0 0 2.730.730l.150-.080a2 2 0 0 1 2 0l.430.250a2 2 0 0 1 1 1.730V20a2 2 0 0 0 2 2h.440a2 2 0 0 0 2-2v-.180a2 2 0 0 1 1-1.730l.430-.250a2 2 0 0 1 2 0l.150.080a2 2 0 0 0 2.730-.730l.220-.390a2 2 0 0 0-.730-2.730l-.150-.080a2 2 0 0 1-1-1.740v-.500a2 2 0 0 1 1-1.740l.150-.090a2 2 0 0 0 .730-2.730l-.220-.380a2 2 0 0 0-2.730-.730l-.150.080a2 2 0 0 1-2 0l-.430-.250a2 2 0 0 1-1-1.730V4a2 2 0 0 0-2-2zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6',
  update: 'M12 3v12M7 10.500l5 5 5-5M4 20h16',
  info: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 11v5.500M12 7.500v.010',
  board: 'M7 4h10v5a5 5 0 0 1-10 0zM7 5.500H4V7a3 3 0 0 0 3 3M17 5.500h3V7a3 3 0 0 1-3 3M12 14v5M8 20h8',
  book: 'M12 6.500C10 4.800 7 4.500 3 4.500v14c4 0 7 .300 9 2 2-1.700 5-2 9-2v-14c-4 0-7 .300-9 2zM12 6.500v14',
  plus: 'M12 5v14M5 12h14',
  play: 'M7 4.500l12 7.500-12 7.500z',
  jour: 'M8 5a3 3 0 1 0 0 6a3 3 0 1 0 0-6M8 1v1.200M8 13.800V15M1 8h1.200M13.800 8H15M3 3l.900.900M12.100 12.100l.900.900M13 3l-.900.900M3.900 12.100L3 13',
  nuit: 'M13.500 9.700A6 6 0 1 1 6.300 2.500a5 5 0 0 0 7.200 7.200z'
};
const iconButton = (name, label, onclick, extra) => h('button', { type: 'button', class: 'ghost iconic', 'data-k': 'i-' + name, 'aria-label': label, title: label, onclick, ...extra }, icon(ICONS[name], 24, 1.8));
const sideIcon = (side) => side && icon(ICONS[side], 16, 1.5);

const HINTS = {
  coin: '3 pièces valent 1 point. Les pièces départagent aussi les égalités.',
  debt: 'Les dettes sont comptées en négatif automatiquement.',
  lead: 'Bonus d’un leader sur les trios, les pièces ou les victoires : compte-le ici.'
};
// Précisions qui dépendent des extensions (livrets Armada et Edifice, « End of the game »).
function hint(g, cat) {
  if (cat === 'gui' && g.extensions.includes('armada')) return 'Avec Armada, chaque carte violette rapporte 10 points au maximum.';
  if (cat === 'debt' && g.extensions.includes('edifice')) return 'Dettes et pions ensemble, en négatif. Touche ± si le total est positif.';
  return HINTS[cat] || 'La touche ± passe le score en négatif.';
}
const canFlip = (g, cat) => cat !== 'coin' && (cat !== 'debt' || g.extensions.includes('edifice'));
function rowLabel(g, c) {
  if (c.id === 'blue' && g.extensions.includes('armada')) return 'Bleues et flotte';
  if (c.id === 'debt' && g.extensions.includes('edifice')) return 'Dettes et pions';
  return c.label;
}

const data = load();
const ui = { screen: '', gameId: null, cat: 'mil', p: 0, fresh: true, minus: false, setup: null, rule: 0, fx: { group: 'bleue', all: false } };

const running = () => data.games.find((g) => !g.finished);
const finished = () => data.games.filter((g) => g.finished).sort((a, b) => b.date.localeCompare(a.date));
const current = () => data.games.find((g) => g.id === ui.gameId);
const fmt = (n) => (n === null ? '–' : String(n).replace('-', '−'));
const plural = (n, word) => n + ' ' + word + (n > 1 ? 's' : '');
const day = (iso) => {
  const d = new Date(iso), sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) });
};
const extNames = (g) => g.extensions.map((e) => EXTENSIONS[e].name).join(', ') || 'Jeu de base';
const pairs = (g) => Array.from({ length: g.players.length / 2 }, (_, k) => k);
const joinNames = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' et ' + a.at(-1));

function persist() {
  document.getElementById('warning').hidden = save(data);
}
function touch(g) { g.updated = new Date().toISOString(); persist(); }

// ---------- Navigation ----------

const app = document.getElementById('app');
const screens = { home: homeScreen, rules: rulesScreen, sheet: sheetScreen, setup: setupScreen, board: boardScreen };

function render() {
  const key = app.contains(document.activeElement) ? document.activeElement.dataset.k : null;
  const scroll = [...app.querySelectorAll('.scroll')].map((e) => e.scrollTop);
  app.replaceChildren(...screens[ui.screen]());
  app.querySelectorAll('.scroll').forEach((e, i) => { e.scrollTop = scroll[i] || 0; });
  if (key) app.querySelector(`[data-k="${key}"]`)?.focus({ preventScroll: true });
}
function go(screen) {
  const from = ui.screen;
  ui.screen = screen;
  app.replaceChildren();
  render();
  if (from && from !== screen) mosaic();
}
function openSheet(g, samePlace) {
  Object.assign(ui, { gameId: g.id, fresh: true, minus: false }, !(samePlace && ui.gameId === g.id) && { cat: 'mil', p: 0 });
  go('sheet');
}
function openSetup() {
  const last = data.games.length ? [...data.games].sort((a, b) => b.date.localeCompare(a.date))[0] : null;
  ui.setup = {
    players: last ? last.players.map((p) => ({ name: p.name, wonder: '', side: '' })) : Array.from({ length: MIN_PLAYERS }, () => ({ name: '', wonder: '', side: '' })),
    extensions: last ? [...last.extensions] : [],
    teams: !!last?.teams
  };
  go('setup');
}

// ---------- Accueil ----------

const homeButton = () => iconButton('home', 'Accueil', () => go('home'));
// L'icône n'apparaît que si une nouvelle version est prête.
const updateButton = () => updateReady() && iconButton('update', 'Mise à jour disponible', askUpdate, { class: 'ghost iconic fresh' });

function askUpdate() {
  openDialog('Une nouvelle version est prête', h('p', null, 'L’app va redémarrer, cela prend un instant. Tes parties, y compris celle en cours, sont conservées.'), [
    { label: 'Mettre à jour', kind: 'solid', act: applyUpdate }, { label: 'Plus tard' }
  ]);
}

function homeScreen() {
  const live = running(), done = finished().length, late = unsaved(data).length;
  const tile = (name, title, text, onclick, big) => h('button', { type: 'button', class: 'tile panel' + (big ? ' big' : ''), 'data-k': 't-' + name, onclick },
    icon(ICONS[name], 24, 1.6), h('span', null, h('b', null, title), h('small', null, text)));
  return [
    h('div', { class: 'home' },
      h('div', { class: 'brand' }, h('h1', null, 'Score 7 Wonders'), updateButton()),
      h('div', { class: 'stripe', 'aria-hidden': 'true' }, ['mil', 'coin', 'blue', 'yel', 'gui', 'sci'].map((c) => h('i', { class: 's-' + c }))),
      h('div', { class: 'tiles' },
        live && tile('play', 'Reprendre la partie', `${day(live.date)}, ${joinNames(live.players.map((p) => p.name))}`, () => openSheet(live), true),
        tile('plus', 'Nouvelle partie', 'Joueurs, Merveilles et extensions', openSetup, !live),
        tile('board', 'Palmarès', done ? `Victoires et ${plural(done, 'partie')} à revoir` : 'Victoires et parties passées', () => go('board')),
        tile('book', 'Règles du jeu', 'Résumé des règles et des extensions', () => go('rules')),
        tile('gear', 'Options', late ? `${plural(late, 'partie')} à sauvegarder` : 'Apparence et sauvegarde', openSettings)))
  ];
}

// ---------- Règles ----------

const prose = (body) => body.map((b) => (Array.isArray(b) ? h('ul', null, b.map((x) => h('li', null, x))) : h('p', null, b)));

function rulesScreen() {
  const live = running(), pages = [...RULES.map((r) => r.title), 'Effets des cartes', 'Livrets officiels'], i = ui.rule, every = Object.keys(EXTENSIONS);
  return [
    h('div', { class: 'bar' }, homeButton(), h('h1', null, 'Règles du jeu'), updateButton(),
      live && h('button', { type: 'button', class: 'solid', onclick: () => openSheet(live, true) }, 'Retour à la partie')),
    h('div', { class: 'cols' },
      h('nav', { class: 'toc panel scroll', 'aria-label': 'Chapitres' }, pages.map((t, k) =>
        h('button', { type: 'button', 'data-k': 'r' + k, 'aria-current': k === i ? 'true' : null, onclick: () => {
          const was = app.querySelector('.toc [aria-current]')?.getBoundingClientRect();
          ui.rule = k; render(); app.querySelector('.prose').scrollTop = 0;
          section(app.querySelector('.toc'), was, app.querySelector('.prose'));
        } }, t))),
      h('article', { class: 'prose panel scroll' }, h('h2', null, pages[i]),
        i < RULES.length ? prose(RULES[i].body) : i === RULES.length ? effectsPage(ui.fx, live ? live.extensions : every, every, (c) => { Object.assign(ui.fx, c); render(); }) : [
          h('p', null, 'Ce résumé est écrit pour l’app. En cas de doute, le livret de ta boîte fait foi. Ces liens demandent du réseau.'),
          h('div', { class: 'links' }, BOOKLETS.map(([t, url]) => h('a', { class: 'ghost', href: url, target: '_blank', rel: 'noopener noreferrer' }, t)))]))
  ];
}

function showInfo(g, cat) {
  const info = INFO[cat.id], notes = Object.entries(info.ext || {}).filter(([e]) => g.extensions.includes(e)).map(([, t]) => t);
  if (g.teams && info.teams) notes.push(info.teams);
  const d = openDialog(rowLabel(g, cat), h('div', { class: 'explain' }, h('p', null, info.what), h('ul', null, info.how.map((x) => h('li', null, x))),
    info.example && h('p', null, h('b', null, 'Exemple : '), info.example), notes.map((t) => h('p', { class: 'note' }, t)), sourceList(cat.id, g.extensions)), [{ label: 'Fermer', kind: 'solid' }]);
  d.classList.add('wide', 'info-cat');
}

// ---------- Feuille de score ----------

function sheetScreen() {
  const g = current(), cats = activeCategories(g.extensions), r = results(g), n = g.players.length;
  const cat = cats.find((c) => c.id === ui.cat) || cats[0];
  ui.cat = cat.id;
  const label = (c) => rowLabel(g, c), guided = data.guide && !g.finished;
  const pick = (c, p) => { Object.assign(ui, { cat: c, p, fresh: true, minus: false }); render(); };

  const last = ui.p === n - 1;
  const nextCat = last ? cats[(cats.indexOf(cat) + 1) % cats.length] : cat, nextP = last ? 0 : ui.p + 1;

  return [
    h('div', { class: 'bar' },
      guided ? guideBar(g) : [h('h1', null, 'Feuille de score'), h('span', { class: 'dim used' }, extNames(g))],
      updateButton(), iconButton('gear', 'Options', openSettings),
      g.finished
        ? h('button', { type: 'button', class: 'solid', onclick: () => go('board') }, 'Palmarès')
        : h('button', { type: 'button', class: guided && guideAt(g).step.key !== 'end' ? 'ghost' : 'solid', onclick: askFinish }, 'Terminer la partie')),
    h('div', { class: 'cols sheet' + (g.teams ? ' teams' : ''), style: { '--rows': cats.length } },
      h('div', { class: 'table' },
        h('table', { class: 'grid panel' + (n > 5 ? ' many' : '') },
          h('thead', null,
            g.teams && h('tr', { class: 'bands' }, h('td'), pairs(g).map((k) => h('th', { scope: 'colgroup', colspan: 2, class: 'team' + k }, 'Équipe ' + (k + 1)))),
            h('tr', null, h('th', { scope: 'col' }, h('div', { class: 'corner' }, 'Catégorie')),
            g.players.map((pl, p) => h('th', { scope: 'col' },
              h('button', { type: 'button', class: 'who', 'aria-label': `${pl.name}, ${pl.wonder}${pl.side ? ', face ' + SIDES[pl.side] : ''}, modifier`, onclick: () => editPlayer(g, p) },
                h('b', null, pl.name), h('small', null, h('span', null, pl.wonder), sideIcon(pl.side))))))),
          h('tbody', null, cats.map((c) => h('tr', { class: 'c-' + c.id },
            h('th', { scope: 'row' }, h('button', { type: 'button', class: 'label', 'data-k': 'l-' + c.id, 'aria-label': label(c) + ', explications', onclick: () => showInfo(g, c) },
              h('span', null, label(c)), icon(ICONS.info, 24, 1.8))),
            g.players.map((pl, p) => {
              const v = cellPoints(g, c.id, p);
              return h('td', null, h('button', {
                type: 'button', class: 'cell', 'data-k': c.id + p, 'aria-current': c.id === cat.id && p === ui.p ? 'true' : null,
                'aria-label': `${pl.name}, ${label(c)}, ${v === null ? 'à remplir' : plural(v, 'point')}`,
                onclick: () => pick(c.id, p)
              }, fmt(v)));
            })))),
          g.teams ? h('tfoot', null,
            h('tr', { class: 'solo' }, h('th', { scope: 'row' }, h('div', { class: 'total-label' }, 'Score de chacun')), r.totals.map((t) => h('td', null, fmt(t)))),
            h('tr', null, h('th', { scope: 'row' }, h('div', { class: 'total-label' }, 'Total équipe')),
              pairs(g).map((k) => h('td', { colspan: 2 }, h('div', { class: 'total' + (r.started && r.ranks[2 * k] === 1 ? ' first' : '') },
                h('span', null, fmt(r.sums[2 * k])), h('small', null, r.started ? (r.ranks[2 * k] === 1 ? '1re' : r.ranks[2 * k] + 'e') : '–'))))))
          : h('tfoot', null, h('tr', null,
            h('th', { scope: 'row' }, h('div', { class: 'total-label' }, 'Total')),
            r.totals.map((t, p) => h('td', null,
              h('div', { class: 'total' + (r.started && r.ranks[p] === 1 ? ' first' : '') },
                h('span', null, fmt(t)), h('small', null, r.started ? (r.ranks[p] === 1 ? '1er' : r.ranks[p] + 'e') : '–')))))))),
      h('div', { class: 'entry panel' + (cat.id === 'mil' ? ' military' : '') },
        h('div', { class: 'title' }, h('div', null, h('h2', null, label(cat)), h('div', { class: 'dim' }, g.players[ui.p].name)),
          iconButton('info', 'Comment compter cette catégorie', () => showInfo(g, cat), { class: 'help' }),
          cat.id === 'mil' && h('div', { class: 'modes', role: 'group', 'aria-label': 'Façon de saisir' }, [['Jetons', false], ['Pavé', true]].map(([t, pad]) =>
            h('button', { type: 'button', class: 'chip', 'data-k': 'm-' + t, 'aria-pressed': String(data.milPad === pad), onclick: () => { data.milPad = pad; Object.assign(ui, { fresh: true, minus: false }); persist(); render(); } }, t)))),
        cat.id === 'mil' && !data.milPad ? tokenTool(g) : cat.id === 'sci' ? scienceTool(g) : padTool(g, cat),
        h('div', { class: 'points split' }, h('span', { class: 'dim' }, 'Points marqués'), h('b', null, fmt(r.detail[ui.p][cat.id]))),
        h('button', { type: 'button', class: 'next', 'data-k': 'next', onclick: () => pick(nextCat.id, nextP) },
          'Suivant : ' + (last ? label(nextCat) : g.players[nextP].name))))
  ];
}

const toggled = (list, id) => Object.keys(EXTENSIONS).filter((e) => (e === id ? !list.includes(e) : list.includes(e)));

function scienceTool(g) {
  const s = g.entries.sci[ui.p] || [0, 0, 0, 0], b = bestScience(s);
  const bump = (i, d) => {
    const next = [...s];
    next[i] = Math.max(0, Math.min(MAX_SYMBOLS, next[i] + d));
    g.entries.sci[ui.p] = next;
    touch(g); render();
  };
  const placed = b.add.map((a, i) => (a ? a + ' en ' + SYMBOLS[i][2] : '')).filter(Boolean).join(', ');
  return h('div', { class: 'tool' },
    h('div', { class: 'symbols' }, SYMBOLS.map(([label, d], i) => h('div', { class: 'symbol' },
      icon(d, 32), h('span', null, label),
      h('button', { type: 'button', 'data-k': 'dec' + i, 'aria-label': 'Retirer ' + label, onclick: () => bump(i, -1) }, '−'),
      h('b', null, String(s[i])),
      h('button', { type: 'button', 'data-k': 'inc' + i, 'aria-label': 'Ajouter ' + label, onclick: () => bump(i, 1) }, '+')))),
    h('div', { class: 'math' },
      h('div', { class: 'split' }, h('span', null, 'Symboles identiques'), h('b', null, b.n.map((x) => x + '²').join(' + ') + ' = ' + b.squares)),
      h('div', { class: 'split' }, h('span', null, 'Trios différents'), h('b', null, `${b.sets} × 7 = ${b.sets * 7}`)),
      h('p', null, placed ? `Symbole au choix placé au mieux : ${placed}.` : 'Ajoute un symbole au choix, l’app le place là où il rapporte le plus.')));
}

// ---------- Guide de partie ----------

function guideAt(g) {
  const steps = guideSteps(g.extensions), k = steps.findIndex((s) => s.key === g.step);
  // Une partie d'avant la fiche de mise en place reprend à la première étape de jeu.
  const i = k < 0 ? 1 : k;
  return { steps, i, step: steps[i] };
}

// Une barre dans l'en-tête, à la place du titre : elle ne prend pas de place à la feuille.
function guideBar(g) {
  const { steps, i, step } = guideAt(g), sea = /^nav/.test(step.key), war = sea || /^mil/.test(step.key) ? +step.key[3] - 1 : -1;
  const age = (s) => s.key.match(/\d$/)?.[0];
  const move = (d) => {
    const to = steps[i + d];
    g.step = to.key; touch(g); render();
    if (d > 0 && age(to) && age(to) !== age(step)) carve(to.title);
  };
  const settled = war >= 0 && (sea ? g.seas : g.wars)[war];
  return h('div', { class: 'guide', role: 'group', 'aria-label': 'Guide de partie' },
    iconButton('back', 'Étape précédente', () => move(-1), { disabled: i === 0 }),
    h('button', { type: 'button', class: 'now', 'data-k': 'g-now', 'aria-label': `${step.title}, ${step.text}. Détails`, onclick: () => (step.key === 'setup' ? showPrep(g) : showStep(g)) },
      h('b', null, step.title), h('small', null, settled ? step.text + ' : réglés' : step.text)),
    war >= 0 && h('button', { type: 'button', class: settled ? 'ghost' : 'solid', 'data-k': 'g-war', onclick: () => (sea ? askSea : askWar)(g, war, move) }, settled ? 'Revoir' : 'Régler'),
    i < steps.length - 1 && h('button', { type: 'button', class: war >= 0 && !settled ? 'ghost' : 'solid', 'data-k': 'g-next', onclick: () => move(1) }, war >= 0 && !settled ? 'Passer' : 'Suite'));
}

// Rappel de mise en place : ce que chaque joueur reçoit.
function showPrep(g) {
  const d = openDialog('Pour chaque joueur', h('ul', { class: 'prep' }, prepList(g.extensions).map((x) => h('li', { 'data-k': 'prep-' + x.id },
    art(x.art, '', 52), h('b', null, String(x.n)), h('span', null, x.text, x.note && h('small', null, x.note))))), [
    { label: 'C’est prêt', kind: 'solid', act: () => { if (g.step === 'setup') { g.step = guideAt(g).steps[1].key; touch(g); render(); } } }
  ]);
  d.classList.add('prep-box');
}
function showStep(g) {
  const { steps, i, step } = guideAt(g);
  openDialog(`${step.title} : ${step.text}`, h('div', { class: 'explain' }, h('ul', null, step.more.map((x) => h('li', null, x))),
    steps[i + 1] && h('p', { class: 'note' }, `Ensuite : ${steps[i + 1].title}, ${steps[i + 1].text.toLowerCase()}.`)), [
    { label: 'Fermer', kind: 'solid' },
    { label: 'Masquer le guide', act: () => { data.guide = false; persist(); render(); } }
  ]);
}

// Qui gagne entre voisins ? L'app donne ensuite les jetons aux deux joueurs.
function askWar(g, age, move) {
  const n = g.players.length, old = g.wars[age], picks = { ...old?.picks }, name = (p) => g.players[p].name;
  let dip = [...(old?.dip || [])], adding = null;
  const boards = (old?.boards || []).map((x) => ({ ...x })), boarding = h('div', { class: 'boarding' });
  const list = h('div', { class: 'duels' }), error = h('p', { role: 'alert' });
  const draw = () => {
    error.textContent = '';
    const pairs = conflictPairs(n, g.teams, dip);
    const duel = (a, b, won, key, pick, extra) => h('div', { class: 'duel' + (extra ? ' extra' : ''), role: 'group', 'aria-label': `${extra ? 'Débarquement, ' : ''}${name(a)} contre ${name(b)}` },
      [[a, name(a)], [-1, 'Égalité'], [b, name(b)]].map(([v, t]) =>
        h('button', { type: 'button', class: 'chip', 'data-k': `${key}:${v}`, 'aria-pressed': String(won === v), onclick: () => { pick(v); draw(); } }, t)), extra);
    list.replaceChildren(...pairs.map((pair) => {
      const k = pairKey(pair);
      return duel(pair.a, pair.b, picks[k], 'd' + k, (v) => { picks[k] = v; });
    }), ...(pairs.length ? [] : [h('p', null, 'Aucun conflit entre voisins pendant cet Âge.')]));
    // Débarquements : on désigne l'attaquant, puis sa cible, et le duel s'ajoute.
    if (!g.extensions.includes('armada')) return;
    boarding.replaceChildren(...(boards.length ? [h('p', null, 'Débarquements')] : []), ...boards.map((x, i) => duel(x.a, x.b, x.w, 'b' + i, (v) => { x.w = v; },
      h('button', { type: 'button', class: 'chip', 'data-k': 'b-rm' + i, 'aria-label': 'Retirer ce débarquement', onclick: () => { boards.splice(i, 1); draw(); } }, '×'))),
    adding
      ? h('div', null, h('p', null, adding.a === undefined ? 'Débarquement : qui a joué la carte ?' : `Qui est visé par ${name(adding.a)} ?`),
        h('div', { class: 'chips' }, g.players.map((pl, p) => p !== adding.a && h('button', { type: 'button', class: 'chip', 'data-k': 'b-who' + p, onclick: () => {
          if (adding.a === undefined) adding = { a: p }; else { boards.push({ a: adding.a, b: p }); adding = null; }
          draw();
        } }, pl.name)), h('button', { type: 'button', class: 'chip', 'data-k': 'b-no', onclick: () => { adding = null; draw(); } }, 'Annuler le débarquement')))
      : h('button', { type: 'button', class: 'chip', 'data-k': 'b-add', onclick: () => { adding = {}; draw(); } }, 'Ajouter un débarquement'));
  };
  draw();
  const typed = g.players.some((_, p) => g.entries.mil[p] !== null && !g.tokens[p]);
  const d = openDialog(`Conflits de l’Âge ${['I', 'II', 'III'][age]} : qui gagne ?`, h('div', null,
    h('p', null, g.teams ? 'Touche le plus fort de chaque duel entre équipes voisines.' : 'Touche le plus fort de chaque paire de voisins, dans l’ordre de la feuille.'), list, g.extensions.includes('armada') && boarding,
    g.extensions.includes('cities') && h('div', { class: 'dip' }, h('p', null, 'Jeton Diplomatie utilisé par :'), h('div', { class: 'chips' }, g.players.map((pl, p) => {
      const b = h('button', { type: 'button', class: 'chip', 'data-k': 'dip' + p, 'aria-pressed': String(dip.includes(p)), onclick: () => {
        dip = dip.includes(p) ? dip.filter((x) => x !== p) : [...dip, p];
        b.setAttribute('aria-pressed', String(dip.includes(p))); draw();
      } }, pl.name);
      return b;
    }))),
    typed && h('p', null, 'Un total tapé au pavé sera remplacé par les jetons.'), error), [
    { label: 'Donner les jetons', kind: 'solid', act: () => {
      const pairs = conflictPairs(n, g.teams, dip), left = pairs.filter((x) => picks[pairKey(x)] === undefined).length + boards.filter((x) => x.w === undefined).length;
      if (adding) { error.textContent = 'Termine le débarquement, ou annule-le.'; return false; }
      if (left) { error.textContent = left > 1 ? `Il reste ${left} duels à régler.` : 'Il reste 1 duel à régler.'; return false; }
      applyWar(g, age, { picks: Object.fromEntries(pairs.map((x) => [pairKey(x), picks[pairKey(x)]])), dip, boards });
      Object.assign(ui, { cat: 'mil', fresh: true, minus: false });
      move(1);
    } },
    { label: 'Annuler' }
  ]);
  d.classList.add('wide', 'war');
}

// Puissance maritime de chacun : l'app classe les joueurs et note les points.
function askSea(g, age, move) {
  // Les forces augmentent d'un Âge à l'autre : on repart de celles du précédent.
  const saved = g.seas[age], base = saved || g.seas.slice(0, age).reverse().find(Boolean) || g.players.map(() => 0);
  const forces = base.map(seaForce), out = g.players.map((_, p) => !!saved && saved[p] < 0);
  // Un effet d'Armada permet de rester à l'écart : la force est gardée, mais ignorée.
  const played = () => forces.map((x, p) => (out[p] ? -x - 1 : x));
  const list = h('div', { class: 'fleets' });
  const rows = g.players.map((pl, p) => {
    const force = h('b', null), gain = h('span', { class: 'gain', role: 'status' });
    const bump = (d) => { forces[p] = Math.max(0, Math.min(99, forces[p] + d)); draw(); };
    list.append(h('div', { class: 'symbol fleet' }, h('span', { class: 'who-sea' }, pl.name),
      h('button', { type: 'button', 'data-k': 'sea-' + p, 'aria-label': 'Baisser la puissance maritime de ' + pl.name, onclick: () => bump(-1) }, '−'), force,
      h('button', { type: 'button', 'data-k': 'sea+' + p, 'aria-label': 'Augmenter la puissance maritime de ' + pl.name, onclick: () => bump(1) }, '+'), gain));
    return { force, gain };
  });
  const draw = () => {
    const pts = navalPoints(age, played());
    rows.forEach((r, p) => { r.force.textContent = forces[p]; r.gain.textContent = pts[p] ? fmt(pts[p]).replace(/^(?=\d)/, '+') : out[p] ? '–' : '0'; r.gain.className = 'gain' + (pts[p] > 0 ? ' up' : pts[p] < 0 ? ' down' : ''); });
  };
  draw();
  const d = openDialog(`Conflit maritime de l’Âge ${['I', 'II', 'III'][age]} : quelle force ?`, h('div', null,
    h('p', null, 'Compte les symboles maritimes de chacun : cartes, chantier naval, îles et Merveille.'), list,
    h('div', { class: 'dip' }, h('p', null, 'Une carte permet de ne pas participer :'), h('div', { class: 'chips' }, g.players.map((pl, p) => {
      const b = h('button', { type: 'button', class: 'chip', 'data-k': 'sea-out' + p, 'aria-pressed': String(out[p]), onclick: () => { out[p] = !out[p]; b.setAttribute('aria-pressed', String(out[p])); draw(); } }, pl.name);
      return b;
    })))), [
    { label: 'Noter les points', kind: 'solid', act: () => {
      applySea(g, age, played());
      Object.assign(ui, { cat: 'nav', fresh: true, minus: false });
      move(1);
    } },
    { label: 'Annuler' }
  ]);
  d.classList.add('wide', 'sea');
}

// Jetons militaires : on compte, l'app additionne.
function tokenTool(g) {
  const typed = g.entries.mil[ui.p] !== null && !g.tokens[ui.p];
  const s = g.tokens[ui.p] || [0, 0, 0, 0];
  const bump = (i, d) => {
    const next = [...s];
    next[i] = Math.max(0, Math.min(MAX_SYMBOLS, next[i] + d));
    // « − » sur un compteur vide ne doit pas effacer un total déjà tapé.
    if (typed && next[i] === s[i]) return;
    g.tokens[ui.p] = next;
    g.entries.mil[ui.p] = tokenPoints(next);
    touch(g); render();
  };
  const won = tokenPoints([s[0], s[1], s[2], 0]);
  return h('div', { class: 'tool' },
    h('div', { class: 'symbols' }, TOKENS.map((label, i) => {
      const value = fmt(TOKEN_VALUES[i]).replace(/^(?=\d)/, '+'), name = i < 3 ? `une victoire ${label}` : 'une défaite';
      return h('div', { class: 'symbol' },
        h('span', { class: 'token' + (i < 3 ? '' : ' lost'), 'aria-hidden': 'true' }, value), h('span', null, label),
        h('button', { type: 'button', 'data-k': 'dec' + i, 'aria-label': 'Retirer ' + name, onclick: () => bump(i, -1) }, '−'),
        h('b', null, String(s[i])),
        h('button', { type: 'button', 'data-k': 'inc' + i, 'aria-label': 'Ajouter ' + name, onclick: () => bump(i, 1) }, '+'));
    })),
    h('div', { class: 'math' },
      h('div', { class: 'split' }, h('span', null, 'Victoires'), h('b', null, fmt(won))),
      h('div', { class: 'split' }, h('span', null, 'Défaites'), h('b', null, fmt(-s[3] || 0))),
      g.teams && !typed && h('p', null, 'En équipes : 2 jetons par conflit, ou 1 avec Diplomatie.'),
      typed && h('p', null, `Total tapé au pavé : ${fmt(g.entries.mil[ui.p])}.`, h('span', null, ' Ajouter un jeton le remplacera.'))));
}

function press(g, cat, k) {
  const row = g.entries[cat], cur = row[ui.p];
  let next = cur;
  if (k === 'neg') {
    if (!canFlip(g, cat)) return;
    if (cur) next = -cur; else ui.minus = !ui.minus;
    ui.fresh = cur ? false : ui.fresh;
  } else if (k === 'del') {
    ui.minus = false; ui.fresh = false;
    next = cur === null ? null : Math.trunc(cur / 10) || null;
  } else {
    const base = ui.fresh || cur === null ? 0 : cur;
    const usual = cat === 'debt' ? -1 : 1;
    const sign = Math.sign(base) || (ui.minus ? -usual : usual);
    const size = Math.abs(base) * 10 + k;
    if (size > 199) return;
    next = size ? sign * size : 0;
    if (size) ui.minus = false;
    ui.fresh = false;
  }
  row[ui.p] = next;
  if (cat === 'mil') g.tokens[ui.p] = null;
  touch(g); render();
}

// Ajoute ou retire 1. Une case vide compte pour 0. Le chiffre tapé ensuite remplace le nombre.
const lowest = (g, cat) => (cat === 'debt' || canFlip(g, cat) ? -199 : 0);
function bump(g, cat, d) {
  const row = g.entries[cat], next = (row[ui.p] ?? 0) + d;
  if (next > 199 || next < lowest(g, cat)) return;
  row[ui.p] = next;
  Object.assign(ui, { minus: false, fresh: true });
  if (cat === 'mil') g.tokens[ui.p] = null;
  touch(g); render();
}

function padTool(g, cat) {
  const raw = g.entries[cat.id][ui.p];
  const key = (label, k, aria, off) => h('button', { type: 'button', 'data-k': 'key' + k, 'aria-label': aria || label, disabled: off, onclick: () => press(g, cat.id, k) }, label);
  const unit = cat.id === 'coin' ? 'pièce' : 'point', now = raw ?? 0;
  const by = (label, d, aria, off) => h('button', { type: 'button', 'data-k': d > 0 ? 'inc' : 'dec', 'aria-label': aria, disabled: off, onclick: () => bump(g, cat.id, d) }, label);
  return h('div', { class: 'tool' },
    h('div', { class: 'info' },
      h('div', { class: 'readout' }, by('−', -1, `Retirer 1 ${unit}`, now <= lowest(g, cat.id)),
        h('span', { class: 'amount' }, h('span', { class: 'dim' }, cat.id === 'coin' ? 'Pièces' : 'Points'), h('b', null, ui.minus ? (cat.id === 'debt' ? '+' : '−') : fmt(raw))),
        by('+', 1, `Ajouter 1 ${unit}`, now >= 199)),
      h('div', { class: 'hint' }, hint(g, cat.id))),
    h('div', { class: 'keys' },
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => key(String(n), n)),
      key('±', 'neg', 'Changer de signe', !canFlip(g, cat.id)), key('0', 0), key('⌫', 'del', 'Effacer')));
}

function verdict(g) {
  const r = results(g), names = r.winners.map((p) => g.players[p].name), pts = plural(r.score, 'point').replace('-', '−');
  if (g.teams) {
    const teams = pairs(g).filter((k) => r.ranks[2 * k] === 1).map((k) => joinNames(names.splice(0, 2)));
    if (teams.length > 1) return `Victoire partagée entre les équipes ${teams.join(' / ')}, avec ${pts} et autant de pièces.`;
    return `L’équipe de ${teams[0]} gagne avec ${pts}${r.tieBroken ? ', grâce à ses pièces' : ''}.`;
  }
  if (names.length > 1) return `Victoire partagée entre ${joinNames(names)}, avec ${pts} et autant de pièces.`;
  return `${names[0]} gagne avec ${pts}${r.tieBroken ? ', grâce à ses pièces' : ''}.`;
}

// Écran de fin. `after` : à faire une fois l'écran fermé (rappel de sauvegarde).
function openPodium(g, after = () => {}) {
  const { list, edge, tieBroken } = podium(g), label = (id) => rowLabel(g, activeCategories(g.extensions).find((c) => c.id === id));
  const names = (e) => joinNames(e.members.map((p) => g.players[p].name));
  const winners = list.filter((e) => e.rank === 1), pts = plural(list[0].score, 'point').replace('-', '−');
  showPodium({
    title: winners.length > 1 ? 'Victoire partagée' : `${names(list[0])} ${g.teams ? 'gagnent' : 'gagne'} avec ${pts}`,
    reason: winners.length > 1 ? 'Même score et autant de pièces.' : tieBroken ? 'Même score que la 2e place : les pièces ont départagé.'
      : `Ce qui a fait la différence : ${label(edge.cat)}, ${fmt(edge.mine)} contre ${fmt(edge.theirs)} pour ${names(list[1])}.`,
    list: list.map((e) => {
      const pl = g.players[e.members[0]];
      return {
        name: names(e), rank: e.rank, team: !!g.teams, score: fmt(e.score),
        detail: g.teams ? e.members.map((p) => g.players[p].wonder).join(' et ') : pl.wonder, icon: !g.teams && pl.side ? ICONS[pl.side] : '',
        best: e.best && { id: e.best.cat, label: label(e.best.cat), points: fmt(e.best.points) },
        record: !g.teams && isRecord(data.games, g, e.members[0])
      };
    }),
    buttons: [['Voir la feuille', () => { openSheet(g); after(); }], ['Palmarès', () => { go('board'); after(); }, 'solid']]
  });
}

function askFinish() {
  const g = current(), r = results(g);
  const remove = { label: 'Supprimer cette partie', kind: 'danger', act: () => askDelete(g) };
  const pause = { label: 'Voir le palmarès et reprendre plus tard', act: () => go('board') };
  if (!r.started) {
    openDialog('Terminer la partie', h('p', null, 'La feuille est encore vide.'),
      [{ label: 'Continuer la saisie', kind: 'solid' }, pause, remove]);
    return;
  }
  openDialog('Terminer la partie', h('div', null, h('p', null, h('b', null, verdict(g))),
    r.empty > 0 && h('p', null, r.empty === 1 ? 'Il reste 1 case vide, elle comptera 0.' : `Il reste ${r.empty} cases vides, elles compteront 0.`)), [
    { label: 'Terminer et enregistrer', kind: 'solid', act: () => { g.finished = true; touch(g); go('board'); openPodium(g, remind); } },
    { label: 'Continuer la saisie' }, pause, remove
  ]);
}

function askDelete(g) {
  openDialog('Supprimer cette partie ?', h('p', null, `La partie du ${day(g.date)} avec ${joinNames(g.players.map((p) => p.name))} sera effacée pour de bon.`), [
    { label: 'Garder la partie', kind: 'solid' },
    { label: 'Supprimer', kind: 'danger', act: () => { data.games = data.games.filter((x) => x !== g); persist(); go('board'); } }
  ]);
}

function wonderSelect(value, onpick, attrs) {
  const opt = (w) => h('option', { value: w }, w);
  return h('select', { ...attrs, value: undefined, onchange: (e) => onpick(e.target.value) },
    !value && h('option', { value: '' }, 'Merveille'),
    WONDERS.filter((w) => !w.ext).map((w) => opt(w.name)), h('optgroup', { label: 'Extensions' }, WONDERS.filter((w) => w.ext).map((w) => opt(w.name))), opt(OTHER),
    value && value !== OTHER && !WONDERS.some((w) => w.name === value) && opt(value));
}

function editPlayer(g, p) {
  const pl = g.players[p];
  const input = h('input', { type: 'text', value: pl.name, maxlength: 24, autocomplete: 'off', autocapitalize: 'words', enterkeyhint: 'done' });
  let wonder = pl.wonder;
  const side = h('select', null, h('option', { value: '' }, 'Non notée'), h('option', { value: 'jour' }, 'Jour'), h('option', { value: 'nuit' }, 'Nuit'));
  side.value = pl.side;
  const select = wonderSelect(wonder, (w) => { wonder = w; });
  select.value = wonder;
  const error = h('p', { role: 'alert' });
  openDialog('Modifier le joueur', h('div', null,
    h('label', { class: 'field' }, 'Nom', input), h('label', { class: 'field' }, 'Merveille', select), h('label', { class: 'field' }, 'Face de la Merveille', side), error), [
    { label: 'Enregistrer', kind: 'solid', act: () => {
      const name = tidy(input.value);
      const why = !name ? 'Il faut un nom.'
        : g.players.some((x, i) => i !== p && nameKey(x.name) === nameKey(name)) ? 'Un autre joueur porte déjà ce nom.'
        : wonder !== OTHER && g.players.some((x, i) => i !== p && x.wonder === wonder) ? 'Cette Merveille est déjà prise.' : '';
      if (why) { error.textContent = why; return false; }
      g.players[p] = { name: knownName(name), wonder, side: side.value };
      touch(g); render();
    } },
    { label: 'Annuler' }
  ]);
}

// ---------- Nouvelle partie ----------

const tidy = (s) => s.trim().replace(/\s+/g, ' ');
// Reprend l'orthographe déjà connue, pour ne pas compter la même personne deux fois.
function knownName(name) {
  for (const g of finished()) for (const p of g.players) if (nameKey(p.name) === nameKey(name)) return p.name;
  return name;
}

function setupProblem() {
  const { players } = ui.setup;
  if (players.some((p) => !tidy(p.name))) return 'Il manque un nom.';
  const seen = new Set();
  for (const p of players) {
    if (seen.has(nameKey(p.name))) return `« ${tidy(p.name)} » apparaît deux fois.`;
    seen.add(nameKey(p.name));
  }
  const no = players.find((p) => !p.wonder);
  return no ? `Choisis la Merveille de ${tidy(no.name)}.` : '';
}

// Tirage pour toute la table, d'un seul coup.
function drawAll() {
  const s = ui.setup;
  drawWonders(s.players.length, s.extensions).forEach((d, i) => Object.assign(s.players[i], d));
  s.drawn = true;
  render();
  revealCards(s.players, ICONS, drawAll);
}

// Places autour de la table : facultatif, la liste prend simplement cet ordre.
function placeAll() {
  const s = ui.setup;
  openSeats(s.players, !!s.teams && canTeam(s.players.length, s.extensions), (order) => {
    order.forEach((p) => { p.seated = true; });
    s.players = order;
    render();
  });
}

function toggleExtension(id) {
  const s = ui.setup;
  s.extensions = toggled(s.extensions, id);
  // Après un tirage, une Merveille dont l'extension vient d'être retirée est retirée au sort.
  if (s.drawn && !s.extensions.includes(id)) {
    for (const p of s.players) {
      if (WONDERS.find((w) => w.name === p.wonder)?.ext === id) Object.assign(p, drawWonders(1, s.extensions, s.players.map((q) => q.wonder))[0]);
    }
  }
  render();
}

function setupScreen() {
  const teamable = canTeam(ui.setup.players.length, ui.setup.extensions), team = !!ui.setup.teams && teamable;
  const { players, extensions } = ui.setup;
  const known = leaderboard(finished()).map((r) => r.name);
  const start = h('button', { type: 'button', class: 'go', 'data-k': 'go', onclick: startGame }, `Commencer à ${players.length} joueurs`);
  const missing = h('div', { class: 'missing', role: 'status' });
  const check = () => { const why = setupProblem(); start.disabled = !!why; missing.textContent = why; missing.hidden = !why; };
  const swapUp = (i) => { [players[i - 1], players[i]] = [players[i], players[i - 1]]; render(); };

  const screen = [
    h('div', { class: 'bar' }, homeButton(), h('h1', null, 'Nouvelle partie'), updateButton(),
      h('button', { type: 'button', class: 'ghost', onclick: () => go('board') }, 'Palmarès')),
    h('div', { class: 'cols' },
      h('div', { class: 'players panel scroll' },
        h('div', { class: 'draw' }, h('h2', null, 'Joueurs'),
          h('button', { type: 'button', class: 'ghost', 'data-k': 'seats', onclick: placeAll }, 'Placer à table'),
          h('button', { type: 'button', class: 'ghost', 'data-k': 'draw', onclick: drawAll }, icon(ICONS.dice, 24, 2.2), ui.setup.drawn ? 'Relancer' : 'Tirer au sort')),
        h('p', { class: 'dim' }, players.every((p) => p.seated) ? 'Places choisies : la liste suit l’ordre de la table.'
          : data.guide ? 'Place les joueurs à table, ou suis son ordre dans la liste : il sert aux conflits entre voisins.' : 'Tire les Merveilles au sort, ou choisis-les une par une.'),
        h('datalist', { id: 'known' }, known.map((n) => h('option', { value: n }))),
        players.map((p, i) => {
          const who = tidy(p.name) || 'joueur ' + (i + 1);
          // Choisir une Merveille déjà prise échange les deux.
          const select = wonderSelect(p.wonder, (w) => {
            const other = w !== OTHER && players.find((q) => q !== p && q.wonder === w);
            if (other) other.wonder = p.wonder;
            p.wonder = w; render();
          }, { 'aria-label': 'Merveille de ' + who, 'data-k': 'w' + i });
          select.value = p.wonder;
          return [team && i % 2 === 0 && h('div', { class: 'team-head team' + i / 2 }, 'Équipe ' + (i / 2 + 1)), h('div', { class: 'player' },
            h('input', {
              type: 'text', value: p.name, placeholder: 'Nom du joueur', 'aria-label': 'Nom du joueur ' + (i + 1), 'data-k': 'n' + i,
              maxlength: 24, list: 'known', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', autocapitalize: 'words', enterkeyhint: 'done',
              oninput: (e) => { p.name = e.target.value; check(); },
              onkeydown: (e) => { if (e.key === 'Enter') e.target.blur(); }
            }),
            select,
            // Facultatif : touche pour passer de Jour à Nuit, puis à non noté.
            h('button', { type: 'button', class: 'square side-pick' + (p.side ? ' set' : ''), 'data-k': 'side' + i, 'aria-label': `Face de la Merveille de ${who} : ${p.side ? SIDES[p.side] : 'non notée'}`,
              onclick: () => { p.side = { '': 'jour', jour: 'nuit', nuit: '' }[p.side]; render(); } }, sideIcon(p.side), SIDES[p.side]),
            h('button', { type: 'button', class: 'square', 'data-k': 'up' + i, disabled: i === 0, 'aria-label': 'Monter ' + who, onclick: () => swapUp(i) }, icon('M4 13l6-6 6 6', 20)),
            h('button', { type: 'button', class: 'square', 'data-k': 'rm' + i, disabled: players.length <= MIN_PLAYERS, 'aria-label': 'Retirer ' + who, onclick: () => { players.splice(i, 1); render(); } }, icon('M5 5l10 10M15 5L5 15', 20)))];
        }),
        players.length < MAX_PLAYERS && h('button', { type: 'button', class: 'add', 'data-k': 'add', onclick: () => {
          players.push({ name: '', wonder: '', side: '' }); render();
          app.querySelector(`[data-k="n${players.length - 1}"]`)?.focus();
        } }, 'Ajouter un joueur')),
      h('div', { class: 'side' },
        h('div', { class: 'exts panel scroll' }, h('h2', null, 'Extensions utilisées'),
          Object.entries(EXTENSIONS).map(([id, e]) => h('button', {
            type: 'button', class: 'switch', role: 'switch', 'data-k': 's-' + id, 'aria-checked': String(extensions.includes(id)),
            onclick: () => toggleExtension(id)
          }, h('span', null, h('b', null, e.name), h('small', null, e.adds)), h('span', { class: 'track' }))),
          h('button', { type: 'button', class: 'switch team-switch', role: 'switch', 'data-k': 's-teams', 'aria-checked': String(team), disabled: !teamable, onclick: () => { ui.setup.teams = !team; render(); } },
            h('span', null, h('b', null, 'Jouer en équipes'), h('small', null, teamable ? 'Équipes de 2, dans l’ordre de la liste' : 'À 4 ou 6 joueurs, avec Cities ou Armada')), h('span', { class: 'track' }))),
        missing, start))
  ];
  check();
  return screen;
}

function startGame() {
  if (setupProblem()) return;
  const begin = () => {
    const g = newGame(ui.setup.players.map((p) => ({ name: knownName(tidy(p.name)), wonder: p.wonder, side: p.side })), ui.setup.extensions,
      !!ui.setup.teams && canTeam(ui.setup.players.length, ui.setup.extensions));
    data.games.push(g);
    persist();
    // Demande à l'iPad de ne pas effacer les données quand il manque de place.
    navigator.storage?.persist?.().catch(() => {});
    openSheet(g);
    if (data.guide) showPrep(g);
  };
  const old = running();
  if (!old) return begin();
  openDialog('Une partie est déjà en cours', h('p', null, `Celle du ${day(old.date)} avec ${joinNames(old.players.map((p) => p.name))} n’est pas terminée.`), [
    { label: 'Reprendre la partie en cours', kind: 'solid', act: () => openSheet(old) },
    { label: 'La supprimer et commencer la nouvelle', kind: 'danger', act: () => { data.games = data.games.filter((g) => g !== old); begin(); } }
  ]);
}

// ---------- Palmarès ----------

function boardScreen() {
  const games = finished(), rows = leaderboard(games), max = Math.max(1, ...rows.map((r) => r.wins)), live = running();
  return [
    h('div', { class: 'bar' }, homeButton(), h('h1', null, 'Palmarès'), updateButton(), iconButton('gear', 'Options', openSettings),
      (live || games[0]) && h('button', { type: 'button', class: 'ghost', onclick: () => openSheet(live || games[0]) }, live ? 'Partie en cours' : 'Dernière feuille'),
      h('button', { type: 'button', class: 'solid', onclick: openSetup }, 'Nouvelle partie')),
    h('div', { class: 'cols' },
      h('div', { class: 'wins panel scroll' },
        h('div', { class: 'split' }, h('h2', null, 'Victoires'), h('span', { class: 'dim' }, plural(games.length, 'partie'))),
        rows.length ? rows.map((r) => h('div', { class: 'rank' + (r.wins && r.wins === max ? ' first' : '') },
          h('b', null, String(r.wins)),
          h('div', null,
            h('div', { class: 'split' }, h('span', { class: 'name' }, r.name), h('small', null, r.rate + ' % de victoires')),
            h('div', { class: 'meter' }, h('i', { style: { width: (100 * r.wins) / max + '%' } })),
            h('small', null, `Moyenne ${fmt(r.average)}, record ${fmt(r.best)}`))))
          : h('p', { class: 'dim' }, 'Le classement apparaîtra après la première partie terminée.')),
      h('div', { class: 'recent panel scroll' },
        h('h2', null, 'Dernières parties'),
        games.length ? h('table', { class: 'games' },
          h('thead', null, h('tr', null, [['Date', 20], ['Vainqueur', 28], ['Score', 14], ['Extensions', 38]].map(([t, w]) =>
            h('th', { scope: 'col', class: t === 'Score' && 'num', style: { width: w + '%' } }, t)))),
          h('tbody', null, games.map((g) => {
            const r = results(g), w = r.winners.map((p) => g.players[p]);
            return h('tr', { onclick: () => openGame(g) },
              h('th', { scope: 'row' }, h('button', { type: 'button', 'aria-label': 'Ouvrir la partie du ' + day(g.date) }, day(g.date))),
              h('td', null, g.teams && w.length === 2 ? 'Équipe ' + joinNames(w.map((x) => x.name)) : w.length > 1 ? joinNames(w.map((x) => x.name)) : `${w[0].name}, ${w[0].wonder}`),
              h('td', { class: 'num' }, fmt(r.score)),
              h('td', null, extNames(g)));
          })))
          : h('p', { class: 'dim empty' }, 'Aucune partie terminée pour l’instant.')))
  ];
}

function openGame(g) {
  openDialog('Partie du ' + day(g.date), h('p', null, verdict(g)), [
    { label: 'Voir le podium', kind: 'solid', act: () => openPodium(g) },
    { label: 'Ouvrir la feuille', act: () => openSheet(g) },
    { label: 'Fermer' },
    { label: 'Supprimer cette partie', kind: 'danger', act: () => askDelete(g) }
  ]);
}

// ---------- Options ----------

function remind() {
  if (!shouldRemind(data)) return;
  const n = unsaved(data).length, status = h('p', { role: 'status' });
  const d = openDialog('Pense à la sauvegarde', h('div', null,
    h('p', null, `${n > 1 ? n + ' parties ne sont' : '1 partie n’est'} que sur cet iPad. Un export les met à l’abri, par exemple dans iCloud Drive.`), status), [
    { label: 'Exporter maintenant', kind: 'solid', act: () => { exportGames((t, ok) => { status.textContent = t; if (ok) d.close(); }); return false; } },
    { label: 'Plus tard' }
  ]);
}

function openSettings() {
  const status = h('p', { role: 'status' });
  const say = (t) => { status.textContent = t; };
  const pickFile = (accept, act) => {
    const f = h('input', { type: 'file', accept, hidden: true, onchange: async () => { if (f.files[0]) await act(f.files[0]); f.remove(); } });
    d.append(f); f.click();
  };
  const glass = h('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': String(data.glass), onclick: () => {
    data.glass = !data.glass; persist(); applyLook();
    glass.setAttribute('aria-checked', String(data.glass)); photoRow.hidden = !data.glass;
  } }, h('span', null, h('b', null, 'Effet verre'), h('small', null, 'Fond en couleur ou photo de ton choix')), h('span', { class: 'track' }));
  const photoRow = h('div', { class: 'stack row' },
    h('button', { type: 'button', class: 'ghost', onclick: () => pickFile('image/*', async (file) => {
      try { await savePhoto(await shrink(file)); await applyLook(); say('Photo enregistrée.'); } catch { say('Cette image n’a pas pu être lue ou enregistrée.'); }
    }) }, 'Choisir une photo'),
    h('button', { type: 'button', class: 'ghost', onclick: async () => { await savePhoto(null).catch(() => {}); applyLook(); say('Photo retirée.'); } }, 'Retirer la photo'));
  photoRow.hidden = !data.glass;

  const motion = h('button', { type: 'button', class: 'switch', role: 'switch', 'data-k': 'o-motion', 'aria-checked': String(data.motion), onclick: () => {
    data.motion = !data.motion; setStill(!data.motion); persist(); motion.setAttribute('aria-checked', String(data.motion));
  } }, h('span', null, h('b', null, 'Animations'), h('small', null, 'Mosaïque, colonnes, cartes et podium')), h('span', { class: 'track' }));

  const g = ui.screen === 'sheet' ? current() : null;
  const choice = (list, isOn, pick) => h('div', { class: 'chips', role: 'group' }, list.map(([id, label]) => {
    const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(isOn(id)), onclick: () => {
      pick(id);
      [...b.parentNode.children].forEach((x, i) => x.setAttribute('aria-pressed', String(isOn(list[i][0]))));
    } }, label);
    return b;
  }));
  const late = () => {
    const n = unsaved(data).length;
    return (data.lastExport ? `Dernier export le ${day(data.lastExport)}. ` : 'Aucun export pour l’instant. ') + (n ? `${plural(n, 'partie')} à sauvegarder.` : '');
  };
  const saved = h('p', null, late());

  // Extensions de la partie ouverte : figées tant que le verrou est activé.
  const extChips = g && choice(Object.entries(EXTENSIONS).map(([id, e]) => [id, e.name]), (id) => g.extensions.includes(id), (id) => { g.extensions = toggled(g.extensions, id); touch(g); render(); });
  const extNote = g && h('p');
  const lock = h('button', { type: 'button', class: 'switch', role: 'switch', onclick: () => { data.lockExt = !data.lockExt; persist(); showLock(); } },
    h('span', null, h('b', null, 'Verrouiller les extensions'), h('small', null, 'Figées une fois la partie lancée')), h('span', { class: 'track' }));
  const guide = h('button', { type: 'button', class: 'switch', role: 'switch', 'data-k': 'o-guide', 'aria-checked': String(data.guide), onclick: () => {
    data.guide = !data.guide; guide.setAttribute('aria-checked', String(data.guide)); persist(); if (g) render();
  } }, h('span', null, h('b', null, 'Guide de partie'), h('small', null, 'Suit les Âges en haut de la feuille')), h('span', { class: 'track' }));
  const showLock = () => {
    lock.setAttribute('aria-checked', String(data.lockExt));
    if (!g) return;
    for (const b of extChips.children) b.disabled = data.lockExt;
    extNote.textContent = data.lockExt ? 'Pour corriger un oubli, désactive le verrou.' : 'Retirer une extension masque ses lignes sans effacer les scores.';
  };
  showLock();

  const d = openDialog('Options', h('div', { class: 'options' },
    h('section', null, h('h3', null, g ? 'Cette partie' : 'Parties'), extChips, extNote, h('div', { class: 'duo' }, guide, lock),
      g && h('div', { class: 'stack row' },
        h('button', { type: 'button', class: 'ghost', onclick: () => { d.close(); go('home'); } }, 'Accueil'),
        h('button', { type: 'button', class: 'ghost', onclick: () => { d.close(); go('rules'); } }, 'Règles du jeu'))),
    h('section', null, h('h3', null, 'Apparence'),
      h('div', { class: 'line' }, h('span', null, 'Grands chiffres'),
        choice([['marcellus', 'Marcellus'], ['commissioner', 'Commissioner']], (id) => data.digits === id, (id) => { data.digits = id; persist(); applyLook(); })),
      h('div', { class: 'duo' }, glass, motion), photoRow),
    h('section', null, h('h3', null, 'Sauvegarde'), saved,
    h('div', { class: 'stack row' },
      h('button', { type: 'button', class: 'ghost', disabled: !data.games.length, onclick: () => exportGames((t) => { say(t); saved.textContent = late(); if (ui.screen === 'home') render(); }) }, 'Exporter'),
      h('button', { type: 'button', class: 'ghost', onclick: () => pickFile('.json,application/json', async (file) => {
        try {
          const m = mergeGames(data.games, parseImport(await file.text()));
          data.games = m.games; persist(); render(); saved.textContent = late();
          say([m.added ? plural(m.added, 'partie') + (m.added > 1 ? ' ajoutées.' : ' ajoutée.') : 'Aucune nouvelle partie.',
            m.updated ? plural(m.updated, 'partie') + ' mise' + (m.updated > 1 ? 's' : '') + ' à jour.' : '',
            m.skipped ? 'La partie en cours du fichier est ignorée, car une autre est en cours ici.' : ''].join(' '));
        } catch (e) { say('Import impossible : ' + e.message + '. Rien n’a été modifié.'); }
      }) }, 'Importer'))),
    h('section', null, h('h3', null, 'Application'),
      h('div', { class: 'line' }, h('span', null, 'Version ' + VERSION),
        updateReady() ? h('button', { type: 'button', class: 'ghost', onclick: applyUpdate }, 'Mettre à jour')
          : h('button', { type: 'button', class: 'ghost', onclick: async () => { say('Vérification…'); say(await checkUpdate()); } }, 'Vérifier les mises à jour'))),
    status), [{ label: 'Fermer', kind: 'solid' }]);
  d.classList.add('wide');
}

function exported() { data.lastExport = new Date().toISOString(); persist(); }

async function exportGames(say) {
  const now = new Date(), p2 = (n) => String(n).padStart(2, '0');
  const name = `palmares-7-wonders-${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())}.json`;
  const file = new File([exportText(data.games)], name, { type: 'application/json' });
  // Sur iPad, le menu de partage permet « Enregistrer dans Fichiers ».
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); exported(); say('Fichier transmis.', true); return; }
    catch (e) { if (e.name === 'AbortError') { say('Export annulé.'); return; } }
  }
  const a = h('a', { href: URL.createObjectURL(file), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  exported();
  say('Fichier ' + name + ' créé dans les téléchargements.', true);
}

// Réduit la photo pour qu'elle reste légère : elle est floutée de toute façon.
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = h('canvas', { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8);
  } finally { URL.revokeObjectURL(url); }
}

async function applyLook() {
  document.documentElement.dataset.look = data.glass ? 'verre' : 'noir';
  document.documentElement.dataset.digits = data.digits;
  const photo = data.glass ? await loadPhoto() : null;
  document.getElementById('photo').style.backgroundImage = photo ? `url("${photo}")` : '';
}

// ---------- Démarrage ----------

applyLook();
setStill(!data.motion);
document.getElementById('warning').hidden = storage.ok;
const live = running();
if (live) openSheet(live); else go('home');
opening();

// N'interrompt pas la saisie d'un nom : l'icône apparaîtra au prochain écran.
watchUpdates(() => { if (document.activeElement?.tagName !== 'INPUT') render(); });
