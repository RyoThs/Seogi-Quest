import { test } from 'node:test';
import assert from 'node:assert/strict';
import { etatVide } from '../js/logique/progression.js';
import { OBJECTIF_JOUR, compterExercice, faitAujourdhui, semaine } from '../js/logique/jour.js';

test('l\'objectif du jour est de 5 exercices', () => assert.equal(OBJECTIF_JOUR, 5));

test('chaque exercice compte +1 aujourd\'hui ; le compteur repart à 0 le lendemain', () => {
  let e = compterExercice(etatVide(), '2026-11-30');
  e = compterExercice(e, '2026-11-30');
  assert.equal(faitAujourdhui(e, '2026-11-30'), 2);
  assert.equal(faitAujourdhui(e, '2026-12-01'), 0);
  e = compterExercice(e, '2026-12-01');
  assert.deepEqual(e.jour, { date: '2026-12-01', fait: 1 });
});

test('atteindre 5 exercices compte un objectif réussi, une seule fois par jour', () => {
  let e = etatVide();
  for (let i = 0; i < 7; i++) e = compterExercice(e, '2026-11-30');
  assert.equal(e.objectifs, 1);
});

test('les jours entraînés sont notés une fois chacun, 14 au plus', () => {
  let e = etatVide();
  for (let j = 1; j <= 20; j++) { const d = `2026-11-${String(j).padStart(2, '0')}`; e = compterExercice(compterExercice(e, d), d); }
  assert.equal(e.jours.length, 14);
  assert.equal(e.jours.at(-1), '2026-11-20');
});

test('compterExercice ne modifie pas l\'ancien état', () => {
  const e0 = etatVide();
  compterExercice(e0, '2026-11-30');
  assert.deepEqual(e0.jours, []); assert.equal(e0.jour.fait, 0);
});

test('la semaine va du lundi au dimanche et marque les jours entraînés et aujourd\'hui', () => {
  // lundi 30 novembre 2026 → dimanche 6 décembre
  const s = semaine(['2026-11-29', '2026-11-30', '2026-12-02'], '2026-12-03');
  assert.deepEqual(s.map(j => j.lettre), ['L', 'M', 'M', 'J', 'V', 'S', 'D']);
  assert.deepEqual(s.map(j => j.fait), [true, false, true, false, false, false, false]);
  assert.deepEqual(s.map(j => j.aujourdhui), [false, false, false, true, false, false, false]);
});

test('un dimanche est le dernier jour de sa semaine', () => {
  const s = semaine(['2026-11-23'], '2026-11-29');
  assert.equal(s[0].fait, true);
  assert.equal(s[6].aujourdhui, true);
});
