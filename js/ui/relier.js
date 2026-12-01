// Menu « Réviser » (Cartes ou Relier) et écran du jeu « Relier ».
import { motParId } from '../donnees/mots.js';
import { vignetteDuMot, imagePrincipaleDuMot } from '../dessin/images.js';
import { MINIMUM_RELIER, relierFini } from '../logique/relier.js';
import { ICONES } from './icones.js';
import { echapper } from './cloison.js';

const haut = (retour, titre, droite = '') => `<div class="haut"><button class="btn-texte retour" data-action="aller" data-vers="${retour.vers}">${ICONES.retour}${retour.texte}</button><span>${titre}</span><span class="compteur">${droite}</span></div>`;
const ICONE_RELIER = '<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="6" cy="9" r="3.5" fill="#1a1814"/><circle cx="28" cy="25" r="3.5" fill="#1a1814"/><path d="M9 10 L25 24" stroke="#1a1814" stroke-width="2.5" stroke-linecap="round"/><circle cx="6" cy="25" r="3.5" fill="#c9c1b2"/><circle cx="28" cy="9" r="3.5" fill="#c9c1b2"/></svg>';
const ICONE_CARTE = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#1a1814" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 8h6M9 12h6"/></svg>';

export function ecranChoixRevision({ cartes, trouves }) {
  const h = haut({ vers: '#/', texte: 'Accueil' }, 'Réviser');
  if (!trouves) return h + `<p class="vide">Trouve d'abord des mots en jouant : ils arriveront ici pour que tu les révises au bon moment.</p>
    <button class="btn" data-action="aller" data-vers="#/parcours">Voir mon parcours</button>`;
  const jeu = (vers, icone, titre, texte) => `<button class="carte choix-rev" data-action="aller" data-vers="${vers}"><span class="ico">${icone}</span><span><b>${titre}</b><small>${texte}</small></span></button>`;
  return h + '<p class="intro">Deux façons de revoir les mots que tu as trouvés.</p>' +
    jeu('#/revision/cartes', ICONE_CARTE, 'Cartes', `Une image, tu dis le mot · ${cartes ? `${cartes} carte${cartes > 1 ? 's' : ''} aujourd'hui` : "rien à revoir aujourd'hui"}`) +
    jeu('#/relier', ICONE_RELIER, 'Relier', trouves >= MINIMUM_RELIER ? 'Relie chaque mot à son image' : `Trouve au moins ${MINIMUM_RELIER} mots pour jouer`);
}

function fin(r) {
  const n = r.gauche.length;
  const recap = r.gauche.map(m => `<div class="l"><span class="illus">${imagePrincipaleDuMot(m)}</span><span><b>${echapper(m.mot)}</b><small>${echapper(m.fr)}</small></span></div>`).join('');
  return `<div class="carte note"><b>${n} / ${n}</b><span>${r.erreurs ? `${r.erreurs} erreur${r.erreurs > 1 ? 's' : ''}` : 'Sans erreur'}</span>
    <small>${r.erreurs ? 'Recommence pour le faire sans erreur.' : 'Bravo, tu connais ces mots.'}</small></div>
    <div class="carte recap">${recap}</div>
    <button class="btn" data-action="rejouer">${n === 5 ? 'Rejouer avec 5 autres mots' : 'Rejouer'}</button>
    <button class="btn btn-second" data-action="aller" data-vers="#/revision">Retour</button>`;
}

// r : état du jeu (js/logique/relier.js), ou null s'il n'y a pas assez de mots trouvés
export function ecranRelier(r) {
  const retour = { vers: '#/revision', texte: 'Réviser' };
  if (!r) return haut(retour, 'Relier') + `<p class="vide">Trouve au moins ${MINIMUM_RELIER} mots en jouant pour relier les mots à leurs images.</p>
    <button class="btn" data-action="aller" data-vers="#/">Retour à l'accueil</button>`;
  const n = r.gauche.length;
  if (relierFini(r)) return haut(retour, 'Relier') + fin(r);
  const ligneGauche = new Map(r.gauche.map((m, i) => [m.id, i])), ligneDroite = new Map(r.droite.map((id, i) => [id, i]));
  const trait = (id, img, classe) => `<line class="${classe}" x1="0" y1="${ligneGauche.get(id) * 100 + 50}" x2="100" y2="${ligneDroite.get(img) * 100 + 50}" vector-effect="non-scaling-stroke"/>`;
  const traits = r.faites.map(id => trait(id, id, 'juste')).join('') + (r.rate ? trait(r.rate.mot, r.rate.image, 'faux') : '');
  const etat = (id, choisi, cote) => r.faites.includes(id) ? ' ok' : r.rate?.[cote] === id ? ' faux' : choisi === id ? ' choisi' : '';
  const mots = r.gauche.map((m, i) => `<button class="r-mot${etat(m.id, r.mot, 'mot')}" style="grid-row:${i + 1}" data-action="rmot" data-id="${echapper(m.id)}" aria-pressed="${r.mot === m.id}"><span class="etiq">${echapper(m.mot)}</span><i class="pt"></i></button>`).join('');
  const images = r.droite.map((id, i) => `<button class="r-image${etat(id, r.image, 'image')}" style="grid-row:${i + 1}" data-action="rimage" data-i="${i}" aria-pressed="${r.image === id}"><i class="pt"></i><span class="vign">${vignetteDuMot(motParId(id), `Image ${i + 1} sur ${n}`)}</span></button>`).join('');
  return haut(retour, 'Relier', `${r.faites.length} / ${n}`) + `<p class="intro">Touche un mot, puis l'image qui lui correspond.</p>
    <div class="relier" style="--n:${n}">${mots}<svg class="traits" style="grid-row:1 / span ${n}" viewBox="0 0 100 ${n * 100}" preserveAspectRatio="none" aria-hidden="true">${traits}</svg>${images}</div>
    <div class="avis">${r.rate ? 'Pas celle-là, réessaie.' : ''}</div>`;
}
