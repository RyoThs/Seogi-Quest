import { test } from 'node:test';
import assert from 'node:assert/strict';
import { texteObjectif } from '../js/logique/progression.js';
import { choisirVoix } from '../js/logique/voix.js';

test('objectif : « Encore 3 mots pour la ceinture jaune », puis niveau terminé', () => {
  assert.equal(texteObjectif({ trouves: 4, total: 7 }, { id: 'k8', type: 'keup' }), 'Encore 3 mots pour la ceinture jaune');
  assert.equal(texteObjectif({ trouves: 6, total: 7 }, { id: 'k8', type: 'keup' }), 'Encore 1 mot pour la ceinture jaune');
  assert.equal(texteObjectif({ trouves: 7, total: 7 }, { id: 'k8', type: 'keup' }), 'Ceinture jaune gagnée');
  assert.equal(texteObjectif({ trouves: 0, total: 3 }, { id: 'd2', type: 'dan', nom: '2e dan' }), 'Encore 3 mots pour le 2e dan');
  assert.equal(texteObjectif({ trouves: 0, total: 2 }, { id: 'k7', type: 'keup' }), 'Encore 2 mots pour la ceinture jaune bande verte');
});

test('voix : on prend une voix coréenne, sinon aucune', () => {
  const voix = [{ lang: 'fr-FR', name: 'Thomas' }, { lang: 'ko-KR', name: 'Yuna' }];
  assert.equal(choisirVoix(voix).name, 'Yuna');
  assert.equal(choisirVoix([{ lang: 'ko_KR', name: 'Android' }]).name, 'Android');
  assert.equal(choisirVoix([{ lang: 'en-US', name: 'Sam' }]), null);
  assert.equal(choisirVoix(undefined), null);
});
