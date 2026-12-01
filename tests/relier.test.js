import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerRelier, choisirMot, choisirImage, apresErreurRelier, relierFini } from '../js/logique/relier.js';

const M = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map(id => ({ id, mot: id.toUpperCase() }));
const fixe = () => 0.3;

test('une partie = 5 mots à gauche, les mêmes à droite dans un autre ordre', () => {
  const r = creerRelier(M, { hasard: fixe });
  assert.equal(r.gauche.length, 5);
  assert.deepEqual([...r.droite].sort(), r.gauche.map(m => m.id).sort());
  assert.notDeepEqual(r.droite, r.gauche.map(m => m.id));
});

test('avec 3 ou 4 mots trouvés, la partie se joue avec eux ; avec moins de 3, pas de partie', () => {
  assert.equal(creerRelier(M.slice(0, 3)).gauche.length, 3);
  assert.equal(creerRelier(M.slice(0, 4)).gauche.length, 4);
  assert.equal(creerRelier(M.slice(0, 2)), null);
});

test('même avec un hasard qui ne mélange rien, la droite n\'est jamais dans le même ordre', () => {
  const r = creerRelier(M.slice(0, 3), { hasard: () => 0.999 });
  assert.notDeepEqual(r.droite, r.gauche.map(m => m.id));
});

test('mot puis bonne image : la paire est faite, la sélection est vidée', () => {
  let r = creerRelier(M, { hasard: fixe });
  const id = r.gauche[0].id;
  r = choisirImage(choisirMot(r, id), id);
  assert.deepEqual(r.faites, [id]);
  assert.equal(r.mot, null); assert.equal(r.image, null); assert.equal(r.erreurs, 0);
});

test('image puis mot marche aussi', () => {
  let r = creerRelier(M, { hasard: fixe });
  const id = r.gauche[2].id;
  r = choisirMot(choisirImage(r, id), id);
  assert.deepEqual(r.faites, [id]);
});

test('mauvaise image : une erreur, la paire ratée est gardée pour le trait rouge, puis effacée', () => {
  let r = creerRelier(M, { hasard: fixe });
  const [a, b] = r.gauche.map(m => m.id);
  r = choisirImage(choisirMot(r, a), b);
  assert.equal(r.erreurs, 1);
  assert.deepEqual(r.rate, { mot: a, image: b });
  assert.deepEqual(r.faites, []);
  r = apresErreurRelier(r);
  assert.equal(r.rate, null); assert.equal(r.mot, null); assert.equal(r.image, null);
});

test('pendant le trait rouge, on ne peut rien toucher ; une paire déjà faite ne se touche plus', () => {
  let r = creerRelier(M, { hasard: fixe });
  const [a, b, c] = r.gauche.map(m => m.id);
  r = choisirImage(choisirMot(r, a), b);
  assert.equal(choisirMot(r, c), r);
  r = apresErreurRelier(r);
  r = choisirImage(choisirMot(r, a), a);
  assert.equal(choisirMot(r, a), r);
  assert.equal(choisirImage(r, a), r);
});

test('changer d\'avis : toucher un autre mot remplace le mot choisi', () => {
  let r = creerRelier(M, { hasard: fixe });
  const [a, b] = r.gauche.map(m => m.id);
  r = choisirMot(choisirMot(r, a), b);
  assert.equal(r.mot, b);
});

test('la partie est finie quand toutes les paires sont faites ; l\'ancien état ne change pas', () => {
  const r0 = creerRelier(M, { hasard: fixe });
  let r = r0;
  for (const { id } of r0.gauche) r = choisirImage(choisirMot(r, id), id);
  assert.equal(relierFini(r), true);
  assert.equal(relierFini(r0), false);
  assert.deepEqual(r0.faites, []);
});

test('rejouer : les mots de la partie d\'avant ne reviennent que s\'il n\'y en a pas assez d\'autres', () => {
  const r1 = creerRelier(M, { hasard: fixe });
  const avant = r1.gauche.map(m => m.id);
  const r2 = creerRelier(M, { hasard: fixe, eviter: avant });
  const autres = M.map(m => m.id).filter(id => !avant.includes(id)); // 2 autres mots sur 7
  assert.ok(autres.every(id => r2.gauche.some(m => m.id === id)), 'les 2 mots pas encore joués sont pris');
  assert.equal(r2.gauche.length, 5);
});

test('mots pour Relier : les mots trouvés d\'abord, complétés par ceux du grade jusqu\'à 5', async () => {
  const { motsPourRelier } = await import('../js/logique/relier.js');
  const trouves = [M[0], M[1]];
  const grade = M.slice(0, 7);
  const l = motsPourRelier(trouves, grade);
  assert.equal(l.length, 5);
  assert.deepEqual(l.slice(0, 2).map(m => m.id), ['a', 'b']);
  assert.equal(new Set(l.map(m => m.id)).size, 5, 'pas de doublon');
});

test('mots pour Relier : aucun mot trouvé → 5 mots du grade ; assez de mots trouvés → seulement eux', async () => {
  const { motsPourRelier } = await import('../js/logique/relier.js');
  assert.equal(motsPourRelier([], M.slice(0, 7)).length, 5);
  assert.deepEqual(motsPourRelier(M, M.slice(0, 3)).map(m => m.id), M.map(m => m.id));
});
