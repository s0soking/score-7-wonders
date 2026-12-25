// Mise en place : ce qu'il faut préparer selon les joueurs et les extensions. Aucun affichage ici.
import { turns } from './guide.js';

// Pions Participation à poser sur chaque carte Édifice.
const PAWNS = { 3: 2, 4: 3, 5: 3, 6: 4, 7: 5 };
const list = (words) => words.length < 2 ? words.join('') : words.slice(0, -1).join(', ') + ' et ' + words.at(-1);

// Trois groupes d'éléments { id, art, title, text }. L'identifiant sert à retenir les cases cochées.
export function prepList(count, ext) {
  const has = (e) => ext.includes(e), cards = turns(ext) + 1;
  const extra = [has('cities') && 'noires', has('armada') && 'Armada'].filter(Boolean);
  const item = (id, art, title, text) => ({ id, art, title, text });
  const decks = [
    item('ages', 'reprise', 'Les cartes des trois Âges', count === 7 ? 'Garde-les toutes.' : `Retire celles prévues pour ${count + 1} joueurs ou plus.`),
    item('guild', 'points', `${count + 2} cartes violettes`, 'Tirées au hasard, dans le paquet de l’Âge III.'),
    has('cities') && item('black', 'dette', `${count} cartes noires par Âge`, 'Tirées au hasard, à ajouter à chaque paquet.'),
    has('armada') && item('navy', 'voilier', `${count} cartes Armada par Âge`, (count === 3 ? 'Retire d’abord les 5 cartes marquées 4+. ' : '') + 'Tirées au hasard, à ajouter à chaque paquet.'),
    item('mix', 'tour', 'Mélange chaque paquet', `Âge I, II et III séparément.${extra.length ? ` Vérifie que les cartes ${list(extra)} y sont.` : ''}`)
  ];
  const table = [
    item('bank', 'piece', 'La réserve', 'Les pièces et les jetons militaires, au milieu.'),
    (has('cities') || has('edifice')) && item('debt', 'dette', has('cities') ? 'Les dettes et les jetons Diplomatie' : 'Les dettes', 'À portée de tous.'),
    has('armada') && item('isles', 'ile', 'Les cartes Île', 'Trois paquets, un par niveau, mélangés et face cachée.'),
    has('armada') && item('sea', 'abordage', 'Les jetons navals et d’abordage', 'Au milieu de la table.'),
    has('edifice') && item('edi', 'edifice', '1 carte Édifice par Âge', 'Au hasard, côté projet visible.'),
    has('edifice') && item('pawns', 'pion', `${PAWNS[count]} pions sur chaque Édifice`, 'De la forme qui correspond à l’Âge.')
  ];
  const each = [
    item('wonder', 'merveille', 'Sa Merveille', 'Posée sur la face choisie, Jour ou Nuit.'),
    item('coins', has('leaders') ? 'piece:6' : 'piece:3', has('leaders') ? '6 pièces' : '3 pièces', has('leaders') ? 'Au lieu de 3, pour payer les leaders.' : 'Son trésor de départ.'),
    has('armada') && item('yard', 'voilier', '1 chantier naval et 4 bateaux', 'À droite de la Merveille, un bateau de chaque couleur au départ.'),
    has('leaders') && item('leaders', 'leader', '4 cartes Leader', 'Face cachée. ' + (has('cities') ? 'Les 6 leaders bonus de Cities peuvent être mélangés aux autres.' : 'Laisse les 6 leaders bonus de Cities dans la boîte.')),
    item('hand', 'reprise', `${cards} cartes de l’Âge I`, has('leaders') ? 'À distribuer après le choix des leaders.' : 'Face cachée.')
  ];
  return [{ title: 'Les paquets de cartes', items: decks.filter(Boolean) }, { title: 'Au milieu de la table', items: table.filter(Boolean) }, { title: 'Pour chaque joueur', items: each.filter(Boolean) }];
}
