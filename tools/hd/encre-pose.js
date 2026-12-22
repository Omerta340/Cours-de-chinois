// La goutte d'encre qui se pose sur le papier quand on change d'écran (art/encre-pose.webp) : bord plus sombre, franges irrégulières, éclaboussures. Sert de masque, dans la couleur de l'encre.
const mod = v => v - Math.floor(v), h = (x, y) => mod(Math.sin(x * 127.1 + y * 311.7) * 43758.5453), lisse = t => t * t * (3 - 2 * t), marche = (a, b, v) => lisse(Math.max(0, Math.min(1, (v - a) / (b - a))));
const bruit = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = lisse(x - i), v = lisse(y - j), a = h(i, j), b = h(i, j + 1); return (a + (h(i + 1, j) - a) * u) * (1 - v) + (b + (h(i + 1, j + 1) - b) * u) * v; };
const nuage = (x, y) => { let s = 0; for (let k = 0, a = 0.5; k < 6; k++, a /= 2, x *= 2.03, y *= 2.03) s += a * bruit(x + k * 17, y); return s; };
export function peinsPose() {
  const T = 720, c = document.createElement('canvas'), g = c.getContext('2d'), I = g.createImageData(T, T), G = Array.from({ length: 26 }, (_, i) => { const a = h(i, 1) * 6.283, d = 0.74 + 0.2 * h(i, 2); return [Math.cos(a) * d, Math.sin(a) * d, 0.006 + 0.022 * h(i, 3) ** 2]; });
  c.width = c.height = T;
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
    const x = i / T * 2 - 1, y = j / T * 2 - 1, r = Math.hypot(x, y), n = nuage(x * 3 + 9, y * 3 + 9), f = nuage(x * 11 + 40, y * 11), bord = 0.62 + 0.34 * (nuage(x * 1.6 + 5, y * 1.6 + 3) - 0.5) + 0.16 * (n - 0.5) + 0.09 * (f - 0.5), q = bord - r; // distance au bord de la tache
    let a = marche(-0.01, 0.03, q) * (0.2 + 0.34 * n + 0.3 * Math.exp(-(((q - 0.022) / 0.02) ** 2)) + 0.42 * marche(0.6, 0, r)) * (0.7 + 0.6 * f) + 0.2 * marche(-0.24, 0, q) * n; // lavis, cerne, cœur, halo d'eau
    for (const [X, Y, R] of G) a = Math.max(a, 0.8 * marche(R, R * 0.7, Math.hypot(x - X, y - Y) + 0.01 * (f - 0.5)));
    I.data[(j * T + i) * 4 + 3] = 255 * Math.min(1, a) * marche(1, 0.92, r);
  }
  g.putImageData(I, 0, 0); return c;
}
