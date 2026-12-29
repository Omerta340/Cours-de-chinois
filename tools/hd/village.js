// Le village : la rue pavée et les maisons. Une maison = son mur, ses piliers, ses fenêtres (percées : la lumière est derrière) et son toit.
import { alea, borne, lisse, bruit, fbm, mele, css, rampe, toile, pixels, calque2, brin, feuille, feuillage, branche } from './peintre.js';
import { TUILES, gamme, bois, mur, blocs, toit, croisee, baguette } from './batis.js';
import { FEUILLES } from './fonds.js';
import { CADRES } from '../../js/hd.js';
import { cadreMaison } from '../../js/village-dessins.js';

export const LAQUE = gamme([201, 52, 39]), BOIS = gamme([140, 90, 52]), DORE = ['#8a5410', '#c98a1e', '#f0bd3c', '#ffe08a', '#fff6d0'], PAVE = ['#4f473d', '#8a7d6a', '#b9aa90', '#ddd0b6', '#f7eedb'], GRANIT = ['#5f656b', '#8b9196', '#b4b9bb', '#d8dbda', '#f4f5f2'];
export const sol = (g, w) => calque2(g, [-w - 14, -7, 2 * w + 28, 16], c => { c.fillStyle = 'rgba(28,24,20,.42)'; c.beginPath(); c.ellipse(3, 1.4, w + 4, 3.4, 0, 0, 7); c.fill(); }, 1.3);
const trou = (g, f) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); f(g); g.fill(); g.restore(); };
export const pilier = (g, x, y0, y1, w, cs) => { bois(g, x - w / 2, y0, w, y1 - y0, cs, { rond: true, vert: true }); blocs(g, x - w * 0.72, y1 - 3, w * 1.44, 3.4, { bl: 40, cs: GRANIT }); g.fillStyle = 'rgba(20,12,8,.22)'; g.fillRect(x + w / 2, y0, 1.6, y1 - y0 - 3); };
// Une frise peinte sous le toit : fleurs d'or sur la teinte des piliers
export const frise = (g, x0, x1, y, h, cs) => { bois(g, x0, y, x1 - x0, h, cs); for (let x = x0 + 3; x < x1 - 2; x += 5.2) { for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.78; g.fillStyle = css(DORE[2]); g.beginPath(); g.ellipse(x + Math.cos(a) * h * 0.2, y + h / 2 + Math.sin(a) * h * 0.2, h * 0.19, h * 0.11, a, 0, 7); g.fill(); } g.fillStyle = css(DORE[4]); g.beginPath(); g.arc(x, y + h / 2, h * 0.08, 0, 7); g.fill(); } g.strokeStyle = css(DORE[1]); g.lineWidth = 0.45; g.stroke(new Path2D(`M${x0} ${y + 0.4}H${x1}M${x0} ${y + h - 0.4}H${x1}`)); };
export const porte = (g, x, y, w, h, cs) => { trou(g, c => c.rect(x, y, w, h)); const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(12,8,10,.6)'); gr.addColorStop(0.5, 'rgba(12,8,10,.1)'); gr.addColorStop(1, 'rgba(12,8,10,.3)'); g.fillStyle = gr; g.fillRect(x, y, w, h); bois(g, x - 2.4, y - 2.6, w + 4.8, 3, cs); for (const X of [x - 2.4, x + w - 0.4]) bois(g, X, y, 2.8, h, cs, { vert: true }); };
// Bandes de papier rouge du Nouvel An, de part et d'autre de la porte
export const bandes = (g, x, y, h) => { for (const X of [-x, x]) { g.fillStyle = 'rgba(30,14,8,.3)'; g.fillRect(X - 2, y + 0.6, 4.6, h); mur(g, X - 2.2, y, 4.4, h, '#d3352a', { seed: 3, ombre: 1, sale: 0.3 }); const r = alea(7); for (let i = 0; i < 5; i++) { const Y = y + 3 + i * (h - 5) / 5; g.strokeStyle = css('#2a1410', 0.85); g.lineWidth = 0.45; g.beginPath(); for (let k = 0; k < 4; k++) { const a = X - 1.2 + r() * 2.4, b = Y + r() * 2.6; g.moveTo(a, b); g.lineTo(a + (r() - 0.5) * 2, b + (r() - 0.3) * 1.8); } g.stroke(); } } };

export function maison(o, id, snow) {
  const { w, h, wall = '#fff6e6', pillar = '#c7302a', roof = ['#4a5d7c', '#2f3f5a'], wood = '#8a4b2a', windows = true, roofH = 24 } = o, hw = w / 2;
  const g = toile(cadreMaison(w, h, roofH), 6), P = gamme(pillar), B = gamme(wood), s = id.charCodeAt(0) + id.length;
  sol(g, hw + 4);
  mur(g, -hw, -h, w, h, wall, { seed: s, ombre: 12, sale: 0.8 }); blocs(g, -hw, -13, w, 8, { bl: 10, as: 2, cs: GRANIT, seed: 4 }); blocs(g, -hw - 3, -6, w + 6, 6.6, { bl: 17, cs: PAVE, seed: 7 });
  porte(g, -14, -48, 28, 42.4, B); if (windows) for (const x of [-hw + 10, hw - 34]) croisee(g, x + 1, -46, 22, 23, B, s % 2); if (windows) bandes(g, 19.2 - (w < 98 ? 0.6 : 0), -47, 27);
  for (const x of [-hw + 3, hw - 3]) pilier(g, x, -h, -5.4, 6, P);
  frise(g, -hw, hw, -h + 1.4, 6, gamme(mele(pillar, '#20405e', 0.55)));
  const R = roof[0] === '#4a5d7c' || roof[0] === '#5d6b80' ? TUILES.ardoise : roof[0] === '#2a8f86' ? TUILES.jade : roof[0] === '#c7302a' ? TUILES.rouge : gamme(roof[0]);
  toit(g, { y: -h + 2, w: hw + 13, r: hw * 0.72, h: roofH, cs: R, neige: snow, l: 5.4, seed: s, pas: 3 });
  return g.canvas;
}
const PROPRES = {
  yinhang(g, snow) {
    sol(g, 60); const P = ['#6f6654', '#a2977f', '#d3c9b2', '#f0e9d8', '#fffdf4'];
    mur(g, -56, -86, 112, 86, '#efe6d2', { seed: 3, ombre: 10, sale: 0.6 }); blocs(g, -56, -86, 112, 78, { cs: P, bl: 16, as: 9, seed: 5 }); g.fillStyle = 'rgba(60,44,24,.22)'; g.fillRect(-56, -80, 112, 7);
    porte(g, -12, -52, 24, 44.4, gamme('#8a6a32'));
    for (const x of [-44, -20, 20, 44]) { const n = bruit(x + 99); g.fillStyle = 'rgba(50,36,20,.25)'; g.fillRect(x + 4, -78, 4, 70); const c = toile([x - 5, -78, 10, 68], g.e); pixels(c, (px, py) => { const u = (px - x) / 5, c2 = Math.cos((px - x) * 3.6) * 0.13; return rampe(P, borne(0.78 - 0.5 * Math.abs(u + 0.25) ** 1.4 + c2 + 0.12 * fbm(n, px, py / 5, 3))); }); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.canvas, Math.round((x - 5 - g.cadre[0]) * g.e), Math.round((-78 - g.cadre[1]) * g.e)); g.restore(); for (const [y, w, h] of [[-81.6, 14, 2.4], [-79.4, 12, 1.8], [-12.4, 12, 2], [-10.6, 14, 2.8]]) blocs(g, x - w / 2, y, w, h, { cs: P, bl: 40 }); }
    for (let i = 0; i < 3; i++) blocs(g, -58 - i * 3, -8 + i * 2.8, 116 + i * 6, 3, { cs: P, bl: 22, seed: 2 + i });
    blocs(g, -61, -90, 122, 5, { cs: P, bl: 30 }); blocs(g, -58, -94, 116, 4.4, { cs: P, bl: 24, seed: 6 });
    g.save(); g.beginPath(); g.moveTo(-58, -94); g.lineTo(0, -112); g.lineTo(58, -94); g.clip(); blocs(g, -58, -112, 116, 18, { cs: P, bl: 13, as: 3, seed: 9 }); g.fillStyle = 'rgba(60,44,24,.25)'; g.beginPath(); g.moveTo(-58, -94); g.lineTo(0, -112); g.lineTo(58, -94); g.lineTo(50, -94); g.lineTo(0, -109); g.lineTo(-50, -94); g.fill(); g.restore();
    for (const d of [-1, 1]) { branche(g, [[d * 60, -94, 2.4], [d * 30, -103.4, 2.4], [0, -112.6, 2.4]], P.slice(1), 3, 0.4); if (snow) branche(g, [[d * 59, -95.6, 2], [d * 30, -105, 2.4], [0, -114, 2]], ['#cfdcea', '#ffffff'], 3, 0); }
  },
  jiudian(g, snow) {
    sol(g, 62); mur(g, -52, -136, 104, 66, '#fff6e6', { seed: 5, ombre: 12 }); mur(g, -58, -70, 116, 70, '#fff6e6', { seed: 8, ombre: 13 }); blocs(g, -58, -13, 116, 8, { bl: 10, as: 2, cs: GRANIT }); blocs(g, -61, -6, 122, 6.6, { bl: 17, cs: PAVE });
    for (const x of [-30, 0, 30]) { croisee(g, x - 9, -124, 18, 21, BOIS, 1); baguette(g, `M${x - 13} -98.6H${x + 13}M${x - 13} -105.6H${x + 13}${[-12, -8, -4, 0, 4, 8, 12].map(d => `M${x + d} -105.6V-98.6`).join('')}`, LAQUE, 1.1); }
    for (const x of [-49, -15, 15, 49]) pilier(g, x, -136, -70, 4.6, LAQUE); for (const x of [-55, 55]) pilier(g, x, -70, -5.4, 6, LAQUE);
    porte(g, -16, -48, 32, 42.4, BOIS); for (const x of [-49, 27]) croisee(g, x, -46, 22, 24, BOIS, 1); bandes(g, 21.6, -47, 27);
    frise(g, -52, 52, -135, 6, gamme([32, 74, 100])); frise(g, -58, 58, -68.4, 5, gamme([32, 74, 100]));
    toit(g, { y: -69, w: 67, r: 53, h: 11, cs: TUILES.rouge, neige: snow, l: 4.4, seed: 5, pas: 3 }); toit(g, { y: -133, w: 64, r: 38, h: 25, cs: TUILES.rouge, neige: snow, l: 6, seed: 9, pas: 3 });
  },
  huochezhan(g, snow) {
    const P = ['#6f5c40', '#a68e68', '#d6c29a', '#f2e4c6', '#fffaea'], BR = ['#5a2a1c', '#8c4630', '#b9694a', '#dc9a78', '#f7ccb0'];
    sol(g, 64); blocs(g, -62, -80, 124, 78, { cs: BR, bl: 7.4, as: 22, seed: 4 }); g.fillStyle = 'rgba(40,20,12,.25)'; g.fillRect(-62, -72, 124, 5);
    blocs(g, -18, -118, 36, 40, { cs: BR, bl: 7.4, as: 11, seed: 6 }); for (const x of [-18, 14.6]) blocs(g, x, -118, 3.4, 40, { cs: P, bl: 30, as: 6 }); blocs(g, -21, -120.4, 42, 3.6, { cs: P, bl: 30 });
    blocs(g, -65, -83, 130, 5, { cs: P, bl: 26 }); blocs(g, -63, -78.4, 126, 2.6, { cs: P, bl: 40, seed: 3 }); blocs(g, -42, -76, 84, 17, { cs: P, bl: 90, seed: 8 });
    for (const x of [-38, 0, 38]) { trou(g, c => { c.moveTo(x - 13, -6); c.lineTo(x - 13, -36); c.arc(x, -36, 13, 3.1416, 0); c.lineTo(x + 13, -6); }); g.save(); g.beginPath(); g.moveTo(x - 13, -6); g.lineTo(x - 13, -36); g.arc(x, -36, 13, 3.1416, 0); g.lineTo(x + 13, -6); g.clip(); const gr = g.createLinearGradient(0, -50, 0, -30); gr.addColorStop(0, 'rgba(10,8,14,.6)'); gr.addColorStop(1, 'rgba(10,8,14,.08)'); g.fillStyle = gr; g.fillRect(x - 13, -50, 26, 44); baguette(g, `M${x} -50V-6M${x - 13} -36H${x + 13}M${x - 6.5} -36V-6M${x + 6.5} -36V-6M${x - 13} -21H${x + 13}M${x} -36L${x - 9.4} -45.4M${x} -36L${x + 9.4} -45.4`, gamme('#5c6b52'), 1); g.restore(); for (let i = 0; i <= 10; i++) { const a = 3.1416 * (1 + i / 10); g.save(); g.translate(x + Math.cos(a) * 15, -36 + Math.sin(a) * 15); g.rotate(a); g.fillStyle = css(rampe(P, 0.42 + 0.3 * (i % 2) + 0.14 * (i < 5))); g.fillRect(-2, -2.2, 4, 4.4); g.restore(); } for (const X of [x - 16.6, x + 13]) blocs(g, X, -36, 3.6, 30, { cs: P, bl: 30, as: 6 }); }
    blocs(g, -65, -6, 130, 6.6, { bl: 17, cs: PAVE });
    g.fillStyle = css('#3a3f48'); g.beginPath(); g.arc(0, -100, 13, 0, 7); g.fill(); for (let k = 0; k < 24; k++) { g.strokeStyle = css(rampe(DORE, 0.2 + 0.7 * Math.max(0, Math.cos(k / 24 * 6.283 + 2.3)))); g.lineWidth = 1.8; g.beginPath(); g.arc(0, -100, 12.2, k / 24 * 6.283, (k + 1.1) / 24 * 6.283); g.stroke(); } const cd = g.createRadialGradient(-3, -103, 1, 0, -100, 11.4); cd.addColorStop(0, '#ffffff'); cd.addColorStop(1, '#e6ddc8'); g.fillStyle = cd; g.beginPath(); g.arc(0, -100, 11.2, 0, 7); g.fill(); for (let k = 0; k < 12; k++) { const a = k * 0.5236; g.strokeStyle = '#2b2b2b'; g.lineWidth = k % 3 ? 0.5 : 1.1; g.beginPath(); g.moveTo(Math.sin(a) * 10.2, -100 - Math.cos(a) * 10.2); g.lineTo(Math.sin(a) * 8.6, -100 - Math.cos(a) * 8.6); g.stroke(); }
    toit(g, { y: -119, w: 24, r: 3.4, h: 14, cs: TUILES.ardoise, neige: snow, l: 2, seed: 3, pas: 2.6 });
    if (snow) for (const d of [-1, 1]) branche(g, [[d * 21, -84, 2], [d * 44, -84.6, 2.6], [d * 64, -84, 1.6]], ['#cfdcea', '#ffffff'], 3, 0);
  },
  simiao(g, snow) {
    sol(g, 62); mur(g, -58, -74, 116, 74, '#cf3d2e', { seed: 7, ombre: 13, sale: 0.5 }); blocs(g, -58, -14, 116, 8, { bl: 10, as: 2, cs: GRANIT }); blocs(g, -64, -6, 128, 6.6, { bl: 17, cs: GRANIT, seed: 3 }); blocs(g, -30, -3, 60, 4, { bl: 15, cs: GRANIT, seed: 9 });
    trou(g, c => { c.moveTo(-20, -6); c.lineTo(-20, -46); c.arc(0, -46, 20, 3.1416, 0); c.lineTo(20, -6); }); g.save(); g.beginPath(); g.moveTo(-20, -6); g.lineTo(-20, -46); g.arc(0, -46, 20, 3.1416, 0); g.lineTo(20, -6); g.clip();
    bois(g, -20, -66, 7, 60, LAQUE, { vert: true }); bois(g, 13, -66, 7, 60, LAQUE, { vert: true, seed: 5 }); for (const x of [-16.6, 16.6]) for (let y = -50; y < -8; y += 7) { g.fillStyle = css(DORE[1]); g.beginPath(); g.arc(x + 0.2, y + 0.3, 1.5, 0, 7); g.fill(); g.fillStyle = css(DORE[3]); g.beginPath(); g.arc(x - 0.2, y - 0.2, 1, 0, 7); g.fill(); } g.fillStyle = 'rgba(20,6,6,.35)'; g.fillRect(-13, -66, 26, 60); g.restore();
    baguette(g, 'M-20.6 -6V-46a20.6 20.6 0 0 1 41.2 0V-6', DORE, 2.4);
    for (const x of [-42, 42]) { trou(g, c => c.arc(x, -40, 9, 0, 7)); baguette(g, `M${x - 9} -40H${x + 9}M${x} -49V-31M${x - 6.4} -46.4L${x + 6.4} -33.6M${x + 6.4} -46.4L${x - 6.4} -33.6`, LAQUE, 0.9); baguette(g, `M${x - 10} -40a10 10 0 1 0 20 0a10 10 0 1 0 -20 0`, DORE, 2); }
    for (const x of [-55, -28, 28, 55]) pilier(g, x, -72, -5.4, 5, gamme([168, 34, 26])); frise(g, -58, 58, -72, 6, gamme([26, 96, 92]));
    toit(g, { y: -72, w: 71, r: 46, h: 13, cs: TUILES.or, neige: snow, l: 5.4, seed: 5, pas: 3, faite: false }); mur(g, -44, -99, 88, 18, '#cf3d2e', { seed: 9, ombre: 5, sale: 0.3 }); for (const x of [-42, 42]) pilier(g, x, -99, -81, 4, gamme([168, 34, 26])); frise(g, -44, 44, -99, 4, gamme([26, 96, 92]));
    toit(g, { y: -98, w: 58, r: 30, h: 24, cs: TUILES.or, neige: snow, l: 6.4, seed: 8, pas: 3 }); branche(g, [[0, -122, 3.4], [0, -126, 2], [0, -128.4, 4], [0, -131, 1.6], [0, -134, 0.4]], DORE, 3, 0.3);
  },
};
export function propre(id, w, h, snow) { const g = toile(cadreMaison(w, h), 6); PROPRES[id](g, snow); return g.canvas; }

