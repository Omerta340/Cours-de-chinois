// Les bâtiments du jardin et du village : tuiles vernissées, enduit à la chaux, bois laqué, pierre taillée. Pied en (0, 0).
import { alea, borne, lisse, bruit, fbm, cretes, mele, css, rampe, eclat, toile, pixels, calque2, brin, branche } from './peintre.js';
import { CADRES } from '../../js/hd.js';

export const TUILES = { ardoise: ['#1f2833', '#3c4a5b', '#66788b', '#9eb0bf', '#d6e0e6'], jade: ['#0c3b3a', '#1a645c', '#2f9181', '#6cc0a6', '#c6ecd6'], or: ['#7a4410', '#b9741a', '#e6a52c', '#f8cf5e', '#fff0b4'], rouge: ['#56120f', '#8e211a', '#c23c2b', '#e6745a', '#ffc3a8'] };
const LAQUE = ['#5e0f0d', '#971d17', '#c93427', '#ea6a4e', '#ffc2a4'], BOIS = ['#3a2113', '#6b4226', '#99673d', '#c99a66', '#efcf9f'], DORE = ['#8a5410', '#c98a1e', '#f0bd3c', '#ffe08a', '#fff6d0'];
const PIERRE = ['#6d675c', '#978f80', '#bdb5a3', '#dcd5c4', '#f5f0e2'];
export const gamme = c => [eclat(c, 0.42), eclat(c, 0.68), mele(c, c, 1), mele(c, '#fff6e0', 0.38), mele(c, '#fffbee', 0.75)]; // d'une teinte : de l'ombre à la lumière
const pose = (g, c, x, y) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.canvas, Math.round((x - g.cadre[0]) * g.e), Math.round((y - g.cadre[1]) * g.e)); g.restore(); };
const zone = (g, x, y, w, h, f) => { const c = toile([x, y, w, h], g.e); pixels(c, f); pose(g, c, x, y); };

