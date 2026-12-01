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

test('bug : à la mise à jour, le service worker n\'efface que les anciennes versions de Seogi Quest, pas la mémoire des autres applis du même site', async () => {
  const vm = await import('node:vm');
  const caches = ['seogi-quest-v0.4.1', 'seogi-quest-v0.5.0', 'listo-v0.16.2', 'fluxe-suivi-v3.15', 'escadre-1'];
  const effaces = [];
  const ecouteurs = {};
  const contexte = {
    self: { addEventListener: (nom, f) => { ecouteurs[nom] = f; }, clients: { claim: async () => {} }, skipWaiting: async () => {} },
    caches: { keys: async () => [...caches], delete: async k => { effaces.push(k); return true; } },
  };
  vm.runInNewContext(readFileSync('sw.js', 'utf8'), contexte);
  const version = readFileSync('sw.js', 'utf8').match(/'(seogi-quest-v[\d.]+)'/)[1];
  let attente;
  ecouteurs.activate({ waitUntil: p => { attente = p; } });
  await attente;
  assert.deepEqual(effaces.sort(), caches.filter(k => k.startsWith('seogi-quest-') && k !== version).sort());
  assert.ok(!effaces.some(k => k.startsWith('listo') || k.startsWith('fluxe') || k.startsWith('escadre')), `effacés : ${effaces}`);
});

test('bug : à l\'installation, le service worker télécharge chaque fichier à neuf (jamais depuis la mémoire courte du navigateur)', async () => {
  const vm = await import('node:vm');
  const demandes = [];
  const ecouteurs = {};
  const contexte = {
    URL, // dans le téléphone, une adresse « ./ » se lit à partir de celle du service worker
    Request: class extends Request { constructor(u, o) { super(new URL(u, 'https://ryoths.github.io/Seogi-Quest/sw.js'), o); } },
    self: { addEventListener: (nom, f) => { ecouteurs[nom] = f; }, clients: { claim: async () => {} }, skipWaiting: async () => {} },
    caches: { open: async () => ({ addAll: async l => { demandes.push(...l); } }) },
    fetch: async r => { demandes.push(r); return { json: async () => ['images/mots/naranhi-1.jpg'] }; },
  };
  vm.runInNewContext(readFileSync('sw.js', 'utf8'), contexte);
  let attente;
  ecouteurs.install({ waitUntil: p => { attente = p; } });
  await attente;
  assert.ok(demandes.length > 40, `${demandes.length} demandes`);
  for (const d of demandes) assert.equal(typeof d === 'string' ? 'texte (mémoire courte possible)' : d.cache, 'reload', String(d.url ?? d));
});
