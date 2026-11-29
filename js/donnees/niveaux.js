// Les 17 niveaux du jeu : 8 ceintures de couleur (keup) puis 9 dans.
// Programme Kukkiwon / World Taekwondo, suivi par la FFTDA (à faire valider par un professeur).
export const NIVEAUX = [
  { id: 'k8', type: 'keup', nom: '8e keup', poomsae: 'Taegueug Il Jang', ceinture: 'Blanche → jaune', couleurs: ['#ffffff', '#f2c230'] },
  { id: 'k7', type: 'keup', nom: '7e keup', poomsae: 'Taegueug I Jang', masque: true },
  { id: 'k6', type: 'keup', nom: '6e keup', poomsae: 'Taegueug Sam Jang', masque: true },
  { id: 'k5', type: 'keup', nom: '5e keup', poomsae: 'Taegueug Sa Jang', masque: true },
  { id: 'k4', type: 'keup', nom: '4e keup', poomsae: 'Taegueug O Jang', masque: true },
  { id: 'k3', type: 'keup', nom: '3e keup', poomsae: 'Taegueug Youk Jang', masque: true },
  { id: 'k2', type: 'keup', nom: '2e keup', poomsae: 'Taegueug Tchil Jang', masque: true },
  { id: 'k1', type: 'keup', nom: '1er keup', poomsae: 'Taegueug Pal Jang', masque: true },
  { id: 'd1', type: 'dan', nom: '1er dan', poomsae: 'Koryo' },
  { id: 'd2', type: 'dan', nom: '2e dan', poomsae: 'Keumgang' },
  { id: 'd3', type: 'dan', nom: '3e dan', poomsae: 'Taebaek' },
  { id: 'd4', type: 'dan', nom: '4e dan', poomsae: 'Pyongwon' },
  { id: 'd5', type: 'dan', nom: '5e dan', poomsae: 'Sipjin' },
  { id: 'd6', type: 'dan', nom: '6e dan', poomsae: 'Jitae' },
  { id: 'd7', type: 'dan', nom: '7e dan', poomsae: 'Tcheonkwon' },
  { id: 'd8', type: 'dan', nom: '8e dan', poomsae: 'Hansou' },
  { id: 'd9', type: 'dan', nom: '9e dan', poomsae: 'Ilyeo' },
];
// Demandé par Yoann (2026-11-29) : pour passer de blanche à jaune, seul le 8e keup compte,
// puis on passe aux dans. Les 7e → 1er keup restent dans les données (masque) pour pouvoir revenir.
export const NIVEAUX_JOUABLES = NIVEAUX.filter(n => !n.masque);
export const niveauParId = id => NIVEAUX.find(n => n.id === id);
