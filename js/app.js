// Seogi Quest : chef d'orchestre (écrans, actions, enregistrement).
import { NIVEAUX } from './donnees/niveaux.js';
import { MOTS, motParId } from './donnees/mots.js';
import { creerPartie, poserLettre, effacer, estComplet, estJuste, donnerIndice, apresErreur } from './logique/partie.js';
import { motsDuNiveau, marquerTrouve, majSerie } from './logique/progression.js';
import { estOuvert, examenReussi, noterExamen, noterPoomsae } from './logique/parcours.js';
import { compterExercice } from './logique/jour.js';
import { donnerSceaux } from './logique/sceaux.js';
import { cartesDuJour, repondre } from './logique/revision.js';
import { creerStockage } from './stockage.js';
import { proteger } from './ui/cloison.js';
import { ecranAccueil, idsTrouves } from './ui/accueil.js';
import { ecranParcours } from './ui/parcours.js';
import { ecranGrade, ecranCeintureGagnee } from './ui/grade.js';
import { ecranSceaux } from './ui/sceaux.js';
import { ecranJeu } from './ui/jeu.js';
import { ecranRevision } from './ui/revision.js';
import { ecranChoixRevision, ecranRelier } from './ui/relier.js';
import { creerRelier, choisirMot, choisirImage, apresErreurRelier, motsPourRelier } from './logique/relier.js';
import { ecranAPropos } from './ui/apropos.js';
import { creerQcm, choisir, suivante, qcmFini, resultat, examenDuNiveau, reserveExamen } from './logique/qcm.js';
import { categorieParId } from './donnees/vocabulaire.js';
import { ecranQcm } from './ui/qcm.js';
import { ecranChoixVocabulaire } from './ui/entrainement.js';
import { imagePrincipaleDuMot } from './dessin/images.js';
import { echapper } from './ui/cloison.js';
import { poomsaeDuNiveau } from './donnees/poomsae.js';
import { creerOrdre, choixOrdre, choisirOrdre, ordreFini } from './logique/poomsae.js';
import { ecranOrdre } from './ui/poomsae.js';
import { choisirVoix } from './logique/voix.js';
import { bloquerZoom } from './zoom.js';

bloquerZoom();
const app = document.getElementById('app');
const versionAppli = new URL(import.meta.url).searchParams.get('v') ?? ''; // le ?v= de index.html
const boite = document.getElementById('message');
const panne = new URLSearchParams(location.search).get('panne'); // pour les essais « panne volontaire »
let memoire;
try { memoire = window.localStorage; } catch { memoire = { getItem: () => null, setItem: () => { throw new Error('indisponible'); } }; }
const stockage = creerStockage(memoire);
let etat = stockage.lire();
let session = null, rev = null, qcm = null, ordre = null, fete = null, relier = null, relierAvant = [];

const aujourdhui = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function prevenir(texte) {
  boite.textContent = texte; boite.hidden = false;
  clearTimeout(prevenir.t); prevenir.t = setTimeout(() => { boite.hidden = true; }, 4000);
}

// Enregistre, donne les sceaux gagnés et les annonce (sauf si l'écran les montre déjà). Rend les nouveaux sceaux.
function sauver(nouvel, { annoncer = true } = {}) {
  const r = donnerSceaux(nouvel, aujourdhui());
  etat = r.etat;
  if (!stockage.ecrire(etat)) prevenir('Ta progression n\'a pas pu être enregistrée sur ce téléphone (stockage plein ou navigation privée).');
  else if (annoncer && r.nouveaux.length) prevenir(`Nouveau sceau : ${r.nouveaux.map(x => x.titre).join(', ')}`);
  return r.nouveaux;
}

// Un exercice fait (mot trouvé, carte révisée, bonne réponse, poomsae fini) : entraînement du jour + série.
const exercice = e => ({ ...compterExercice(e, aujourdhui()), serie: majSerie(e.serie, aujourdhui()) });

const FERME = 'Ce grade n\'est pas encore ouvert : réussis d\'abord l\'examen du grade d\'avant.';

function nouvellePartie() { session.partie = creerPartie(session.liste[session.index].mot); session.statut = 'joue'; }

