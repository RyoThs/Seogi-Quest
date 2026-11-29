// Écrans du jeu « Poomsae dans l'ordre ».
import { POOMSAE } from '../donnees/poomsae.js';
import { niveauParId } from '../donnees/niveaux.js';
import { ordreFini } from '../logique/poomsae.js';
import { ICONES } from './icones.js';
import { echapper } from './cloison.js';

export function ecranChoixPoomsae() {
  return `<div class="haut"><button class="btn-texte retour" data-action="aller" data-vers="#/">${ICONES.retour}Accueil</button><span>Poomsae</span><span></span></div>
    <p class="intro">Retrouve l'ordre des mouvements : à chaque étape, choisis le mouvement suivant.</p>` +
    POOMSAE.map(p => `<button class="niveau" data-action="aller" data-vers="#/poomsae/${p.niveau}"><span class="nom">${echapper(p.nom)}<small>${echapper(niveauParId(p.niveau).nom)} · ${p.mouvements.length} mouvements</small></span></button>`).join('') +
    `<p class="intro petit">Les autres poomsae arriveront après la relecture par un professeur.</p>`;
}

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

// o : état du jeu ; choix : les 3 mouvements proposés pour l'étape en cours
export function ecranOrdre(o, choix) {
  const total = o.poomsae.mouvements.length;
  const haut = `<div class="haut"><button class="btn-texte retour" data-action="aller" data-vers="#/poomsae">${ICONES.retour}Retour</button><span>${echapper(o.poomsae.nom)}</span><span class="compteur">${ordreFini(o) ? '' : `${o.etape + 1} / ${total}`}</span></div>`;
  if (ordreFini(o)) return haut + `<div class="carte note"><b>${pluriel(total, 'mouvement')}</b><span>${o.erreurs ? pluriel(o.erreurs, 'erreur') : 'Sans erreur'}</span>
      <small>${o.erreurs ? 'Recommence pour le faire sans erreur.' : 'Bravo, tu connais ce poomsae par cœur.'}</small></div>
      <button class="btn" data-action="refaire">Recommencer</button>
      <button class="btn btn-second" data-action="aller" data-vers="#/poomsae">Retour</button>`;
  const debut = Math.max(0, o.etape - 3);
  const faits = o.poomsae.mouvements.slice(debut, o.etape).map((m, i) => `<li value="${debut + i + 1}">${echapper(m)}</li>`).join('');
  const boutons = choix.map((m, i) => `<button class="choix-ordre${m === o.rate ? ' faux' : ''}" data-action="ordre" data-i="${i}"${m === o.rate ? ' disabled' : ''}>${echapper(m)}</button>`).join('');
  return haut + `<ol class="faits">${faits || '<li class="vide-liste">Salut, jounbi… c\'est parti.</li>'}</ol>
    <div class="question-ordre">Mouvement ${o.etape + 1} ?</div>
    <div class="liste-ordre">${boutons}</div>`;
}
