// Fluidité des scènes plein écran (jardin, village) : si l'appareil n'arrive pas à suivre, les mouvements du décor s'arrêtent
// (css/style.css, [data-allege]). Niveau 1 : herbes, nuages, reflets, fumées. Niveau 2 : tout sauf les personnages.
import { load, save, toast } from './core.js';
import { today } from './store.js';
import { tx } from './i18n.js';

// Millisecondes par image. Le mode économie d'énergie de l'iPhone donne 33 ms réguliers : ce n'est pas une saccade.
const LENT = 38;
const mediane = a => [...a].sort((x, y) => x - y)[a.length >> 1];
export const saccade = dts => { const m = mediane(dts); return m > LENT || dts.filter(d => d > 2 * m + 4).length > dts.length * 0.15; };

let niveau = 0, enCours = false;
export function surveille(scene) {
  const vu = load('allege', null);
  niveau = vu && today() - vu.d < 7 ? vu.n : 0; // nouvel essai chaque semaine
  document.documentElement.dataset.allege = niveau;
  if (enCours) return;
  enCours = true;
  let avant = 0, dts = [], suite = 0, debut = 0;
  requestAnimationFrame(function image(t) {
    if (!scene.isConnected || niveau >= 2) { enCours = false; return; }
    requestAnimationFrame(image);
    const dt = t - avant;
    avant = t;
    if (dt > 1000) { debut = t; dts = []; return; } // app en arrière-plan, ou scène qui s'ouvre
    if (t - debut < 1500) return;
    dts.push(dt);
    if (dts.reduce((s, x) => s + x, 0) < 2000) return;
    suite = saccade(dts) ? suite + 1 : 0;
    dts = [];
    if (suite < 2) return;
    suite = 0; debut = t;
    save('allege', { n: ++niveau, d: today() });
    document.documentElement.dataset.allege = niveau;
    if (niveau === 1) toast(tx('Décor allégé pour rester fluide.'));
  });
}
