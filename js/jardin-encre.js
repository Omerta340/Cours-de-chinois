// Le jardin du lettré, peint à l'encre et à l'aquarelle (source des images de art/jardin/).
// Tout est dessiné dans le cadre du jardin (400 × 240). Chaque élément devient une image découpée à sa taille ;
// les éléments animés (poissons, papillons, ailes…) sont dessinés autour du point (200, 120) puis replacés par l'app.
import { DEFS, PAL, circ, ell, wash, ink, blot, blossom, bud, leaf } from './art-encre.js';

const { INK, VERM, VERM2, CRIMSON, PINK, PINK2, INDIGO, INDIGO2, OCHRE, OCHRE2, JADE, JADE2, PAPER, LEAF, BROWN } = PAL;
const STONE = '#aaa399', STONE2 = '#8d877c', STONE3 = '#6f695f', SNOW = '#ffffff', GOLD = '#d9a440', RED = '#b8301c';

const R = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
// Trait coloré à l'aquarelle (bords irréguliers)
const washS = (d, c, w, o = 0.8) => `<g filter="url(#aq)"><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/></g>`;
// Lavis avec un trou (porte de lune)
const washHole = (d, c, o = 0.85) => `<g filter="url(#aq)"><path d="${d}" fill="${c}" fill-rule="evenodd" opacity="${o}"/></g>`;
const at = (x, y, body, extra = '') => `<g transform="translate(${x} ${y})${extra}">${body}</g>`;
function rnd(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

/* ---------- Fonds : ciel et montagnes (selon l'heure), sol et bassin (selon la saison) ---------- */

const SKY = {
  aube: { top: '#efc0b6', bottom: '#fbeee0', far: '#c9a3ac', near: '#a48a96', mist: '#fbeee0' },
  jour: { top: '#b9d3e2', bottom: '#f6f1e6', far: INDIGO2, near: '#8fa99c', mist: '#f6f1e6' },
  soir: { top: '#e79a78', bottom: '#f8d9b0', far: '#c4808a', near: '#93606f', mist: '#f8dcc0' },
  nuit: { top: '#18213f', bottom: '#38466f', far: '#2e3a60', near: '#222b4c', mist: '#4a5884' },
};
const GRAIN = `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="7"/>
  <feColorMatrix values="0 0 0 0 .3 0 0 0 0 .22 0 0 0 0 .14 0 0 0 .5 -.2"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;

function sky(time) {
  const k = SKY[time];
  const astre = {
    aube: `${wash(circ(30, 80, 24), '#f7c9a0', 0.35, false)}${wash(circ(30, 80, 16), '#f2a77a', 0.85)}`,
    jour: `${wash(circ(30, 30, 30), '#fff3d0', 0.5, false)}${wash(circ(30, 30, 15), '#fbe3a2', 0.9)}`,
    soir: `${wash(circ(30, 74, 26), '#f3a070', 0.35, false)}${wash(circ(30, 74, 17), VERM, 0.78)}`,
    nuit: `${wash(circ(30, 30, 24), '#f6efd6', 0.18, false)}${wash(circ(30, 30, 12), '#f3ecd2', 0.95)}${wash(circ(26, 27, 2.4), '#dcd2b4', 0.8, false)}${wash(circ(34, 33, 1.7), '#dcd2b4', 0.8, false)}`,
  }[time];
  const streak = time === 'nuit' ? '#4a5884' : '#ffffff';
  const birds = time === 'nuit' ? '' : ink('M298 40q3-2.6 6 0q3-2.6 6 0M318 32q2.4-2 4.6 0q2.2-2 4.4 0M284 50q2-1.6 4 0q2-1.6 4 0', 0.9, INK, 0.75);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240">${DEFS}<defs>${GRAIN}
    <linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k.top}"/><stop offset=".62" stop-color="${k.bottom}"/></linearGradient></defs>
    <rect width="400" height="240" fill="url(#ciel)"/>
    ${wash('M-10 44q60-10 130-2t140-4t150 6v10q-80-8-150-4t-140 6t-130-4z', streak, time === 'nuit' ? 0.25 : 0.35, false)}
    ${wash('M90 72q70-8 150-2t180 2v8q-90-6-170-1t-160 1z', streak, time === 'nuit' ? 0.2 : 0.28, false)}
    ${astre}${birds}
    ${wash('M0 112L26 92L44 100L78 70L104 92L126 84L150 98L178 76L204 96L240 66L270 94L298 82L326 98L352 76L380 92L400 86V170H0Z', k.far, time === 'nuit' ? 0.95 : 0.6)}
    ${ink('M44 100L78 70L96 84M178 76L204 96M240 66L262 86M352 76L372 88', 0.9, time === 'nuit' ? '#11182e' : INK, 0.35)}
    ${wash('M-10 116q70-10 140-2t140-4t140 6v12q-80-6-140-2t-140 2t-140-2z', k.mist, time === 'nuit' ? 0.35 : 0.55, false)}
    ${wash('M0 132Q40 110 85 124T170 118T260 126T340 112T400 122V175H0Z', k.near, time === 'nuit' ? 0.98 : 0.72)}
    ${ink('M0 132Q40 110 85 124T170 118', 0.8, time === 'nuit' ? '#0e1428' : INK, 0.25)}
    <rect width="400" height="240" fill="#000" filter="url(#grain)" opacity="${time === 'nuit' ? 0.35 : 0.5}"/></svg>`;
}

