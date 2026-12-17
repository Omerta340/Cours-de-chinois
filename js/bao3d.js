// Bao en 3D : chaque .bao-fig est une pile de couches (derrière, Bao, cou, tête, flottants) à des profondeurs différentes.
// Il respire et se balance tout seul, et se tourne vers le doigt ou la souris ; le décor se décale en parallaxe.
// Une boucle d'animation unique ne tourne que si un Bao est à l'écran, et jamais si l'animation est réduite.
let on = false, tx = 0, ty = 0, cx = 0, cy = 0;
const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function start3d() {
  if (on) return;
  on = true;
  const aim = e => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; };
  addEventListener('pointermove', aim, { passive: true });
  addEventListener('pointerdown', aim, { passive: true });
  addEventListener('pointerup', () => { tx = ty = 0; }, { passive: true });
  // Gyroscope : sur iPhone, seulement si l'autorisation est déjà donnée (aucune demande ici)
  addEventListener('deviceorientation', e => { if (e.gamma != null && !tx && !ty) { tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 40)); } }, { passive: true });
  const tick = t => {
    // L'ombre au sol suit les sauts de Bao : plus il monte, plus elle rétrécit et pâlit
    if (!document.hidden && !reduit()) for (const c of document.querySelectorAll('.bao-cel')) {
      const p = c.querySelector(':scope > .panda'), o = c.querySelector(':scope > .bao-ombre');
      if (!p || !o || !p.getAnimations().length) continue;
      const tr = getComputedStyle(p).transform, h = p.offsetHeight || 1;
      const haut = tr === 'none' ? 0 : Math.max(0, -new DOMMatrixReadOnly(tr).m42) / h;
      o.style.setProperty('--os', Math.max(0.45, 1 - haut * 1.6).toFixed(3));
      o.style.setProperty('--oo', Math.max(0.25, 1 - haut * 2).toFixed(3));
    }
    const figs = document.querySelectorAll('.bao-3d');
    if (figs.length && !document.hidden && !reduit()) {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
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
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
