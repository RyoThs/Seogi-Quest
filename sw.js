// Service worker : garde l'appli dans le téléphone pour jouer sans internet.
// À chaque nouvelle version : changer VERSION et ajouter les nouveaux fichiers à FICHIERS.
const VERSION = 'seogi-quest-v0.6.5';
const FICHIERS = [
  './', './index.html', './manifest.webmanifest', './css/style.css?v=0.6.5', './js/app.js?v=0.6.5',
  './js/stockage.js', './js/zoom.js', './js/donnees/niveaux.js', './js/donnees/mots.js',
  './js/logique/partie.js', './js/logique/progression.js', './js/logique/revision.js',
  './js/dessin/poses.js', './js/dessin/personnage.js', './js/dessin/vues.js',
  './js/donnees/photos.js', './js/dessin/images.js', './js/ui/apropos.js', './images/mots/liste.json',
  './js/ui/cloison.js', './js/ui/icones.js', './js/ui/fiche.js', './js/ui/accueil.js', './js/ui/jeu.js', './js/ui/revision.js',
  './js/logique/qcm.js', './js/donnees/vocabulaire.js', './js/ui/qcm.js', './js/ui/entrainement.js',
  './js/donnees/poomsae.js', './js/logique/poomsae.js', './js/ui/poomsae.js', './js/logique/voix.js',
  './js/logique/parcours.js', './js/logique/jour.js', './js/logique/sceaux.js',
  './js/ui/ceinture.js', './js/ui/jour.js', './js/ui/grade.js', './js/ui/parcours.js', './js/ui/sceaux.js',
  './js/logique/relier.js', './js/ui/relier.js',
  './icones/icone-180.png', './icones/icone-192.png', './icones/icone-512.png', './icones/icone-512-masque.png',
];
// Les photos du mannequin sont listées dans images/mots/liste.json (vérifié par un test).
// « reload » : chaque fichier est téléchargé à neuf. Sinon le navigateur peut redonner un ancien
// fichier gardé 10 minutes (GitHub Pages) et la nouvelle version serait un mélange d'ancien et de nouveau.
const neuf = url => new Request(url, { cache: 'reload' });
async function installer() {
  const c = await caches.open(VERSION);
  await c.addAll(FICHIERS.map(neuf));
  const liste = await (await fetch(neuf('./images/mots/liste.json'))).json();
  await c.addAll(liste.map(f => neuf('./' + f)));
}
self.addEventListener('install', e => { e.waitUntil(installer().then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  // Le site ryoths.github.io héberge plusieurs applis (LISTO, Fluxe…) : on n'efface que nos anciennes versions.
  const ancienne = k => k.startsWith('seogi-quest-') && k !== VERSION;
  e.waitUntil(caches.keys().then(cles => Promise.all(cles.filter(ancienne).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: false }).then(r => r || fetch(e.request).catch(() => caches.match('./index.html'))));
});
