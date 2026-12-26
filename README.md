# Score 7 Wonders

Feuille de score pour 7 Wonders (2e édition) et ses extensions Leaders, Cities, Armada et Edifice.
App web installable sur iPad, qui marche hors ligne. Projet personnel, sans lien avec l'éditeur du jeu.

## Tes données

Les noms, les scores et les photos ajoutées restent sur l'iPad. Rien n'est envoyé, et ce dépôt n'en contient aucun.
L'export (Options, puis Sauvegarde) crée un fichier de sauvegarde à garder de ton côté : ne le dépose pas ici.

## Règles retenues

- Trésor : 3 pièces = 1 point. Égalité : le plus de pièces gagne, sinon victoire partagée.
- Science : carrés des symboles identiques + 7 par trio. Les symboles « au choix » sont placés au mieux.
- Dettes : sur une ligne à part. Avec Edifice, la ligne compte aussi les pions Participation et peut être positive.
- Armada : chaque carte violette rapporte 10 points au maximum (rappel affiché, saisie libre).
- Leaders : les bonus de points se notent sur la ligne Leaders, les symboles gagnés dans la science.
- De 3 à 7 joueurs. Le jeu en équipes n'est pas pris en charge.

## Pour modifier l'app

HTML, CSS et JavaScript simples, sans étape de construction. Node 22 suffit pour les tests.

```bash
npm run version
npm test
```

`npm run version` est à lancer après chaque modification : sans lui, les iPad déjà installés gardent l'ancienne version.
Le numéro affiché dans Options est `VERSION`, dans `js/app.js`.

- `js/score.js` : calcul des points
- `js/store.js` : sauvegarde, export et import
- `js/app.js` : écrans
- `js/guide.js` : étapes du guide et conflits entre voisins
- `js/prep.js` : pièces et cartes à donner à chacun
- `js/seats.js` : placement des joueurs autour de la table
- `js/sources.js`, `js/effects.js` : origine des points et effets des cartes
- `js/art.js` : illustrations originales
- `js/podium.js` : écran de fin de partie
- `js/reveal.js` : animation du tirage au sort
- `js/motion.js` : mosaïque entre les écrans, ouverture et changement d'Âge
- `js/rules.js` : règles et explications affichées
- `js/update.js` : détection des mises à jour
- `sw.js` : mode hors ligne

Polices Commissioner et Marcellus sous licence SIL Open Font License, voir `fonts/`.