// L'étal du marché de nuit : poteaux et comptoir en planches
export function etal() {
  const g = toile(CADRES.etal, 8), B = gamme([150, 96, 54]), F = gamme([112, 66, 36]), r = alea(3);
  sol(g, 50);
  for (const x of [-44, 44]) bois(g, x - 1.8, -66, 3.6, 66, F, { rond: true, vert: true, seed: x + 50 });
  for (let i = 0; i < 9; i++) { const x = -48 + i * 96 / 9; bois(g, x, -24, 96 / 9 - 0.35, 24, gamme([146 + r() * 22, 92 + r() * 16, 52 + r() * 10]), { vert: true, seed: i + 2 }); }
  bois(g, -48, -18, 96, 3, F, { seed: 4 }); bois(g, -48, -5, 96, 3, F, { seed: 6 }); g.fillStyle = 'rgba(20,10,6,.35)'; g.fillRect(-48, -23.4, 96, 2.6);
  for (let i = 0; i < 9; i++) for (const y of [-16.5, -3.5]) { g.fillStyle = 'rgba(30,20,14,.8)'; g.beginPath(); g.arc(-42.7 + i * 96 / 9, y, 0.5, 0, 7); g.fill(); }
  bois(g, -51, -27.4, 102, 4.4, B, { rond: true, seed: 9 });
  return g.canvas;
}

