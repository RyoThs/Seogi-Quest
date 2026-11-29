// Ordre des mouvements des poomsae (programme Kukkiwon), écriture des clubs français.
// « gauche / droite » = pied avant. À faire valider par un professeur.
const G = 'Ap seugui gauche', D = 'Ap seugui droite', KG = 'Ap koubi gauche', KD = 'Ap koubi droite';

export const POOMSAE = [
  { niveau: 'k8', nom: 'Taegueug Il Jang', mouvements: [
    `${G} · arae makki`, `${D} · momtong jireugui`,
    `${D} · arae makki`, `${G} · momtong jireugui`,
    `${KG} · arae makki`, `${KG} · momtong jireugui (poing droit)`,
    `${D} · momtong an makki`, `${G} · momtong jireugui`,
    `${G} · momtong an makki`, `${D} · momtong jireugui`,
    `${KD} · arae makki`, `${KD} · momtong jireugui (poing gauche)`,
    `${G} · eulgoul makki`, `Ap tchagui droit, ${D.toLowerCase()} · momtong jireugui`,
    `${D} · eulgoul makki`, `Ap tchagui gauche, ${G.toLowerCase()} · momtong jireugui`,
    `${KG} · arae makki`, `${D} · momtong jireugui (kihap)`,
  ] },
  { niveau: 'k7', nom: 'Taegueug I Jang', mouvements: [
    `${G} · arae makki`, `${KD} · momtong jireugui`,
    `${D} · arae makki`, `${KG} · momtong jireugui`,
    `${G} · momtong an makki`, `${D} · momtong an makki`,
    `${G} · arae makki`, `Ap tchagui droit, ${KD.toLowerCase()} · eulgoul jireugui`,
    `${D} · arae makki`, `Ap tchagui gauche, ${KG.toLowerCase()} · eulgoul jireugui`,
    `${G} · eulgoul makki`, `${D} · eulgoul makki`,
    `${G} · momtong an makki (demi-tour)`, `${D} · momtong an makki`,
    `${G} · arae makki`, `Ap tchagui droit, ${D.toLowerCase()} · momtong jireugui`,
    `Ap tchagui gauche, ${G.toLowerCase()} · momtong jireugui`, `Ap tchagui droit, ${D.toLowerCase()} · momtong jireugui (kihap)`,
  ] },
];
export const poomsaeDuNiveau = id => POOMSAE.find(p => p.niveau === id);
