import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerQcm, choisir, suivante, qcmFini, resultat, examenDuNiveau } from '../js/logique/qcm.js';
import { NIVEAUX } from '../js/donnees/niveaux.js';
import { MOTS } from '../js/donnees/mots.js';
import { VOCABULAIRE } from '../js/donnees/vocabulaire.js';

const items = 'ABCDEFGHIJKL'.split('').map(l => ({ id: l, reponse: l }));
let graine = 1; const hasard = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);

test('QCM : 10 questions au plus, 4 choix différents dont la bonne réponse', () => {
  const q = creerQcm(items, { hasard });
  assert.equal(q.questions.length, 10);
  for (const { item, choix } of q.questions) {
    assert.equal(choix.length, 4);
    assert.equal(new Set(choix).size, 4);
    assert.ok(choix.includes(item.reponse));
  }
  assert.equal(new Set(q.questions.map(x => x.item.id)).size, 10, 'pas deux fois la même question');
});

test('QCM : moins d\'éléments que de questions → autant de questions que d\'éléments', () => {
  assert.equal(creerQcm(items.slice(0, 5), { hasard }).questions.length, 5);
});

test('QCM : les mauvais choix peuvent venir d\'une réserve plus grande', () => {
  const q = creerQcm(items.slice(0, 1), { reserve: ['X', 'Y', 'Z', 'A'], hasard });
  assert.deepEqual([...q.questions[0].choix].sort(), ['A', 'X', 'Y', 'Z']);
});

test('QCM : bonne réponse comptée, une seule réponse par question, puis question suivante', () => {
  let q = creerQcm(items.slice(0, 2), { hasard });
  const bonne = q.questions[0].item.reponse;
  const mauvaise = q.questions[0].choix.find(c => c !== bonne);
  q = choisir(q, bonne);
  assert.equal(q.bonnes, 1);
  assert.equal(choisir(q, mauvaise), q, 'on ne peut pas répondre deux fois');
  q = suivante(q);
  assert.equal(q.index, 1);
  assert.equal(q.reponse, null);
  q = suivante(choisir(q, q.questions[1].choix.find(c => c !== q.questions[1].item.reponse)));
  assert.ok(qcmFini(q));
  assert.deepEqual(resultat(q), { bonnes: 1, total: 2, reussi: false });
});

test('QCM : réussi à partir de 8 sur 10', () => {
  assert.equal(resultat({ bonnes: 8, questions: Array(10) }).reussi, true);
  assert.equal(resultat({ bonnes: 7, questions: Array(10) }).reussi, false);
});

test('examen : 10 mots, ceux du niveau d\'abord, complétés par les niveaux d\'avant', () => {
  const k7 = examenDuNiveau(NIVEAUX, MOTS, 'k7');
  assert.equal(k7.length, 10);
  assert.ok(MOTS.filter(m => m.niveau === 'k7').every(m => k7.includes(m)));
  assert.ok(k7.every(m => ['k8', 'k7'].includes(m.niveau)));
  assert.equal(examenDuNiveau(NIVEAUX, MOTS, 'k8').length, MOTS.filter(m => m.niveau === 'k8').length);
});

test('vocabulaire : chiffres de 1 à 10, commandes et corps, chaque mot complet', () => {
  assert.deepEqual(VOCABULAIRE.map(c => c.id), ['chiffres', 'commandes', 'corps']);
  assert.equal(VOCABULAIRE[0].mots.length, 10);
  for (const c of VOCABULAIRE) {
    assert.ok(c.titre && c.mots.length >= 8, c.id);
    for (const m of c.mots) {
      assert.ok(m.fr && m.mot && m.hangul, JSON.stringify(m));
      assert.match(m.mot, /^[A-Z ]+$/);
    }
    assert.equal(new Set(c.mots.map(m => m.mot)).size, c.mots.length, c.id);
  }
});

test('examen : les mauvais choix viennent du niveau et des niveaux d\'avant seulement (pas des dans au 8e keup)', async () => {
  const { reserveExamen } = await import('../js/logique/qcm.js');
  const r = reserveExamen(NIVEAUX, MOTS, 'k8');
  assert.deepEqual(r, MOTS.filter(m => m.niveau === 'k8').map(m => m.mot));
  assert.ok(reserveExamen(NIVEAUX, MOTS, 'k6').includes('AP KOUBI'));
  assert.ok(!reserveExamen(NIVEAUX, MOTS, 'k6').includes('NAERYEO TCHAGUI'));
});

test('vocabulaire : la question garde « … » sur la même ligne (espaces insécables)', () => {
  assert.equal(VOCABULAIRE[1].question('prêt'), 'Quelle commande veut dire « prêt » ?');
});