const GROUND = {
  printemps: { c: '#a9c792', c2: '#8fb47a', pond: '#8dbcc6', pond2: '#c4e0e2' },
  ete: { c: '#93b97a', c2: '#78a464', pond: '#7fb3c0', pond2: '#bcdcdf' },
  automne: { c: '#d2b679', c2: '#bf9a5c', pond: '#8fb0b4', pond2: '#c9dbd6' },
  hiver: { c: '#f1f1ec', c2: '#d9e1e6', pond: '#cddfe7', pond2: '#eef5f7' },
};
function ground(season) {
  const g = GROUND[season];
  const r = rnd(season.length * 13);
  let patches = '';
  for (let i = 0; i < 14; i++) {
    const x = Math.round(r() * 400), y = Math.round(150 + r() * 86), w = 16 + Math.round(r() * 30);
    if (y > 170 && y < 226 && x > 96 && x < 314) continue; // pas sur le bassin
    patches += wash(ell(x, y, w, 3 + r() * 3), g.c2, season === 'hiver' ? 0.3 : 0.45, false);
  }
  const grass = season === 'hiver'
    ? wash('M60 236q20-6 40 0M250 238q16-5 32 0', '#c9d6de', 0.6, false)
    : ink('M150 236l-2-6M152 236l1-7M154 236l3-5M246 238l-2-6M248 238l1-6M250 238l3-5M92 236l-1-6M94 236l2-5M30 214l-1-5M32 214l2-5M370 226l-1-6M372 226l2-5', 1, LEAF, 0.7);
  const ice = season === 'hiver' ? ink('M140 192l30-8M200 206l40-9M250 188l22-5', 1.2, SNOW, 0.9) : ink('M150 190q20-3 40 0M220 205q18-3 34 0M250 184q12-2 22 0', 0.7, SNOW, 0.8);
  const stones = [[103, 196, 6], [118, 211, 7], [150, 222, 6], [258, 223, 7], [296, 214, 6], [306, 199, 5], [106, 184, 4]]
    .map(([x, y, rr]) => `${wash(ell(x, y, rr, rr * 0.55), season === 'hiver' ? '#b9b8b2' : STONE, 0.9)}${ink(`M${x - rr} ${y}q${rr} ${-rr * 0.9} ${2 * rr} 0`, 0.6, STONE3, 0.6)}${season === 'hiver' ? wash(ell(x, y - rr * 0.3, rr * 0.8, rr * 0.25), SNOW, 0.95, false) : ''}`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240">${DEFS}
    <path d="M0 141Q100 129 200 139T400 135V244H0Z" fill="${g.c}" opacity=".8"/>
    ${wash('M0 140Q100 128 200 138T400 134V244H0Z', g.c, 0.95)}
    ${patches}
    ${ink('M0 140Q100 128 200 138T400 134', 0.9, season === 'hiver' ? '#9fb0bb' : LEAF, 0.35)}
    <path d="${ell(205, 198, 102, 26)}" fill="${g.pond}" opacity=".75"/>
    ${wash(ell(205, 198, 104, 27), g.pond, 0.92)}
    ${wash(ell(212, 194, 78, 15), g.pond2, 0.6, false)}
    ${ink('M102 200q8 22 103 25q96-2 103-27', 0.8, season === 'hiver' ? '#8fa5b0' : '#4d6f78', 0.55)}
    ${ice}${stones}
    ${wash('M312 222q-4-14 6-22q-2-8 7-10q8 4 4 14q6 8-1 18z', season === 'hiver' ? '#bdbcb5' : STONE, 0.9)}
    ${ink('M312 222q-4-14 6-22q-2-8 7-10q8 4 4 14q6 8-1 18M318 203q3 4 1 8M323 196q2 3 0 6', 0.7, STONE3, 0.7)}
    ${grass}</svg>`;
}

/* ---------- Éléments ---------- */

function bambou() {
  let s = '';
  for (const [x, top] of [[6, 96], [18, 118], [30, 84], [42, 130]]) {
    s += wash(R(x, top, 5, 246 - top), '#86ad6c', 0.85);
    s += ink(`M${x + 1.3} ${top + 3}V244`, 0.6, '#c9dcb4', 0.6);
    for (let y = top + 16; y < 240; y += 18) s += ink(`M${x - 0.8} ${y}q3.3 -1.3 6.6 0`, 1.4, LEAF, 0.9);
  }
  [[11, 100, -20], [11, 120, 12], [23, 124, -30], [35, 88, 15], [35, 106, -12], [47, 136, -25], [47, 152, 8], [6, 112, 200], [30, 98, 192], [42, 142, 196], [18, 130, 186], [23, 150, -8], [6, 136, 170]]
    .forEach(([x, y, a], i) => { s += leaf(x, y, a, 20, i % 3 ? LEAF : '#3f6b45'); });
  return s;
}

const koi = (body, spots) => `${wash('M-7.6 0l-5.6-4q1.8 4 0 8z', body, 0.8)}${wash('M-8 0q6-5.6 14.4 0q-7 5.6-14.4 0z', body, 0.92)}
  ${ink('M-8 0q6-5.6 14.4 0q-7 5.6-14.4 0z', 0.5, INK, 0.5)}${spots}<circle cx="3.8" cy="-1" r=".65" fill="${INK}"/>${ink('M-2 -2.6l-1.6-2.4M-2 2.6l-1.6 2.4', 0.6, body, 0.9)}`;

function pont() {
  const posts = [];
  for (let t = 0.12; t < 0.95; t += 0.16) {
    const x = (1 - t) ** 2 * 118 + 2 * (1 - t) * t * 162 + t * t * 207;
    const yd = (1 - t) ** 2 * 200 + 2 * (1 - t) * t * 166 + t * t * 200;
    posts.push(`M${x.toFixed(1)} ${(yd - 1).toFixed(1)}V${(yd - 9.5).toFixed(1)}`);
  }
  return `${washS('M120 202Q162 230 205 202', VERM, 3, 0.16)}
    ${wash('M114 202Q162 160 211 202L205 203.5Q162 170 120 203.5Z', VERM, 0.9)}
    ${ink(posts.join(''), 1.3, '#7e2418')}
    ${ink('M118 191Q162 157 207 191', 1.5, '#8a2a1c')}
    ${ink('M114 202Q162 160 211 202', 0.6, INK, 0.55)}`;
}

function lotus(flower) {
  const pads = [[268, 207, 9], [283, 200, 7], [255, 212, 7]].map(([x, y, r]) =>
    `${wash(ell(x, y, r, r * 0.4), JADE, 0.88)}${ink(`M${x} ${y}l${r * 0.7} ${-r * 0.22}M${x} ${y}l${-r * 0.5} ${-r * 0.2}`, 0.5, LEAF, 0.8)}`).join('');
  const bloom = flower ? at(282, 196, `${wash('M0 0q-7-3-6-10q5 2 6 10z', PINK, 0.85)}${wash('M0 0q7-3 6-10q-5 2-6 10z', PINK, 0.85)}${wash('M0 0q-2.6-7 0-12q2.6 5 0 12z', PINK2, 0.95)}
    ${ink('M0 0q-7-3-6-10q5 2 6 10zM0 0q7-3 6-10q-5 2-6 10zM0 0q-2.6-7 0-12q2.6 5 0 12', 0.45, CRIMSON, 0.8)}${wash(circ(0, -3, 1.3), OCHRE, 0.95, false)}
    ${ink('M0 1v5', 0.8, LEAF)}`) : '';
  return pads + bloom;
}

const PLUM_PTS = [[178, 92], [174, 84], [186, 98], [192, 101], [230, 99], [235, 90], [224, 104], [218, 82], [215, 73], [210, 88], [202, 89], [196, 98], [212, 111], [221, 108], [174, 90], [233, 95], [207, 99], [190, 97]];
function prunier(season) {
  const branches = `${ink('M205 148C203 132 210 124 204 112C200 104 206 98 202 90', 4.4, BROWN)}${ink('M204 116C214 110 222 108 230 100', 2.6, BROWN)}
    ${ink('M203 105C194 100 186 100 178 94', 2.4, BROWN)}${ink('M202 96C208 90 214 88 218 82', 1.7, BROWN)}
    ${ink('M180 95c-4-4-6-8-6-12M229 101c4-3 6-7 6-11M216 84c-3-4-3-8-1-12', 1.2, BROWN)}
    ${ink('M206 146C204 132 211 124 205 112', 1, '#8a7a6a', 0.45)}`;
  const r = rnd(7);
  let dots = '';
  if (season === 'printemps') dots = PLUM_PTS.map(([x, y], i) => blossom(x, y, 3.4 + r() * 1.4, i % 3 === 1 ? PINK2 : PINK)).join('');
  else if (season === 'hiver') dots = PLUM_PTS.map(([x, y], i) => (i % 4 === 3 ? bud(x, y, CRIMSON) : blossom(x, y, 3 + r() * 1.2, CRIMSON))).join('');
  else {
    const cols = season === 'ete' ? [JADE, '#4f7a52', '#7aa06a'] : [OCHRE, VERM2, '#b8582e'];
    const crown = season === 'ete' ? JADE2 : OCHRE2;
    dots = [[180, 92, 9], [196, 99, 8], [212, 86, 10], [228, 100, 9], [216, 108, 7], [203, 92, 7]].map(([x, y, rr]) => wash(circ(x, y, rr), crown, 0.55, false)).join('')
      + PLUM_PTS.map(([x, y], i) => leaf(x - 4, y, Math.round(r() * 360), 9, cols[i % 3]) + leaf(x - 1, y + 1, Math.round(r() * 360), 7.5, cols[(i + 1) % 3])).join('');
  }
  const snow = season === 'hiver' ? washS('M200 110q4-2.4 8 0M181 95q4-2 7 0M222 105q4-2 8-1M203 94q3-2 6 0', SNOW, 2, 0.95) : '';
  return branches + dots + snow;
}

const lanternePierre = () => at(96, 228, `${wash(R(-8, -4, 16, 4), STONE2)}${wash(R(-3, -20, 6, 16), STONE)}${wash(R(-7, -23, 14, 3), STONE2)}
  ${wash(R(-5.5, -33, 11, 10), STONE)}${blot(R(-3, -31, 6, 6), '#4a443b', 0.8)}${wash('M-11-33Q0-43 11-33Z', STONE2)}${wash(circ(0, -41, 2), STONE2)}
  ${ink('M-8 0v-4h16v4M-3-4v-16M3-4v-16M-7-20v-3h14v3M-5.5-23v-10M5.5-23v-10M-11-33Q0-43 11-33Z', 0.6, STONE3, 0.85)}`);

const papillon = (c, c2) => `${wash('M0 0q-6.6-7.6-9.4-1q1.2 5.4 9.4 1z', c, 0.88)}${wash('M0 0q6.6-7.6 9.4-1q-1.2 5.4-9.4 1z', c, 0.88)}
  ${wash('M0 0q-4.4 5.6-6.6 3.8q0-3.2 6.6-3.8z', c2, 0.85)}${wash('M0 0q4.4 5.6 6.6 3.8q0-3.2-6.6-3.8z', c2, 0.85)}
  ${ink('M0 0q-6.6-7.6-9.4-1q1.2 5.4 9.4 1zM0 0q6.6-7.6 9.4-1q-1.2 5.4-9.4 1z', 0.45, INK, 0.6)}
  ${wash(circ(-5, -3, 1), PAPER, 0.9, false)}${wash(circ(5, -3, 1), PAPER, 0.9, false)}
  ${ink('M0-2.6v6', 1.2, INK)}${ink('M0-2.6q-1-2.6-2.6-3.2M0-2.6q1-2.6 2.6-3.2', 0.4, INK)}`;

function pavillon() {
  return `${wash(R(304, 140, 52, 7), STONE)}${ink('M304 140h52', 0.6, STONE3, 0.7)}
    ${[310, 322, 338, 350].map(x => wash(R(x - 1.6, 116, 3.2, 24), VERM, 0.92)).join('')}
    ${wash(R(308, 131, 44, 2.2), '#7a2a1c', 0.85, false)}${wash(R(308, 113, 44, 4), '#9c2a17', 0.9)}
    ${wash('M296 119Q305 117 312 110L330 96L348 110Q355 117 364 119Q347 114 330 114Q313 114 296 119Z', '#3d5a4c', 0.92)}
    ${ink('M296 119Q305 117 312 110L330 96L348 110Q355 117 364 119', 1, INK, 0.8)}${ink('M318 108l-2 5M330 100v13M342 108l2 5', 0.5, PAPER, 0.35)}
    ${wash(circ(330, 94, 2.1), GOLD, 0.95)}`;
}

function lampions() {
  const lantern = x => `${ink(`M${x} 120v4`, 0.8, BROWN)}${wash(R(x - 3, 123.5, 6, 2), GOLD, 0.95, false)}
    ${wash(ell(x, 132, 6.2, 7.6), VERM, 0.92)}${ink(`M${x - 3} 126.4q-1.4 5.6 0 11.2M${x + 3} 126.4q1.4 5.6 0 11.2M${x} 124.6v15`, 0.5, '#8a2216', 0.8)}
    ${wash(R(x - 3, 138.5, 6, 2), GOLD, 0.95, false)}${ink(`M${x} 140.5v6`, 1, GOLD)}`;
  return `${ink('M262 174V118M247 120H277', 2.4, BROWN)}${lantern(251)}${lantern(273)}`;
}

function pin(winter) {
  const pads = [[364, 120, 20, 6], [350, 146, 22, 6.5], [384, 140, 16, 6], [360, 170, 18, 5.5], [392, 104, 14, 5]];
  return `${ink('M392 248C386 212 394 190 380 160C372 140 378 128 372 118', 7, BROWN)}${ink('M394 246C388 212 396 190 382 160', 1.4, '#8a7a6a', 0.5)}
    ${ink('M381 150L356 146M378 166L362 170M380 124L366 121M375 118L392 106', 2.4, BROWN)}
    ${pads.map(([x, y, rx, ry]) => `${wash(ell(x, y, rx, ry), LEAF, 0.85)}${wash(ell(x - 2, y - 2, rx * 0.8, ry * 0.5), JADE, 0.8, false)}
      ${ink(`M${x - rx * 0.8} ${y + 1}l2-3l2 3l2-3l2 3l2-3l2 3l2-3l2 3l2-3l2 3`, 0.5, '#1f3326', 0.6)}
      ${winter ? wash(ell(x - 1, y - ry + 1.2, rx * 0.78, ry * 0.42), SNOW, 0.97) : ''}`).join('')}`;
}

const cerfVolant = () => `${wash('M0-12L9 0L0 14L-9 0Z', VERM, 0.92)}${ink('M0-12L9 0L0 14L-9 0Z', 0.6, '#7e2418', 0.8)}
  ${ink('M0-12V14M-9 0H9', 0.9, GOLD)}${wash(circ(-3, -3, 1.4), GOLD, 0.95, false)}${wash(circ(3, -3, 1.4), GOLD, 0.95, false)}
  ${washS('M0 14q-4 7 2 13q6 6 0 13', GOLD, 1.6, 0.9)}`;

const table = () => at(345, 232, `${wash(ell(-22, -7, 5.5, 2), STONE)}${wash(R(-26, -7, 8, 6), STONE2)}${wash(ell(22, -7, 5.5, 2), STONE)}${wash(R(18, -7, 8, 6), STONE2)}
  ${wash(R(-4, -17, 8, 15), STONE2)}${wash(ell(0, -2, 7, 2), STONE3, 0.7)}${wash(ell(0, -17, 17, 4.6), STONE, 0.95)}
  ${ink(`${ell(0, -17, 17, 4.6)}`, 0.5, STONE3, 0.8)}
  ${wash('M-10-18l9-2l3 3l-9 2z', PAPER, 0.98)}${ink('M-7-18.2q2-1 4 0', 0.9, INK)}
  ${ink('M5-17l9-5', 1.4, BROWN)}${ink('M5-17l-2 1.2', 1.8, INK)}`);

function canards() {
  const duck = (x, y, male) => at(x, y, `${wash(ell(0, 0, 6.4, 3.1), male ? '#c8642c' : '#8c7a66', 0.92)}
    ${male ? `${wash('M-1.5-2q2-5.6 5-2z', OCHRE, 0.95)}${ink('M-6 0q3 1 6 0', 0.7, PAPER, 0.85)}` : ink('M-5-.5q3 1 6 0', 0.7, '#b4a48e', 0.9)}
    ${wash(circ(5, -4, 2.7), male ? '#3f5a7a' : '#8c7a66', 0.95)}
    ${male ? `${ink('M3.6-5.6q2.2-.8 4.4.4', 0.9, PAPER)}${ink('M3-2.6q1.6 1 3.2 0', 0.9, OCHRE)}` : ink('M5.2-5l2 .4', 0.6, '#eee')}
    ${blot('M7.4-3.8l2.6.6l-2.6.7z', male ? VERM : '#555')}${ink('M-6.4 0q6 4 12.8 0', 0.45, INK, 0.5)}
    ${ink('M-7 3.6h13', 0.7, SNOW, 0.7)}`);
  return duck(208, 214, true) + duck(225, 216, false);
}

function pagode() {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const w = 26 - i * 4, yb = 136 - i * 15, l = 70 - w / 2, r = 70 + w / 2, y = yb - 10;
    s += `${wash(R(l, y, w, 10), OCHRE2, 0.95)}${ink(`M${l} ${y}v10M${r} ${y}v10`, 0.5, BROWN, 0.6)}${wash(R(68, y + 3, 4, 6), VERM, 0.9, false)}`;
    const L = l - 6, Rr = r + 6;
    s += blot(`M${L} ${y + 1.4}Q${L + 3} ${y - 1} ${L + 7} ${y - 5}L${Rr - 7} ${y - 5}Q${Rr - 3} ${y - 1} ${Rr} ${y + 1.4}Q70 ${y - 1.4} ${L} ${y + 1.4}Z`, '#3b3640', 0.85);
  }
  return s + ink('M70 61V47', 1.5, '#3b3640') + wash(circ(70, 56, 1.6), GOLD, 0.95, false) + wash(circ(70, 51, 1.2), GOLD, 0.95, false);
}

const grue = () => `${wash(ell(0, 0, 9.4, 3.2), PAPER, 0.98)}${ink(ell(0, 0, 9.4, 3.2), 0.5, INK, 0.55)}
  ${ink('M-8-1q-6-2-12 0', 1.8, INK, 0.92)}${wash(circ(-20, -1, 2.3), PAPER, 0.98)}${ink(circ(-20, -1, 2.3), 0.4, INK, 0.6)}${wash(circ(-20.5, -2.6, 1.05), VERM, 0.95, false)}
  ${ink('M-22-1l-7 1', 0.9, '#b59a5a')}${ink('M8 1l13 3M8 1l13 1', 0.7, INK)}${blot('M7-1.4l5 1.4l-5 1.4z', INK, 0.85)}`;
const grueAile = () => `${wash('M-3-2Q3-17 17-15Q8-9 4-1Z', PAPER, 0.98)}${ink('M-3-2Q3-17 17-15Q8-9 4-1', 0.5, INK, 0.6)}${blot('M10-15.5Q14-16 17-15L13-12Z', INK, 0.9)}`;

const panda = () => at(60, 228, `${wash(ell(0, -3, 11, 10), PAPER, 0.98)}${ink('M-10-1q-1 9 6 11M10-1q1 9-6 11', 0.6, INK, 0.5)}
  ${blot(ell(-7, 5, 5, 3.5), INK, 0.88)}${blot(ell(7, 5, 5, 3.5), INK, 0.88)}
  ${ink('M-9-9q-4 6 0 10', 4.4, INK, 0.88)}
  ${wash(circ(0, -16, 8), PAPER, 0.98)}${ink(circ(0, -16, 8), 0.5, INK, 0.45)}
  ${blot(circ(-6, -22, 3), INK, 0.9)}${blot(circ(6, -22, 3), INK, 0.9)}
  ${blot(ell(-3, -16.5, 2, 2.6), INK, 0.88)}${blot(ell(3, -16.5, 2, 2.6), INK, 0.88)}
  <circle cx="-2.8" cy="-17" r=".7" fill="${PAPER}"/><circle cx="3.2" cy="-17" r=".7" fill="${PAPER}"/>
  ${blot(circ(0, -12.5, 1.2), INK)}${wash(circ(-5, -13, 1.6), PINK, 0.35, false)}${wash(circ(5, -13, 1.6), PINK, 0.35, false)}
  ${ink('M7-10l11-15', 2.2, '#6f9a52')}${leaf(15, -23, -20, 8, LEAF)}${leaf(16, -21, 30, 7, JADE)}
  ${ink('M8-6q3-3 6-4', 4.4, INK, 0.88)}`);

const kongming = () => `${wash('M-3.8-5.4h7.6l1.8 9.6h-11.2z', '#f2b866', 0.92)}${ink('M-3.8-5.4h7.6l1.8 9.6h-11.2z', 0.45, '#9a5a24', 0.7)}
  ${ink('M-1.8-5.4l-.6 9.6M1.8-5.4l.6 9.6', 0.35, '#b46a2a', 0.8)}${wash(ell(0, 4.2, 5.6, 1.1), '#c9642a', 0.85, false)}`;

function pivoines(season) {
  const lc = season === 'automne' ? '#a39a46' : JADE;
  const leaves = [[168, 235, -20], [180, 237, 10], [193, 235, 25], [174, 230, -40], [188, 230, 30], [200, 236, -10], [162, 237, 5]]
    .map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})">${wash(ell(x, y, 5.4, 2.4), lc, 0.88)}${ink(`M${x - 4.6} ${y}h9`, 0.4, LEAF, 0.7)}</g>`).join('');
  const bloom = (x, y, c, c2) => at(x, y, `${wash(circ(0, 0, 5.2), c, 0.88)}${wash('M-3.6-1q3.6-4 7.2 0q-3.6-1.4-7.2 0z', c2, 0.9, false)}
    ${ink('M-3.6-1.6q3.6-3.2 7.2 0M-3.2-.2q3.2-2.6 6.4 0M-4.6 1.4q4.6 3 9.2 0', 0.5, CRIMSON, 0.75)}${wash(circ(0, 1, 1.3), OCHRE, 0.95, false)}`);
  const flowers = season === 'fleurs' ? bloom(172, 228, CRIMSON, PINK2) + bloom(186, 225, PINK, PINK2) + bloom(199, 229, '#b42f52', PINK) : '';
  const snow = season === 'hiver' ? washS('M164 232q8-4 16-1q9-3 18 1q4-1 6 1', SNOW, 2.2, 0.95) : '';
  return leaves + flowers + snow;
}

