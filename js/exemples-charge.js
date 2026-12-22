// Les phrases d'exemple (js/exemples.js : gros fichier) ne se chargent qu'à la première fiche de mot, recherche ou examen
let m = null, p = null;
export const chargeExemples = () => p ||= import('./exemples.js').then(x => (m = x), () => (p = null));
// { h, py, fr }, null s'il n'y en a pas, undefined tant que le fichier n'est pas chargé
export const exampleOf = hanzi => m?.exampleOf(hanzi);
export const allExamples = () => m?.allExamples();
