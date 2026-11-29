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
