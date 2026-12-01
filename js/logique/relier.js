// Jeu « Relier » : relier chaque mot à son image (logique pure, l'écran est dans js/ui/relier.js).
export const MINIMUM_RELIER = 3;

function melanger(liste, hasard) {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}

// mots : les mots trouvés par le joueur. Renvoie null s'il y en a moins de 3.
// eviter : les mots de la partie d'avant (repris seulement s'il n'y a pas assez d'autres mots).
export function creerRelier(mots, { nombre = 5, hasard = Math.random, eviter = [] } = {}) {
  if (mots.length < MINIMUM_RELIER) return null;
  const neufs = mots.filter(m => !eviter.includes(m.id)), deja = mots.filter(m => eviter.includes(m.id));
  const gauche = melanger([...melanger(neufs, hasard), ...melanger(deja, hasard)].slice(0, nombre), hasard);
  let droite = melanger(gauche.map(m => m.id), hasard);
  if (droite.every((id, i) => id === gauche[i].id)) droite = [...droite.slice(1), droite[0]]; // jamais face à face
  return { gauche, droite, mot: null, image: null, faites: [], erreurs: 0, rate: null };
}

function evaluer(r) {
  if (!r.mot || !r.image) return r;
  if (r.mot === r.image) return { ...r, faites: [...r.faites, r.mot], mot: null, image: null };
  return { ...r, erreurs: r.erreurs + 1, rate: { mot: r.mot, image: r.image } };
}

const bloque = (r, id) => r.rate !== null || r.faites.includes(id);
export const choisirMot = (r, id) => (bloque(r, id) ? r : evaluer({ ...r, mot: id }));
export const choisirImage = (r, id) => (bloque(r, id) ? r : evaluer({ ...r, image: id }));
export const apresErreurRelier = r => ({ ...r, rate: null, mot: null, image: null });
export const relierFini = r => r.faites.length === r.gauche.length;

// Mots proposés : tous les mots trouvés ; s'il y en a moins de 5, on complète avec ceux du grade
// (un débutant découvre les mots en les reliant, l'écran n'est jamais vide).
export function motsPourRelier(trouves, duGrade, nombre = 5) {
  const ids = new Set(trouves.map(m => m.id));
  return [...trouves, ...duGrade.filter(m => !ids.has(m.id))].slice(0, Math.max(nombre, trouves.length));
}
