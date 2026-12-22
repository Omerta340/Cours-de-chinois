// Les mascottes à l'écran : leur regard suit le doigt ou la souris, et l'ombre au sol suit leurs sauts.
// Une boucle d'animation unique, qui ne fait rien sans mascotte à l'écran, ni si l'animation est réduite. Le reste de leurs gestes est en CSS.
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
    // Une fiche ouverte cache l'écran : on ne bouge que les yeux de la fiche
    const iris = (document.querySelector('.sheet.open') || document).querySelectorAll('.bao-3d:not(.mini) pt-g.p-iris');
    if (iris.length && !document.hidden && !reduit()) {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      // en suivant le doigt, ou en flânant un peu quand rien ne bouge
      const vers = `${((cx + Math.sin(t / 3100) * 0.35) * 9).toFixed(1)}% ${((cy + Math.sin(t / 4300) * 0.25) * 7).toFixed(1)}%`;
      for (const e of iris) e.style.translate = vers;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
