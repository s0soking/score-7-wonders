// Effets des cartes, résumés avec les mots de l'app. Aucun texte ni dessin repris du jeu.
import { photoSlot } from './photos.js';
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
    [['force'], 'De la puissance militaire', 'Chaque symbole compte dans tous les conflits militaires à venir.', 'un ou plusieurs symboles d’épées', PLAY]] },
  { id: 'verte', name: 'Vertes', color: CARDS.verte, list: [
    [['compas', 'engrenage', 'tablette'], 'Un symbole de science', 'Plus tu en as d’identiques, plus ils rapportent. Un trio différent ajoute 7 points.', 'un compas, un engrenage ou une tablette', END]] },
  { id: 'violette', name: 'Violettes', color: CARDS.violette, list: [
    [['points', 'voisins'], 'Les cartes de tes voisins', 'Des points pour chaque carte de la couleur montrée chez eux.', 'une carte et un laurier entre deux flèches', END],
    [['points', 'toi'], 'Tes propres cartes', '1 point par carte marron, grise et violette de ta cité, celle-ci comprise.', 'trois cartes, chacune avec un laurier', END],
    [['etape', 'tous'], 'Les étapes de Merveille', '1 point par étape construite, chez toi et chez tes voisins.', 'une pyramide à étages et trois flèches', END],
    [['merveille', 'points:7'], 'Une Merveille terminée', '7 points si toutes tes étapes sont construites, sinon rien.', 'une pyramide entière et un laurier', END],
    [['choix'], 'Une science au choix', 'Ajoute un symbole « au choix » sur la ligne Science.', 'les trois sciences séparées par des traits', END]] },
  { id: 'noire', name: 'Noires', color: '#060607', ext: 'cities', list: [
    [['perte:2', 'autres'], 'Les autres perdent des pièces', 'Un nombre fixe, ou selon leurs jetons victoire ou leurs étapes de Merveille. Ce qui n’est pas payé devient une dette.', 'une pièce cassée, seule ou avec un autre symbole', TURN],
    [['piece:6', 'voisins'], 'Des pièces pour toi, et pour d’autres', 'Prends ta part ; tes voisins ou tous les autres prennent la leur.', 'plusieurs pièces avec des flèches', NOW],
    [['treve'], 'Diplomatie', 'Tu es retiré du prochain conflit militaire. C’est obligatoire.', 'une colombe sur un symbole militaire', PLAY],
    [['reduction', 'un'], 'Un achat moins cher', 'Une fois par tour, 1 pièce de moins chez le voisin montré. Avec une réduction de carte jaune, l’achat peut être gratuit.', 'une pièce avec −1, une flèche et « 1x »', PLAY],
    [['reduction', 'voisins'], 'La ressource de départ moins chère', '1 pièce de moins chaque fois que tu achètes celle du plateau d’un voisin.', 'une pièce avec −1 sur une ressource, entre deux flèches', PLAY],
    [['ressource'], 'Une ressource de plus par tour', 'Soit une que tu produis déjà, soit une que tu ne produis pas, selon la carte. On ne regarde que tes cartes marron et grises et ta ressource de départ.', 'une ressource marquée d’un X', PLAY],
    [['victoire', 'dette'], 'Un jeton victoire', 'Prends le jeton montré. Tes deux voisins prennent chacun une dette de −1.', 'un aigle rouge entre deux petits −1', NOW],
    [['defaite', 'piece:2'], 'Effacer tes défaites', 'Reçois 2 pièces par jeton défaite, puis défausse-les tous. Corrige la ligne militaire.', 'un octogone rouge, puis le même barré', NOW],
    [['etape', 'gratuit'], 'Des étapes sans ressources', 'Tes étapes de Merveille ne coûtent plus de ressources. Les pièces restent dues.', 'une pyramide et des ressources barrées', PLAY],
    [['reprise'], 'Une carte de la défausse', 'Choisis une carte défaussée et construis-la gratuitement.', 'une pile de cartes grises avec une croix', TURN],
    [['choix', 'voisins'], 'La science d’un voisin', 'Copie le symbole d’une carte verte de l’un de tes voisins. Avec plusieurs copies, choisis chaque fois une autre carte.', 'un masque au-dessus des trois sciences', END],
    [['points', 'toi'], 'Des points selon ta cité', '1 point par carte noire ou par jeton victoire, avec autant de pièces tout de suite. D’autres comptent un seul type de jeton : 2 points par +1, 3 par +3 ou 4 par +5.', 'un laurier avec une carte noire ou un aigle', END]] },
  { id: 'leader', name: 'Leaders', color: '#56565E', ext: 'leaders', list: [
    [['leader', 'points'], 'Des points selon ta cité', 'Cartes d’une couleur, séries de couleurs, étapes, jetons, science ou pièces. La liste complète est dans « Leaders » sur la feuille de score.', 'un laurier avec un autre symbole', END],
    [['leader', 'voisins'], 'Faire mieux que tes voisins', '5 points si tu as plus de pièces, ou plus de cartes d’une couleur, que chacun des deux. À égalité, rien.', 'un petit + entre deux flèches', END],
    [['defaite', 'points:6'], 'Aucune défaite', '6 points si tu n’as aucun jeton défaite à la fin.', 'un octogone rouge surmonté d’un 0', END],
    [['leader', 'points:7'], 'Un leader solitaire', '7 points si c’est ton seul leader face visible.', 'un portrait surmonté d’un 1', END],
    [['victoire', 'points'], 'Des paires de jetons victoire', 'Chaque paire identique rapporte la valeur du jeton : 1, 3 ou 5.', 'deux aigles rouges marqués X', END],
    [['gratuit'], 'Des constructions gratuites', 'Cartes violettes, leaders suivants ou une carte noire par Âge.', 'un coût barré en rouge', PLAY],
    [['reduction', 'ressource'], 'Une ressource de moins à payer', 'Pour une couleur de carte ou pour tes étapes de Merveille.', 'une ressource marquée −1', PLAY],
    [['piece:2'], 'Des pièces à chaque fois', 'Quand tu gagnes un conflit, construis une carte jaune ou noire, ou profites d’un chaînage.', 'une flèche en pointillé vers un symbole, avec une pièce', PLAY],
    [['commerce', 'piece:1'], 'Acheter à la réserve', 'Une fois par tour, n’importe quelle ressource pour 1 pièce.', 'une pièce entourée de toutes les ressources', PLAY],
    [['piece:1'], 'Une pièce de plus', 'Une fois par tour, quand tu prends des pièces à la réserve. Un autre leader t’en rend une après un achat, une fois par voisin et par tour.', 'une flèche en pointillé vers une pièce, ou deux pièces fléchées', PLAY],
    [['victoire'], 'Un jeton victoire', 'Prends celui de l’Âge en cours. Corrige la ligne militaire.', 'un aigle rouge marqué A', NOW],
    [['defaite', 'autres'], 'Défausser des jetons', 'Tu défausses toutes tes défaites, et chaque autre joueur défausse un jeton victoire de son choix. Corrige la ligne militaire de tout le monde.', 'un octogone barré et un aigle barré', NOW],
    [['defaite', 'voisins'], 'Rendre une défaite', 'Quand tu perds un conflit, le jeton défaite va au voisin qui t’a battu. Corrige les deux lignes militaires.', 'un octogone rouge avec deux flèches courbes', 'Aux conflits'],
    [['perte', 'autres'], 'Avec Cities : des pertes pour les autres', 'Prends tes pièces ; les autres en perdent, d’après l’Âge ou leurs étapes de Merveille.', 'une pièce entière et une pièce cassée', NOW, 'cities'],
    [['treve'], 'Avec Cities : Diplomatie', 'Prends un jeton Diplomatie : tu es retiré du prochain conflit militaire.', 'une colombe sur un symbole militaire', NOW, 'cities'],
    [['choix'], 'Un symbole de science', 'En ajoute un du type que tu as le plus, ou en remplace un.', 'les trois sciences avec un + ou des flèches', END]] },
  { id: 'merveille', name: 'Merveilles', color: '#3A3F4A', list: [
    [['tour'], 'Jouer la dernière carte', 'À la fin de chaque Âge, joue la carte que tu devrais défausser. C’est un tour à part, après la dernière carte de tout le monde.', 'deux cartes cochées en vert', PLAY],
    [['reprise'], 'Une carte de la défausse', 'Choisis une carte défaussée et construis-la gratuitement.', 'une pile de cartes grises avec une croix', TURN],
    [['gratuit'], 'Une carte gratuite', 'La première de chaque couleur, la première de l’Âge ou la dernière, selon la Merveille.', 'une carte au coût barré, avec la lettre α ou Ω', PLAY],
    [['leader', 'reduction'], 'Des leaders moins chers', 'Gratuits ou réduits. D’autres étapes donnent un leader de plus, ou de nouvelles cartes de leader.', 'une carte de leader', PLAY, 'leaders'],
    [['leader', 'points'], 'Un leader confié à la Merveille', 'Tu perds son effet, mais il rapporte le double de son coût, ou 6 points si son coût dépend de l’Âge.', 'une carte de leader et un sarcophage', END, 'leaders'],
    [['treve'], 'Diplomatie', 'Tu es retiré du prochain conflit militaire.', 'une colombe sur un symbole militaire', PLAY, 'cities'],
    [['voilier'], 'Une flotte qui avance', 'Avance une ou plusieurs flottes sans payer.', 'un bateau avec une flèche', NOW, 'armada'],
    [['pion'], 'Un pion Participation', 'Prends-le dans la boîte, même si tu n’as pas participé. Avec deux pions du même Âge, la récompense compte deux fois.', 'un ou trois petits bâtiments', NOW, 'edifice'],
    [['choix'], 'Un effet parmi deux', 'Choisis en construisant l’étape. L’autre effet est perdu.', 'une étape coupée en deux', NOW, 'edifice']] },
  { id: 'armada', name: 'Armada', color: '#1E4352', ext: 'armada', list: [
    [['voilier'], 'De la puissance maritime', 'Compte dans tous les conflits maritimes à venir.', 'une ancre avec un nombre', PLAY],
    [['voilier', 'treve'], 'Éviter un conflit maritime', 'À chaque Âge, choisis si tu participes. Dans l’app, touche ton nom sous « ne pas participer ».', 'une colombe sur un symbole bleu', PLAY],
    [['abordage', 'un'], 'Un débarquement', 'Un conflit militaire de plus, contre le voisin de ton voisin.', 'un bouclier rouge avec une flèche', 'Aux conflits'],
    [['voilier', 'gratuit'], 'Des flottes qui avancent', 'La flotte de la couleur montrée, ou une à trois flottes différentes si les bateaux sont gris. Tu peux payer une avancée normale en plus.', 'un ou plusieurs bateaux avec une flèche', NOW],
    [['voilier', 'reduction'], 'Des avancées moins chères', 'Une ressource de moins chaque fois que tu paies pour avancer une flotte. Les pièces restent dues.', 'un bateau et une ressource marquée −1', PLAY],
    [['voilier', 'piece:1'], 'Des avancées qui rapportent', 'Reçois 1 pièce après chaque avancée de flotte.', 'un bateau et une pièce', PLAY],
    [['etape', 'voilier'], 'La flotte de ton choix', 'Chaque étape de Merveille avance gratuitement une flotte au choix, à la place de celle liée à ta Merveille.', 'une pyramide sur un bateau', PLAY],
    [['commerce', 'un'], 'Acheter plus loin', 'Une ou deux fois par tour, achète une ressource au voisin de ton voisin pour 1 pièce.', 'une pièce, une ressource et une flèche', PLAY],
    [['commerce', 'perte'], 'Taxes et pirates', 'Taxe : les autres perdent le montant montré, moins leur niveau commercial. Pirates : ils perdent autant que leur niveau. Une carte t’en protège.', 'une amphore avec une pièce', TURN],
    [['ile'], 'Découvrir une île', 'Une seule carte montrée : prends la première île de ce niveau. Un paquet de cartes : choisis-en une parmi plusieurs, à la fin du tour.', 'une carte sombre avec une à trois spirales', NOW + ' ou fin du tour'],
    [['ile', 'points:2'], 'Des points par île', '2 points par carte Île, celle-ci comprise.', 'une île et un laurier', END],
    [['points:1', 'toi'], 'Une couleur au choix', 'Choisis une couleur à la fin : 1 point par carte de cette couleur dans ta cité. Note-les sur la ligne de la carte, ou sur Îles si c’est une île.', 'une carte rayée de plusieurs couleurs et un laurier', END],
    [['commerce', 'points'], 'Des points de commerce', 'Le double de ton niveau commercial. Note-les sur la ligne de la carte, ou sur Îles si c’est une île.', 'une amphore marquée X et un laurier', END],
    [['choix'], 'Un symbole de science de plus', 'Du type que tu as le plus. À égalité, choisis.', 'les trois sciences avec un +', END]] },
  { id: 'edifice', name: 'Édifices', color: '#46305C', ext: 'edifice', list: [
    [['edifice', 'points'], 'Récompense en points', 'Selon tes étapes, tes cartes bleues, tes couleurs ou tes paires marron et grise. Note-les sur Dettes et pions.', 'un laurier avec un autre symbole', END],
    [['edifice', 'victoire'], 'Récompense militaire', 'Prends le jeton victoire montré. Un édifice efface aussi tes défaites.', 'un aigle rouge avec un nombre', NOW],
    [['edifice', 'reprise'], 'Compter une guilde deux fois', 'Applique une deuxième fois l’une de tes cartes violettes.', 'une carte violette avec ×2', END],
    [['dette', 'perte'], 'Pénalité', 'Sans pion, tu perds des pièces, une carte de la couleur montrée ou deux jetons victoire. Si tu ne peux pas tout payer, tu ne perds rien, mais tu prends une dette.', 'une pièce négative, une carte déchirée ou des aigles déchirés', 'Fin de l’Âge']] }
];

