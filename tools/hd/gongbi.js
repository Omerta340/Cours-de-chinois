// La finition « gongbi » (工笔), dernière étape de toutes les images : trait d'encre fin sur chaque contour, pigments minéraux
// plus denses, reflets de plastique éteints, ombres chaudes, grain de la soie. Aucun pixel ne change de place ni d'opacité :
// les pièces des animations restent alignées.
import { borne, lisse, bruit, fbm, alea } from './peintre.js';

function flou(a, w, h, R) {
  R = Math.max(1, Math.round(R)); let s = a, t = new Float32Array(w * h);
  for (let p = 0; p < 2; p++) for (const [L, N, pas, saut] of [[w, h, 1, w], [h, w, w, 1]]) {
    for (let j = 0; j < N; j++) { const o = j * saut; let c = 0; for (let i = -R; i <= R; i++) c += s[o + Math.min(L - 1, Math.max(0, i)) * pas]; for (let i = 0; i < L; i++) { t[o + i * pas] = c / (2 * R + 1); c += s[o + Math.min(L - 1, i + R + 1) * pas] - s[o + Math.max(0, i - R) * pas]; } }
    s = t; t = new Float32Array(w * h);
  }
  return s;
}
// t : épaisseur du trait en pixels ; encre, pigment, brosse : forces (0 à 1,5) ; bord : trait sur le tour de la pièce (0 pour des pièces qui se touchent, comme les membres d'une mascotte)
export function gongbi(c, { t = 1.5, encre = 1, pigment = 1, brosse = 0.4, bord = 1, seed = 7 } = {}) {
  const w = c.width, h = c.height, g = c.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, w, h), d = im.data, N = w * h;
  const L = new Float32Array(N), A = new Float32Array(N), LA = new Float32Array(N);
  for (let i = 0, k = 0; i < N; i++, k += 4) { A[i] = d[k + 3] / 255; L[i] = (d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) / 255; LA[i] = L[i] * A[i]; }
  // les flous ne comptent que ce qui est peint : le vide autour d'une pièce ne fonce pas ses bords
  const net = R => { const a = flou(LA, w, h, R), b = flou(A, w, h, R), o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = b[i] > 0.02 ? a[i] / b[i] : L[i]; return [o, b]; };
  const [f1, a1] = net(Math.max(1, t * 0.5)), [f2] = net(t * 1.7), [f3] = net(t * 9);
  // la brosse : un bruit tiré le long des contours
  const B = new Float32Array(N), r = alea(seed), bl = new Float32Array(N), n = bruit(seed), n2 = bruit(seed + 4), Q = Math.round(t * 4);
  for (let i = 0; i < N; i++) bl[i] = r() - 0.5;
  if (brosse) for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const i = y * w + x; if (A[i] < 0.1) continue;
    let vx = -(f2[i + 2 * w] - f2[i - 2 * w]), vy = f2[i + 2] - f2[i - 2]; const m = Math.hypot(vx, vy); if (m < 0.004) { const a = 2.2 * n2(x / t / 40, y / t / 40); vx = Math.cos(a); vy = Math.sin(a); } else { vx /= m; vy /= m; }
    let s = 0; for (let q = -Q; q <= Q; q++) { const X = (x + vx * q + 0.5) | 0, Y = (y + vy * q + 0.5) | 0; if (X >= 0 && Y >= 0 && X < w && Y < h) s += bl[Y * w + X]; } B[i] = s / Math.sqrt(2 * Q + 1) * 3;
  }
  const C = [0, 0, 0], ENC = [44, 22, 14];
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const k = i * 4; if (!d[k + 3]) continue;
    const X = x / t, Y = y / t, l = L[i]; C[0] = d[k] / 255; C[1] = d[k + 1] / 255; C[2] = d[k + 2] / 255;
    const mx = Math.max(...C), mn = Math.min(...C), sat = mx - mn;
    // les blancs (porcelaine, riz, papier) gardent des ombres grises, pas mauves
    const mauve = Math.min(C[0], C[2]) - C[1]; if (mauve > 0) C[1] += mauve * lisse(0.24, 0.12, sat);
    // le volume : contraste local, et la lumière blanche d'un reflet ramenée à la couleur d'à côté
    let v = borne(0.3 * (l - f3[i]), -0.13, 0.1) * pigment + brosse * (0.042 * B[i] + 0.05 * fbm(n, X / 9, Y / 9, 3) + 0.035 * n(X / 2.1, Y / 2.1));
    const reflet = lisse(0.07, 0.26, l - f3[i]) * lisse(0.62, 0.9, l) * lisse(0.9, 0.62, f3[i]); v -= 0.2 * reflet * pigment;
    for (let j = 0; j < 3; j++) C[j] = v > 0 ? C[j] + (1 - C[j]) * v : C[j] * (1 + v * 1.25);
    // les pigments : plus denses au milieu, ombre terre et indigo, lumière ivoire
    const l2 = C[0] * 0.3 + C[1] * 0.59 + C[2] * 0.11, ks = 1 + pigment * 0.3 * lisse(0.03, 0.2, sat) * lisse(0.98, 0.7, l2) * (1 - 0.5 * lisse(0.55, 0.85, sat)), om = lisse(0.45, 0.08, l2) * pigment, lu = lisse(0.6, 0.95, l2) * pigment;
    for (let j = 0; j < 3; j++) { C[j] = l2 + (C[j] - l2) * ks; C[j] += om * [0.022, -0.006, 0.006][j]; C[j] *= 1 - lu * [0, 0.018, 0.075][j]; C[j] = borne(C[j]); C[j] += pigment * 0.11 * (C[j] * C[j] * (3 - 2 * C[j]) - C[j]) * 2; }
    // le trait : là où c'est plus sombre que le voisinage, et sur le bord de la pièce
    const dd = f2[i] - f1[i], tour = bord * 0.5 * lisse(0.1, 0.34, A[i] - a1[i]) * lisse(0.6, 0.95, A[i]), e = encre * borne(Math.max(lisse(0.012, 0.085, dd) * 0.72 * lisse(0.15, 0.7, A[i]), tour) * (0.82 + 0.3 * n(X / 5, Y / 5)), 0, 0.85);
    for (let j = 0; j < 3; j++) d[k + j] = borne(C[j] * (1 - e) + e * (ENC[j] / 255 * 0.7 + C[j] * 0.22)) * 255;
  }
  g.putImageData(im, 0, 0);
  return c;
}
