import { test } from 'node:test';
import assert from 'node:assert/strict';
import { choisirVoix } from '../js/logique/voix.js';

test('voix : on prend une voix coréenne, sinon aucune', () => {
  const voix = [{ lang: 'fr-FR', name: 'Thomas' }, { lang: 'ko-KR', name: 'Yuna' }];
  assert.equal(choisirVoix(voix).name, 'Yuna');
  assert.equal(choisirVoix([{ lang: 'ko_KR', name: 'Android' }]).name, 'Android');
  assert.equal(choisirVoix([{ lang: 'en-US', name: 'Sam' }]), null);
  assert.equal(choisirVoix(undefined), null);
});
