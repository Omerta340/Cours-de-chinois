// 16 accessoires de plus pour Bao (carré de 96 × 96, comme js/bao-encre.js), en quatre couches :
// « dessous » derrière lui (cape, lotus, disque, bambous), « cou » autour du cou, « dessus » sur la tête, « cote » qui flotte autour de lui.
import { PAL, circ, ell, wash, ink, blot, leaf } from './art-encre.js';

const { INK, VERM, VERM2, PINK, PINK2, INDIGO, INDIGO2, JADE, LEAF, BROWN } = PAL;
const GOLD = '#d9a440', GOLD2 = '#f3d27a', GOLD3 = '#a8741e', WHITE = '#fbf8f0', JADEST = '#79b394', JADEDK = '#3f7a5e';
const solid = (d, c, o = 1) => `<path d="${d}" fill="${c}" opacity="${o}"/>`;
const washS = (d, c, w, o = 0.9) => `<g filter="url(#aq)"><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/></g>`;
const shine = (x, y, rx, ry, rot = -30, o = 0.75) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${rot} ${x} ${y})"/>`;
const at = (x, y, body, extra = '') => `<g transform="translate(${x} ${y})${extra}">${body}</g>`;
// Une forme pleine, lavée, puis cernée
const body = (d, c, line = '#5a3a1a', o = 0.95) => `${solid(d, c)}${wash(d, c, o)}${ink(d, 0.7, line, 0.7)}`;

// Papillon, centré en 0 0, environ 10 de large
const butterfly = (c1, c2) => `${body('M0 0c-2-5-7-7-9-4c-1 3 3 5 9 4z', c1, INDIGO)}${body('M0 0c2-5 7-7 9-4c1 3-3 5-9 4z', c1, INDIGO)}
  ${body('M0 0c-5 1-8 4-6 7c2 1 5-2 6-7z', c2, INDIGO)}${body('M0 0c5 1 8 4 6 7c-2 1-5-2-6-7z', c2, INDIGO)}
  ${ink('M0-2v8M0-2q-2-3-3-3M0-2q2-3 3-3', 0.6, INK, 0.9)}${solid(circ(-4.6, -3.2, 1) + circ(4.6, -3.2, 1), WHITE, 0.8)}`;
const lantern = (s = 1, glow = 1) => `${wash(circ(0, 0, 11), GOLD2, 0.35 * glow, false)}
  ${solid('M-3-8h6v2h-6z', GOLD3)}${body('M-6-6c-4 3-4 9 0 12h12c4-3 4-9 0-12z', VERM, '#7a1c10')}
  ${ink('M-3-6c-3 3-3 9 0 12M3-6c3 3 3 9 0 12M0-6v12', 0.5, '#8a2216', 0.7)}${solid('M-4 6h8v2h-8z', GOLD3)}
  ${ink('M0 8v5', 0.7, VERM)}${blot('M-1.2 13h2.4l.6 3.4h-3.6z', VERM)}${shine(-2.6, -2, 1.1, 2.6, -10, 0.55)}`;
const flake = (x, y, r) => at(x, y, `${ink([0, 60, 120].map(a => { const t = a * Math.PI / 180, dx = Math.cos(t) * r, dy = Math.sin(t) * r; return `M${-dx.toFixed(1)} ${-dy.toFixed(1)}L${dx.toFixed(1)} ${dy.toFixed(1)}`; }).join(''), 0.8, '#5a86b8', 0.95)}${wash(circ(0, 0, r * 0.35), '#dbeaf6', 0.9, false)}`);
const petal = (x, y, rot, s = 1, c = PINK) => at(x, y, `${wash('M0 0c-2-2-2-5 0-6c2 1 2 4 0 6z', c, 0.95)}${ink('M0-5v4', 0.3, '#b5506a', 0.6)}`, ` rotate(${rot}) scale(${s})`);

