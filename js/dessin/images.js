// Choisit les images d'un mot : photos du mannequin si elles existent, sinon les dessins.
import { aDesPhotos } from '../donnees/photos.js';
import { quatreVues } from './vues.js';

// Le texte alternatif ne doit jamais donner la réponse du jeu.
const photo = (id, n) => `<img src="images/mots/${id}-${n}.jpg" alt="Image ${n} sur 4" width="600" height="600" decoding="async">`;

export const vuesDuMot = mot => aDesPhotos(mot.id) ? [1, 2, 3, 4].map(n => photo(mot.id, n)) : quatreVues(mot);
export const imagePrincipaleDuMot = mot => vuesDuMot(mot)[0];
// Une seule image (jeu Relier) avec un texte alternatif choisi (« Image 2 sur 5 »), jamais la réponse.
export const vignetteDuMot = (mot, alt) => aDesPhotos(mot.id)
  ? `<img src="images/mots/${mot.id}-1.jpg" alt="${alt}" width="600" height="600" decoding="async">`
  : quatreVues(mot)[0];