// Bois : planche ou poutre (rond : colonne laquée, vert : veines debout)
export function bois(g, x, y, w, h, cs = BOIS, { vert = h > w, rond = false, seed = 1 } = {}) {
  const n = bruit(seed + ((x * 7 + y * 3) | 0));
  zone(g, x, y, w, h, (px, py) => {
    const u = (px - x) / w, v = (py - y) / h, t = vert ? u : v, l = vert ? py : px, a = vert ? px : py;
    const veine = 0.5 * n(l / 7, a * 1.5) + 0.35 * n(l / 3, a * 4.2) + 0.25 * n(l * 1.3, a * 6);
    let k = rond ? 0.86 - 1.0 * Math.abs(t - 0.3) ** 0.9 + 0.35 * lisse(0.12, 0, Math.abs(t - 0.27)) : 0.52 + 0.22 * lisse(0.18, 0, t) - 0.3 * lisse(0.8, 1, t);
    k += veine * (rond ? 0.1 : 0.2) - (rond && !vert ? 0 : 0.03);
    return rampe(cs, borne(k, 0.02, 0.98));
  });
}
// Mur enduit : traînées de pluie, humidité au pied, ombre du toit en haut
export function mur(g, x, y, w, h, c, { seed = 1, ombre = 9, sale = 1 } = {}) {
  const n = bruit(seed), cs = [mele(c, '#5a4634', 0.5), mele(c, '#8a7458', 0.26), mele(c, c, 1), mele(c, '#ffffff', 0.35)];
  zone(g, x, y, w, h, (px, py) => {
    const v = py - y, b = y + h - py, tache = fbm(n, px / 15, py / 13, 4), cou = fbm(n, px / 1.7, py / 26, 3);
    let k = 0.7 + 0.2 * tache + 0.1 * n(px * 1.7, py * 1.7) + 0.09 * cou * sale - 0.1 * (px - x) / w;
    k -= sale * 0.34 * lisse(11, 0, b + 5 * tache) + 0.42 * lisse(ombre, 0, v) * (ombre ? 1 : 0);
    let o = rampe(cs, borne(k)); if (sale) o = mele(o, '#7d8455', 0.22 * lisse(5, 0, b + 4 * cou));
    return o;
  });
  const r = alea(seed + 4); // fines fissures
  for (let i = 0; i < w * h / 1400; i++) { let px = x + r() * w, py = y + ombre + r() * (h - ombre); g.strokeStyle = css(cs[0], 0.35); g.lineWidth = 0.18; g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 5; k++) g.lineTo(px += (r() - 0.5) * 2.4, py += r() * 1.8); g.stroke(); }
}
// Pierre taillée, en assises
export function blocs(g, x, y, w, h, { cs = PIERRE, bl = 13, as = 1, seed = 2 } = {}) {
  const n = bruit(seed), H = h / as;
  zone(g, x, y, w, h, (px, py) => {
    const j = Math.floor((py - y) / H), o = (j % 2) * bl / 2 + seed, q = (px - x + o) / bl, i = Math.floor(q), u = (q - i) * bl, v = py - y - j * H, t = n(i * 3.7 + 0.5, j * 5.1 + 0.3) * 0.22;
    let k = 0.6 + t + 0.26 * fbm(n, px / 2.6, py / 2.6, 4) + 0.12 * n(px * 2.6, py * 2.6) + 0.22 * lisse(0.7, 0, v) - 0.3 * lisse(H - 0.8, H, v);
    if (u < 0.32 || u > bl - 0.2) k -= 0.42; if (as > 1 && v < 0.25) k -= 0.3;
    return rampe(cs, borne(k));
  });
}
// Toit à tuiles rondes. y : hauteur de l'avant-toit ; w, r : demi-largeurs en bas et au faîte ; l : relevé des coins
export function toit(g, { x = 0, y, w, r, h, cs = TUILES.ardoise, neige = false, l = 5, seed = 1, pas = 2.9, faite = true, bout = true }) {
  const n = bruit(seed), N = Math.round(2 * w / pas), M = Math.max(4, Math.round(h * 1.15 / 2.3)), hw = v => r + (w - r) * Math.max(0, v) ** 1.45, al = alea(seed + 1), T = Array.from({ length: 4000 }, () => al());
  const P = (u, v) => [x + u * hw(v), y - h + h * v - l * Math.abs(u) ** 5 * v * v];
  // Le dessous du toit, dans l'ombre
  g.fillStyle = css(eclat(cs[0], 0.6)); g.beginPath(); for (let i = 0; i <= 40; i++) { const [a, b] = P(-1 + i / 20, 1); g[i ? 'lineTo' : 'moveTo'](a, b + 1.6 - (Math.abs(-1 + i / 20) > 0.97 ? 1.4 : 0)); } for (let i = 40; i >= 0; i--) { const [a, b] = P(-1 + i / 20, 0.9); g.lineTo(a, b); } g.fill();
  zone(g, x - w - 1, y - h - l - 1, 2 * w + 2, h + l + 2, (px, py) => {
    let v = (py - y + h) / h, u = 0; for (let i = 0; i < 7; i++) { u = (px - x) / Math.max(0.5, hw(v)); v = (py - y + h + l * Math.min(1, Math.abs(u)) ** 5 * v * v) / h; }
    if (v < 0 || v > 1 || Math.abs(u) > 1) return null;
    const q = (u * 0.5 + 0.5) * N, i = Math.floor(q), t = q - i - 0.5, tube = Math.abs(t) < 0.31, m = v * M + (tube ? 0 : 0.5), j = Math.floor(m), s = m - j, z = T[(i * 57 + j * 131 + (tube ? 7 : 0)) % 4000];
    let k = tube ? 0.62 - 1.35 * t : 0.2 + 0.24 * s; // la tuile ronde accroche la lumière ; le creux reste dans l'ombre
    k += tube ? 0.14 * lisse(0.2, 0, s) - 0.36 * lisse(0.86, 1, s) : -0.2 * lisse(0.85, 1, s);
    k += (z - 0.5) * 0.2 + 0.14 * fbm(n, px / 9, py / 6, 3) - 0.13 * u + 0.12 * (0.5 - v) + 0.1 * lisse(0.8, 1, v);
    let c = rampe(cs, borne(k, 0.02, 0.98));
    if (z > 0.9) c = mele(c, '#8b8f57', 0.28); // une tuile moussue par-ci, par-là
    if (neige) { const f = fbm(n, px / 8, py / 5, 4), a = lisse(-0.42, -0.12, f - 0.5 * lisse(0.86, 1, v) + 0.1); c = mele(c, rampe(['#a9bdd6', '#dbe6f2', '#fbfdff'], 0.55 + k * 0.45), a * 0.95); }
    return [...c, lisse(0, 0.05, v) * 1];
  });
  // Bouts des tuiles : une rangée de disques le long de l'avant-toit
  for (let i = 0; i < N; i++) { const [a, b] = P((i + 0.5) / N * 2 - 1, 1), R = w / N * 0.62; g.fillStyle = css(cs[0]); g.beginPath(); g.arc(a + 0.12, b + 0.25, R * 1.12, 0, 7); g.fill(); g.fillStyle = css(neige ? '#eef4fa' : cs[2]); g.beginPath(); g.arc(a, b, R * 0.9, 0, 7); g.fill(); g.fillStyle = css(neige ? '#ffffff' : cs[3]); g.beginPath(); g.arc(a - R * 0.22, b - R * 0.25, R * 0.42, 0, 7); g.fill(); }
  // Arêtiers et faîtage
  const F = [cs[0], cs[1], cs[2], cs[3]];
  for (const d of [-1, 1]) { const L = []; for (let i = 0; i <= 5; i++) { const [a, b] = P(d, i / 5); L.push([a, b - 0.5, 1.5 + 0.25 * i]); } const [a, b] = P(d, 1); if (bout) L.push([a + d * 2.4, b - 2.4, 1.3], [a + d * 3.2, b - 5, 0.6]); branche(g, L, F, seed + d, 0.6); if (neige) branche(g, L.slice(0, -1).map(([p, q, z]) => [p - 0.1, q - 0.6, z * 0.6]), ['#cfdcea', '#ffffff'], 3, 0); }
  if (faite && r > 3) {
    zone(g, x - r - 1.6, y - h - 2.4, 2 * r + 3.2, 3.6, (px, py) => { const v = (py - y + h + 2.4) / 3.6, k = 0.72 - 0.5 * v + 0.12 * n(px / 2, py) - (Math.abs(((px - x) / 2.6) % 1) < 0.12 ? 0.18 : 0); return neige && v < 0.5 ? rampe(['#cfdcea', '#ffffff'], 1 - v) : rampe(cs, borne(k)); });
    for (const d of [-1, 1]) branche(g, [[x + d * (r - 0.4), y - h - 0.6, 2.8], [x + d * (r + 2.6), y - h - 1.6, 2.6], [x + d * (r + 4), y - h - 4.4, 1.6], [x + d * (r + 2.6), y - h - 6.4, 0.6]], F, seed + 5, 0.6);
  }
}
const trou = (g, f) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); f(g); g.fill(); g.restore(); };
const trait = (g, d, c, w, a = 1) => { g.strokeStyle = css(c, a); g.lineWidth = w; g.stroke(new Path2D(d)); };
// Une baguette de bois tracée : ombre, corps, filet de lumière
export const baguette = (g, d, cs, w) => { trait(g, d, cs[0], w * 1.25); trait(g, d, cs[2], w * 0.86); g.save(); g.translate(-w * 0.16, -w * 0.18); trait(g, d, cs[3], w * 0.3, 0.85); g.restore(); };
// Fenêtre à croisillons : un trou dans le mur (la lumière est derrière), un cadre et ses baguettes
export function croisee(g, x, y, w, h, cs = BOIS, motif = 0) {
  trou(g, c => c.rect(x, y, w, h));
  const gr = g.createLinearGradient(0, y, 0, y + h * 0.4); gr.addColorStop(0, 'rgba(10,8,14,.55)'); gr.addColorStop(1, 'rgba(10,8,14,0)'); g.fillStyle = gr; g.fillRect(x, y, w, h * 0.4);
  const X = t => x + w * t, Y = t => y + h * t; let d = '';
  if (motif === 1) { for (const t of [0.2, 0.4, 0.6, 0.8]) d += `M${X(t)} ${y}V${y + h}`; d += `M${x} ${Y(0.24)}H${x + w}M${x} ${Y(0.76)}H${x + w}`; }
  else d = `M${X(0.5)} ${y}V${Y(0.3)}M${X(0.5)} ${Y(0.7)}V${y + h}M${x} ${Y(0.5)}H${X(0.3)}M${X(0.7)} ${Y(0.5)}H${x + w}M${X(0.3)} ${Y(0.3)}H${X(0.7)}V${Y(0.7)}H${X(0.3)}ZM${X(0.16)} ${y}V${y + h}M${X(0.84)} ${y}V${y + h}M${x} ${Y(0.14)}H${x + w}M${x} ${Y(0.86)}H${x + w}`;
  baguette(g, d, cs, 0.85);
  bois(g, x - 1.6, y - 1.6, w + 3.2, 2, cs); bois(g, x - 2.2, y + h - 0.3, w + 4.4, 2.4, cs); bois(g, x - 1.6, y, 2, h, cs); bois(g, x + w - 0.4, y, 2, h, cs);
  g.fillStyle = 'rgba(20,12,8,.28)'; g.fillRect(x - 1.8, y + h + 2.1, w + 4, 1.1);
}
const sol = (g, w, y = 1, a = 0.35) => calque2(g, [-w * 1.3, y - 6, w * 2.6, 12], c => { c.fillStyle = `rgba(18,40,24,${a})`; c.beginPath(); c.ellipse(1.5, y, w, 2.6, 0, 0, 7); c.fill(); }, 1);
function balustrade(g, x0, x1, y, h, cs = LAQUE) { baguette(g, `M${x0} ${y - h}H${x1}`, cs, 1.7); baguette(g, `M${x0} ${y - h * 0.62}H${x1}M${x0} ${y - 0.8}H${x1}`, cs, 1); let d = ''; for (let x = x0 + 2; x < x1 - 1; x += 4.2) d += `M${x} ${y - h * 0.62}V${y - 1}M${x} ${y - h * 0.36}h4.2`; baguette(g, d, cs, 0.6); }
const colonne = (g, x, y0, y1, w, cs = LAQUE) => { bois(g, x - w / 2, y0, w, y1 - y0, cs, { rond: true, vert: true }); blocs(g, x - w * 0.8, y1 - 1.6, w * 1.6, 2.2, { bl: 40 }); };
const frise = (g, x0, x1, y, h) => { bois(g, x0, y, x1 - x0, h, ['#0d2f4a', '#1b5479', '#2f86a8', '#7cc3cf', '#d6f0ec']); for (let x = x0 + 2.4; x < x1 - 1; x += 4.4) { g.fillStyle = css(DORE[2]); g.beginPath(); g.ellipse(x, y + h * 0.5, 1.2, h * 0.24, 0, 0, 7); g.fill(); g.fillStyle = css(LAQUE[2]); g.beginPath(); g.arc(x + 2.2, y + h * 0.5, h * 0.14, 0, 7); g.fill(); } trait(g, `M${x0} ${y + 0.3}H${x1}M${x0} ${y + h - 0.3}H${x1}`, DORE[2], 0.4); };
// Consoles (dougong) sous l'avant-toit
const consoles = (g, x0, x1, y, pas = 6) => { for (let x = x0; x <= x1 + 0.1; x += pas) { bois(g, x - 1.7, y, 3.4, 1.2, ['#0c3b3a', '#1a645c', '#3aa18f', '#9adbc4']); bois(g, x - 1, y + 1.1, 2, 1.5, LAQUE); } };
const epi = (g, x, y, h) => { branche(g, [[x, y, 2.6], [x, y - h * 0.3, 1.4], [x, y - h * 0.45, 3.2], [x, y - h * 0.62, 1.2], [x, y - h * 0.8, 2.2], [x, y - h, 0.3]], [DORE[0], DORE[1], DORE[2], DORE[3], DORE[4]], 3, 0.3); };

