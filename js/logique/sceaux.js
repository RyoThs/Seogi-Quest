// Sceaux à collectionner : 7 exploits (nombres coréens du vocabulaire du club) + 8 ceintures.
// Un sceau gagné est enregistré avec sa date : il ne se perd jamais.
import { NIVEAUX, passage } from '../donnees/niveaux.js';
import { totalTrouves } from './progression.js';
import { examenReussi } from './parcours.js';

const compteur = (id, coreen, sens, titre, detail, total, valeur, cache = false) =>
  ({ id, coreen, sens, titre, detail, cache, avance: e => [Math.min(valeur(e), total), total] });

const EXPLOITS = [
  compteur('premier-mot', '하나', 'un', 'Premier mot', 'trouver un mot', 1, totalTrouves),
  compteur('serie-3', '셋', 'trois', '3 jours', 'de suite', 3, e => e.serie.jours),
  compteur('serie-7', '일곱', 'sept', '7 jours', 'de suite', 7, e => e.serie.jours),
  compteur('objectifs-5', '다섯', 'cinq', '5 entraînements', 'du jour réussis', 5, e => e.objectifs, true),
  compteur('cartes-8', '여덟', 'huit', '8 cartes sues', 'en révision', 8, e => e.sues, true),
  compteur('examen-parfait', '열', 'dix', 'Examen parfait', 'sans aucune erreur', 1, e => Object.values(e.examens).some(x => x.bonnes === x.total) ? 1 : 0),
  compteur('poomsae-sans-faute', '품새', 'poomsae (enchaînement codifié)', 'Poomsae', 'sans faute', 1, e => Object.values(e.poomsae).some(x => x === 0) ? 1 : 0),
];

const CEINTURES = NIVEAUX.filter(n => n.type === 'keup').map(n => {
  const { ceinture, couleurs } = passage(n.id).vers;
  return { ...compteur(`ceinture-${n.id}`, '띠', 'ceinture', `Ceinture ${ceinture.toLowerCase()}`, `examen du ${n.nom}`, 1, e => examenReussi(e, n.id) ? 1 : 0), ceinture: true, couleurs };
});

export const SCEAUX = [...EXPLOITS, ...CEINTURES];

const gagne = (s, etat) => { const [fait, total] = s.avance(etat); return fait >= total; };

export const nouveauxSceaux = etat => SCEAUX.filter(s => !(s.id in etat.sceaux) && gagne(s, etat)).map(s => s.id);

export function donnerSceaux(etat, date) {
  const ids = nouveauxSceaux(etat);
  if (!ids.length) return { etat, nouveaux: [] };
  const sceaux = { ...etat.sceaux, ...Object.fromEntries(ids.map(id => [id, date])) };
  return { etat: { ...etat, sceaux }, nouveaux: SCEAUX.filter(s => ids.includes(s.id)) };
}

export function prochainSceau(etat) {
  let meilleur = null;
  for (const s of SCEAUX) {
    if (s.id in etat.sceaux) continue;
    const [fait, total] = s.avance(etat);
    if (!meilleur || fait / total > meilleur.fait / meilleur.total) meilleur = { sceau: s, fait, total };
  }
  return meilleur;
}
