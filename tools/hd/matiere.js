// Peintre de matières (mascottes) : chaque forme devient un volume éclairé, puis reçoit sa matière —
// fourrure poil par poil, soie brodée, or, laque, corne, bois, lin. Couleurs et cernes fins du gongbi (工笔).
import { borne, lisse, bruit, fbm, alea, rvb, mele, css } from './peintre.js';

const feuille = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const unite = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
const LUM = unite(-0.42, -0.62, 0.66), MI = unite(LUM[0], LUM[1], LUM[2] + 1);
// eclat, finesse du reflet, douceur du passage à l'ombre
const MATIERES = { poil: [0, 1, 0.5], plume: [0.05, 8, 0.5], peau: [0.1, 14, 0.55], soie: [0.16, 9, 0.42], lin: [0.03, 6, 0.45], bois: [0.3, 26, 0.35], laque: [0.85, 60, 0.35], corne: [0.4, 30, 0.35], ecaille: [0.32, 22, 0.4], jade: [0.6, 46, 0.6], or: [0.5, 40, 0.3], papier: [0, 1, 0.5] };
const n1 = bruit(5), n2 = bruit(17), n3 = bruit(29);

// Distance au bord (transformée exacte, Felzenszwalb)
function distance(A, w, h) {
  const F = new Float32Array(w * h), n = Math.max(w, h), v = new Int32Array(n), z = new Float32Array(n + 1), f = new Float32Array(n);
  for (let i = 0; i < F.length; i++) F[i] = A[i] > 0.5 ? 1e9 : 0;
  const ligne = (o, pas, L) => {
    for (let i = 0; i < L; i++) f[i] = F[o + i * pas];
    let k = 0; v[0] = 0; z[0] = -1e9; z[1] = 1e9;
    for (let q = 1; q < L; q++) { let s; for (;;) { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); if (s <= z[k] && k > 0) k--; else break; } if (s > z[k]) k++; v[k] = q; z[k] = s; z[k + 1] = 1e9; }
    k = 0; for (let q = 0; q < L; q++) { while (z[k + 1] < q) k++; const p = v[k]; F[o + q * pas] = (q - p) * (q - p) + f[p]; }
  };
  for (let x = 0; x < w; x++) ligne(x, w, h);
  for (let y = 0; y < h; y++) ligne(y * w, 1, w);
  for (let i = 0; i < F.length; i++) F[i] = Math.sqrt(F[i]);
  return F;
}
function flou(a, w, h, R) {
  R = Math.round(R); if (R < 1) return a; let s = a, t = new Float32Array(w * h);
  for (let p = 0; p < 2; p++) for (const [L, N, pas, saut] of [[w, h, 1, w], [h, w, w, 1]]) {
    for (let j = 0; j < N; j++) { const o = j * saut; let c = 0; for (let i = -R; i <= R; i++) c += s[o + Math.min(L - 1, Math.max(0, i)) * pas]; for (let i = 0; i < L; i++) { t[o + i * pas] = c / (2 * R + 1); c += s[o + Math.min(L - 1, i + R + 1) * pas] - s[o + Math.max(0, i - R) * pas]; } }
    s = t; t = new Float32Array(w * h);
  }
  return s;
}
const NS = 'http://www.w3.org/2000/svg';
const chemin = d => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); return p; };

