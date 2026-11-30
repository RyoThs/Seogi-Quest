# Parcours de grade et sceaux — plan

> Exécution : native (Claude), TDD, consigne de Yoann « envoie le code et fusionne ».

**Goal:** passage de grade en 3 épreuves, ceintures verrouillées, entraînement du jour et sceaux.
**Architecture:** logique pure dans `js/logique/` (testée avec `node --test`), écrans dans `js/ui/`, `app.js` branche les actions et enregistre. Les sceaux gagnés sont stockés ; les étapes et les verrous sont calculés.
**Spec:** `docs/superpowers/specs/2026-11-30-parcours-et-sceaux-design.md`

## Global Constraints
- Pas de pièces, d'étoiles, d'émoji ; style Dojang. Chaque écran via `proteger()`. État lu via `reparerEtat()`.
- Nouveau fichier → `FICHIERS` de `sw.js` ; VERSION `seogi-quest-v0.5.0`, `?v=0.5.0`.

## Review Focus
- Joueur actuel (mots trouvés, aucun examen) : ses grades commencés restent ouverts → test `estOuvert` sur état ancien.
- Données abîmées dans le téléphone (examens = "abc", sceaux = []) → `reparerEtat` les ignore.
- Changement de jour/semaine (dimanche → lundi, 31 → 1er) → test `semaine` et `compterExercice`.
- Adresse d'un grade verrouillé tapée à la main (`#/jeu/k6`) → retour accueil + message.
- Grade sans poomsae saisi (k6) → étape ② absente, « Continuer » mène à l'examen.

### Task 1 : état étendu (`js/logique/progression.js`)
`etatVide()` ajoute `examens:{}, poomsae:{}, jours:[], jour:{date:null,fait:0}, objectifs:0, sues:0, sceaux:{}` ; `reparerEtat` les valide. Tests dans `progression.test.js`.

### Task 2 : parcours (`js/logique/parcours.js`)
`examenReussi(etat,id)`, `estOuvert(etat,id)`, `etapesDuGrade(etat,id) → [{id:'mots'|'poomsae'|'examen', fait, vers, titre}]`, `prochaineEtape(etat,id)`, `gradeCourant(etat)`, `noterExamen(etat,id,note)`, `noterPoomsae(etat,id,erreurs)`. Tests `parcours.test.js`.

### Task 3 : entraînement du jour (`js/logique/jour.js`)
`OBJECTIF_JOUR=5`, `compterExercice(etat, date)` (incrémente `jour.fait`, ajoute la date à `jours` (14 max), `objectifs+1` quand on atteint 5), `faitAujourdhui(etat,date)`, `semaine(jours,date) → 7 × {lettre, fait, aujourdhui}` du lundi au dimanche. Tests `jour.test.js`.

### Task 4 : sceaux (`js/logique/sceaux.js`)
`SCEAUX` (15), `nouveauxSceaux(etat) → ids`, `donnerSceaux(etat,date) → {etat, nouveaux}`, `prochainSceau(etat) → {sceau, fait, total}`. Tests `sceaux.test.js`.

### Task 5 : écrans + branchement
`ui/accueil.js` (jour + carte grade), `ui/grade.js` (carte des 3 épreuves, écran `#/grade/id`, écran ceinture gagnée), `ui/parcours.js` (remplace niveaux), `ui/sceaux.js`. `app.js` : routes, verrou, comptage, sceaux, fin d'examen. CSS. e2e mis à jour + nouveaux essais (iPhone 13, SE, Pixel 7, hors ligne, panne).
