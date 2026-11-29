import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POOMSAE } from '../js/donnees/poomsae.js';
import { creerOrdre, choixOrdre, choisirOrdre, ordreFini } from '../js/logique/poomsae.js';

let graine = 7; const hasard = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);

test('poomsae : Taegueug Il Jang et I Jang, 18 mouvements chacun, rattachés à leur niveau', () => {
  assert.deepEqual(POOMSAE.map(p => [p.niveau, p.nom, p.mouvements.length]), [['k8', 'Taegueug Il Jang', 18], ['k7', 'Taegueug I Jang', 18]]);
  assert.equal(POOMSAE[0].mouvements[0], 'Ap seugui gauche · arae makki');
  assert.match(POOMSAE[0].mouvements[17], /kihap/);
});

test('ordre : 3 choix dont le bon mouvement, tous différents', () => {
  const o = creerOrdre(POOMSAE[0]);
  for (let e = 0; e < 18; e++) {
    const c = choixOrdre({ ...o, etape: e }, hasard);
    assert.equal(c.length, 3);
    assert.equal(new Set(c).size, 3);
    assert.ok(c.includes(POOMSAE[0].mouvements[e]), String(e));
  }
});

test('ordre : bon choix → étape suivante ; mauvais choix → erreur comptée, on reste', () => {
  let o = creerOrdre(POOMSAE[0]);
  o = choisirOrdre(o, 'Ap seugui droite · momtong jireugui');
  assert.deepEqual([o.etape, o.erreurs, o.rate], [0, 1, 'Ap seugui droite · momtong jireugui']);
  o = choisirOrdre(o, 'Ap seugui gauche · arae makki');
  assert.deepEqual([o.etape, o.erreurs, o.rate], [1, 1, null]);
  for (const m of POOMSAE[0].mouvements.slice(1)) o = choisirOrdre(o, m);
  assert.ok(ordreFini(o));
  assert.equal(choisirOrdre(o, 'x'), o);
});
