// Skins légendaires des 12 mascottes du zodiaque (source des images art/mascotte/<animal>-legende-<pose>.webp).
// Chaque skin = un visage (theme), une robe (robe), un décor derrière (aura), des étincelles devant (fx) et un ornement de tête (crown).
// Les poses sont celles de Bao (js/bao-encre.js, baoDe) ; dessin dans un carré de 96 × 96.
import { circ, ell, wash, ink, blot } from './art-encre.js';
import { E, both, DK, NOSE, MUZ, nos } from './bao-encre.js';

const ST = (x, y, r, c = '#fff', o = 1) => `<path d="M${x} ${y - r}q.5 ${r - 0.5} ${r} ${r}q-${r - 0.5} .5-${r} ${r}q-.5-${r - 0.5}-${r}-${r}q${r - 0.5}-.5 ${r}-${r}z" fill="${c}" opacity="${o}"/>`;
const glow = (c, cy = 50, r = 46, o = 0.5) => `<defs><radialGradient id="gl"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="48" cy="${cy}" r="${r}" fill="url(#gl)"/>`;
const stars = (pts, c) => pts.map(([x, y, r]) => ST(x, y, r, c)).join('');
const dots = (pts, c, o = 0.9) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`).join('');
const cloud = (x, y, s, c, o = 0.85) => `<g transform="translate(${x} ${y}) scale(${s})">${wash(circ(0, 0, 5) + circ(6, 1.5, 4) + circ(-6, 1.5, 4) + circ(2, -3, 4), c, o, false)}</g>`;
const flower = (x, y, r, c, c2 = '#f6d56a') => `${[0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a} ${x} ${y})">${wash(ell(x, y - r, r * 0.62, r * 0.8), c, 0.95, false)}</g>`).join('')}${dots([[x, y, r * 0.38]], c2, 1)}`;
const coin = (x, y, r) => `${dots([[x, y, r]], '#f2c13a', 1)}${ink(circ(x, y, r - 0.5), 0.5, '#b8841a', 0.9)}${ink(`M${x - r * 0.3} ${y - r * 0.3}h${r * 0.6}v${r * 0.6}h-${r * 0.6}z`, 0.5, '#b8841a', 0.9)}`;
const CLAIR = '#f4f6ff';

