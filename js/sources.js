// D'où viennent les points de chaque catégorie. Textes et dessins propres à l'app.
import { h, icon } from './dom.js';
import { PICTOS } from './pictos.js';

export const CARDS = { marron: '#7A5230', grise: '#7F858F', bleue: '#345C9C', jaune: '#A67C12', rouge: '#A03840', verte: '#2F7D57', violette: '#73509A', noire: '#060607' };
const RED = '#5A2A2E', GOLD = '#4A3D2A', WON = '#3A3F4A', GREEN = '#214A3A', LEAD = '#56565E', SEA = '#1E4352', ISLE = '#1E4B4B', DEBT = '#5A2A30';
const each = (names, points) => names.map((n) => [n, points]);

// [pictogramme et sa couleur, ou cartes avec leurs points], texte, points, extensions nécessaires ('+' : au moins une).
const LIST = {
  mil: [
    [['victoire', RED], 'Conflit gagné contre un voisin', '+1, +3, +5'],
    [['defaite', RED], 'Conflit perdu', '−1'],
    [['abordage', SEA], 'Abordage gagné ou perdu', 'comme un conflit', 'armada'],
    [['ville', CARDS.noire], 'Carte noire qui donne un jeton victoire', 'sa valeur', 'cities'],
    [['leader', LEAD], 'Leader qui donne un jeton victoire', 'celui de l’Âge', 'leaders'],
    [['edifice', '#46305C'], 'Récompense d’un édifice', '+3 ou +5', 'edifice']
  ],
  coin: [
    [['piece', GOLD], 'Chaque lot de 3 pièces qui te reste', '1']
  ],
  won: [
    [['etape', WON], 'Nombre dans la couronne de laurier, sur chaque étape construite', 'sa valeur'],
    [['leader', LEAD], 'Leader confié à la Merveille Abou Simbel', '2 × son coût', 'leaders']
  ],
  blue: [
    [[['bleue', '']], 'Nombre dans la couronne de laurier, sur chaque carte bleue', 'sa valeur'],
    [['naval', SEA], 'Case atteinte par ta flotte bleue', 'sa valeur', 'armada']
  ],
  yel: [
    [[...each(['marron', 'jaune', 'rouge'], 1), ['grise', 2]], 'Tes cartes de la couleur montrée', 'par carte'],
    [['etape', WON], 'Tes étapes de Merveille', '1 chacune']
  ],
  gui: [
    [[...each(['marron', 'bleue', 'jaune', 'rouge', 'verte'], 1), ['grise', 2]], 'Cartes de cette couleur chez tes deux voisins', 'par carte'],
    [each(['marron', 'grise', 'violette'], 1), 'Tes propres cartes de ces trois couleurs', 'par carte'],
    [['etape', WON], 'Étapes de Merveille, chez toi et chez tes voisins', '1 chacune'],
    [['merveille', WON], 'Ta Merveille est entièrement construite', '7'],
    [each(['noire'], 1), 'Cartes noires chez tes deux voisins', 'par carte', 'cities'],
    [['leader', LEAD], 'Leaders recrutés par tes voisins', '1 chacun', 'leaders'],
    [['pion', '#46305C'], 'Au moins un pion Participation de chaque Âge', '7', 'edifice'],
    [each(['violette'], 3), 'Cartes violettes chez tes deux voisins', 'par carte', '+'],
    [['victoire', RED], 'Jetons victoire de tes voisins', '1 chacun', '+'],
    [['piece', GOLD], 'Lots de 3 pièces chez tes voisins', '1 par lot', '+']
  ],
  sci: [
    [[['verte', '']], 'Le symbole de chaque carte verte', '1 symbole'],
    [['choix', GREEN], 'Guilde ou Merveille avec un symbole au choix', '1 symbole'],
    [['leader', LEAD], 'Leader qui porte un symbole, en ajoute un ou en remplace un', '1 symbole', 'leaders'],
    [['ville', CARDS.noire], 'Carte noire qui copie une carte verte d’un voisin', '1 symbole', 'cities'],
    [['naval', SEA], 'Effet d’Armada : un symbole de plus, du type que tu as le plus', '1 symbole', 'armada']
  ],
  lead: [
    [[...each(['marron', 'bleue', 'jaune', 'verte'], 1), ...each(['grise', 'rouge', 'violette'], 2)], 'Tes cartes de la couleur du leader', 'par carte'],
    [each(['bleue', 'rouge', 'verte'], ''), 'Chaque série de ces trois couleurs', '3'],
    [each(['marron', 'grise', 'bleue', 'jaune', 'rouge', 'verte', 'violette'], ''), 'Chaque série des sept couleurs', '7'],
    [each(['bleue', 'jaune', 'rouge', 'verte'], ''), 'Plus de cartes de cette couleur que chacun de tes voisins', '5'],
    [['etape', WON], 'Tes étapes de Merveille', '2 chacune'],
    [['compas', GREEN], 'Chaque trio de symboles différents, en plus des 7', '3'],
    [['victoire', RED], 'Tes jetons victoire', '1 chacun'],
    [['victoire', RED], 'Chaque paire de jetons victoire identiques', 'valeur du jeton'],
    [['defaite', RED], 'Aucun jeton défaite', '6'],
    [['piece', GOLD], 'Chaque lot de 3 pièces, en plus du Trésor', '1'],
    [['piece', GOLD], 'Plus de pièces que chacun de tes voisins', '5'],
    [['leader', LEAD], 'C’est ton seul leader face visible', '7'],
    [each(['noire'], 1), 'Tes cartes noires', 'par carte', 'cities']
  ],
  blk: [
    [[['noire', '']], 'Nombre dans la couronne de laurier, sur la carte', 'sa valeur'],
    [each(['noire'], 1), 'Tes cartes noires', 'par carte'],
    [['victoire', RED], 'Tes jetons victoire', '1 chacun'],
    [['victoire', RED], 'Tes jetons victoire de la valeur montrée', 'selon la carte']
  ],
  debt: [
    [['dette', DEBT], 'Perte de pièces que tu n’as pas payée', '−1 par pièce', 'cities'],
    [['dette', DEBT], 'Pénalité d’un édifice que tu n’as pas pu payer', '−2, −3, −5', 'edifice'],
    [['pion', '#46305C'], 'Édifice réussi : tes étapes de Merveille', '1 chacune', 'edifice'],
    [each(['bleue'], 1), 'Édifice réussi : tes cartes bleues', 'par carte', 'edifice'],
    [each(['marron', 'grise'], ''), 'Édifice réussi : chaque paire marron et grise', '2', 'edifice'],
    [each(['rouge', 'verte', 'jaune'], ''), 'Édifice réussi : chaque couleur différente dans ta cité', '1', 'edifice'],
    [[['violette', '×2']], 'Édifice réussi : une carte violette comptée une 2e fois', 'ses points', 'edifice']
  ],
  nav: [
    [['naval', SEA], '1er en force navale', '+3, +5, +7'],
    [['naval', SEA], '2e en force navale', '+1, +3, +5'],
    [['defaite', SEA], 'Dernier en force navale', '−1, −2, −3']
  ],
  isl: [
    [['ile', ISLE], 'Nombre dans la couronne de laurier, sur l’île', 'sa valeur'],
    [['ile', ISLE], 'Île qui compte toutes tes îles, elle comprise', '2 chacune']
  ]
};

export function sourcesOf(id, extensions) {
  return LIST[id].filter(([, , , ext]) => !ext || (ext === '+' ? extensions.length > 0 : extensions.includes(ext)));
}

export function sourceList(id, extensions) {
  const cards = (list) => list.map(([color, points]) => h('span', { class: 'mini', style: { background: CARDS[color] }, role: 'img', 'aria-label': `carte ${color}${points === '' ? '' : ' : ' + points}` }, String(points)));
  return h('section', { class: 'sources' }, h('h3', null, 'D’où viennent ces points ?'),
    h('ul', null, sourcesOf(id, extensions).map(([art, text, points]) => {
      const drawn = typeof art[0] === 'string';
      return h('li', { class: drawn ? '' : 'by-card' }, drawn ? h('span', { class: 'src-art', style: { background: art[1] } }, picto(art[0])) : h('span', { class: 'minis' }, cards(art)),
        h('span', null, text), h('b', null, points));
    })));
}

function picto(name) {
  const svg = icon(PICTOS[name], 26, 1.7);
  svg.setAttribute('viewBox', '0 0 24 24');
  return svg;
}