export const PORTES_PLUS = {
  /* ---------- Sur la tête ---------- */

  // La couronne impériale à pendentifs de jade (冕旒)
  mianguan: { dessus: `
    ${solid('M30 21c0-5 8-8 18-8s18 3 18 8z', '#2a2420')}${wash('M30 21c0-5 8-8 18-8s18 3 18 8z', '#3a322c', 0.95)}
    ${body('M17 17c10-3 20-4.4 31-4.4s21 1.4 31 4.4l-1.4 4c-9.6-2.6-19.6-3.6-29.6-3.6s-20 1-29.6 3.6z', '#2a2420', '#0a0806')}
    ${ink('M20 19c9-2.4 18-3.2 28-3.2s19 .8 28 3.2', 0.7, GOLD, 0.95)}${wash('M16 21c10-2.6 20-3.8 32-3.8s22 1.2 32 3.8l-.4 1.6c-10-2.4-20-3.4-31.6-3.4s-21.6 1-31.6 3.4z', VERM, 0.95)}
    ${[22, 30, 38, 46, 54, 62, 70, 78].map(x => `${ink(`M${x} 21v${10 + (x % 3)}`, 0.5, GOLD3, 0.95)}${[0, 1, 2].map(k => solid(circ(x, 24 + k * 3.1 + (x % 3) * 0.3, 1.15), k === 2 ? JADEDK : JADEST)).join('')}`).join('')}
    ${solid(circ(48, 13.4, 2.2), GOLD)}${shine(47.4, 12.8, .7, .7, 0, .9)}${ink('M44 13.8l-3 2M52 13.8l3 2', 0.8, GOLD3)}` },

  // Le chapeau d'ailes du fonctionnaire (乌纱帽)
  wushamao: { dessus: `
    ${body('M13 17c6-1 14-1.6 22-1.2l1 3.6c-8-.2-16 .2-22.8 1.6z', '#2a2420', '#0a0806')}${body('M83 17c-6-1-14-1.6-22-1.2l-1 3.6c8-.2 16 .2 22.8 1.6z', '#2a2420', '#0a0806')}
    ${ink('M16 18.4l16-.6M80 18.4l-16-.6', 0.4, GOLD, 0.8)}
    ${solid('M29 27c0-12 8-20 19-20s19 8 19 20c-6-2.6-12-3.4-19-3.4s-13 .8-19 3.4z', '#1f1a17')}${wash('M29 27c0-12 8-20 19-20s19 8 19 20c-6-2.6-12-3.4-19-3.4s-13 .8-19 3.4z', '#2e2723', 0.95)}
    ${ink('M36 12q12-5 24 0M33 19q15-6 30 0', 0.6, '#6a5a50', 0.55)}
    ${wash('M29.4 24.6q18.6-6 37.2 0l.4 3q-19-5.8-38 0z', VERM, 0.95)}${ink('M31 25.8q17-5 34 0', 0.5, GOLD, 0.95)}
    ${solid(circ(48, 12, 2.2), GOLD)}${shine(47.4, 11.4, .7, .7, 0, .9)}` },

  // Le bonnet rond du nouvel an (瓜皮帽), pompon rouge
  guapimao: { dessus: `
    ${solid('M26 30c0-13 9-20 22-20s22 7 22 20c-7-2.6-14-3.6-22-3.6s-15 1-22 3.6z', '#b3261c')}${wash('M26 30c0-13 9-20 22-20s22 7 22 20c-7-2.6-14-3.6-22-3.6s-15 1-22 3.6z', '#c8352a', 0.95)}
    ${ink('M48 10v16M40 11.4l-4 15M56 11.4l4 15M33.6 16l-5 11M62.4 16l5 11', 0.6, GOLD2, 0.85)}
    ${wash('M26.4 28.4q21.6-6.4 43.2 0l.6 3.8q-22.2-6.2-44.4 0z', '#1f1a17', 0.95)}${ink('M28 30q20-5 40 0', 0.5, GOLD, 0.95)}
    ${shine(38, 16, 5, 1.4, -35, .5)}
    ${solid(circ(48, 9, 3.4), VERM2)}${wash(circ(48, 9, 3.4), '#e2433a', 0.95)}${ink('M45.6 7.2l1 1M49.4 6.4l.6 1.4M46 11l1.4-.6M50 10.8l1-1', 0.5, '#8a1e18', 0.8)}${shine(47, 7.8, 1.2, .8, -30, .8)}` },

  // Deux pousses de bambou, le repas préféré du panda
  zhusun: { dessus: `
    ${body('M43 15c-.6-4 .4-9 2-13c1.6 4 2.6 9 2 13z', '#9ccb72', '#4a7a30')}${ink('M43.4 11.4h3.4M43.8 7.6h3', 0.5, '#4a7a30', 0.8)}
    ${body('M50 14c-.4-3 .2-6.4 1.4-9.4c1.2 3 2 6.4 1.4 9.4z', '#b6dc8a', '#4a7a30')}
    ${leaf(42, 9, -150, 9, LEAF)}${leaf(54, 6, -30, 8, JADE)}${leaf(44, 5, -120, 6, '#8ac07a')}
    ${wash('M38 15q10-3 20 0q-1 2-10 2.4q-9-.4-10-2.4z', '#7aa65a', 0.8, false)}` },

  /* ---------- Autour du cou (la tête est dessinée par-dessus le haut de la couche) ---------- */

  // L'écharpe rouge d'hiver, bout qui flotte
  weijin: { cou: `
    ${solid('M60 57c5 6 8 14 9 22l-6 1.6c-.6-7-3-13-6-18z', '#a8281c')}${wash('M60 57c5 6 8 14 9 22l-6 1.6c-.6-7-3-13-6-18z', '#c4352a', 0.95)}
    ${ink('M62 66l5.4-1.4M63.4 71.6l5.6-1.4M64.4 77l5-1.2', 0.9, WHITE, 0.95)}${ink('M63 80.6l-.4 3M65.4 80.4l-.2 3M67.6 79.8l.2 3', 0.6, '#a8281c', 0.95)}
    ${solid('M24 52.4q24 11.4 48 0l.8 6.6q-24.8 11.4-49.6 0z', '#b3261c')}${wash('M24 52.4q24 11.4 48 0l.8 6.6q-24.8 11.4-49.6 0z', '#cc372b', 0.95)}
    ${ink('M30 55.4l1.2 7M38 58l.8 7M46 59.2l.4 7M54 59l-.2 7M62 57.8l-.8 7M69 55.4l-1.2 6.6', 1.1, WHITE, 0.85)}${ink('M24.4 52.8q23.6 11 47.2 0', 0.7, '#6a1a10', 0.7)}
    ${wash('M30 55q18 7 36 0', '#fff', 0.18, false)}` },

  // Le cadenas de longue vie (长命锁), en or sur chaîne rouge
  changmingsuo: { cou: `
    ${ink('M29 50q19 17 38 0', 1.1, VERM, 0.95)}${ink('M30 50q18 16 36 0', 0.5, GOLD2, 0.7)}
    ${solid('M41 65c0-3 3-5 7-5s7 2 7 5v6c0 2-2 3-4 3h-6c-2 0-4-1-4-3z', GOLD)}${wash('M41 65c0-3 3-5 7-5s7 2 7 5v6c0 2-2 3-4 3h-6c-2 0-4-1-4-3z', GOLD2, 0.9)}
    ${ink('M41 65c0-3 3-5 7-5s7 2 7 5v6c0 2-2 3-4 3h-6c-2 0-4-1-4-3z', 0.8, GOLD3)}
    ${ink('M44 67l8 0M48 65.4v8M44 71.4h8', 0.6, GOLD3, 0.9)}${solid(circ(48, 60, 1.8), GOLD3)}
    ${shine(44.6, 64.6, 1.4, 2.6, -10, 0.7)}${ink('M48 74v3', 0.7, VERM)}${blot('M46.4 77h3.2l.8 5h-4.8z', VERM)}` },

  // Le pendentif de jade (玉佩), un disque percé sur cordon rouge
  yupei: { cou: `
    ${ink('M28 49q20 18 40 0', 0.9, VERM, 0.95)}${ink('M48 62v3', 0.8, VERM)}
    ${solid(circ(48, 69.4, 5.4), '#a7d6bc')}${wash(circ(48, 69.4, 5.4), JADEST, 0.95)}${ink(circ(48, 69.4, 5.4), 0.7, JADEDK)}
    ${solid(circ(48, 69.4, 1.8), '#f4ead6')}${ink(circ(48, 69.4, 1.8), 0.5, JADEDK)}
    ${shine(45.6, 66.6, 1.4, 2.4, -35, 0.7)}${wash('M44.6 72.6q3.4 2.6 6.6.4', '#2c5a44', 0.4, false)}
    ${ink('M48 74.8v3.4', 0.7, VERM)}${blot('M46.6 78h2.8l.8 4.4h-4.4z', VERM)}` },

  // Le ruban rouge à clochette
  lingdang: { cou: `
    ${solid('M25 51.6q23 10.6 46 0l.6 4.4q-23.6 10.6-47.2 0z', '#b3261c')}${wash('M25 51.6q23 10.6 46 0l.6 4.4q-23.6 10.6-47.2 0z', '#cc372b', 0.95)}
    ${ink('M25.4 52q22.6 10.2 45.2 0', 0.6, '#6a1a10', 0.7)}${wash('M30 54.4q18 6.6 36 0', '#fff', 0.2, false)}
    ${wash('M44 62.4l-3 4l6 1zM52 62.4l3 4l-6 1z', '#cc372b', 0.95)}
    ${solid(circ(48, 66.4, 5), GOLD)}${wash(circ(48, 66.4, 5), GOLD2, 0.9)}${ink(circ(48, 66.4, 5), 0.8, GOLD3)}
    ${ink('M43.4 66.4h9.2', 0.6, GOLD3)}${solid(circ(48, 68.6, 1), GOLD3)}${ink('M48 67.8v2', 0.5, GOLD3)}${shine(45.8, 64.2, 1.6, 1, -30, 0.85)}` },

  /* ---------- Qui flotte autour de lui ---------- */

  // Deux lanternes qui flottent
  denglong: { cote: `
    ${at(12, 27, lantern(), ' scale(.9)')}${at(85, 17, lantern(), ' scale(1.15) rotate(6)')}
    ${ink('M12 14v5M85 0v4', 0.5, GOLD3, 0.7)}
    ${[[19, 44], [78, 36], [6, 50], [89, 52]].map(([x, y]) => wash(circ(x, y, 1.6), GOLD2, 0.9, false)).join('')}` },

  // Une volée de papillons
  hudie: { cote: `
    ${at(13, 22, butterfly('#e68a4a', '#f3c070'), ' rotate(-18) scale(1.5)')}${at(84, 32, butterfly('#6fa8d8', '#a8d0ee'), ' rotate(14) scale(1.3)')}
    ${at(80, 62, butterfly('#e0707e', '#f4b0b8'), ' rotate(-8) scale(1.1)')}${at(11, 58, butterfly('#9a7ad0', '#c8b0ec'), ' rotate(12) scale(1)')}
    ${ink('M20 30q6 4 4 10M76 42q-6 6-2 12', 0.5, INDIGO2, 0.35)}` },

  // Une pluie de pétales de cerisier
  huaban: { cote: `
    ${[[10, 14, 30], [22, 6, -40, .8], [84, 10, 120], [91, 28, -20, .9], [76, 20, 60, .8], [8, 36, 200], [14, 52, 80, .9], [88, 48, -70], [80, 66, 150, .9], [6, 70, -30, .8], [92, 70, 40, .8], [18, 24, -100, .7], [70, 6, 10, .8], [90, 86, 110, .8], [8, 86, 70, .9]]
      .map(([x, y, r, s = 1], i) => petal(x, y, r, s * 1.5, i % 3 === 0 ? PINK2 : PINK)).join('')}` },

  // Des flocons de neige
  tianxue: { cote: `
    ${[[10, 12, 5.4], [22, 28, 3.6], [86, 14, 5], [78, 30, 3.2], [8, 44, 3.4], [90, 46, 4.6], [16, 64, 4.4], [84, 66, 3.6], [6, 84, 3.8], [92, 86, 4.2], [74, 8, 2.8], [26, 8, 2.8]].map(([x, y, r]) => flake(x, y, r)).join('')}` },

  /* ---------- Derrière lui ---------- */

  // La cape rouge qui flotte au vent (披风)
  pijian: { dessous: `
    ${solid('M26 49c-8 10-14 22-17 38c14 5 56 5 78 0c-3-16-10-28-17-38z', '#8e1f16')}${wash('M26 49c-8 10-14 22-17 38c14 5 56 5 78 0c-3-16-10-28-17-38z', '#b3261c', 0.97)}
    ${wash('M24 52c-6 10-10 20-12 34c6 2 12 3 18 3c-2-12-3-24-6-37z', '#7a1a12', 0.5, false)}${wash('M72 52c6 10 10 20 12 34c-6 2-12 3-18 3c2-12 3-24 6-37z', '#7a1a12', 0.4, false)}
    ${ink('M26 60q-6 14-8 26M70 60q6 14 8 26M34 70q-3 8-3 18M62 70q3 8 3 18', 0.7, '#6a1a10', 0.6)}
    ${ink('M9 87c14 5 56 5 78 0', 1.6, GOLD, 0.95)}${ink('M9 87.6c14 5 56 5 78 0', 0.5, GOLD2, 0.8)}
    ${solid(circ(30, 50, 2.2) + circ(66, 50, 2.2), GOLD)}${shine(29.4, 49.4, .7, .7, 0, .9)}` },

  // Le trône de lotus (莲花座)
  lianhua: { dessous: `
    ${wash(ell(48, 84, 42, 10), PINK2, 0.3, false)}
    ${['M12 80c-4-6-2-14 4-18c4 6 6 14 4 22z', 'M84 80c4-6 2-14-4-18c-4 6-6 14-4 22z', 'M22 84c-2-8 2-18 8-22c4 8 4 18 0 26z', 'M74 84c2-8-2-18-8-22c-4 8-4 18 0 26z'].map(d => `${solid(d, '#f4b0b8')}${wash(d, PINK, 0.95)}${ink(d, 0.6, '#b5506a', 0.6)}`).join('')}
    ${['M30 90c-4-8-2-18 4-24c6 8 6 18 2 26z', 'M66 90c4-8 2-18-4-24c-6 8-6 18-2 26z'].map(d => `${solid(d, '#f9c8cc')}${wash(d, PINK2, 0.95)}${ink(d, 0.6, '#b5506a', 0.6)}`).join('')}
    ${solid('M36 94c-2-8 0-18 6-24c6 6 8 16 6 24z', '#fde0e0')}${wash('M36 94c-2-8 0-18 6-24c6 6 8 16 6 24z', '#fbd0d4', 0.95)}${ink('M36 94c-2-8 0-18 6-24c6 6 8 16 6 24', 0.6, '#b5506a', 0.6)}
    ${solid('M48 94c-2-8 0-18 6-24c6 6 8 16 6 24z', '#fde0e0')}${wash('M48 94c-2-8 0-18 6-24c6 6 8 16 6 24z', '#fbd0d4', 0.95)}${ink('M48 94c-2-8 0-18 6-24c6 6 8 16 6 24', 0.6, '#b5506a', 0.6)}
    ${ink('M16 70q2 6 0 12M80 70q-2 6 0 12M34 74q1 6-1 12M62 74q-1 6 1 12', 0.45, '#d97a90', 0.6)}
    ${wash('M30 88q18 7 36 0', GOLD2, 0.5, false)}` },

  // Le disque des huit trigrammes (八卦), qui tourne derrière lui
  taiji: { dessous: `
    ${wash(circ(48, 46, 46), GOLD2, 0.2, false)}${solid(circ(48, 46, 41), '#1f1a17', 0.88)}${ink(circ(48, 46, 41), 1.4, GOLD, 0.95)}${ink(circ(48, 46, 34), 0.7, GOLD, 0.9)}
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(k => {
      const a = k * Math.PI / 4 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      const line = (r, broken) => { const px = -s, py = c, w = 5.2, g = 1.4, P = (rr, o) => `${(48 + c * rr + px * o).toFixed(1)} ${(46 + s * rr + py * o).toFixed(1)}`; return broken ? `M${P(r, -w)}L${P(r, -g)}M${P(r, g)}L${P(r, w)}` : `M${P(r, -w)}L${P(r, w)}`; };
      return ink([38.4, 36.6, 34.8].map((r, i) => line(r, (k >> i) & 1)).join(''), 1.1, GOLD2, 0.95);
    }).join('')}` },

  // Une forêt de bambou derrière lui
  zhulin: { dessous: `
    ${wash(ell(48, 50, 46, 46), '#cfe6c4', 0.28, false)}
    ${[[9, 8, 3.2, '#8fbf6a'], [17, 14, 2.4, '#a8d080'], [81, 12, 2.6, '#a8d080'], [89, 6, 3.4, '#8fbf6a'], [3, 26, 2, '#b6dc8a'], [94, 30, 2, '#b6dc8a']].map(([x, y0, w, c]) =>
      `${washS(`M${x} 92V${y0}`, c, w, 0.97)}${ink(`M${x - w / 2} 92V${y0}`, 0.4, '#4a7a30', 0.5)}${[24, 40, 56, 72].map(n => ink(`M${x - w * 0.7} ${n}h${w * 1.4}`, 0.7, '#4a7a30', 0.85)).join('')}`).join('')}
    ${leaf(9, 24, -50, 9, LEAF)}${leaf(9, 42, 220, 8, JADE)}${leaf(17, 30, -30, 8, '#8ac07a')}${leaf(81, 28, 210, 8, '#8ac07a')}${leaf(89, 22, -20, 9, LEAF)}${leaf(89, 46, 200, 8, JADE)}
    ${leaf(3, 40, -40, 7, '#8ac07a')}${leaf(94, 52, 210, 7, '#8ac07a')}` },
};