/* ---------- La rue : mur aux tuiles grises, trottoir, pavés qui grandissent vers nous, bordure, trottoir d'en face ---------- */
export function rue(x0, larg, snow) {
  const g = toile([x0, 144, larg, 216], 3), n = bruit(61), n2 = bruit(23), T = (() => { const r = alea(9); return Array.from({ length: 5000 }, () => r()); })();
  g.save(); g.beginPath(); g.rect(x0, 144, larg, 216); g.clip();
  // Le mur du fond, ses fenêtres à claire-voie, le lierre
  for (let x = 0; x < 1732; x += 433) { if (x > x0 + larg || x + 433 < x0) continue; mur(g, x, 154, 433.4, 44, '#f5efe2', { seed: x + 3, ombre: 8 }); }
  blocs(g, x0, 190, larg, 8, { bl: 14, as: 2, cs: GRANIT, seed: 0 });
  for (let x = 8; x < 1732; x += 132) if (x > x0 - 30 && x < x0 + larg + 30) { const cs = gamme([110, 98, 84]); g.save(); croisee(g, x - 7, 164, 14, 14, cs, 0); g.globalCompositeOperation = 'destination-over'; g.fillStyle = css(snow ? '#a9b8c6' : '#6d8a6a'); g.fillRect(x - 7, 164, 14, 14); g.restore(); }
  { // tuiles du faîte du mur : un petit toit continu
    const cs = TUILES.ardoise, z = toile([x0, 146, larg, 10], 3);
    pixels(z, (x, y) => { const v = (y - 146) / 9; if (v > 1) return null; const q = x / 3, i = Math.floor(q), t = q - i - 0.5, tube = Math.abs(t) < 0.31, h = T[(i * 57) % 4000]; let k = v < 0.24 ? 0.55 - v + 0.1 * n(x / 3, y) : tube ? 0.6 - 1.3 * t : 0.2; k += (h - 0.5) * 0.2 + 0.12 * fbm(n, x / 9, y / 3, 3) - 0.2 * lisse(0.9, 1, v); let c = rampe(cs, borne(k)); if (snow) c = mele(c, rampe(['#a9bdd6', '#dbe6f2', '#fbfdff'], 0.5 + k * 0.5), lisse(-0.4, -0.1, fbm(n, x / 12, y / 4, 3) - 0.5 * lisse(0.75, 1, v) + 0.1)); return c; });
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(z.canvas, 0, Math.round(2 * 3)); g.restore();
  }
  const r = alea(12);
  for (let k = 0; k < 9; k++) { const x = 60 + k * 197, A = Array.from({ length: 7 }, (_, i) => [x + (r() - 0.5) * 30, 158 + i * 3.4 + r() * 5, 5 - i * 0.4]); if (x > x0 - 40 && x < x0 + larg + 40) feuillage(g, A, { cs: snow ? ['#38503f', '#5d7a64', '#a5bba9', '#f2f7fb'] : FEUILLES.ete, t: 1.7, d: 0.55, seed: k + 2 }); }
  // Dalles du trottoir, puis pavés
  const rangs = [[196, 203, 15, 0], [203, 210, 17, 0], [212, 217, 9, 1], [217, 222.6, 10, 1], [222.6, 229, 11.4, 1], [229, 236, 13, 1], [236, 244, 14.6, 1], [244, 253, 16.6, 1], [253, 263, 18.6, 1], [263, 274.4, 21, 1], [274.4, 287, 23.4, 1], [287, 302, 26.4, 1], [311, 332, 45, 0], [332, 362, 58, 0]];
  pixels(g, (x, y) => {
    if (y < 196) return null;
    if (y >= 210 && y < 212 || y >= 302 && y < 311) { const [a, b, p] = y < 220 ? [210, 212, 40] : [302, 311, 74], v = (y - a) / (b - a), u = ((x % p) + p) % p; let k = 0.62 + 0.3 * lisse(0.25, 0, v) - 0.4 * lisse(0.62, 1, v) + 0.22 * fbm(n, x / 3, y / 2, 4) + 0.1 * n(x * 2, y * 2) - (u < 0.5 ? 0.4 : 0); let c = rampe(GRANIT, borne(k)); if (snow) c = mele(c, '#fafcff', lisse(0.45, 0.2, v + 0.3 * n2(x / 7, 1)) * 0.95); return c; }
    const j = rangs.findIndex(R => y >= R[0] && y < R[1]); if (j < 0) return null;
    const [a, b, p, pave] = rangs[j], H = b - a, W = p, fuite = pave ? (y - 212) * 0.0 : 0, q = (x + fuite) / W + (j % 2) * 0.5 + 0.08 * T[j * 7], i = Math.floor(q), u = (q - i) * W, v = y - a, h = T[(i * 91 + j * 317) % 4000], d = T[(i * 53 + j * 131 + 9) % 4000];
    const bx = Math.min(u, W - u), by = Math.min(v, H - v) * 1.5, ar = pave ? Math.min(3, H * 0.34) : 0.9; // arrondi des bords
    const dist = bx < ar && by < ar ? ar - Math.hypot(ar - bx, ar - by) : Math.min(bx, by), joint = lisse(0.28, 0.75, dist - 0.15 * n(x, y)), bomb = lisse(0.3, pave ? ar * 1.6 : 1.6, dist);
    let k = (pave ? 0.5 : 0.6) + (h - 0.5) * 0.32 + 0.26 * fbm(n, x / 3.2 + i * 9, y / 2.2, 4) + 0.12 * n(x * 2.2, y * 2.2) + (1 - bomb) * ((v / H < 0.5 ? 0.24 : -0.26) + (u / W < 0.5 ? 0.1 : -0.12)) + 0.1 * fbm(n2, x / 90, y / 26, 3) - (y < 201 ? 0.24 * lisse(201, 196, y) : 0);
    let c = mele(rampe(PAVE, borne(k)), d < 0.34 ? '#9aa0a0' : d > 0.8 ? '#b98f68' : '#c6b796', 0.24);
    c = mele(snow ? '#eef4fa' : '#5b5140', c, joint); if (!snow) c = mele(c, '#6f8a45', (1 - joint) * lisse(0.05, 0.4, fbm(n2, x / 22, y / 12, 3)) * 0.75);
    if (snow) c = mele(c, rampe(['#c3d3e4', '#e9f1f8', '#ffffff'], 0.62 + 0.5 * fbm(n, x / 12, y / 5, 3)), lisse(-0.32, 0.1, fbm(n2, x / 26, y / 9, 4) + 0.12 - (y > 225 && y < 262 ? 0.12 : 0)) * 0.94);
    return c;
  });
  // Herbe folle au pied du mur et de la bordure, feuilles et pétales sur les pavés
  if (!snow) for (let k = 0; k < 620; k++) { const x = r() * 1732, b = r() < 0.62 ? 197 : 311.6, l = r(), t = r(); if (fbm(n2, x / 24, b, 2) < 0.05 || x < x0 - 5 || x > x0 + larg + 5) continue; brin(g, x, b, -1.57 + (l - 0.5) * 1.1, 2 + t * 3.4, 0.8, rampe(['#2f6a33', '#6fa342', '#c3dc7a'], t), l - 0.5); }
  if (!snow) for (let k = 0; k < 90; k++) { const x = r() * 1732, y = 214 + r() * 142, a = r() * 3, c = r(); if (x > x0 - 4 && x < x0 + larg + 4) feuille(g, x, y, a, 1.6 + (y - 200) / 70, 0.9 + (y - 200) / 150, rampe(['#8a9a3a', '#c9a24a', '#e6c77a'], c), 0.85); }
  g.restore();
  return g.canvas;
}
