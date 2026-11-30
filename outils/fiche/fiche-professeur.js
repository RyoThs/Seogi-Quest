// Fiche à faire relire par un professeur : tous les niveaux et tous les mots du jeu,
// avec une colonne vide « Correction ». Générée depuis les données de l'appli.
import { textePassage } from '../../js/donnees/niveaux.js';

export function ficheProfesseur(niveaux, mots, poomsae = [], vocabulaire = [], sceaux = []) {
  const lignes = [
    '# Seogi Quest · fiche à faire relire',
    '',
    'Merci de corriger l\'écriture des mots, leur sens ou la couleur de ceinture dans la colonne « Correction ».',
    '',
  ];
  for (const n of niveaux) {
    lignes.push(`## ${n.nom} · ${textePassage(n.id)} · ${n.poomsae}`, '',
      '| Mot dans le jeu | Hangeul | Sens | Correction |', '|---|---|---|---|');
    for (const m of mots.filter(x => x.niveau === n.id)) lignes.push(`| ${m.mot} | ${m.hangul} | ${m.fr} |  |`);
    lignes.push('');
  }
  for (const p of poomsae) {
    lignes.push(`## Ordre · ${p.nom}`, '', '| N° | Mouvement | Correction |', '|---|---|---|');
    p.mouvements.forEach((m, i) => lignes.push(`| ${i + 1} | ${m} |  |`));
    lignes.push('');
  }
  for (const c of vocabulaire) {
    lignes.push(`## Vocabulaire · ${c.titre}`, '', '| Mot dans le jeu | Hangeul | Sens | Correction |', '|---|---|---|---|');
    for (const m of c.mots) lignes.push(`| ${m.mot} | ${m.hangul} | ${m.fr} |  |`);
    lignes.push('');
  }
  if (sceaux.length) {
    lignes.push('## Sceaux à collectionner (coréen écrit sur chaque sceau)', '', '| Hangeul | Sens | Sceaux | Correction |', '|---|---|---|---|');
    for (const coreen of [...new Set(sceaux.map(s => s.coreen))]) {
      const memes = sceaux.filter(s => s.coreen === coreen);
      lignes.push(`| ${coreen} | ${memes[0].sens} | ${memes.map(s => s.titre).join(', ')} |  |`);
    }
    lignes.push('');
  }
  return lignes.join('\n');
}
