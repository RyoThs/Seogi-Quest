// Prononciation : choisir une voix coréenne parmi celles du téléphone (aucune = null).
export const choisirVoix = voix => (voix ?? []).find(v => /^ko([-_]|$)/i.test(v.lang)) ?? null;