function chrysanthemes() {
  const pot = (x, y) => at(x, y, `${ink('M-4-1q-3-4 0-7M4-1q3-4 0-8M0-1v-11', 0.9, LEAF)}
    ${leaf(-6, -4, 10, 5, JADE)}${leaf(2, -5, -15, 5, JADE)}
    ${[[-3, -9, OCHRE], [3, -10, '#e8b84a'], [0, -14, '#d9862a']].map(([bx, by, c]) =>
      `${wash(circ(bx, by, 3.1), c, 0.92)}${ink([0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k * Math.PI / 4; return `M${bx} ${by}l${(Math.cos(a) * 3).toFixed(2)} ${(Math.sin(a) * 3).toFixed(2)}`; }).join(''), 0.35, '#9a5a1a', 0.7)}${wash(circ(bx, by, 0.9), '#8a4a1a', 0.9, false)}`).join('')}
    ${wash('M-5.6 0h11.2l-1.6 6.6h-8z', INDIGO, 0.9)}${ink('M-4 2.6h8M-3.4 4.4h6.8', 0.5, PAPER, 0.75)}`);
  return pot(294, 157) + pot(322, 159);
}

const barque = () => `${wash('M-16-3h32q-4 7-14 7h-6q-9 0-12-7z', '#7a5232', 0.92)}${ink('M-16-3h32q-4 7-14 7h-6q-9 0-12-7z', 0.55, INK, 0.7)}
  ${wash('M-10-3q0-8 8-8q8 0 8 8z', '#d4b27a', 0.92)}${ink('M-10-3q0-8 8-8q8 0 8 8M-8-6h12M-6-9h8', 0.45, '#8a6a3a', 0.8)}
  ${ink('M10-3v-5', 2.4, '#3a3a46')}${wash('M6.4-8.4l3.6-4.6l3.6 4.6z', '#e0c47a', 0.95)}${ink('M6.4-8.4l3.6-4.6l3.6 4.6z', 0.4, '#8a6a3a', 0.8)}
  ${ink('M11-6.5l10-10', 0.8, BROWN)}${ink('M21-16.5q1.5 8 0 17', 0.3, '#666', 0.7)}
  ${ink('M-18 6h36', 0.7, SNOW, 0.6)}`;

