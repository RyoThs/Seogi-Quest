// Ceinture dessinée avec ses vraies couleurs ; une ceinture à bande a une bande au milieu.
export const teinte = ([fond, bande]) => bande ? `linear-gradient(90deg, ${fond} 38%, ${bande} 38% 62%, ${fond} 62%)` : fond;
export const dessinCeinture = (couleurs, classe = 'ceinture') => `<span class="${classe}" style="background:${teinte(couleurs)}"></span>`;
