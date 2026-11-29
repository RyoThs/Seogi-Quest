// Seogi Quest : chef d'orchestre (écrans, actions, enregistrement).
import { NIVEAUX } from './donnees/niveaux.js';
import { MOTS } from './donnees/mots.js';
import { creerPartie, poserLettre, effacer, estComplet, estJuste, donnerIndice, apresErreur } from './logique/partie.js';
import { motsDuNiveau, marquerTrouve, majSerie } from './logique/progression.js';
import { cartesDuJour, repondre } from './logique/revision.js';
import { creerStockage } from './stockage.js';
import { proteger } from './ui/cloison.js';
import { ecranAccueil, idsTrouves } from './ui/accueil.js';
import { ecranNiveaux } from './ui/niveaux.js';
import { ecranJeu } from './ui/jeu.js';
import { ecranRevision } from './ui/revision.js';
import { ecranAPropos } from './ui/apropos.js';
import { creerQcm, choisir, suivante, examenDuNiveau, reserveExamen } from './logique/qcm.js';
import { categorieParId } from './donnees/vocabulaire.js';
import { ecranQcm } from './ui/qcm.js';
import { ecranChoixExamen, ecranChoixVocabulaire } from './ui/entrainement.js';
import { imagePrincipaleDuMot } from './dessin/images.js';
import { echapper } from './ui/cloison.js';
import { poomsaeDuNiveau } from './donnees/poomsae.js';
import { creerOrdre, choixOrdre, choisirOrdre } from './logique/poomsae.js';
import { ecranChoixPoomsae, ecranOrdre } from './ui/poomsae.js';
import { choisirVoix } from './logique/voix.js';

const app = document.getElementById('app');
const boite = document.getElementById('message');
const panne = new URLSearchParams(location.search).get('panne'); // pour les essais « panne volontaire »
let memoire;
try { memoire = window.localStorage; } catch { memoire = { getItem: () => null, setItem: () => { throw new Error('indisponible'); } }; }
const stockage = creerStockage(memoire);
let etat = stockage.lire();
let session = null, rev = null, qcm = null, ordre = null;

const aujourdhui = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function prevenir(texte) {
  boite.textContent = texte; boite.hidden = false;
  clearTimeout(prevenir.t); prevenir.t = setTimeout(() => { boite.hidden = true; }, 4000);
}

function sauver(nouvel) {
  etat = nouvel;
  if (!stockage.ecrire(etat)) prevenir('Ta progression n\'a pas pu être enregistrée sur ce téléphone (stockage plein ou navigation privée).');
}

function nouvellePartie() { session.partie = creerPartie(session.liste[session.index].mot); session.statut = 'joue'; }

function ouvrirNiveau(id) {
  if (!NIVEAUX.some(n => n.id === id)) return false;
  if (session?.niveauId !== id) {
    const liste = motsDuNiveau(NIVEAUX, MOTS, id);
    const trouves = etat.niveaux[id] ?? [];
    const i = liste.findIndex(m => !trouves.includes(m.id));
    session = { niveauId: id, liste, index: i < 0 ? 0 : i };
    nouvellePartie();
  }
  return true;
}

// Questionnaires : examen d'un niveau ou thème de vocabulaire. Renvoie la description de l'écran.
function ouvrirQcm(type, id) {
  const cle = `${type}/${id}`;
  if (type === 'examen') {
    const niv = NIVEAUX.find(n => n.id === id);
    if (!niv) return null;
    if (qcm?.cle !== cle) qcm = { cle, q: creerQcm(examenDuNiveau(NIVEAUX, MOTS, id).map(m => ({ ...m, reponse: m.mot })), { reserve: reserveExamen(NIVEAUX, MOTS, id) }) };
    return { q: qcm.q, titre: `Examen · ${niv.nom}`, retour: '#/examen',
      question: m => `<div class="illus">${imagePrincipaleDuMot(m)}</div><div class="question">Comment s'appelle cette ${m.genre} ?</div>` };
  }
  const cat = categorieParId(id);
  if (!cat) return null;
  if (qcm?.cle !== cle) qcm = { cle, q: creerQcm(cat.mots.map(m => ({ ...m, reponse: m.mot }))) };
  return { q: qcm.q, titre: cat.titre, retour: '#/vocabulaire',
    question: m => `<div class="question grande">${echapper(cat.question(m.fr))}</div>` };
}

// Poomsae dans l'ordre : les 3 choix sont tirés une fois par étape (stables si on se trompe).
function ouvrirOrdre(id) {
  const p = poomsaeDuNiveau(id);
  if (!p) return false;
  if (ordre?.id !== id) { const o = creerOrdre(p); ordre = { id, o, choix: choixOrdre(o) }; }
  return true;
}

function ouvrirRevision() {
  const ids = idsTrouves(etat);
  rev = { file: cartesDuJour(etat.revision, ids, aujourdhui()), total: ids.length, verso: false, sues: 0, aRevoir: 0, remis: new Set() };
}

