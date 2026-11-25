'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createHash } = require('node:crypto');
const vm = require('node:vm');
const html = readFileSync(join(__dirname, '..', 'index.html'), 'utf8');
const contexte = vm.createContext({});
vm.runInContext([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1], contexte);
const creerJeu = vm.runInContext('creerJeu', contexte);
const copie = v => JSON.parse(JSON.stringify(v));
const rouge = ['rouge', 'rouge', 'rouge', 'rouge'];
const bleu = ['bleu', 'bleu', 'bleu', 'bleu'];
const vide = { status: 'not-started', attempts: 0, history: [], lastGuess: null, lastResult: null, lastError: null };
console.log('Node.js : ' + process.version);
console.log('index.html SHA-256 : ' + createHash('sha256').update(html).digest('hex'));

test('Configuration exacte, lectures synchrones, état initial et refus avant démarrage', async () => {
  const { api } = creerJeu();
  assert.equal(api.version, '0.2');
  assert.deepEqual(copie(api.getConfig()), { apiVersion: '0.2', rulesVersion: 'code-couleurs-1.0',
    secretLength: 4, maxAttempts: 10, allowDuplicates: true,
    colors: ['rouge', 'bleu', 'vert', 'jaune', 'orange', 'violet'] });
  assert.deepEqual(copie(api.getState()), vide);
  const promesse = api.submitGuess(null);
  assert.equal(typeof promesse.then, 'function');
  const s = await promesse;
  assert.deepEqual(copie(s), { ...vide, lastError: { code: 'game-not-started', message: s.lastError.message } });
  assert.ok(s.lastError.message.length);
});

const cas = [
  ['rouge bleu vert jaune', 'rouge vert bleu orange', 1, 2],
  ['rouge bleu vert jaune', 'orange violet rouge bleu', 0, 2],
  ['rouge bleu vert jaune', 'bleu rouge jaune vert', 0, 4],
  ['rouge bleu vert jaune', 'rouge bleu jaune vert', 2, 2],
  ['rouge bleu vert jaune', 'rouge bleu vert jaune', 4, 0],
  ['rouge rouge bleu vert', 'rouge rouge rouge rouge', 2, 0],
  ['rouge rouge bleu vert', 'rouge bleu rouge vert', 2, 2],
  ['rouge rouge bleu vert', 'rouge rouge bleu vert', 4, 0],
  ['rouge rouge bleu vert', 'rouge bleu rouge rouge', 1, 2]
];
cas.forEach(([secret, guess, wellPlaced, misplaced], i) => test('Contrat T0' + (i + 1), async () => {
  const { api } = creerJeu();
  await api.startGame({ secret: secret.split(' ') });
  const g = guess.split(' ');
  const result = { wellPlaced, misplaced };
  const state = await api.submitGuess(g);
  assert.deepEqual(copie(state), { status: wellPlaced === 4 ? 'won' : 'playing', attempts: 1,
    history: [{ guess: g, result }], lastGuess: g, lastResult: result, lastError: null });
}));

test('Refus : priorité type, longueur, couleur ; seul lastError change', async () => {
  const { api } = creerJeu();
  await api.startGame({ secret: rouge });
  await api.submitGuess(bleu);
  const avant = copie(api.getState());
  const herite = Array(4);
  Object.setPrototypeOf(herite, Object.assign(Object.create(Array.prototype), { 0: 'rouge' }));
  for (const [guess, code] of [
    [null, 'invalid-type'], ['rouge', 'invalid-type'], [Array(4), 'invalid-type'],
    [herite, 'invalid-type'], [['rouge', null], 'invalid-type'], [[1, 2, 3, 4], 'invalid-type'],
    [[], 'invalid-length'], [['rouge'], 'invalid-length'], [[...rouge, 'rose'], 'invalid-length'],
    [['Violet', 'bleu', 'vert', 'jaune'], 'invalid-color'],
    [['violet ', 'bleu', 'vert', 'jaune'], 'invalid-color'],
    [['purple', 'bleu', 'vert', 'jaune'], 'invalid-color'],
    [['', 'bleu', 'vert', 'jaune'], 'invalid-color']
  ]) {
    const s = copie(await api.submitGuess(guess));
    assert.equal(s.lastError.code, code);
    assert.ok(s.lastError.message.length);
    assert.deepEqual({ ...s, lastError: null }, avant);
    assert.deepEqual(copie(api.getState()), s);
  }
  assert.equal((await api.submitGuess(['violet', 'violet', 'violet', 'violet'])).lastError, null);
});

