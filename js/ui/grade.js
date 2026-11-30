// Un grade = ses épreuves dans l'ordre (mots, poomsae, examen). Carte commune à l'accueil et à l'écran du grade.
import { NIVEAUX, niveauParId, passage } from '../donnees/niveaux.js';
import { MOTS } from '../donnees/mots.js';
import { poomsaeDuNiveau } from '../donnees/poomsae.js';
import { avancement } from '../logique/progression.js';
import { etapesDuGrade, prochaineEtape, examenReussi } from '../logique/parcours.js';
import { imagePrincipaleDuMot } from '../dessin/images.js';
import { dessinCeinture } from './ceinture.js';
import { tampon } from './sceaux.js';
import { ICONES } from './icones.js';
import { echapper } from './cloison.js';

const COURT = { mots: 'les mots', poomsae: 'le poomsae', examen: "l'examen" };

const but = (etat, niv) => (examenReussi(etat, niv.id)
  ? (niv.type === 'keup' ? `Ceinture ${passage(niv.id).vers.ceinture.toLowerCase()} gagnée` : `${niv.nom} obtenu`)
  : (niv.type === 'keup' ? `Vers la ceinture ${passage(niv.id).vers.ceinture.toLowerCase()}` : `Vers le ${niv.nom}`));

function detail(etat, niv, etape) {
  if (etape.id === 'mots') { const a = avancement(etat, NIVEAUX, MOTS, niv.id); return `${a.trouves} / ${a.total} mots`; }
  if (etape.id === 'poomsae') return etape.fait ? (etat.poomsae[niv.id] === 0 ? 'Sans faute' : 'Terminé') : `Remets les ${poomsaeDuNiveau(niv.id).mouvements.length} mouvements dans l'ordre`;
  const note = etat.examens[niv.id];
  if (etape.fait) return `Réussi · ${note.bonnes} / ${note.total}`;
  return note ? `Meilleure note ${note.bonnes} / ${note.total} · il faut 8 sur 10` : '8 bonnes réponses sur 10 pour la ceinture';
}

export function carteGrade(etat, niv) {
  const premier = MOTS.find(m => m.niveau === niv.id);
  const suivante = prochaineEtape(etat, niv.id);
  const etapes = etapesDuGrade(etat, niv.id).map((e, i) => {
    const classe = e.fait ? 'fait' : e.id === suivante?.id ? 'encours' : 'attente';
    return `<button class="etape ${classe}" data-action="aller" data-vers="${e.vers}"><span class="rond">${e.fait ? ICONES.coche : i + 1}</span>
      <span class="t"><b>${e.titre}</b><small>${echapper(detail(etat, niv, e))}</small></span></button>`;
  }).join('');
  return `<div class="carte carte-grade"><div class="grade"><div class="photo illus">${imagePrincipaleDuMot(premier)}</div>
    <div><b>${echapper(but(etat, niv))}</b><small>${echapper(niv.nom)} · ${echapper(niv.poomsae)}</small></div></div>${etapes}</div>`;
}

export function boutonContinuer(etat, niv) {
  const e = prochaineEtape(etat, niv.id);
  return e ? `<button class="btn" data-action="aller" data-vers="${e.vers}">Continuer · ${COURT[e.id]}</button>`
    : `<button class="btn" data-action="aller" data-vers="#/jeu/${niv.id}">Rejouer les mots</button>`;
}

export function ecranGrade(etat, id) {
  const niv = niveauParId(id);
  return `<div class="haut"><button class="btn-texte retour" data-action="aller" data-vers="#/parcours${niv.type === 'dan' ? '/dan' : ''}">${ICONES.retour}Parcours</button><span>${echapper(niv.nom)}</span><span></span></div>
    ${carteGrade(etat, niv)}${boutonContinuer(etat, niv)}`;
}

// Après un examen réussi pour la première fois : ceinture gagnée, nouveaux sceaux, grade suivant.
export function ecranCeintureGagnee({ id, bonnes, total, nouveaux }) {
  const niv = niveauParId(id);
  const { vers } = passage(id);
  const i = NIVEAUX.findIndex(n => n.id === id), suivant = NIVEAUX[i + 1];
  const titre = niv.type === 'keup' ? `Ceinture ${vers.ceinture.toLowerCase()} gagnée` : `${niv.nom} obtenu`;
  const sceaux = [...nouveaux].sort((a, b) => !!b.ceinture - !!a.ceinture).map(s => `<div class="gagne-un">${tampon(s, true)}<div><b>Nouveau sceau : ${echapper(s.titre)}</b><small>${echapper(s.detail)}</small></div></div>`).join('');
  const apres = suivant ? `<div class="carte prochaine">${dessinCeinture(passage(suivant.id).vers.couleurs)}<div><b>Prochaine étape : ${echapper(suivant.nom)}</b><small>${echapper(suivant.poomsae)}</small></div></div>
    <button class="btn" data-action="aller" data-vers="#/jeu/${suivant.id}">Commencer le ${echapper(suivant.nom)}</button>` : '';
  return `<div class="fete"><div class="note-grande">${bonnes} / ${total}</div><h2>${echapper(titre)}</h2><p>Tu as réussi l'examen du ${echapper(niv.nom)}.</p>
    ${dessinCeinture(vers.couleurs, 'ceinture-grande')}
    ${sceaux ? `<div class="carte gagnes">${sceaux}</div>` : ''}${apres}
    <button class="btn btn-second" data-action="aller" data-vers="#/">Retour à l'accueil</button></div>`;
}
