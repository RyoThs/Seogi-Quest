// Progression du joueur : logique pure (le stockage est dans js/stockage.js).
import { ajouterJours } from './revision.js';

export const PAR_NIVEAU = 8;

export const etatVide = () => ({
  niveaux: {}, revision: {}, serie: { jours: 0, dernier: null },
  examens: {}, poomsae: {}, jours: [], jour: { date: null, fait: 0 }, objectifs: 0, sues: 0, sceaux: {},
});

// Nouveaux mots du niveau d'abord, puis des mots des niveaux d'avant (révision).
export function motsDuNiveau(niveaux, mots, id, hasard = Math.random) {
  const rang = niveaux.findIndex(n => n.id === id);
  const nouveaux = mots.filter(x => x.niveau === id);
  const avant = new Set(niveaux.slice(0, Math.max(rang, 0)).map(n => n.id));
  const anciens = mots.filter(x => avant.has(x.niveau));
  for (let i = anciens.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [anciens[i], anciens[j]] = [anciens[j], anciens[i]];
  }
  return [...nouveaux, ...anciens].slice(0, Math.max(PAR_NIVEAU, nouveaux.length));
}

export function marquerTrouve(etat, niveauId, motId) {
  const deja = etat.niveaux[niveauId] ?? [];
  if (deja.includes(motId)) return etat;
  return { ...etat, niveaux: { ...etat.niveaux, [niveauId]: [...deja, motId] } };
}

export function avancement(etat, niveaux, mots, id) {
  const total = motsDuNiveau(niveaux, mots, id, () => 0).length;
  return { trouves: Math.min((etat.niveaux[id] ?? []).length, total), total };
}

export const totalTrouves = etat => new Set(Object.values(etat.niveaux).flat()).size;

export function majSerie(serie, aujourdhui) {
  if (serie.dernier === aujourdhui) return serie;
  const suite = serie.dernier && ajouterJours(serie.dernier, 1) === aujourdhui;
  return { jours: suite ? serie.jours + 1 : 1, dernier: aujourdhui };
}

// Données lues dans le téléphone : on ne leur fait pas confiance.
/* clés qu'une sauvegarde piégée pourrait utiliser pour abîmer les objets de l'appli (contrôle de sécurité du 2026-11-29) */
const RESERVEES = new Set(['__proto__', 'constructor', 'prototype']);

export function reparerEtat(brut) {
  const e = etatVide();
  if (!brut || typeof brut !== 'object') return e;
  if (brut.niveaux && typeof brut.niveaux === 'object' && !Array.isArray(brut.niveaux))
    for (const [k, v] of Object.entries(brut.niveaux))
      if (!RESERVEES.has(k) && Array.isArray(v)) e.niveaux[k] = v.filter(x => typeof x === 'string');
  if (brut.revision && typeof brut.revision === 'object' && !Array.isArray(brut.revision))
    for (const [k, v] of Object.entries(brut.revision))
      if (!RESERVEES.has(k) && v && Number.isInteger(v.boite) && typeof v.prochaine === 'string') e.revision[k] = { boite: v.boite, prochaine: v.prochaine };
  if (brut.serie && Number.isInteger(brut.serie.jours)) e.serie = { jours: brut.serie.jours, dernier: typeof brut.serie.dernier === 'string' ? brut.serie.dernier : null };
  reparerV5(brut, e);
  return e;
}

const objet = v => v && typeof v === 'object' && !Array.isArray(v);
const entrees = o => Object.entries(o).filter(([k]) => !RESERVEES.has(k));
const entier = v => Number.isInteger(v) && v >= 0;
const date = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

// Données ajoutées en v0.5 (parcours, entraînement du jour, sceaux).
function reparerV5(brut, e) {
  if (objet(brut.examens))
    for (const [k, v] of entrees(brut.examens))
      if (objet(v) && entier(v.bonnes) && entier(v.total) && v.bonnes <= v.total) e.examens[k] = { bonnes: v.bonnes, total: v.total };
  if (objet(brut.poomsae)) for (const [k, v] of entrees(brut.poomsae)) if (entier(v)) e.poomsae[k] = v;
  if (Array.isArray(brut.jours)) e.jours = brut.jours.filter(date).slice(-14);
  if (objet(brut.jour) && date(brut.jour.date) && entier(brut.jour.fait)) e.jour = { date: brut.jour.date, fait: brut.jour.fait };
  if (entier(brut.objectifs)) e.objectifs = brut.objectifs;
  if (entier(brut.sues)) e.sues = brut.sues;
  if (objet(brut.sceaux)) for (const [k, v] of entrees(brut.sceaux)) if (date(v)) e.sceaux[k] = v;
}

// Objectif affiché sur l'accueil : combien de mots avant la prochaine ceinture (ou le prochain dan).
import { passage } from '../donnees/niveaux.js';
export function texteObjectif({ trouves, total }, niveau) {
  const ceinture = passage(niveau.id).vers.ceinture.toLowerCase();
  const reste = total - trouves;
  if (reste <= 0) return niveau.type === 'keup' ? `Ceinture ${ceinture} gagnée` : `${niveau.nom} terminé`;
  const but = niveau.type === 'keup' ? `la ceinture ${ceinture}` : `le ${niveau.nom}`;
  return `Encore ${reste} mot${reste > 1 ? 's' : ''} pour ${but}`;
}
