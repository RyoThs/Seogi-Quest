// Menus d'entraînement : choix du niveau d'examen, choix du thème de vocabulaire.
import { NIVEAUX } from '../donnees/niveaux.js';
import { VOCABULAIRE } from '../donnees/vocabulaire.js';
import { ICONES } from './icones.js';
import { echapper } from './cloison.js';

const haut = titre => `<div class="haut"><button class="btn-texte retour" data-action="aller" data-vers="#/">${ICONES.retour}Accueil</button><span>${titre}</span><span></span></div>`;
const puce = (vers, texte) => `<button class="puce" data-action="aller" data-vers="${vers}">${echapper(texte)}</button>`;

export function ecranChoixExamen() {
  const groupe = type => NIVEAUX.filter(n => n.type === type).map(n => puce(`#/examen/${n.id}`, n.nom)).join('');
  return haut('Examen') + `<p class="intro">10 questions comme à un passage de grade. Il faut 8 bonnes réponses pour réussir.</p>
    <h2 class="sous-titre">Ceintures</h2><div class="puces">${groupe('keup')}</div>
    <h2 class="sous-titre">Dans</h2><div class="puces">${groupe('dan')}</div>`;
}

export function ecranChoixVocabulaire() {
  return haut('Vocabulaire') + `<p class="intro">Le vocabulaire entendu au club : compter, les commandes, les parties du corps.</p>` +
    VOCABULAIRE.map(c => `<button class="niveau" data-action="aller" data-vers="#/vocabulaire/${c.id}"><span class="nom">${echapper(c.titre)}<small>${c.mots.length} mots</small></span></button>`).join('');
}
