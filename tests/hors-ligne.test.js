import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const tousLesJs = dossier => readdirSync(dossier, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? tousLesJs(`${dossier}/${e.name}`) : e.name.endsWith('.js') ? [`${dossier}/${e.name}`] : []);

test('hors ligne : chaque fichier JavaScript de l\'appli est gardé par le service worker', () => {
  const sw = readFileSync('sw.js', 'utf8');
  for (const f of tousLesJs('js').filter(f => f !== 'js/app.js'))
    assert.ok(sw.includes(`'./${f}'`), `${f} manque dans FICHIERS de sw.js`);
});

test('hors ligne : même version dans sw.js et index.html', () => {
  const v = readFileSync('sw.js', 'utf8').match(/seogi-quest-v([\d.]+)/)[1];
  const index = readFileSync('index.html', 'utf8');
  assert.ok(index.includes(`app.js?v=${v}`) && index.includes(`style.css?v=${v}`), v);
});
