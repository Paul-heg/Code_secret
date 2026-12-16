- Dépôt : [Paul-heg/Code_secret](https://github.com/Paul-heg/Code_secret).
- Application : [jouer au Mastermind](https://paul-heg.github.io/Code_secret/).
- Version du rendu : [tag `jalon-1`](https://github.com/Paul-heg/Code_secret/tree/jalon-1).

# Règles

- Référence : code-couleurs-1.0.
- Cette variante pédagogique s’inspire du [Mastermind](https://instructions.hasbro.com/fr-fr/instruction/mastermind-board-game-for-families-and-kids-the-classic-code-cracking-game-family-gifts-family-games). Pour le projet, les règles ci-dessous font foi ; elles ne reprennent pas toutes les variantes commerciales.
- La palette est commune : rouge, bleu, vert, jaune, orange, violet. Ce sont aussi les six identifiants exacts de l’API, en minuscules, dans cet ordre. Au début, l’application choisit au hasard quatre de ces couleurs, avec répétitions possibles. Cette combinaison reste fixe et cachée.
- La personne dispose de dix essais. Chaque proposition comporte quatre couleurs ordonnées de gauche à droite, modifiables avant validation.
- Le bouton de validation est désactivé tant que les quatre positions ne contiennent pas chacune une couleur autorisée. Le texte « Une proposition doit être complète pour être validée. » reste visible à côté du bouton. Le moteur refuse les propositions incomplètes ou contenant une couleur non autorisée, avec une explication et sans consommer d’essai ni modifier l’historique.
- Chaque proposition valide consomme un essai. La proposition et ses indices restent consultables jusqu’à la nouvelle partie.
- L’indice donne deux nombres : couleurs bien placées et couleurs présentes mais mal placées. Comptez d’abord les bien placées, puis les mal placées parmi les occurrences restantes. Chaque occurrence du secret et de la proposition compte au maximum une fois. Les indices ne désignent pas les positions concernées.
- Quatre couleurs bien placées donnent la victoire, même au dixième essai. Après dix propositions sans victoire, la partie est perdue et les quatre couleurs de la solution s’affichent dans l’ordre.
- Après victoire ou défaite, les propositions ne changent plus la partie. « Nouvelle partie » choisit un code et remet à zéro les essais, l’historique et les indices.

# Choix

## Objectif et périmètre

Permettre à une personne de jouer seule au Mastermind selon les règles ci-dessus. Le jeu s’ouvre directement avec `index.html` dans un navigateur, sans serveur, installation ni connexion Internet. La partie reste en mémoire pendant l’ouverture de la page.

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

# Vérifications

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

Procédures, version essayée, résultats et limites : [vérifications API 0.2](tests/VERIFICATIONS-API.md). Ce compte rendu du 25 novembre 2026 complète les résultats historiques ci-dessous et inclut les contrôles réussis sur GitHub Pages, avec et sans `?test=1`, pour `index.html` et pour l’adresse d’accueil.

```sh
node --test tests/mastermind.test.cjs
node --test tests/api.test.cjs
```

Pour les contrôles automatisés de l’interface, servir le dossier du projet avec un serveur statique local, puis ouvrir `/tests/interface.html`. Attendre « SUCCÈS » en fin de rapport ; toute interruption ou erreur doit être examinée. Le cadre charge le vrai `index.html`, utilise son API et ses commandes, puis compare l’état avec les couleurs, indices, compteur, messages et commandes du DOM. Ce contrôle ne remplace pas les vérifications visuelles, clavier et lecteur d’écran.

## Relancer les tests de logique

Prérequis pour les tests : Node.js 24 ou une version ultérieure. Depuis le dossier du projet, exécuter :

```sh
node --test tests/mastermind.test.cjs
```

Le script lit directement le JavaScript de `index.html` et vérifie les dix cas du tableau ci-dessous sans charger l’interface. Il affiche la version de Node.js et l’empreinte SHA-256 du fichier essayé. Le résultat attendu est dix tests réussis, aucun échec et un code de sortie égal à zéro. Une erreur produit un échec explicite. Aucune installation de bibliothèque n’est nécessaire. Ces tests ne couvrent pas les styles ; la correction d’affichage ci-dessous nécessite également un contrôle dans le navigateur.

Si la structure du fichier HTML ou les noms des fonctions changent, adapter le chargement du script de test sans supprimer les cas métier correspondants.

## Résultats des tests de logique

Exécution du 20 novembre 2026 après la correction des noms de couleurs tronqués, avec Node.js `v24.22.1` : 10 tests réussis, 0 échec, code de sortie 0. Empreinte SHA-256 de `index.html` essayé : `b111d7e69e9b0a257faf13def541ef01f17ee6a6952afb0f1682e9f35264b01e`.

Exécution antérieure au correctif, avec Node.js `v24.22.1` : également 10 tests réussis, 0 échec. Empreinte SHA-256 : `4b09466e1a0cf5a7bf5603d3f12df80e111948edc2ca02a4474381560db4c370`. Ces résultats montrent que les tests de logique seuls ne détectaient pas le défaut d’affichage.

Le tableau ci-dessous conserve les résultats initiaux obtenus sur la logique JavaScript de la version GitHub `2befa09`, selon les règles `code-couleurs-1.0`. Les mêmes dix cas ont été rejoués après la correction et restent conformes. Ces tests automatisés ne chargent pas l’interface dans un navigateur.

Sauf indication contraire, le code secret utilisé est `rouge, bleu, rouge, vert`. Les couleurs sont données de gauche à droite.

| Cas testé | Résultat attendu | Résultat obtenu | Version essayée |
| --- | --- | --- | --- |
| 1. Couleurs répétées : proposer `rouge, rouge, bleu, rouge`. | 1 bien placée et 2 mal placées ; la dernière occurrence de rouge proposée ne compte pas. | 1 bien placée et 2 mal placées. Conforme. | `2befa09` |
| 2. Aucune couleur présente : proposer `jaune, jaune, orange, violet`. | 0 bien placée et 0 mal placée. | 0 bien placée et 0 mal placée. Conforme. | `2befa09` |
| 3. Toutes les couleurs mal placées : proposer `bleu, rouge, vert, rouge`. | 0 bien placée et 4 mal placées. | 0 bien placée et 4 mal placées. Conforme. | `2befa09` |
| 4. Proposition incomplète : après un essai valide, proposer `rouge, bleu, vide, vert`. | Refus avec une explication ; le nombre d’essais reste à 1 et l’historique reste identique. | Refus avec une explication ; 1 essai et historique inchangé. Conforme. | `2befa09` |
| 5. Couleur interdite : après un essai valide, proposer `rouge, bleu, rose, vert`. | Refus avec une explication ; le nombre d’essais reste à 1 et l’historique reste identique. | Refus avec une explication ; 1 essai et historique inchangé. Conforme. | `2befa09` |
| 6. Victoire au dixième essai : proposer neuf fois `jaune, jaune, jaune, jaune`, puis le code exact. | Victoire au dixième essai, avec 4 bien placées et 0 mal placée. | État de victoire, 10 essais, 4 bien placées et 0 mal placée. Conforme. | `2befa09` |
| 7. Défaite au dixième essai : proposer dix fois `jaune, jaune, jaune, jaune`. | Défaite après exactement 10 essais. | État de défaite et 10 essais enregistrés. Conforme. | `2befa09` |
| 8. Partie terminée : après une victoire, puis dans une autre partie après une défaite, proposer le code exact. | Refus dans les deux cas, sans modifier l’état de la partie, les essais ni l’historique. | Refus et état complet inchangé dans les deux cas. Conforme. | `2befa09` |
| 9. Nouvelle partie dans la logique : après une victoire, créer une nouvelle partie avec `creerPartie()`. | État en cours et historique vide, soit 0 essai. | État en cours et historique vide. Conforme. | `2befa09` |
| 10. Conservation des propositions : valider `jaune, jaune, jaune, jaune`, puis modifier le tableau de saisie et une copie de l’historique retournée par `consulter()`. | La proposition enregistrée reste `jaune, jaune, jaune, jaune`, avec 0 bien placée et 0 mal placée. | Proposition et indices enregistrés inchangés. Conforme. | `2befa09` |

## Correction d’un défaut réel : noms de couleurs tronqués

**Défaut reproduit :** sur la version [ebc9c11](https://github.com/Paul-heg/Code_secret/commit/ebc9c114882b66bc71b04905c94e979f2b116a7e), ouvrir l’application avec une fenêtre de 320 × 740 pixels et choisir `orange, violet, rouge, jaune`. Les quatre sélecteurs restent sur une seule ligne et les noms des couleurs sont tronqués. Cela gêne leur identification par le texte.

**Résultat attendu :** pouvoir lire entièrement le nom choisi dans chacune des quatre positions.

**Correction :** ajouter une règle CSS pour les fenêtres d’au plus 480 pixels : les sélecteurs passent sur deux colonnes, avec des noms plus grands. Les libellés « Position 1 » à « Position 4 » restent visibles et le code conserve son ordre. Aucun calcul d’indices ni aucune règle de partie n’est modifié.

| Preuve | Résultat |
| --- | --- |
| [Avant correction](preuves/mobile-avant.jpg), version `ebc9c11`, fenêtre de 320 × 740 pixels. | Les noms sélectionnés sont tronqués. Défaut constaté dans le navigateur intégré de ChatGPT. |
| [Après correction](preuves/mobile-apres.jpg), version [65bc234](https://github.com/Paul-heg/Code_secret/commit/65bc234bd076e7e85296bc4b3dd78cc4cbab2b31), même fenêtre et mêmes couleurs. | Les quatre noms sont lisibles entièrement sur deux colonnes. |

![Avant correction : noms de couleurs tronqués à 320 pixels](preuves/mobile-avant.jpg)

![Après correction : noms de couleurs lisibles à 320 pixels](preuves/mobile-apres.jpg)

## Contrôles d’interface réalisés

Contrôles exécutés le 20 novembre 2026 sur GitHub Pages, dans le navigateur intégré de ChatGPT sur ordinateur. La version exacte du navigateur n’a pas été relevée ; le contrôle à 320 pixels simule une fenêtre étroite et ne remplace pas un test sur téléphone physique.

| Version essayée | Manipulation | Résultat attendu | Résultat obtenu |
| --- | --- | --- | --- |
| `ebc9c11` | Ouvrir l’application en ligne. | Afficher les quatre positions, 0 essai et un historique vide. | Conforme ; le jeu est accessible sur GitHub Pages. |
| `ebc9c11` | Valider une proposition vide. | Afficher une explication, conserver 0 essai et l’historique vide. | Conforme. |
| `ebc9c11` | Choisir `rouge, bleu, vert, jaune` et valider. | Enregistrer la proposition et ses indices et passer à 1 essai. | Conforme ; 0 bien placée et 2 mal placées pour le tirage de cette partie. Le secret étant caché, ce contrôle ne prouve pas le calcul des indices, vérifié séparément par les tests de logique. |
| `ebc9c11` | Cliquer sur « Nouvelle partie » après cet essai. | Vider les sélections, l’historique et les indices, remettre le compteur à 0 et permettre de jouer. | Conforme. |
| `65bc234` | À 320 × 740 pixels, choisir `orange, violet, rouge, jaune` après correction. | Lire les quatre noms et conserver les quatre positions sans débordement horizontal. | Conforme : deux colonnes, quatre noms entiers et aucune largeur dépassant celle de la fenêtre. |

## Compte rendu mobile à compléter

Préparation du compte rendu le 25 novembre 2026, à partir des informations fournies par la personne qui réalise l’essai sur son téléphone. Aucun accès à son écran n’est utilisé.

| Information | Valeur connue |
| --- | --- |
| Appareil annoncé | Samsung E54, selon le nom fourni par la personne qui teste. |
| Navigateur annoncé | Samsung Browser ; numéro de version non communiqué. |
| Adresse fournie pour l’essai | https://paul-heg.github.io/Code_secret/ (sans `?test=1`, jeu normal). |
| Version publiée de référence | Commit [`9cf2909`](https://github.com/Paul-heg/Code_secret/commit/9cf2909dba51c527f10e4857e8b814db88c30aaf), dont le déploiement a réussi. Il reste à confirmer que cette version a effectivement été chargée sur le téléphone ; ce n’est pas encore une identification de la version réellement testée. |
| Version réellement testée et date de l’essai | À confirmer par la personne qui teste ; ne pas les déduire du seul lien fourni. |

Les attentes suivantes reprennent les critères existants. Les actions effectivement réalisées et les observations sur le téléphone n’ont pas encore été communiquées : aucun de ces contrôles n’est donc déclaré réussi.

| Contrôle à consigner | Résultat attendu | Résultat observé sur le téléphone |
| --- | --- | --- |
| Ouverture et lisibilité | Quatre positions identifiables, noms des couleurs et boutons lisibles, compteur à 0 et historique vide à l’ouverture. | Non communiqué. |
| Choix et modification des couleurs | Chaque position peut être modifiée au toucher ; seule la sélection finale est validée. | Non communiqué. |
| Validation d’une proposition complète | Un seul essai ajouté ; proposition et deux nombres d’indices visibles ; compteur augmenté de 1. | Non communiqué. |
| Proposition incomplète | Bouton désactivé, aide visible, compteur et historique inchangés. | Non communiqué. |
| Consultation de l’historique | Propositions et indices conservés et lisibles après plusieurs essais. | Non communiqué. |
| Nouvelle partie | Sélections et historique vidés, compteur remis à 0, commandes utilisables. | Non communiqué. |

Le test annoncé sur smartphone ne remplace pas les vérifications restantes : ses résultats seront intégrés une fois rapportés. Les essais de logique et les contrôles sur ordinateur documentés ailleurs ne prouvent pas le comportement de Samsung Browser sur cet appareil.

## Contrôles manuels à poursuivre

Ces contrôles constituent une procédure ; ils ne sont pas déclarés réussis tant qu’une exécution n’a pas été consignée.

| Contrôle | Manipulation et résultat attendu |
| --- | --- |
| Ouverture et présentation | Ouvrir `index.html` sans connexion Internet, sur ordinateur puis sur mobile. Vérifier que les textes et commandes sont lisibles, que les quatre positions sont visibles et que l’historique reste consultable après plusieurs essais. |
| Saisie | Vérifier que le bouton est désactivé avec zéro ou trois couleurs, sans changement du compteur ni de l’historique. Remplir la quatrième position, puis effacer une couleur pour vérifier que le bouton se désactive à nouveau. Remplir, modifier une couleur et valider. Vérifier que seule la proposition finale est enregistrée et que l’aide reste visible tout au long de la saisie. |
| Fin de partie | Ouvrir `index.html?test=1` et démarrer avec un secret connu via `await window.codeSecretTest.startGame({ secret: ['rouge', 'bleu', 'rouge', 'vert'] })` dans la console. Jouer neuf fois quatre jaunes et vérifier que le bloc de saisie reste visible et que le code reste caché. Valider une dixième proposition incorrecte. Vérifier que le bloc de saisie laisse sa place aux quatre pions rouge, bleu, rouge, vert, dans cet ordre, avec leurs noms en dessous. Vérifier aussi que l’historique est conservé et que la validation est bloquée. Refaire le scénario avec le code exact au dixième essai et vérifier l’annonce de victoire. |
| Nouvelle partie | Après plusieurs essais, puis après chacune des deux fins de partie, cliquer sur « Nouvelle partie » : sélections vides, compteur à 0, historique, indices et solution effacés, sélecteurs utilisables, bouton de validation désactivé et aide toujours visible. |
| Clavier | Parcourir les commandes avec Tab et Maj+Tab, modifier chaque sélecteur et activer les boutons au clavier. Vérifier que le focus est visible et qu’aucune commande n’est inaccessible. |
| Lecteur d’écran | Vérifier l’annonce des positions, des noms de couleurs, des boutons, des indices de chaque essai et des messages de refus ou de fin de partie. |

Pour chaque contrôle exécuté, consigner la date, le commit ou l’empreinte du fichier essayé, le navigateur et sa version, l’appareil, les éventuels outils d’assistance, le résultat attendu et le résultat obtenu. Un résultat non testé ou différent de l’attendu reste visible dans « Limites ».

## Vérifications de la validation et de la révélation

Version locale essayée le 2 décembre 2026 sur un ordinateur Windows. Empreinte SHA-256 de `index.html` : `9b6c4e1ffbbf955c222b5477461ac24165eb38f054390724837caf12703e031f`.

| Vérification | Résultat attendu | Résultat obtenu |
| --- | --- | --- |
| Logique du jeu et API, Node.js `v24.22.3` | 10 tests de jeu et 16 tests d’API réussis, notamment le refus sans essai, les deux issues au dixième essai et la stabilité du contrat API. | 26 réussites, aucun échec, code de sortie 0. |
| Banc d’interface, Chrome `158.0.8127.37` | Validation bloquée à vide ou après effacement, aide persistante, solution cachée après neuf essais, affichée dans l’ordre uniquement après défaite, puis effacée au redémarrage. | 438 assertions réussies pour chacune des deux entrées locales du banc, aucun échec. |
| Clavier et ouverture hors ligne, Chrome `158.0.8127.37` | Pouvoir ouvrir le fichier local hors ligne, parcourir les sélecteurs au clavier avec un focus visible, modifier puis valider une proposition et redémarrer. | Hors ligne simulé dans Chrome : Tab, Maj+Tab, flèches et Entrée ont permis le parcours et la validation. La proposition modifiée a été enregistrée et le redémarrage a remis le compteur à zéro. |
| Disposition, Chrome `158.0.8127.37` | Aide à côté du bouton sur ordinateur et juste sous celui-ci en fenêtre étroite. Solution et dix essais affichés sans débordement horizontal. | Conforme d’après les mesures dans Chrome à 1 100 et 320 pixels de large. |

## Vérifications de l’affichage des pions de la solution

Version locale essayée le 16 décembre 2026 sur Windows. Empreinte SHA-256 de `index.html` : `aac8bfd70d8de8647a75b982675e32409dbc16f2865f50f4cb6ff07281785c8d`.

| Vérification | Résultat attendu | Résultat obtenu |
| --- | --- | --- |
| Logique et API, Node.js `v24.24.0` | La défaite et la victoire au dixième essai suivent les règles et le contrat d’API reste valide. | 10 tests de logique et 16 tests d’API réussis, aucun échec. |
| Banc d’interface, Chrome `158.0.8127.108` | Validation incomplète bloquée et aide visible. La solution remplace la saisie après la dixième proposition incorrecte et disparaît au redémarrage. La victoire au dixième essai est annoncée. | 441 assertions réussies pour chacune des deux entrées locales du banc. Le code rouge, bleu, rouge, vert a été vérifié par ses positions, ses teintes et ses noms. |
| Disposition, Chrome `158.0.8127.108` | Quatre pions alignés de gauche à droite, chaque nom sous le pion correspondant, sans débordement horizontal. | Conforme à 1 100 et 320 pixels pour le code orange, violet, jaune, vert. Le redémarrage rétablit la saisie et remet le compteur à zéro. |

## Test du jeu d’un camarade

En testant le jeu d’un camarade, j’ai constaté que les accords grammaticaux ne s’adaptaient pas au nombre affiché.

# Limites

## Comportements encore incertains ou non testés

- Le rendu et les interactions restent à vérifier sur téléphone physique et dans les autres navigateurs. Une vérification à 320 pixels dans le navigateur intégré ne garantit pas toute la compatibilité mobile.
- La présentation de l’historique a été contrôlée par des mesures de disposition dans Chrome. La lisibilité sur téléphone physique et l’utilisation avec un lecteur d’écran restent à vérifier.
- La remise à zéro après victoire et défaite, les messages et le blocage des commandes sont couverts par les contrôles automatisés de l’interface API 0.2, en local puis sur GitHub Pages. Voir le compte rendu lié plus haut ; les limites d’accessibilité et de compatibilité ci-dessus restent ouvertes.

## Questions ouvertes à confirmer avant modification

- Quels navigateurs, versions et appareils doivent être officiellement pris en charge ? La compatibilité reste à établir par les contrôles manuels.
