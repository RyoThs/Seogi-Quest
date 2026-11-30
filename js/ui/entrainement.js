// Menu du vocabulaire du club : choix du thème.
import { VOCABULAIRE } from '../donnees/vocabulaire.js';
import { ICONES } from './icones.js';
import { echapper } from './cloison.js';

const haut = titre => `<div class="haut"><button class="btn-texte retour" data-action="aller" data-vers="#/">${ICONES.retour}Accueil</button><span>${titre}</span><span></span></div>`;

export function ecranChoixVocabulaire() {
  return haut('Vocabulaire') + `<p class="intro">Le vocabulaire entendu au club : compter, les commandes, les parties du corps.</p>` +
    VOCABULAIRE.map(c => `<button class="niveau" data-action="aller" data-vers="#/vocabulaire/${c.id}"><span class="nom">${echapper(c.titre)}<small>${c.mots.length} mots</small></span></button>`).join('');
}
