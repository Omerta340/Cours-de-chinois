// Bao en 3D : chaque .bao-fig est une pile de couches (derrière, Bao, cou, tête, flottants) à des profondeurs différentes.
// Il respire et se balance tout seul, et se tourne vers le doigt ou la souris ; le décor se décale en parallaxe.
// L'effet 4D : en penchant le téléphone (ou avec la souris), le décor de l'app, du jardin et du village se décale en
// profondeur (--px, --py), et les objets en relief (cartes, trophées, badges) pivotent, avec un reflet qui suit la lumière ;
// on les fait aussi tourner au doigt. Une boucle d'animation unique, jamais si l'animation est réduite.
import { settings, load, save } from './core.js';

let on = false, tx = 0, ty = 0, cx = 0, cy = 0, souris = false;
// Inclinaison (−1 à 1) autour de la façon dont on tient le téléphone ; dx, dy : lissée, telle qu'affichée
let gx = 0, gy = 0, nb = null, ng = null, dx = 0, dy = 0, vu = '';
// L'objet en relief qu'on fait tourner au doigt, et le point touché (−1 à 1)
let tenu = null, hx = 0, hy = 0;
const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const borne = v => Math.max(-1, Math.min(1, v));
// Les objets en relief : même liste dans css/style.css (bloc « Objets en relief »)
const RELIEF = '.carte, .flash, .reward-card, .troph, .badge-grid .badge, .tr-card';

// iPhone : le gyroscope ne répond qu'avec l'autorisation, demandée pendant un toucher
const DOE = window.DeviceOrientationEvent;
export const inclinaisonAutorisable = typeof DOE?.requestPermission === 'function';
export const inclinaisonOk = () => load('inclinerOk', false);
export async function autoriserInclinaison() {
  let ok = false;
  try { ok = (await DOE.requestPermission()) === 'granted'; } catch { /* refusé ou hors d'un toucher */ }
  save('inclinerOk', ok);
  return ok;
}

function profondeur() {
  const px = dx.toFixed(3), py = dy.toFixed(3);
  for (const el of document.querySelectorAll('.decor, .garden-svg')) { el.style.setProperty('--px', px); el.style.setProperty('--py', py); }
  for (const el of document.querySelectorAll(RELIEF)) {
    // Tenu : le reflet est sous le doigt ; sinon la lumière vient d'en haut à gauche et glisse avec l'inclinaison
    const [ax, ay, k, ox, oy] = el === tenu ? [hx, hy, 16, 50, 50] : [dx, dy, 7, 30, 20];
    el.style.setProperty('--rlx', `${(-ay * k).toFixed(2)}deg`);
    el.style.setProperty('--rly', `${(ax * k).toFixed(2)}deg`);
    el.style.setProperty('--rgx', `${(ox + ax * 50).toFixed(1)}%`);
    el.style.setProperty('--rgy', `${(oy + ay * 50).toFixed(1)}%`);
  }
}

export function start3d() {
  if (on) return;
  on = true;
  const aim = e => { souris = e.pointerType === 'mouse'; tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; };
  const tourne = e => {
    if (!tenu) return;
    const r = tenu.getBoundingClientRect();
    hx = borne(((e.clientX - r.left) / r.width - 0.5) * 2); hy = borne(((e.clientY - r.top) / r.height - 0.5) * 2);
  };
  const lache = () => { tx = ty = 0; tenu = null; vu = ''; };
  addEventListener('pointermove', e => { aim(e); tourne(e); }, { passive: true });
  addEventListener('pointerdown', e => { aim(e); tenu = e.target.closest?.(RELIEF) || null; tourne(e); }, { passive: true });
  addEventListener('pointerup', lache, { passive: true });
  addEventListener('pointercancel', lache, { passive: true });
  addEventListener('deviceorientation', e => {
    if (e.beta == null || settings.incliner === false) { gx = gy = 0; return; }
    // La position de repos suit lentement la main : seuls les mouvements du téléphone comptent
    nb ??= e.beta; ng ??= e.gamma;
    nb += (e.beta - nb) * 0.006; ng += (e.gamma - ng) * 0.006;
    gx = borne((e.gamma - ng) / 14); gy = borne((e.beta - nb) / 14);
  }, { passive: true });
  // Autorisation déjà donnée : on la redemande en silence au premier toucher (l'iPhone l'exige à chaque lancement)
  if (inclinaisonAutorisable && inclinaisonOk()) addEventListener('click', () => DOE.requestPermission().catch(() => {}), { once: true, capture: true });
  const tick = t => {
    if (!document.hidden && !reduit()) {
      const figs = document.querySelectorAll('.bao-3d');
      if (figs.length) {
        const ax = tx || ty ? tx : gx, ay = tx || ty ? ty : gy;
        cx += (ax - cx) * 0.08; cy += (ay - cy) * 0.08;
        const ry = Math.sin(t / 1700) * 9 + cx * 22, rx = Math.sin(t / 2300) * 3 - cy * 12, up = Math.sin(t / 1100) * 0.012;
        for (const f of figs) {
          f.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
          f.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
          f.style.setProperty('--up', `${up.toFixed(4)}em`);
          // Le regard (calque .bao-yeux de l'Accueil) suit le doigt, et flâne un peu tout seul
          f.style.setProperty('--gx', (cx + Math.sin(t / 3100) * 0.35).toFixed(2));
          f.style.setProperty('--gy', (cy + Math.sin(t / 4300) * 0.25).toFixed(2));
        }
      }
      // 4D : la souris sur ordinateur, sinon le gyroscope
      dx += ((souris ? tx : gx) - dx) * 0.1; dy += ((souris ? ty : gy) - dy) * 0.1;
      const cle = `${dx.toFixed(2)},${dy.toFixed(2)}`;
      if (cle !== vu || tenu) { vu = cle; profondeur(); }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
