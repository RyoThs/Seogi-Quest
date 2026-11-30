// Carte « Entraînement du jour » : anneau des 5 exercices + semaine du lundi au dimanche.
import { OBJECTIF_JOUR, faitAujourdhui, semaine } from '../logique/jour.js';

export function carteJour(etat, date) {
  const fait = Math.min(faitAujourdhui(etat, date), OBJECTIF_JOUR);
  const reste = OBJECTIF_JOUR - fait;
  const jours = semaine(etat.jours, date).map(j => `<i class="${j.fait ? 'fait' : ''}${j.aujourdhui ? ' auj' : ''}">${j.lettre}</i>`).join('');
  return `<div class="carte jour"><div class="anneau" style="--part:${Math.round((100 * fait) / OBJECTIF_JOUR)}%"><span>${fait}/${OBJECTIF_JOUR}</span></div>
    <div class="jour-texte"><b>Entraînement du jour</b><small>${reste ? `Encore ${reste} exercice${reste > 1 ? 's' : ''}` : 'Objectif atteint, bravo'}</small>
    <div class="semaine" aria-label="Jours entraînés cette semaine">${jours}</div></div></div>`;
}
