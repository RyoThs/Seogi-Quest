import { gradeCourant } from '../logique/parcours.js';
import { MOTS } from '../donnees/mots.js';
import { cartesDuJour } from '../logique/revision.js';
import { carteJour } from './jour.js';
import { carteGrade, boutonContinuer } from './grade.js';
import { nombreSceaux } from './sceaux.js';
import { proteger } from './cloison.js';

export const idsTrouves = etat => [...new Set(Object.values(etat.niveaux).flat())].filter(id => MOTS.some(m => m.id === id));
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const lien = (vers, texte) => `<button class="btn-texte" data-action="aller" data-vers="${vers}">${texte}</button>`;

export function ecranAccueil({ etat, aujourdhui, panne }) {
  const niv = gradeCourant(etat);
  const aReviser = cartesDuJour(etat.revision, idsTrouves(etat), aujourdhui).length;
  const jour = proteger("L'entraînement du jour", () => {
    if (panne === 'stats') throw new Error('panne volontaire');
    return carteJour(etat, aujourdhui);
  });
  const grade = proteger('Le grade en cours', () => {
    if (panne === 'reprise') throw new Error('panne volontaire');
    return carteGrade(etat, niv);
  });
  const n = nombreSceaux(etat);
  return `<p class="surtitre">Taekwondo · Poomsae</p><h1>Seogi Quest<span class="sceau" lang="ko">서기</span></h1>
    ${jour}${grade}
    ${boutonContinuer(etat, niv)}
    <button class="btn btn-second" data-action="aller" data-vers="#/revision">Réviser${aReviser ? ` · ${pluriel(aReviser, 'carte')}` : ''}</button>
    <nav class="liens">${lien('#/parcours', 'Parcours')}${lien('#/sceaux', `Mes sceaux${n ? ` · ${n}` : ''}`)}${lien('#/vocabulaire', 'Vocabulaire')}${lien('#/apropos', 'À propos')}</nav>`;
}
