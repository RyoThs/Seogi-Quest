import { test } from 'node:test';
import assert from 'node:assert/strict';
import { motsDuNiveau, marquerTrouve, avancement, majSerie, etatVide, totalTrouves, reparerEtat } from '../js/logique/progression.js';

const NIV = [{ id: 'n1' }, { id: 'n2' }, { id: 'n3' }];
const MOTS = [
  ...['a', 'b', 'c', 'd', 'e', 'f'].map(id => ({ id, niveau: 'n1' })),
  { id: 'g', niveau: 'n2' }, { id: 'h', niveau: 'n2' },
  { id: 'i', niveau: 'n3' },
];

test('un niveau = ses nouveaux mots d\'abord, puis des révisions jusqu\'à 8', () => {
  const l = motsDuNiveau(NIV, MOTS, 'n2', () => 0.5);
  assert.equal(l.length, 8);
  assert.deepEqual(l.slice(0, 2).map(m => m.id), ['g', 'h']);
  assert.ok(l.slice(2).every(m => m.niveau === 'n1'));
});

test('le premier niveau n\'a que ses propres mots', () => {
  assert.equal(motsDuNiveau(NIV, MOTS, 'n1', () => 0.5).length, 6);
});

test('marquerTrouve compte une seule fois un mot et ne touche pas l\'ancien état', () => {
  const e0 = etatVide();
  let e = marquerTrouve(e0, 'n1', 'a');
  e = marquerTrouve(e, 'n1', 'a');
  assert.deepEqual(e.niveaux.n1, ['a']);
  assert.deepEqual(e0.niveaux, {});
  assert.equal(totalTrouves(marquerTrouve(e, 'n2', 'a')), 1);
});

test('avancement d\'un niveau en mots trouvés sur mots à trouver', () => {
  let e = marquerTrouve(etatVide(), 'n2', 'g');
  assert.deepEqual(avancement(e, NIV, MOTS, 'n2'), { trouves: 1, total: 8 });
});

test('série de jours : +1 le lendemain, inchangée le même jour, 1 après un trou', () => {
  let s = majSerie({ jours: 0, dernier: null }, '2026-11-27');
  assert.deepEqual(s, { jours: 1, dernier: '2026-11-27' });
  assert.equal(majSerie(s, '2026-11-27').jours, 1);
  s = majSerie(s, '2026-11-28');
  assert.equal(s.jours, 2);
  assert.equal(majSerie(s, '2026-11-30').jours, 1);
});

test('reparerEtat remet un état propre si les données sont abîmées', () => {
  assert.deepEqual(reparerEtat('n\'importe quoi'), etatVide());
  assert.deepEqual(reparerEtat({ niveaux: 5 }).niveaux, {});
  const ok = marquerTrouve(etatVide(), 'n1', 'a');
  assert.deepEqual(reparerEtat(JSON.parse(JSON.stringify(ok))), ok);
});

test('reparerEtat ignore les clés piégées (__proto__, constructor, prototype) d\'une sauvegarde (contrôle de sécurité du 2026-11-29)', () => {
  const piege = JSON.parse('{"niveaux":{"__proto__":["a"],"constructor":["b"],"k8":["ap kubi"]},"revision":{"__proto__":{"boite":3,"prochaine":"2026-12-01"},"prototype":{"boite":1,"prochaine":"2026-12-01"}}}');
  const e = reparerEtat(piege);
  assert.equal(Object.getPrototypeOf(e.niveaux), Object.prototype, 'le modèle des niveaux a été remplacé');
  assert.equal(Object.getPrototypeOf(e.revision), Object.prototype, 'le modèle de la révision a été remplacé');
  assert.deepEqual(Object.keys(e.niveaux), ['k8'], 'clés piégées gardées dans les niveaux');
  assert.deepEqual(Object.keys(e.revision), [], 'clés piégées gardées dans la révision');
  assert.equal(e.revision.boite, undefined);
  assert.deepEqual(e.niveaux.k8, ['ap kubi'], 'la vraie progression doit être gardée');
});

test('v0.5 : un état vide contient examens, poomsae, jours, jour, objectifs, sues et sceaux', () => {
  const e = etatVide();
  assert.deepEqual(e.examens, {}); assert.deepEqual(e.poomsae, {}); assert.deepEqual(e.jours, []);
  assert.deepEqual(e.jour, { date: null, fait: 0 }); assert.equal(e.objectifs, 0); assert.equal(e.sues, 0); assert.deepEqual(e.sceaux, {});
});

test('v0.5 : reparerEtat garde les bonnes données et jette les données abîmées', () => {
  const bon = reparerEtat({ examens: { k8: { bonnes: 9, total: 10 } }, poomsae: { k8: 2 }, jours: ['2026-11-29', 'x', 3], jour: { date: '2026-11-30', fait: 3 }, objectifs: 4, sues: 7, sceaux: { 'premier-mot': '2026-11-29' } });
  assert.deepEqual(bon.examens, { k8: { bonnes: 9, total: 10 } });
  assert.deepEqual(bon.poomsae, { k8: 2 });
  assert.deepEqual(bon.jours, ['2026-11-29']);
  assert.deepEqual(bon.jour, { date: '2026-11-30', fait: 3 });
  assert.equal(bon.objectifs, 4); assert.equal(bon.sues, 7);
  assert.deepEqual(bon.sceaux, { 'premier-mot': '2026-11-29' });
  const abime = reparerEtat({ examens: 'abc', poomsae: { k8: 'x' }, jours: {}, jour: 5, objectifs: -2, sues: 'z', sceaux: [] });
  assert.deepEqual(abime.examens, {}); assert.deepEqual(abime.poomsae, {}); assert.deepEqual(abime.jours, []);
  assert.deepEqual(abime.jour, { date: null, fait: 0 }); assert.equal(abime.objectifs, 0); assert.equal(abime.sues, 0); assert.deepEqual(abime.sceaux, {});
  assert.deepEqual(reparerEtat({ examens: { k8: { bonnes: 12, total: 10 } } }).examens, {});
});

test('attaque v0.5 : une sauvegarde piégée avec __proto__ dans examens, poomsae ou sceaux ne touche pas aux objets', () => {
  const brut = JSON.parse('{"examens":{"__proto__":{"bonnes":9,"total":10}},"poomsae":{"__proto__":1,"constructor":2},"sceaux":{"__proto__":"2026-11-30"}}');
  const e = reparerEtat(brut);
  assert.equal(Object.getPrototypeOf(e.examens), Object.prototype);
  assert.deepEqual(Object.keys(e.examens), []);
  assert.deepEqual(Object.keys(e.poomsae), []);
  assert.equal(Object.getPrototypeOf(e.sceaux), Object.prototype);
  assert.deepEqual(Object.keys(e.sceaux), []);
});
