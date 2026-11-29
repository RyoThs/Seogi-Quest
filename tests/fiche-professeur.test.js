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
