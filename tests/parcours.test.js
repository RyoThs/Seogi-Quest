import { test } from 'node:test';
import assert from 'node:assert/strict';
import { etatVide } from '../js/logique/progression.js';
import { examenReussi, estOuvert, etapesDuGrade, prochaineEtape, gradeCourant, noterExamen, noterPoomsae } from '../js/logique/parcours.js';
import { NIVEAUX } from '../js/donnees/niveaux.js';
import { MOTS } from '../js/donnees/mots.js';

const motsK8 = MOTS.filter(m => m.niveau === 'k8').map(m => m.id);
const avecMotsK8 = () => ({ ...etatVide(), niveaux: { k8: motsK8 } });

test('un examen est réussi à 8/10, raté à 7/10, et on garde la meilleure note', () => {
  let e = noterExamen(etatVide(), 'k8', 7, 10);
  assert.equal(examenReussi(e, 'k8'), false);
  e = noterExamen(e, 'k8', 9, 10);
  assert.equal(examenReussi(e, 'k8'), true);
  e = noterExamen(e, 'k8', 6, 10);
  assert.deepEqual(e.examens.k8, { bonnes: 9, total: 10 });
});

test('ceintures verrouillées : seul le 8e keup est ouvert au début', () => {
  const e = etatVide();
  assert.equal(estOuvert(e, 'k8'), true);
  assert.equal(estOuvert(e, 'k7'), false);
  assert.equal(estOuvert(e, 'd1'), false);
});

test('réussir l\'examen du 8e keup ouvre le 7e keup ; celui du 1er keup ouvre le 1er dan', () => {
  assert.equal(estOuvert(noterExamen(etatVide(), 'k8', 8, 10), 'k7'), true);
  assert.equal(estOuvert(noterExamen(etatVide(), 'k1', 10, 10), 'd1'), true);
});

test('joueur d\'avant la v0.5 : un grade où il a déjà trouvé des mots reste ouvert', () => {
  const e = { ...etatVide(), niveaux: { k6: ['x'] } };
  assert.equal(estOuvert(e, 'k6'), true);
  assert.equal(estOuvert(e, 'k5'), false);
});

test('les 3 épreuves du 8e keup : mots, poomsae, examen, avec leur adresse', () => {
  const et = etapesDuGrade(etatVide(), 'k8');
  assert.deepEqual(et.map(x => x.id), ['mots', 'poomsae', 'examen']);
  assert.deepEqual(et.map(x => x.vers), ['#/jeu/k8', '#/poomsae/k8', '#/examen/k8']);
  assert.ok(et.every(x => x.fait === false));
});

test('un grade sans poomsae saisi (6e keup) n\'a que 2 épreuves', () => {
  assert.deepEqual(etapesDuGrade(etatVide(), 'k6').map(x => x.id), ['mots', 'examen']);
});

test('prochaine épreuve : les mots, puis le poomsae (même avec des erreurs), puis l\'examen, puis aucune', () => {
  let e = etatVide();
  assert.equal(prochaineEtape(e, 'k8').id, 'mots');
  e = avecMotsK8();
  assert.equal(prochaineEtape(e, 'k8').id, 'poomsae');
  e = noterPoomsae(e, 'k8', 3);
  assert.equal(prochaineEtape(e, 'k8').id, 'examen');
  e = noterExamen(e, 'k8', 8, 10);
  assert.equal(prochaineEtape(e, 'k8'), null);
});

test('noterPoomsae garde le moins d\'erreurs', () => {
  let e = noterPoomsae(etatVide(), 'k8', 3);
  e = noterPoomsae(e, 'k8', 5);
  assert.equal(e.poomsae.k8, 3);
  assert.equal(noterPoomsae(e, 'k8', 0).poomsae.k8, 0);
});

test('grade en cours = le premier dont l\'examen n\'est pas réussi', () => {
  assert.equal(gradeCourant(etatVide()).id, 'k8');
  assert.equal(gradeCourant(noterExamen(etatVide(), 'k8', 8, 10)).id, 'k7');
  const tout = NIVEAUX.reduce((e, n) => noterExamen(e, n.id, 10, 10), etatVide());
  assert.equal(gradeCourant(tout).id, NIVEAUX.at(-1).id);
});
