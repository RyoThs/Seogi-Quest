// Écran commun des questionnaires à 4 choix (Examen, Vocabulaire).
import { resultat, qcmFini } from '../logique/qcm.js';
import { ICONES } from './icones.js';
import { echapper } from './cloison.js';

// q : état du questionnaire ; titre ; retour (adresse) ; question(item) → HTML de la question
export function ecranQcm({ q, titre, retour, question }) {
  const haut = `<div class="haut"><button class="btn-texte retour" data-action="aller" data-vers="${retour}">${ICONES.retour}Retour</button><span>${echapper(titre)}</span><span class="compteur">${qcmFini(q) ? '' : `${q.index + 1} / ${q.questions.length}`}</span></div>`;
  if (qcmFini(q)) {
    const r = resultat(q);
    return haut + `<div class="carte note"><b>${r.bonnes} / ${r.total}</b><span>${r.reussi ? 'Réussi' : 'À retravailler'}</span>
      <small>${r.reussi ? 'Bravo, tu connais ce niveau.' : 'Il faut 8 bonnes réponses sur 10 pour réussir.'}</small></div>
      <button class="btn" data-action="recommencer">Recommencer</button>
      <button class="btn btn-second" data-action="aller" data-vers="${retour}">Retour</button>`;
  }
  const { item, choix } = q.questions[q.index];
  const repondu = q.reponse !== null;
  const boutons = choix.map((c, i) => {
    const etat = !repondu ? '' : c === item.reponse ? ' juste' : c === q.reponse ? ' faux' : '';
    return `<button class="choix${etat}" data-action="choix" data-i="${i}"${repondu ? ' disabled' : ''}>${echapper(c)}</button>`;
  }).join('');
  const dernier = q.index === q.questions.length - 1;
  return haut + `<div class="qcm">${question(item)}<div class="choix-liste">${boutons}</div></div>` +
    (repondu ? `<button class="btn" data-action="qsuivante">${dernier ? 'Voir ma note' : 'Question suivante'}</button>` : '');
}
