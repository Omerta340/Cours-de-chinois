// Les 16 villes et la carte de Chine, peintes en haute définition à partir de js/villes-encre.js et js/carte-encre.js. Leurs morceaux « data-peint » (ciel, montagnes,
// eau, arbres, murs, tours, toits…) sont repeints ici avec leur vraie matière ; le reste du dessin passe par le relief (relief.js).
import { gongbi } from './gongbi.js';
import { alea, borne, lisse, entre, bruit, fbm, cretes, mele, css, rampe, eclat, rvb, toile, pixels, masqueDe, calque2, brin, feuille, branche, feuillage } from './peintre.js';
import { nuage, montagne } from './fonds.js';
import { gamme, blocs, toit } from './batis.js';
import { pin, saule } from './arbres.js';
import { relief } from './relief.js';
import { CADRES } from '../../js/hd.js';

const E = 3.5;
let CADRE; // celui du dessin en cours
const plein = (g, d) => masqueDe(g.cadre, g.e, c => c.fill(new Path2D(d)));
const image = (g, c, x, y, w, h) => { g.imageSmoothingQuality = 'high'; g.drawImage(c, x, y, w, h); };
const garde = new Map(), une = (k, f) => { if (!garde.has(k)) garde.set(k, f()); return garde.get(k); };
const ombre = (g, x, y, rx, ry, a = 0.35) => calque2(g, [x - rx * 1.6, y - ry * 2.5, rx * 3.2, ry * 5], c => { c.fillStyle = `rgba(24,30,30,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }, ry * 0.5);
let ciel, k0 = 1; // les couleurs du ciel de la ville, et une graine qui avance d'un morceau à l'autre

const P = {
  // Ciel : dégradé, voiles de nuages étirés, brume claire à l'horizon ; le jour, bleu d'azurite en haut et ivoire chaud en bas
  ciel(g, { cs }) {
    const nuit = rvb(cs[0])[1] < 90, [a, , b] = rvb(cs[0]); ciel = cs = nuit ? cs : cs.map((c, i) => { const u = i / (cs.length - 1); return mele(c, u > 0.6 ? '#ffe2a6' : b >= a ? '#3d93cc' : '#e88a3c', 0.36 * Math.abs(1 - 2 * u)); });
    const n = bruit(cs.length + (b | 0));
    pixels(g, (x, y) => {
      const t = y / 150, v = fbm(n, x / 95 + y / 60, y / 17, 5, 0.55), c = rampe(cs, t + 0.05 * v);
      const k = lisse(0.02, 0.6, v) * (nuit ? 0.12 : 0.42) * lisse(1.1, 0.3, t), l = nuit ? 0 : 0.16 * lisse(190, 0, Math.hypot(x - 40, y * 1.3));
      return mele(mele(c, nuit ? cs[2] : '#fffaf0', k), '#fff6e0', l);
    });
  },
  soleil(g, { x, y, r, c }) {
    g.save(); g.globalCompositeOperation = 'screen';
    for (const [R, a] of [[r * 7, 0.42], [r * 2.6, 0.5]]) { const d = g.createRadialGradient(x, y, r * 0.6, x, y, R); d.addColorStop(0, css(c, a)); d.addColorStop(1, css(c, 0)); g.fillStyle = d; g.fillRect(0, 0, 360, 220); }
    g.restore();
    const d = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); d.addColorStop(0, '#fffbe8'); d.addColorStop(0.75, css(mele(c, '#fff0c4', 0.45))); d.addColorStop(1, css(c)); g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  },
  etoiles(g, { n, h }) {
    const r = alea(n);
    for (let i = 0; i < n * 3; i++) { const x = r() * 360, y = r() * h, t = 0.25 + r() ** 4 * 0.9, d = g.createRadialGradient(x, y, 0, x, y, t * 3); d.addColorStop(0, '#fffef6'); d.addColorStop(0.25, 'rgba(235,240,255,.75)'); d.addColorStop(1, 'rgba(200,215,255,0)'); g.globalAlpha = 0.4 + r() * 0.6; g.fillStyle = d; g.beginPath(); g.arc(x, y, t * 3, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  },
  nuage(g, { x, y, s, c }) {
    // un cumulus : des boules qui s'empilent, du fond vers l'avant, lumière ivoire en haut à gauche, ventre gris doré
    const B = alea(k0 * 7), o = mele(mele(ciel[1], c, 0.4), '#c9a878', 0.3), L = [];
    for (let i = 0; i < 64; i++) { const u = B() * 2 - 1, H = Math.sqrt(1 - u * u) * (0.72 + 0.28 * Math.sin(u * 5 + k0)), v = B(), R = (3 + 6.4 * H) * (0.55 + 0.6 * B()); L.push([x + 24 * s + u * 27 * s, y + (5 - v * 17 * H) * s, R * s, v]); }
    L.sort((a, b) => b[3] - a[3]);
    for (const [X, Y, R, v] of L) { const d = g.createRadialGradient(X - R * 0.4, Y - R * 0.5, 0, X, Y, R), l = 0.35 + 0.65 * v; d.addColorStop(0, css(mele(o, '#fffbee', l))); d.addColorStop(0.55, css(mele(o, '#fff6e2', l * 0.85), 0.92)); d.addColorStop(0.86, css(mele(o, '#fff2da', l * 0.5), 0.6)); d.addColorStop(1, css(o, 0)); g.fillStyle = d; g.fillRect(X - R, Y - R, 2 * R, 2 * R); }
  },
  // trou : une arche, percée après coup
  mont(g, { d, c, trou, ...o }) {
    if (trou) { const t = toile(g.cadre, g.e); P.mont(t, { d, c, ...o }); t.globalCompositeOperation = 'destination-out'; t.fill(new Path2D(trou)); g.drawImage(t.canvas, ...CADRE); return; }
    const f = mele(c, '#33465a', 0.42);
    montagne(g, d, { cs: [f, mele(f, c, 0.6), mele(c, '#fff8e4', 0.22), mele(c, '#fffbe8', 0.62)], brume: mele(ciel?.at(-1) || '#f6f1e4', c, 0.25), h: 50, seed: k0 * 3 + 5, plis: 12, relief: 0.7, pics: 5, ...o });
    const [R, V, B] = rvb(c); if (V > R && V >= B) foret(g, d, c);
  },
  // Prairie : touffes au loin, vrais brins devant, fleurs si on en demande
  pre(g, { d, c, fleurs = 0, tons = [] }) {
    const m = plein(g, d), n = bruit(k0), r = alea(k0 + 2), cs = [eclat(c, 0.62), eclat(c, 0.86), mele(c, '#e9f08a', 0.3), mele(c, '#fbffc8', 0.6)];
    pixels(g, (x, y, s) => { const a = m(x, y); if (!a) return null; return mele(s, rampe(cs, 0.52 + 0.4 * fbm(n, x / 38, y / 9, 4) + 0.12 * n(x / 2, y) - 0.2 * lisse(150, 220, y)), a); });
    const L = []; for (let i = 0; i < 9000; i++) { const y = 136 + 84 * Math.sqrt(r()), x = r() * 360; if (m(x, y) > 0.9) L.push([y, x]); }
    L.sort((a, b) => a[0] - b[0]);
    const pas = fleurs ? Math.max(1, Math.floor(L.length / fleurs)) : 0;
    L.forEach(([y, x], i) => { const k = entre(0.5, 1.7, lisse(140, 220, y)); brin(g, x, y, -1.57 + (r() - 0.5) * 0.9, (1.6 + r() * 2.2) * k, 0.42 * k, rampe(cs, 0.15 + r() * 0.8), (r() - 0.5) * 0.5, 0.8); if (pas && i % pas === 0) fleur(g, x, y - 2 * k, 1.5 * k * (0.7 + r() * 0.5), tons[Math.floor(r() * tons.length)], r); });
  },
  // Terre battue ou dalles : grain étiré par la perspective, cailloux
  sol(g, { d, c, dalles = 0 }) {
    const m = plein(g, d), n = bruit(k0 + 4), cs = [eclat(c, 0.6), eclat(c, 0.86), mele(c, '#fff4da', 0.25), mele(c, '#fffaf0', 0.62)];
    pixels(g, (x, y, s) => {
      const a = m(x, y); if (!a) return null; const p = entre(0.5, 1.6, lisse(130, 220, y)); let l = 0.55 + 0.34 * fbm(n, x / (16 * p), y / (4 * p), 5, 0.6) + 0.1 * n(x * 1.3 / p, y * 3 / p) - 0.12 * lisse(180, 220, y);
      if (dalles) { const q = y / (5 * p), j = Math.floor(q), u = ((x - 180) / p + j * 4.7) / 13, i = Math.floor(u); l += 0.16 * n(i * 3.3 + 0.4, j * 2.7) - (q - j < 0.12 || u - i < 0.04 ? 0.24 : 0); }
      return mele(s, rampe(cs, l), a);
    });
  },
  mur(g, { d, c, z: [x, y, w, h], as = 3, bl = 9, patine = 0.3 }) {
    g.save(); g.clip(new Path2D(d)); const t = toile([x, y, w, h], g.e), n = bruit(k0); blocs(t, x, y, w, h, { cs: gamme(c), bl, as: h / as, seed: k0 });
    pixels(t, (a, b, s) => mele(s, eclat(c, 0.5), patine * lisse(-0.1, 0.6, fbm(n, a / 26, b / 40, 4) + 0.35 * (b - y) / h))); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(t.canvas, Math.round((x - g.cadre[0]) * g.e), Math.round((y - g.cadre[1]) * g.e)); g.restore();
  },
  // Falaise : strates, fissures, lumière rasante
  roc(g, { d, c, pas = 9 }) {
    const m = plein(g, d), n = bruit(k0 + 1), H = (x, y) => 0.72 * cretes(n, x / (pas * 1.3), y / pas, 5, 0.55) + 0.28 * fbm(n, x / 34, y / 4.6 + 1.6 * fbm(n, x / 30, y / 30, 2), 4), cs = [eclat(c, 0.36), eclat(c, 0.7), mele(c, '#fff0d0', 0.2), mele(c, '#fff8e6', 0.7)];
    pixels(g, (x, y, s) => { const a = m(x, y); if (!a) return null; const b = H(x, y); return mele(s, rampe(cs, 0.52 + (b - H(x + 0.8, y + 1)) * 1.9 + 0.6 * (b - 0.5) + 0.14 * n(x * 1.1, y * 1.3)), a); });
  },
  neige(g, { d }) {
    const m = plein(g, d), n = bruit(k0), r = alea(k0);
    pixels(g, (x, y, s) => { const a = m(x, y); if (!a) return null; const H = (u, v) => fbm(n, u / 46, v / 9, 4); return mele(s, rampe(['#7f97c4', '#b7c9e6', '#e8f0fa', '#ffffff'], 0.62 + (H(x, y) - H(x + 1.5, y + 1)) * 4 + 0.3 * H(x, y) + 0.05 * n(x * 2, y * 3)), a); });
    for (let i = 0; i < 260; i++) { const x = r() * 360, y = 168 + r() * 52; if (m(x, y) > 0.9) { g.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; g.beginPath(); g.arc(x, y, 0.15 + r() * 0.3, 0, 7); g.fill(); } }
  },
  // Eau : elle reflète tout ce qui est déjà peint au-dessus, brouillé par les vagues, puis des éclats de lumière
  eau(g, { y0, y1, c, reflet }) {
    if (rvb(ciel[0])[1] >= 90) c = mele(c, '#1c7f96', 0.38); // le jour, un bleu-vert de malachite
    const n = bruit(y0 + k0), n2 = bruit(y1), f = toile(g.cadre, g.e); f.setTransform(1, 0, 0, 1, 0, 0); f.filter = `blur(${0.5 * g.e}px)`; f.drawImage(g.canvas, 0, 0);
    const W = g.canvas.width, D = f.getImageData(0, 0, W, g.canvas.height).data, cs = [eclat(c, 0.58), c, mele(c, '#ffffff', 0.34)];
    pixels(g, (x, y) => {
      if (y < y0 || y > y1) return null;
      const t = (y - y0) / 80, k = entre(0.42, 2.6, t), v = fbm(n, x / (10 * k), y / (1.25 * k), 4, 0.55), i = borne((x + v * 5 * k) * g.e | 0, 0, W - 1), j = borne((y0 - 0.6 - (y - y0) * 1.12 + v * 7 * k) * g.e | 0, 0, y0 * g.e - 1 | 0), q = (j * W + i) * 4;
      let o = mele(rampe(cs, 0.52 + v * 0.75 - t * 0.2), [D[q], D[q + 1], D[q + 2]], borne(0.66 - 0.3 * t));
      o = mele(o, reflet, 0.55 * lisse(0.3, 0.58, fbm(n2, x / (8 * k), y / (0.75 * k), 3)));
      return mele(o, eclat(c, 0.4), 0.45 * lisse(1.3, 0, y - y0));
    });
  },
  arbre(g, { x, y, s, c }) {
    ombre(g, x + s, y, 8 * s, 1.5 * s); branche(g, [[x, y + 0.6 * s, 2.4 * s], [x + 0.4 * s, y - 5 * s, 1.5 * s], [x - 0.3 * s, y - 11 * s, 1 * s]], ['#33241a', '#5a4230', '#8b6d50', '#c4a47e'], k0, 0.6);
    feuillage(g, [[x, y - 12 * s, 6 * s], [x - 4.6 * s, y - 9.4 * s, 4.4 * s], [x + 4.8 * s, y - 9.6 * s, 4.4 * s], [x + 1.2 * s, y - 16 * s, 4.6 * s]], { cs: [eclat(c, 0.45), eclat(c, 0.75), mele(c, '#d8e87a', 0.15), mele(c, '#eaf59a', 0.5), '#f6fbc8'], t: 1.25 * Math.sqrt(s), d: 0.8, seed: k0, trou: 0.04 });
  },
  pin(g, { x, y, s, neige }) { ombre(g, x + s, y, 10 * s, 1.5 * s); const k = 0.17 * s, [a, b, w, h] = CADRES.pin; image(g, une(`pin${neige}`, () => pin(neige ? 'hiver' : 'ete')), x + a * k, y + b * k, w * k, h * k); },
  saule(g, { x, y, s }) { ombre(g, x + s, y, 9 * s, 1.6 * s); const k = 0.42 * s, [a, b, w, h] = CADRES.saule; for (const p of ['fond', 'tronc', 'devant']) image(g, une(`saule${p}`, () => teinte(saule('ete', p), '#2f5a3c', 0.34)), x + (a - 49) * k, y + (b - 163) * k, w * k, h * k); },
  bambou(g, { x, h, l = 3 }) {
    const r = alea(x * 7 + h), b = 220, S = 15, cs = ['#234a1f', '#4d8038', '#8dbb58', '#d3e99a'], L = [];
    for (let y = b; y > b - h; y -= S) {
      const X = x + (r() - 0.5) * 0.5, y1 = Math.max(b - h, y - S), d = g.createLinearGradient(X - l / 2, 0, X + l / 2, 0); d.addColorStop(0, css(cs[2])); d.addColorStop(0.3, css(cs[3])); d.addColorStop(0.6, css(cs[1])); d.addColorStop(1, css(cs[0]));
      g.fillStyle = d; g.beginPath(); g.moveTo(X - l * 0.56, y); g.quadraticCurveTo(X - l * 0.42, (y + y1) / 2, X - l * 0.56, y1); g.lineTo(X + l * 0.56, y1); g.quadraticCurveTo(X + l * 0.42, (y + y1) / 2, X + l * 0.56, y); g.fill();
      g.fillStyle = css(cs[3], 0.9); g.fillRect(X - l * 0.6, y1 - 0.25, l * 1.2, 0.5); g.fillStyle = css(cs[0], 0.8); g.fillRect(X - l * 0.6, y1 + 0.3, l * 1.2, 0.5); L.push([X, y1]);
    }
    for (const [X, Y] of L) for (const s of [-1, 1]) {
      if (r() < 0.35) continue; const q = 7 + r() * 13, a = s > 0 ? -0.5 : -2.64, px = X + Math.cos(a) * q, py = Y + Math.sin(a) * q * 0.7;
      g.strokeStyle = css(cs[1]); g.lineWidth = 0.5; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + s * q * 0.4, Y - q * 0.4, px, py); g.stroke();
      for (let i = 0; i < 9; i++) { const u = 0.4 + r() * 0.6, A = 1.57 - s * (0.9 - r() * 1.1), z = 6 + r() * 5, ax = entre(X, px, u), ay = entre(Y, py, u); feuille(g, ax + Math.cos(A) * z / 2, ay + Math.sin(A) * z / 2, A, z, 1.5, rampe(cs, r())); }
    }
  },
  toit(g, { x, y, w, h, c }) { toit(g, { x, y, w: w / 2 + 3, r: w * 0.3, h, cs: gamme(c), l: borne(w * 0.07, 1.4, 4.5), pas: borne(w / 13, 1.5, 2.9), seed: k0 }); },
  // Toit rond du temple du Ciel : rangs de tuiles vernissées qui montent en éventail, liseré d'or ; w : largeur du bas, h : hauteur, haut : part de la largeur au sommet
  dome(g, { x: cx, y: y0, w, h, c, haut }) {
    const cs = [eclat(c, 0.34), c, mele(c, '#4f9be0', 0.55), mele(c, '#d8f0ff', 0.7)], n = bruit(k0), N = Math.round(w / 2.2);
    ombre(g, cx, y0 + 5, w * 0.44, 2.6, 0.5);
    pixels(g, (x, y, s) => {
      const q = (x - cx) / (w / 2), v = (y - y0 + h + 1) / (h + 1 + 5 * (1 - Math.min(1, q * q))); if (v < 0 || v > 1.1) return null; // v : 0 au sommet, 1 au bord
      const u = (x - cx) / (w * entre(haut, 0.5, v ** 1.5)); if (Math.abs(u) > 1) return null;
      if (v > 1) return mele(s, rampe(['#7a4a10', '#f0c050', '#fff0b0'], 0.75 - 0.5 * u), 0.96);
      const a = Math.asin(u), k = Math.abs(Math.sin(a * N / 2)), e = (v * h / 1.7) % 1;
      return rampe(cs, 0.44 - 0.4 * u * Math.abs(u) - 0.14 * u + 0.3 * k - (e < 0.16 ? 0.16 : 0) + 0.16 * lisse(0.3, 0, Math.abs(u + 0.42)) - 0.16 * lisse(0.3, 0, v) + 0.06 * n(x, y));
    });
  },
  // Son tambour : colonnes de laque, portes ajourées, frise peinte de bleu et de vert
  tambour(g, { x: cx, y0, y1, w }) {
    const n = bruit(k0);
    pixels(g, (x, y, s) => {
      const u = (x - cx) / (w / 2); if (Math.abs(u) > 1 || y < y1 || y > y0) return null; const a = Math.asin(u), q = a * 5.4, i = Math.floor(q), f = Math.abs(q - i - 0.5), l = 0.66 - 0.5 * u;
      if (y < y1 + 4) return mele(rampe(['#0e3a4a', '#1f7f78', '#5cc4a8'], l + 0.24 * Math.sin(a * 44)), '#f2c860', (y - y1) % 2 < 0.4 || Math.abs(Math.sin(a * 22)) > 0.94 ? 0.8 : 0);
      return f > 0.36 ? rampe(['#5a0c08', '#c8301f', '#ff8a62'], l - (f - 0.43) * 3) : rampe(['#3a0c08', '#8e2014', '#d8502c'], l * 0.7 + (Math.sin(x * 4.6) > 0.6 || Math.sin(y * 4.2) > 0.72 ? 0.22 : -0.1) + 0.05 * n(x, y));
    });
  },
  // Tour de verre : étages, montants, ciel reflété, bureaux allumés (lum : leur part)
  tour(g, { d, z: [x, y, w, h], c, lum = 0, et = 3.2 }) {
    if (rvb(ciel[0])[1] >= 90) c = mele(c, '#6fb2cf', 0.42); // le jour, le verre prend le bleu du ciel
    const m = plein(g, d), n = bruit(k0 + x), r = alea(k0 + 5), T = Array.from({ length: 997 }, () => r()), cs = [eclat(c, 0.42), eclat(c, 0.76), mele(c, ciel?.[1] || '#a9c4d2', 0.35), mele(c, '#fff8ea', 0.62)];
    pixels(g, (px, py, s) => {
      const a = m(px, py); if (!a) return null;
      const u = (px - x) / w, j = Math.floor((py - y) / et), i = Math.floor((px - x) / 2.3), vy = (py - y) / et - j, vx = (px - x) / 2.3 - i, t = T[(i * 53 + j * 131 + 997) % 997];
      let o = rampe(cs, 0.78 - 0.62 * u + 0.28 * fbm(n, px / 9 + py / 16, py / 26, 4) + (t - 0.5) * 0.16);
      if (vy > 0.72 || vx > 0.8) o = eclat(o, 0.72); else if (t < lum) o = mele(o, rampe(['#f0a648', '#ffd98a', '#fff3cf'], T[(i * 7 + j * 3) % 997]), 0.92);
      return mele(s, u < 0.05 ? mele(o, '#ffffff', 0.4) : o, a);
    });
  },
  glace(g, { d, z: [x, y, w, h], c }) {
    const m = plein(g, d), n = bruit(k0 + 8), r = alea(k0), cs = [mele(c, '#1d3f7a', 0.55), c, mele(c, '#ffffff', 0.45), '#ffffff'];
    const halo = t => calque2(g, [x - 20, y - 30, w + 40, h + 60], q => { q.fillStyle = css(c); q.fill(new Path2D(d)); }, t, 0.24, 'screen'); halo(6);
    pixels(g, (px, py, s) => { const a = m(px, py); if (!a) return null; const j = Math.floor((py - y) / 5), q = (px - x) / 6 + (j % 2) / 2, i = Math.floor(q), u = (px - x) / w; let v = 0.16 + 0.24 * (py - y) / h + 0.34 * Math.abs(u - 0.5) + 0.3 * fbm(n, px / 5, py / 7, 4) + 0.12 * n(i * 2.3, j * 3.1); if ((py - y) / 5 - j < 0.1 || q - i < 0.07) v += 0.3; return mele(s, rampe(cs, v), a * 0.95); });
    halo(2);
  },
  fleurs(g, { L, c }) { const r = alea(9); L.forEach(([x, y, R], i) => { for (let k = 0; k < 7; k++) { const a = r() * 6.3; feuille(g, x + Math.cos(a) * R * 1.05, y + R * 0.4 + Math.sin(a) * R * 0.5, a, R * 1.5, R * 0.62, rampe(['#1f4a26', '#4f8438', '#9cc25a'], r())); } fleur(g, x, y, R, c[i % c.length], r); }); },

  /* La carte de Chine */
  // Parchemin en relief léger : hauts plateaux à l'ouest, plaines vertes au sud-est, sables au nord-ouest
  parchemin(g) {
    ciel = ['#f8eed6', '#f3e4c0', '#ecd9ac']; const n = bruit(5), n2 = bruit(6), H = (x, y) => fbm(n, x / 46, y / 46, 6, 0.55);
    pixels(g, (x, y) => {
      const o = lisse(330, 40, x), v = lisse(170, 420, y) * lisse(20, 240, x), l = 0.62 + (H(x, y) - H(x + 1.2, y + 1.5)) * (1.3 + 1.8 * o) + 0.1 * n2(x * 1.1, y * 1.1) + 0.12 * fbm(n2, x / 60, y / 60, 3);
      return mele(rampe(['#a98a52', '#dcc190', '#f3e3bd', '#fffaea'], l), rampe(['#71884a', '#a9b872', '#d5dba4', '#f4f3d4'], l), v * (0.42 + 0.3 * H(x + 90, y)));
    });
  },
  dunes(g, { d }) {
    const t = toile(CADRE, E), n = bruit(k0); t.filter = `blur(${5 * E}px)`; t.fill(new Path2D(d)); const D = t.getImageData(0, 0, t.canvas.width, t.canvas.height).data;
    const H = (x, y) => { const q = y / 5.5 + 1.9 * fbm(n, x / 34, y / 20, 3), f = q - Math.floor(q); return f < 0.72 ? f / 0.72 : (1 - f) / 0.28; };
    pixels(g, (x, y, s) => { const a = D[((y * E | 0) * t.canvas.width + (x * E | 0)) * 4 + 3] / 255; if (a < 0.02) return null; return mele(s, rampe(['#b98a44', '#dfb56c', '#f3d79a', '#fff0c8'], 0.32 + 0.5 * H(x, y) + 0.2 * fbm(n, x / 12, y / 5, 3)), lisse(0.05, 0.75, a) * 0.92); });
  },
  mer(g, { d }) {
    const t = toile(CADRE, E); t.filter = `blur(${9 * E}px)`; t.fill(new Path2D(d)); t.filter = 'none'; const D = t.getImageData(0, 0, t.canvas.width, t.canvas.height).data, m = plein(g, d), n = bruit(3);
    pixels(g, (x, y, s) => {
      const a = m(x, y), q = D[((y * E | 0) * t.canvas.width + (x * E | 0)) * 4 + 3] / 255; if (!a) return mele(s, '#8a6a3c', 0.4 * lisse(0.3, 0.52, q)); // la côte, ombrée
      const w = fbm(n, x / 13, y / 5, 4), p = borne((q - 0.5) * 2 + 0.1 * w), f = Math.abs(((q - 0.5) * 15 + 0.5 * n(x / 9, y / 9)) % 1 - 0.5);
      return mele(s, mele(rampe(['#cfe6dc', '#93c3cb', '#5d9fb6', '#3c7c9d', '#2f6a8d'], p + 0.13 * w), '#f4fbf6', 0.55 * lisse(0.09, 0.02, f) * lisse(0.4, 0.06, p) + 0.28 * lisse(0.38, 0.6, fbm(n, x / 7 + 50, y / 1.8, 3))), a);
    });
  },
  // Un massif : des sommets [x, y du pied, hauteur, demi-largeur], ceux du fond plus pâles, dont le pied se fond dans le sol
  massif(g, { L, c, neige = 0 }) {
    const rang = (M, c, k) => { for (const [x, y, h, w] of M) { const Z = [x - w * 1.3, y - h * 1.5, w * 2.6, h * 1.8], t = toile(Z, E * 1.5); k0++;
      montagne(t, `M${x - w * 1.2} ${y + h * 0.2}L${x - w * 0.35} ${y - h * 0.72}L${x} ${y - h}L${x + w * 0.4} ${y - h * 0.66}L${x + w * 1.2} ${y + h * 0.2}Z`, { cs: [mele(c, '#28384c', 0.55), mele(c, '#4a5a6c', 0.2), mele(c, '#fff8e4', 0.35), '#fffdf2'], brume: mele(c, '#efdfb6', 0.55), h: h * 1.5, seed: k0, neige: neige * k, plis: w * 0.5, relief: 1.05, pics: h * 0.1, fin: 0.3 });
      t.globalCompositeOperation = 'destination-out'; const f = t.createLinearGradient(0, y - h * 0.25, 0, y + h * 0.12); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); t.fillStyle = f; t.fillRect(...Z);
      ombre(g, x + w * 0.4, y - h * 0.05, w * 1.1, h * 0.16, 0.22); image(g, t.canvas, ...Z); } };
    rang(L.map(([x, y, h, w]) => [x + w * 0.8, y - h * 0.42, h * 0.8, w * 0.9]), mele(c, '#efe4c8', 0.3), 0.95); rang(L, c, 1);
  },
  bois(g, { L, c }) { for (const [x, y, s] of L) P.arbre(g, { x, y, s, c }); },
  // Un fleuve creusé dans le sol : berge dans l'ombre, eau, reflets
  fleuve(g, { d, c, l }) {
    const p = new Path2D(d), t = (k, w, a, dx = 0) => { g.save(); g.translate(dx, dx); g.strokeStyle = css(k, a); g.lineWidth = w; g.stroke(p); g.restore(); };
    g.save(); g.filter = `blur(${0.5 * E}px)`; t('#6a4a24', l * 1.7, 0.35, -0.3); t('#fff6da', l * 1.5, 0.6, 0.5); g.restore();
    t(eclat(c, 0.62), l * 1.12, 1); t(c, l * 0.86, 1, 0.15); g.save(); g.filter = `blur(${0.25 * E}px)`; t(mele(c, '#ffffff', 0.5), l * 0.42, 0.9, 0.2); g.setLineDash([l * 1.4, l * 2.3]); t('#ffffff', l * 0.14, 0.9, -0.1); g.restore();
  },
};
const teinte = (k, c, a) => { const q = k.getContext('2d'); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = css(c, a); q.fillRect(0, 0, k.width, k.height); q.restore(); return k; };
// Une colline boisée : des houppiers serrés, du haut (loin, bleutés) vers le bas (près, plus vifs), chacun éclairé d'en haut à gauche ; la roche reste visible par endroits
function foret(g, d, c) {
  const m = plein(g, d), r = alea(k0 * 5 + 1), n = bruit(k0 + 9), L = []; let y0 = 220, y1 = 0;
  for (let i = 0; i < 26000; i++) { const x = r() * 360, y = r() * 220; if (m(x, y) > 0.9 && m(x, y - 1.4) > 0.5 && fbm(n, x / 26, y / 20, 3) > -0.42) { L.push([y, x]); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
  L.sort((a, b) => a[0] - b[0]);
  for (const [y, x] of L) {
    const t = (y - y0) / (y1 - y0 || 1), R = entre(1.2, 2.7, t) * (0.7 + 0.6 * r()), v = mele(mele(c, '#3f8c5a', 0.45), ciel?.[1] || '#a9c4d2', 0.45 * (1 - t)), k = r();
    g.globalAlpha = 0.55; g.fillStyle = css(eclat(v, 0.66)); g.beginPath(); g.ellipse(x + R * 0.2, y + R * 0.3, R, R * 0.86, 0, 0, 7); g.fill();
    g.globalAlpha = 0.8; for (let i = 0; i < 7; i++) { const a = r() * 6.3, q = R * 0.8 * Math.sqrt(r()), px = x + Math.cos(a) * q, py = y + Math.sin(a) * q * 0.85, l = borne(0.5 - (px - x + py - y) / R * 0.42); g.fillStyle = css(mele(eclat(v, 0.78), mele(v, k > 0.75 ? '#f0e08a' : '#c8e89a', 0.5), l)); g.beginPath(); g.ellipse(px, py, R * 0.32, R * 0.24, r() * 3, 0, 7); g.fill(); }
  }
  g.globalAlpha = 1;
}
// Une fleur : couronnes de pétales, du large sombre au cœur clair
function fleur(g, x, y, R, c, r) {
  const gros = R > 4, cs = [eclat(c, 0.6), c, mele(c, '#fff4f0', 0.45), '#fffaf4'];
  for (const [q, n, z] of gros ? [[0.62, 11, 0.95], [0.46, 10, 0.8], [0.3, 8, 0.66], [0.15, 6, 0.5]] : [[0.5, 5, 1]]) for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + r() * 0.35, px = x + Math.cos(a) * R * q, py = y + Math.sin(a) * R * q * 0.86, l = R * z * (0.85 + r() * 0.3), v = 0.62 - q * 0.45 - Math.sin(a + 0.7) * 0.2 + (r() - 0.5) * 0.12;
    if (gros) feuille(g, px + R * 0.05, py + R * 0.07, a, l * 1.06, l * 0.86, eclat(c, 0.42), 0.5);
    feuille(g, px, py, a, l, l * 0.82, rampe(cs, v)); feuille(g, px - R * 0.03, py - R * 0.04, a, l * 0.6, l * 0.42, rampe(cs, v + 0.2), 0.6);
  }
  g.fillStyle = '#e9ac2c'; g.beginPath(); g.arc(x, y, R * 0.17, 0, 7); g.fill();
  if (gros) for (let i = 0; i < 16; i++) { const a = r() * 6.3, q = R * 0.2 * r(); g.fillStyle = i % 2 ? '#ffe07a' : '#c97f14'; g.beginPath(); g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, R * 0.035, 0, 7); g.fill(); }
}

// Le reste du dessin (monuments, bateaux, personnages) : à-plats aux bords à peine tremblés, puis le relief et une ombre douce
const TREMBLE = '<defs><filter id="aq" filterUnits="userSpaceOnUse" x="-400" y="-300" width="1200" height="900"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale=".8" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="en" filterUnits="userSpaceOnUse" x="-400" y="-300" width="1200" height="900"><feTurbulence type="fractalNoise" baseFrequency=".08" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale=".7" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';
async function objets(g, L) {
  const im = new Image(), t = toile(CADRE, E), { width: w, height: h } = g.canvas;
  im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CADRE.join(' ')}" width="${w}" height="${h}">${TREMBLE}${L.map(e => new XMLSerializer().serializeToString(e)).join('')}</svg>`)}`;
  await im.decode(); t.drawImage(im, ...CADRE); relief(t, { force: 0.85, rond: 1.5, gros: 3.5, poil: 0.7, seed: k0 });
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `drop-shadow(${E * 0.7}px ${E * 0.5}px ${E * 0.7}px rgba(20,22,34,.42))`; g.drawImage(t.canvas, 0, 0); g.restore();
}
// Le dessin lu, ses éléments dans l'ordre : { e, k (graine), v (la pièce mobile dont il fait partie, ou null) } ; une pièce vide marque la place d'un effet
function lis(svg) {
  const R = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement, L = []; k0 = 1; ciel = null; CADRE = R.getAttribute('viewBox').split(' ').map(Number);
  for (const e of R.children) if (e.dataset.vif) { if (!e.children.length) L.push({ v: e }); for (const c of e.children) L.push({ e: c, k: ++k0, v: e }); } else { k0++; if (e.nodeName !== 'defs') L.push({ e, k: k0, v: null }); }
  return L;
}
async function peindre(g, L) {
  let A = []; const pose = async () => { if (A.length) await objets(g, A); A = []; };
  for (const { e, k } of L) { if (!e) continue; k0 = k; if (e.dataset.peint) { await pose(); P[e.dataset.peint](g, JSON.parse(e.dataset.o)); } else A.push(e); }
  await pose(); return g;
}
// Lumière d'ensemble : les lampes rayonnent la nuit, clair en haut à gauche, coins plus sombres
function eclaire(g) {
  const { width: w, height: h } = g.canvas, nuit = rvb(ciel[0])[1] < 100, c = document.createElement('canvas'), q = c.getContext('2d'); c.width = w; c.height = h;
  g.setTransform(1, 0, 0, 1, 0, 0); q.filter = `brightness(${nuit ? 0.95 : 0.8}) contrast(2) blur(${E * 2.4}px)`; q.drawImage(g.canvas, 0, 0); g.globalCompositeOperation = 'screen'; g.globalAlpha = nuit ? 0.42 : 0.1; g.drawImage(c, 0, 0);
  g.globalAlpha = 1; g.globalCompositeOperation = 'soft-light'; const d = g.createRadialGradient(w * 0.3, h * 0.1, 0, w * 0.45, h * 0.4, w * 0.75); d.addColorStop(0, 'rgba(255,244,214,.5)'); d.addColorStop(0.6, 'rgba(255,244,214,0)'); d.addColorStop(1, 'rgba(24,26,60,.55)'); g.fillStyle = d; g.fillRect(0, 0, w, h);
  return g.canvas;
}
export async function peinsVille(svg) {
  const L = lis(svg), g = await peindre(toile(CADRE, E), L);
  return ciel ? eclaire(g) : g.canvas; // sans ciel : un décor posé sur la page, au fond transparent
}

/* ---------- Les calques d'une ville, pour l'animer (js/villes-vives.js) ----------
   Le ciel, les fonds (coupés à chaque pièce mobile et après l'eau) et les pièces, découpées. Chaque calque a la couleur exacte du dessin complet :
   on peint le dessin sans lui (U) puis avec lui (F), et sa couleur propre est (F − (1 − a) U) / a. */
export async function calquesVille(svg) {
  const L = lis(svg), G = [], lire = e => JSON.parse(e.dataset.o || '{}'), info = { L: [] };
  for (const f of L) {
    const q = f.e?.dataset.peint, d = G.at(-1);
    if (f.v) { if (d?.v === f.v) d.L.push(f); else G.push({ v: f.v, L: [f] }); continue; }
    if (['ciel', 'soleil', 'etoiles'].includes(q)) { if (!G.length) G.push({ ciel: 1, L: [] }); G[0].L.push(f); info[q] = lire(f.e); continue; }
    if (d && !d.v && !d.ciel && !d.eau) d.L.push(f); else G.push({ L: [f], tours: [], glaces: [] });
    const o = q && lire(f.e), n = G.at(-1);
    if (q === 'eau') n.eau = [o.y0, o.y1, o.c, o.reflet]; else if (q === 'tour') n.tours.push(o.z.map(Math.round)); else if (q === 'glace') n.glaces.push([o.d, o.c]);
  }
  const copie = g => { const t = toile(CADRE, E); t.save(); t.setTransform(1, 0, 0, 1, 0, 0); t.drawImage(g.canvas, 0, 0); t.restore(); return t; };
  const data = c => c.getContext('2d').getImageData(0, 0, c.width, c.height), images = [], pieces = [];
  let brut = toile(CADRE, E), nf = 0;
  for (const g of G) {
    if (g.ciel) { await peindre(brut, g.L); images.push(['c', gongbi(eclaire(copie(brut)))]); info.nuit = rvb(ciel[0])[1] < 100 ? 1 : 0; continue; }
    const nom = g.v?.dataset.vif, o = g.v ? lire(g.v) : 0;
    if (g.v && (!g.L[0].e || nom === 'oiseau' || nom === 'mouette')) { info.L.push([nom, o]); continue; }
    const avec = await peindre(copie(brut), g.L), F = data(eclaire(copie(avec))), U = data(eclaire(copie(brut))), sol = (await peindre(toile(CADRE, E), g.L)).canvas, A = data(sol);
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; const W = A.width;
    for (let i = 0; i < A.data.length; i += 4) {
      const a = A.data[i + 3] / 255; if (a < 0.012) { A.data[i + 3] = 0; continue; }
      for (let j = 0; j < 3; j++) A.data[i + j] = borne((F.data[i + j] - (1 - a) * U.data[i + j]) / a, 0, 255);
      const p = i / 4, x = p % W, y = (p - x) / W; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const c = document.createElement('canvas'), w = c.width = x1 - x0 + 1, h = c.height = y1 - y0 + 1; c.getContext('2d').putImageData(A, -x0, -y0); gongbi(c, { bord: 0 });
    const boite = [x0, y0, w, h].map(v => +(v / E).toFixed(2));
    if (g.v) { pieces.push([c, info.L.length]); info.L.push([nom, o, boite]); }
    else { images.push([String(nf), c]); info.L.push(['fond', { n: nf++, ...(g.eau && { eau: g.eau }), ...(g.tours.length && { tours: g.tours }), ...(g.glaces.length && { glaces: g.glaces }) }, boite]); brut = avec; }
  }
  // Les pièces, rangées par étagères dans une seule image
  if (pieces.length) {
    pieces.sort((a, b) => b[0].height - a[0].height); const LARG = Math.max(700, ...pieces.map(p => p[0].width + 4)); let x = 2, y = 2, h = 0; const P2 = [];
    for (const [c, i] of pieces) { if (x + c.width + 2 > LARG) { x = 2; y += h + 4; h = 0; } P2.push([c, x, y]); info.L[i].push([x, y, c.width, c.height]); x += c.width + 4; h = Math.max(h, c.height); }
    const a = document.createElement('canvas'); a.width = LARG; a.height = y + h + 2; for (const [c, X, Y] of P2) a.getContext('2d').drawImage(c, X, Y); images.push(['p', a]);
  }
  return { info, images };
}