const portelune = () => `${washHole('M102 122H172V161H102ZM152 141a15 15 0 1 0 -30 0a15 15 0 1 0 30 0Z', '#f1ead9', 0.96)}
  ${ink(circ(137, 141, 15), 1.2, STONE3, 0.7)}${ink('M102 122V161M172 122V161', 0.6, STONE3, 0.5)}
  ${wash('M97 124L102 116H172L177 124Z', '#3d5a4c', 0.92)}${ink('M97 124L102 116H172L177 124M100 118H174', 0.7, INK, 0.7)}
  ${wash(R(128, 117, 18, 5), '#7a2a1c', 0.85, false)}`;

const pierre = () => at(186, 171, `${wash('M-8 0q-3-8 1-13q-4-6 1-12q2-6 7-4q6-2 6 5q4 5 0 10q4 6 1 14z', STONE, 0.92)}
  ${ink('M-8 0q-3-8 1-13q-4-6 1-12q2-6 7-4q6-2 6 5q4 5 0 10q4 6 1 14', 0.8, STONE3, 0.85)}
  ${ink('M-7-13q3 1 5-1M2-22q3 0 4 3M3-3q2-2 4-1', 0.6, STONE3, 0.7)}
  ${blot(ell(1, -18, 2, 2.6), '#5d574e', 0.8)}${blot(ell(-2.5, -7.5, 1.6, 2.1), '#5d574e', 0.8)}${blot(ell(4.5, -9.5, 1.2, 1.6), '#5d574e', 0.8)}`);

