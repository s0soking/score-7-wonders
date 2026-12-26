// Sauvegarde sur l'iPad. Les parties vont dans localStorage, la photo de fond dans IndexedDB.
import { CATEGORIES, EXTENSIONS, MIN_PLAYERS, MAX_PLAYERS, MAX_SYMBOLS, tokenPoints, results } from './score.js';

import { cleanSeas, cleanWars } from './guide.js';

const KEY = 'score7w';
const FORMAT = 1;

export function newGame(players, extensions, teams = false) {
  return {
    id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
    date: new Date().toISOString(),
    updated: new Date().toISOString(),
    finished: false,
    extensions: [...extensions],
    teams,
    players: players.map(({ name, wonder, side }) => ({ name, wonder, side: side || '' })),
    entries: Object.fromEntries(CATEGORIES.map((c) => [c.id, players.map(() => null)])),
    // Détail des jetons militaires, ou null si le total est tapé au pavé. Le score reste dans entries.mil.
    tokens: players.map(() => null),
    // Guide : étape en cours, et conflits militaires réglés pour chaque Âge.
    step: 'setup', wars: [null, null, null], seas: [null, null, null]
  };
}

// guide : barre de suivi affichée pendant la partie. milPad : conflits militaires saisis au pavé.
// lockExt : extensions figées une fois la partie lancée. digits : police des grands chiffres. lastExport : date du dernier fichier de sauvegarde.
const empty = () => ({ format: FORMAT, games: [], glass: false, digits: 'marcellus', lastExport: '', lockExt: true, milPad: false, guide: true, motion: true });
export const SIDES = { '': 'Face', jour: 'Jour', nuit: 'Nuit' };

// `ok` passe à false si le navigateur refuse d'enregistrer : l'app l'affiche au lieu de perdre les scores en silence.
export const storage = { ok: true };

export function load() {
  let text = null;
  try {
    text = localStorage.getItem(KEY);
    if (!text) return empty();
    const data = JSON.parse(text);
    return { ...empty(), games: data.games.map(cleanGame), glass: data.glass === true, lockExt: data.lockExt !== false,
      milPad: data.milPad === true, guide: data.guide !== false, motion: data.motion !== false,
      digits: data.digits === 'commissioner' ? 'commissioner' : 'marcellus', lastExport: isDate(data.lastExport) ? data.lastExport : '' };
  } catch (e) {
    // Des données illisibles sont mises de côté, jamais écrasées.
    try { if (text) localStorage.setItem(KEY + '-illisible-' + Date.now(), text); } catch {}
    storage.ok = text === null ? false : storage.ok;
    return empty();
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ format: FORMAT, games: data.games, glass: data.glass, digits: data.digits, lastExport: data.lastExport, lockExt: data.lockExt, milPad: data.milPad, guide: data.guide, motion: data.motion }));
    storage.ok = true;
  } catch {
    storage.ok = false;
  }
  return storage.ok;
}

// Le fichier d'export contient les saisies et, pour de futures statistiques, le détail déjà calculé.
export function exportText(games) {
  return JSON.stringify({
    app: 'score-7-wonders',
    format: FORMAT,
    exported: new Date().toISOString(),
    games: games.map((g) => {
      const r = results(g);
      return { ...g, playerCount: g.players.length, result: { detail: r.detail, totals: r.totals, ...(g.teams && { teamTotals: r.sums }), ranks: r.ranks } };
    })
  }, null, 1);
}

const bad = (why) => { throw new Error(why); };
const isDate = (d) => typeof d === 'string' && !Number.isNaN(Date.parse(d));

