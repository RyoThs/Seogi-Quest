import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decomposer, controlerPose, depassement, LIMITES } from '../outils/mannequin/anatomie.js';

// Les os du corps sont rangés le long de leur axe X local : tourner autour de X = le membre tourne sur lui-même.
test('un genou plié de 90° est un pli, sans rotation sur lui-même', () => {
  const r = decomposer([0, 0, -90]);
  assert.ok(Math.abs(r.plier - 90) < 0.5, `plier ${r.plier}`);
  assert.ok(Math.abs(r.tourner) < 0.5, `tourner ${r.tourner}`);
});

test('une rotation autour de l\'axe du membre est une rotation sur lui-même', () => {
  const r = decomposer([-74, 0, 0]);
  assert.ok(Math.abs(r.plier) < 0.5);
  assert.ok(Math.abs(r.tourner + 74) < 0.5, `tourner ${r.tourner}`);
});

test('pli et rotation mélangés sont bien séparés', () => {
  const r = decomposer([-41, 30, -54]); // jambe de JUCHUM avant correction
  assert.ok(r.plier > 50 && r.plier < 70, `plier ${r.plier}`);
  assert.ok(Math.abs(r.tourner) > 40, `tourner ${r.tourner}`);
});

test('une pose naturelle ne donne aucune alerte', () => {
  assert.deepEqual(controlerPose({ Shin_L: [0, 0, -60], Thigh_L: [0, 0, 60], ForeArm_R: [0, -29, 0] }), []); // coude droit plié dans son vrai sens (Y négatif)
});

test('une cuisse tournée de 74° sur elle-même est signalée (hanche : 45° au plus)', () => {
  const a = controlerPose({ Thigh_L: [-74, 0, -5] });
  assert.equal(a.length, 1);
  assert.equal(a[0].os, 'Thigh_L');
  assert.equal(a[0].mesure, 'tourner');
  assert.equal(a[0].max, LIMITES.Thigh.tourner);
});

test('un genou plié au-delà de 150° est signalé', () => {
  const a = controlerPose({ Shin_R: [0, 0, -165] });
  assert.deepEqual(a.map(x => x.mesure), ['plier', 'sens']); // trop plié pour l'os ET au-delà du pli du genou
});

test('une cheville pliée à 70° est signalée (50° au plus vers le bas)', () => {
  const a = controlerPose({ Foot_L: [0, 0, 70] });
  assert.equal(a.length, 1);
  assert.equal(a[0].mesure, 'plier');
});

test('les doigts et les os inconnus ne sont pas contrôlés', () => {
  assert.deepEqual(controlerPose({ Fingers_Proximal_R: [0, 0, 85], Thumb_L: [0, -60, -30], Truc: [500, 0, 0] }), []);
});

test('une donnée abîmée ne fait pas planter le contrôle', () => {
  const a = controlerPose({ Shin_L: null, Thigh_L: [1, 'x'], __proto__: { Shin_R: [0, 0, -170] } });
  assert.ok(Array.isArray(a));
  assert.ok(a.every(x => x.mesure === 'donnee'), JSON.stringify(a));
});

test('le dépassement vaut 0 pour une pose naturelle et grandit avec l\'erreur', () => {
  assert.equal(depassement({ Shin_L: [0, 0, -60], Fingers_Proximal_R: [0, 0, 85] }), 0);
  const d = depassement({ Thigh_L: [-74, 0, 0] });           // 29° de trop
  assert.ok(Math.abs(d - 29 * 29) < 2, `d ${d}`);
  assert.ok(depassement({ Thigh_L: [-90, 0, 0] }) > d);
  assert.equal(depassement({ Shin_L: null, Thigh_L: 'x' }), 0); // donnée abîmée : ignorée, pas de plantage
});

test('avec une marge, le dépassement commence avant la limite', () => {
  assert.equal(depassement({ Thigh_L: [-44, 0, 0] }), 0);
  assert.ok(Math.abs(depassement({ Thigh_L: [-44, 0, 0] }, 3) - 4) < 0.2); // limite 45 - marge 3 = 42 → 2° de trop
});

// Genou et coude sont des charnières : ils ne plient que dans un sens, jamais sur le côté.
// Genou : plier = Z négatif ; côté = Y. Coude gauche : plier = Y positif (Y négatif à droite) ; côté = Z.
test('un genou plié sur le côté est signalé', () => {
  const a = controlerPose({ Shin_L: [0, 40, 0] });
  assert.deepEqual(a.map(x => x.mesure), ['cote']);
});

test('un genou plié vers l\'avant (à l\'envers) est signalé', () => {
  assert.deepEqual(controlerPose({ Shin_R: [0, 0, 30] }).map(x => x.mesure), ['sens']);
});

test('un coude plié normalement passe, à gauche comme à droite', () => {
  assert.deepEqual(controlerPose({ ForeArm_L: [0, 90, 0], ForeArm_R: [0, -90, 0] }), []);
});

test('un coude plié sur le côté ou tendu au-delà du droit est signalé', () => {
  assert.deepEqual(controlerPose({ ForeArm_L: [0, 0, 37] }).map(x => x.mesure), ['cote']);
  assert.deepEqual(controlerPose({ ForeArm_R: [0, 80, 0] }).map(x => x.mesure), ['sens']); // 80° au-delà du bras tendu
});

test('les 46 poses du mannequin respectent les amplitudes d\'un vrai corps', async () => {
  const { readFileSync } = await import('node:fs');
  const poses = JSON.parse(readFileSync(new URL('../outils/mannequin/poses-calculees.json', import.meta.url), 'utf8'));
  assert.equal(Object.keys(poses).length, 46);
  const fautes = Object.entries(poses).flatMap(([mot, p]) => controlerPose(p.pose).map(a => `${mot} ${a.os} ${a.mesure} ${a.valeur}° (max ${a.max}°)`));
  assert.deepEqual(fautes, []);
});
