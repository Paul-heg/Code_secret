# Vérifications de l’API commune 0.2

Date : 25 novembre 2026. Base du projet : commit `7bb5459`. Contrat : API 0.2, règles `code-couleurs-1.0`.

## État des lieux et réalisation

Avant : moteur de calcul des indices, palette et règles communes, historique protégé par copies, interface de saisie et redémarrage, dix tests métier. Absence d’objet public de test, d’état initial `not-started`, des états et formats anglais, des erreurs normalisées et de leur priorité, et de tests d’intégration du contrat.

Plan suivi : conserver le moteur ; ajouter un contrôleur de partie commun aux commandes et à l’API ; tester la logique et l’intégration, puis documenter les limites. Le moteur interne et ses contrats historiques sont conservés. Aucun serveur applicatif ni dépendance externe n’est ajouté au jeu.

Dans la version essayée le 25 novembre 2026, le mode test démarre sans partie ; « Nouvelle partie » et `startGame` créent ensuite la même partie active. En mode normal, le démarrage est automatique. Cette version garde le code secret caché, y compris après une défaite. Pour le comportement actuel de l’interface, voir les [règles et vérifications du README](../README.md).

## Version et environnement

- `index.html` SHA-256 : `71e05d566171c22025c9765d734476035fd92c96e85f02acd99e2d6793221265`.
- Node.js `v24.22.3`, Windows ; le `node` par défaut de cette machine est un ancien `v6.14.0` de Brackets, qui ne peut pas lancer `node --test`. Utiliser Node.js 24 ou ultérieur (la session utilise celui fourni avec Codex).
- Interface lors de la première campagne : navigateur intégré sur Windows, identifié par `Chrome/157.0.0.0`, application servie localement par HTTP. Les essais GitHub Pages effectués ensuite sont consignés ci-dessous.

## Logique automatisée, sans navigateur

Depuis la racine, avec Node.js 24 ou ultérieur :

```sh
node --test tests/mastermind.test.cjs
node --test tests/api.test.cjs
```

Résultat attendu et obtenu : **26 tests réussis, 0 échec, code de sortie 0** : dix tests historiques et seize tests API. Les tests lisent le script du vrai fichier HTML, sans charger de DOM. La simulation de rappel de rendu du dernier test API ne constitue pas un test d’interface.

| Comportement | Attendu | Obtenu |
| --- | --- | --- |
| Configuration et état initial | Champs, versions, palette et `not-started` exacts ; getters synchrones | Conforme |
| T01 à T09 du contrat | Respectivement 1/2, 0/2, 0/4, 2/2, 4/0, 2/0, 2/2, 4/0, 1/2 ; 1 essai chacun | Conforme, neuf tests distincts |
| Validation des propositions | Priorité état, type et densité, longueur, couleurs exactes ; refus sans essai | Conforme, dont trous, valeur héritée, null, non-chaînes, casse et espaces |
| Démarrage invalide | Promesse rejetée avec code/message ; état et rappel de rendu inchangés | Conforme avant démarrage, pendant partie avec erreur, après victoire |
| Démarrage valide et redémarrage | `playing`, 0 essai, aucun historique ni erreur ; promesse | Conforme depuis chaque état, avec et sans secret |
| Dixième essai | Victoire prioritaire ; défaite sinon ; refus à neuf sans consommation | Conforme |
| Appel après victoire/défaite | `game-finished` prioritaire ; seul `lastError` change | Conforme |
| Isolation des données | Modifier secret fourni, proposition, config et retours ne modifie pas la partie | Conforme |
| Passage UI/API par le contrôleur | Une partie partagée ; rendu déclenché avant résolution ; getters sans rendu | Conforme dans la logique, complété par les contrôles DOM ci-dessous |

## Interface automatisée dans un vrai navigateur