export const LEGENDES = {
  // Le rat de lune : fourrure d'argent, robe de nuit, croissant au front
  rat: {
    theme: { iris: '#6a4aa8', face: '#e9e6f5', paw: '#d4cfe6', line: '#5a5272', lid: DK,
      back: () => both(() => `${E(24.6, 20, 9.6, '#d4cfe6', '#f4b8d2')}${ink('M17 18q3-7 11-6', 0.8, '#f6d56a', 0.95)}`),
      mark: () => `${MUZ('#faf8ff', 6, 47, 9)}${ink('M36 46l-14-3M36 48.4l-14 3M60 46l14-3M60 48.4l14 3', 0.5, '#8a82b0', 0.8)}`, nose: () => NOSE('#f2a0c0'),
      crown: () => `${blot('M46 16.6a5.4 5.4 0 1 0 6.6 6.4a4.2 4.2 0 1 1-6.6-6.4z', '#f6d56a', 0.97)}${ST(55, 19, 1.8, '#f6d56a')}` },
    robe: { ROBE: '#43509a', ROBE2: '#2c3678', ROBE3: '#7482cf', COLLAR: '#d4dcf6', SASH: '#aab6ec', WOOD: '#bdb9dc' },
    aura: () => `${glow('#c9d2ff', 44, 50, 0.6)}${wash(circ(48, 36, 31), '#fff6d6', 0.5, false)}${wash(circ(35, 30, 4.4) + circ(58, 44, 3.4) + circ(61, 26, 2.6), '#efe2b4', 0.55, false)}${stars([[14, 20, 3], [82, 14, 2.4], [10, 50, 2], [88, 46, 3]], '#fff6d6')}`,
    fx: () => stars([[20, 36, 2], [78, 30, 2.2], [84, 64, 2]], '#f6d56a') },
  // Le bœuf étoilé : bœuf du Bouvier, bleu de nuit semé d'étoiles
  boeuf: {
    theme: { iris: '#4a8ad0', face: '#4c5ca0', paw: '#34427c', line: '#1e2658', lid: CLAIR, lidc: '#4c5ca0',
      back: () => both(() => `${blot('M33 21c-7-.5-12-5-12-12c3 4 7 6 12 6z', '#e8d79a', 0.97)}${E(21.6, 30, 5.2, '#3a4888', '#9aa8e8')}`),
      mark: () => `${MUZ('#8f9de2', 6.6, 47, 11)}${nos(44)}${dots([[30, 36, 0.7], [66, 34, 0.7], [34, 28, 0.5], [62, 26, 0.6], [58, 49, 0.5], [38, 50, 0.5]], '#fff', 0.9)}${ink('M47 49.8a2.6 2.6 0 1 0 2 0', 0.7, '#e8c868', 0.95)}`, nose: () => '',
      crown: () => `${ink('M42 22l6-5l7 4', 0.5, '#f6e19a', 0.9)}${ST(42, 22, 2.2, '#f6d56a')}${ST(48, 17, 2.8, '#f6d56a')}${ST(55, 21, 2.2, '#f6d56a')}` },
    robe: { ROBE: '#2c3874', ROBE2: '#1d2656', ROBE3: '#566ac0', COLLAR: '#e8c868', SASH: '#d9a441', WOOD: '#8d93c8' },
    aura: () => `${glow('#7a8cf0', 48, 50, 0.55)}${ink('M6 70q14-30 44-30t40-24', 5, '#c9d2ff', 0.28)}${ink('M10 80q18-26 40-26t38-18', 2.4, '#e4e8ff', 0.4)}${stars([[12, 18, 3.4], [80, 12, 2.6], [88, 40, 3], [8, 48, 2.2], [70, 70, 2.4], [24, 74, 2.6]], '#fff')}`,
    fx: () => stars([[18, 30, 2], [82, 26, 2], [84, 70, 2.4]], '#e8c868') },
  // Le tigre de givre : blanc aux rayures de nuit, le 王 du front en or
  tigre: {
    theme: { iris: '#3a9ad8', face: '#f5f8fc', paw: '#e2e9f2', line: '#2b3b66', lid: DK,
      back: () => both(() => E(29.4, 18.6, 7.6, '#e6edf6', '#b8d4f0')),
      mark: () => `${ink('M24.8 32l5.4 1.6M24.4 37.6l6 .6M71.2 32l-5.4 1.6M71.6 37.6l-6 .6M26 43l5 .6M70 43l-5 .6M36 17l2 4M60 17l-2 4', 1.6, '#2b3b66', 0.9)}${MUZ('#ffffff', 6.2, 47.4, 9.6)}`, nose: () => NOSE('#e48a9a'),
      crown: () => ink('M43.4 17.4h9.2M44.6 21h6.8M43.4 24.6h9.2M48 16.6v8.4', 1.4, '#f2b92a', 0.98) },
    robe: { ROBE: '#5aa6da', ROBE2: '#3f86bd', ROBE3: '#a8d8f4', COLLAR: '#ffffff', SASH: '#2b4a8c', WOOD: '#9ac4de' },
    aura: () => `${glow('#9ad8ff', 48, 50, 0.55)}${ink('M4 40q12-10 22-4M72 24q12-10 22-2M6 70q12-8 22-2M70 74q12-8 22 0', 1.8, '#c8eaff', 0.7)}${[[14, 24], [82, 18], [10, 56], [86, 52], [72, 78]].map(([x, y]) => `${ink(`M${x - 4} ${y}h8M${x} ${y - 4}v8M${x - 2.8} ${y - 2.8}l5.6 5.6M${x + 2.8} ${y - 2.8}l-5.6 5.6`, 0.8, '#ffffff', 0.95)}`).join('')}`,
    fx: () => dots([[22, 14, 1.1], [76, 20, 1], [90, 62, 1.2], [12, 70, 1]], '#ffffff', 0.95) },
  // Le lapin de jade : blanc-jade devant la lune, comme sur la lune des légendes
  lapin: {
    theme: { iris: '#2fae78', face: '#eaf5ec', paw: '#c4e6d0', line: '#3a6a58', lid: DK,
      back: () => both(() => `${blot('M31 25c-5-9-6-19-3-22c4-1 8 8 9 21z', '#eaf5ec', 0.97)}${wash('M32 22c-3-6-3-13-2-15c2 0 4 6 5 14z', '#8fd8b4', 0.9, false)}${ink('M28 3.4c-1 3 0 9 3 16', 0.6, '#9ac8b0', 0.7)}`),
      nose: () => NOSE('#ee94a2'), mark: () => ink('M36 47c-5 0-9 1-12 3M60 47c5 0 9 1 12 3', 0.5, DK, 0.5),
      crown: () => `${blot('M48 16c-4-1-7-4-7-8c5 0 7 3 7 8z', '#4fb88a', 0.97)}${blot('M48 16c4-1 7-4 7-8c-5 0-7 3-7 8z', '#4fb88a', 0.97)}${dots([[48, 16.6, 2.2]], '#f2c13a', 1)}` },
    robe: { ROBE: '#4faf88', ROBE2: '#368a6a', ROBE3: '#8ad8b4', COLLAR: '#f6f0d8', SASH: '#d9a441', WOOD: '#c8b27a' },
    aura: () => `${glow('#fff3c8', 42, 50, 0.6)}${wash(circ(48, 40, 33), '#fff8dc', 0.6, false)}${wash(circ(30, 26, 4) + circ(66, 52, 5) + circ(62, 24, 2.6), '#f0e4b8', 0.55, false)}${stars([[12, 16, 2.6], [84, 12, 3], [8, 52, 2], [90, 48, 2.4]], '#fff')}${dots([[18, 66, 1.4], [78, 72, 1.4], [86, 34, 1.2]], '#f2c13a')}`,
    fx: () => `${flower(16, 40, 2.4, '#f6c4d4')}${flower(82, 58, 2.2, '#f6c4d4')}` },
  // Le dragon impérial : écailles vermillon, bois d'or, perle de feu
  dragon: {
    theme: { iris: '#e8a020', face: '#e8684c', paw: '#e8b838', line: '#7a2418', lid: DK,
      back: () => `${ink('M33 18l-6-10l-5-4M28 8l-5 1M24 5l-4-2M63 18l6-10l5-4M68 8l5 1M72 5l4-2', 1.9, '#f2c13a', 0.98)}${both(() => E(23.6, 28, 6, '#c8402e', '#f6a08a'))}`,
      mark: () => `${MUZ('#f8c878', 6.4, 47, 10)}${[[38, 20], [48, 17], [58, 20], [33, 28], [63, 28]].map(([x, y]) => ink(`M${x - 2.4} ${y}q2.4 3 4.8 0`, 0.7, '#f2c13a', 0.9)).join('')}${ink('M37 47c-6 1-10 4-12 10M59 47c6 1 10 4 12 10M36 49c-6 2-9 6-10 12M60 49c6 2 9 6 10 12', 0.9, '#f2c13a', 0.95)}`,
      nose: () => `${NOSE('#8a2a18')}${nos(44.4)}`,
      crown: () => `${ink('M38 21q10-5 20 0', 1.6, '#f2c13a', 0.98)}${dots([[48, 17.6, 2.4]], '#f2c13a', 1)}${dots([[48, 17.6, 1.6]], '#d8222a', 1)}` },
    robe: { ROBE: '#eec030', ROBE2: '#c4921a', ROBE3: '#f8e080', COLLAR: '#c8281e', SASH: '#c8281e', WOOD: '#c8281e' },
    aura: () => `${glow('#ffd56a', 46, 50, 0.6)}${cloud(14, 30, 1.3, '#f6c850')}${cloud(82, 60, 1.5, '#f6c850')}${cloud(12, 72, 1, '#fbe08a')}${cloud(86, 22, 1, '#fbe08a')}${ink('M4 44q6-6 12 0M80 44q6-6 12 0', 1, '#d9a441', 0.8)}`,
    fx: () => `${dots([[82, 34, 5.2]], '#fff3b0', 1)}${ink('M82 28q3-5 0-9M78 30q-4-4-2-9M86 30q4-4 2-9', 1.2, '#f2602a', 0.95)}${ST(82, 34, 2.4, '#fff')}${stars([[16, 14, 2.4], [88, 80, 2]], '#fff3b0')}` },
  // Le serpent d'émeraude : écailles de perle et losanges d'émeraude
  serpent: {
    theme: { iris: '#1fa070', face: '#e6f4ea', paw: '#b8e0c8', line: '#2a6a4a', lid: DK, back: () => '',
      mark: () => `${[[48, 22], [38, 28], [58, 28], [30, 36], [66, 36]].map(([x, y]) => `${wash(`M${x} ${y - 3}l2.6 3l-2.6 3l-2.6-3z`, '#2fae78', 0.75, false)}`).join('')}${MUZ('#f6fcf8', 5.6, 47.6, 9)}`,
      nose: () => nos(43.6), front: () => ink('M48 47.4v5.6M48 53l-1.8 2.4M48 53l1.8 2.4', 0.8, '#d23a2a', 0.95),
      crown: () => `${blot('M48 14.6l3.6 5.6l-3.6 6.4l-3.6-6.4z', '#2fcf8a', 0.97)}${ink('M48 14.6l3.6 5.6l-3.6 6.4l-3.6-6.4z', 0.7, '#f2c13a', 0.95)}` },
    robe: { ROBE: '#eef6f0', ROBE2: '#bcd8c8', ROBE3: '#fbfffc', COLLAR: '#2fae78', SASH: '#1f8a60', WOOD: '#6fb892' },
    aura: () => `${glow('#5fe0a8', 50, 52, 0.7)}${[0, 40, 80, 120, 160, 200, 240, 280, 320].map(a => `<g transform="rotate(${a} 48 74)">${wash(ell(48, 56, 5, 14), '#ffffff', 0.9, false)}${ink(ell(48, 56, 5, 14), 0.5, '#2fae78', 0.75)}${ink('M48 44v22', 0.4, '#9ad8b8', 0.7)}</g>`).join('')}${ink('M4 30q10-8 20 0t20 0M54 14q10-8 20 0t18-2', 1.6, '#c4f0dc', 0.65)}`,
    fx: () => stars([[14, 20, 2.4], [84, 26, 2.6], [10, 60, 2], [88, 64, 2.2]], '#aef0d0') },
  // Le cheval céleste : robe blanche, crinière de feu doré, grandes ailes
  cheval: {
    theme: { iris: '#6a44b4', face: '#fcf8ef', paw: '#e8dcc8', line: '#7a5a3a', lid: DK,
      back: () => both(() => `${blot('M28 22l-3-13l9 8z', '#fcf8ef', 0.97)}${wash('M28.6 19l-1.8-7l5 4z', '#f2c4a8', 0.9, false)}`),
      mark: () => `${blot('M38 16c2-6 6-7 10-5c3-2 8-1 10 5c-6-2-14-2-20 0z', '#f2b838', 0.97)}${blot('M42 15c2-4 5-4 6-3c2-1 5 0 6 3c-4-1-8-1-12 0z', '#fbe08a', 0.95)}${MUZ('#f4e6d0', 6.4, 48.2, 8.6)}`, nose: () => nos(45),
      crown: () => `${ink('M36 21q12-6 24 0', 1.3, '#f2c13a', 0.98)}${ST(48, 19, 2.6, '#f2c13a')}` },
    robe: { ROBE: '#6c44b4', ROBE2: '#4e2e92', ROBE3: '#a688e0', COLLAR: '#f3d27a', SASH: '#f0c648', WOOD: '#d9b44a' },
    aura: () => `${glow('#ffe9a0', 46, 52, 0.6)}${both(() => `${wash('M33 54c-8-4-22-8-29-26c8 2 17 6 24 12z', '#e8c860', 0.8, false)}${wash('M33 50c-6-8-16-18-20-36c8 8 14 16 20 28z', '#e8c860', 0.8, false)}${wash('M35 48c-3-10-4-22 0-34c5 10 5 24 2 36z', '#e8c860', 0.8, false)}${blot('M33 54c-8-4-21-8-28-25c8 2 16 6 23 11z', '#fffaf0', 0.97)}${blot('M33 50c-6-8-15-17-19-34c7 8 13 15 19 27z', '#fff4dc', 0.97)}${blot('M35 48c-3-10-4-21 0-32c5 10 5 23 2 34z', '#fffaf0', 0.97)}${ink('M33 54c-8-4-21-8-28-25M33 50c-6-8-15-17-19-34M35 48c-3-10-4-21 0-32', 0.9, '#d9a441', 0.95)}`)}${cloud(14, 78, 1.2, '#ffffff', 0.9)}${cloud(84, 80, 1.2, '#ffffff', 0.9)}`,
    fx: () => stars([[10, 40, 2.4], [88, 38, 2.6], [48, 6, 2.2]], '#fff3b0') },
  // La chèvre des nuages : laine de nuage, cornes d'or, fleurs de pêcher
  chevre: {
    theme: { iris: '#c89a2a', face: '#fcf6ee', paw: '#e8dccc', line: '#9a6a5a', lid: DK,
      back: () => `${dots([[33, 19, 6.4], [41, 14, 6.6], [50, 13, 6.8], [58, 15, 6.4], [64, 21, 5.6], [29, 25, 5]], '#fffdf8', 1)}${both(() => `${blot('M34 18c-8-1-13-7-12-14c4 5 8 7 13 8z', '#e8c050', 0.97)}${ink('M31 14q-5-1-8-5', 0.6, '#a8801c', 0.8)}${E(21.6, 29, 5.6, '#efe2d0', '#f4b8b4')}`)}`,
      mark: () => '', nose: () => NOSE('#ee9ca8'), front: () => blot('M44.4 54q3.6 9.6 7.2 0z', '#fffdf8', 0.97),
      crown: () => `${flower(37, 15, 2.6, '#f6a8c0')}${flower(59, 15, 2.6, '#f6a8c0')}` },
    robe: { ROBE: '#f2a4bc', ROBE2: '#d8809c', ROBE3: '#fbd2de', COLLAR: '#fff7ee', SASH: '#d9a441', WOOD: '#c89a6a' },
    aura: () => `${glow('#ffd0e0', 48, 50, 0.55)}${cloud(12, 26, 1.5, '#ffffff', 0.95)}${cloud(84, 40, 1.7, '#ffffff', 0.95)}${cloud(14, 70, 1.3, '#ffffff', 0.9)}${cloud(80, 78, 1.1, '#fde8ee', 0.9)}`,
    fx: () => `${flower(10, 46, 2.2, '#f6a8c0')}${flower(88, 22, 2.4, '#f6a8c0')}${flower(78, 52, 2, '#f6a8c0')}${flower(20, 82, 2, '#f6a8c0')}` },
  // Le roi des singes : couronne aux plumes de faisan, armure d'or, bâton qui grandit
  singe: {
    theme: { iris: '#e8a020', face: '#f4d8b6', paw: '#e0a838', line: '#7a4a1a', lid: DK,
      back: () => both(() => E(21.6, 36, 7.6, '#e0a838', '#f2c9a4')),
      mark: () => `${blot('M24 33c0-13 10-19 24-19s24 6 24 19c-4-5-9-8-14-8c-3 4-6 6-10 6s-7-2-10-6c-5 0-10 3-14 8z', '#e0a838', 0.97)}${MUZ('#faead4', 6, 47, 8.6)}`, nose: () => nos(43.6),
      crown: () => `${blot('M39 18c-9-2-14-10-12-18c6 3 12 9 12 18z', '#c4301f', 0.98)}${blot('M57 18c9-2 14-10 12-18c-6 3-12 9-12 18z', '#c4301f', 0.98)}${ink('M38 16c-5-3-8-8-9-13M58 16c5-3 8-8 9-13', 0.7, '#f2c13a', 0.95)}${ink('M31 22q17-7 34 0', 2.8, '#f2c13a', 0.98)}${dots([[48, 18.4, 2.4]], '#d8222a', 1)}${dots([[48, 18, 0.8]], '#fff', 0.9)}` },
    robe: { ROBE: '#c8302a', ROBE2: '#9a1f1a', ROBE3: '#e8604e', COLLAR: '#f0c648', SASH: '#f0c648', WOOD: '#e0b43a' },
    aura: () => `${glow('#ffb04a', 50, 52, 0.6)}${cloud(48, 90, 2.6, '#ffe6a0', 0.95)}${cloud(14, 84, 1.6, '#ffd070', 0.9)}${cloud(84, 82, 1.6, '#ffd070', 0.9)}${ink('M8 40q-3-8 2-14M88 44q4-8-1-14M16 14q-2-6 3-9', 1.8, '#f2602a', 0.85)}`,
    fx: () => stars([[12, 30, 2.4], [86, 20, 2.6], [88, 60, 2.2]], '#ffe6a0') },
  // Le coq d'or : crête de flammes, queue de plumes de phénix
  coq: {
    theme: { iris: '#d8601a', face: '#fbe8a0', paw: '#f0cf66', line: '#a8721a', lid: DK,
      back: () => `<g transform="translate(48 16) scale(.95)">${blot('M-11 2c-4-5-3-11 1-15c0 3 2 5 4 5c-1-4 1-9 6-12c0 4 2 7 4 8c2-3 4-5 7-6c-1 4 0 7 2 9c2-1 4-3 5-5c1 5-1 11-6 16z', '#e0302a', 0.98)}${blot('M-8 1c-3-4-2-9 1-12c0 2 1 4 3 4c0-3 1-6 4-9c0 3 2 5 3 6c2-2 3-4 5-4c-1 3 0 6 1 7c2-1 3-2 4-3c0 4-2 8-5 11z', '#f48a30', 0.98)}${blot('M-4 0c-2-3-1-6 1-8c1 2 2 3 3 3c0-2 1-4 3-5c0 2 1 4 2 5c1-1 2-2 3-2c0 3-1 5-3 7z', '#f8d048', 0.98)}</g>`,
      mark: () => ink('M28 38q3 2 6 1M62 39q3 1 6-1M40 25q3 2 6 0M50 25q3 2 6 0', 0.7, '#e0a82a', 0.8), nose: () => `${blot('M44 42q4-2.4 8 0q-1 5.4-4 7.4q-3-2-4-7.4z', '#f2992a', 0.97)}${ink('M44.6 44.6h6.8', 0.4, '#a85a16')}`,
      front: () => blot('M45.6 52.6q2.4 7 4.8 0z', '#d8222a', 0.97), crown: () => '' },
    robe: { ROBE: '#1f8a9c', ROBE2: '#136a7a', ROBE3: '#5ec0cc', COLLAR: '#f6d46a', SASH: '#d9a441', WOOD: '#b8801c' },
    aura: () => `${glow('#ffd070', 48, 52, 0.6)}${[[-78, '#d9382b'], [-52, '#f48a30'], [-24, '#1f9a8c'], [24, '#2f6fb8'], [52, '#f48a30'], [78, '#d9382b']].map(([a, c]) => `<g transform="translate(48 72) rotate(${a})">${blot('M0 0c-8-10-10-28 0-52c10 24 8 42 0 52z', c, 0.92)}${wash('M0 -4c-4-8-5-20 0-36c5 16 4 28 0 36z', '#fff3b0', 0.55, false)}${dots([[0, -40, 3.2]], '#fff3b0', 1)}${dots([[0, -40, 1.6]], c, 1)}</g>`).join('')}`,
    fx: () => stars([[14, 56, 2.2], [84, 62, 2.4], [48, 5, 2]], '#fff3b0') },
  // Le chien céleste : le chien qui avale la lune, pelage de nuit, étoile d'argent
  chien: {
    theme: { iris: '#8aa0e8', face: '#4a4660', paw: '#34304a', line: '#14121e', lid: CLAIR, lidc: '#4a4660',
      back: () => both(() => `${blot('M28 19c-9 0-12 12-9 25c3 2 8 0 10-7z', '#2a2840', 0.97)}${ST(23.4, 32, 2.6, '#e8ecf8')}`),
      mark: () => `${MUZ('#d8def2', 6.4, 47.6, 9.8)}${ink('M48 15q-3 3-1.6 6q2-1.6 3.2 0q2-3 -1.6-6', 0.8, '#e8ecf8', 0.95)}${dots([[34, 30, 1.2], [62, 30, 1.2]], '#e8ecf8', 0.95)}`,
      nose: () => `${blot('M43.6 41.8c2-1.6 6.8-1.6 8.8 0c.8 1.6-2 4-4.4 4s-5.2-2.4-4.4-4z', '#0e0c16', 0.98)}<ellipse cx="46.8" cy="42.2" rx="1" ry=".5" fill="#fff" opacity=".7"/>`,
      crown: () => `${ST(48, 19.4, 3.6, '#e8ecf8')}${dots([[40, 20, 0.8], [56, 20, 0.8], [44, 24, 0.6], [52, 24, 0.6]], '#e8ecf8', 0.95)}` },
    robe: { ROBE: '#3a3650', ROBE2: '#262338', ROBE3: '#6a6490', COLLAR: '#d8def2', SASH: '#9aa4d8', WOOD: '#6a6490' },
    aura: () => `${glow('#ffb890', 40, 50, 0.45)}${wash(circ(48, 36, 30), '#f08a50', 0.55, false)}${wash(circ(66, 22, 14), '#1c1a30', 0.95, false)}${wash(circ(40, 28, 5) + circ(54, 46, 4), '#d86a38', 0.5, false)}${stars([[12, 18, 3], [84, 52, 2.6], [8, 54, 2.2], [88, 14, 2.4]], '#e8ecf8')}`,
    fx: () => stars([[16, 30, 2], [82, 34, 2.2], [86, 74, 2]], '#e8ecf8') },
  // Le cochon de fortune : lingot d'or sur la tête, pièces et enveloppes rouges
  cochon: {
    theme: { face: '#f9c6be', paw: '#f0a4a0', line: '#a85060', lid: DK,
      back: () => both(() => `${blot('M30 24c-4-5-4-11-1-13c4 0 8 3 9 8z', '#ee9a98', 0.97)}${dots([[27, 20, 1.2]], '#f2c13a', 1)}`),
      mark: () => '', nose: () => `${wash(ell(48, 43.6, 6.6, 4.6), '#f08f90', 0.97, false)}<ellipse cx="45.6" cy="43.8" rx=".9" ry="1.3" fill="#a8505a"/><ellipse cx="50.4" cy="43.8" rx=".9" ry="1.3" fill="#a8505a"/>`,
      crown: () => `${blot('M34 15c0-5 6-8 14-8s14 3 14 8c-2 0-4-1-5-2c-2 3-6 4-9 4s-7-1-9-4c-1 1-3 2-5 2z', '#f2c13a', 0.98)}${ink('M34 15c0-5 6-8 14-8s14 3 14 8', 0.7, '#b8841a', 0.9)}${wash('M40 9.4q8-2.6 14 0', '#fff3b0', 0.8, false)}` },
    robe: { ROBE: '#9a2442', ROBE2: '#6e1530', ROBE3: '#d0506e', COLLAR: '#f0c648', SASH: '#f0c648', WOOD: '#c8921c' },
    aura: () => `${glow('#ffd86a', 50, 52, 0.6)}${coin(12, 26, 4.4)}${coin(84, 20, 3.6)}${coin(8, 60, 3.4)}${coin(88, 56, 4.4)}${coin(20, 80, 3.2)}${coin(78, 82, 3.6)}${blot('M70 8h10l1 12h-12z', '#d8222a', 0.95)}${ink('M71 12l4 3l4-3', 0.6, '#f2c13a', 0.9)}`,
    fx: () => stars([[16, 44, 2.4], [84, 38, 2.6], [30, 90, 2]], '#fff3b0') },
};
