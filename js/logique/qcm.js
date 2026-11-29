// Questionnaire à 4 choix (mode Examen et Vocabulaire). Logique pure : chaque fonction
// renvoie un NOUVEL état. Un élément = { id, reponse, ... } ; la page affiche la question.

const melanger = (liste, hasard) => {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
};

export function creerQcm(elements, { nombre = 10, reserve = [], hasard = Math.random } = {}) {
  const toutes = [...new Set([...elements.map(e => e.reponse), ...reserve])];
  const questions = melanger(elements, hasard).slice(0, nombre).map(item => {
    const mauvaises = melanger(toutes.filter(r => r !== item.reponse), hasard).slice(0, 3);
    return { item, choix: melanger([item.reponse, ...mauvaises], hasard) };
  });
  return { questions, index: 0, bonnes: 0, reponse: null };
}

export function choisir(q, choix) {
  if (q.reponse !== null || qcmFini(q)) return q;
  const juste = choix === q.questions[q.index].item.reponse;
  return { ...q, reponse: choix, bonnes: q.bonnes + (juste ? 1 : 0) };
}

export const suivante = q => ({ ...q, index: q.index + 1, reponse: null });
export const qcmFini = q => q.index >= q.questions.length;
export const resultat = q => ({ bonnes: q.bonnes, total: q.questions.length, reussi: q.bonnes >= Math.ceil(q.questions.length * 0.8) });

// Mots d'un examen : ceux du niveau, complétés par les niveaux précédents (les plus proches d'abord).
export function examenDuNiveau(niveaux, mots, id, nombre = 10) {
  const i = niveaux.findIndex(n => n.id === id);
  const liste = [];
  for (let k = i; k >= 0 && liste.length < nombre; k--)
    liste.push(...mots.filter(m => m.niveau === niveaux[k].id).slice(0, nombre - liste.length));
  return liste;
}

// Mauvais choix possibles d'un examen : les mots du niveau et des niveaux d'avant.
export function reserveExamen(niveaux, mots, id) {
  const ids = niveaux.slice(0, niveaux.findIndex(n => n.id === id) + 1).map(n => n.id);
  return mots.filter(m => ids.includes(m.niveau)).map(m => m.mot);
}
