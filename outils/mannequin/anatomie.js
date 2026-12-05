// Contrôle anatomique d'une pose du mannequin (sans navigateur, testable avec Node).
// Une pose = { nomDeLOs: [x, y, z] } en degrés, appliquée APRÈS la position de repos de l'os
// (ordre XYZ de three.js). Chaque os du corps est rangé le long de son axe X local :
//   - tourner autour de X = le membre tourne sur lui-même (rotation interne / externe) ;
//   - le reste = le membre se plie (change de direction).
// Genou et coude sont des CHARNIÈRES : ils ne plient que dans un sens, jamais sur le côté.
// Axes mesurés sur corps-homme.glb : genou plié = Z négatif (Y = côté) ; coude gauche plié = Y positif,
// coude droit = Y négatif (Z = côté). Au repos, le coude est déjà plié d'environ 46° (bras en A).
// Limites : amplitudes normales d'un adulte (fiche « 93 - Anatomie pour la 3D » du coffre),
// hanche élargie pour un sportif de taekwondo (coups de pied hauts).

export const LIMITES = Object.freeze({
  Thigh: { plier: 150, tourner: 45 },     // hanche : flexion 120° (150° sportif), rotation ±45°
  Shin: { plier: 150, tourner: 40 },      // genou : flexion 150°, rotation ±40° (genou plié seulement)
  UpperArm: { plier: 180, tourner: 90 },  // épaule : 180°, rotation externe 90° / interne 70°
  ForeArm: { plier: 150, tourner: 90 },   // coude 150°, pronation / supination ±90°
  Spine: { plier: 45, tourner: 45 },      // bas du dos
  Foot: { plier: 50, tourner: 30 },       // cheville : 20° vers le haut, 50° vers le bas ; bascule ±30°
});

// Charnières : axe du pli, sens (+1 / -1 selon le côté), plage permise du pli, côté permis.
export const CHARNIERES = Object.freeze({
  Shin: { axe: 'z', sens: { L: -1, R: -1 }, min: -10, max: 144, cote: 10 },   // 6° déjà pliés au repos
  ForeArm: { axe: 'y', sens: { L: 1, R: -1 }, min: -50, max: 104, cote: 10 }, // 46° déjà pliés au repos
});

const enRad = d => d * Math.PI / 180;
const enDeg = r => r * 180 / Math.PI;

// Euler XYZ (three.js) → quaternion { w, x, y, z }
function quaternion([ex, ey, ez]) {
  const [cx, sx] = [Math.cos(enRad(ex) / 2), Math.sin(enRad(ex) / 2)];
  const [cy, sy] = [Math.cos(enRad(ey) / 2), Math.sin(enRad(ey) / 2)];
  const [cz, sz] = [Math.cos(enRad(ez) / 2), Math.sin(enRad(ez) / 2)];
  return {
    w: cx * cy * cz - sx * sy * sz,
    x: sx * cy * cz + cx * sy * sz,
    y: cx * sy * cz - sx * cy * sz,
    z: cx * cy * sz + sx * sy * cz,
  };
}

// Sépare la rotation en « tourner » (sur l'axe X du membre) et « plier » (le reste),
// et donne le pli autour de Y et de Z (en degrés, signés).
export function decomposer(angles) {
  const q = quaternion(angles);
  const t = Math.atan2(q.x, q.w);
  let tourner = enDeg(2 * t);
  tourner = ((tourner + 180) % 360 + 360) % 360 - 180;
  // pli = q × (rotation sur X)⁻¹
  const [ct, st] = [Math.cos(t), Math.sin(t)];
  const s = { w: q.w * ct + q.x * st, y: q.y * ct + q.z * st, z: q.z * ct - q.y * st };
  const plier = enDeg(2 * Math.acos(Math.min(1, Math.abs(s.w))));
  const n = Math.hypot(s.y, s.z) || 1, signe = s.w < 0 ? -1 : 1;
  return { plier, tourner, y: signe * plier * s.y / n, z: signe * plier * s.z / n };
}

const estAngles = v => Array.isArray(v) && v.length === 3 && v.every(n => typeof n === 'number' && Number.isFinite(n));

// Les mesures d'un os : [{ mesure, valeur, max, exces }] (exces > 0 = hors limite)
function mesurer(os, angles) {
  const [famille, cote] = os.split('_');
  const d = decomposer(angles);
  const lim = LIMITES[famille];
  const m = [
    { mesure: 'plier', valeur: d.plier, max: lim.plier, exces: d.plier - lim.plier },
    { mesure: 'tourner', valeur: d.tourner, max: lim.tourner, exces: Math.abs(d.tourner) - lim.tourner },
  ];
  if (Object.hasOwn(CHARNIERES, famille) && (cote === 'L' || cote === 'R')) {
    const c = CHARNIERES[famille];
    const pli = c.sens[cote] * d[c.axe];
    const lateral = c.axe === 'z' ? d.y : d.z;
    m.push({ mesure: 'sens', valeur: pli, max: c.max, exces: Math.max(pli - c.max, c.min - pli) });
    m.push({ mesure: 'cote', valeur: lateral, max: c.cote, exces: Math.abs(lateral) - c.cote });
  }
  return m;
}

// Renvoie la liste des alertes : { os, mesure: 'plier' | 'tourner' | 'sens' | 'cote' | 'donnee', valeur, max }
export function controlerPose(pose) {
  const alertes = [];
  if (!pose || typeof pose !== 'object') return [{ os: '?', mesure: 'donnee', valeur: null, max: null }];
  for (const os of Object.keys(pose)) {
    if (!Object.hasOwn(LIMITES, os.split('_')[0])) continue;
    const angles = pose[os];
    if (!estAngles(angles)) { alertes.push({ os, mesure: 'donnee', valeur: null, max: null }); continue; }
    for (const m of mesurer(os, angles))
      if (m.exces > 0) alertes.push({ os, mesure: m.mesure, valeur: Math.round(m.valeur), max: m.max });
  }
  return alertes;
}

// Somme des degrés de trop, au carré : 0 si la pose est naturelle. Sert de pénalité au calculateur d'angles.
// marge : on commence à compter quelques degrés avant la limite (le calculateur avance par pas de 1°).
export function depassement(pose, marge = 0) {
  let total = 0;
  if (!pose || typeof pose !== 'object') return 0;
  for (const os of Object.keys(pose)) {
    if (!Object.hasOwn(LIMITES, os.split('_')[0]) || !estAngles(pose[os])) continue;
    for (const m of mesurer(os, pose[os])) total += Math.max(0, m.exces + marge) ** 2;
  }
  return total;
}
