// Entraînement du jour : 5 exercices (mot trouvé, carte révisée, bonne réponse) et semaine du lundi au dimanche.
import { ajouterJours } from './revision.js';

export const OBJECTIF_JOUR = 5;

export const faitAujourdhui = (etat, date) => (etat.jour.date === date ? etat.jour.fait : 0);

export function compterExercice(etat, date) {
  const fait = faitAujourdhui(etat, date) + 1;
  const jours = etat.jours.includes(date) ? etat.jours : [...etat.jours, date].slice(-14);
  const objectifs = etat.objectifs + (fait === OBJECTIF_JOUR ? 1 : 0);
  return { ...etat, jour: { date, fait }, jours, objectifs };
}

// 0 = lundi … 6 = dimanche
const rangDansSemaine = date => (new Date(date + 'T12:00:00Z').getUTCDay() + 6) % 7;

export function semaine(jours, date) {
  const lundi = ajouterJours(date, -rangDansSemaine(date));
  return [...'LMMJVSD'].map((lettre, i) => {
    const d = ajouterJours(lundi, i);
    return { lettre, fait: jours.includes(d), aujourdhui: d === date };
  });
}
