// Essais de bout en bout : un vrai navigateur, des téléphones simulés.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium, devices } = require('playwright');
const { demarrer } = require('./serveur.cjs');

let serveur, navigateur;
before(async () => { serveur = await demarrer(); navigateur = await chromium.launch(); });
after(async () => { await navigateur.close(); serveur.fermer(); });

const TELEPHONES = { 'iPhone 13': devices['iPhone 13'], 'iPhone SE': devices['iPhone SE'], 'Pixel 7': devices['Pixel 7'] };

async function ouvrir(tel = 'iPhone 13', chemin = '') {
  const ctx = await navigateur.newContext({ ...TELEPHONES[tel] });
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  await page.goto(serveur.url + chemin);
  return { ctx, page, erreurs };
}

// Ouvre l'appli avec une progression déjà enregistrée dans le téléphone
async function ouvrirAvec(tel, etat, chemin = '') {
  const o = await ouvrir(tel, '#/apropos');
  await o.page.evaluate(e => localStorage.setItem('seogi-quest', JSON.stringify(e)), etat);
  await o.page.reload(); // l'appli lit la progression au démarrage
  await o.page.goto(serveur.url + chemin);
  return o;
}
const MOTS_K8 = () => import('../../js/donnees/mots.js').then(m => m.MOTS.filter(x => x.niveau === 'k8'));

// Tape un mot avec les tuiles de lettres
async function taper(page, mot) {
  for (const l of mot.replace(/ /g, '')) {
    await page.locator(`.tuile:not([disabled])[data-lettre="${l}"]`).first().click();
  }
}

