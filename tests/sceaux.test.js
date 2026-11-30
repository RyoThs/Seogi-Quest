import { test } from 'node:test';
import assert from 'node:assert/strict';
import { etatVide } from '../js/logique/progression.js';
import { noterExamen, noterPoomsae } from '../js/logique/parcours.js';
import { SCEAUX, nouveauxSceaux, donnerSceaux, prochainSceau } from '../js/logique/sceaux.js';

test('15 sceaux : 7 exploits et 8 ceintures, chacun avec son coréen, sans doublon', () => {
  assert.equal(SCEAUX.length, 15);
  assert.equal(SCEAUX.filter(s => s.ceinture).length, 8);
  assert.equal(new Set(SCEAUX.map(s => s.id)).size, 15);
  assert.ok(SCEAUX.every(s => s.coreen && s.titre && s.detail));
  assert.deepEqual(SCEAUX.filter(s => !s.ceinture).map(s => s.coreen), ['하나', '셋', '일곱', '다섯', '여덟', '열', '품새']);
});

test('aucun sceau au départ ; le premier mot donne le sceau 하나', () => {
  assert.deepEqual(nouveauxSceaux(etatVide()), []);
  assert.deepEqual(nouveauxSceaux({ ...etatVide(), niveaux: { k8: ['a'] } }), ['premier-mot']);
});

test('séries, objectifs et cartes sues donnent leurs sceaux', () => {
  const e = { ...etatVide(), serie: { jours: 7, dernier: '2026-11-30' }, objectifs: 5, sues: 8 };
  assert.deepEqual(nouveauxSceaux(e).sort(), ['cartes-8', 'objectifs-5', 'serie-3', 'serie-7']);
});

test('examen réussi = sceau de la ceinture ; sans erreur = sceau 열 ; poomsae sans faute = sceau 품새', () => {
  assert.deepEqual(nouveauxSceaux(noterExamen(etatVide(), 'k8', 8, 10)), ['ceinture-k8']);
  assert.deepEqual(nouveauxSceaux(noterExamen(etatVide(), 'k8', 10, 10)).sort(), ['ceinture-k8', 'examen-parfait']);
  assert.deepEqual(nouveauxSceaux(noterPoomsae(etatVide(), 'k8', 2)), []);
  assert.deepEqual(nouveauxSceaux(noterPoomsae(etatVide(), 'k8', 0)), ['poomsae-sans-faute']);
});

test('le sceau d\'une ceinture porte sa couleur', () => {
  assert.equal(SCEAUX.find(s => s.id === 'ceinture-k8').titre, 'Ceinture jaune');
  assert.ok(SCEAUX.find(s => s.id === 'ceinture-k8').couleurs[0].startsWith('#'));
});

test('donnerSceaux enregistre la date, rend les nouveaux, et un sceau ne se perd jamais', () => {
  let { etat, nouveaux } = donnerSceaux({ ...etatVide(), serie: { jours: 3, dernier: '2026-11-30' } }, '2026-11-30');
  assert.deepEqual(nouveaux.map(s => s.id), ['serie-3']);
  assert.equal(etat.sceaux['serie-3'], '2026-11-30');
  etat = { ...etat, serie: { jours: 1, dernier: '2026-12-02' } };
  const r = donnerSceaux(etat, '2026-12-02');
  assert.deepEqual(r.nouveaux, []);
  assert.equal(r.etat.sceaux['serie-3'], '2026-11-30');
});

test('prochain sceau : celui qui est le plus avancé', () => {
  const p = prochainSceau({ ...etatVide(), niveaux: { k8: ['a'] }, sceaux: { 'premier-mot': '2026-11-30' }, serie: { jours: 2, dernier: '2026-11-30' } });
  assert.equal(p.sceau.id, 'serie-3');
  assert.deepEqual([p.fait, p.total], [2, 3]);
});

test('prochain sceau quand tout est gagné : aucun', () => {
  const tout = Object.fromEntries(SCEAUX.map(s => [s.id, '2026-11-30']));
  assert.equal(prochainSceau({ ...etatVide(), sceaux: tout }), null);
});