Procédure reproductible : démarrer un serveur statique local à la racine (par exemple `python -m http.server 8765 --bind 127.0.0.1` si Python est installé), puis ouvrir `http://localhost:8765/tests/interface.html`. Le cadre est de même origine que le jeu. Attendre que le rapport se termine par `SUCCÈS — tous les contrôles navigateur sont passés.` ; un échec affiche sa cause. Ne pas utiliser cette page de test pour jouer : elle recharge et manipule sa propre partie.

Résultat attendu et obtenu : **425 assertions navigateur réussies**, sans échec. Le nombre inclut les comparaisons répétées de chaque ligne d’historique après chaque opération. [Rapport brut de la dernière exécution](../preuves/api-02-navigateur.txt). Ces contrôles manipulent les vrais boutons, formulaire et sélecteurs par le DOM ; ils ne prouvent pas une utilisation au clavier ou avec lecteur d’écran.

| Comportement | Attendu | Obtenu |
| --- | --- | --- |
| Exposition | Absence sans paramètre et avec `test=0`, `test=10` ou un autre paramètre seul ; présence avec `autre=conserve&test=1` | Conforme ; jeu normal actif hors mode test |
| Chargement test | `not-started`, zéro essai, saisie désactivée ; refus avant démarrage | Conforme |
| Appels API et rendu | Compteur, toutes les couleurs, tous les indices et disponibilité des commandes identiques à l’état retourné | Conforme après chaque opération vérifiée |
| Code imposé et refus | Exemple 2/2 ; erreur de saisie visible ; démarrage invalide sans changer le DOM ni l’état, même avec `lastError` | Conforme |
| Saisie de l’interface | Proposition du formulaire enregistrée dans l’état API et victoire | Conforme, victoire à deux essais |
| Fin au dixième | Victoire/défaite, dix lignes consultables dans le DOM, messages et commandes bloquées | Conforme dans les deux cas, refus après fin inclus |
| Nouvelle partie depuis chaque fin | Compteur et historique vides, sélections vidées, commandes disponibles, erreur effacée | Conforme via le vrai bouton |
| Rechargement | Aucun état ni secret imposé conservé ; `not-started` | Conforme |

## Interface contrôlée visuellement

Procédure du README suivie localement : ouvrir le jeu normal ; valider sans sélectionner ; choisir rouge/bleu/vert/jaune, changer la quatrième position en orange, valider ; cliquer sur « Nouvelle partie ». Puis régler la fenêtre sur 320 × 740 pixels et choisir orange/violet/rouge/jaune.

Résultats attendus et obtenus : ouverture à 0 essai ; refus visible à 0 essai ; un seul essai rouge/bleu/vert/orange, indices affichés 0/3 pour ce tirage caché ; remise à zéro du compteur, des sélections et de l’historique ; noms entiers sur deux colonnes à 320 pixels sans débordement horizontal (largeur du document 305, fenêtre 320). Le 0/3 observé ne prouve pas le calcul pour un secret inconnu, couvert séparément par les tests déterministes.

Preuve : [capture à 320 pixels](../preuves/api-02-mobile.jpg). Simulation de petite fenêtre sur ordinateur, aucun téléphone physique utilisé.

## Publication et vérifications GitHub Pages

