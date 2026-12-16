# Code secret

Retrouvez un code de quatre couleurs en dix essais au maximum.

- [Jouer en ligne](https://paul-heg.github.io/Code_secret/)
- [Voir le dépôt GitHub](https://github.com/Paul-heg/Code_secret)
- [Retrouver la version finale](https://github.com/Paul-heg/Code_secret/tree/final)

## Jouer le premier coup

1. Choisissez une couleur dans chacune des quatre positions, de gauche à droite. Vous pouvez modifier vos choix avant de valider.
2. Quand les quatre positions sont remplies, cliquez sur **Valider la proposition**. Votre proposition et ses indices rejoignent l’historique.
3. Lisez le nombre de couleurs bien placées, puis celui des couleurs présentes mais mal placées. Utilisez ces indices pour préparer votre prochain essai.

Pour jouer hors ligne, téléchargez le dépôt et ouvrez `index.html` dans un navigateur.

## Règles du jeu

Cette variante pédagogique `code-couleurs-1.0` s’inspire du [Mastermind](https://instructions.hasbro.com/fr-ch/instruction/mastermind-board-game-for-families-and-kids-the-classic-code-cracking-game-family-games).

- Le jeu tire au hasard quatre couleurs parmi rouge, bleu, vert, jaune, orange et violet. Une couleur peut se répéter. Le code reste fixe et caché pendant la partie.
- Une proposition contient quatre couleurs ordonnées. Le bouton de validation reste désactivé tant qu’une position est vide. L’aide « Une proposition doit être complète pour être validée. » reste visible près du bouton.
- Seule une proposition valide consomme un essai. Le moteur refuse une proposition incomplète ou contenant une couleur hors palette avec une explication, sans changer le compteur ni l’historique. Toutes les propositions validées et leurs indices restent consultables jusqu’à la nouvelle partie.
- Comptez d’abord les couleurs bien placées. Parmi les occurrences restantes, comptez les couleurs présentes mais mal placées. Chaque occurrence compte au plus une fois. Les indices donnent deux nombres, sans désigner les positions concernées.
- Quatre couleurs bien placées donnent la victoire, même au dixième essai. Après dix propositions incorrectes, la partie est perdue. Les quatre pions de la solution remplacent alors le bloc « Votre proposition », dans l’ordre exact, avec le nom de chaque couleur sous son pion.
- Après une victoire ou une défaite, la validation est bloquée. **Nouvelle partie** tire un code, rétablit le bloc de saisie et remet à zéro le compteur, les sélections, les indices et l’historique.

Par exemple, avec le secret **rouge, rouge, bleu, vert**, proposer **rouge, rouge, rouge, rouge** donne **2 bien placées et 0 mal placée**. Les deux rouges du secret ont déjà été comptés parmi les couleurs bien placées.

## Un choix d’interface sur téléphone

J’ai testé le jeu sur un Samsung E54. Le jeu fonctionne, les couleurs s’affichent correctement et les libellés sont lisibles. Sur cet écran, les quatre positions de saisie sont disposées sur deux lignes de deux. J’ai choisi de garder cette disposition pour que les zones de sélection restent assez grandes et faciles à utiliser au toucher.

## Rejouer un essai de défaite

**Version vérifiée le 16 décembre 2026** — [commit `8911ce7`](https://github.com/Paul-heg/Code_secret/commit/8911ce752b32dd0fd6557630940fd3a642903e74), dans Chrome `158.0.8127.108` sur Windows. Le même contenu a été testé localement à 320 et 1 100 pixels de large.

1. Récupérez le dépôt au commit indiqué. Ouvrez `index.html` dans Chrome, puis ajoutez `?test=1` à la fin de l’adresse et rechargez la page.
2. Ouvrez la console du navigateur et démarrez la partie avec ce code connu :

   ```js
   await window.codeSecretTest.startGame({
     secret: ['orange', 'violet', 'jaune', 'vert']
   });
   ```

3. Dans le jeu, sélectionnez **bleu** dans les quatre positions et validez neuf fois. Le compteur doit indiquer **9 / 10 essais** et le bloc de saisie doit rester visible.
4. Validez une dixième fois. Le compteur doit indiquer **10 / 10 essais**. Le bloc de saisie doit être remplacé par les pions **Orange, Violet, Jaune, Vert**, dans cet ordre, avec chaque nom sous son pion. Les dix essais doivent rester dans l’historique et le bouton de validation doit être désactivé.
5. Cliquez sur **Nouvelle partie**. Les quatre sélecteurs vides doivent réapparaître, le compteur doit revenir à zéro et l’historique doit être vide.

**Résultat observé** — les quatre pions avaient les couleurs et les libellés attendus, dans le bon ordre, aux deux largeurs testées. Les dix essais sont restés dans l’historique avant le redémarrage. Celui-ci a rétabli la saisie et remis le compteur à zéro.

## Vérifier le lien entre l’API et le jeu publié

**Essai du 16 décembre 2026** sur [GitHub Pages en mode test](https://paul-heg.github.io/Code_secret/?test=1), version [`d663707`](https://github.com/Paul-heg/Code_secret/commit/d66370709d2e18ce9c33533276400351d549d6bf).

1. Dans la console du navigateur, démarrez la partie avec un code connu et envoyez une proposition via l’API 0.2.

   ```js
   const api = window.codeSecretTest;
   await api.startGame({ secret: ['rouge', 'rouge', 'bleu', 'vert'] });
   await api.submitGuess(['rouge', 'bleu', 'rouge', 'vert']);
   ```

   **Attendu et obtenu à l’écran** — la proposition apparaît dans l’historique avec 2 couleurs bien placées, 2 mal placées et un compteur de 1 essai.

2. Sans recharger la page, sélectionnez quatre jaunes dans l’interface, validez, puis lancez `api.getState()` dans la console.

   **Attendu et obtenu dans l’état de l’API** — le compteur passe à 2 essais et la première entrée reste dans l’historique. La deuxième contient les quatre jaunes, avec 0 couleur bien placée et 0 mal placée.

## Limites

- L’essai sur Samsung E54 confirme le fonctionnement général, l’affichage des couleurs et la lisibilité des libellés. La date de cet essai et les versions exactes du jeu et du navigateur restent à préciser.
- L’accès tactile à chaque commande et la lisibilité de l’historique sur téléphone restent à vérifier. Les essais à 320 et 1 100 pixels ont été réalisés sur ordinateur.
- La compatibilité avec d’autres téléphones et navigateurs, ainsi que l’utilisation avec un lecteur d’écran, restent à vérifier. Les appareils et navigateurs à prendre officiellement en charge restent à définir.

## Tests et documentation

Avec Node.js 24 ou ultérieur, lancez les tests depuis la racine du dépôt :

```sh
node --test tests/mastermind.test.cjs
node --test tests/api.test.cjs
```

- [Guide de vérification](docs/verification.md) — procédures détaillées, résultats datés, preuves, essai mobile et observation issue du test du jeu d’un camarade.
- [Architecture et contrats](docs/architecture.md) — organisation du jeu, choix techniques et fonctionnement de l’API de test.
- [Compte rendu des vérifications de l’API 0.2](tests/VERIFICATIONS-API.md) — essais détaillés de l’API et contrôles sur GitHub Pages.
- [Consignes de travail pour Codex](AGENTS.md) — règles de modification et de vérification du projet.
