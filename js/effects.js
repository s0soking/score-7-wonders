// Effets des cartes, résumés avec les mots de l'app. Aucun texte ni dessin repris du jeu.
import { h } from './dom.js';
import { art } from './art.js';
import { CARDS } from './sources.js';

const NOW = 'Tout de suite', TURN = 'Fin du tour', PLAY = 'Pendant la partie', END = 'Fin de partie';

// Groupes : nom, couleur, extension nécessaire, puis fiches [dessins, titre, effet, symbole à chercher, moment, extension].
export const GROUPS = [
  { id: 'marron', name: 'Marron', color: CARDS.marron, list: [
    [['ressource'], 'Matières premières', 'Donne du bois, de la pierre, du minerai ou de l’argile à chaque tour. S’il y a un choix, une seule ressource par tour.', 'une ou deux ressources, séparées par un trait s’il faut choisir', PLAY]] },
  { id: 'grise', name: 'Grises', color: CARDS.grise, list: [
    [['ressource'], 'Produits rares', 'Donne du verre, du tissu ou du papyrus à chaque tour.', 'un seul produit', PLAY]] },
  { id: 'bleue', name: 'Bleues', color: CARDS.bleue, list: [
    [['points:5'], 'Des points, tout simplement', 'Note ce nombre sur la ligne Cartes bleues.', 'une couronne de laurier avec un nombre', END]] },
  { id: 'jaune', name: 'Jaunes', color: CARDS.jaune, list: [
    [['piece:5'], 'Des pièces', 'Prends ce nombre de pièces dans la réserve.', 'une pièce avec un nombre, seule', NOW],
    [['reduction', 'un'], 'Achats moins chers', 'Une ressource achetée au voisin montré coûte 1 pièce au lieu de 2.', 'une pièce au-dessus de ressources, avec une ou deux flèches', PLAY],
    [['ressource', 'choix'], 'Une ressource au choix', 'Une par tour, pour toi seul : tes voisins ne peuvent pas l’acheter.', 'plusieurs ressources séparées par des traits', PLAY],
    [['piece', 'tous'], 'Des pièces selon les cartes autour de toi', 'Compte les cartes de cette couleur chez toi et chez tes deux voisins.', 'une carte et une pièce, entourées de trois flèches', NOW],
    [['piece', 'points', 'toi'], 'Des pièces, puis des points', 'Compte tes cartes d’une couleur, ou tes étapes de Merveille : des pièces maintenant, des points à la fin.', 'une pièce à gauche et un laurier à droite', NOW + ', puis à la fin']] },
  { id: 'rouge', name: 'Rouges', color: CARDS.rouge, list: [
    [['force'], 'De la force militaire', 'Chaque symbole compte dans tous les conflits militaires à venir.', 'un ou plusieurs symboles d’épées', PLAY]] },
  { id: 'verte', name: 'Vertes', color: CARDS.verte, list: [
    [['compas', 'engrenage', 'tablette'], 'Un symbole de science', 'Plus tu en as d’identiques, plus ils rapportent. Un trio différent ajoute 7 points.', 'un compas, un engrenage ou une tablette', END]] },
  { id: 'violette', name: 'Violettes', color: CARDS.violette, list: [
    [['points', 'voisins'], 'Les cartes de tes voisins', 'Des points pour chaque carte de la couleur montrée chez eux.', 'une carte et un laurier entre deux flèches', END],
    [['points', 'toi'], 'Tes propres cartes', '1 point par carte marron, grise et violette de ta cité, celle-ci comprise.', 'trois cartes, chacune avec un laurier', END],
    [['etape', 'tous'], 'Les étapes de Merveille', '1 point par étape construite, chez toi et chez tes voisins.', 'une pyramide à étages et trois flèches', END],
    [['merveille', 'points:7'], 'Une Merveille terminée', '7 points si toutes tes étapes sont construites, sinon rien.', 'une pyramide entière et un laurier', END],
    [['choix'], 'Une science au choix', 'Ajoute un symbole « au choix » sur la ligne Science.', 'les trois sciences séparées par des traits', END],
    [['points:5', 'perte:3', 'autres'], 'Des points, et une perte pour les autres', 'Les autres perdent 3 pièces ou prennent des dettes. Toi, tu gagnes 5 points à la fin.', 'un laurier à côté d’une pièce cassée', TURN, 'cities'],
    [['leader', 'voisins'], 'Les leaders de tes voisins', '1 point par leader recruté chez eux.', 'une carte de leader entre deux flèches', END, 'leaders'],
    [['pion', 'points:7'], 'Un pion de chaque Âge', '7 points si tu as au moins un pion Participation pour chacun des trois Âges.', 'trois petits bâtiments et un laurier', END, 'edifice']] },
  { id: 'noire', name: 'Noires', color: '#060607', ext: 'cities', list: [
    [['perte:2', 'autres'], 'Les autres perdent des pièces', 'Un nombre fixe, ou selon leurs jetons victoire ou leurs étapes de Merveille. Ce qui n’est pas payé devient une dette.', 'une pièce cassée, seule ou avec un autre symbole', TURN],
    [['piece:6', 'voisins'], 'Des pièces pour toi, et pour d’autres', 'Prends ta part ; tes voisins ou tous les autres prennent la leur.', 'plusieurs pièces avec des flèches', NOW],
    [['treve'], 'Diplomatie', 'Tu es retiré du prochain conflit militaire. C’est obligatoire.', 'une colombe sur un symbole militaire', PLAY],
    [['reduction', 'un'], 'Achats encore moins chers', 'Une pièce de moins chez le voisin montré. Ça s’ajoute aux réductions des cartes jaunes.', 'une pièce avec −1 et une flèche', PLAY],
    [['ressource'], 'Une ressource de plus par tour', 'Soit une que tu produis déjà, soit une que tu ne produis pas, selon la carte.', 'une ressource marquée d’un X', PLAY],
    [['victoire', 'dette'], 'Des jetons militaires', 'Donne un jeton victoire, ou échange tes défaites contre des pièces. Corrige la ligne militaire.', 'un aigle rouge, ou un octogone rouge barré', NOW],
    [['etape', 'gratuit'], 'Des étapes sans ressources', 'Tes étapes de Merveille ne coûtent plus de ressources. Les pièces restent dues.', 'une pyramide et des ressources barrées', PLAY],
    [['reprise'], 'Une carte de la défausse', 'Choisis une carte défaussée et construis-la gratuitement.', 'une pile de cartes grises avec une croix', TURN],
    [['choix', 'voisins'], 'La science d’un voisin', 'Copie le symbole d’une carte verte de l’un de tes voisins.', 'un masque au-dessus des trois sciences', END],
    [['points', 'toi'], 'Des points selon ta cité', 'Selon tes cartes noires ou tes jetons victoire. Certaines donnent aussi des pièces tout de suite.', 'un laurier avec une carte noire ou un aigle', END]] },
  { id: 'leader', name: 'Leaders', color: '#56565E', ext: 'leaders', list: [
    [['leader', 'points'], 'Des points selon ta cité', 'Cartes d’une couleur, séries de couleurs, étapes, jetons, science ou pièces. La liste complète est dans « Leaders » sur la feuille de score.', 'un laurier avec un autre symbole', END],
    [['leader', 'voisins'], 'Faire mieux que tes voisins', '5 points si tu as plus de pièces, ou plus de cartes d’une couleur, que chacun des deux.', 'un petit + entre deux flèches', END],
    [['gratuit'], 'Des constructions gratuites', 'Cartes violettes, leaders suivants ou une carte noire par Âge.', 'un coût barré en rouge', PLAY],
    [['reduction', 'ressource'], 'Une ressource de moins à payer', 'Pour une couleur de carte ou pour tes étapes de Merveille.', 'une ressource marquée −1', PLAY],
    [['piece:2'], 'Des pièces à chaque fois', 'Quand tu gagnes un conflit, construis une carte jaune ou noire, ou profites d’un chaînage.', 'une flèche en pointillé vers un symbole, avec une pièce', PLAY],
    [['commerce', 'piece:1'], 'Acheter à la réserve', 'Une fois par tour, n’importe quelle ressource pour 1 pièce.', 'une pièce entourée de toutes les ressources', PLAY],
    [['victoire', 'defaite'], 'Des jetons militaires', 'En gagner, défausser tes défaites ou les donner au voisin qui t’a battu. Corrige la ligne militaire.', 'un aigle rouge ou un octogone rouge', NOW + ' ou aux conflits'],
    [['choix'], 'Un symbole de science', 'En ajoute un du type que tu as le plus, ou en remplace un.', 'les trois sciences avec un + ou des flèches', END]] },
  { id: 'merveille', name: 'Merveilles', color: '#3A3F4A', list: [
    [['tour'], 'Jouer la dernière carte', 'À la fin de chaque Âge, joue la carte que tu devrais défausser.', 'deux cartes cochées en vert', PLAY],
    [['reprise'], 'Une carte de la défausse', 'Choisis une carte défaussée et construis-la gratuitement.', 'une pile de cartes grises avec une croix', TURN],
    [['gratuit'], 'Une carte gratuite', 'La première de chaque couleur, la première de l’Âge ou la dernière, selon la Merveille.', 'une carte au coût barré, avec la lettre α ou Ω', PLAY],
    [['leader', 'reduction'], 'Des leaders moins chers', 'Gratuits ou réduits. D’autres étapes donnent un leader de plus, ou de nouvelles cartes de leader.', 'une carte de leader', PLAY, 'leaders'],
    [['leader', 'points'], 'Un leader confié à la Merveille', 'Tu perds son effet, mais il rapporte le double de son coût.', 'une carte de leader et un sarcophage', END, 'leaders'],
    [['treve'], 'Diplomatie', 'Tu es retiré du prochain conflit militaire.', 'une colombe sur un symbole militaire', PLAY, 'cities'],
    [['voilier'], 'Une flotte qui avance', 'Avance une ou plusieurs flottes sans payer.', 'un bateau avec une flèche', NOW, 'armada'],
    [['pion'], 'Un pion Participation', 'Prends-le dans la boîte, même si tu n’as pas participé.', 'un ou trois petits bâtiments', NOW, 'edifice'],
    [['choix'], 'Un effet parmi deux', 'Choisis en construisant l’étape. L’autre effet est perdu.', 'une étape coupée en deux', NOW, 'edifice']] },
  { id: 'armada', name: 'Armada', color: '#1E4352', ext: 'armada', list: [
    [['voilier'], 'De la force navale', 'Compte dans tous les conflits navals à venir.', 'une ancre avec un nombre', PLAY],
    [['voilier', 'treve'], 'Éviter un conflit naval', 'À chaque Âge, choisis si tu participes. Dans l’app, touche ton nom sous « ne pas participer ».', 'une colombe sur un symbole bleu', PLAY],
    [['abordage', 'un'], 'Un abordage', 'Un conflit militaire de plus, contre le voisin de ton voisin.', 'un bouclier rouge avec une flèche', 'Aux conflits'],
    [['voilier', 'gratuit'], 'Des flottes qui avancent', 'Sans payer, ou pour moins cher, selon la carte.', 'un ou plusieurs bateaux avec une flèche', NOW],
    [['commerce', 'un'], 'Acheter plus loin', 'Une ou deux fois par tour, achète une ressource au voisin de ton voisin pour 1 pièce.', 'une pièce, une ressource et une flèche', PLAY],
    [['commerce', 'perte'], 'Taxes et pirates', 'Les autres perdent des pièces selon leur niveau commercial. Certaines cartes t’en protègent.', 'une amphore avec une pièce', TURN],
    [['ile'], 'Découvrir une île', 'Prends une carte Île du niveau montré. Son effet dure toute la partie.', 'une carte sombre avec une à trois spirales', NOW + ' ou fin du tour'],
    [['points', 'toi'], 'Des points de fin de partie', 'Selon tes îles, ton niveau commercial ou les cartes d’une couleur au choix.', 'un laurier avec une île, une amphore ou une carte rayée', END]] },
  { id: 'edifice', name: 'Édifices', color: '#46305C', ext: 'edifice', list: [
    [['edifice', 'points'], 'Récompense en points', 'Selon tes étapes, tes cartes bleues, tes couleurs ou tes paires marron et grise. Note-les sur Dettes et pions.', 'un laurier avec un autre symbole', END],
    [['edifice', 'victoire'], 'Récompense militaire', 'Prends le jeton victoire montré. Un édifice efface aussi tes défaites.', 'un aigle rouge avec un nombre', NOW],
    [['edifice', 'reprise'], 'Compter une guilde deux fois', 'Applique une deuxième fois l’une de tes cartes violettes.', 'une carte violette avec ×2', END],
    [['dette', 'perte'], 'Pénalité', 'Sans pion, tu perds des pièces, une carte ou deux jetons victoire. Si tu ne peux pas tout payer, prends une dette.', 'une pièce négative, une carte déchirée ou des aigles déchirés', 'Fin de l’Âge']] }
];