export const effectsOf = (group, extensions) => group.list.filter((e) => !e[5] || extensions.includes(e[5]));

// `state` : { group, all }. `extensions` : celles de la partie en cours, ou toutes.
export function effectsPage(state, extensions, every, change) {
  const used = state.all ? every : extensions, groups = GROUPS.filter((g) => !g.ext || used.includes(g.ext));
  const group = groups.find((g) => g.id === state.group) || groups[2];
  return [
    h('p', { class: 'dim' }, 'Regarde la couleur de ta carte, puis cherche son symbole. En cas de doute, la feuille d’effets de ta boîte fait foi. L’appareil photo permet de joindre ta propre photo du symbole : elle reste sur cet iPad.'),
    h('div', { class: 'chips colors', role: 'group', 'aria-label': 'Couleur de carte' }, groups.map((g) =>
      h('button', { type: 'button', class: 'chip', 'data-k': 'fx-' + g.id, 'aria-pressed': String(g === group), onclick: () => change({ group: g.id }) },
        h('i', { style: { background: g.color } }), g.name)),
    extensions.length < every.length && h('button', { type: 'button', class: 'chip', 'data-k': 'fx-all', 'aria-pressed': String(!!state.all), onclick: () => change({ all: !state.all }) }, 'Toutes les extensions')),
    h('div', { class: 'effects' }, effectsOf(group, used).map(([arts, title, body, look, when]) => h('section', { class: 'effect' },
      h('div', { class: 'arts' }, arts.map((a) => { const [k, n] = a.split(':'); return art(k, n, 46); })),
      h('div', null, h('div', { class: 'top' }, h('h3', null, title), h('span', { class: 'when' }, when)),
        h('p', null, body), h('p', { class: 'dim' }, h('b', null, 'Sur la carte : '), look + '.')),
      photoSlot(group.id + '/' + title, title))))
  ];
}
