import { NIVEAUX, passage, textePassage } from '../donnees/niveaux.js';
import { MOTS } from '../donnees/mots.js';
import { avancement } from '../logique/progression.js';
import { ICONES } from './icones.js';
import { echapper } from './cloison.js';

// Ceinture dessinée avec ses vraies couleurs ; une ceinture à bande a une bande au milieu.
const teinte = ([fond, bande]) => bande ? `linear-gradient(90deg, ${fond} 38%, ${bande} 38% 62%, ${fond} 62%)` : fond;

export function ecranNiveaux({ etat, onglet }) {
  const type = onglet === 'dan' ? 'dan' : 'keup';
  const liste = NIVEAUX.filter(n => n.type === type).map(n => {
    const { de, vers } = passage(n.id);
    const dessin = c => `<span class="ceinture" style="background:${teinte(c.couleurs)}"></span>`;
    const a = avancement(etat, NIVEAUX, MOTS, n.id), fini = a.trouves >= a.total;
    return `<button class="niveau${fini ? ' fini' : ''}" data-action="aller" data-vers="#/jeu/${n.id}">
      <span class="ceintures">${de ? dessin(de) : ''}${dessin(vers)}</span>
      <span class="nom">${echapper(n.nom)}<small>${echapper(textePassage(n.id))} · ${echapper(n.poomsae)}</small></span>
      <span class="compte">${fini ? 'Terminé' : `${a.trouves} / ${a.total}`}<span class="barre"><i style="width:${Math.round((100 * a.trouves) / a.total)}%"></i></span></span></button>`;
  }).join('');
  return `<div class="haut"><button class="btn-texte retour" data-action="aller" data-vers="#/">${ICONES.retour}Accueil</button><span>Niveaux</span><span></span></div>
    <div class="onglets" role="tablist">
      <button role="tab" aria-selected="${type === 'keup'}" data-action="aller" data-vers="#/niveaux">Ceintures</button>
      <button role="tab" aria-selected="${type === 'dan'}" data-action="aller" data-vers="#/niveaux/dan">Dans</button>
    </div>${liste}`;
}