export const effectsOf = (group, extensions) => group.list.filter((e) => !e[5] || extensions.includes(e[5]));

// `state` : { group, all }. `extensions` : celles de la partie en cours, ou toutes.
export function effectsPage(state, extensions, every, change) {
  const used = state.all ? every : extensions, groups = GROUPS.filter((g) => !g.ext || used.includes(g.ext));
  const group = groups.find((g) => g.id === state.group) || groups[2];
  return [
    h('p', { class: 'dim' }, 'Regarde la couleur de ta carte, puis cherche son symbole. En cas de doute, la feuille d’effets de ta boîte fait foi.'),
    h('div', { class: 'chips colors', role: 'group', 'aria-label': 'Couleur de carte' }, groups.map((g) =>
      h('button', { type: 'button', class: 'chip', 'data-k': 'fx-' + g.id, 'aria-pressed': String(g === group), onclick: () => change({ group: g.id }) },
        h('i', { style: { background: g.color } }), g.name)),
    extensions.length < every.length && h('button', { type: 'button', class: 'chip', 'data-k': 'fx-all', 'aria-pressed': String(!!state.all), onclick: () => change({ all: !state.all }) }, 'Toutes les extensions')),
    h('div', { class: 'effects' }, effectsOf(group, used).map(([arts, title, body, look, when]) => h('section', { class: 'effect' },
      h('div', { class: 'arts' }, arts.map((a) => { const [k, n] = a.split(':'); return art(k, n, 46); })),
      h('div', null, h('div', { class: 'top' }, h('h3', null, title), h('span', { class: 'when' }, when)),
        h('p', null, body), h('p', { class: 'dim' }, h('b', null, 'Sur la carte : '), look + '.')))))
  ];
}