test('accueil : entraînement du jour, grade en cours avec 3 épreuves, Continuer et Réviser', async () => {
  const { ctx, page, erreurs } = await ouvrir();
  await page.getByRole('heading', { name: /Seogi Quest/ }).waitFor();
  assert.match(await page.locator('.jour').innerText(), /Entraînement du jour/);
  assert.match(await page.locator('.jour .anneau').innerText(), /0\s*\/\s*5/);
  assert.equal(await page.locator('.semaine i').count(), 7);
  assert.match(await page.locator('.grade').innerText(), /Vers la ceinture jaune[\s\S]*8e keup/);
  assert.deepEqual(await page.locator('.etape .t b').allInnerTexts(), ['Les mots', "L'ordre du poomsae", "L'examen"]);
  await page.getByRole('button', { name: 'Continuer · les mots' }).waitFor();
  await page.getByRole('button', { name: /^Réviser/ }).waitFor();
  for (const lien of ['Parcours', 'Mes sceaux', 'Vocabulaire', 'À propos']) await page.getByRole('button', { name: new RegExp(`^${lien}`) }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Examen', exact: true }).count(), 0, 'plus de menu Examen séparé');
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('accueil iPhone SE : le bouton Continuer est visible sans faire défiler', async () => {
  const { ctx, page } = await ouvrir('iPhone SE');
  const b = await page.getByRole('button', { name: /^Continuer/ }).boundingBox();
  assert.ok(b.y + b.height <= page.viewportSize().height, `bouton à ${b.y + b.height}px`);
  await ctx.close();
});

test('parcours : blanche, 8 ceintures avec leurs couleurs, la mienne en avant, les suivantes verrouillées', async () => {
  const { ctx, page } = await ouvrir('iPhone 13', '#/niveaux'); // l'ancienne adresse mène au parcours
  await page.getByText('Mon parcours').waitFor();
  assert.equal(await page.locator('.pas').count(), 10); // blanche + 8 keups + ligne des dans
  assert.match(await page.locator('.pas').first().innerText(), /Blanche[\s\S]*départ/);
  assert.match(await page.locator('.pas').first().locator('.ceinture').getAttribute('style'), /#ffffff/);
  assert.match(await page.locator('.pas.ici').innerText(), /Jaune · 8e keup[\s\S]*Taegueug Il Jang/);
  assert.match(await page.locator('.pas').nth(2).locator('.ceinture').getAttribute('style'), /#f2c230[\s\S]*#2e8b4a/);
  assert.equal(await page.locator('.pas.ferme').count(), 7);
  await page.locator('.pas').nth(2).click();
  assert.match(await page.locator('#message').innerText(), /Réussis l'examen du 8e keup/);
  await page.locator('.pas', { hasText: 'Ceinture noire' }).click();
  assert.equal(await page.locator('.pas').count(), 9);
  assert.match(await page.locator('.pas').first().innerText(), /1er dan[\s\S]*Koryo/);
  await ctx.close();
});

test('verrou : un grade fermé tapé dans l\'adresse ramène à l\'accueil avec un message', async () => {
  const { ctx, page, erreurs } = await ouvrir('iPhone 13', '#/jeu/k6');
  await page.getByRole('button', { name: /^Continuer/ }).waitFor();
  assert.match(await page.locator('#message').innerText(), /pas encore ouvert/);
  await page.goto(serveur.url + '#/examen/k5');
  await page.getByRole('button', { name: /^Continuer/ }).waitFor();
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('passage de grade : mots et poomsae faits → examen sans faute → ceinture jaune, 2 sceaux, 7e keup ouvert', async () => {
  const mots = await MOTS_K8();
  const { ctx, page, erreurs } = await ouvrirAvec('iPhone 13', { niveaux: { k8: mots.map(m => m.id) }, poomsae: { k8: 1 } });
  await page.getByRole('button', { name: "Continuer · l'examen" }).click();
  for (let i = 0; i < mots.length; i++) {
    const src = await page.locator('.qcm .illus img').getAttribute('src');
    const bon = mots.find(m => src.includes(`/${m.id}-`)).mot;
    await page.locator('.choix', { hasText: new RegExp(`^${bon}$`) }).click();
    await page.getByRole('button', { name: /Question suivante|Voir ma note/ }).click();
  }
  await page.getByRole('heading', { name: 'Ceinture jaune gagnée' }).waitFor();
  assert.match(await page.locator('.gagnes').innerText(), /Ceinture jaune[\s\S]*Examen parfait/);
  await page.getByRole('button', { name: 'Commencer le 7e keup' }).click();
  await page.locator('.images').waitFor();
  assert.match(await page.locator('.haut').innerText(), /7e keup/);
  await page.goto(serveur.url + '#/');
  assert.match(await page.locator('.grade').innerText(), /Vers la ceinture jaune bande verte/);
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('bug : un sceau gagné pendant l\'examen est montré sur l\'écran de la ceinture, sans bandeau qui cache le bouton', async () => {
  const mots = await MOTS_K8();
  const d = new Date(), auj = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const { ctx, page } = await ouvrirAvec('iPhone SE', { niveaux: { k8: mots.map(m => m.id) }, poomsae: { k8: 1 }, objectifs: 4, jour: { date: auj, fait: 4 } }, '#/examen/k8');
  for (let i = 0; i < mots.length; i++) {
    const src = await page.locator('.qcm .illus img').getAttribute('src');
    const bon = mots.find(m => src.includes(`/${m.id}-`)).mot;
    await page.locator('.choix', { hasText: new RegExp(`^${bon}$`) }).click();
    await page.getByRole('button', { name: /Question suivante|Voir ma note/ }).click();
  }
  await page.getByRole('heading', { name: 'Ceinture jaune gagnée' }).waitFor();
  assert.match(await page.locator('.gagnes').innerText(), /5 entraînements/);
  assert.equal(await page.locator('#message').isVisible(), false, 'aucun bandeau par-dessus');
  await ctx.close();
});

test('examen raté : la note s\'affiche et le grade suivant reste fermé', async () => {
  const mots = await MOTS_K8();
  const { ctx, page } = await ouvrirAvec('iPhone 13', { niveaux: { k8: mots.map(m => m.id) } }, '#/examen/k8');
  for (let i = 0; i < mots.length; i++) {
    const src = await page.locator('.qcm .illus img').getAttribute('src');
    const bon = mots.find(m => src.includes(`/${m.id}-`)).mot;
    await page.locator('.choix').filter({ hasNotText: new RegExp(`^${bon}$`) }).first().click();
    await page.getByRole('button', { name: /Question suivante|Voir ma note/ }).click();
  }
  assert.match(await page.locator('.note').innerText(), /0 \/ 7[\s\S]*À retravailler/);
  await page.goto(serveur.url + '#/parcours');
  assert.equal(await page.locator('.pas.ferme').count(), 7);
  await ctx.close();
});

test('entraînement du jour : un mot trouvé compte 1/5, le jour est marqué, le sceau 하나 est gagné', async () => {
  const { ctx, page } = await ouvrir('iPhone 13', '#/jeu/k8');
  await taper(page, await page.locator('[data-solution]').getAttribute('data-solution'));
  await page.getByText('Trouvé').waitFor();
  assert.match(await page.locator('#message').innerText(), /Nouveau sceau : Premier mot/);
  await page.goto(serveur.url + '#/');
  assert.match(await page.locator('.jour').innerText(), /1\s*\/\s*5/);
  assert.equal(await page.locator('.semaine i.fait').count(), 1);
  assert.match(await page.getByRole('button', { name: /^Mes sceaux/ }).innerText(), /1/);
  await ctx.close();
});

test('mes sceaux : 15 sceaux, les gagnés en rouge, le prochain sceau avec sa barre', async () => {
  const { ctx, page, erreurs } = await ouvrirAvec('iPhone SE', { niveaux: { k8: ['naranhi'] }, serie: { jours: 2, dernier: '2026-11-30' }, sceaux: { 'premier-mot': '2026-11-30' } }, '#/sceaux');
  assert.equal(await page.locator('.sc').count(), 15);
  assert.equal(await page.locator('.sc.gagne').count(), 1);
  assert.match(await page.locator('.sc.gagne').innerText(), /하나[\s\S]*Premier mot/);
  assert.match(await page.locator('.prochain').innerText(), /Prochain sceau : 3 jours[\s\S]*2 sur 3/);
  assert.match(await page.locator('.haut').innerText(), /1 \/ 15/);
  const { large, ecran } = await page.evaluate(() => ({ large: document.documentElement.scrollWidth, ecran: innerWidth }));
  assert.ok(large <= ecran);
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('bug indice : la lettre donnée reste à sa place après une erreur', async () => {
  const { ctx, page, erreurs } = await ouvrir('iPhone 13', '#/jeu/k8');
  const mot = (await page.locator('[data-solution]').getAttribute('data-solution')).replace(/ /g, '');
  await page.locator(`.tuile[data-lettre="${mot[0]}"]`).first().click();   // 1re lettre juste
  await page.getByRole('button', { name: /Indice/ }).click();              // 2e lettre donnée
  while (await page.locator('.case.pleine').count() < mot.length)          // on remplit n'importe comment
    await page.locator('.tuile:not([disabled])').last().click();
  await page.waitForTimeout(1200);
  const lettres = await page.locator('.case.pleine').allInnerTexts();
  if (!(await page.getByText('Trouvé').count())) {
    assert.deepEqual(lettres, [mot[0], mot[1]]);
    assert.equal(await page.locator('.case').nth(1).getAttribute('class'), 'case pleine indice');
  }
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('partie : 4 images, trouver le mot, voir l\'explication, progression gardée', async () => {
  const { ctx, page, erreurs } = await ouvrir('iPhone 13', '#/jeu/k8');
  assert.equal(await page.locator('.images .illus').count(), 4);
  const mot = await page.locator('[data-solution]').getAttribute('data-solution');
  await taper(page, mot);
  await page.getByText('Trouvé').waitFor();
  assert.equal((await page.locator('.mot-trouve').innerText()).trim(), mot);
  await page.getByRole('button', { name: /Mot suivant/ }).waitFor();
  await page.goto(serveur.url + '#/');
  await page.reload();
  assert.match(await page.locator('.etape', { hasText: 'Les mots' }).innerText(), /1 \/ 7 mots/);
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('partie : une mauvaise réponse prévient et vide les cases', async () => {
  const { ctx, page } = await ouvrir('iPhone 13', '#/jeu/k8');
  const mot = (await page.locator('[data-solution]').getAttribute('data-solution')).replace(/ /g, '');
  const tuiles = page.locator('.tuile');
  const lettres = await tuiles.evaluateAll(t => t.map(x => x.dataset.lettre));
  const faux = [...mot].reverse().join('') === mot ? null : [...mot].reverse().join('');
  await taper(page, faux ?? mot.slice(1) + lettres.find(l => l !== mot[0]));
  await page.getByText('Pas tout à fait').waitFor();
  await page.waitForFunction(() => document.querySelectorAll('.case.pleine').length === 0);
  await ctx.close();
});

test('partie : l\'indice pose la bonne première lettre', async () => {
  const { ctx, page } = await ouvrir('iPhone 13', '#/jeu/k8');
  const mot = await page.locator('[data-solution]').getAttribute('data-solution');
  await page.getByRole('button', { name: /Indice/ }).click();
  assert.equal((await page.locator('.case').first().innerText()).trim(), mot[0]);
  await ctx.close();
});

test('partie 8e keup : les 4 images sont les photos du mannequin', async () => {
  const { ctx, page } = await ouvrir('iPhone 13', '#/jeu/k8');
  const imgs = page.locator('.images img');
  assert.equal(await imgs.count(), 4);
  await page.waitForFunction(() => [...document.querySelectorAll('.images img')].every(i => i.complete && i.naturalWidth > 0));
  await ctx.close();
});

test('à propos : le crédit du mannequin est affiché', async () => {
  const { ctx, page } = await ouvrir('iPhone 13', '#/');
  await page.getByRole('button', { name: 'À propos' }).click();
  const texte = await page.locator('main').innerText();
  for (const mot of ['MakeHuman', 'Z-Anatomy', 'BodyParts3D', 'CC BY-SA 4.0']) assert.ok(texte.includes(mot), mot);
  await ctx.close();
});

test('révision : sans mot trouvé, un message explique quoi faire', async () => {
  const { ctx, page } = await ouvrir('iPhone 13', '#/revision');
  await page.getByText(/Trouve d'abord des mots/).waitFor();
  await ctx.close();
});

test('révision : carte image puis réponse, Je savais / À revoir', async () => {
  const { ctx, page } = await ouvrir('iPhone 13', '#/jeu/k8');
  await taper(page, await page.locator('[data-solution]').getAttribute('data-solution'));
  await page.getByText('Trouvé').waitFor();
  await page.goto(serveur.url + '#/revision');
  await page.getByRole('button', { name: /^Cartes/ }).click(); // « Réviser » propose maintenant Cartes ou Relier
  await page.locator('.carte .illus img, .carte .illus svg').first().waitFor();
  await page.getByRole('button', { name: 'Voir la réponse' }).click();
  await page.locator('.mot-trouve').waitFor();
  await page.getByRole('button', { name: 'Je savais' }).click();
  await page.getByText(/Révision terminée/).waitFor();
  await ctx.close();
});

test('réviser : un menu propose Cartes et Relier', async () => {
  const mots = await MOTS_K8();
  const { ctx, page, erreurs } = await ouvrirAvec('iPhone 13', { niveaux: { k8: mots.map(m => m.id) } }, '#/');
  await page.getByRole('button', { name: /^Réviser/ }).click();
  await page.getByRole('button', { name: /^Cartes/ }).waitFor();
  await page.getByRole('button', { name: /^Relier/ }).click();
  assert.equal(await page.locator('.r-mot').count(), 5);
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('relier : partie complète sur iPhone SE, une erreur montrée puis effacée, note et rappel, rejouer', async () => {
  const mots = await MOTS_K8();
  const d = new Date(), auj = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const { ctx, page, erreurs } = await ouvrirAvec('iPhone SE', { niveaux: { k8: mots.map(m => m.id) } }, '#/relier');
  assert.equal(await page.locator('.r-mot').count(), 5);
  assert.equal(await page.locator('.r-image').count(), 5);
  for (const alt of await page.locator('.r-image img').evaluateAll(l => l.map(i => i.alt))) assert.match(alt, /^Image \d sur 5$/, 'le texte de l\'image ne donne pas la réponse');
  const { large, ecran } = await page.evaluate(() => ({ large: document.documentElement.scrollWidth, ecran: innerWidth }));
  assert.ok(large <= ecran, 'rien ne dépasse sur le côté');
  const bas = await page.locator('.r-image').last().boundingBox();
  assert.ok(bas.y + bas.height <= page.viewportSize().height, `dernière image hors écran : ${bas.y + bas.height}`);
  const idImage = async i => (await page.locator('.r-image img').nth(i).getAttribute('src')).match(/mots\/(.+)-\d\.jpg/)[1];
  // une erreur exprès
  const premier = await page.locator('.r-mot').first().getAttribute('data-id');
  for (let i = 0; i < 5; i++) if ((await idImage(i)) !== premier) { await page.locator('.r-mot').first().click(); await page.locator('.r-image').nth(i).click(); break; }
  await page.getByText('Pas celle-là, réessaie.').waitFor();
  assert.equal(await page.locator('line.faux').count(), 1);
  await page.locator('line.faux').waitFor({ state: 'detached' });
  // toutes les bonnes paires
  for (let k = 0; k < 5; k++) {
    const id = await page.locator('.r-mot').nth(k).getAttribute('data-id');
    await page.locator('.r-mot').nth(k).click();
    for (let i = 0; i < 5; i++) if ((await idImage(i)) === id) { await page.locator('.r-image').nth(i).click(); break; }
    if (k < 4) assert.equal(await page.locator('line.juste').count(), k + 1);
  }
  assert.match(await page.locator('.note').innerText(), /5 \/ 5[\s\S]*1 erreur/);
  assert.equal(await page.locator('.recap .l').count(), 5);
  await page.getByRole('button', { name: 'Rejouer avec 5 autres mots' }).click();
  assert.equal(await page.locator('.r-mot').count(), 5);
  assert.equal(await page.locator('line.juste').count(), 0);
  await page.goto(serveur.url + '#/');
  assert.match(await page.locator('.jour .anneau').innerText(), /5\s*\/\s*5/, 'les 5 bonnes paires comptent pour le jour');
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('relier : avec 0 ou 2 mots trouvés, le jeu se joue quand même (complété par les mots du grade)', async () => {
  const { ctx, page, erreurs } = await ouvrirAvec('iPhone 13', { niveaux: { k8: ['naranhi', 'apseogi'] } }, '#/relier');
  assert.equal(await page.locator('.r-mot').count(), 5);
  const ids = await page.locator('.r-mot').evaluateAll(l => l.map(b => b.dataset.id));
  assert.ok(ids.includes('naranhi') && ids.includes('apseogi'), 'les mots trouvés sont dans la partie');
  await ctx.close();
  const vide = await ouvrir('iPhone 13', '#/revision');
  await vide.page.getByRole('button', { name: /^Relier/ }).click();
  assert.equal(await vide.page.locator('.r-mot').count(), 5, 'sans aucun mot trouvé : 5 mots du 8e keup');
  assert.equal(await vide.page.locator('.r-image img').count(), 5);
  assert.deepEqual([...erreurs, ...vide.erreurs], []);
  await vide.ctx.close();
});

test('panne volontaire : données abîmées → l\'appli démarre quand même', async () => {
  const { ctx, page, erreurs } = await ouvrir();
  await page.evaluate(() => localStorage.setItem('seogi-quest', '{abîmé'));
  await page.reload();
  await page.getByRole('button', { name: /^Continuer/ }).waitFor();
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('panne volontaire : une zone qui plante ne casse que cette zone', async () => {
  const { ctx, page } = await ouvrir('iPhone 13', '?panne=stats#/');
  await page.getByText(/L'entraînement du jour n'a pas pu s'afficher/).waitFor();
  await page.getByRole('button', { name: /^Continuer/ }).waitFor(); // le reste marche
  await ctx.close();
});

for (const tel of Object.keys(TELEPHONES)) {
  test(`${tel} : rien ne dépasse de l'écran, clavier de lettres visible`, async () => {
    const { ctx, page } = await ouvrir(tel, '#/jeu/k8');
    const { large, ecran } = await page.evaluate(() => ({ large: document.documentElement.scrollWidth, ecran: innerWidth }));
    assert.ok(large <= ecran, `déborde : ${large} > ${ecran}`);
    const bas = await page.locator('.outils').boundingBox();
    const vp = page.viewportSize();
    assert.ok(bas.y + bas.height <= vp.height, `outils hors écran sur ${tel}`);
    await page.screenshot({ path: `tests/e2e/captures/${tel.replace(/ /g, '-')}-partie.png` });
    await page.goto(serveur.url + '#/');
    await page.screenshot({ path: `tests/e2e/captures/${tel.replace(/ /g, '-')}-accueil.png` });
    await ctx.close();
  });
}

test('iPhone SE : les mots les plus longs (JEBIPOUM MOK TCHIGUI) tiennent dans l\'écran', async () => {
  const { ctx, page } = await ouvrirAvec('iPhone SE', { examens: { d2: { bonnes: 10, total: 10 } } }, '#/jeu/d3'); // 3e dan ouvert
  while ((await page.locator('[data-solution]').getAttribute('data-solution')) !== 'JEBIPOUM MOK TCHIGUI')
    await page.getByRole('button', { name: /Passer/ }).click();
  const bas = await page.locator('.outils').boundingBox();
  assert.ok(bas.y + bas.height <= page.viewportSize().height, `outils hors écran : ${bas.y + bas.height}`);
  await ctx.close();
});

test('sécurité : CSP stricte, un code injecté ne s\'exécute pas, aucune violation en jouant', async () => {
  const { ctx, page, erreurs } = await ouvrir('iPhone 13', '#/jeu/k8');
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
  assert.match(csp, /script-src 'self'/);
  assert.match(csp, /object-src 'none'/);
  await page.evaluate(() => {
    window.__violations = 0;
    document.addEventListener('securitypolicyviolation', () => window.__violations++);
  });
  // Attaque : du HTML piégé glissé dans la page
  await page.evaluate(() => { window.__pirate = false; document.body.insertAdjacentHTML('beforeend', '<img src="x" onerror="window.__pirate = true">'); });
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.__pirate), false, 'le code injecté a été exécuté');
  // Jeu normal : aucune autre violation (styles, images)
  await page.evaluate(() => { window.__violations = 0; });
  await page.getByRole('button', { name: /Indice/ }).click();
  await page.goto(serveur.url + '#/parcours');
  await page.locator('.pas').first().waitFor();
  assert.equal(await page.evaluate(() => window.__violations ?? 0), 0);
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('attaque : des adresses piégées (#/grade/…, #/parcours/…) n\'exécutent rien et ramènent à un écran normal', async () => {
  const { ctx, page, erreurs } = await ouvrir('iPhone 13');
  let alerte = false; page.on('dialog', d => { alerte = true; d.dismiss(); });
  for (const piege of ['#/grade/__proto__', '#/grade/constructor', '#/grade/%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E', '#/parcours/%3Cscript%3Ealert(1)%3C%2Fscript%3E', '#/examen/toString', '#/poomsae/__proto__']) {
    await page.goto(serveur.url + piege);
    await page.locator('h1, .haut').first().waitFor();
    assert.equal(await page.locator('img[src="x"], script:not([src])').count(), 0, piege);
  }
  assert.equal(alerte, false);
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('examen : depuis le grade, répondre aux questions, voir sa note', async () => {
  const { ctx, page, erreurs } = await ouvrir('iPhone 13', '#/grade/k8');
  await page.locator('.etape', { hasText: "L'examen" }).click();
  for (let i = 0; i < 7; i++) {
    await page.locator('.qcm .illus').waitFor();
    assert.equal(await page.locator('.choix').count(), 4);
    await page.locator('.choix').first().click();
    assert.equal(await page.locator('.choix.juste').count(), 1, 'la bonne réponse est montrée');
    await page.getByRole('button', { name: /Question suivante|Voir ma note/ }).click();
  }
  assert.match(await page.locator('.note').innerText(), /\d+ \/ 7/);
  await page.getByRole('button', { name: 'Recommencer' }).waitFor();
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('vocabulaire : compter en coréen, 10 bonnes réponses = réussi', async () => {
  const { ctx, page, erreurs } = await ouvrir('iPhone SE');
  const CHIFFRES = { 1: 'HANA', 2: 'DOUL', 3: 'SET', 4: 'NET', 5: 'TASSOT', 6: 'YOSSOT', 7: 'ILGOP', 8: 'YODOL', 9: 'AHOP', 10: 'YOL' };
  await page.getByRole('button', { name: 'Vocabulaire' }).click();
  await page.getByRole('button', { name: /Compter/ }).click();
  for (let i = 0; i < 10; i++) {
    const n = (await page.locator('.qcm .question').innerText()).match(/«\s(\d+)\s»/)[1];
    await page.locator('.choix', { hasText: new RegExp(`^${CHIFFRES[n]}$`) }).click();
    assert.equal(await page.locator('.choix.faux').count(), 0);
    const bas = await page.getByRole('button', { name: /Question suivante|Voir ma note/ }).boundingBox();
    assert.ok(bas.y + bas.height <= page.viewportSize().height, 'bouton visible sur iPhone SE');
    await page.getByRole('button', { name: /Question suivante|Voir ma note/ }).click();
  }
  assert.match(await page.locator('.note').innerText(), /10 \/ 10[\s\S]*Réussi/);
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('poomsae dans l\'ordre : Taegueug Il Jang en entier, une erreur comptée', async () => {
  const { POOMSAE } = await import('../../js/donnees/poomsae.js');
  const { ctx, page, erreurs } = await ouvrir('iPhone SE');
  await page.locator('.etape', { hasText: "L'ordre du poomsae" }).click();
  const suite = POOMSAE[0].mouvements;
  // une erreur exprès au 1er mouvement
  for (const b of await page.locator('.choix-ordre').all()) if ((await b.innerText()) !== suite[0]) { await b.click(); break; }
  assert.equal(await page.locator('.choix-ordre.faux').count(), 1);
  for (const m of suite) await page.getByRole('button', { name: m, exact: true }).click();
  assert.match(await page.locator('.note').innerText(), /18 mouvements[\s\S]*1 erreur/);
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('progression : l\'épreuve des mots dit combien de mots sont trouvés', async () => {
  const { ctx, page } = await ouvrir('iPhone 13');
  assert.match(await page.locator('.etape', { hasText: 'Les mots' }).innerText(), /0 \/ 7 mots/);
  await ctx.close();
});

async function voixSimulee(page, langue) {
  await page.addInitScript(l => {
    window.__dit = [];
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [{ lang: l, name: 'essai' }], cancel() {}, speak: u => window.__dit.push([u.text, u.lang]) } });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  }, langue);
}

test('prononciation : « Écouter » dit le mot en coréen', async () => {
  const { ctx, page, erreurs } = await ouvrir('iPhone 13', '#/apropos');
  await voixSimulee(page, 'ko-KR');
  await page.goto(serveur.url + '#/jeu/k8'); await page.reload();
  const mot = await page.locator('[data-solution]').getAttribute('data-solution');
  await taper(page, mot);
  await page.getByRole('button', { name: /Écouter/ }).click();
  const hangul = await page.locator('.traduction [lang="ko"]').innerText();
  assert.deepEqual(await page.evaluate(() => window.__dit), [[hangul, 'ko-KR']]);
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('prononciation : sans voix coréenne, le joueur est prévenu', async () => {
  const { ctx, page } = await ouvrir('iPhone 13', '#/apropos');
  await voixSimulee(page, 'en-US');
  await page.goto(serveur.url + '#/jeu/k8'); await page.reload();
  await taper(page, await page.locator('[data-solution]').getAttribute('data-solution'));
  await page.getByRole('button', { name: /Écouter/ }).click();
  assert.match(await page.locator('#message').innerText(), /voix coréenne/);
  await ctx.close();
});

test('bug : installer Seogi Quest n\'efface pas la mémoire hors ligne des autres applis du même site (LISTO…)', async () => {
  const ctx = await navigateur.newContext({ ...TELEPHONES['iPhone 13'] });
  const page = await ctx.newPage();
  await page.goto(serveur.url.replace('/Seogi-Quest/', '/autre-appli')); // même site, autre appli
  await page.evaluate(async () => { const c = await caches.open('listo-v0.16.2'); await c.put('/listo/', new Response('liste')); });
  await page.goto(serveur.url);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null); // activation terminée
  await page.waitForTimeout(500);
  const cles = await page.evaluate(() => caches.keys());
  assert.ok(cles.includes('listo-v0.16.2'), `mémoire de LISTO effacée : ${cles}`);
  assert.ok(cles.some(k => k.startsWith('seogi-quest-')));
  await ctx.close();
});

test('bug : une nouvelle version s\'installe en entier, même si le navigateur garde les fichiers 10 minutes (comme GitHub Pages)', async () => {
  const fs = require('node:fs');
  const pages = await demarrer({ cacheHttp: true });
  const ctx = await navigateur.newContext({ ...TELEPHONES['iPhone 13'] });
  try {
  const page = await ctx.newPage();
  await page.goto(pages.url);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  // nouvelle version mise en ligne : index.html et un module sans numéro de version changent
  pages.remplacer('sw.js', fs.readFileSync('sw.js', 'utf8').replace(/seogi-quest-v[\d.]+/, 'seogi-quest-v9.9.9'));
  pages.remplacer('index.html', fs.readFileSync('index.html', 'utf8').replace('<head>', '<head><meta name="essai" content="nouvelle">'));
  pages.remplacer('js/ui/icones.js', fs.readFileSync('js/ui/icones.js', 'utf8') + '\nexport const ESSAI_VERSION = "nouvelle";\n');
  await page.reload();
  const cles = () => page.evaluate(() => caches.keys()).catch(() => []); // la page peut se recharger toute seule pendant l'attente
  for (let t = 0; (await cles()).join() !== 'seogi-quest-v9.9.9'; t++) { // nouvelle version installée et activée
    assert.ok(t < 60, 'la nouvelle version ne s\'est pas installée en 30 s');
    await page.waitForTimeout(500);
  }
  await page.reload();
  assert.equal(await page.locator('meta[name="essai"]').count(), 1, 'la nouvelle page doit être en mémoire, pas l\'ancienne');
  const icones = await page.evaluate(() => caches.open('seogi-quest-v9.9.9').then(c => c.match('./js/ui/icones.js')).then(r => r.text()));
  assert.match(icones, /ESSAI_VERSION/, 'le module doit être le nouveau');
  } finally { await ctx.close(); pages.fermer(); }
});

test('mise à jour : la nouvelle version s\'affiche dès la 1re ouverture (l\'appli se recharge toute seule)', async () => {
  const fs = require('node:fs');
  const pages = await demarrer({ cacheHttp: true });
  const ctx = await navigateur.newContext({ ...TELEPHONES['iPhone 13'] });
  try {
    const page = await ctx.newPage();
    await page.goto(pages.url);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    pages.remplacer('sw.js', fs.readFileSync('sw.js', 'utf8').replace(/seogi-quest-v[\d.]+/, 'seogi-quest-v9.9.9'));
    pages.remplacer('index.html', fs.readFileSync('index.html', 'utf8').replace('<head>', '<head><meta name="essai" content="nouvelle">'));
    await page.reload(); // le joueur ouvre l'appli une seule fois
    await page.locator('meta[name="essai"]').waitFor({ state: 'attached', timeout: 30000 });
    await page.getByRole('heading', { name: /Seogi Quest/ }).waitFor();
  } finally { await ctx.close(); pages.fermer(); }
});

test('à propos : le numéro de version est affiché (le même que celui du service worker)', async () => {
  const fs = require('node:fs');
  const v = fs.readFileSync('sw.js', 'utf8').match(/seogi-quest-v([\d.]+)/)[1];
  const { ctx, page } = await ouvrir('iPhone 13', '#/apropos');
  await page.getByText(`Version ${v}`).waitFor();
  await ctx.close();
});

test('zoom bloqué : pincement et deux doigts annulés, un doigt fait toujours défiler', async () => {
  const { ctx, page, erreurs } = await ouvrir('iPhone 13', '#/parcours');
  const r = await page.evaluate(() => {
    const pince = new Event('gesturestart', { cancelable: true });
    document.dispatchEvent(pince);
    const toucher = n => { const e = new Event('touchmove', { cancelable: true }); Object.defineProperty(e, 'touches', { value: Array(n).fill({}) }); document.dispatchEvent(e); return e.defaultPrevented; };
    return { pince: pince.defaultPrevented, deux: toucher(2), un: toucher(1) };
  });
  assert.deepEqual(r, { pince: true, deux: true, un: false });
  assert.match(await page.locator('meta[name="viewport"]').getAttribute('content'), /user-scalable=no/);
  await page.mouse.wheel(0, 400);
  await page.waitForFunction(() => scrollY > 0);
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('hors ligne : après une 1re visite, l\'appli s\'ouvre sans internet', async () => {
  const { ctx, page } = await ouvrir();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await ctx.setOffline(true);
  await page.reload();
  await page.getByRole('heading', { name: /Seogi Quest/ }).waitFor();
  await page.evaluate(() => localStorage.setItem('seogi-quest', JSON.stringify({ examens: { k8: { bonnes: 7, total: 7 } } }))); // 7e keup ouvert
  await page.reload();
  await page.goto(serveur.url + '#/jeu/k7');
  await page.waitForFunction(() => { const i = [...document.querySelectorAll('.images img')]; return i.length === 4 && i.every(x => x.complete && x.naturalWidth > 0); });
  await ctx.close();
});
