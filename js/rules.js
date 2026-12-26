// Textes d'aide, rédigés pour l'app d'après les livrets officiels de la 2e édition (aucun passage recopié).

// Explication affichée quand on touche le nom d'une catégorie. `how` : comment compter. `ext` : précision si l'extension est activée.
export const INFO = {
  mil: {
    what: 'Tes victoires et tes défaites contre tes deux voisins, à la fin de chaque Âge.',
    how: ['Victoire : +1 à l’Âge I, +3 à l’Âge II, +5 à l’Âge III.', 'Défaite : −1, quel que soit l’Âge.', 'Force égale : aucun jeton.', 'Additionne tous tes jetons. Le total peut être négatif.', 'Une carte te fait gagner, perdre ou défausser des jetons ? Corrige-les avec − et +.'],
    example: 'Deux victoires à l’Âge II et une défaite : 3 + 3 − 1 = 5 points.',
    teams: 'En équipes : pas de conflit avec ton équipier, et 2 jetons au lieu d’un contre ton autre voisin. Si l’un de vous deux utilise Diplomatie, un seul jeton.'
  },
  coin: {
    what: 'Les pièces qui te restent à la fin de la partie.',
    how: ['Saisis ton nombre de pièces : l’app compte 1 point par lot de 3.', 'Les pièces en trop ne rapportent rien, mais elles départagent les égalités.'],
    example: '11 pièces : 3 points, et 2 pièces en trop.'
  },
  won: {
    what: 'Les étapes de ta Merveille que tu as construites.',
    how: ['Additionne les points indiqués sur les étapes construites.', 'Les étapes sans points (pièces, puissance militaire, science…) ne comptent pas ici.']
  },
  blue: {
    what: 'Tes bâtiments civils.',
    how: ['Additionne les nombres inscrits dans les couronnes de laurier de tes cartes bleues.', 'Un laurier se note toujours sur la ligne de la couleur de sa carte.'],
    ext: { armada: 'Armada : ajoute les points de la case atteinte par ta flotte bleue.' }
  },
  yel: {
    what: 'Tes bâtiments commerciaux.',
    how: ['Seules certaines cartes jaunes rapportent des points, surtout à l’Âge III.', 'Leur valeur dépend en général de ce que tu as construit : suis le symbole de la carte.', 'Les pièces gagnées avec ces cartes se comptent dans le Trésor.']
  },
  gui: {
    what: 'Les guildes, qui n’apparaissent qu’à l’Âge III.',
    how: ['Chaque guilde a sa propre règle, souvent liée aux cartes de tes deux voisins.', 'Calcule chaque carte séparément, puis additionne.'],
    ext: { armada: 'Armada : chaque carte violette rapporte 10 points au maximum.' }
  },
  sci: {
    what: 'Tes symboles scientifiques : compas, engrenages et tablettes.',
    how: ['Symboles identiques : leur nombre multiplié par lui-même (1, 4, 9, 16, 25…).', 'Trio différent (un compas, un engrenage, une tablette) : +7 points.', 'Les deux s’additionnent.', 'Un symbole « au choix » se compte à part : l’app le place là où il rapporte le plus.'],
    example: '3 compas, 1 engrenage, 1 tablette : 9 + 1 + 1 + 7 = 18 points.',
    ext: { cities: 'Cities : un symbole copié chez un voisin s’ajoute à ceux du même type.', leaders: 'Leaders : compte ici les symboles donnés par un leader. Si c’est « celui que tu as le plus », ajoute-le toi-même à ce type, pas dans « au choix ». Les points en plus par trio se notent sur la ligne Leaders.' }
  },
  lead: {
    what: 'Les points de tes leaders recrutés.',
    how: ['Additionne les points donnés par chaque leader face visible.', 'Certains ajoutent un bonus à une autre catégorie : +3 par trio de science, +1 par lot de 3 pièces, +1 par jeton victoire. Compte ces bonus ici.', 'D’autres ont une condition : aucune défaite, plus de pièces ou de cartes d’une couleur que chacun de tes voisins. Vérifie-la à la fin.', 'Les pièces et les symboles gagnés se comptent dans le Trésor et la Science.']
  },
  blk: {
    what: 'Les bâtiments noirs de Cities.',
    how: ['Additionne les points indiqués sur tes cartes noires.', 'Certaines comptent autre chose : tes cartes noires ou tes jetons victoire.', 'Les dettes ont leur propre ligne.']
  },
  debt: {
    what: 'Les jetons Dette pris quand tu n’as pas payé.',
    how: ['Additionne la valeur de tes jetons : l’app les compte en négatif.'],
    ext: {
      cities: 'Cities : jetons −1 et −5. Le bloc papier les note avec les pièces, l’app leur donne une ligne.',
      edifice: 'Edifice : jetons −2, −3 et −5 selon l’Âge. Ajoute les points de tes pions Participation. Si le total est positif, touche ±.'
    }
  },
  nav: {
    what: 'Le classement des puissances maritimes de tous les joueurs, à la fin de chaque Âge.',
    how: ['1er : +3, +5, +7 selon l’Âge.', '2e : +1, +3, +5 selon l’Âge.', 'Dernier : −1, −2, −3 selon l’Âge.', 'À égalité pour la 1re place, chacun prend le jeton du 2e et le suivant ne prend rien. À égalité pour la 2e, personne ne prend ce jeton.', 'À égalité pour la dernière place, chacun prend une défaite. Si tout le monde est à égalité, personne ne prend de jeton.', 'En équipes, chacun est classé seul.'],
    example: '1er à l’Âge I, dernier à l’Âge III : 3 − 3 = 0 point.'
  },
  isl: {
    what: 'Les îles découvertes par ta flotte verte.',
    how: ['Additionne les points indiqués sur tes cartes Île.', 'Leurs symboles maritimes comptent pour les conflits maritimes.']
  }
};

