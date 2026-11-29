// Mots qui ont les 4 photos du mannequin anatomique (images/mots/<id>-1..4.jpg).
// Depuis la v0.4.0, tous les mots ont leurs photos (les dessins restent en secours).
export const PHOTOS = [
  'naranhi', 'apseogi', 'apkubi', 'araemakki', 'momtongmakki', 'jireugi', 'apchagi',
  'olgulmakki', 'olguljireugi', 'moa',
  'dwitkubi', 'sonnalmakki', 'sonnalchigi',
  'yeopchagi', 'pyeonsonkkeut', 'deungjumeok',
  'palkup', 'mejumeok', 'dwikkoa',
  'dollyeo', 'bakkatmakki',
  'beom', 'juchum', 'batangson', 'kawi', 'mureupchigi',
  'twioapchagi', 'oesanteul',
  'kodureo', 'kaljaebi', 'mureupkkeokki',
  'hakdari', 'keumgangmakki', 'santeul', 'hecho', 'jebipum', 'gyeopson', 'naeryeo', 'mireo',
  'bandal', 'dwitchagi', 'nalgae', 'taesan', 'huryeo', 'dwihuryeo', 'twioyeop',
];
const ENSEMBLE = new Set(PHOTOS);
export const aDesPhotos = id => ENSEMBLE.has(id);
export const fichiersPhotos = () => PHOTOS.flatMap(id => [1, 2, 3, 4].map(n => `images/mots/${id}-${n}.jpg`));
