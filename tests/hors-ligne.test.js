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

// Toutes les applis de ryoths.github.io partagent le même espace de caches (bug trouvé le 2026-11-30).
test('hors ligne : à l\'activation, le service worker ne supprime que les caches de Seogi Quest', async () => {
  const vm = await import('node:vm');
  const caches = new Set(['seogi-quest-v0.0.1', 'workbox-precache-v2-https://ryoths.github.io/Listo/', 'fluxe-suivi-v58', 'escadre-9be64fe0']);
  const ecouteurs = {}, attentes = [];
  const self = { addEventListener: (t, f) => (ecouteurs[t] = f), skipWaiting: async () => {}, clients: { claim: async () => {} } };
  const fauxCaches = { keys: async () => [...caches], delete: async c => caches.delete(c), open: async () => ({ addAll: async () => {} }), match: async () => undefined };
  vm.runInNewContext(readFileSync('sw.js', 'utf8'), { self, caches: fauxCaches, fetch: async () => ({}), URL, location: { origin: 'https://ryoths.github.io' } });
  ecouteurs.activate({ waitUntil: p => attentes.push(p) });
  await Promise.all(attentes);
  assert.ok(!caches.has('seogi-quest-v0.0.1'), 'l\'ancien cache de Seogi Quest doit être supprimé');
  for (const autre of ['workbox-precache-v2-https://ryoths.github.io/Listo/', 'fluxe-suivi-v58', 'escadre-9be64fe0'])
    assert.ok(caches.has(autre), `le cache d'une autre appli a été effacé : ${autre}`);
});
