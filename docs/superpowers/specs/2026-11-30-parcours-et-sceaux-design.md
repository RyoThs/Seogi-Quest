# Parcours de grade et sceaux (v0.5.0)

## Pourquoi
Yoann trouve l'appli pas assez simple ni logique : six boutons de même poids sur l'accueil, un même grade éparpillé dans trois menus (Niveaux, Examen, Poomsae), 17 grades affichés d'un coup. Il veut aussi de la gamification. Maquettes validées le 2026-11-30 (« ok »).

## Objectifs
- Un grade = une étape en 3 épreuves dans l'ordre : ① les mots, ② l'ordre du poomsae (sautée si le poomsae n'est pas encore saisi), ③ l'examen (8/10).
- Accueil : carte « Entraînement du jour » (anneau 5 exercices + semaine L→D), carte du grade en cours avec ses 3 épreuves, « Continuer · <prochaine épreuve> », « Réviser », liens Parcours · Mes sceaux · Vocabulaire · À propos.
- « Mon parcours » remplace « Niveaux » : chemin des ceintures (blanche ✓, gagnées ✓, la mienne en avant, suivantes grisées) ; les 9 dans regroupés sur une ligne qui ouvre leur liste.
- Ceintures verrouillées : le grade suivant s'ouvre quand l'examen du grade est réussi.
- 15 sceaux à collectionner (7 sceaux d'exploits + 8 sceaux de ceinture), écran « Mes sceaux » avec « Prochain sceau ».
- Après un examen réussi : écran « Ceinture X gagnée », nouveaux sceaux, bouton « Commencer le <grade suivant> ».

## Non-objectifs / interdits
- Pas de pièces, pas d'étoiles, pas d'émoji (règle du dépôt). Pas de classement entre joueurs, pas de compte.
- Ne pas perdre la progression des joueurs actuels.

## Approches considérées
1. **Parcours en étapes avec verrouillage (choisie)** : logique de passage de grade du dojang ; demande de stocker les résultats d'examen et de poomsae.
2. Garder les menus actuels et seulement épurer l'accueil : moins de travail mais l'éparpillement reste.
3. Tout libre (aucun verrou) : pratique pour un élève déjà gradé, mais moins motivant. Yoann a choisi le verrou.

## Décisions (Claude, validées par le « ok »)
- Objectif du jour : 5 exercices = mot trouvé, carte révisée ou bonne réponse à un questionnaire.
- Un grade est ouvert si c'est le premier, si l'examen du grade d'avant est réussi, **ou s'il contient déjà des mots trouvés** (les joueurs actuels gardent leur accès).
- Épreuve poomsae réussie = poomsae terminé (les erreurs sont permises ; « sans faute » donne un sceau).
- Les sceaux gagnés sont enregistrés (un sceau ne se perd jamais, même si la série retombe).
- Sceaux d'exploit, avec les nombres coréens du vocabulaire du club : 하나 premier mot ; 셋 3 jours de suite ; 일곱 7 jours de suite ; 다섯 5 entraînements du jour réussis ; 여덟 8 cartes « Je savais » ; 열 examen à 10/10 ; 품새 poomsae sans faute. Sceaux de ceinture : 띠, à la couleur de la ceinture. Le coréen des sceaux va sur la fiche du professeur.
- Données ajoutées à l'état (toutes réparées par `reparerEtat`) : `examens {id: meilleure note}`, `poomsae {id: moins d'erreurs}`, `jours [dates d'entraînement, 14 dernières]`, `jour {date, fait}`, `objectifs` (nombre de jours où l'objectif est atteint), `sues` (cartes « Je savais »), `sceaux {id: date}`.
- Adresses : `#/parcours`, `#/parcours/dan`, `#/grade/<id>`, `#/sceaux` ; `#/niveaux` mène au parcours ; les menus `#/examen` et `#/poomsae` sans grade mènent au parcours.

## Laissé au constructeur
Mise en page fine, textes courts, découpage en fichiers (un sujet = un fichier), tests.