function afficher() {
  const [, ecran = '', param] = location.hash.replace(/^#/, '').split('/');
  let html;
  if (ecran === 'niveaux') html = proteger('La liste des niveaux', () => ecranNiveaux({ etat, onglet: param }));
  else if (ecran === 'jeu' && ouvrirNiveau(param)) html = proteger('La partie', () => ecranJeu(session));
  else if (ecran === 'examen' && !param) html = proteger("Le choix de l'examen", () => ecranChoixExamen());
  else if (ecran === 'vocabulaire' && !param) html = proteger('Le vocabulaire', () => ecranChoixVocabulaire());
  else if ((ecran === 'examen' || ecran === 'vocabulaire') && ouvrirQcm(ecran, param)) html = proteger('Le questionnaire', () => ecranQcm(ouvrirQcm(ecran, param)));
  else if (ecran === 'poomsae' && !param) html = proteger('Le choix du poomsae', () => ecranChoixPoomsae());
  else if (ecran === 'poomsae' && ouvrirOrdre(param)) html = proteger('Le poomsae', () => ecranOrdre(ordre.o, ordre.choix));
  else if (ecran === 'apropos') html = proteger('La page À propos', () => ecranAPropos());
  else if (ecran === 'revision') { if (!rev) ouvrirRevision(); html = proteger('La révision', () => ecranRevision(rev)); }
  else html = proteger("L'accueil", () => ecranAccueil({ etat, aujourdhui: aujourdhui(), panne }));
  app.innerHTML = html;
}

const actions = {
  aller: el => { if (el.dataset.vers === '#/revision') rev = null; if (location.hash !== el.dataset.vers) history.pushState(null, '', el.dataset.vers); afficher(); },
  reessayer: () => afficher(),
  lettre: el => {
    if (session.statut === 'faux') return;
    session.partie = poserLettre(session.partie, Number(el.dataset.i));
    verifier();
  },
  effacer: () => { session.partie = effacer(session.partie); session.statut = 'joue'; afficher(); },
  indice: () => { session.partie = donnerIndice(session.partie); session.statut = 'joue'; verifier(); },
  passer: () => { session.index = (session.index + 1) % session.liste.length; nouvellePartie(); afficher(); },
  suivant: () => {
    if (session.index >= session.liste.length - 1) { const n = session.niveauId; session = null; location.hash = `#/niveaux${n.startsWith('d') ? '/dan' : ''}`; return; }
    session.index++; nouvellePartie(); afficher();
  },
  choix: el => { qcm.q = choisir(qcm.q, qcm.q.questions[qcm.q.index].choix[Number(el.dataset.i)]); afficher(); },
  qsuivante: () => { qcm.q = suivante(qcm.q); afficher(); window.scrollTo(0, 0); },
  recommencer: () => { qcm = null; afficher(); },
  ordre: el => {
    const avant = ordre.o.etape;
    ordre.o = choisirOrdre(ordre.o, ordre.choix[Number(el.dataset.i)]);
    if (ordre.o.etape !== avant && ordre.o.etape < ordre.o.poomsae.mouvements.length) ordre.choix = choixOrdre(ordre.o);
    afficher();
  },
  refaire: () => { ordre = null; afficher(); },
  ecouter: el => {
    const synthe = window.speechSynthesis;
    const voix = choisirVoix(synthe?.getVoices?.());
    if (!voix) return prevenir('Ton téléphone n\'a pas de voix coréenne. Sur iPhone : Réglages › Accessibilité › Contenu énoncé › Voix › Coréen.');
    const phrase = new SpeechSynthesisUtterance(el.dataset.texte);
    phrase.lang = 'ko-KR'; phrase.voice = voix; phrase.rate = 0.8;
    synthe.cancel(); synthe.speak(phrase);
  },
  voir: () => { rev.verso = true; afficher(); },
  jesavais: () => noter(true),
  arevoir: () => noter(false),
};

function verifier() {
  const p = session.partie;
  if (!estComplet(p)) return afficher();
  if (estJuste(p)) {
    const mot = session.liste[session.index];
    sauver({ ...marquerTrouve(etat, session.niveauId, mot.id), serie: majSerie(etat.serie, aujourdhui()) });
    session.statut = 'trouve';
    afficher();
    window.scrollTo(0, 0);
  } else {
    session.statut = 'faux';
    afficher();
    setTimeout(() => {
      if (session?.statut !== 'faux') return;
      session.partie = apresErreur(p);
      session.statut = 'joue';
      afficher();
    }, 900);
  }
}

function noter(su) {
  const id = rev.file.shift();
  sauver({ ...etat, revision: repondre(etat.revision, id, su, aujourdhui()), serie: majSerie(etat.serie, aujourdhui()) });
  if (su) rev.sues++; else { rev.aRevoir++; if (!rev.remis.has(id)) { rev.remis.add(id); rev.file.push(id); } }
  rev.verso = false;
  afficher();
}

app.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  try { actions[el.dataset.action]?.(el); }
  catch (err) { console.error(err); prevenir('Oups, cette action n\'a pas marché. Réessaie.'); }
});
window.addEventListener('hashchange', afficher);
window.addEventListener('popstate', afficher);
window.addEventListener('error', () => prevenir('Un souci est survenu, mais tu peux continuer.'));
afficher();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* hors ligne indisponible : l'appli marche quand même */ });
}
