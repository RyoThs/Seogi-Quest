// « Mon parcours » : le chemin des ceintures (blanche → rouge bande noire), puis les dans.
import { NIVEAUX, passage } from '../donnees/niveaux.js';
import { estOuvert, examenReussi, gradeCourant, prochaineEtape } from '../logique/parcours.js';
import { dessinCeinture } from './ceinture.js';
import { ICONES } from './icones.js';
import { echapper } from './cloison.js';

const BLANCHE = ['#ffffff'];

function ligne(etat, n, ici) {
  const { vers } = passage(n.id);
  const nom = n.type === 'keup' ? `${vers.ceinture} · ${n.nom}` : n.nom;
  if (!estOuvert(etat, n.id)) {
    const avant = NIVEAUX[NIVEAUX.indexOf(n) - 1];
    return `<button class="pas ferme" data-action="ferme" data-avant="${echapper(avant.nom)}">${dessinCeinture(vers.couleurs)}<span class="n">${echapper(nom)}<small>${echapper(n.poomsae)}</small></span></button>`;
  }
  const gagne = examenReussi(etat, n.id);
  const etape = prochaineEtape(etat, n.id);
  const info = gagne ? 'Gagnée' : `${n.poomsae}${etape ? ` · prochaine épreuve : ${etape.titre.toLowerCase()}` : ''}`;
  return `<button class="pas${ici ? ' ici' : ''}${gagne ? ' gagne' : ''}" data-action="aller" data-vers="#/grade/${n.id}">${dessinCeinture(vers.couleurs)}<span class="n">${echapper(nom)}<small>${echapper(info)}</small></span>${gagne ? `<span class="ok">${ICONES.coche}</span>` : '<span class="fleche">›</span>'}</button>`;
}

export function ecranParcours(etat, onglet) {
  const ici = gradeCourant(etat).id;
  const dans = onglet === 'dan';
  const haut = `<div class="haut"><button class="btn-texte retour" data-action="aller" data-vers="${dans ? '#/parcours' : '#/'}">${ICONES.retour}${dans ? 'Parcours' : 'Accueil'}</button><span>${dans ? 'Ceinture noire' : 'Mon parcours'}</span><span></span></div>`;
  const lignes = NIVEAUX.filter(n => n.type === (dans ? 'dan' : 'keup')).map(n => ligne(etat, n, n.id === ici)).join('');
  if (dans) return haut + `<p class="intro">Les dans s'ouvrent l'un après l'autre, après l'examen du 1er keup.</p>${lignes}`;
  return haut + `<h2 class="sous-titre">Ceintures</h2>
    <div class="pas gagne">${dessinCeinture(BLANCHE)}<span class="n">Blanche<small>Ton point de départ</small></span><span class="ok">${ICONES.coche}</span></div>
    ${lignes}<h2 class="sous-titre">Dans</h2>
    <button class="pas" data-action="aller" data-vers="#/parcours/dan">${dessinCeinture(['#1a1814'])}<span class="n">Ceinture noire · 1er au 9e dan<small>Après le 1er keup</small></span><span class="fleche">›</span></button>`;
}
