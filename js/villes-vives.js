// Les 16 villes en mouvement : un canevas posé sur l'image fixe, qui redessine la ville calque par calque (js/villes-calques.js, art/villes/vif) :
// l'eau ondule, les barques passent, la brume glisse, et les fenêtres s'allument le soir. Tout dépend de l'heure seule : une page redessinée reprend au même point.
// Ne tourne que pour les villes visibles ; sans mouvement si les animations sont réduites : l'image fixe reste seule.
import { CALQUES } from './villes-calques.js';
import { moment } from './views/jardin.js';

const { sin, cos, PI, max, min, abs, floor, round } = Math, LARG = 360, HAUT = 220, E = 3.5; // le dessin, et la finesse des calques (pixels par unité)
const mod = (a, n) => ((a % n) + n) % n, borne = v => max(0, min(1, v));
const h = i => mod(sin(i * 127.1 + 11.7) * 43758.5453, 1); // un hasard fixe par numéro
const vent = (t, x = 0) => 0.5 * sin(t * 0.7 - x * 0.02) + 0.3 * sin(t * 1.7 - x * 0.05) + 0.2 * sin(t * 0.23);
const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calme');

/* ---------- Petites images de lumière, fabriquées une fois ---------- */
const toile = (w, hh) => { const c = document.createElement('canvas'); c.width = max(1, round(w)); c.height = max(1, round(hh)); return [c, c.getContext('2d')]; };
const garde = new Map(), une = (k, f) => { if (!garde.has(k)) garde.set(k, f()); return garde.get(k); };
const lueur = c => une(c, () => { const [k, g] = toile(128, 128), d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, `rgba(${c},1)`); d.addColorStop(0.18, `rgba(${c},.55)`); d.addColorStop(0.5, `rgba(${c},.16)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(0, 0, 128, 128); return k; });
const CHAUD = '255,196,104', BLANC = '255,255,255', ROUGE = '255,70,50';
const halo = (g, c, x, y, r, a) => { if (a <= 0.01) return; g.globalCompositeOperation = 'lighter'; g.globalAlpha = min(1, a); g.drawImage(lueur(c), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
// Un banc de brume qui se répète sans couture (large de 360 unités)
const banc = () => une('banc', () => {
  const [k, g] = toile(720, 128);
  for (let i = 0; i < 90; i++) { const x = h(i) * 720, r = 26 + h(i + 200) * 62, y = 64 + (h(i + 400) - 0.5) * (118 - r); g.globalAlpha = 0.05 + 0.1 * h(i + 600); for (const X of [x - 720, x, x + 720]) g.drawImage(lueur(BLANC), X - r * 1.7, y - r * 0.55, r * 3.4, r * 1.1); }
  return k;
});

/* ---------- Heure du jour : couleurs posées sur chaque calque, et force des lumières ---------- */
const HEURES = {
  aube: { ciel: ['#b3a2d6', '#f1c3bd', '#ffd9b4'], sol: '#e3cbd2', feux: 0.35 },
  jour: { feux: 0 },
  soir: { ciel: ['#6c63b0', '#d98a86', '#ffc288'], sol: '#b98f9c', feux: 0.85 },
  nuit: { ciel: ['#16224f', '#2a3c78', '#50639c'], sol: '#47548c', feux: 1 },
};
function teinte(c, g, H, estCiel) {
  if (!H.sol) return c;
  const [k, q] = toile(c.width, c.height); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'multiply';
  if (estCiel) { const d = q.createLinearGradient(0, 0, 0, c.height * 0.7); H.ciel.forEach((x, i) => d.addColorStop(i / 2, x)); q.fillStyle = d; } else q.fillStyle = H.sol;
  q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(c, 0, 0); return k;
}

/* ---------- Les calques d'une ville, à la taille de l'écran ---------- */
const prets = new Map(); // les dernières villes vues : clé → { c, p, fonds } ou la promesse de les avoir
const image = async n => { const i = new Image(); i.src = `art/villes/vif/${n}.webp`; await i.decode(); return i; };
function calques(id, k, heure) {
  const cle = `${id} ${k.toFixed(2)} ${heure}`, vu = prets.get(cle);
  if (vu) { prets.delete(cle); prets.set(cle, vu); return vu; }
  const V = CALQUES[id], fonds = V.L.filter(l => l[0] === 'fond'), H = V.nuit ? { feux: 1 } : HEURES[heure], s = min(1, k / E);
  const reduis = (i, w, hh) => { const [c, g] = toile(w * s, hh * s); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); return c; };
  const p = Promise.all([image(`${id}-c`), V.L.some(l => l[3]) ? image(`${id}-p`) : null, ...fonds.map((_, i) => image(`${id}-${i}`))]).then(([c, p, ...F]) => {
    const r = { s, H, c: teinte(reduis(c, LARG * E, HAUT * E), 0, H, true), p: p && teinte(reduis(p, p.width, p.height), 0, H), fonds: F.map(f => teinte(reduis(f, f.width, f.height), 0, H)) };
    prets.set(cle, r); return r;
  });
  prets.set(cle, p); p.catch(() => prets.delete(cle));
  while (prets.size > 8) prets.delete(prets.keys().next().value);
  return p;
}

/* ---------- Dessiner une pièce ---------- */
// Tournée de « rot » et penchée de « pen » autour du point (px, py), puis déplacée de (dx, dy)
function pose(S, [, , b, a], px, py, rot = 0, pen = 0, dx = 0, dy = 0) {
  const { g, s } = S; g.save(); g.translate(px + dx, py + dy); if (rot) g.rotate(rot); if (pen) g.transform(1, 0, pen, 1, 0, 0);
  g.drawImage(S.p, a[0] * s, a[1] * s, a[2] * s, a[3] * s, b[0] - px, b[1] - py, b[2], b[3]); g.restore();
}
// Coupée en fines tranches, chacune décalée de f(position) : en travers (x) pour les branches, de haut en bas (y) pour les drapeaux
function tranches(S, [, , b, a], n, f, vert) {
  const { g, s } = S, [x, y, w, H] = b, [ax, ay, aw, ah] = a.map(v => v * s);
  for (let i = 0; i < n; i++) {
    const u = i / n;
    if (vert) g.drawImage(S.p, ax + u * aw, ay, aw / n, ah, x + u * w, y + f(x + u * w), w / n + 0.12, H);
    else g.drawImage(S.p, ax, ay + u * ah, aw, ah / n, x + f(1 - u, y + u * H), y + u * H, w, H / n + 0.12);
  }
}

// Un oiseau vu de loin : deux ailes effilées qui battent, un petit corps
function oiseau(g, x, y, s, a, c, sens = 1, bout = 0) {
  const e = 6.4 * s, hy = -a * 3.6 * s, m = -a * 1.2 * s - 1.1 * s;
  g.fillStyle = c; g.beginPath(); g.moveTo(x - e, y + hy); g.quadraticCurveTo(x - e * 0.5, y + m - 0.9 * s, x, y - 0.5 * s); g.quadraticCurveTo(x + e * 0.5, y + m - 0.9 * s, x + e, y + hy);
  g.quadraticCurveTo(x + e * 0.45, y + m + 0.9 * s, x, y + 0.9 * s); g.quadraticCurveTo(x - e * 0.45, y + m + 0.9 * s, x - e, y + hy); g.fill();
  g.beginPath(); g.ellipse(x + 0.5 * s * sens, y + 0.1 * s, 1.9 * s, 0.75 * s, 0.1 * sens, 0, 7); g.fill();
  if (bout) { g.strokeStyle = bout; g.lineWidth = 0.7 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - e, y + hy); g.lineTo(x - e * 0.82, y + hy + (m - hy) * 0.3); g.moveTo(x + e, y + hy); g.lineTo(x + e * 0.82, y + hy + (m - hy) * 0.3); g.stroke(); }
}
const bat = (t, i) => { const c = mod(t * 0.23 + h(i), 1); return c < 0.62 ? sin(t * 9 + i * 2) : 0.25 + 0.12 * sin(t * 1.5 + i); }; // quelques coups d'aile, puis il plane
const papillon = (g, x, y, t, i, c) => { const o = 0.25 + 0.75 * abs(sin(t * 7 + i * 3)); g.save(); g.translate(x, y); g.rotate(0.35 * sin(t * 0.9 + i)); g.fillStyle = c; for (const z of [-1, 1]) { g.beginPath(); g.ellipse(z * 1.5 * o, -0.8, 1.7 * o, 1.5, z * 0.6, 0, 7); g.ellipse(z * 1.1 * o, 0.9, 1.2 * o, 1.1, -z * 0.5, 0, 7); g.fill(); } g.fillStyle = '#3a2c28'; g.fillRect(-0.22, -1.6, 0.44, 3.2); g.restore(); };
// Une feuille ou un pétale qui tombe en tournoyant
const chute = (S, n, C, o, f) => { const { g, t } = S; for (let i = 0; i < n; i++) { const p = mod(h(i) + t * (0.045 + 0.03 * h(i + 50)), 1), [x, y] = f(i, p), r = o * (0.7 + 0.6 * h(i + 90)); g.save(); g.globalAlpha = borne(p * 8) * borne((1 - p) * 5); g.translate(x + 5 * sin(t * 1.1 + i * 2) + 3 * vent(t, x), y); g.rotate(t * (h(i) - 0.5) * 3 + i); g.scale(1, 0.35 + 0.65 * abs(sin(t * 1.8 + i))); g.fillStyle = C[i % C.length]; g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 0.8, r, 0); g.quadraticCurveTo(0, r * 0.8, -r, 0); g.fill(); g.restore(); } g.globalAlpha = 1; };

/* ---------- L'eau : le calque redessiné ligne à ligne, des éclats, et la traînée des lumières ---------- */
function eau(S, F, b, [y0, y1], tours) {
  const { g, t, k, V } = S, s = S.s * E, pas = max(0.5, 2 / k), haut = (y0 - b[1]) * s;
  if (haut > 0) g.drawImage(F, 0, 0, F.width, haut, b[0], b[1], b[2], y0 - b[1]);
  if (y1 < b[1] + b[3] - 1) g.drawImage(F, 0, (y1 - b[1]) * s, F.width, F.height - (y1 - b[1]) * s, b[0], y1, b[2], b[1] + b[3] - y1);
  for (let y = y0; y < y1; y += pas) {
    const d = (y - y0) / 80, z = 1 + 2.2 * d, A = 0.12 + 1.5 * d, dx = A * (0.62 * sin(y * 2.3 / z - t * 1.7) + 0.38 * sin(y * 0.95 / z + t * 1.15)), dy = 0.55 * d * sin(y * 1.3 / z - t * 1.3);
    const sy = (max(y0, min(y1 - pas, y + dy)) - b[1]) * s; g.drawImage(F, 0, sy, F.width, min(pas * s, F.height - sy), -2.5 + dx, y, LARG + 5, pas + 0.1);
  }
  // Éclats de lumière sur les vaguelettes, plus serrés sous le soleil
  const sol = V.soleil, l = S.H.feux; g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 54; i++) {
    const sous = sol && i % 2, d = h(i) ** 1.3, y = y0 + 1.5 + d * (y1 - y0 - 3), v = sin(t * (0.9 + h(i + 60)) + i * 2.4); if (v < 0.35) continue;
    const w = (3 + 11 * d) * (0.6 + 0.6 * v), x = (sous ? sol.x + (h(i + 30) - 0.5) * (10 + 60 * d) : h(i + 30) * LARG) + 2 * sin(t * 0.5 + i);
    g.globalAlpha = (v - 0.35) * (sous ? 0.9 : 0.62) * (1 - 0.45 * l); g.drawImage(lueur(sous ? '255,220,150' : BLANC), x - w, y - 0.55 - d * 0.5, w * 2, 1.1 + d);
  }
  // La nuit, chaque lumière s'étire dans l'eau
  if (l) for (const [i, [x, r]] of lumieres(S, y0, tours).entries()) for (let j = 0; j < 9; j++) {
    const d = j / 9, y = y0 + 1.5 + d * min(46, y1 - y0 - 3), w = (1.6 + r * 0.16 + 3 * d) * (0.75 + 0.45 * sin(t * 2.1 + j * 1.7 + i)); g.globalAlpha = l * 0.5 * (1 - d) * (0.6 + 0.4 * sin(t * 1.6 - j * 1.1 + i * 2));
    g.drawImage(lueur(CHAUD), x - w + (0.5 + 2 * d) * sin(t * 1.4 - j * 0.9 + i), y - 1.2, w * 2, 3.4);
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
// Les lumières de la rive, une par petite tranche de rivage : [x, rayon]
const lumieres = (S, y0, tours) => S.V.rive ||= (() => {
  const L = []; for (const l of S.V.L) { if (l[0] === 'feux') for (const f of l[1].L) if (f[1] < y0 && f[1] > y0 - 70) L.push([f[0] + (f.length > 3 ? f[2] / 2 : 0), f.length > 3 ? 5 : f[2]]); if (l[0] === 'lampion' && l[1].y < y0) L.push([l[1].x, 8]); }
  for (const [x, , w] of tours || []) L.push([x + w / 2, 9]);
  const vus = new Set(); return L.sort((a, b) => b[1] - a[1]).filter(([x]) => { const c = round(x / 11); return !vus.has(c) && vus.add(c); }).slice(0, 26);
})();

/* ---------- Chaque chose qui bouge ---------- */
const fenetre = (S, x, y, w, H, i) => { // allumée la plupart du temps ; de temps en temps, quelqu'un éteint
  const { g, t } = S, v = borne((sin(t * (0.05 + 0.06 * h(i)) + h(i + 7) * 40) + 0.62) * 9) * S.H.feux; if (v < 0.02) return;
  g.globalAlpha = v * 0.92; g.fillStyle = ['#ffd07a', '#ffe2a4', '#ffbe62'][i % 3]; g.fillRect(x, y, w, H); halo(g, CHAUD, x + w / 2, y + H / 2, max(w, H) * 2.1, v * 0.42);
};
const jour = S => S.heure === 'jour' || S.heure === 'aube' || S.heure === 'soir';
const FX = {
  fond(S, l) {
    const [, o, b] = l, F = S.fonds[o.n], { g, t } = S;
    if (o.eau) eau(S, F, b, o.eau, o.tours); else g.drawImage(F, ...b);
    // Bureaux qui s'allument et s'éteignent dans les tours
    if (S.H.feux) for (const [n, [x, y, w, H]] of (o.tours || []).entries()) for (let i = 0; i < 9; i++) { const q = n * 40 + i, a = borne(sin(t * (0.12 + 0.2 * h(q)) + i * 5) * 3) * S.H.feux; if (a < 0.05) continue; const X = x + floor((0.24 + 0.5 * h(q + 5)) * w / 2.3) * 2.3, Y = y + floor((0.3 + 0.62 * h(q + 9)) * H / 3.2) * 3.2; g.globalAlpha = a; g.fillStyle = i % 4 ? '#ffd98a' : '#fff3d6'; g.fillRect(X + 0.1, Y + 0.1, 1.7, 2.1); halo(g, CHAUD, X + 0.9, Y + 1.1, 4.5, a * 0.4); }
    // Palais de glace : une lueur colorée monte lentement dans chaque tour
    for (const [i, [d, c]] of (o.glaces || []).entries()) {
      const p = une(d, () => new Path2D(d)), y = 190 - mod(t * 14 + i * 47, 190), q = g.createLinearGradient(0, y - 34, 0, y + 34); q.addColorStop(0, `hsla(${(t * 12 + i * 40) % 360},90%,72%,0)`); q.addColorStop(0.5, `hsla(${(t * 12 + i * 40) % 360},95%,74%,.75)`); q.addColorStop(1, `hsla(${(t * 12 + i * 40) % 360},90%,72%,0)`);
      g.save(); g.globalCompositeOperation = 'overlay'; g.fillStyle = q; g.fill(p); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.1 + 0.08 * sin(t * 0.8 + i * 1.3); g.fillStyle = c; g.fill(p); g.restore();
      const e = mod(t * 0.4 + h(i) * 5, 1), B = une(`${d} b`, () => d.match(/-?[\d.]+/g).map(Number)); halo(g, BLANC, B[0] + 3 + h(i + floor(t * 0.4 + h(i) * 5)) * 14, 90 + h(i * 7 + floor(t * 0.4 + h(i) * 5)) * 76, 3.2, sin(e * PI) ** 6);
    }
  },
  nuage(S, l) { const { s } = l[1], b = l[2], P = LARG + b[2] + 30, x = mod(b[0] + b[2] + 15 + S.t * (0.75 + 0.5 * (s || 1)), P) - b[2] - 15; S.g.globalAlpha = S.heure === 'nuit' ? 0.8 : 1; pose(S, l, b[0], b[1], 0, 0, x - b[0], 0.8 * sin(S.t * 0.11 + b[0])); S.g.globalAlpha = 1; },
  brume(S, l) {
    const { y, h: H, v, a } = l[1], { g, t } = S, B = banc();
    for (const [m, w, q] of [[1, 1, 0.9], [-0.6, 1.5, 0.6]]) { const L = LARG * w, x = mod(t * v * m, L); g.globalAlpha = a * q * (0.85 + 0.15 * sin(t * 0.2 + w)) * (1 - 0.55 * (S.heure === 'nuit')); for (let X = x - L; X < LARG; X += L) g.drawImage(B, X, y - H * 0.5 * w, L, H * 1.5 * w); }
    g.globalAlpha = 1;
  },
  bateau(S, l) {
    const { v, y, feu } = l[1], b = l[2], a = l[3], { g, t, s } = S, P = LARG + b[2] + 50, dx = mod(b[0] + b[2] + 25 + v * t, P) - b[2] - 25 - b[0], dy = 0.45 * sin(t * 1.15 + b[0]), r = 0.013 * sin(t * 0.8 + b[0]), cx = b[0] + b[2] / 2;
    // Reflet renversé, froissé par les vagues
    const H = b[3] * 0.72, n = 14; g.globalAlpha = 0.3;
    for (let i = 0; i < n; i++) { const u = i / n, sy = y - b[1] - (u + 1 / n) * (y - b[1]); g.drawImage(S.p, a[0] * s, (a[1] + sy * E) * s, a[2] * s, ((y - b[1]) / n) * E * s, b[0] + dx + (0.4 + 2 * u) * sin(t * 2 - i * 0.9), y + u * H - 0.4, b[2], H / n + 0.15); }
    // Sillage : deux rides qui s'écartent derrière la coque
    const q = v > 0 ? b[0] + dx + b[2] * 0.12 : b[0] + dx + b[2] * 0.88, z = v > 0 ? -1 : 1; g.lineCap = 'round'; g.strokeStyle = '#fff';
    for (let i = 0; i < 7; i++) { const e = mod(i / 7 + t * 0.16 * abs(v) / 2, 1), w = (3 + 9 * e) * min(1.6, abs(v) / 2.4); g.globalAlpha = 0.5 * (1 - e) * borne(e * 6); g.lineWidth = 0.5; const X = q + z * e * 13 * abs(v); g.beginPath(); g.moveTo(X - w, y + 0.6 + e * 3.4); g.quadraticCurveTo(X, y - 0.2 + e * 3.4, X + w, y + 0.6 + e * 3.4); g.stroke(); }
    g.globalAlpha = 1; pose(S, l, cx, y, r, 0, dx, dy);
    if (S.H.feux && feu) { const f = S.H.feux * (0.9 + 0.1 * sin(t * 7 + b[0])); halo(g, CHAUD, feu[0] + dx, feu[1] + dy, 13, 0.6 * f); halo(g, CHAUD, feu[0] + dx, feu[1] + dy, 2.6, f); halo(g, CHAUD, feu[0] + dx, y + 6, 7 + sin(t * 2), 0.32 * f); }
  },
  roue(S, l) {
    const { cx, cy } = l[1], { g, t } = S; pose(S, l, cx, cy, t * 0.045);
    if (S.H.feux) for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * PI + t * 0.045, c = ['255,120,90', '255,210,110', '120,210,255', '170,235,130'][i % 4]; halo(g, c, cx + cos(a) * 62, cy + sin(a) * 62, 4.2, S.H.feux * (0.55 + 0.45 * sin(t * 2.4 - i * 0.52))); if (i % 2) halo(g, c, cx + cos(a) * 34, cy + sin(a) * 34, 3, S.H.feux * 0.6 * (0.5 + 0.5 * sin(t * 2.4 + i * 0.8))); }
  },
  cabine(S, l) { const { cx, cy, R, a, h: H } = l[1], A = a + S.t * 0.045, x0 = cx + cos(a) * R, y0 = cy + sin(a) * R; pose(S, l, x0, y0 + H - 3, 0.09 * sin(S.t * 1.3 + a * 5), 0, cx + cos(A) * R - x0, cy + sin(A) * R - y0); },
  arbre(S, l) { pose(S, l, l[2][0] + l[2][2] / 2, l[1].y, 0, -0.022 * vent(S.t, l[2][0] * 2) - 0.004 * sin(S.t * 3.1 + l[2][0])); },
  bambou(S, l) { const x = l[2][0]; pose(S, l, x + l[2][2] / 2, l[1].y, 0, -0.03 * vent(S.t, x * 2) - 0.005 * sin(S.t * 2.3 + x)); },
  tige(S, l) { const x = l[2][0]; pose(S, l, x + l[2][2] / 2, l[1].y, 0, -0.055 * vent(S.t * 1.2, x * 3) - 0.012 * sin(S.t * 2.7 + x)); },
  saule(S, l) { const { t } = S, x = l[2][0]; tranches(S, l, 54, (u, y) => 1.9 * sin(PI * min(1, u * 1.15)) * (vent(t * 1.1 + y * 0.012, x) + 0.35 * sin(t * 1.9 - y * 0.11 + x))); },
  nenuphar(S, l) { const b = l[2], x = b[0]; pose(S, l, x + b[2] / 2, b[1] + b[3] / 2, 0.012 * sin(S.t * 0.9 + x), 0, 0.5 * sin(S.t * 0.5 + x), 0.4 * sin(S.t * 1.1 + x)); },
  drapeaux(S, l) { const { x: [a, b] } = l[1], { t } = S; tranches(S, l, 60, x => sin(PI * borne((x - a) / (b - a))) * (1.5 * vent(t * 1.6, x * 4) + 0.9 * sin(x * 0.34 - t * 5.2)), true); },
  lampion(S, l) {
    const { x, y, r } = l[1], { g, t } = S, R = 0.13 * vent(t * 1.4, x * 5) + 0.03 * sin(t * 2.6 + x); pose(S, l, x, y, R);
    const f = max(0.3, S.H.feux) * (0.88 + 0.08 * sin(t * 5 + x) + 0.04 * sin(t * 11 + x * 2)), X = x - sin(R) * r * 2.4, Y = y + r * 2.4; halo(g, '255,150,70', X, Y, r * 5.5, 0.5 * f); halo(g, CHAUD, X, Y, r * 1.6, 0.55 * f);
  },
  tete(S, l) { const { x, y } = l[1], { t } = S, mange = borne(sin(t * 0.42 + x) * 3); pose(S, l, x, y, 0.045 * sin(t * 0.55 + x), 0, 0, mange * 0.45 * abs(sin(t * 5.2)) + 0.25 * sin(t * 1.2)); },
  bras(S, l) { const { x, y } = l[1], { t } = S, mange = borne(sin(t * 0.42 + x) * 3); pose(S, l, x, y, -0.16 * mange + 0.02 * mange * sin(t * 5.2) + 0.015 * sin(t * 1.1)); },
  benne(S, l) {
    const { x, y, cable: [x0, y0, x1, y1] } = l[1], { g, t } = S, dx = 88 * sin(t * 0.075), dy = dx * (y1 - y0) / (x1 - x0); pose(S, l, x, y, 0.05 * sin(t * 1.05) * (0.5 + 0.5 * cos(t * 0.075)), 0, dx, dy);
    halo(g, CHAUD, x + dx, y + dy + 11, 15, 0.45); halo(g, CHAUD, x + dx, y + dy + 11, 4, 0.5);
  },
  feux(S, l) {
    if (!S.H.feux) return; const { g, t } = S;
    l[1].L.forEach((f, i) => { if (f.length > 3) fenetre(S, ...f, i); else { const a = S.H.feux * (0.9 + 0.06 * sin(t * 2.3 + i) + 0.04 * sin(t * 6.1 + i * 2)); halo(g, CHAUD, f[0], f[1], f[2] * 1.25, 0.5 * a); if (f[2] < 9) halo(g, CHAUD, f[0], f[1], 2.8, a); } });
    g.globalAlpha = 1;
  },
  balises(S, l) { for (const [i, [x, y]] of l[1].L.entries()) { const a = max(0, sin(S.t * 1.9 + i * 1.7)) ** 5; halo(S.g, ROUGE, x, y, 6, 0.75 * a); halo(S.g, '255,190,170', x, y, 1.7, a); } },
  led(S, l) {
    const { d, y0, y1 } = l[1], { g, t } = S, q = g.createLinearGradient(0, y0, 0, y1); for (let i = 0; i <= 6; i++) q.addColorStop(i / 6, `hsl(${mod(320 + 90 * sin(i * 0.7 - t * 0.9), 360)},90%,${50 + 14 * sin(i * 1.6 - t * 2.2)}%)`);
    g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.28 + 0.42 * S.H.feux; g.fillStyle = q; g.fill(une(d, () => new Path2D(d))); g.restore(); if (S.H.feux) for (let i = 0; i < 5; i++) halo(g, `${[255, 120][i % 2]},120,${[190, 255][i % 2]}`, 196, y0 + (i + 0.5) * (y1 - y0) / 5, 26, 0.2 * S.H.feux);
  },
  oiseau(S, l) { if (!jour(S)) return; const { pts, c } = l[1], { t } = S, P = LARG + 120, v = 7; for (const [i, [x, y, s = 1]] of pts.entries()) oiseau(S.g, mod(x + 40 + t * v + 3 * sin(t * 0.3 + i * 2), P) - 40, y + 5 * sin(t * 0.21 + i * 0.6) + 1.5 * sin(t * 0.7 + i * 3), s * 0.78, bat(t, i), c); },
  mouette(S, l) { if (!jour(S)) return; const { t } = S; for (const [i, [x, y]] of l[1].pts.entries()) { const a = t * (0.16 + 0.12 * h(i)) + i, X = x + 26 * sin(a), Y = y + 7 * sin(a * 2 + i) + 1.2 * sin(t + i); oiseau(S.g, X, Y, 1.02, bat(t * 0.8, i), '#ffffff', cos(a) > 0 ? 1 : -1, '#3a3a40'); } },
  pigeons(S, l) { if (!jour(S)) return; const { x, y, rx, ry } = l[1], { g, t } = S; for (let i = 0; i < 16; i++) { const a = t * 0.34 + i * 0.075 + 0.35 * h(i), z = sin(a); g.globalAlpha = 0.72 + 0.28 * z; oiseau(g, x + cos(a) * (rx + 16 * h(i + 20)), y + z * (ry + 6 * h(i + 40)) + 5 * (h(i + 60) - 0.5) - 6 * cos(t * 0.17), 0.4 + 0.12 * z, sin(t * 11 + i * 2), z > 0.2 ? '#5b616e' : '#7e8594', -sin(a) > 0 ? 1 : -1); } g.globalAlpha = 1; },
  papillons(S, l) { if (!jour(S)) return; const { t } = S; for (const [i, [x, y]] of l[1].L.entries()) papillon(S.g, x + 17 * sin(t * 0.33 + i * 2) + 4 * sin(t * 1.3 + i), y + 6 * sin(t * 0.52 + i) + 2 * sin(t * 2.1 + i), t, i, ['#f6f1e4', '#f2b84b', '#8fb7e6'][i % 3]); },
  libellule(S, l) {
    if (!jour(S)) return; const { g, t } = S;
    for (const [i, [x, y]] of l[1].L.entries()) { const q = t * 0.35 + i * 2, X = x + 14 * sin(floor(q) * 2.4 + min(1, mod(q, 1) * 3) * 2.4), Y = y + 4 * cos(floor(q) * 1.7 + min(1, mod(q, 1) * 3) * 1.7); g.save(); g.translate(X, Y + 0.3 * sin(t * 6)); g.rotate(-0.25); g.fillStyle = `rgba(230,245,250,${0.45 + 0.25 * sin(t * 40)})`; for (const z of [-1, 1]) { g.beginPath(); g.ellipse(-0.6, z * 2.2, 0.8, 2.6, z * 0.35, 0, 7); g.ellipse(0.9, z * 2.2, 0.8, 2.4, -z * 0.25, 0, 7); g.fill(); } g.fillStyle = '#b8402c'; g.beginPath(); g.ellipse(-2, 0, 4, 0.42, 0, 0, 7); g.ellipse(1.7, 0, 1, 0.7, 0, 0, 7); g.fill(); g.restore(); }
  },
  feuilles(S, l) { chute(S, 14, l[1].c, 2.3, (i, p) => [h(i + 5) * 400 - 20 - p * 20, 120 + p * 98]); },
  petales(S, l) { const { x, y, c } = l[1]; chute(S, 9, c, 1.9, (i, p) => [x + (h(i + 5) - 0.5) * 44 - p * 22, y + (h(i + 25) - 0.5) * 18 + p * 90]); },
  fumee(S, l) { const { g, t } = S; for (const [j, [x, y]] of l[1].L.entries()) for (let i = 0; i < 8; i++) { const p = mod(i / 8 + t * 0.055, 1), r = 2 + 11 * p; g.globalAlpha = 0.5 * borne(p * 7) * (1 - p); g.drawImage(lueur('240,236,230'), x + 7 * p * (1 + vent(t * 0.5, j * 60)) + 2.4 * p * sin(t * 0.9 + p * 9 + j) - r, y - 34 * p - r, r * 2, r * 2); } g.globalAlpha = 1; },
  poussiere(S, l) { const { y, h: H } = l[1], { g, t } = S; for (let i = 0; i < 26; i++) { const p = mod(h(i) + t * (0.012 + 0.014 * h(i + 40)), 1); halo(g, '255,226,170', p * 400 - 20, y - 24 + h(i + 80) * (H + 24) + 5 * sin(t * 0.6 + i), 1.1 + 1.5 * h(i + 9), 0.55 * (0.5 + 0.5 * sin(t * 1.4 + i * 2)) * borne(p * 8) * borne((1 - p) * 8)); } },
  neige(S) { const { g, t } = S; for (let i = 0; i < 110; i++) { const z = 0.35 + h(i + 300) ** 2 * 1.1, y = mod(h(i) * 240 + t * (9 + 13 * z), 240) - 10, x = mod(h(i + 100) * 380 + t * 3 * z + (5 + 4 * z) * sin(t * (0.4 + 0.4 * h(i)) + i), 380) - 10, r = 1.7 * z; g.globalAlpha = 0.5 + 0.35 * z; g.drawImage(lueur(BLANC), x - r, y - r, r * 2, r * 2); g.globalAlpha = min(1, 0.55 * z); g.drawImage(lueur(BLANC), x - r * 0.5, y - r * 0.5, r, r); } g.globalAlpha = 1; },
};
// Le ciel : soleil qui rayonne, étoiles qui scintillent (la lune et les étoiles se lèvent aussi sur les villes de jour), et parfois une étoile filante
function ciel(S) {
  const { g, t, V } = S; g.drawImage(S.c, 0, 0, LARG, HAUT);
  if (V.soleil && S.heure !== 'nuit') { const { x, y, r } = V.soleil; halo(g, '255,206,130', x, y, r * (5.4 + 0.5 * sin(t * 0.7)), 0.3 + 0.07 * sin(t * 0.9)); halo(g, '255,240,205', x, y, r * 1.9, 0.26 + 0.08 * sin(t * 1.3)); }
  const nuit = V.nuit || S.heure === 'nuit'; if (!nuit) return;
  if (!V.nuit) { const { x, y, r } = V.soleil || { x: 66, y: 26, r: 9 }; halo(g, '214,226,255', x, y, r * 5, 0.4); const d = une('lune', () => { const q = g.createRadialGradient(-3, -3, 0, 0, 0, 9.5); q.addColorStop(0, '#fffdf2'); q.addColorStop(0.75, '#f2ecd6'); q.addColorStop(1, '#d5d4d0'); return q; }); g.save(); g.translate(x, y); g.scale(r / 8.8, r / 8.8); g.fillStyle = d; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.globalAlpha = 0.16; g.fillStyle = '#8b8fa6'; for (const [a, b, r] of [[-3, -1.5, 2.3], [2.4, 2, 1.8], [1.6, -3.6, 1.3], [-2.6, 4, 1.4]]) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); } g.restore(); }
  for (let i = 0; i < (V.nuit ? 22 : 60); i++) { const a = 0.35 + 0.65 * sin(t * (0.8 + 1.4 * h(i)) + i * 2) ** 2, x = h(i + 3) * LARG, y = h(i + 13) ** 1.3 * 92; halo(g, '226,234,255', x, y, 1.3 + 1.7 * h(i + 23), a); if (i % 7 === 0) { g.globalAlpha = a * 0.5; g.fillStyle = '#eef3ff'; g.fillRect(x - 2.4, y - 0.11, 4.8, 0.22); g.fillRect(x - 0.11, y - 2.4, 0.22, 4.8); g.globalAlpha = 1; } }
  const n = floor(t / 13), p = (t - n * 13) / 0.9; if (p < 1) { const x = 60 + h(n) * 200 + p * 74, y = 12 + h(n + 9) * 26 + p * 30, d = g.createLinearGradient(x, y, x - 34, y - 13.8); d.addColorStop(0, `rgba(255,255,255,${sin(p * PI)})`); d.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = d; g.lineWidth = 0.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 34, y - 13.8); g.stroke(); halo(g, BLANC, x, y, 3, sin(p * PI)); }
}

/* ---------- Le moteur ---------- */
let qualite = 1, dernier = 0, tourne = false, cout = 0, mesures = 0;
const actifs = new Map(); // élément → { V, heure, k, toile, g, … et ses calques }
function dessine(S, now) {
  const { g, k, ox, oy } = S; S.t = now / 1000;
  g.setTransform(k, 0, 0, k, ox, oy); ciel(S); for (const l of S.V.L) FX[l[0]](S, l);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function boucle(now) {
  if (!actifs.size) { tourne = false; return; }
  requestAnimationFrame(boucle);
  if (now - dernier < 30) return; // une image sur deux suffit à des mouvements aussi lents
  const dt = now - dernier, feuille = document.querySelector('#sheet.open'); let n = 0; dernier = now;
  for (const [el, S] of actifs) if (S.toile && (!feuille || feuille.contains(el))) { dessine(S, now); n++; } // une fiche ouverte cache l'écran
  if (!n || dt > 500 || (cout += dt, ++mesures < 60)) return;
  if (cout / 60 > 50 && qualite > 0.5) { qualite *= 0.7; for (const el of [...actifs.keys()]) monte(el); } // un appareil qui peine reçoit des images plus petites
  cout = mesures = 0;
}
function monte(el) {
  const w = el.clientWidth, H = el.clientHeight, id = el.dataset.id; if (!w || !H || !CALQUES[id]) return;
  const u = max(w / LARG, H / HAUT), k = min(E, u * min(3, devicePixelRatio || 1) * qualite), z = k / u, heure = moment().time, C = calques(id, k, heure), S = actifs.get(el) || {};
  const pret = r => {
    if (actifs.get(el) !== S) return; // sorti de l'écran entre-temps
    const c = S.toile || toile(1, 1)[0]; c.width = round(w * z); c.height = round(H * z); c.setAttribute('aria-hidden', 'true');
    Object.assign(S, r, { V: CALQUES[id], heure, k, toile: c, g: c.getContext('2d'), ox: (c.width - LARG * k) / 2, oy: (c.height - HAUT * k) / 2 });
    dessine(S, performance.now()); if (!c.isConnected) el.append(c);
  };
  actifs.set(el, S); if (C.then) { el.classList.add('fond'); C.then(pret).catch(() => {}); } else pret(C);
  if (!tourne) { tourne = true; requestAnimationFrame(boucle); }
}
const demonte = el => { actifs.get(el)?.toile?.remove(); actifs.delete(el); };
const vue = new IntersectionObserver(L => { for (const { target: el, isIntersecting: v } of L) if (v && !actifs.has(el)) monte(el); else if (!v) demonte(el); });

// <ville-vive data-id="tons"> : à poser par-dessus l'image fixe (villeVive, js/views/carte.js)
customElements.define('ville-vive', class extends HTMLElement {
  connectedCallback() {
    if (reduit()) return;
    const r = this.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) monte(this); // tout de suite si les calques sont déjà là : pas de saut quand la page est redessinée
    vue.observe(this);
  }
  disconnectedCallback() { vue.unobserve(this); demonte(this); }
});
