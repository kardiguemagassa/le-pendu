# Le Pendu

Le jeu du pendu dans le navigateur, écrit en HTML, CSS et JavaScript, sans bibliothèque ni serveur.

**Jouer en ligne : https://kardiguemagassa.github.io/le-pendu/**

Il s'agit de la réécriture d'un projet réalisé en groupe en 2022, pendant une formation Java/JavaScript. La version d'origine tournait sur Tomcat, avec une servlet Java et des pages JSP. Celle-ci tient en cinq fichiers.

## Lancer le jeu

Double-cliquez sur `index.html`. Le jeu s'ouvre dans le navigateur, sans rien à installer.

La police (Bricolage Grotesque) est chargée depuis Google Fonts. Sans connexion internet, le jeu fonctionne avec la police du système.

## Règles

1. Choisissez la longueur du mot mystère, entre 4 et 8 lettres.
2. Proposez des lettres en cliquant sur le clavier à l'écran ou en tapant sur votre clavier.
3. Une bonne lettre se place sur le chevalet. Une mauvaise lettre ajoute une partie au dessin du pendu.
4. Vous gagnez si vous trouvez le mot avant la sixième erreur.

## Organisation des fichiers

```
├── index.html        la page : menu, accueil, jeu, règles, fin de partie, pied de page
├── css/styles.css    le design
└── js/
    ├── mots.js       le dictionnaire et le tirage d'un mot au hasard
    ├── jeu.js        les règles (classe Partie), sans lien avec la page
    ├── confettis.js  la pluie de confettis en cas de victoire
    ├── son.js        les sons du jeu (victoire, défaite, lettres)
    └── app.js        l'affichage et les interactions
```

Les scripts sont chargés dans cet ordre : `app.js` utilise ce que définissent `mots.js` et `jeu.js`.

### `mots.js`

Contient une liste de près de 280 mots français. La fonction `normaliser()` retire les accents et met en majuscules (« fenêtre » devient `FENETRE`). La fonction `motAleatoire(longueur)` tire un mot de la longueur demandée.

Pour ajouter des mots, il suffit de les écrire dans la liste `LISTE_MOTS`, séparés par des espaces. Les accents sont acceptés.

### `jeu.js`

La classe `Partie` gère l'état d'une partie :

| Méthode | Rôle |
|---|---|
| `jouer(lettre)` | joue une lettre et renvoie `"bonne"`, `"mauvaise"`, `"deja"` ou `"fini"` |
| `motAffiche()` | renvoie le mot avec `null` à la place des lettres pas encore trouvées |
| `estGagnee()`, `estPerdue()`, `estTerminee()` | indiquent où en est la partie |

Ce fichier ne touche pas à la page, ce qui permet de le tester avec Node :

```bash
node -e '
const { Partie } = require("./js/jeu.js")
const p = new Partie("POMME")
console.log(p.jouer("P"), p.jouer("Z"), p.motAffiche())
'
```

### `app.js`

Construit le clavier AZERTY et le chevalet, met à jour le dessin du pendu et affiche la fenêtre de fin de partie. Le clavier physique est aussi pris en compte.

### `confettis.js`

Quand on gagne, deux canons tirent des confettis depuis les coins du bas, puis une pluie tombe du haut de l’écran pendant 5 secondes. Le dessin se fait dans un `<canvas>` placé au-dessus de la fenêtre de fin, sans bibliothèque.

### `son.js`

Tous les sons sont générés par le navigateur avec la Web Audio API, sans fichier audio.

- **Sons de victoire**, au choix dans le menu « Son » : *Feu d’artifice* (sifflements, explosions, fanfare et foule), *Arcade* (jingle 8 bits), *Fanfare* (appel de trompettes) et *Applaudissements*. Le bouton ▶ permet d’écouter chacun.
- **Son de défaite** : un trombone triste.
- **Petits sons** à chaque lettre, différents pour une bonne et une mauvaise lettre.

Le choix du son et l’option « Couper tous les sons » sont mémorisés dans le navigateur (`localStorage`).

### `styles.css`

Les couleurs sont regroupées dans des variables en haut du fichier (`--feutre`, `--tuile`, `--rouge`…). Il suffit de les changer pour modifier le thème.

Il n'y a aucune image dans le projet :

- les **tuiles orange** sont des boutons stylés en CSS (classe `.tuile`) ;
- les **lettres barrées** reçoivent la classe `fausse`, et le CSS dessine la croix rouge avec deux dégradés en diagonale (`.touche.fausse::after`) ;
- le **pendu** est un dessin SVG dans `index.html`. Chaque partie du bonhomme (classe `.etape`) apparaît après une erreur.

Les animations sont coupées si le système demande de réduire les animations.

## Ce qui a changé depuis la version de 2022

| 2022 | Aujourd'hui |
|---|---|
| Java (servlet), JSP, serveur Tomcat | HTML, CSS et JavaScript seuls |
| Dictionnaire lu sur le serveur par `XMLHttpRequest` | Dictionnaire intégré dans `mots.js` |
| 52 images PNG pour les lettres, dont plusieurs manquaient | Lettres dessinées en CSS |
| Dessins du pendu en images | Dessin SVG |
| Mise en page fixe de 1600 px de large | S'adapte aux écrans, y compris mobiles |
| Pas de clavier physique | Clavier physique et clavier AZERTY à l'écran |
