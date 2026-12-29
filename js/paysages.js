// Les paysages des poèmes et des chansons en mouvement : <paysage-vif data-id="…"> par-dessus l'image peinte (tools/hd/poemes.js), dans le même repère de 390 × 300.
import { scene, finesse, mod, borne, h, vent, toile, halo, BLANC, CHAUD, oiseau, bat, banc, chute } from './vif.js';

const { sin, cos, PI, max, abs, round } = Math, L = 390, H = 300;
const IMG = new Map(); export const image = src => { if (!IMG.has(src)) { const i = new Image(); i.src = `art/${src}.webp`; IMG.set(src, i.decode().then(() => i)); } return IMG.get(src); };
// Une pièce peinte, dans son cadre [x, y, l, h] ; posée en (x, y), grandeur k, tournée de r, et son reflet
const pose = (S, i, [a, b, l, hh], x, y, k = 1, r = 0, sens = 1) => { const { g } = S; g.save(); g.translate(x, y); g.scale(k * sens, k); if (r) g.rotate(r); g.drawImage(i, a, b, l, hh); g.restore(); };
const reflet = (S, i, c, x, y, k, r, sens = 1) => { const { g } = S; g.save(); g.globalAlpha = 0.24; g.translate(x, y); g.scale(1, -0.7); g.translate(-x, -y); pose(S, i, c, x, y, k, -r, sens); g.restore(); };
// Des rides claires qui naissent et s'effacent sur l'eau, entre y0 et y1
const rides = ({ g, t }, n, y0, y1, a = 0.5, x0 = 0, x1 = L, c = '#fff') => { g.strokeStyle = c; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const v = h(i), p = mod(t * (0.1 + 0.1 * h(i + 30)) + h(i + 60), 1), y = y0 + v * v * (y1 - y0), w = 3 + 22 * v, x = x0 + h(i + 90 + Math.floor(t * (0.1 + 0.1 * h(i + 30)) + h(i + 60))) * (x1 - x0); g.globalAlpha = a * sin(p * PI); g.lineWidth = 0.4 + v; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + 1 + v, x + w, y); g.stroke(); } g.globalAlpha = 1; };
const sillage = ({ g, t }, x, y, w) => { g.strokeStyle = '#fff'; for (let i = 0; i < 3; i++) { const p = mod(t * 0.4 + i / 3, 1); g.globalAlpha = 0.5 * (1 - p); g.lineWidth = 0.8; g.beginPath(); g.ellipse(x, y, w * (0.5 + p), w * 0.2 * (0.5 + p), 0, 0, 7); g.stroke(); } g.globalAlpha = 1; };
const brume = ({ g, t }, y, hh, v, a) => { const x = mod(t * v, L); g.globalAlpha = a; for (const d of [-L, 0]) g.drawImage(banc(), x + d, y, L, hh); g.globalAlpha = 1; };
const vol = ({ g, t }, n, y, c, v = 9, s = 0.8) => { for (let i = 0; i < n; i++) { const x = mod(t * v + i * 17 + h(i) * 9, L + 160) - 80; oiseau(g, x, y + 7 * abs(i - n / 2) + 4 * sin(t * 0.5 + i), s, bat(t, i), c); } };

