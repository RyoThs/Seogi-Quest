// Écran « Mes sceaux » et dessin d'un sceau (tampon rouge, ou à la couleur de la ceinture).
import { SCEAUX, prochainSceau } from '../logique/sceaux.js';
import { teinte } from './ceinture.js';
import { ICONES } from './icones.js';
import { echapper } from './cloison.js';

export function tampon(s, gagne) {
  const fond = s.ceinture ? ` style="background:${teinte(s.couleurs)}"` : '';
  const texte = !gagne && s.cache ? '?' : `<span lang="ko">${echapper(s.coreen)}</span>`;
  return `<span class="tampon${s.ceinture ? ' de-ceinture' : ''}"${fond}>${texte}</span>`;
}

export const nombreSceaux = etat => SCEAUX.filter(s => s.id in etat.sceaux).length;

export function ecranSceaux(etat) {
  const p = prochainSceau(etat);
  const prochain = p
    ? `<div class="carte prochain"><b>Prochain sceau : ${echapper(p.sceau.titre)}</b><div class="barre"><i style="width:${Math.round((100 * p.fait) / p.total)}%"></i></div><small>${p.fait} sur ${p.total} · ${echapper(p.sceau.detail)}</small></div>`
    : '<div class="carte prochain"><b>Tous les sceaux sont gagnés. Bravo.</b></div>';
  const grille = SCEAUX.map(s => {
    const gagne = s.id in etat.sceaux;
    return `<div class="sc${gagne ? ' gagne' : ''}">${tampon(s, gagne)}<b>${echapper(s.titre)}</b><small>${echapper(s.detail)}</small></div>`;
  }).join('');
  return `<div class="haut"><button class="btn-texte retour" data-action="aller" data-vers="#/">${ICONES.retour}Accueil</button><span>Mes sceaux</span><span class="compteur">${nombreSceaux(etat)} / ${SCEAUX.length}</span></div>
    ${prochain}<div class="sceaux">${grille}</div>`;
}