Publication et contrôles effectués le 25 novembre 2026, dans le navigateur intégré sur Windows (`Chrome/157.0.0.0`). L’application est publiée sur [GitHub Pages](https://paul-heg.github.io/Code_secret/).

Le commit distant [3d06ea4](https://github.com/Paul-heg/Code_secret/commit/3d06ea41de40ec3a05c2145df17b24f1212e699b) contient exactement le même arbre Git que le commit local `f218b76` : `97a2d2332a7b96342f513d74c6815b39eb7063d1`. Les identifiants de commits diffèrent car la publication utilise le connecteur GitHub et conserve l’historique distant. [Déploiement terminé avec succès](https://github.com/Paul-heg/Code_secret/actions/runs/45595417265).

Un complément de procédure permet de tester aussi l’adresse d’accueil : `tests/interface.html?racine=1` utilise `../` au lieu de `../index.html`. Ce changement concerne uniquement le banc de vérification, sans modifier le jeu ni son moteur. Il est publié dans [0f29c32](https://github.com/Paul-heg/Code_secret/commit/0f29c3214dccbb0e084609dc781a5cefa567afac), avec [déploiement réussi](https://github.com/Paul-heg/Code_secret/actions/runs/45595798321). L’empreinte SHA-256 de `index.html` reste celle indiquée plus haut. Les 26 tests de logique ont également été relancés : 26 réussites, 0 échec, code de sortie 0, Node.js `v24.22.3`.

| Adresse et contrôle | Résultat attendu | Résultat obtenu |
| --- | --- | --- |
| [Banc publié, entrée index.html](https://paul-heg.github.io/Code_secret/tests/interface.html) | Tous les contrôles précédemment exécutés en local réussissent sur Pages | 425 assertions réussies, aucun échec |
| [Banc publié, entrée accueil](https://paul-heg.github.io/Code_secret/tests/interface.html?racine=1) | Mêmes résultats pour `/Code_secret/` et ses paramètres | 425 assertions réussies, aucun échec |
| `/Code_secret/?test=1` | Objet `window.codeSecretTest` version `0.2`, quatre méthodes, état initial `not-started`, appels utilisables | Conforme : le banc teste l’exposition, démarre la partie, propose des couleurs et compare l’état API au DOM ; ouverture directe également observée avec commandes initialement désactivées |
| `/Code_secret/` sans paramètre | Aucune propriété `codeSecretTest` ; jeu normal démarré | Conforme : absence vérifiée par le code du banc exécuté dans la page, commandes actives |
| Autres paramètres | API absente avec `test=0`, `test=10` ou un autre paramètre seul ; présente avec `autre=conserve&test=1` | Conforme |
| Appels métier et rendu | Code imposé 2/2, refus, saisie par formulaire, fins au dixième, redémarrage et absence de persistance | Conforme sur les deux entrées, avec comparaison des couleurs, indices, compteur et commandes après les opérations |

Procédure reproductible : ouvrir chacun des deux bancs publiés ci-dessus et attendre `SUCCÈS — tous les contrôles navigateur sont passés.` Le rapport de l’entrée accueil commence par `Entrée : https://paul-heg.github.io/Code_secret/`. Le banc recharge le jeu dans son cadre et ne dépend d’aucune partie manuelle préalable. Ces contrôles sont des tests d’interface automatisés par le DOM, distincts des tests de logique Node.js et de l’accessibilité manuelle.

Preuves conservées : [rapport index.html](../preuves/api-02-github-pages-index.txt), [rapport accueil](../preuves/api-02-github-pages-racine.txt), [capture de l’accueil en mode test](../preuves/api-02-github-pages.jpg). La capture illustre l’état initial visible ; les rapports exécutés dans les pages vérifient l’objet JavaScript et les appels.

## Limites et questions ouvertes

- La version publiée est désormais vérifiée comme indiqué ci-dessus. Les contrôles utilisent de nouveaux chargements du cadre ; ils ne comprennent pas une suppression explicite des caches ou un profil navigateur entièrement neuf. Aucun problème de version périmée n’a été constaté.
- Clavier, lecteur d’écran, téléphone physique, autres navigateurs, utilisation hors ligne : non testés dans cette session.
- Les dix lignes et leurs indices sont contrôlés dans le DOM ; leur lisibilité visuelle complète après défilement reste à vérifier, notamment sur téléphone.
- Les appels concurrents ne sont pas exigés par le contrat et ne sont pas testés.
- Le contrat ne détaille pas les objets d’options sans prototype : choix technique actuel, ils sont acceptés comme objets de données, avec uniquement la clé propre `secret` facultative. Les instances de classes et les autres types sont refusés. Ce choix ne constitue pas une exigence supplémentaire du jeu.
- Le contrat interdit une révélation indépendante du secret par l’API. La version essayée dans ce compte rendu ne révèle pas non plus la solution dans l’interface.