export class Peintre {
  // Une pièce : son cadre [x, y, l, h] en unités de dessin (la mascotte en fait 96), s pixels par unité
  constructor([x, y, l, h], s) { this.s = s; this.W = Math.ceil(l * s); this.H = Math.ceil(h * s); [this.c, this.g] = feuille(this.W, this.H); this.g.setTransform(s, 0, 0, s, -x * s, -y * s); }
  dans(f, corps) { this.g.save(); f(this.g); corps(); this.g.restore(); }
  miroir(corps) { this.dans(g => { g.translate(96, 0); g.scale(-1, 1); }, corps); }
  /* Un volume. m : matière · c : couleur, ou [haut, bas] · R : rondeur (unités) · alb(g) : motifs de couleur · rel(g) : relief (blanc : bosse, noir : creux), amp : sa hauteur
     centre [x, y, ax, ay] ou sens(x, y) → [dx, dy] : le sens du poil ; long, gros, dens : ses poils · ombre : portée sur ce qui est dessous · cerne : trait du contour */
  piece(d, { m = 'poil', c, R = 6, alb, rel, amp = 1, centre, sens, long = 2.2, gros = 0.2, dens = 9, ombre = 0.42, cerne = 0.5, force = 1, graine = 1, contraste = 1 }) {
    const { g, W, H } = this, M = g.getTransform(), k = Math.sqrt(Math.abs(M.a * M.d - M.b * M.c));
    const [mc, mg] = feuille(W, H); mg.setTransform(M); d.call ? d(mg) : mg.fill(new Path2D(d)); // d : un tracé, ou une fonction qui peint la silhouette (des lettres)
    const a = mg.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0, i = 3; y < H; y++) for (let x = 0; x < W; x++, i += 4) if (a[i]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return;
    const mar = Math.ceil(k * (m === 'poil' || m === 'plume' ? long : 0.5)) + 2; x0 -= mar; y0 -= mar; x1 += mar; y1 += mar;
    const w = x1 - x0 + 1, h = y1 - y0 + 1, N = w * h, A = new Float32Array(N);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const X = x + x0, Y = y + y0; if (X >= 0 && Y >= 0 && X < W && Y < H) A[i] = a[(Y * W + X) * 4 + 3] / 255; }
    const local = () => { const [c2, q] = feuille(w, h); q.setTransform(M); q.setTransform(new DOMMatrix([1, 0, 0, 1, -x0, -y0]).multiply(M)); return [c2, q]; };
    const D = distance(A, w, h); let Z = new Float32Array(N);
    for (let i = 0; i < N; i++) { D[i] /= k; const t = 1 - Math.min(1, D[i] / R); Z[i] = R * force * Math.sqrt(1 - t * t); }
    Z = flou(Z, w, h, (0.07 * R + 0.12) * k);
    if (rel) { const [, q] = local(); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = '#808080'; q.fillRect(0, 0, w, h); q.restore(); rel(q); const b = q.getImageData(0, 0, w, h).data; for (let i = 0; i < N; i++) Z[i] += (b[i * 4] - 128) / 128 * amp; }
    const [oc, og] = local();
    { const col = typeof c === 'string' || typeof c[0] === 'number' ? [c] : c; og.save(); og.setTransform(1, 0, 0, 1, 0, 0); const G = og.createLinearGradient(0, mar, 0, h - mar); col.forEach((v, i) => G.addColorStop(col.length > 1 ? i / (col.length - 1) : 0, css(v))); og.fillStyle = G; og.fillRect(0, 0, w, h); og.restore(); }
    alb?.(og);
    const im = og.getImageData(0, 0, w, h), o = im.data, [spec, fin, doux] = MATIERES[m], metal = m === 'or';
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const q = i * 4; if (!A[i]) { o[q + 3] = 0; continue; }
      const xm = x ? i - 1 : i, xp = x < w - 1 ? i + 1 : i, ym = y ? i - w : i, yp = y < h - 1 ? i + w : i;
      let nx = (Z[xm] - Z[xp]) * k / 2, ny = (Z[ym] - Z[yp]) * k / 2, nz = 1; const l0 = Math.hypot(nx, ny, 1); nx /= l0; ny /= l0; nz /= l0;
      const X = x / k, Y = y / k, l = Math.pow(borne((nx * LUM[0] + ny * LUM[1] + nz * LUM[2] + doux) / (1 + doux)), 1.05 * contraste);
      const sp = spec * Math.pow(borne(nx * MI[0] + ny * MI[1] + nz * MI[2]), fin), bord = Math.pow(1 - nz, 2.2), ce = cerne * Math.exp(-D[i] / 0.32);
      let tex = 1;
      if (m === 'soie') tex = 1 + 0.03 * Math.sin((X + Y) * 14) * Math.sin((X - Y) * 14) + 0.05 * fbm(n1, X * 2.4, Y * 0.5, 2);
      else if (m === 'lin') tex = 1 + 0.05 * Math.sin(X * 17) * Math.sin(Y * 17) + 0.05 * n1(X * 1.5, Y * 1.5);
      else if (m === 'corne' || m === 'jade') tex = 1 + 0.09 * fbm(n2, X * 0.9, Y * 0.9, 3);
      else if (m === 'bois') tex = 1 + 0.16 * fbm(n2, X * 2.8, Y * 0.35, 3);
      else if (m === 'peau' || m === 'papier') tex = 1 + 0.025 * n1(X * 3, Y * 3);
      for (let j = 0; j < 3; j++) {
        let v = borne(o[q + j] / 255 * tex), r;
        if (metal) { const e = -0.4 * nx - 0.85 * ny, t = borne(0.5 + e * 0.75 + 0.13 * Math.sin(e * 8 + 1)); const b = v; r = t < 0.35 ? b * b * [0.62, 0.42, 0.3][j] + (b * [0.86, 0.74, 0.6][j] - b * b * [0.62, 0.42, 0.3][j]) * (t / 0.35) : t < 0.7 ? b * ([0.86, 0.74, 0.6][j] + ([1.06, 1.04, 1][j] - [0.86, 0.74, 0.6][j]) * (t - 0.35) / 0.35) : b * [1.06, 1.04, 1][j] + (([1, 0.97, 0.8][j]) - b * [1.06, 1.04, 1][j]) * (t - 0.7) / 0.3; }
        else {
          const so = Math.pow(v, 1.4) * [0.72, 0.58, 0.6][j];
          r = so + (v * 1.08 - so) * l + v * [0.17, 0.11, 0.07][j] * borne(ny) * 0.7 + v * [0.03, 0.05, 0.1][j] * borne(nx) + (1 - v) * bord * 0.16 * borne(0.4 - ny);
        }
        r += (1 - r) * borne(sp * [1, 0.97, 0.9][j]);
        r *= 1 - ce * [0.62, 0.8, 0.78][j];
        o[q + j] = borne(r) * 255;
      }
      o[q + 3] = A[i] * 255;
    }
    og.putImageData(im, 0, 0);
    if (m === 'poil' || m === 'plume') this.poils(og, o, A, w, h, x0, y0, M, k, { centre, sens, long, gros, dens, graine });
    // l'ombre posée sur ce qui est déjà peint dessous
    if (ombre) { mg.globalCompositeOperation = 'source-in'; mg.setTransform(1, 0, 0, 1, 0, 0); mg.fillStyle = 'rgb(48,20,22)'; mg.fillRect(0, 0, W, H); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = ombre; g.filter = `blur(${0.95 * k}px)`; g.drawImage(mc, 0.3 * k, 1 * k); g.restore(); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(oc, x0, y0); g.restore();
  }
  // Les poils : du bord vers le centre, pour que chaque mèche recouvre la racine de la suivante
  poils(og, o, A, w, h, x0, y0, M, k, { centre = [48, 42], sens, long, gros, dens, graine }) {
    const r = alea(graine * 7 + 3), I = M.inverse(), L = [], n = dens * w * h / k / k;
    const dir = sens || ((x, y) => [(x - centre[0]) * (centre[2] || 1), (y - centre[1]) * (centre[3] || 1)]);
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, q = (y | 0) * w + (x | 0); if (A[q] < 0.5) continue;
      const X = x + x0, Y = y + y0, ux = I.a * X + I.c * Y + I.e, uy = I.b * X + I.d * Y + I.f, d = dir(ux, uy);
      L.push([x, y, q, M.a * d[0] + M.c * d[1], M.b * d[0] + M.d * d[1], sens ? ux * d[0] + uy * d[1] : Math.hypot(d[0], d[1]), ux, uy]);
    }
    L.sort((a, b) => b[5] - a[5]);
    og.save(); og.setTransform(1, 0, 0, 1, 0, 0);
    for (const [x, y, q, dx, dy, , ux, uy] of L) {
      const meche = n2(ux * 0.42, uy * 0.42), a = Math.atan2(dy, dx) + n3(ux * 0.3, uy * 0.3) * 0.55 + (r() - 0.5) * 0.45, l = long * k * (0.5 + 0.75 * r()), e = 0.88 + 0.25 * r() + 0.1 * meche, W2 = gros * k * (0.35 + 0.35 * r());
      const cx = Math.cos(a), cy = Math.sin(a), tx = x + cx * l - cy * l * 0.18 * meche, ty = y + cy * l + cx * l * 0.18 * meche, j = q * 4;
      og.fillStyle = `rgba(${Math.min(255, o[j] * e) | 0},${Math.min(255, o[j + 1] * e) | 0},${Math.min(255, o[j + 2] * e) | 0},.8)`;
      og.beginPath(); og.moveTo(x - cy * W2, y + cx * W2); og.quadraticCurveTo(x + cx * l * 0.55 - cy * W2, y + cy * l * 0.55 + cx * W2, tx, ty); og.quadraticCurveTo(x + cx * l * 0.55 + cy * W2, y + cy * l * 0.55 - cx * W2, x + cy * W2, y - cx * W2); og.fill();
    }
    og.restore();
  }
  // Trait d'encre effilé (« tête de clou, queue de rat ») ; eff : part effilée au début et à la fin
  trait(d, w = 0.7, c = '#33231c', { o = 1, eff = [0.3, 0.5], atop = false } = {}) {
    const { g } = this; g.save(); g.fillStyle = css(c); g.globalAlpha *= o; if (atop) g.globalCompositeOperation = 'source-atop';
    for (const s of d.match(/M[^M]+/g)) {
      const p = chemin(s), L = p.getTotalLength(), n = Math.max(6, Math.ceil(L * 3)), G = [], Dd = [];
      for (let i = 0; i <= n; i++) { const t = i / n, P = p.getPointAtLength(L * t), Q = p.getPointAtLength(Math.min(L, L * t + 0.05)), Q0 = p.getPointAtLength(Math.max(0, L * t - 0.05)), a = Math.atan2(Q.y - Q0.y, Q.x - Q0.x), e = w / 2 * (0.12 + 0.88 * Math.min(1, lisse(0, eff[0] + 1e-3, t) + (eff[0] ? 0 : 1)) * Math.min(1, lisse(0, eff[1] + 1e-3, 1 - t) + (eff[1] ? 0 : 1))); G.push([P.x - Math.sin(a) * e, P.y + Math.cos(a) * e]); Dd.unshift([P.x + Math.sin(a) * e, P.y - Math.cos(a) * e]); }
      g.beginPath(); [...G, ...Dd].forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.closePath(); g.fill();
    }
    g.restore();
  }
  // Tube effilé le long d'un trait : queues, cornes, moustaches (contour prêt pour piece) ; r0 → r1 : son épaisseur
  static tube(d, r0, r1, bosse = 0) {
    const p = chemin(d), L = p.getTotalLength(), n = Math.ceil(L * 2), G = [], Dd = [], axe = [];
    for (let i = 0; i <= n; i++) { const t = i / n, P = p.getPointAtLength(L * t), Q = p.getPointAtLength(Math.min(L, L * t + 0.1)), Q0 = p.getPointAtLength(Math.max(0, L * t - 0.1)), a = Math.atan2(Q.y - Q0.y, Q.x - Q0.x), e = r0 + (r1 - r0) * t + bosse * Math.sin(Math.PI * t); axe.push([P.x, P.y, Math.cos(a), Math.sin(a)]); G.push(`${(P.x - Math.sin(a) * e).toFixed(2)} ${(P.y + Math.cos(a) * e).toFixed(2)}`); Dd.unshift(`${(P.x + Math.sin(a) * e).toFixed(2)} ${(P.y - Math.cos(a) * e).toFixed(2)}`); }
    const f = axe.at(-1), b = axe[0], rond = (q, r, s) => r > 0.4 ? `a${r} ${r} 0 0 ${s} ${(q[3] * 2 * r).toFixed(2)} ${(-q[2] * 2 * r).toFixed(2)}` : '';
    const contour = `M${G.join('L')}${rond(f, r1, 0)}L${Dd.join('L')}${r0 > 0.4 ? `a${r0} ${r0} 0 0 0 ${(-b[3] * 2 * r0).toFixed(2)} ${(b[2] * 2 * r0).toFixed(2)}` : ''}z`;
    return { d: contour, sens: (x, y) => { let m = 1e9, r = axe[0]; for (const q of axe) { const e = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (e < m) { m = e; r = q; } } return [r[2], r[3]]; } };
  }
  // Voile de couleur fondu, posé seulement sur ce qui est déjà peint (atop) ou librement
  voile(d, c, o = 0.5, f = 1, atop = true) { const { g, s } = this; g.save(); if (atop) g.globalCompositeOperation = 'source-atop'; g.globalAlpha = o; if (f) g.filter = `blur(${f * s}px)`; g.fillStyle = css(c); g.fill(new Path2D(d)); g.restore(); }
}
export { mele, css, rvb, lisse, borne, alea };