// Page « Règles ». Un texte seul est un paragraphe, un tableau est une liste.
export const RULES = [
  { title: 'En bref', body: [
    'De 3 à 7 joueurs. Chacun développe une cité et sa Merveille pendant trois Âges. Le plus de points à la fin de l’Âge III gagne.',
    'Tes voisins sont les joueurs assis juste à ta gauche et à ta droite. Le commerce et les conflits militaires se font avec eux.',
    ['Marron et grises : ressources.', 'Bleues : points.', 'Jaunes : commerce, pièces et parfois points.', 'Rouges : puissance militaire.', 'Vertes : science.', 'Violettes : guildes, à l’Âge III.']] },
  { title: 'Mise en place', body: [
    ['Garde les cartes dont le nombre de joueurs minimum convient à votre table.', 'À l’Âge III, ajoute au hasard autant de cartes violettes que de joueurs, plus 2.', 'Chacun reçoit une Merveille au hasard et choisit sa face, Jour ou Nuit.', 'Chacun prend 3 pièces (6 avec Leaders).'],
    'La face Jour est conseillée pour les premières parties.',
    'Avec le guide de partie, l’app rappelle au lancement combien de pièces et de cartes donner à chacun.'] },
  { title: 'Un tour', body: [
    'Chaque Âge commence avec 7 cartes en main et dure 6 tours. Tout le monde joue en même temps.',
    ['Choisis une carte, face cachée.', 'Révélez et jouez vos cartes ensemble.', 'Passe le reste de ta main : à gauche aux Âges I et III, à droite à l’Âge II.'],
    'Avec ta carte, tu peux :',
    ['Construire le bâtiment, en payant son coût. Jamais deux fois le même nom dans ta cité.', 'Construire la prochaine étape de ta Merveille, en glissant la carte dessous. Les étapes se font dans l’ordre.', 'La vendre pour 3 pièces.'],
    'Au dernier tour, tu joues une de tes deux dernières cartes et tu défausses l’autre.'] },
  { title: 'Payer', body: [
    ['Tes ressources ne se dépensent pas : elles resservent à chaque tour.', 'Une ressource achetée à un voisin coûte 2 pièces, sauf réduction.', 'On peut acheter ce que donnent son plateau et ses cartes marron et grises, jamais ses cartes jaunes ni ses étapes de Merveille.', 'Un voisin ne peut pas refuser la vente, et ses deux voisins peuvent lui acheter la même ressource au même tour.', 'Tu paies avec les pièces que tu avais au début du tour, et tu ne peux pas acheter à une carte posée pendant ce tour.', 'Un symbole de chaînage déjà dans ta cité rend la carte correspondante gratuite.']] },
  { title: 'Conflits', body: [
    'À la fin de chaque Âge, compare ta puissance militaire à celle de chacun de tes deux voisins.',
    ['Plus fort : jeton victoire de l’Âge (+1, +3 ou +5).', 'Plus faible : jeton défaite (−1).', 'Égalité : rien.']] },
  { title: 'Fin de partie', body: [
    'Comptez les points après les conflits de l’Âge III. Sur la feuille de score, touche le nom d’une catégorie pour savoir comment la compter.',
    'À égalité de points, le plus de pièces l’emporte. Si l’égalité demeure, la victoire est partagée.'] },
  { title: 'Leaders', body: [
    ['Départ avec 6 pièces au lieu de 3.', 'Avant l’Âge I, chacun choisit 4 leaders : on en garde un, on passe les autres à droite, et on recommence.', 'Au début de chaque Âge, joue un leader : recrute-le en payant son coût en pièces, utilise-le pour une étape de Merveille, ou vends-le pour 3 pièces.', 'À l’Âge III, le leader restant retourne dans la boîte, sauf pour Rome côté Nuit.']] },
  { title: 'Cities', body: [
    ['Ajoute à chaque Âge autant de cartes noires que de joueurs : 8 cartes en main et un tour de plus.', 'Perte de pièces : pour chaque pièce que tu ne paies pas, prends une dette de −1. Elle ne se rembourse jamais. Tu peux choisir la dette même si tu as de quoi payer.', 'Les pertes se règlent à la fin du tour, après les gains.', 'Diplomatie : ce jeton te retire des conflits militaires de l’Âge. Tes voisins s’affrontent alors entre eux. Il est obligatoire, et un seul sert à chaque Âge. S’il ne reste que deux joueurs, ils s’affrontent une seule fois.']] },
  { title: 'Armada', body: [
    ['8 cartes en main et un tour de plus par Âge.', 'En construisant une carte rouge, jaune, bleue ou verte, tu peux payer en plus pour avancer la flotte de cette couleur. Une étape de Merveille avance la flotte liée à ta Merveille.', 'Une carte construite depuis la défausse ne fait avancer aucune flotte.', 'Rouge : puissance maritime. Jaune : niveau commercial et taxes. Bleue : points. Verte : îles.', 'Taxe : à la fin du tour, les autres perdent son montant moins leur niveau commercial. S’il y en a plusieurs, seule la plus forte compte.', 'Explorer une île : choisis-en une parmi 4 cartes du niveau. Si vous êtes plusieurs au même tour, partagez-vous le paquet à parts égales.', 'Débarquement : un conflit militaire de plus, contre le joueur désigné par la carte.', 'Dans un même tour : payez, avancez les flottes, appliquez les cartes, puis les flottes, puis la défausse, et enfin les pertes de pièces.', 'À la fin de l’Âge, les puissances maritimes de tous les joueurs sont comparées.', 'Vendre une carte rapporte 3 pièces, ou avance la flotte jaune d’une case.', 'Chaque carte violette est limitée à 10 points.']] },
  { title: 'Edifice', body: [
    ['Un édifice est posé pour chaque Âge, avec des pions Participation.', 'Une fois par Âge, quand tu construis une étape de Merveille, tu peux payer en plus pour prendre un pion.', 'S’il manque des pions parce que vous participez au même tour, prenez-en dans la boîte.', 'Dernier pion pris : l’édifice est construit et chaque participant reçoit la récompense.', 'S’il reste un pion à la fin de l’Âge, ceux qui n’ont pas participé subissent la pénalité. Qui ne peut pas la payer en entier prend une dette (−2, −3 ou −5).', 'Avec Armada, une étape de Merveille permet de participer à l’édifice ou d’avancer une flotte, pas les deux.']] },
  { title: 'En équipes', body: [
    'À 4 ou 6 joueurs, avec Cities ou Armada. Active « Jouer en équipes » dans Nouvelle partie.',
    ['Équipes de 2, assis côte à côte. On peut se parler et se montrer ses cartes, pas s’échanger de cartes ni se prêter de pièces.', 'Utilise tes propres ressources avant d’acheter, et le chaînage dès que tu l’as.', 'Pas de conflit militaire avec ton équipier. Contre ton autre voisin, tu prends 2 jetons au lieu d’un.', 'Les conflits maritimes restent individuels.', 'Les pertes de pièces et les taxes touchent aussi ton équipier.', 'Un débarquement donne un seul jeton.', 'On additionne les scores des deux équipiers. À égalité, l’équipe qui a le plus de pièces gagne.']] }
];

const CDN = 'https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/';
export const BOOKLETS = [
  ['Jeu de base (anglais)', 'https://lot.ahml.info/7Wonders.pdf'],
  ['Leaders (anglais)', CDN + '7wonders-leaders/en/7le-en02-rules-159889321597WYA.pdf'],
  ['Leaders, effets des cartes (anglais)', CDN + '7wonders-leaders/en/7le-en02-effects-description-1598893214EpI8b.pdf'],
  ['Cities (anglais)', 'https://desktopgames.com.ua/games/5365/7_wonders_2nd_cities_rules_en.pdf'],
  ['Armada (anglais)', 'https://play.7wonders-online.com/assets/rules/2nd/armada-rules.pdf'],
  ['Edifice (anglais)', CDN + '7wonders-edifice/7wondersedifice-rules-1674052917i7Fhd.pdf']
];