function pies() {
  const bird = (x, y, flip) => at(x, y, `${ink('M-4 0l-8.6 3', 1.9, '#24384f')}
    ${blot('M-4.5 0q2-5 7.5-4q3 1 3 4q-3 3-10.5 0z', '#1d2230', 0.95)}${wash(ell(1, -1, 3, 1.5), PAPER, 0.98, false)}
    ${ink('M-2-2.6q2-1 4 0', 1, INDIGO)}${blot(circ(5.5, -5, 2.1), '#1d2230', 0.95)}<circle cx="6.3" cy="-5.5" r=".5" fill="${PAPER}"/>
    ${blot('M7.4-5.2l2.6.6l-2.6.6z', INK)}${ink('M0 .5v2.5M2 .5v2.5', 0.6, INK)}`, flip ? ' scale(-1 1)' : '');
  return bird(190, 97, false) + bird(221, 105, true);
}

function lions() {
  const lion = (x, flip) => at(x, 167, `${wash(R(-6, -3, 12, 3), STONE2)}${wash('M-5-3v-7q0-4 4-5q5 0 5 4v8z', STONE, 0.95)}
    ${ink('M-5-3v-7q0-4 4-5q5 0 5 4v8M-2-3v-4M1.5-3v-4', 0.6, STONE3, 0.8)}${wash(circ(1.5, -15, 5), '#b8b2a7', 0.95)}
    ${ink('M-3-17q-1-4 3-5M-3.5-13q-2-1-1-4M-1-19q1-2 3-2', 0.7, STONE3, 0.85)}${blot(circ(3.4, -16, 0.9), '#4a443b')}${ink('M4.5-13h2', 0.7, '#4a443b')}
    ${wash(circ(5.5, -6, 2.2), '#b8b2a7', 0.95)}${ink(circ(5.5, -6, 2.2), 0.4, STONE3, 0.7)}`, flip ? ' scale(-1 1)' : '');
  return lion(109, false) + lion(165, true);
}

