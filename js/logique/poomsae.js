// Jeu « Poomsae dans l'ordre » : trouver le mouvement suivant parmi 3 choix.
export const creerOrdre = poomsae => ({ poomsae, etape: 0, erreurs: 0, rate: null });
export const ordreFini = o => o.etape >= o.poomsae.mouvements.length;

// 3 choix différents : le bon mouvement + 2 autres mouvements du même poomsae.
export function choixOrdre(o, hasard = Math.random) {
  const bon = o.poomsae.mouvements[o.etape];
  const autres = [...new Set(o.poomsae.mouvements)].filter(m => m !== bon);
  const pris = [];
  while (pris.length < 2 && autres.length) pris.push(autres.splice(Math.floor(hasard() * autres.length), 1)[0]);
  const choix = [bon, ...pris];
  for (let i = choix.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [choix[i], choix[j]] = [choix[j], choix[i]]; }
  return choix;
}

export function choisirOrdre(o, mouvement) {
  if (ordreFini(o)) return o;
  if (mouvement === o.poomsae.mouvements[o.etape]) return { ...o, etape: o.etape + 1, rate: null };
  return { ...o, erreurs: o.erreurs + 1, rate: mouvement };
}