function ouvrirNiveau(id) {
  if (!estOuvert(etat, id)) return false;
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
    if (!niv || !estOuvert(etat, id)) return null;
    if (qcm?.cle !== cle) qcm = { cle, q: creerQcm(examenDuNiveau(NIVEAUX, MOTS, id).map(m => ({ ...m, reponse: m.mot })), { reserve: reserveExamen(NIVEAUX, MOTS, id) }) };
    return { q: qcm.q, titre: `Examen · ${niv.nom}`, retour: `#/grade/${id}`,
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
  if (!p || !estOuvert(etat, id)) return false;
  if (ordre?.id !== id) { const o = creerOrdre(p); ordre = { id, o, choix: choixOrdre(o) }; }
  return true;
}

// Jeu « Relier » : les mots trouvés (complétés par ceux des grades ouverts) ; en rejouant, d'abord des mots pas encore joués.
function ouvrirRelier() {
  const trouves = idsTrouves(etat).map(motParId).filter(Boolean);
  relier = creerRelier(motsPourRelier(trouves, MOTS.filter(m => estOuvert(etat, m.niveau))), { eviter: relierAvant });
  relierAvant = relier ? relier.gauche.map(m => m.id) : [];
}

// Après un choix dans Relier : une bonne paire compte pour le jour ; une erreur s'efface après 0,9 s.
function apresChoixRelier(faitesAvant) {
  if (relier.faites.length > faitesAvant) sauver(exercice(etat));
  afficher();
  if (!relier.rate) return;
  const rate = relier.rate;
  setTimeout(() => { if (relier?.rate === rate) { relier = apresErreurRelier(relier); afficher(); } }, 900);
}

function ouvrirRevision() {
  const ids = idsTrouves(etat);
  rev = { file: cartesDuJour(etat.revision, ids, aujourdhui()), total: ids.length, verso: false, sues: 0, aRevoir: 0, remis: new Set() };
}

// Grade fermé tapé dans l'adresse (ou ancien lien) : retour à l'accueil avec un message.
function refuser() { prevenir(FERME); history.replaceState(null, '', '#/'); return accueil(); }
const accueil = () => proteger("L'accueil", () => ecranAccueil({ etat, aujourdhui: aujourdhui(), panne }));

function afficher() {
  const [, ecran = '', param] = location.hash.replace(/^#/, '').split('/');
  const grade = ['jeu', 'grade', 'examen', 'poomsae'].includes(ecran) && param;
  let html;
  if (grade && NIVEAUX.some(n => n.id === param) && !estOuvert(etat, param)) html = refuser();
  else if (ecran === 'parcours' || ecran === 'niveaux' || ((ecran === 'examen' || ecran === 'poomsae') && !param)) html = proteger('Le parcours', () => ecranParcours(etat, param));
  else if (ecran === 'grade' && NIVEAUX.some(n => n.id === param)) html = proteger('Le grade', () => ecranGrade(etat, param));
  else if (ecran === 'sceaux') html = proteger('Mes sceaux', () => ecranSceaux(etat));
  else if (ecran === 'jeu' && ouvrirNiveau(param)) html = proteger('La partie', () => ecranJeu(session));
  else if (ecran === 'examen' && fete?.id === param && qcm?.cle === `examen/${param}`) html = proteger('La ceinture gagnée', () => ecranCeintureGagnee(fete));
  else if (ecran === 'vocabulaire' && !param) html = proteger('Le vocabulaire', () => ecranChoixVocabulaire());
  else if ((ecran === 'examen' || ecran === 'vocabulaire') && ouvrirQcm(ecran, param)) html = proteger('Le questionnaire', () => ecranQcm(ouvrirQcm(ecran, param)));
  else if (ecran === 'poomsae' && ouvrirOrdre(param)) html = proteger('Le poomsae', () => ecranOrdre(ordre.o, ordre.choix));
  else if (ecran === 'apropos') html = proteger('La page À propos', () => ecranAPropos(versionAppli));
  else if (ecran === 'revision' && param === 'cartes') { if (!rev) ouvrirRevision(); html = proteger('La révision', () => ecranRevision(rev)); }
  else if (ecran === 'revision') html = proteger('Le menu Réviser', () => ecranChoixRevision({ cartes: cartesDuJour(etat.revision, idsTrouves(etat), aujourdhui()).length, trouves: idsTrouves(etat).length }));
  else if (ecran === 'relier') { if (relier === null) ouvrirRelier(); html = proteger('Le jeu Relier', () => ecranRelier(relier)); }
  else html = accueil();
  app.innerHTML = html;
}

// Fin d'un questionnaire : l'examen enregistre la note ; un examen réussi pour la 1re fois montre la ceinture gagnée.
function finirQcm() {
  const [type, id] = qcm.cle.split('/');
  if (type !== 'examen') return;
  const { bonnes, total, reussi } = resultat(qcm.q);
  const deja = examenReussi(etat, id);
  const fin = sauver(noterExamen(etat, id, bonnes, total), { annoncer: false });
  const nouveaux = [...(qcm.sceaux ?? []), ...fin];
  if (reussi && !deja) fete = { id, bonnes, total, nouveaux };
  else if (nouveaux.length) prevenir(`Nouveau sceau : ${nouveaux.map(x => x.titre).join(', ')}`);
}

const actions = {
  aller: el => { if (el.dataset.vers === '#/revision/cartes') rev = null; if (el.dataset.vers === '#/relier') relier = null; fete = null; if (el.dataset.vers.startsWith('#/examen/') && qcm && qcmFini(qcm.q)) qcm = null; if (location.hash !== el.dataset.vers) history.pushState(null, '', el.dataset.vers); afficher(); },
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
    if (session.index >= session.liste.length - 1) { const n = session.niveauId; session = null; location.hash = `#/grade/${n}`; return; }
    session.index++; nouvellePartie(); afficher();
  },
  choix: el => {
    const avant = qcm.q.bonnes;
    qcm.q = choisir(qcm.q, qcm.q.questions[qcm.q.index].choix[Number(el.dataset.i)]);
    if (qcm.q.bonnes > avant) {
      const examen = qcm.cle.startsWith('examen/'); // pendant l'examen, les sceaux sont gardés pour la fin
      const nouveaux = sauver(exercice(etat), { annoncer: !examen });
      if (examen) qcm.sceaux = [...(qcm.sceaux ?? []), ...nouveaux];
    }
    afficher();
  },
  qsuivante: () => { qcm.q = suivante(qcm.q); if (qcmFini(qcm.q)) finirQcm(); afficher(); window.scrollTo(0, 0); },
  recommencer: () => { qcm = null; fete = null; afficher(); },
  ferme: el => prevenir(`Réussis l'examen du ${el.dataset.avant} pour ouvrir ce grade.`),
  ordre: el => {
    const avant = ordre.o.etape;
    ordre.o = choisirOrdre(ordre.o, ordre.choix[Number(el.dataset.i)]);
    if (ordre.o.etape !== avant && ordre.o.etape < ordre.o.poomsae.mouvements.length) ordre.choix = choixOrdre(ordre.o);
    if (ordre.o.etape !== avant && ordreFini(ordre.o)) sauver(exercice(noterPoomsae(etat, ordre.id, ordre.o.erreurs)));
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
  rmot: el => { const n = relier.faites.length; relier = choisirMot(relier, el.dataset.id); apresChoixRelier(n); },
  rimage: el => { const n = relier.faites.length; relier = choisirImage(relier, relier.droite[Number(el.dataset.i)]); apresChoixRelier(n); },
  rejouer: () => { relier = null; afficher(); window.scrollTo(0, 0); },
  jesavais: () => noter(true),
  arevoir: () => noter(false),
};

function verifier() {
  const p = session.partie;
  if (!estComplet(p)) return afficher();
  if (estJuste(p)) {
    const mot = session.liste[session.index];
    sauver(exercice(marquerTrouve(etat, session.niveauId, mot.id)));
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
  sauver(exercice({ ...etat, revision: repondre(etat.revision, id, su, aujourdhui()), sues: etat.sues + (su ? 1 : 0) }));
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
  // Nouvelle version prête (le service worker prend la main) : on recharge une fois pour l'afficher tout de suite.
  // Pas au tout premier lancement (il n'y avait pas encore de service worker).
  const avaitUneVersion = !!navigator.serviceWorker.controller;
  let recharge = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (avaitUneVersion && !recharge) { recharge = true; location.reload(); }
  });
  navigator.serviceWorker.register('sw.js').catch(() => { /* hors ligne indisponible : l'appli marche quand même */ });
}