function paon() {
  let fan = '';
  for (let a = -168; a <= -12; a += 13) {
    const r = Math.PI / 180 * a;
    const x = +(Math.cos(r) * 15.5).toFixed(1), y = +(Math.sin(r) * 15.5 - 4).toFixed(1);
    fan += `${ink(`M0 -4L${x} ${y}`, 0.6, '#2f6d5d', 0.8)}${wash(circ(x, y, 2.2), INDIGO, 0.88, false)}${wash(circ(x, y, 1), OCHRE, 0.95, false)}`;
  }
  return at(232, 236, `${wash('M-17.6-4A17.6 17.6 0 0 1 17.6-4Z', '#4f9a82', 0.85)}${fan}
    ${wash('M-3.5 0q-1-6 2-9q3.5-1 3.5 3q0 4-2 6z', '#2a5f9a', 0.95)}${ink('M.5-8q0-5 2-8', 2.4, '#2a5f9a')}
    ${wash(circ(2.6, -16.5, 2.1), '#2a5f9a', 0.95)}<circle cx="3.2" cy="-17" r=".5" fill="${PAPER}"/>
    ${blot('M4.4-16.4l2.2.5l-2.2.5z', '#8a7a5a')}${ink('M2-18.5l-1-3M3-18.6l.4-3.2M4-18.4l1.4-2.8', 0.45, '#2a5f9a')}
    ${ink('M-1 0v3M1 0v3', 0.7, '#8a7a5a')}`);
}

function dragon() {
  const body = 'M214 38C232 18 250 56 270 34S310 14 332 40';
  return `${wash(ell(232, 52, 13, 3.8), SNOW, 0.8, false)}${wash(ell(300, 22, 11, 3.2), SNOW, 0.8, false)}${wash(ell(322, 50, 10, 3.2), SNOW, 0.8, false)}
    ${washS(body, '#d6a23a', 7.4, 0.95)}${ink(body, 7, '#9a6a14', 0.35)}${washS(body, '#f0cf7a', 2.4, 0.6)}
    ${ink('M236 31l-3 8M262 41l2 7M292 26l-2 7M318 30l3 7', 1.5, VERM)}
    ${wash('M332 40l8-6l-2 8l6 2l-9 2z', VERM, 0.92)}
    ${wash('M214 38q-7-9-16-5q-5 4 0 9q7 5 16-1z', '#d6a23a', 0.95)}${ink('M214 38q-7-9-16-5q-5 4 0 9q7 5 16-1', 0.6, '#7a5210', 0.8)}
    ${blot(circ(203, 35.5, 1.3), INK)}${ink('M200 40q-9 4-14 1M201 37q-8-4-13-1', 0.8, '#9a6a14')}
    ${ink('M208 31l-2-7M211 32l1-7', 1.2, VERM)}${ink('M222 28q4-8 10-6', 1.4, VERM)}`;
}

