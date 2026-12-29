// Ce que partagent les images en mouvement (villes : js/villes-vives.js ; récits, légendes et plats : js/recits-vifs.js) :
// lumières, oiseaux, et le moteur : une seule boucle, qui ne dessine que les scènes visibles et s'arrête quand il n'y en a plus.
const { sin, cos, PI, max, min, abs, round } = Math;
export const mod = (a, n) => ((a % n) + n) % n, borne = v => max(0, min(1, v));
export const h = i => mod(sin(i * 127.1 + 11.7) * 43758.5453, 1); // un hasard fixe par numéro
export const vent = (t, x = 0) => 0.5 * sin(t * 0.7 - x * 0.02) + 0.3 * sin(t * 1.7 - x * 0.05) + 0.2 * sin(t * 0.23);


/* ---------- Petites images de lumière, fabriquées une fois ---------- */
export const toile = (w, hh) => { const c = document.createElement('canvas'); c.width = max(1, round(w)); c.height = max(1, round(hh)); return [c, c.getContext('2d')]; };
const garde = new Map();
export const une = (k, f) => { if (!garde.has(k)) garde.set(k, f()); return garde.get(k); };
export const lueur = c => une(c, () => { const [k, g] = toile(128, 128), d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, `rgba(${c},1)`); d.addColorStop(0.18, `rgba(${c},.55)`); d.addColorStop(0.5, `rgba(${c},.16)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(0, 0, 128, 128); return k; });
export const CHAUD = '255,196,104', BLANC = '255,255,255', ROUGE = '255,70,50';
export const halo = (g, c, x, y, r, a) => { if (a <= 0.01) return; g.globalCompositeOperation = 'lighter'; g.globalAlpha = min(1, a); g.drawImage(lueur(c), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
// Un oiseau vu de loin : deux ailes effilées qui battent, un petit corps
export function oiseau(g, x, y, s, a, c, sens = 1, bout = 0) {
  const e = 6.4 * s, hy = -a * 3.6 * s, m = -a * 1.2 * s - 1.1 * s;
  g.fillStyle = c; g.beginPath(); g.moveTo(x - e, y + hy); g.quadraticCurveTo(x - e * 0.5, y + m - 0.9 * s, x, y - 0.5 * s); g.quadraticCurveTo(x + e * 0.5, y + m - 0.9 * s, x + e, y + hy);
  g.quadraticCurveTo(x + e * 0.45, y + m + 0.9 * s, x, y + 0.9 * s); g.quadraticCurveTo(x - e * 0.45, y + m + 0.9 * s, x - e, y + hy); g.fill();
  g.beginPath(); g.ellipse(x + 0.5 * s * sens, y + 0.1 * s, 1.9 * s, 0.75 * s, 0.1 * sens, 0, 7); g.fill();
  if (bout) { g.strokeStyle = bout; g.lineWidth = 0.7 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - e, y + hy); g.lineTo(x - e * 0.82, y + hy + (m - hy) * 0.3); g.moveTo(x + e, y + hy); g.lineTo(x + e * 0.82, y + hy + (m - hy) * 0.3); g.stroke(); }
}
export const bat = (t, i) => { const c = mod(t * 0.23 + h(i), 1); return c < 0.62 ? sin(t * 9 + i * 2) : 0.25 + 0.12 * sin(t * 1.5 + i); }; // quelques coups d'aile, puis il plane

// Un banc de brume qui se répète sans couture (large de 360 unités)
export const banc = () => une('banc', () => {
  const [k, g] = toile(720, 128);
  for (let i = 0; i < 90; i++) { const x = h(i) * 720, r = 26 + h(i + 200) * 62, y = 64 + (h(i + 400) - 0.5) * (118 - r); g.globalAlpha = 0.05 + 0.1 * h(i + 600); for (const X of [x - 720, x, x + 720]) g.drawImage(lueur(BLANC), X - r * 1.7, y - r * 0.55, r * 3.4, r * 1.1); }
  return k;
});
// Une feuille ou un pétale qui tombe en tournoyant
export const chute = (S, n, C, o, f) => { const { g, t } = S; for (let i = 0; i < n; i++) { const p = mod(h(i) + t * (0.045 + 0.03 * h(i + 50)), 1), [x, y] = f(i, p), r = o * (0.7 + 0.6 * h(i + 90)); g.save(); g.globalAlpha = borne(p * 8) * borne((1 - p) * 5); g.translate(x + 5 * sin(t * 1.1 + i * 2) + 3 * vent(t, x), y); g.rotate(t * (h(i) - 0.5) * 3 + i); g.scale(1, 0.35 + 0.65 * abs(sin(t * 1.8 + i))); g.fillStyle = C[i % C.length]; g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 0.8, r, 0); g.quadraticCurveTo(0, r * 0.8, -r, 0); g.fill(); g.restore(); } g.globalAlpha = 1; };

/* ---------- Le moteur ---------- */
export const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calme');
let qualite = 1, dernier = 0, tourne = false, cout = 0, mesures = 0;
export const finesse = () => min(3, devicePixelRatio || 1) * qualite; // pixels par point d'écran
export const actifs = new Map(); // élément → sa scène : { toile, dessine(t), monte }
function boucle(now) {
  if (!actifs.size) { tourne = false; return; }
  requestAnimationFrame(boucle);
  if (now - dernier < 30) return; // une image sur deux suffit à des mouvements aussi lents
  const dt = now - dernier, feuille = document.querySelector('#sheet.open'); let n = 0; dernier = now;
  for (const [el, S] of actifs) if (S.toile && (!feuille || feuille.contains(el))) { S.dessine(now / 1000); n++; } // une fiche ouverte cache l'écran
  if (!n || dt > 500 || (cout += dt, ++mesures < 60)) return;
  if (cout / 60 > 50 && qualite > 0.5) { qualite *= 0.7; for (const S of actifs.values()) S.monte(); } // un appareil qui peine reçoit des images plus petites
  cout = mesures = 0;
}
// Déclare <nom data-id="…"> ; prepare(el, S, montre) remplit S.toile et S.dessine, puis appelle montre()
// fixe : animations réduites, un seul dessin immobile (sinon rien : l'image fixe suffit)
export function scene(nom, prepare, fixe = false) {
  const monte = el => {
    const S = { monte: () => prepare(el, S, montre) }, montre = () => { S.toile.setAttribute('aria-hidden', 'true'); S.dessine(performance.now() / 1000); if (!S.toile.isConnected) el.append(S.toile); };
    actifs.set(el, S); S.monte(); if (!tourne) { tourne = true; requestAnimationFrame(boucle); }
  };
  const demonte = el => { actifs.get(el)?.toile?.remove(); actifs.delete(el); };
  const vue = new IntersectionObserver(L => { for (const { target: el, isIntersecting: v } of L) if (v && !actifs.has(el)) monte(el); else if (!v) demonte(el); });
  customElements.define(nom, class extends HTMLElement {
    connectedCallback() {
      if (reduit()) { if (fixe) { const S = {}; prepare(this, S, () => { S.dessine(0); this.replaceChildren(S.toile); }); } return; }
      const r = this.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) monte(this); // tout de suite : pas de saut quand la page est redessinée
      vue.observe(this);
    }
    disconnectedCallback() { vue.unobserve(this); demonte(this); }
  });
}
