// Calcule les poses de chaque mot (presets + calculateur d'angles) → poses-calculees.json
const { chromium } = require('playwright');
const fs = require('fs');
const D = JSON.parse(fs.readFileSync('mots-poses.json', 'utf8'));
const mus = JSON.parse(fs.readFileSync('muscles.json', 'utf8'));
const cote = Object.fromEntries(mus.muscles.map(m => [m.id, m.side]));
const POING = { Fingers_Proximal_R: [0, 0, 85], Fingers_Distal_R: [0, 0, 100], Thumb_R: [0, 60, 30], Fingers_Proximal_L: [0, 0, 85], Fingers_Distal_L: [0, 0, 100], Thumb_L: [0, -60, -30] };
const MEMBRES = [['UpperArm_L', 'ForeArm_L', 'Hand_L'], ['UpperArm_R', 'ForeArm_R', 'Hand_R'], ['Thigh_L', 'Shin_L', 'Foot_L'], ['Thigh_R', 'Shin_R', 'Foot_R']];
(async () => {
  const { controlerPose } = await import('./anatomie.js');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const p = await b.newPage();
  const sortie = {};
  const seuls = process.argv.slice(2);
  for (const [id, m] of Object.entries(D.mots)) {
    if (seuls.length && !seuls.includes(id)) continue;
    let pose = { ...D._jambes[m.jambes] };
    for (const br of m.bras) Object.assign(pose, D._bras[br]);
    Object.assign(pose, m.extra || {});
    let erreur = 0, naturel = 0;
    const calculer = async job => {
      const q = new URLSearchParams({ pose: JSON.stringify(pose), libres: JSON.stringify(job.libres), cibles: JSON.stringify(job.cibles || {}), directions: JSON.stringify(job.directions || {}), garder: JSON.stringify(job.garder || []), orienter: JSON.stringify(job.orienter || []), essais: job.essais || 0 });
      await p.goto(`http://127.0.0.1:8765/ik.html?${q}`);
      await p.waitForFunction(() => document.title.startsWith('pret'), null, { timeout: 600000 });
      const r = JSON.parse((await p.title()).slice(4));
      Object.assign(pose, r.angles); return r.erreur_cm;
    };
    for (const job of m.ik) erreur = Math.max(erreur, await calculer(job));
    // Passe « naturelle » : un membre hors des limites du corps (anatomie.js) est recalculé en gardant
    // la place du coude et du poignet (ou du genou et de la cheville) et l'orientation du poing (ou du pied).
    for (const [haut, bas, bout] of MEMBRES) {
      const libres = bout.startsWith('Foot') ? [haut, bas, bout] : [haut, bas];
      const membre = Object.fromEntries(libres.filter(k => pose[k]).map(k => [k, pose[k]]));
      if (!controlerPose(membre).length) continue;
      naturel = Math.max(naturel, await calculer({ libres, garder: [bas, bout], orienter: [bout], essais: 8 }));
    }
    const garder = s => Object.fromEntries(Object.entries(POING).filter(([k]) => k.endsWith(s)));
    const mains = m.mains === 'poings' ? POING : m.mains === 'ouvertesG' ? garder('_R') : m.mains === 'ouvertesD' ? garder('_L') : {};
    Object.assign(pose, mains);
    const [groupes, cotes] = m.muscles.length ? m.muscles : [[], ''];
    const ids = groupes.flatMap(g => mus.groups[g]).filter(i => cotes.includes(cote[i]));
    sortie[id] = { pose, muscles: [...new Set(ids)], echelle: m.mains === 'ouvertes' ? {} : m.mains === 'ouvertesG' ? { Fingers_Proximal_R: .6, Thumb_R: .85 } : m.mains === 'ouvertesD' ? { Fingers_Proximal_L: .6, Thumb_L: .85 } : { Fingers_Proximal_R: .6, Thumb_R: .85, Fingers_Proximal_L: .6, Thumb_L: .85 }, erreur_cm: erreur, naturel_cm: naturel, vue: m.vue ?? 60, lever: m.lever || 0 };
    console.log(id.padEnd(14), 'écart', erreur, 'cm', naturel ? `· rendu naturel (écart ${naturel} cm)` : '');
  }
  const ancien = fs.existsSync('poses-calculees.json') ? JSON.parse(fs.readFileSync('poses-calculees.json', 'utf8')) : {};
  fs.writeFileSync('poses-calculees.json', JSON.stringify({ ...ancien, ...sortie }, null, 1));
  await b.close();
})();
