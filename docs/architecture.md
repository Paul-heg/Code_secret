# Architecture et contrats

Le [README](../README.md#règles-du-jeu) fait référence pour les règles du jeu. Les sections ci-dessous décrivent l’implémentation actuelle et les critères d’acceptation de l’interface. Le [guide de vérification](verification.md) rassemble les procédures et les résultats.

## Objectif et périmètre

Permettre à une personne de jouer seule au Mastermind selon les règles du README. Le jeu s’ouvre directement avec `index.html` dans un navigateur, sans serveur, installation ni connexion Internet. La partie reste en mémoire pendant l’ouverture de la page.

Les règles et les critères d’acceptation décrivent le comportement à reproduire. L’organisation des fonctions ci-dessous décrit l’implémentation actuelle : une réimplémentation peut adopter une autre structure en conservant les comportements attendus et des tests équivalents.

## Choix techniques actuels

Décision prise avec Codex : nous avons retenu un fichier HTML autonome pour faciliter le partage et permettre de jouer hors ligne, sans installation. Codex a proposé cette organisation et je l’ai validée. Le HTML, les styles et la logique restent regroupés dans `index.html` ; Node.js est réservé aux vérifications de développement. Ce choix convient au périmètre limité de ce jeu, tout en demandant de distinguer clairement la logique et l’interface dans le fichier.

- Le jeu tient dans un fichier `index.html` autonome, sans installation ni dépendance externe, pour faciliter son ouverture, son partage et son utilisation hors ligne.
- Quatre sélecteurs permettent de choisir et de modifier les couleurs avant validation, pour rendre explicite l’ordre des positions et limiter les erreurs de saisie.
- Les couleurs sont accompagnées de leur nom pour permettre de les identifier sans dépendre uniquement de leur apparence.
- L’historique conserve les propositions et leurs indices jusqu’à la nouvelle partie, pour permettre de comparer les essais et de construire un raisonnement.

Le fichier `index.html` regroupe la structure HTML, les styles CSS, le calcul des indices, la gestion de partie et les interactions. `tests/mastermind.test.cjs` vérifie la logique sans dépendance externe ; Node.js sert uniquement aux tests et n’est pas nécessaire pour jouer.

## Parcours d’une partie

| Étape | Comportement attendu |
| --- | --- |
| Ouverture | Tirer quatre couleurs avec répétitions possibles, cacher le code et afficher quatre positions à compléter, un compteur à 0 sur 10 et un historique vide. |
| Saisie | Permettre de choisir et de modifier séparément chacune des quatre positions avant validation. |
| Proposition incomplète | Désactiver la validation et laisser l’explication visible ; conserver les essais déjà joués et l’historique. |
| Proposition acceptée | Ajouter exactement un essai avec les quatre couleurs ordonnées et les deux nombres d’indices ; mettre à jour le compteur. |
| Victoire | Annoncer la victoire dès que les quatre couleurs sont bien placées, y compris au dixième essai ; conserver l’historique et bloquer les propositions suivantes. |
| Défaite | Annoncer la défaite après dix propositions sans victoire et afficher la solution dans l’ordre ; conserver l’historique et bloquer les propositions suivantes. |
| Nouvelle partie | Tirer un code, masquer la solution, vider les sélections, les essais, l’historique et les indices, puis permettre de jouer. Le nouveau tirage peut produire le même code que le précédent. |

Dans la version actuelle, les sélections restent affichées après une proposition valide, jusqu’à la défaite ou au redémarrage. En cas de défaite, le bloc « La solution, de gauche à droite » prend la place du bloc « Votre proposition ». Il présente les quatre pions colorés sur une ligne, avec le nom de chaque couleur sous son pion.

## Contrat des données et des fonctions

L’API JavaScript fonctionne dans le navigateur, sans service réseau. Les six identifiants sont exactement `rouge`, `bleu`, `vert`, `jaune`, `orange`, `violet`, dans cet ordre. Une proposition est un tableau de quatre identifiants, de gauche à droite. Les répétitions sont autorisées ; les noms affichés peuvent commencer par une majuscule, mais les valeurs utilisent les identifiants minuscules.

| Élément actuel | Entrée et résultat |
| --- | --- |
| `calculerIndices(secret, proposition)` | Reçoit deux tableaux valides de quatre couleurs ; retourne `{ bienPlacees, malPlacees }`. Les deux nombres sont des entiers entre 0 et 4 et leur somme ne dépasse pas 4. La validation des entrées relève de `proposer()`. |
| `creerPartie()` | Tire un code avec `Math.random()` et retourne les méthodes `proposer`, `consulter` et `lireSolution`. Le code reste fixe dans cette partie. |
| `creerPartie(secret)` | Accepte un tableau valide de quatre couleurs pour rendre les tests déterministes. Ce paramètre est un point d’entrée de test ; l’interface du jeu ne le fournit pas. Son invalidité n’est pas prise en charge. |
| `proposer(proposition)` acceptée | Consomme un essai et retourne `{ etat, historique }`, après calcul des indices et mise à jour de l’état. |
| `proposer(proposition)` refusée | Retourne `{ erreur }`, où `erreur` est un texte explicatif non vide ; ne modifie aucune donnée de partie. Vérifie d’abord si la partie est terminée, puis si la proposition est complète, puis si les couleurs sont autorisées. |
| `consulter()` | Retourne `{ etat, historique }`, avec des copies des propositions pour empêcher qu’une modification du résultat altère la partie. |
| `lireSolution()` | Méthode interne qui retourne une copie du code en cas de défaite, et `null` dans les autres cas. |
| `etat` | Vaut exactement `en-cours`, `victoire` ou `defaite`. La victoire est évaluée avant la défaite au dixième essai. |
| `historique` | Tableau dans l’ordre chronologique. Chaque entrée contient `{ proposition, bienPlacees, malPlacees }`. Sa longueur est le nombre d’essais consommés. |

Pour refaire le comptage, retirer d’abord les occurrences bien placées, puis compter les correspondances de couleurs parmi les occurrences restantes en les retirant à mesure. Aucun indice n’est associé à une position affichée.

## Critères d’acceptation de l’interface

- Les quatre positions sont identifiables et ordonnées de gauche à droite.
- Chaque couleur est identifiable par son nom, sans dépendre uniquement de son apparence.
- Les indices donnent seulement les deux nombres globaux et ne marquent pas les positions concernées.
- Toutes les propositions validées et leurs indices restent consultables jusqu’à la nouvelle partie.
- Le bouton de validation s’active lorsque les quatre positions sont remplies et se désactive si une couleur est effacée. L’aide reste visible pendant la saisie et après la fin de la partie.
- Le compteur reflète uniquement les propositions acceptées. Un message annonce la fin de partie. En cas de défaite, la solution remplace le bloc de saisie et affiche les pions dans l’ordre avec le nom de chaque couleur en dessous. Une nouvelle partie rétablit le bloc de saisie.
- Les sélecteurs et boutons ont un libellé et doivent pouvoir être utilisés au clavier ; les messages doivent pouvoir être annoncés par un lecteur d’écran. La présence de ces éléments dans le code ne remplace pas les tests d’accessibilité.

## API commune 0.2

L’API demandée suit le [contrat commun 0.2](https://docs.google.com/document/d/1hxqc3QfG0PTknulNIisBvg-0h0W7CjRe6eHC1q_jBYU/edit). Ouvrir `index.html?test=1` expose `window.codeSecretTest` une fois l’interface prête. Dans ce mode uniquement, l’état initial est `not-started` et le bouton « Nouvelle partie » permet aussi de démarrer. Sans `test=1`, l’API n’est pas exposée et le démarrage automatique décrit plus haut est conservé. Aucun secret imposé n’est conservé au rechargement.

`version` vaut `"0.2"`. `getConfig()` et `getState()` sont synchrones. `startGame(options?)` et `submitGuess(guess)` renvoient des promesses à attendre avant l’appel suivant. L’état utilise `status`, `attempts`, `history`, `lastGuess`, `lastResult`, `lastError`, avec les noms et codes d’erreur du contrat. Il ne révèle aucun champ secret ou solution.

```js
const api = window.codeSecretTest;
await api.startGame({ secret: ['rouge', 'rouge', 'bleu', 'vert'] });
const etat = await api.submitGuess(['rouge', 'bleu', 'rouge', 'vert']);
// etat.lastResult : { wellPlaced: 2, misplaced: 2 }
```

Choix technique : `creerJeu()` conserve l’unique partie active, créée par le moteur `creerPartie()` ci-dessus. Le formulaire et le bouton de redémarrage utilisent ce même contrôleur ; la façade publique traduit les données du moteur vers le contrat. Les appels mettent l’interface à jour avant de résoudre leur promesse. Les fonctions internes documentées restent disponibles pour les tests existants.

Les essais du 25 novembre 2026 couvrent les entrées GitHub Pages avec et sans `?test=1`, à la racine et via `index.html`. [Compte rendu de l’API 0.2](../tests/VERIFICATIONS-API.md).
