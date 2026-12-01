import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bloquerZoom } from '../js/zoom.js';

// Faux document : garde les écouteurs pour déclencher les gestes à la main.
function fauxDocument() {
  const ecouteurs = {};
  return { ecouteurs, addEventListener: (nom, f, options) => { ecouteurs[nom] = { f, options }; } };
}
const geste = (extra = {}) => { const e = { annule: false, preventDefault() { this.annule = true; }, ...extra }; return e; };

test('zoom : la page interdit le zoom (maximum-scale=1, user-scalable=no)', () => {
  const vue = readFileSync('index.html', 'utf8').match(/name="viewport" content="([^"]+)"/)[1];
  assert.match(vue, /maximum-scale=1/);
  assert.match(vue, /user-scalable=no/);
});

test('zoom : le pincement à deux doigts de l\'iPhone (gesturestart/gesturechange) est bloqué', () => {
  const d = fauxDocument();
  bloquerZoom(d);
  for (const nom of ['gesturestart', 'gesturechange']) {
    const e = geste();
    d.ecouteurs[nom].f(e);
    assert.equal(e.annule, true, nom);
  }
});

test('zoom : deux doigts qui bougent sont bloqués, un seul doigt fait défiler normalement', () => {
  const d = fauxDocument();
  bloquerZoom(d);
  assert.equal(d.ecouteurs.touchmove.options?.passive, false, 'sinon le navigateur ignore preventDefault');
  const deux = geste({ touches: [{}, {}] }), un = geste({ touches: [{}] });
  d.ecouteurs.touchmove.f(deux); d.ecouteurs.touchmove.f(un);
  assert.equal(deux.annule, true);
  assert.equal(un.annule, false, 'le défilement à un doigt doit rester possible');
});

test('zoom : le double-tap est bloqué sur toute la page et sur les boutons', () => {
  const css = readFileSync('css/style.css', 'utf8');
  assert.match(css, /html[^{]*\{[^}]*touch-action:\s*manipulation/);
  assert.match(css, /button[^{]*\{[^}]*touch-action:\s*manipulation/);
});
