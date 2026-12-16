# Guide de vérification

L’[essai de défaite du README](../README.md#rejouer-un-essai-de-défaite) donne un scénario complet à rejouer. L’[annexe d’architecture](architecture.md) décrit le contrat technique. Le [compte rendu de l’API 0.2](../tests/VERIFICATIONS-API.md) détaille ses propres essais, dont ceux sur GitHub Pages.

## Relancer les tests dans le navigateur

Servez la racine du dépôt avec un serveur statique local, par exemple avec `python -m http.server 8765 --bind 127.0.0.1`. Ouvrez `http://localhost:8765/tests/interface.html`, puis recommencez avec `?racine=1` pour tester aussi l’entrée à la racine. Attendez « SUCCÈS » en fin de rapport. Le banc utilise le vrai jeu et compare l’état de l’API avec les couleurs, les indices, le compteur, les messages et les commandes du DOM. Les contrôles de présentation, de clavier et de lecteur d’écran figurent plus bas.

## Relancer les tests de logique

Prérequis pour les tests : Node.js 24 ou une version ultérieure. Depuis le dossier du projet, exécuter :

```sh
node --test tests/mastermind.test.cjs
```

Le script lit directement le JavaScript de `index.html` et vérifie les dix cas du tableau dans la section des résultats sans charger l’interface. Il affiche la version de Node.js et l’empreinte SHA-256 du fichier essayé. Le résultat attendu est dix tests réussis, aucun échec et un code de sortie égal à zéro. Une erreur produit un échec explicite. Aucune installation de bibliothèque n’est nécessaire. Ces tests ne couvrent pas les styles ; la correction d’affichage ci-dessous nécessite également un contrôle dans le navigateur.

Si la structure du fichier HTML ou les noms des fonctions changent, adapter le chargement du script de test sans supprimer les cas métier correspondants.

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

Pour chaque contrôle exécuté, consigner la date, le commit ou l’empreinte du fichier essayé, le navigateur et sa version, l’appareil, les éventuels outils d’assistance, le résultat attendu et le résultat obtenu. Un résultat non testé ou différent de l’attendu reste visible dans les [limites du README](../README.md#limites).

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
| [Avant correction](../preuves/mobile-avant.jpg), version `ebc9c11`, fenêtre de 320 × 740 pixels. | Les noms sélectionnés sont tronqués. Défaut constaté dans le navigateur intégré de ChatGPT. |
| [Après correction](../preuves/mobile-apres.jpg), version [65bc234](https://github.com/Paul-heg/Code_secret/commit/65bc234bd076e7e85296bc4b3dd78cc4cbab2b31), même fenêtre et mêmes couleurs. | Les quatre noms sont lisibles entièrement sur deux colonnes. |

![Avant correction : noms de couleurs tronqués à 320 pixels](../preuves/mobile-avant.jpg)

![Après correction : noms de couleurs lisibles à 320 pixels](../preuves/mobile-apres.jpg)

## Contrôles d’interface réalisés

Contrôles exécutés le 20 novembre 2026 sur GitHub Pages, dans le navigateur intégré de ChatGPT sur ordinateur. La version exacte du navigateur n’a pas été relevée ; le contrôle à 320 pixels simule une fenêtre étroite et ne remplace pas un test sur téléphone physique.

| Version essayée | Manipulation | Résultat attendu | Résultat obtenu |
| --- | --- | --- | --- |
| `ebc9c11` | Ouvrir l’application en ligne. | Afficher les quatre positions, 0 essai et un historique vide. | Conforme ; le jeu est accessible sur GitHub Pages. |
| `ebc9c11` | Valider une proposition vide. | Afficher une explication, conserver 0 essai et l’historique vide. | Conforme. |
| `ebc9c11` | Choisir `rouge, bleu, vert, jaune` et valider. | Enregistrer la proposition et ses indices et passer à 1 essai. | Conforme ; 0 bien placée et 2 mal placées pour le tirage de cette partie. Le secret étant caché, ce contrôle ne prouve pas le calcul des indices, vérifié séparément par les tests de logique. |
| `ebc9c11` | Cliquer sur « Nouvelle partie » après cet essai. | Vider les sélections, l’historique et les indices, remettre le compteur à 0 et permettre de jouer. | Conforme. |
| `65bc234` | À 320 × 740 pixels, choisir `orange, violet, rouge, jaune` après correction. | Lire les quatre noms et conserver les quatre positions sans débordement horizontal. | Conforme : deux colonnes, quatre noms entiers et aucune largeur dépassant celle de la fenêtre. |

## Essai sur un smartphone physique

J’ai testé le jeu sur un Samsung E54. Le jeu fonctionne, les couleurs s’affichent correctement et les libellés sont lisibles. Par manque de place, les quatre positions de la proposition s’affichent sur deux lignes de deux. J’ai choisi de conserver cette disposition pour que les zones de sélection restent assez grandes et faciles à utiliser au toucher.

Le navigateur indiqué est Samsung Browser. La date de l’essai et les versions du navigateur et du jeu restent à préciser.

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

Lors de la réorganisation de la documentation, l’essai du README a été rejoué depuis le fichier local dans le même navigateur, aux deux largeurs. Les étapes décrites ont produit les résultats attendus. Le fichier testé avait la même empreinte SHA-256 que celui du commit GitHub `8911ce7`.

## Test du jeu d’un camarade

En testant le jeu d’un camarade, j’ai constaté que les accords grammaticaux ne s’adaptaient pas au nombre affiché.
