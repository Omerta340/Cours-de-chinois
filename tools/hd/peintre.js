// Le « peintre » des décors en haute définition : pinceaux, feuillages, pierres, matières. Tourne dans un navigateur au moment
// de fabriquer les images (tools/build-hd.js), jamais dans l'app.

export function alea(seed) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lisse = (a, b, v) => { const t = borne((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const entre = (a, b, t) => a + (b - a) * t;

// Bruit de gradient en deux dimensions (−1 à 1), et ses sommes d'octaves
export function bruit(seed) {
  const r = alea(seed), p = new Uint8Array(512), gx = new Float32Array(256), gy = new Float32Array(256);
  for (let i = 0; i < 256; i++) { p[i] = i; const a = r() * 6.2832; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 256; i++) p[i + 256] = p[i];
  return (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, i = X & 255, j = Y & 255;
    const a = p[p[i] + j], b = p[p[i + 1] + j], c = p[p[i] + j + 1], d = p[p[i + 1] + j + 1];
    const su = u * u * u * (u * (u * 6 - 15) + 10), sv = v * v * v * (v * (v * 6 - 15) + 10);
    const n0 = gx[a] * u + gy[a] * v, n1 = gx[b] * (u - 1) + gy[b] * v, n2 = gx[c] * u + gy[c] * (v - 1), n3 = gx[d] * (u - 1) + gy[d] * (v - 1);
    return 1.5 * (n0 + su * (n1 - n0) + sv * (n2 - n0 + su * (n3 - n2 - n1 + n0)));
  };
}
export function fbm(n, x, y, oct = 4, gain = 0.5) { let s = 0, a = 1, t = 0; for (let i = 0; i < oct; i++) { s += a * n(x, y); t += a; a *= gain; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return s / t; }
export function cretes(n, x, y, oct = 5, gain = 0.5) { let s = 0, a = 1, t = 0; for (let i = 0; i < oct; i++) { const v = 1 - Math.abs(n(x, y)); s += a * v * v; t += a; a *= gain; x = x * 2.05 + 31.3; y = y * 2.05 + 11.9; } return s / t; }

/* ---------- Couleurs ---------- */
const HEX = new Map();
export const rvb = h => { if (Array.isArray(h)) return h; if (!HEX.has(h)) HEX.set(h, [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))); return HEX.get(h); };
export const mele = (a, b, t) => { a = rvb(a); b = rvb(b); return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t); };
export const css = (c, a = 1) => { c = rvb(c); return a >= 1 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; };
export const rampe = (cs, t) => { t = borne(t) * (cs.length - 1); const i = Math.min(cs.length - 2, t | 0); return mele(cs[i], cs[i + 1], t - i); };
export const eclat = (c, k) => rvb(c).map(v => borne(v * k, 0, 255)); // k > 1 éclaircit, k < 1 assombrit

/* ---------- Toile ---------- */
// Une toile en unités du dessin : cadre [x, y, largeur, hauteur], e = pixels par unité
export function toile([x, y, w, h], e) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * e); c.height = Math.round(h * e);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.setTransform(e, 0, 0, e, -x * e, -y * e);
  g.lineCap = 'round'; g.lineJoin = 'round';
  return Object.assign(g, { cadre: [x, y, w, h], e });
}
// Chaque pixel, en unités du dessin : f(x, y, [r, v, b, a]) → la couleur [r, v, b, a (0 à 1)] ou null (inchangé)
export function pixels(g, f) {
  const { width, height } = g.canvas, [x0, y0] = g.cadre, im = g.getImageData(0, 0, width, height), d = im.data, src = [0, 0, 0, 0];
  for (let j = 0, k = 0; j < height; j++) for (let i = 0; i < width; i++, k += 4) {
    src[0] = d[k]; src[1] = d[k + 1]; src[2] = d[k + 2]; src[3] = d[k + 3] / 255;
    const o = f(x0 + (i + 0.5) / g.e, y0 + (j + 0.5) / g.e, src);
    if (o) { d[k] = o[0]; d[k + 1] = o[1]; d[k + 2] = o[2]; d[k + 3] = (o[3] ?? 1) * 255; }
  }
  g.putImageData(im, 0, 0);
}
// Où une forme est pleine : (x, y) → opacité (0 à 1)
export function masqueDe(cadre, e, peindre) {
  const c = toile(cadre, e); peindre(c);
  const { width: w, height: h } = c.canvas, d = c.getImageData(0, 0, w, h).data;
  return (x, y) => { const i = Math.round((x - cadre[0]) * e - 0.5), j = Math.round((y - cadre[1]) * e - 0.5); return i < 0 || j < 0 || i >= w || j >= h ? 0 : d[(j * w + i) * 4 + 3] / 255; };
}

