// Les 17 niveaux du jeu : 8 ceintures de couleur (keup) puis 9 dans.
// Programme Kukkiwon / World Taekwondo, suivi par la FFTDA (à faire valider par un professeur).
// Couleur de la ceinture obtenue (Yoann, 2026-11-29) : 1 couleur, ou 2 pour une ceinture à bande.
export const NIVEAUX = [
  { id: 'k8', type: 'keup', nom: '8e keup', poomsae: 'Taegueug Il Jang', ceinture: 'Jaune', couleurs: ['#f2c230'] },
  { id: 'k7', type: 'keup', nom: '7e keup', poomsae: 'Taegueug I Jang', ceinture: 'Jaune bande verte', couleurs: ['#f2c230', '#2e8b4a'] },
  { id: 'k6', type: 'keup', nom: '6e keup', poomsae: 'Taegueug Sam Jang', ceinture: 'Verte', couleurs: ['#2e8b4a'] },
  { id: 'k5', type: 'keup', nom: '5e keup', poomsae: 'Taegueug Sa Jang', ceinture: 'Verte bande bleue', couleurs: ['#2e8b4a', '#2b5fa8'] },
  { id: 'k4', type: 'keup', nom: '4e keup', poomsae: 'Taegueug O Jang', ceinture: 'Bleue', couleurs: ['#2b5fa8'] },
  { id: 'k3', type: 'keup', nom: '3e keup', poomsae: 'Taegueug Youk Jang', ceinture: 'Bleue bande rouge', couleurs: ['#2b5fa8', '#c0262d'] },
  { id: 'k2', type: 'keup', nom: '2e keup', poomsae: 'Taegueug Tchil Jang', ceinture: 'Rouge', couleurs: ['#c0262d'] },
  { id: 'k1', type: 'keup', nom: '1er keup', poomsae: 'Taegueug Pal Jang', ceinture: 'Rouge bande noire', couleurs: ['#c0262d', '#1a1814'] },
  { id: 'd1', type: 'dan', nom: '1er dan', poomsae: 'Koryo', ceinture: 'Noire', couleurs: ['#1a1814'] },
  { id: 'd2', type: 'dan', nom: '2e dan', poomsae: 'Keumgang', ceinture: 'Noire', couleurs: ['#1a1814'] },
  { id: 'd3', type: 'dan', nom: '3e dan', poomsae: 'Taebaek', ceinture: 'Noire', couleurs: ['#1a1814'] },
  { id: 'd4', type: 'dan', nom: '4e dan', poomsae: 'Pyongwon', ceinture: 'Noire', couleurs: ['#1a1814'] },
  { id: 'd5', type: 'dan', nom: '5e dan', poomsae: 'Sipjin', ceinture: 'Noire', couleurs: ['#1a1814'] },
  { id: 'd6', type: 'dan', nom: '6e dan', poomsae: 'Jitae', ceinture: 'Noire', couleurs: ['#1a1814'] },
  { id: 'd7', type: 'dan', nom: '7e dan', poomsae: 'Tcheonkwon', ceinture: 'Noire', couleurs: ['#1a1814'] },
  { id: 'd8', type: 'dan', nom: '8e dan', poomsae: 'Hansou', ceinture: 'Noire', couleurs: ['#1a1814'] },
  { id: 'd9', type: 'dan', nom: '9e dan', poomsae: 'Ilyeo', ceinture: 'Noire', couleurs: ['#1a1814'] },
];
export const niveauParId = id => NIVEAUX.find(n => n.id === id);

// Passage de ceinture préparé par un niveau : de la ceinture d'avant (blanche au départ)
// vers la ceinture obtenue. Du 2e au 9e dan, on reste en noire : « de » vaut null.
const BLANCHE = { ceinture: 'Blanche', couleurs: ['#ffffff'] };
export function passage(id) {
  const i = NIVEAUX.findIndex(n => n.id === id);
  const { ceinture, couleurs } = NIVEAUX[i];
  const avant = i === 0 ? BLANCHE : { ceinture: NIVEAUX[i - 1].ceinture, couleurs: NIVEAUX[i - 1].couleurs };
  return { de: avant.ceinture === ceinture ? null : avant, vers: { ceinture, couleurs } };
}
export function textePassage(id) {
  const { de, vers } = passage(id);
  return de ? `${de.ceinture} → ${vers.ceinture.toLowerCase()}` : `Ceinture ${vers.ceinture.toLowerCase()}`;
}
