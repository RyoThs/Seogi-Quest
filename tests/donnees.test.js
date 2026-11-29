import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NIVEAUX, niveauParId } from '../js/donnees/niveaux.js';
import { MOTS } from '../js/donnees/mots.js';

test('17 niveaux : 8 ceintures (keup) puis 9 dans', () => {
  assert.equal(NIVEAUX.length, 17);
  assert.equal(NIVEAUX.filter(n => n.type === 'keup').length, 8);
  assert.equal(NIVEAUX.filter(n => n.type === 'dan').length, 9);
  assert.equal(NIVEAUX[0].nom, '8e keup');
  assert.equal(NIVEAUX[16].nom, '9e dan');
});

test('chaque niveau a un identifiant unique et un poomsae', () => {
  assert.equal(new Set(NIVEAUX.map(n => n.id)).size, 17);
  for (const n of NIVEAUX) assert.ok(n.poomsae, n.id);
});

test('chaque mot est complet', () => {
  for (const m of MOTS) {
    for (const champ of ['id', 'mot', 'hangul', 'fr', 'comment', 'ou', 'niveau', 'genre'])
      assert.ok(m[champ], `${m.id} : ${champ} manquant`);
    assert.match(m.mot, /^[A-Z ]+$/, m.id);
    assert.ok(['position', 'technique'].includes(m.genre), m.id);
    assert.ok(NIVEAUX.some(n => n.id === m.niveau), `${m.id} : niveau inconnu`);
  }
});

test('identifiants et mots uniques', () => {
  assert.equal(new Set(MOTS.map(m => m.id)).size, MOTS.length);
  assert.equal(new Set(MOTS.map(m => m.mot)).size, MOTS.length);
});

test('chaque niveau apporte au moins un nouveau mot', () => {
  for (const n of NIVEAUX) assert.ok(MOTS.some(m => m.niveau === n.id), n.id);
});

test('au moins 40 mots au total', () => {
  assert.ok(MOTS.length >= 40, String(MOTS.length));
});

test('chaque keup a sa couleur de ceinture (bande pour les ceintures rayées), les dans en noir', () => {
  const c = id => NIVEAUX.find(n => n.id === id);
  assert.deepEqual(NIVEAUX.map(n => n.ceinture), ['Jaune', 'Jaune bande verte', 'Verte', 'Verte bande bleue', 'Bleue',
    'Bleue bande rouge', 'Rouge', 'Rouge bande noire', 'Noire', 'Noire', 'Noire', 'Noire', 'Noire', 'Noire', 'Noire', 'Noire', 'Noire']);
  assert.deepEqual(c('k8').couleurs, ['#f2c230']);
  assert.deepEqual(c('k7').couleurs, ['#f2c230', '#2e8b4a']);
  assert.deepEqual(c('d1').couleurs, ['#1a1814']);
  assert.ok(NIVEAUX.every(n => !n.masque), 'plus aucun niveau caché');
});

// Orthographe des clubs français (FFTDA) demandée par Yoann le 2026-11-29.
test('orthographe française des clubs : exemples', () => {
  const mot = id => MOTS.find(m => m.id === id).mot;
  assert.equal(mot('apkubi'), 'AP KOUBI');
  assert.equal(mot('naranhi'), 'NARANHI SEUGUI');
  assert.equal(mot('apchagi'), 'AP TCHAGUI');
  assert.equal(mot('jireugi'), 'MOMTONG JIREUGUI');
  assert.equal(mot('olgulmakki'), 'EULGOUL MAKKI');
  assert.equal(mot('juchum'), 'JOUTCHOUM SEUGUI');
  assert.equal(mot('dollyeo'), 'DOLLYO TCHAGUI');
  assert.equal(mot('sonnalchigi'), 'SONNAL MOK TCHIGUI');
  assert.equal(mot('deungjumeok'), 'DEUNG JOUMEOK');
  assert.equal(mot('palkup'), 'PALKOUP TCHIGUI');
  assert.equal(mot('kodureo'), 'KEODEUREO MAKKI');
  assert.equal(mot('mejumeok'), 'MEJOUMEOK');
  assert.equal(niveauParId('d7').poomsae, 'Tcheonkwon');
  assert.equal(niveauParId('d8').poomsae, 'Hansou');
  assert.equal(niveauParId('k8').poomsae, 'Taegeuk Il Jang'.replace('Taegeuk', 'Taegueug'));
});

test('orthographe : plus aucune ancienne écriture dans les mots, explications et poomsae', () => {
  const ancien = /\b(SEOGI|KUBI|CHAGI|CHIGI|JIREUGI|OLGUL|JUMEOK|PALKUP|MUREUP|JUCHUM|TAEGEUK|JUNBI|CHEONKWON|HANSU|MEJUMEOK)\b/i;
  for (const m of MOTS) for (const champ of ['mot', 'comment', 'ou'])
    assert.doesNotMatch(m[champ], ancien, `${m.id} : ${champ} = ${m[champ]}`);
  for (const n of NIVEAUX) assert.doesNotMatch(n.poomsae, ancien, n.id);
});