/* ---------- Pinceaux ---------- */
// Un coup de pinceau effilé (brin d'herbe, feuille longue) : du pied (x, y) vers l'angle a, qui se courbe de k
export function brin(g, x, y, a, l, w, c, k = 0, alpha = 1) {
  const cx = Math.cos(a), sy = Math.sin(a), nx = -sy, ny = cx, mx = x + cx * l * 0.55 + nx * k * l * 0.25, my = y + sy * l * 0.55 + ny * k * l * 0.25, tx = x + cx * l + nx * k * l, ty = y + sy * l + ny * k * l;
  g.fillStyle = css(c, alpha);
  g.beginPath(); g.moveTo(x + nx * w / 2, y + ny * w / 2); g.quadraticCurveTo(mx + nx * w * 0.42, my + ny * w * 0.42, tx, ty); g.quadraticCurveTo(mx - nx * w * 0.42, my - ny * w * 0.42, x - nx * w / 2, y - ny * w / 2); g.fill();
}
// Une feuille en amande, posée à plat, centrée en (x, y)
export function feuille(g, x, y, a, l, w, c, alpha = 1) {
  const cx = Math.cos(a) * l / 2, sy = Math.sin(a) * l / 2, nx = -Math.sin(a) * w / 2, ny = Math.cos(a) * w / 2;
  g.fillStyle = css(c, alpha);
  g.beginPath(); g.moveTo(x - cx, y - sy); g.quadraticCurveTo(x + nx * 2, y + ny * 2, x + cx, y + sy); g.quadraticCurveTo(x - nx * 2, y - ny * 2, x - cx, y - sy); g.fill();
}
// Un tronc ou une branche : points [x, y, largeur], écorce éclairée à gauche, veines, ombre à droite
export function branche(g, pts, cs, seed = 1, veines = 1) {
  const r = alea(seed), n = 14, q = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n; q.push([0, 1, 2].map(j => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t))); }
  }
  q.push(pts.at(-1));
  let u = [-1, -0.01]; // la normale garde son côté, même quand la branche change de pente
  const nor = q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; const s = -dy * u[0] + dx * u[1] < 0 ? -1 : 1; return (u = [-dy / l * s, dx / l * s]); });
  const bande = (u0, u1, c, a = 1) => { g.fillStyle = css(c, a); g.beginPath(); q.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] + nor[i][0] * p[2] * u0, p[1] + nor[i][1] * p[2] * u0)); for (let i = q.length - 1; i >= 0; i--) g.lineTo(q[i][0] + nor[i][0] * q[i][2] * u1, q[i][1] + nor[i][1] * q[i][2] * u1); g.closePath(); g.fill(); };
  bande(-0.5, 0.5, cs[0]);
  for (let k = 0; k < 7; k++) bande(entre(-0.5, 0.2, k / 7), 0.5, rampe(cs, 0.12 + k / 9), 0.5); // du sombre (droite) au clair (gauche)
  bande(0.28, 0.42, cs.at(-1), 0.5);
  for (let k = 0; k < q.length * 1.6 * veines; k++) {
    const i = Math.floor(r() * (q.length - 4)), u = r() - 0.5, l = 2 + Math.floor(r() * 6), s = r() < 0.6;
    g.strokeStyle = css(s ? eclat(cs[0], 0.7) : cs.at(-1), 0.25 + r() * 0.35); g.lineWidth = q[i][2] * (0.025 + r() * 0.05);
    g.beginPath(); for (let m = i; m <= Math.min(q.length - 1, i + l); m++) { const w = u + Math.sin(m * 0.9 + k) * 0.03; g[m === i ? 'moveTo' : 'lineTo'](q[m][0] + nor[m][0] * q[m][2] * w, q[m][1] + nor[m][1] * q[m][2] * w); } g.stroke();
  }
}
// Un feuillage : des amas [x, y, rayon] couverts de feuilles, sombres au fond et éclairées en haut à gauche.
// cs : de l'ombre à la lumière ; t : longueur d'une feuille ; d : densité ; trou : part laissée à l'air
export function feuillage(g, amas, { cs, t = 2.4, d = 1, seed = 1, trou = 0.12, etire = 1, lum = [-0.55, -0.75], forme: fo = 0.55, pendant = 0 }) {
  const r = alea(seed), n = bruit(seed + 5), F = [];
  const x0 = Math.min(...amas.map(a => a[0] - a[2])), x1 = Math.max(...amas.map(a => a[0] + a[2])), y0 = Math.min(...amas.map(a => a[1] - a[2])), y1 = Math.max(...amas.map(a => a[1] + a[2]));
  // Le dessous : une masse sombre au bord dentelé
  for (const [x, y, R] of amas) for (let k = 0, m = R * R * 3.4 / (t * t) * d; k < m; k++) {
    const a = r() * 6.2832, q = Math.sqrt(r()) * R * 0.93;
    feuille(g, x + Math.cos(a) * q, y + Math.sin(a) * q * etire, r() * 3.14, t * 1.5, t * fo * 1.5, mele(cs[0], cs[1], r() * 0.6), 0.9);
  }
  for (const [x, y, R] of amas) for (let k = 0, m = R * R * 11 / (t * t) * d; k < m; k++) {
    const a = r() * 6.2832, q = Math.sqrt(r()) * R * (1 + 0.16 * n(x + a * 2.2, y)), px = x + Math.cos(a) * q, py = y + Math.sin(a) * q * etire;
    const nx = (px - x) / R, ny = (py - y) / (R * etire), nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const touffe = fbm(n, px / (t * 2.6), py / (t * 2.6), 2);
    if (touffe < -0.62 + trou) continue;
    const v = 0.42 + 0.34 * (nx * lum[0] + ny * lum[1]) + 0.1 * nz + 0.3 * touffe - 0.2 * lisse(y0, y1, py) + 0.1 * (0.5 - lisse(x0, x1, px)) + (r() - 0.5) * 0.16;
    F.push([v + r() * 0.12, px, py, pendant ? 1.57 + (r() - 0.5) * 0.7 : Math.atan2(ny, nx) + (r() - 0.5) * 2, v]);
  }
  F.sort((a, b) => a[0] - b[0]);
  for (const [, px, py, a, v] of F) feuille(g, px, py, a, t * (0.75 + r() * 0.5), t * fo * (0.8 + r() * 0.4), rampe(cs, v));
}
// Une pierre : volume, éclats, mousse par-dessus et ombre au pied. h : hauteur / largeur
export function pierre(g, x, y, R, { cs = ['#5c5a58', '#8f8b84', '#c6c0b2', '#f1ead8'], h = 0.62, seed = 1, mousse = 0.35, neige = false, ombre = 0.4 } = {}) {
  const n = bruit(seed), m = 1.35 * R, e = g.e;
  if (ombre) calque2(g, [x - 2 * R, y - R, 4 * R, 2.2 * R], c => { c.fillStyle = `rgba(20,30,28,${ombre})`; c.beginPath(); c.ellipse(x + R * 0.12, y + R * h * 0.72, R * 1.22, R * h * 0.5, 0, 0, 7); c.fill(); }, R * 0.12);
  const c = toile([x - m, y - m, 2 * m, 2 * m], e);
  pixels(c, (px, py) => {
    const u = (px - x) / R, v = (py - y) / (R * h), a = Math.atan2(v, u), bord = 1 + 0.13 * n(Math.cos(a) * 1.4 + 7, Math.sin(a) * 1.4) + 0.05 * n(Math.cos(a) * 5, Math.sin(a) * 5 + 3);
    const q = Math.hypot(u, v) / bord;
    if (q > 1.03) return null;
    const z = Math.sqrt(Math.max(0, 1 - q * q)), f = (dx, dy) => fbm(n, (px + dx) / R * 1.5 + 3, (py + dy) / R * 1.9, 4, 0.5), b = f(0, 0), dx = f(R * 0.1, 0) - b, dy = f(0, R * 0.1) - b;
    let l = 0.5 - 0.36 * u - 0.46 * v + 0.16 * z + 1.7 * (dx * 0.6 + dy * 0.8) + 0.12 * b;
    if (v > 0.45) l -= (v - 0.45) * 0.5;
    let k = rampe(cs, l);
    const ms = lisse(0.05, 0.4, b + mousse - 0.3 * v - 0.25) * (mousse > 0 ? 1 : 0);
    if (ms) k = mele(k, rampe(['#2f4a26', '#5d7f35', '#a3bf5c'], l), ms * 0.75);
    if (neige) k = mele(k, rampe(['#9fb4cc', '#dfe9f4', '#ffffff'], l + 0.25), lisse(-0.02, -0.28, v - 0.25 * n(px / R * 2, 5)));
    return [...k, 1 - lisse(1 - 1.6 / (R * e), 1.02, q)];
  });
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.canvas, Math.round((x - m - g.cadre[0]) * e), Math.round((y - m - g.cadre[1]) * e)); g.restore();
}
// Comme calque, mais limité à une petite zone (bien plus rapide)
export function calque2(g, zone, peindre, flou = 0, a = 1, mode = 'source-over') {
  const c = toile(zone, g.e); peindre(c);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.globalCompositeOperation = mode;
  if (flou) g.filter = `blur(${flou * g.e}px)`;
  g.drawImage(c.canvas, Math.round((zone[0] - g.cadre[0]) * g.e), Math.round((zone[1] - g.cadre[1]) * g.e)); g.restore();
}
