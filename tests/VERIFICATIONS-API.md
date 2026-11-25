# Vérifications de l’API commune 0.2

Date : 25 novembre 2026. Base du projet : commit `7bb5459`. Contrat : API 0.2, règles `code-couleurs-1.0`.

## État des lieux et réalisation

Avant : moteur de calcul des indices, palette et règles communes, historique protégé par copies, interface de saisie et redémarrage, dix tests métier. Absence d’objet public de test, d’état initial `not-started`, des états et formats anglais, des erreurs normalisées et de leur priorité, et de tests d’intégration du contrat.

Plan suivi : conserver le moteur ; ajouter un contrôleur de partie commun aux commandes et à l’API ; tester la logique et l’intégration, puis documenter les limites. Le moteur interne et ses contrats historiques sont conservés. Aucun serveur applicatif ni dépendance externe n’est ajouté au jeu.

Le mode test démarre sans partie ; « Nouvelle partie » et `startGame` créent ensuite la même partie active. En mode normal, le démarrage reste automatique. Le code secret reste caché, y compris après une défaite.

## Version et environnement

- `index.html` SHA-256 : `71e05d566171c22025c9765d734476035fd92c96e85f02acd99e2d6793221265`.
- Node.js `v24.22.3`, Windows ; le `node` par défaut de cette machine est un ancien `v6.14.0` de Brackets, qui ne peut pas lancer `node --test`. Utiliser Node.js 24 ou ultérieur (la session utilise celui fourni avec Codex).
- Interface : navigateur intégré sur Windows, identifié par `Chrome/157.0.0.0`, application servie localement par HTTP. Aucun essai de cette version sur GitHub Pages.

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

## Limites et questions ouvertes

- Version publiée : non déployée et non testée ; après publication, rejouer les contrôles sur `/Code_secret/tests/interface.html`, puis vérifier directement `/Code_secret/?test=1` dans un contexte neuf et l’absence de l’API sans paramètre. Les chemins du test sont relatifs pour conserver le préfixe du dépôt.
- Clavier, lecteur d’écran, téléphone physique, autres navigateurs, utilisation hors ligne : non testés dans cette session.
- Les dix lignes et leurs indices sont contrôlés dans le DOM ; leur lisibilité visuelle complète après défilement reste à vérifier, notamment sur téléphone.
- Les appels concurrents ne sont pas exigés par le contrat et ne sont pas testés.
- Le contrat ne détaille pas les objets d’options sans prototype : choix technique actuel, ils sont acceptés comme objets de données, avec uniquement la clé propre `secret` facultative. Les instances de classes et les autres types sont refusés. Ce choix ne constitue pas une exigence supplémentaire du jeu.
- Le contrat interdit une révélation indépendante du secret par l’API ; l’interface conserve son comportement existant sans révélation finale.