// Vérifie une partie champ par champ : un fichier abîmé est refusé au lieu de fausser le palmarès.
export function cleanGame(g) {
  if (!g || typeof g.id !== 'string' || !isDate(g.date)) bad('partie sans date ou sans identifiant');
  if (!Array.isArray(g.players) || g.players.length < MIN_PLAYERS || g.players.length > MAX_PLAYERS) bad('nombre de joueurs incorrect');
  const players = g.players.map((p) => {
    if (typeof p?.name !== 'string' || !p.name.trim() || typeof p.wonder !== 'string') bad('joueur incomplet');
    return { name: p.name.trim().slice(0, 24), wonder: p.wonder.slice(0, 40), side: p.side === 'jour' || p.side === 'nuit' ? p.side : '' };
  });
  if (!Array.isArray(g.extensions)) bad('extensions manquantes');
  const int = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
  const entries = {};
  for (const { id } of CATEGORIES) {
    const row = g.entries?.[id];
    if (!Array.isArray(row) || row.length !== players.length) bad('grille incomplète');
    entries[id] = row.map((x) => {
      if (x === null) return null;
      if (id === 'sci') {
        if (!Array.isArray(x) || x.length !== 4 || !x.every((n) => int(n, 0, MAX_SYMBOLS))) bad('science incorrecte');
        return [...x];
      }
      if (!int(x, id === 'coin' ? 0 : -199, 199)) bad('score incorrect');
      return x;
    });
  }
  // Un détail absent (anciennes parties) ou qui ne correspond pas au score est ignoré : le score fait foi.
  const tokens = entries.mil.map((points, i) => {
    const t = g.tokens?.[i];
    return Array.isArray(t) && t.length === 4 && t.every((n) => int(n, 0, MAX_SYMBOLS)) && tokenPoints(t) === points ? [...t] : null;
  });
  return {
    id: g.id, date: new Date(g.date).toISOString(),
    updated: isDate(g.updated) ? new Date(g.updated).toISOString() : new Date(g.date).toISOString(),
    finished: g.finished === true,
    extensions: Object.keys(EXTENSIONS).filter((e) => g.extensions.includes(e)),
    teams: g.teams === true && (players.length === 4 || players.length === 6),
    players, entries, tokens,
    step: typeof g.step === 'string' ? g.step.slice(0, 12) : '', wars: cleanWars(g.wars, players.length), seas: cleanSeas(g.seas, players.length)
  };
}

// Parties terminées (ou corrigées) depuis le dernier export.
export const unsaved = (data) => data.games.filter((g) => g.finished && g.updated > data.lastExport);

// Rappel d'export : dès 3 parties non sauvegardées, ou une seule si elle attend depuis 2 semaines.
export function shouldRemind(data, now = Date.now()) {
  const list = unsaved(data);
  return list.length >= 3 || list.some((g) => now - Date.parse(g.updated) > 14 * 864e5);
}

export function parseImport(text) {
  let data;
  try { data = JSON.parse(text); } catch { bad('ce n’est pas un fichier de sauvegarde'); }
  if (data?.app !== 'score-7-wonders' || !Array.isArray(data.games)) bad('ce n’est pas une sauvegarde de cette app');
  if (data.format > FORMAT) bad('il vient d’une version plus récente de l’app');
  return data.games.map(cleanGame);
}

// Fusion : ajoute les parties absentes, et pour une partie présente des deux côtés garde la plus récemment modifiée.
// Une seule partie peut rester en cours : celle de l'iPad est prioritaire.
export function mergeGames(current, incoming) {
  const byId = new Map(current.map((g) => [g.id, g]));
  let added = 0, updated = 0, skipped = 0;
  for (const g of incoming) {
    const mine = byId.get(g.id);
    if (!mine) {
      if (!g.finished && [...byId.values()].some((x) => !x.finished)) { skipped++; continue; }
      byId.set(g.id, g); added++;
    } else if (g.updated > mine.updated && !(mine.finished && !g.finished)) { byId.set(g.id, g); updated++; }
  }
  return { games: [...byId.values()], added, updated, skipped };
}

// Photo de fond
function db() {
  return new Promise((ok, ko) => {
    const r = indexedDB.open(KEY, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photo');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error);
  });
}
async function photoTx(mode, act) {
  const d = await db();
  try {
    return await new Promise((ok, ko) => {
      const tx = d.transaction('photo', mode), r = act(tx.objectStore('photo'));
      tx.oncomplete = () => ok(r.result);
      tx.onerror = tx.onabort = () => ko(tx.error);
    });
  } finally { d.close(); }
}
export const loadPhoto = () => photoTx('readonly', (s) => s.get('fond')).catch(() => null);
export const savePhoto = (dataUrl) => photoTx('readwrite', (s) => (dataUrl ? s.put(dataUrl, 'fond') : s.delete('fond')));

// Photos des fiches d'effets : même rangement, une clé « fiche:… » par fiche.
const CARD = 'fiche:';
export async function loadCardPhotos() {
  try {
    const range = IDBKeyRange.bound(CARD, CARD + '\uffff');
    const [keys, values] = await Promise.all([photoTx('readonly', (s) => s.getAllKeys(range)), photoTx('readonly', (s) => s.getAll(range))]);
    return new Map(keys.map((k, i) => [k.slice(CARD.length), values[i]]));
  } catch { return new Map(); }
}
export const saveCardPhoto = (key, dataUrl) => photoTx('readwrite', (s) => (dataUrl ? s.put(dataUrl, CARD + key) : s.delete(CARD + key)));
