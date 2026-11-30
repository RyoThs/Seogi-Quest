import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NIVEAUX } from '../js/donnees/niveaux.js';
import { MOTS } from '../js/donnees/mots.js';
import { ficheProfesseur } from '../outils/fiche/fiche-professeur.js';

test('fiche du professeur : chaque niveau, sa ceinture, et chaque mot avec son écriture, son hangeul et son sens', () => {
  const md = ficheProfesseur(NIVEAUX, MOTS);
  for (const n of NIVEAUX) assert.match(md, new RegExp(`## ${n.nom}`), n.id);
  assert.match(md, /8e keup · Blanche → jaune · Taegueug Il Jang/);
  for (const m of MOTS) {
    assert.ok(md.includes(`| ${m.mot} |`), m.id);
    assert.ok(md.includes(m.hangul), m.id);
  }
  assert.match(md, /\| Correction \|/);
});

test('fiche du professeur : l\'ordre des mouvements de chaque poomsae et le vocabulaire, à vérifier aussi', async () => {
  const { POOMSAE } = await import('../js/donnees/poomsae.js');
  const { VOCABULAIRE } = await import('../js/donnees/vocabulaire.js');
  const md = ficheProfesseur(NIVEAUX, MOTS, POOMSAE, VOCABULAIRE);
  for (const p of POOMSAE) {
    assert.match(md, new RegExp(`## Ordre · ${p.nom}`));
    p.mouvements.forEach((m, i) => assert.ok(md.includes(`| ${i + 1} | ${m} |`), `${p.nom} ${i + 1}`));
  }
  for (const c of VOCABULAIRE) for (const m of c.mots) assert.ok(md.includes(`| ${m.mot} | ${m.hangul} | ${m.fr} |`), m.mot);
});

test('fiche du professeur : le coréen des sceaux, une fois chacun, avec son sens', async () => {
  const { SCEAUX } = await import('../js/logique/sceaux.js');
  const fiche = ficheProfesseur(NIVEAUX, MOTS, [], [], SCEAUX);
  assert.match(fiche, /## Sceaux à collectionner/);
  assert.match(fiche, /\| 하나 \| un \| Premier mot \|  \|/);
  assert.match(fiche, /\| 띠 \| ceinture \| Ceinture jaune, Ceinture jaune bande verte/);
  assert.equal(fiche.match(/\| 띠 \|/g).length, 1);
  assert.equal(fiche.match(/^\| (하나|셋|일곱|다섯|여덟|열|품새|띠) \|/gm).length, 8);
});