const phenix = () => `${washS('M134 34C122 40 113 36 104 44', GOLD, 2.4, 0.92)}${washS('M134 35C124 46 115 46 109 54', VERM, 2.2, 0.92)}${washS('M134 33C125 32 117 26 109 29', '#2f8a7a', 1.8, 0.9)}
  ${wash(circ(104, 44, 2.5), GOLD, 0.95)}${wash(circ(104, 44, 1), '#2f8a7a', 0.95, false)}
  ${wash(circ(109, 54, 2.2), VERM, 0.95)}${wash(circ(109, 54, 0.9), GOLD, 0.95, false)}
  ${wash(circ(109, 29, 1.9), '#2f8a7a', 0.95)}${wash(circ(109, 29, 0.8), GOLD, 0.95, false)}
  ${wash('M132 34q6-6 14-5q4 1 6-3q1 4-2 7q-6 6-18 1z', VERM, 0.92)}${ink('M132 34q6-6 14-5q4 1 6-3q1 4-2 7q-6 6-18 1', 0.5, '#7e2418', 0.8)}
  ${wash(circ(153, 25.5, 2.6), VERM, 0.95)}${blot(circ(153.9, 25, 0.6), INK)}
  ${blot('M155.4 25.3l3 .8l-3 .8z', GOLD)}${ink('M152 23.5q-1-4 2-6M153.5 23.3q1-3 4-4', 0.9, GOLD)}`;
const phenixAile = () => `${wash('M138 30q2-12 14-16q-3 8-6 12q6-4 10-4q-6 6-14 8z', GOLD, 0.95)}${ink('M138 30q2-12 14-16q-3 8-6 12q6-4 10-4q-6 6-14 8z', 0.5, '#9a6a14', 0.8)}`;

function palissade() {
  let s = '';
  for (let x = 110; x <= 158; x += 6) s += wash(`M${x} 241V${x % 12 ? 229 : 228}l1.6-2.2l1.6 2.2V241z`, '#d4bb84', 0.95);
  for (let x = 110; x <= 158; x += 6) s += ink(`M${x} 241V${x % 12 ? 229 : 228}l1.6-2.2l1.6 2.2V241`, 0.45, '#8c7440', 0.8);
  return `${s}${ink('M107 231h56M107 237h56', 1.8, BROWN)}`;
}

const grenouille = () => at(118, 206, `${ink('M-5 2l-2.5 1.6M5 2l2.5 1.6', 1.2, '#3f7a2c')}${wash(ell(0, 0, 5.6, 3.7), '#6aa04a', 0.95)}
  ${wash(circ(-2.6, -3, 1.9), '#6aa04a', 0.95)}${wash(circ(2.6, -3, 1.9), '#6aa04a', 0.95)}${ink('M-5.6 0q0 3.7 5.6 3.7q5.6 0 5.6-3.7', 0.5, LEAF, 0.7)}
  ${blot(circ(-2.6, -3.2, 0.8), INK)}${blot(circ(2.6, -3.2, 0.8), INK)}${ink('M-2 1q2 1.4 4 0', 0.5, LEAF)}`);

const libellule = c => `${ink('M0 0h-9.4', 1.4, c)}${wash(circ(1, 0, 1.4), c, 0.95)}`;
const libelluleAiles = () => `${wash(ell(-2, -2.3, 3.4, 1.2), '#e3f1f8', 0.95)}${wash(ell(-2, 2.3, 3.4, 1.2), '#e3f1f8', 0.95)}
  ${ink(`${ell(-2, -2.3, 3.4, 1.2)}${ell(-2, 2.3, 3.4, 1.2)}`, 0.3, INDIGO, 0.7)}`;

const lapin = () => at(280, 234, `${wash(ell(-2, 4, 7, 1.2), INK, 0.12, false)}${wash(ell(0, 0, 7.2, 4.8), PAPER, 0.98)}${wash(circ(-6.6, -0.6, 1.8), SNOW, 0.98, false)}
  ${wash(circ(6, -3.4, 3.5), PAPER, 0.98)}
  <g transform="rotate(-12 5 -9)">${wash(ell(5, -9, 1.3, 3.7), PAPER, 0.98)}${wash(ell(5, -9, 0.5, 2.4), PINK, 0.8, false)}</g>
  <g transform="rotate(10 7.6 -9.2)">${wash(ell(7.6, -9.2, 1.3, 3.7), PAPER, 0.98)}</g>
  ${ink('M-7 1q0-6 8-5.4q3-.4 4.6-1.4M-6.4 3.6q6 2.4 12-.6q3.4-1.6 3-4.4q-.4-3.6-3.4-3.6', 0.5, INK, 0.55)}
  ${blot(circ(7.4, -3.8, 0.7), INK)}${wash(circ(9.2, -2.6, 0.6), PINK, 0.95, false)}`);

function saule(season) {
  const c = season === 'automne' ? '#c9ae4a' : season === 'hiver' ? '#a9b59a' : '#93bf6a';
  let s = `${ink('M227 147c-1-8 1-16-1-26', 2.8, BROWN)}${ink('M226 124c-4-3-8-3-11-1M227 122c4-3 8-4 12-2', 1.2, BROWN)}
    ${wash(ell(227, 118, 16, 5), c, 0.75)}`;
  for (let i = 0; i < 10; i++) {
    const x = 212 + i * 3.1;
    s += washS(`M${x.toFixed(1)} ${118 + (i % 2)}q${i < 5 ? -1.5 : 1.5} 12 ${i < 5 ? -1 : 1} ${20 + (i % 3) * 3}`, c, 1.4, 0.9);
  }
  return s;
}

