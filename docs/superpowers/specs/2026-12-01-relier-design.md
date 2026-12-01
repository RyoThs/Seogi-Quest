# Jeu « Relier » (v0.6.0)

## Pourquoi
Yoann a envoyé un exemple de jeu « relie chaque mot à l'image qui lui correspond » (site pour enfants, images et textes protégés : on ne reprend que le principe). Deux maquettes montrées le 2026-12-01 : A (simple) et B (grandes photos, chrono, modes). **Yoann a choisi A.**

## Ce qu'on construit
- « Réviser » devient un petit menu : **Cartes** (le jeu actuel) et **Relier**. Sans mot trouvé : le message actuel « Trouve d'abord des mots ».
- **Relier** : 5 mots trouvés tirés au hasard ; mots à gauche, leurs photos à droite dans un autre ordre. On touche un mot puis une image (ou l'inverse).
  - Juste : trait vert, mot et image en vert, compte pour l'entraînement du jour.
  - Faux : trait rouge en pointillés + « Pas celle-là, réessaie. », effacé après 0,9 s ; une erreur comptée.
- Fin : « 5 / 5 », erreurs (« Sans erreur » ou « N erreurs »), rappel des 5 mots (photo, mot, sens), « Rejouer avec 5 autres mots », « Retour ».
- Il faut au moins 3 mots trouvés ; entre 3 et 4, la partie se joue avec ces mots.

## Non-objectifs
Pas de chrono, de record ni de modes (maquette B écartée par Yoann). Pas d'épreuve de grade en plus (choix par défaut accepté : « Réviser » seulement).

## Décisions (Claude)
- Toucher plutôt que glisser (plus fiable sur petit écran).
- Le texte des images ne donne jamais la réponse (« Image 1 sur 5 »…).
- Adresses : `#/revision` (menu), `#/revision/cartes`, `#/relier`.
- Logique pure dans `js/logique/relier.js`, écran dans `js/ui/relier.js`.