const OIE = [-34, -44, 68, 50], BARQUE = [-27, -32, 54, 36], SAMPAN = [-50, -26, 100, 32], PAYSAN = [-22, -66, 44, 70], HOUE = [-8, -10, 60, 48], BRANCHE = [-10, -30, 330, 240], JASMIN = [-320, -236, 336, 252], TIGRE = [-62, -62, 118, 66], PATTE = [-9, -7, 20, 36];
// Poème → [pièces à charger, dessin d'un instant]
const SCENES = {
  oie: [['poemes/v-oie'], (S, oie) => {
    const { t } = S; brume(S, 120, 50, 2, 0.35); rides(S, 26, 162, 292, 0.55);
    for (const [i, x, y, k] of [[0, 236, 196, 0.5], [1, 176, 224, 0.72], [2, 246, 258, 0.98]]) { const X = x + 16 * sin(t * 0.13 + i * 2), s = cos(t * 0.13 + i * 2) >= 0 ? 1 : -1, Y = y + 1.2 * sin(t * 1.3 + i), r = 0.03 * sin(t * 1.1 + i); sillage(S, X, Y + 2 * k, 30 * k); reflet(S, oie, OIE, X, Y + 4 * k, k, r, s); pose(S, oie, OIE, X, Y, k, r, s); }
    chute(S, 9, ['#ffd3e0', '#ffb4ca'], 2, (i, p) => [250 + h(i + 5) * 150 - p * 60, 110 + p * 120]);
  }],
  lune: [[], S => {
    const { g, t } = S; g.save(); g.beginPath(); g.arc(252, 92, 73, 0, 7); g.clip(); halo(g, '220,232,255', 268, 62, 84, 0.34 + 0.1 * sin(t * 0.5)); brume(S, 40, 60, 5, 0.4); g.restore();
    halo(g, '210,226,255', 226, 250, 84, 0.26 + 0.1 * sin(t * 0.5));
    for (let i = 0; i < 26; i++) { const p = mod(h(i) + t * 0.022, 1), x = 252 - 30 * p + 90 * (h(i + 9) - 0.5) * (0.6 + p) + 5 * sin(t * 0.4 + i), y = 100 + 160 * p; halo(g, BLANC, x, y, 1.6 + 1.6 * h(i + 3), 0.55 * sin(p * PI)); }
  }],
  // Le mode du soir : la même chambre, sous la pluie, une lanterne allumée
  soir: [['lieux/v-lanterne'], (S, lan) => {
    const { g, t } = S, feu = 0.85 + 0.08 * sin(t * 5.3) + 0.07 * sin(t * 8.7); g.save(); g.beginPath(); g.arc(252, 92, 73, 0, 7); g.clip(); g.fillStyle = 'rgba(16,24,58,.72)'; g.fillRect(178, 18, 148, 148); brume(S, 20, 70, 7, 0.22); g.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const q = 0.4 + 0.6 * h(i + 3), p = mod(h(i) + t * 0.9 * q, 1), x = 170 + h(i + 60) * 170 - 12 * p; g.globalAlpha = 0.42 * q; g.strokeStyle = '#c8d8ff'; g.lineWidth = 0.5 + 0.7 * q; g.beginPath(); g.moveTo(x, 10 + p * 170); g.lineTo(x - 1.4, 10 + p * 170 + 13 * q); g.stroke(); }
    for (let i = 0; i < 16; i++) { const p = mod(h(i) + t * 0.03, 1); halo(g, '220,232,255', 184 + h(i + 5) * 136, 24 + (h(i + 8) + p * 0.5) % 1 * 140, 1.7, 0.7 * sin(p * PI)); } g.restore();
    const d = g.createRadialGradient(226, 250, 10, 226, 250, 96); d.addColorStop(0, 'rgba(26,22,34,.86)'); d.addColorStop(0.7, 'rgba(26,22,34,.7)'); d.addColorStop(1, 'rgba(26,22,34,0)'); g.save(); g.beginPath(); g.rect(0, 207, L, 93); g.clip(); g.fillStyle = d; g.fillRect(100, 150, 260, 150); g.restore(); // pas de clair de lune ce soir
    const r = 0.03 * sin(t * 0.8), H0 = 44, l = H0 * lan.width / lan.height; g.save(); g.translate(166, 0); g.rotate(r); g.drawImage(lan, -l / 2, 0, l, H0); halo(g, '255,190,110', 0, 26, 24, 0.8 * feu); halo(g, '255,170,90', 0, 30, 110, 0.34 * feu); g.restore(); halo(g, '255,170,90', 150, 236, 90, 0.2 * feu);
  }],
  aube: [[], S => {
    const { t } = S; halo(S.g, CHAUD, 292, 132, 130, 0.22 + 0.06 * sin(t * 0.4)); vol(S, 5, 54, '#5a4a62', 8, 1); brume(S, 146, 46, 3, 0.5);
    chute(S, 30, ['#ffd9e5', '#ffb3c9', '#fff2f6'], 2.6, (i, p) => [h(i + 5) * 430 - p * 50, 60 + h(i + 40) * 70 + p * 170]);
  }],
  tour: [[], S => {
    const { g, t } = S; halo(g, CHAUD, 96, 118, 92, 0.42 + 0.08 * sin(t * 0.6)); vol(S, 7, 62, '#4a3350', 7, 0.8); brume(S, 128, 34, 2, 0.28);
    for (let i = 0; i < 34; i++) { const p = mod(h(i) + t * 0.035, 1), q = (1 - p) ** 1.6, y = 172 + 126 * q, u = (y - 168) / 132, x = 214 + 62 * sin(u * 5.6 + 0.4) * u ** 0.8 - 120 * u * u + (h(i + 7) - 0.5) * 1.5 * (7 + 104 * max(0, (y - 172) / 128) ** 1.35), w = 2 + 15 * u; g.globalAlpha = 0.8 * sin(p * PI); g.strokeStyle = '#fff6d6'; g.lineWidth = 0.5 + 1.2 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y - w * 0.12); g.stroke(); } g.globalAlpha = 1;
  }],
  neige: [['hd/obj-barque'], (S, b) => {
    const { g, t } = S, x = 198 + 5 * sin(t * 0.12), y = 230 + 0.9 * sin(t * 0.9), r = 0.018 * sin(t * 0.7); brume(S, 138, 50, 2.4, 0.6); rides(S, 14, 186, 290, 0.4);
    reflet(S, b, BARQUE, x, y + 6, 1.5, r); pose(S, b, BARQUE, x, y, 1.5, r); sillage(S, x + 55, y + 9, 5); g.fillStyle = '#fff';
    for (let i = 0; i < 90; i++) { const q = 0.4 + 0.6 * h(i + 3), p = mod(h(i) + t * 0.05 * q, 1), X = mod(h(i + 200) * L + 14 * sin(t * 0.5 * q + i) + 16 * vent(t) - p * 26, L); g.globalAlpha = 0.9 * q; g.beginPath(); g.arc(X, p * 312 - 6, 0.6 + 1.7 * q * q, 0, 7); g.fill(); } g.globalAlpha = 1;
  }],
  haricots: [['poemes/v-branche'], (S, b) => {
    const { g, t } = S; for (let i = 0; i < 9; i++) halo(g, '255,250,210', h(i) * L + 9 * sin(t * 0.2 + i), 60 + h(i + 5) * 220, 13 + 12 * h(i + 9), 0.16 + 0.1 * sin(t * 0.6 + i));
    pose(S, b, BRANCHE, 0, 34, 1.16, 0.022 * vent(t) + 0.012 * sin(t * 0.9));
    for (let i = 0; i < 3; i++) { const p = mod(t * 0.09 + i / 3, 1), x = [130, 216, 285][i], y = 176 + (i % 2) * 26 + 190 * p * p; if (y > 304) continue; const d = g.createRadialGradient(x - 1.4, y - 1.6, 0.4, x, y, 4.4); d.addColorStop(0, '#ffb09a'); d.addColorStop(0.3, '#e8281a'); d.addColorStop(1, '#8a0a08'); g.globalAlpha = borne(p * 9); g.fillStyle = d; g.beginPath(); g.ellipse(x, y, 4, 3.6, p * 5, 0, 7); g.fill(); } g.globalAlpha = 1;
  }],
  riz: [['poemes/v-paysan', 'poemes/v-houe'], (S, p, houe) => {
    const { g, t } = S; halo(g, '255,246,190', 196, 26, 120, 0.4 + 0.08 * sin(t * 0.9)); rides(S, 22, 156, 294, 0.6);
    const c = mod(t * 0.42, 1), leve = c < 0.6 ? 0.5 - 0.5 * cos(c / 0.6 * PI) : 0.5 + 0.5 * cos((c - 0.6) / 0.4 * PI), penche = 0.1 * (1 - leve); // la houe monte lentement et retombe
    reflet(S, p, PAYSAN, 206, 222, 0.95, penche); pose(S, p, PAYSAN, 206, 222, 0.95, penche); pose(S, houe, HOUE, 208, 186, 0.95, 0.75 - 1.5 * leve);
    for (let i = 0; i < 3; i++) { const q = mod(t * 0.5 + i / 3, 1); g.globalAlpha = 0.9 * (1 - q); g.fillStyle = '#eafaff'; g.beginPath(); g.ellipse(216 + 3 * i, 178 + 46 * q * q, 0.9, 1.5, 0, 0, 7); g.fill(); } g.globalAlpha = 1; // sa sueur
  }],
  cascade: [[], S => {
    const { g, t } = S; brume(S, -6, 70, 3, 0.35); g.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const p = mod(h(i) + t * (0.32 + 0.16 * h(i + 7)), 1), y = 40 + 214 * p ** 1.25, d = 6 + 10 * borne((y - 40) / 200), x = 216 + 5 * sin(y / 34) + (y > 128 ? 5 : 0) + (h(i + 80) * 2 - 1) * d; g.globalAlpha = 0.75 * sin(p * PI); g.strokeStyle = i % 4 ? '#ffffff' : '#a8d2e6'; g.lineWidth = 0.6 + 1.1 * h(i + 20); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 9 + 15 * p); g.stroke(); } g.globalAlpha = 1;
    for (let i = 0; i < 16; i++) { const p = mod(h(i) + t * 0.16, 1); halo(g, BLANC, 226 + (h(i + 5) - 0.5) * (50 + 90 * p), 258 - 34 * p * h(i + 9), 9 + 24 * p, 0.34 * sin(p * PI)); }
    rides(S, 18, 262, 296, 0.6);
  }],
  erables: [[], S => {
    const { t } = S; vol(S, 4, 34, '#4a4a5a', 6, 0.7); brume(S, 92, 60, 4, 0.6); brume(S, 176, 34, -2.4, 0.4);
    chute(S, 34, ['#c42a1c', '#f0642e', '#f9a03c', '#a01c16'], 3.4, (i, p) => [h(i + 5) * 430 - p * 46, 110 + h(i + 40) * 60 + p * 150]);
  }],
  cloche: [['hd/barque'], (S, b) => {
    const { g, t } = S, x = 168 + 4 * sin(t * 0.1), y = 236 + 0.9 * sin(t * 0.8), feu = 0.8 + 0.1 * sin(t * 7) + 0.1 * sin(t * 11.3);
    halo(g, '255,236,200', 72, 104, 78, 0.22 + 0.05 * sin(t * 0.4)); brume(S, 150, 44, 3, 0.3); rides(S, 22, 190, 292, 0.32, 0, L, '#cfe0ff');
    // La cloche du temple : son onde s'étend dans la nuit
    for (let i = 0; i < 3; i++) { const p = mod(t / 9 - i * 0.07, 1); if (p < 0.6) { g.globalAlpha = 0.34 * (1 - p / 0.6); g.strokeStyle = '#ffe2a8'; g.lineWidth = 1; g.beginPath(); g.arc(301, 118, 8 + 150 * p, 0, 7); g.stroke(); } } g.globalAlpha = 1;
    reflet(S, b, SAMPAN, x, y + 8, 1.05, 0); pose(S, b, SAMPAN, x, y, 1.05, 0.012 * sin(t * 0.7)); halo(g, CHAUD, x + 40, y - 13, 8, feu); halo(g, CHAUD, x + 40, y - 13, 40, 0.5 * feu); halo(g, CHAUD, x + 40, y + 26, 26, 0.3 * feu);
    for (const [X, Y, k] of [[56, 206, 0], [262, 200, 2], [300, 214, 4]]) { const f = 0.7 + 0.3 * sin(t * 6 + k); halo(g, CHAUD, X, Y, 4, f); halo(g, CHAUD, X, Y, 17, 0.4 * f); halo(g, CHAUD, X, Y + 12, 12, 0.22 * f); }
    oiseau(g, mod(t * 11, 620) - 90, 74 + 6 * sin(t * 0.6), 1.3, bat(t, 1), '#070b1c');
  }],
  // Les chansons
  jasmin: [['poemes/v-jasmin'], (S, b) => {
    const { g, t } = S; for (let i = 0; i < 9; i++) halo(g, '255,252,226', h(i) * L + 9 * sin(t * 0.2 + i), 40 + h(i + 5) * 230, 12 + 12 * h(i + 9), 0.14 + 0.1 * sin(t * 0.6 + i));
    pose(S, b, JASMIN, 392, 302, 1.05, 0.02 * vent(t) + 0.01 * sin(t * 0.8)); chute(S, 10, ['#ffffff', '#f2f6e4', '#fffbe6'], 3, (i, p) => [90 + h(i + 5) * 280 - p * 70, 90 + h(i + 40) * 80 + p * 190]);
    const x = 150 + 90 * sin(t * 0.21) + 20 * sin(t * 0.9), y = 90 + 34 * sin(t * 0.33) + 8 * sin(t * 1.7), a = abs(sin(t * 7)); // un papillon
    for (const s of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(0.3 * cos(t * 0.21)); g.scale(s * (0.25 + 0.75 * a), 1); for (const [X, Y, u, v, c] of [[5, -4, 5.6, 4.6, '#ffd65c'], [4, 3.6, 4, 3.6, '#ffb03c']]) { g.fillStyle = c; g.strokeStyle = '#7a4a18'; g.lineWidth = 0.6; g.beginPath(); g.ellipse(X, Y, u, v, s * 0.5 - 0.5, 0, 7); g.fill(); g.stroke(); } g.restore(); }
    g.fillStyle = '#4a2c14'; g.beginPath(); g.ellipse(x, y, 0.9, 4.4, 0, 0, 7); g.fill();
  }],
  kangding: [[], S => {
    const { g, t } = S, x = 96 + 34 * sin(t * 0.06); halo(g, '255,240,206', 300, 48, 46, 0.3 + 0.1 * sin(t * 0.5));
    for (const [X, Y, r, a] of [[0, 0, 26, 0.8], [-24, 5, 18, 0.7], [26, 4, 20, 0.75], [10, -9, 19, 0.7], [-46, 9, 11, 0.5], [48, 9, 13, 0.55]]) halo(g, '255,236,244', x + X, 62 + Y + sin(t * 0.3 + X), r * 1.5, a); // « un beau nuage, là-haut sur la montagne »
    for (let i = 0; i < 26; i++) halo(g, CHAUD, 96 + h(i) * 186, 172 + h(i + 5) * 36, 3.4, 0.35 + 0.35 * sin(t * (1 + 2 * h(i + 8)) + i)); brume(S, 196, 30, 2, 0.3);
    // Les drapeaux de prière, sur leur corde
    for (const [x1, y1, creux] of [[402, 150, 44], [402, 214, 30]]) { const P = u => [24 + (x1 - 24) * u, 100 + (y1 - 100) * u + 4 * creux * u * (1 - u) * (0.9 + 0.1 * sin(t * 1.1))]; g.strokeStyle = '#e8dcc0'; g.lineWidth = 0.7; g.beginPath(); for (let i = 0; i <= 30; i++) g.lineTo(...P(i / 30)); g.stroke();
      for (let i = 0; i < 24; i++) { const [a, b] = P((i + 0.5) / 24), w = 11, o = q => 2.6 * sin(t * 3.4 + i * 0.9 + q) * (0.6 + 0.4 * vent(t, a)); g.fillStyle = ['#3f7fd0', '#f8f6ee', '#d83c30', '#3fa060', '#f2c23c'][i % 5]; g.beginPath(); g.moveTo(a - w / 2, b); g.lineTo(a + w / 2, b); g.quadraticCurveTo(a + w / 2 + o(1), b + 7, a + w / 2 + o(2), b + 13); g.lineTo(a - w / 2 + o(1.6), b + 13); g.quadraticCurveTo(a - w / 2 + o(0.6), b + 7, a - w / 2, b); g.fill(); g.fillStyle = 'rgba(40,20,50,.16)'; g.fillRect(a - w / 2, b, w, 2); g.strokeStyle = 'rgba(40,30,60,.4)'; g.lineWidth = 0.5; for (const l of [4.6, 7, 9.4]) { g.beginPath(); g.moveTo(a - 3.4 + o(l / 7) * 0.6, b + l); g.lineTo(a + 3.4 + o(l / 7) * 0.6, b + l); g.stroke(); } } }
  }],
  adieu: [[], S => {
    const { g, t } = S; halo(g, CHAUD, 188, 124, 100, 0.36 + 0.08 * sin(t * 0.6)); vol(S, 6, 66, '#5a4058', 7, 0.8); brume(S, 144, 34, 2.4, 0.35);
    g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const p = mod(h(i) + t * 0.07, 1), v = h(i + 60), y = 186 + 106 * v, X = p * (L + 60) - 30, w = 5 + 12 * v; g.globalAlpha = 0.34 * sin(p * PI); g.strokeStyle = '#fff6c8'; g.lineWidth = 0.7 + v; g.beginPath(); g.moveTo(X, y); g.quadraticCurveTo(X + w * 0.6, y - 2 - 2 * v, X + w, y - 5 - 6 * v); g.stroke(); } g.globalAlpha = 1; // le vent couche l'herbe
    chute(S, 16, ['#9cc04c', '#d8dc6c', '#c8a040'], 2.4, (i, p) => [260 + h(i + 5) * 150 - p * 170, 90 + h(i + 40) * 90 + p * 130]);
  }],
  tigres: [['poemes/v-tigre1', 'poemes/v-tigre2', 'poemes/v-patte'], (S, t1, t2, patte) => {
    const { g, t } = S; for (let i = 0; i < 5; i++) { const x = 60 + i * 74 + 8 * sin(t * 0.2 + i); g.save(); g.globalAlpha = 0.13 + 0.05 * sin(t * 0.5 + i * 2); g.fillStyle = '#fffbd0'; g.beginPath(); g.moveTo(x, -4); g.lineTo(x + 20, -4); g.lineTo(x - 44, 226); g.lineTo(x - 84, 226); g.fill(); g.restore(); }
    // Ils courent : le corps bondit, les pattes de devant et de derrière se répondent
    const x0 = mod(t * 46, 640) - 40;
    for (const [img, x, y, d] of [[t1, x0 - 128, 252, 0], [t2, x0, 262, 0.35]]) {
      if (x < -80 || x > L + 80) continue; const c = (t * 1.7 + d) * 2 * PI, b = 6 * max(0, sin(c)), r = 0.07 * cos(c), k = 0.92; g.save(); g.globalAlpha = 0.3; g.fillStyle = '#3a2a10'; g.beginPath(); g.ellipse(x - 6, y + 1, 44 - b, 5, 0, 0, 7); g.fill(); g.restore();
      const P = (X, ph) => { const Y = y - b - 26 + X * r; pose(S, patte, PATTE, x + X, Y, k, 0.75 * sin(c + ph)); }; P(-24, 2.6); P(20, 0.5); pose(S, img, TIGRE, x, y - b - 14, k, r); P(-34, 2.2); P(10, 0);
      for (let i = 0; i < 3; i++) { const p = mod(t * 1.7 + d + i / 3, 1); halo(g, '236,214,160', x - 44 - 26 * p, y - 2 - 9 * p, 5 + 8 * p, 0.5 * (1 - p)); }
    }
    chute(S, 14, ['#a8b848', '#d8d06c', '#7ca040'], 2.8, (i, p) => [h(i + 5) * 430 - p * 40, -10 + p * 300]);
  }],
};

scene('paysage-vif', (el, S, montre) => {
  const w = el.clientWidth, hh = el.clientHeight, sc = SCENES[el.dataset.id]; if (!w || !sc) return;
  Promise.all(sc[0].map(image)).then(P => {
    const k = w / L * finesse(), c = S.toile || toile(1, 1)[0], g = c.getContext('2d'); c.width = round(w * finesse()); c.height = round(hh * finesse());
    Object.assign(S, { toile: c, g, dessine(t) { S.t = t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, 0, 0); sc[1](S, ...P); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } });
    if (el.isConnected) montre();
  }).catch(() => {});
}, true);
export const PAYSAGES = Object.keys(SCENES);