const the = () => at(316, 178, `${wash(ell(0, 4, 13, 3.2), VERM, 0.85)}${ink(ell(0, 4, 13, 3.2), 0.4, '#7e2418', 0.7)}
  ${ink('M5 0q4-1 5-4', 1.4, INDIGO)}${ink('M-7-1q-3 0-3 2.5q0 2 3 2', 1.1, INDIGO)}
  ${wash('M-7 3q0-7 6-7q6 0 6 7z', '#5b88a8', 0.95)}${ink('M-5 1q2-3 4-3q2 0 4 3', 0.5, PAPER, 0.8)}${wash(R(-2.5, -6, 3, 2), INDIGO, 0.95, false)}
  ${wash('M8 2.6h3.4l-.5 2.4h-2.4z', PAPER, 0.98)}${wash('M-12 2.6h3.4l-.5 2.4h-2.4z', PAPER, 0.98)}${ink('M8 2.6h3.4l-.5 2.4h-2.4zM-12 2.6h3.4l-.5 2.4h-2.4z', 0.35, INDIGO, 0.8)}
  ${ink('M-10.3 1q.6-1.8 0-3.4M9.7 1q.6-1.8 0-3.4', 0.5, STONE2, 0.6)}`);

const cerf = () => at(270, 102, `${ink('M-5-4v6M-3-4v6M3-4v6M5-4v6', 1.2, '#7a4a22')}${wash(ell(0, -6, 7.2, 3.5), '#b8803e', 0.92)}
  ${ink('M5-7l3-6', 2.4, '#b8803e')}${wash(ell(9.5, -13.5, 2.7, 1.8), '#b8803e', 0.95)}
  ${ink('M8-15l-1-4m0 0l-1.6-1.2m1.6 1.2l1.4-1.4M10-15l1-4m0 0l-1-1.4m1 1.4l1.8-1', 0.8, BROWN)}
  ${wash(circ(-2, -7, 0.75), PAPER, 0.95, false)}${wash(circ(1.5, -5.5, 0.75), PAPER, 0.95, false)}${wash(circ(-4, -5, 0.65), PAPER, 0.95, false)}
  ${ink('M-7.2-6q1-3.4 7.2-3.4q6 0 7.2 3.4', 0.45, BROWN, 0.7)}${blot(circ(10.4, -13.8, 0.5), INK)}`);

const tortue = () => at(297, 209, `${ink('M-4 3l-1 1.4M4 3l1 1.4M-6.5 .5l-1.5.4', 1.3, '#7c9a52')}
  ${wash(ell(0, 0, 6.2, 3.7), '#5f7d3a', 0.95)}${ink('M-4-1h8M-2-3l-1.5 4M2-3l1.5 4', 0.5, '#2f4520', 0.8)}${ink(ell(0, 0, 6.2, 3.7), 0.4, '#2f4520', 0.6)}
  ${wash(circ(7, 0.4, 1.9), '#7c9a52', 0.95)}${blot(circ(7.6, 0, 0.45), INK)}`);

function arcenciel() {
  const cols = [VERM2, OCHRE, '#e6cd6a', '#8fb98a', INDIGO2, '#a990bf'];
  return cols.map((c, i) => washS(`M${50 + i * 4} 140A${160 - i * 4} ${118 - i * 4} 0 0 1 ${370 - i * 4} 140`, c, 4.2, 0.7)).join('');
}

const nuage = () => `${wash(`${ell(0, 0, 19, 5.8)}${ell(-11, 2, 11.5, 4.6)}${ell(12, 2.5, 13.5, 4.6)}`, '#ffffff', 0.88, false)}${ink('M-20 3.4q20 4 38 0', 0.5, INDIGO2, 0.4)}`;

/* ---------- Liste des images à préparer ---------- */

// [nom, dessin, origine] : sans origine, l'élément reste à sa place dans le jardin ; avec, il est dessiné autour de (0, 0)
export const SPRITES = [
  ['bambou', bambou()], ['pont', pont()], ['lotus', lotus(false)], ['lotus-fleur', lotus(true)],
  ['prunier-printemps', prunier('printemps')], ['prunier-ete', prunier('ete')], ['prunier-automne', prunier('automne')], ['prunier-hiver', prunier('hiver')],
  ['lanterne', lanternePierre()], ['pavillon', pavillon()], ['lampions', lampions()], ['pin', pin(false)], ['pin-hiver', pin(true)],
  ['table', table()], ['canards', canards()], ['pagode', pagode()], ['panda', panda()],
  ['pivoines-fleurs', pivoines('fleurs')], ['pivoines-automne', pivoines('automne')], ['pivoines-hiver', pivoines('hiver')],
  ['chrysanthemes', chrysanthemes()], ['portelune', portelune()], ['pierre', pierre()], ['pies', pies()], ['lions', lions()], ['paon', paon()],
  ['dragon', dragon()], ['phenix', phenix()], ['phenix-aile', phenixAile()], ['palissade', palissade()], ['grenouille', grenouille()],
  ['lapin', lapin()], ['saule', saule('printemps')], ['saule-automne', saule('automne')], ['saule-hiver', saule('hiver')],
  ['the', the()], ['cerf', cerf()], ['tortue', tortue()], ['arcenciel', arcenciel()],
  // Éléments animés, dessinés autour de l'origine
  ['koi1', koi('#e8803a', wash(circ(0.5, -0.8, 1.9), PAPER, 0.9, false)), true],
  ['koi2', koi(PAPER, `${wash(circ(-1.4, -0.6, 1.9), VERM, 0.88, false)}${wash(circ(2.6, 0.9, 1.2), VERM, 0.85, false)}`), true],
  ['papillon1', papillon(OCHRE, VERM2), true], ['papillon2', papillon('#7f9fd0', INDIGO2), true],
  ['cerfvolant', cerfVolant(), true], ['barque', barque(), true], ['grue', grue(), true], ['grue-aile', grueAile(), true],
  ['kongming', kongming(), true], ['libellule1', libellule(INDIGO), true], ['libellule2', libellule(VERM), true], ['libellule-ailes', libelluleAiles(), true],
  ['nuage', nuage(), true],
];
// Le phénix a son aile à part (battement), dessinée à sa place dans le jardin
export const BACKGROUNDS = {
  'ciel-aube': sky('aube'), 'ciel-jour': sky('jour'), 'ciel-soir': sky('soir'), 'ciel-nuit': sky('nuit'),
  'sol-printemps': ground('printemps'), 'sol-ete': ground('ete'), 'sol-automne': ground('automne'), 'sol-hiver': ground('hiver'),
};
export { DEFS };