test('Démarrage invalide : rejet normalisé et état/rendu intégralement inchangés', async () => {
  let rendus = 0;
  const { api } = creerJeu(() => rendus++);
  for (const initialiser of [async () => {}, async () => {
    await api.startGame({ secret: rouge });
    await api.submitGuess(null);
  }, async () => { await api.submitGuess(rouge); }]) {
    await initialiser();
    for (const [options, code] of [
      [null, 'invalid-options'], [[], 'invalid-options'], ['secret', 'invalid-options'],
      [new Date(), 'invalid-options'], [new (class Options {})(), 'invalid-options'],
      [{ autre: 1, secret: null }, 'invalid-options'], [{ [Symbol('x')]: 1 }, 'invalid-options'],
      [{ secret: undefined }, 'invalid-type'], [{ secret: null }, 'invalid-type'],
      [{ secret: Array(4) }, 'invalid-type'], [{ secret: ['rouge', null] }, 'invalid-type'],
      [{ secret: ['rouge'] }, 'invalid-length'], [{ secret: ['Rouge', ...rouge.slice(1)] }, 'invalid-color']
    ]) {
      const avant = copie(api.getState());
      const renduAvant = rendus;
      const p = api.startGame(options);
      assert.equal(typeof p.then, 'function');
      await assert.rejects(p, e => e.name === 'Error' && e.code === code && e.message.length > 0);
      assert.deepEqual(copie(api.getState()), avant);
      assert.equal(rendus, renduAvant);
    }
  }
});

test('Démarrages aléatoires et redémarrages depuis chaque état', async () => {
  const { api } = creerJeu();
  for (const lancer of [() => api.startGame(), () => api.startGame(undefined), () => api.startGame({})]) {
    const p = lancer();
    assert.equal(typeof p.then, 'function');
    assert.deepEqual(copie(await p), { ...vide, status: 'playing' });
  }
  for (const fin of ['playing', 'won', 'lost']) {
    await api.startGame({ secret: rouge });
    if (fin === 'won') await api.submitGuess(rouge);
    if (fin === 'lost') for (let i = 0; i < 10; i++) await api.submitGuess(bleu);
    await api.submitGuess(null);
    assert.equal(api.getState().status, fin);
    assert.deepEqual(copie(await api.startGame({ secret: bleu })), { ...vide, status: 'playing' });
    assert.equal((await api.submitGuess(bleu)).status, 'won');
  }
});

test('Victoire au dixième, refus à neuf, défaite et refus après chaque fin', async () => {
  const { api } = creerJeu();
  for (const gagner of [true, false]) {
    await api.startGame({ secret: rouge });
    for (let i = 0; i < 9; i++) await api.submitGuess(bleu);
    assert.equal((await api.submitGuess(['rouge'])).lastError.code, 'invalid-length');
    assert.equal(api.getState().attempts, 9);
    const final = copie(await api.submitGuess(gagner ? rouge : bleu));
    assert.equal(final.status, gagner ? 'won' : 'lost');
    assert.equal(final.attempts, 10);
    assert.equal(final.history.length, 10);
    assert.equal(final.lastError, null);
    for (const guess of [null, rouge]) {
      const apres = copie(await api.submitGuess(guess));
      assert.equal(apres.lastError.code, 'game-finished');
      assert.deepEqual({ ...apres, lastError: null }, final);
    }
  }
});

test('Entrées, config, erreurs et toutes les copies retournées sont indépendantes', async () => {
  const { api } = creerJeu();
  const secret = [...rouge];
  const debut = await api.startGame({ secret });
  secret.fill('bleu');
  debut.history.push({});
  const guess = [...bleu];
  const retour = await api.submitGuess(guess);
  guess.fill('rouge');
  const attendu = copie(api.getState());
  for (const s of [retour, api.getState()]) {
    s.history[0].guess.fill('vert');
    s.history[0].result.wellPlaced = 4;
    s.lastGuess.fill('orange');
    s.lastResult.misplaced = 4;
    s.history.push({});
    s.status = 'lost';
  }
  api.getConfig().colors.fill('rose');
  assert.deepEqual(copie(api.getState()), attendu);
  assert.equal(api.getConfig().colors[0], 'rouge');
  const refus = await api.submitGuess(null);
  refus.lastError.code = 'change';
  assert.equal(api.getState().lastError.code, 'invalid-type');
  assert.equal((await api.submitGuess(rouge)).status, 'won');
  assert.equal('secret' in api.getState(), false);
  assert.equal('solution' in api.getState(), false);
});

test('Le contrôleur UI et la façade API partagent la partie ; rendu avant résolution', async () => {
  let jeu;
  let ecran;
  const resets = [];
  jeu = creerJeu(reset => { ecran = copie(jeu.getState()); resets.push(reset); });
  await jeu.api.startGame({ secret: rouge });
  assert.deepEqual(ecran, copie(jeu.api.getState()));
  jeu.proposer(bleu); // même entrée que le formulaire
  assert.equal(jeu.api.getState().attempts, 1);
  const etat = await jeu.api.submitGuess(rouge);
  assert.deepEqual(ecran, copie(etat));
  jeu.demarrer(); // même entrée que « Nouvelle partie »
  assert.deepEqual(copie(jeu.api.getState()), { ...vide, status: 'playing' });
  assert.deepEqual(resets, [true, false, false, true]);
  const avant = copie(ecran);
  jeu.api.getState(); jeu.api.getConfig();
  assert.deepEqual(ecran, avant);
  assert.equal(resets.length, 4);
});
