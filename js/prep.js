// Mise en place : ce que chaque joueur reçoit, selon les extensions. Aucun affichage ici.
import { turns } from './guide.js';

// Éléments { id, art, n, text, note }.
export function prepList(ext) {
  const leaders = ext.includes('leaders');
  return [
    { id: 'coins', art: 'piece', n: leaders ? 6 : 3, text: 'pièces' },
    leaders && { id: 'leaders', art: 'leader', n: 4, text: 'cartes Leader' },
    { id: 'hand', art: 'reprise', n: turns(ext) + 1, text: 'cartes Âge I', note: leaders ? 'après le choix des leaders' : '' }
  ].filter(Boolean);
}