export const BATIS = {
  pavillon: { e: 7, p(g, neige) {
    sol(g, 52, 2); blocs(g, -46, -6, 92, 6.4, { as: 2, bl: 11 }); blocs(g, -43, -7.4, 86, 2, { bl: 15, seed: 5 }); for (let i = 0; i < 3; i++) blocs(g, -10 - i * 1.6, -5.4 + i * 2.4, 20 + i * 3.2, 2.6, { bl: 40, seed: 8 + i });
    balustrade(g, -36, -10.5, -7, 12); balustrade(g, 10.5, 36, -7, 12);
    colonne(g, -23, -44, -7, 2.4, LAQUE.map(c => eclat(c, 0.7))); colonne(g, 23, -44, -7, 2.4, LAQUE.map(c => eclat(c, 0.7)));
    for (const x of [-35, -12, 12, 35]) colonne(g, x, -44, -6.4, 4.2);
    frise(g, -40, 40, -46, 4.6); for (const x of [-35, -12, 12, 35]) baguette(g, `M${x - 6} -41.4Q${x - 2.4} -40.6 ${x - 2.2} -36M${x + 6} -41.4Q${x + 2.4} -40.6 ${x + 2.2} -36`, ['#0c3b3a', '#1a645c', '#2f9181', '#9adbc4'], 1);
    consoles(g, -42, 42, -48.4); toit(g, { y: -47, w: 57, r: 17, h: 20, cs: TUILES.jade, neige, l: 6, seed: 4, faite: false });
    bois(g, -17, -69, 34, 4, LAQUE); consoles(g, -15, 15, -68.4, 5); toit(g, { y: -66.5, w: 35, r: 2, h: 18, cs: TUILES.jade, neige, l: 5, seed: 7, faite: false }); epi(g, 0, -83, 12);
    bois(g, -9.4, -58.6, 18.8, 9.6, ['#0b1c38', '#173258', '#264d80', '#5d86b8']); trait(g, 'M-9 -58.2h18v8.8h-18z', DORE[2], 0.7);
  } },
  portelune: { e: 7, p(g, neige) {
    sol(g, 58, 1.6); mur(g, -54, -48, 108, 48, '#f6f1e6', { seed: 5 }); blocs(g, -54.6, -4.6, 109.2, 5, { bl: 12, cs: ['#5d6166', '#83888c', '#a9adad', '#cfd1cc', '#ecece4'] });
    trou(g, c => c.arc(0, -24, 20, 0, 7));
    for (const [R, w, k] of [[21, 3.4, 0], [21.4, 1.2, 1]]) { g.strokeStyle = css(k ? '#e8e4d8' : '#8f8c84'); g.lineWidth = w; g.beginPath(); g.arc(0, -24, R, 0, 7); g.stroke(); }
    g.strokeStyle = 'rgba(30,30,34,.45)'; g.lineWidth = 1; g.beginPath(); g.arc(0, -24, 19.7, 3.3, 6.1); g.stroke(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; trait(g, `M${Math.cos(a) * 19.6} ${-24 + Math.sin(a) * 19.6}L${Math.cos(a) * 22.6} ${-24 + Math.sin(a) * 22.6}`, '#6f6c66', 0.3); }
    for (const x of [-46, 32]) { croisee(g, x, -36, 14, 14, ['#4f463a', '#7a6d5b', '#a39580', '#d6cab4']); }
    toit(g, { y: -47, w: 59, r: 55, h: 9, cs: TUILES.ardoise, neige, l: 3, seed: 3 });
  } },
  louchuang: { e: 7, p(g, neige) {
    sol(g, 42, 1.4); mur(g, -40, -40, 80, 40, '#f7f2e8', { seed: 9 }); blocs(g, -40.6, -5, 81.2, 5.2, { bl: 11, cs: ['#5d6166', '#83888c', '#a9adad', '#cfd1cc', '#ecece4'] });
    const G = ['#4f463a', '#7a6d5b', '#a39580', '#d6cab4'];
    trou(g, c => c.arc(-18, -21, 9.4, 0, 7)); g.save(); g.beginPath(); g.arc(-18, -21, 9.6, 0, 7); g.clip(); let d = ''; for (let i = -9; i <= 9; i += 4.5) d += `M${-18 + i} -31V-11M-28 ${-21 + i}H-8`; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) d += `M${-18 + i * 4.5 - 1.2} ${-21 + j * 4.5}a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0`; baguette(g, d, G, 0.6); g.restore(); baguette(g, 'M-28 -21a10 10 0 1 0 20 0a10 10 0 1 0 -20 0', G, 2);
    trou(g, c => { c.moveTo(18, -32); c.lineTo(29, -21); c.lineTo(18, -10); c.lineTo(7, -21); }); baguette(g, 'M12.5 -26.5L23.5 -15.5M15.2 -29.2L26.2 -18.2M9.8 -23.8L20.8 -12.8M23.5 -26.5L12.5 -15.5M20.8 -29.2L9.8 -18.2M26.2 -23.8L15.2 -12.8', G, 0.6); baguette(g, 'M18 -32.6L29.6 -21L18 -9.4L6.4 -21Z', G, 2);
    toit(g, { y: -39, w: 45, r: 41, h: 8, cs: TUILES.ardoise, neige, l: 2.6, seed: 6 });
  } },
  pagode: { e: 8, p(g, neige) {
    sol(g, 19, 1); blocs(g, -17, -3.4, 34, 4.2, { bl: 8 }); blocs(g, -14.4, -5.8, 28.8, 2.6, { bl: 7, seed: 5 });
    [[-6, 22, 15], [-22, 19.5, 13.6], [-36.6, 17, 12.4], [-49.8, 14.6, 11], [-61.6, 12.2, 10]].forEach(([y, w, h], i) => {
      const y0 = y - h; mur(g, -w / 2 + 1.5, y0, w - 3, h, '#d9553d', { seed: i + 2, ombre: 5, sale: 0.4 }); for (const x of [-w / 2 + 1, w / 2 - 2.6]) bois(g, x, y0, 1.7, h, LAQUE, { rond: true });
      trou(g, c => { c.moveTo(-2.4, y); c.lineTo(-2.4, y - h * 0.4); c.arc(0, y - h * 0.4, 2.4, 3.14, 0); c.lineTo(2.4, y); }); baguette(g, `M-2.6 ${y}V${y - h * 0.4}a2.6 2.6 0 0 1 5.2 0V${y}`, DORE, 0.7); balustrade(g, -w / 2 - 0.6, w / 2 + 0.6, y + 0.4, 2.6);
      frise(g, -w / 2 + 1, w / 2 - 1, y0 + 0.4, 1.8); toit(g, { y: y0 + 0.4, w: w / 2 + 4.4, r: w / 2 - 2.8, h: 4.4, cs: TUILES.jade, neige, l: 2.4, seed: i + 3, pas: 1.8, faite: false });
      if (i === 4) { toit(g, { y: y0 - 3.4, w: w / 2 - 2, r: 0.6, h: 5.6, cs: TUILES.jade, neige, l: 0.6, seed: 9, pas: 1.8, faite: false, bout: false }); epi(g, 0, y0 - 8, 13); }
    });
  } },
  shuixie: { e: 8, p(g, neige) {
    for (const x of [-22, -8, 8, 22]) bois(g, x - 1.2, -1, 2.4, 9, BOIS, { rond: true });
    bois(g, -27.6, -4.4, 55.2, 2.6, BOIS); bois(g, -27, -2, 54, 3, BOIS.map(c => eclat(c, 0.75)));
    balustrade(g, -25, 25, -4.4, 7.4); for (const x of [-21, -7, 7, 21]) colonne(g, x, -28, -4.4, 2.8); frise(g, -25, 25, -29.4, 3); consoles(g, -24, 24, -30.6, 6);
    toit(g, { y: -29.4, w: 33, r: 6, h: 13, cs: TUILES.jade, neige, l: 4.4, seed: 8, pas: 2.3 }); epi(g, 0, -43, 4.4);
  } },
  paifang: { e: 8, p(g, neige) {
    sol(g, 25, 1); for (const x of [-20, 20]) { colonne(g, x, -36, 0, 3.6); blocs(g, x - 3.6, -4, 7.2, 4.6, { bl: 30, as: 2 }); }
    frise(g, -20, 20, -29.6, 4); bois(g, -22, -34, 44, 3.4, LAQUE); frise(g, -23, 23, -37.4, 3); consoles(g, -21, 21, -38.8, 6);
    toit(g, { y: -37.6, w: 28, r: 20, h: 5.4, cs: TUILES.jade, neige, l: 3.4, seed: 3, pas: 2 });
    bois(g, -9.4, -46.4, 18.8, 8.6, ['#0b1c38', '#173258', '#264d80', '#5d86b8']); trait(g, 'M-9 -46h18v7.8h-18z', DORE[2], 0.7);
    toit(g, { y: -45.6, w: 14, r: 7.4, h: 5, cs: TUILES.jade, neige, l: 3, seed: 5, pas: 2 });
  } },
  pont: { e: 6, p(g) {
    const q = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c, Y = (x, m = 92) => { const t = (x - 118) / 146; return q(154, m, 154, t); };
    const n = bruit(3); // l'arche de bois, planche à planche
    zone(g, 116, 118, 150, 42, (x, y) => { const a = Y(x), b = 157 - 47 * 0.5 * (1 - ((x - 191) / 65) ** 2) * 1.0; if (x < 118 || x > 264 || y < a || y > Math.max(a + 5, x < 126 || x > 256 ? 157 : b)) return null; const v = (y - a) / 5; return rampe(LAQUE, borne(0.62 - 0.3 * lisse(0.4, 2.4, v) + 0.2 * lisse(0.3, 0, v) + 0.22 * n(x / 8, (y - a) * 1.6) - (((x - 118) % 5.4) < 0.4 ? 0.25 : 0))); });
    g.save(); g.translate(0, -1.2); baguette(g, 'M118 154.4Q191 92.4 264 154.4', BOIS, 2.2); g.restore();
    baguette(g, 'M119 144.6Q191 82.6 263 144.6', LAQUE, 2.2); baguette(g, 'M119 149Q191 87.2 263 149', LAQUE, 1.1);
    let d = ''; for (let i = 1; i < 34; i++) { const t = i / 34, x = q(119, 191, 263, t); d += `M${x} ${q(149, 87.2, 149, t)}V${q(153.6, 91.8, 153.6, t)}`; } baguette(g, d, LAQUE, 0.6);
    for (const t of [0.02, 0.15, 0.29, 0.43, 0.57, 0.71, 0.85, 0.98]) { const x = q(119, 191, 263, t), y = q(154, 92, 154, t); bois(g, x - 1.4, y - 13, 2.8, 13.4, LAQUE, { rond: true, vert: true }); branche(g, [[x, y - 12.6, 3.4], [x, y - 14.4, 3], [x, y - 16.4, 0.4]], DORE, 2, 0.2); }
  } },
  zigzag: { e: 7, p(g) {
    const P = [[1386, 238], [1408, 226], [1394, 214], [1424, 205], [1438, 194]], L = P.map(p => p.join(' ')).join('L');
    calque2(g, g.cadre, c => { c.strokeStyle = 'rgba(10,60,84,.45)'; c.lineWidth = 6; c.stroke(new Path2D(`M${P.map(([x, y]) => `${x} ${y + 5}`).join('L')}`)); }, 0.8);
    for (const [x, y] of P) bois(g, x - 1.2, y, 2.4, 6, BOIS, { rond: true });
    trait(g, `M${L}`, BOIS[0], 8.4); for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [c, e] = P[i + 1], l = Math.hypot(c - a, e - b), r = alea(i + 3), ux = (c - a) / l, uy = (e - b) / l; for (let k = -1.4; k < l + 1.4; k += 1.5) { const x = a + ux * k, y = b + uy * k, t = 0.45 + r() * 0.35; trait(g, `M${x - uy * 3.3} ${y + ux * 3.3 - 0.4}L${x + uy * 3.3} ${y - ux * 3.3 - 0.4}`, rampe(BOIS, t), 1.3); trait(g, `M${x - uy * 3.3 - 0.3} ${y + ux * 3.3 - 0.7}L${x + uy * 3.3 - 0.3} ${y - ux * 3.3 - 0.7}`, rampe(BOIS, t + 0.22), 0.4); } }
    g.save(); g.translate(0, -6); baguette(g, `M${L}`, LAQUE, 1.1); g.translate(0, 2.8); baguette(g, `M${L}`, LAQUE, 0.7); g.restore();
    for (const [x, y] of P) { bois(g, x - 0.9, y - 8, 1.8, 8, LAQUE, { rond: true, vert: true }); g.fillStyle = css(DORE[2]); g.beginPath(); g.arc(x, y - 8.4, 1.2, 0, 7); g.fill(); g.fillStyle = css(DORE[4]); g.beginPath(); g.arc(x - 0.35, y - 8.8, 0.4, 0, 7); g.fill(); }
  } },
  // Rocher de lettré : calcaire percé et sculpté par l'eau
  pierre: { e: 9, p(g, neige) {
    sol(g, 14, 1); const n = bruit(77), cs = ['#3f4a52', '#69767d', '#98a4a6', '#c8cfca', '#f3f3ea'], C = [[-3.4, -25, 3, 4.2], [4.2, -13, 2.6, 3.4], [-5.2, -8.4, 1.9, 2.4], [3.6, -30, 1.6, 2]];
    const dens = (x, y) => { let d = 1e3; for (const [a, b, r] of [[-2, -6, 9.5], [1, -16, 8.6], [-3, -25, 9], [3, -31, 8.4], [-1, -36, 5.4], [6, -7, 7]]) d = Math.min(d, Math.hypot(x - a, (y - b) * 0.92) - r); d += 2.6 * fbm(n, x / 6, y / 6, 4); for (const [a, b, p, q] of C) d = Math.max(d, 2.1 * (1 - Math.hypot((x - a) / p, (y - b) / q) + 0.25 * n(x / 2, y / 2))); return Math.max(d, y + 0.4); };
    zone(g, -19, -43, 38, 45, (x, y) => { const d = dens(x, y); if (d > 0.15) return null; const e = 0.35, gx = (dens(x + e, y) - dens(x - e, y)) / (2 * e), gy = (dens(x, y + e) - dens(x, y - e)) / (2 * e), b = lisse(-4.5, 0, d); let k = 0.52 + b * (-0.42 * gx - 0.46 * gy) + 0.26 * (cretes(n, x / 4.6, y / 6.5, 4) - 0.6) + 0.1 * n(x * 1.8, y * 1.8) - 0.12 * lisse(-20, 0, y); let c = rampe(cs, borne(k)); c = mele(c, '#7d9350', lisse(0.1, 0.4, fbm(n, x / 5 + 9, y / 7, 3) + lisse(-14, 0, y) * 0.3 - 0.12) * 0.5); if (neige) c = mele(c, '#ffffff', lisse(0.1, 0.6, -gy * b) * 0.95); return [...c, lisse(0.15, -0.1, d)]; });
    const r = alea(4); for (let i = 0; i < 26; i++) brin(g, (r() + r() - 1) * 17, 1.4, -1.57 + (r() - 0.5), 2 + r() * 4, 0.8, rampe(neige ? ['#c6d5e5', '#ffffff'] : ['#2f7a35', '#7cc24a', '#c6e37a'], r()), r() - 0.5);
  } },
};
export function bati(id, neige) { const B = BATIS[id], g = toile(CADRES[`bati-${id}`], B.e); B.p(g, neige); return g.canvas; }
