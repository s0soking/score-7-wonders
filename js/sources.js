// D'où viennent les points de chaque catégorie. Textes et dessins propres à l'app.
import { h } from './dom.js';
import { art } from './art.js';

export const CARDS = { marron: '#7A5230', grise: '#7F858F', bleue: '#345C9C', jaune: '#A67C12', rouge: '#A03840', verte: '#2F7D57', violette: '#73509A', noire: '#060607' };
const each = (names, points) => names.map((n) => [n, points]);

// [dessin, ou cartes avec leurs points], texte, points, extensions nécessaires ('+' : au moins une).
const LIST = {
  mil: [
    [['victoire'], 'Conflit gagné contre un voisin', '+1, +3, +5'],
    [['defaite'], 'Conflit perdu', '−1'],
    [['abordage'], 'Abordage gagné ou perdu', 'comme un conflit', 'armada'],
    [[['noire', '']], 'Carte noire qui donne un jeton victoire', 'sa valeur', 'cities'],
    [['leader'], 'Leader qui donne un jeton victoire', 'celui de l’Âge', 'leaders'],
    [['edifice'], 'Récompense d’un édifice', '+3 ou +5', 'edifice']
  ],
  coin: [
    [['piece'], 'Chaque lot de 3 pièces qui te reste', '1']
  ],
  won: [
    [['etape'], 'Nombre dans la couronne de laurier, sur chaque étape construite', 'sa valeur'],
    [['leader'], 'Leader confié à la Merveille Abou Simbel', '2 × son coût', 'leaders']
  ],
  blue: [
    [[['bleue', '']], 'Nombre dans la couronne de laurier, sur chaque carte bleue', 'sa valeur'],
    [['voilier'], 'Case atteinte par ta flotte bleue', 'sa valeur', 'armada']
  ],
  yel: [
    [[...each(['marron', 'jaune', 'rouge'], 1), ['grise', 2]], 'Tes cartes de la couleur montrée', 'par carte'],
    [['etape'], 'Tes étapes de Merveille', '1 chacune']
  ],
  gui: [
    [[...each(['marron', 'bleue', 'jaune', 'rouge', 'verte'], 1), ['grise', 2]], 'Cartes de cette couleur chez tes deux voisins', 'par carte'],
    [each(['marron', 'grise', 'violette'], 1), 'Tes propres cartes de ces trois couleurs', 'par carte'],
    [['etape'], 'Étapes de Merveille, chez toi et chez tes voisins', '1 chacune'],
    [['merveille'], 'Ta Merveille est entièrement construite', '7'],
    [each(['noire'], 1), 'Cartes noires chez tes deux voisins', 'par carte', 'cities'],
    [['leader'], 'Leaders recrutés par tes voisins', '1 chacun', 'leaders'],
    [['pion'], 'Au moins un pion Participation de chaque Âge', '7', 'edifice'],
    [each(['violette'], 3), 'Cartes violettes chez tes deux voisins', 'par carte', '+'],
    [['victoire'], 'Jetons victoire de tes voisins', '1 chacun', '+'],
    [['piece'], 'Lots de 3 pièces chez tes voisins', '1 par lot', '+']
  ],
  sci: [
    [[['verte', '']], 'Le symbole de chaque carte verte', '1 symbole'],
    [['choix'], 'Guilde ou Merveille avec un symbole au choix', '1 symbole'],
    [['leader'], 'Leader qui porte un symbole, en ajoute un ou en remplace un', '1 symbole', 'leaders'],
    [[['noire', '']], 'Carte noire qui copie une carte verte d’un voisin', '1 symbole', 'cities'],
    [['voilier'], 'Effet d’Armada : un symbole de plus, du type que tu as le plus', '1 symbole', 'armada']
  ],
  lead: [
    [[...each(['marron', 'bleue', 'jaune', 'verte'], 1), ...each(['grise', 'rouge', 'violette'], 2)], 'Tes cartes de la couleur du leader', 'par carte'],
    [each(['bleue', 'rouge', 'verte'], ''), 'Chaque série de ces trois couleurs', '3'],
    [each(['marron', 'grise', 'bleue', 'jaune', 'rouge', 'verte', 'violette'], ''), 'Chaque série des sept couleurs', '7'],
    [each(['bleue', 'jaune', 'rouge', 'verte'], ''), 'Plus de cartes de cette couleur que chacun de tes voisins', '5'],
    [['etape'], 'Tes étapes de Merveille', '2 chacune'],
    [['compas'], 'Chaque trio de symboles différents, en plus des 7', '3'],
    [['victoire'], 'Tes jetons victoire', '1 chacun'],
    [['victoire'], 'Chaque paire de jetons victoire identiques', 'valeur du jeton'],
    [['defaite'], 'Aucun jeton défaite', '6'],
    [['piece'], 'Chaque lot de 3 pièces, en plus du Trésor', '1'],
    [['piece'], 'Plus de pièces que chacun de tes voisins', '5'],
    [['leader'], 'C’est ton seul leader face visible', '7'],
    [each(['noire'], 1), 'Tes cartes noires', 'par carte', 'cities']
  ],
  blk: [
    [[['noire', '']], 'Nombre dans la couronne de laurier, sur la carte', 'sa valeur'],
    [each(['noire'], 1), 'Tes cartes noires', 'par carte'],
    [['victoire'], 'Tes jetons victoire', '1 chacun'],
    [['victoire'], 'Tes jetons victoire de la valeur montrée', 'selon la carte']
  ],
  debt: [
    [['dette'], 'Perte de pièces que tu n’as pas payée', '−1 par pièce', 'cities'],
    [['dette'], 'Pénalité d’un édifice que tu n’as pas pu payer', '−2, −3, −5', 'edifice'],
    [['pion'], 'Édifice réussi : tes étapes de Merveille', '1 chacune', 'edifice'],
    [each(['bleue'], 1), 'Édifice réussi : tes cartes bleues', 'par carte', 'edifice'],
    [each(['marron', 'grise'], ''), 'Édifice réussi : chaque paire marron et grise', '2', 'edifice'],
    [each(['rouge', 'verte', 'jaune'], ''), 'Édifice réussi : chaque couleur différente dans ta cité', '1', 'edifice'],
    [[['violette', '×2']], 'Édifice réussi : une carte violette comptée une 2e fois', 'ses points', 'edifice']
  ],
  nav: [
    [['voilier'], '1er en force navale', '+3, +5, +7'],
    [['voilier'], '2e en force navale', '+1, +3, +5'],
    [['defaite'], 'Dernier en force navale', '−1, −2, −3']
  ],
  isl: [
    [['ile'], 'Nombre dans la couronne de laurier, sur l’île', 'sa valeur'],
    [['ile'], 'Île qui compte toutes tes îles, elle comprise', '2 chacune']
  ]
};

export function sourcesOf(id, extensions) {
  return LIST[id].filter(([, , , ext]) => !ext || (ext === '+' ? extensions.length > 0 : extensions.includes(ext)));
}

export const miniCards = (list) => list.map(([color, points]) => h('span', { class: 'mini', style: { background: CARDS[color] }, role: 'img', 'aria-label': `carte ${color}${points === '' ? '' : ' : ' + points}` }, String(points)));

export function sourceList(id, extensions) {
  return h('section', { class: 'sources' }, h('h3', null, 'D’où viennent ces points ?'),
    h('ul', null, sourcesOf(id, extensions).map(([pic, text, points]) => {
      const drawn = typeof pic[0] === 'string';
      return h('li', { class: drawn ? '' : 'by-card' }, drawn ? h('span', { class: 'src-art' }, art(pic[0])) : h('span', { class: 'minis' }, miniCards(pic)),
        h('span', null, text), h('b', null, points));
    })));
}
