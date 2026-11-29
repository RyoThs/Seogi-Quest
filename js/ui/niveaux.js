import { NIVEAUX, NIVEAUX_JOUABLES } from '../donnees/niveaux.js';
import { MOTS } from '../donnees/mots.js';
import { avancement } from '../logique/progression.js';
import { ICONES } from './icones.js';
import { echapper } from './cloison.js';

// Ceinture dessinée : ses vraies couleurs (ex. blanche → jaune), noir pour les dans.
const teinte = n => n.couleurs ? `linear-gradient(90deg, ${n.couleurs[0]} 50%, ${n.couleurs[1]} 50%)` : '#1a1814';

export function ecranNiveaux({ etat, onglet }) {
  const type = onglet === 'dan' ? 'dan' : 'keup';
  const liste = NIVEAUX_JOUABLES.filter(n => n.type === type).map(n => {
    const a = avancement(etat, NIVEAUX, MOTS, n.id), fini = a.trouves >= a.total;
    return `<button class="niveau${fini ? ' fini' : ''}" data-action="aller" data-vers="#/jeu/${n.id}">
      <span class="ceinture" style="background:${teinte(n)}"></span>
      <span class="nom">${echapper(n.nom)}<small>${n.ceinture ? `${echapper(n.ceinture)} · ` : ''}${echapper(n.poomsae)}</small></span>
      <span class="compte">${fini ? 'Terminé' : `${a.trouves} / ${a.total}`}<span class="barre"><i style="width:${Math.round((100 * a.trouves) / a.total)}%"></i></span></span></button>`;
  }).join('');
  return `<div class="haut"><button class="btn-texte retour" data-action="aller" data-vers="#/">${ICONES.retour}Accueil</button><span>Niveaux</span><span></span></div>
    <div class="onglets" role="tablist">
      <button role="tab" aria-selected="${type === 'keup'}" data-action="aller" data-vers="#/niveaux">Ceintures</button>
      <button role="tab" aria-selected="${type === 'dan'}" data-action="aller" data-vers="#/niveaux/dan">Dans</button>
    </div>${liste}`;
}
