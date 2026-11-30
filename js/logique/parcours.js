// Passage de grade : un grade = les mots, puis l'ordre du poomsae (s'il est saisi), puis l'examen.
// Le grade suivant s'ouvre quand l'examen est réussi (8 bonnes réponses sur 10).
import { NIVEAUX } from '../donnees/niveaux.js';
import { MOTS } from '../donnees/mots.js';
import { poomsaeDuNiveau } from '../donnees/poomsae.js';
import { avancement } from './progression.js';

const reussi = ({ bonnes, total }) => bonnes >= Math.ceil(total * 0.8);
const rang = id => NIVEAUX.findIndex(n => n.id === id);

export const examenReussi = (etat, id) => !!etat.examens[id] && reussi(etat.examens[id]);

export function estOuvert(etat, id) {
  const i = rang(id);
  if (i < 0) return false;
  return i === 0 || examenReussi(etat, NIVEAUX[i - 1].id) || (etat.niveaux[id] ?? []).length > 0;
}

export function etapesDuGrade(etat, id) {
  const a = avancement(etat, NIVEAUX, MOTS, id);
  const etapes = [{ id: 'mots', titre: 'Les mots', vers: `#/jeu/${id}`, fait: a.trouves >= a.total }];
  if (poomsaeDuNiveau(id)) etapes.push({ id: 'poomsae', titre: "L'ordre du poomsae", vers: `#/poomsae/${id}`, fait: id in etat.poomsae });
  etapes.push({ id: 'examen', titre: "L'examen", vers: `#/examen/${id}`, fait: examenReussi(etat, id) });
  return etapes;
}

export const prochaineEtape = (etat, id) => etapesDuGrade(etat, id).find(x => !x.fait) ?? null;

export const gradeCourant = etat => NIVEAUX.find(n => !examenReussi(etat, n.id)) ?? NIVEAUX[NIVEAUX.length - 1];

export function noterExamen(etat, id, bonnes, total) {
  const avant = etat.examens[id];
  if (avant && avant.bonnes / avant.total >= bonnes / total) return etat;
  return { ...etat, examens: { ...etat.examens, [id]: { bonnes, total } } };
}

export function noterPoomsae(etat, id, erreurs) {
  if (id in etat.poomsae && etat.poomsae[id] <= erreurs) return etat;
  return { ...etat, poomsae: { ...etat.poomsae, [id]: erreurs } };
}
