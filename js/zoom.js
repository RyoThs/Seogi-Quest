// Bloque le zoom (demandé par Yoann le 2026-12-01) : l'iPhone ignore souvent « user-scalable=no »,
// on bloque donc aussi le pincement à deux doigts. Le défilement à un doigt reste possible.
export function bloquerZoom(doc = document) {
  const annuler = e => e.preventDefault();
  doc.addEventListener('gesturestart', annuler);   // pincement (Safari iPhone)
  doc.addEventListener('gesturechange', annuler);
  doc.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
}
