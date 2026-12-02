// Cadres autour de l'image de profil, à l'encre et à l'aquarelle (préparés en images : art/cadres/<id>.webp).
// Carré de 120 × 120 : l'image de profil occupe le disque central (rayon 41,7) ; le cadre l'entoure et déborde.
import { DEFS, PAL, circ, ell, wash, ink, blot, blossom, bud, petal, leaf } from './art-encre.js';

const { INK, VERM, VERM2, CRIMSON, PINK, PINK2, INDIGO, INDIGO2, OCHRE, OCHRE2, JADE, JADE2, LEAF, BROWN } = PAL;
const C = 60;
const GOLD = '#d9a536', GOLD2 = '#f3d98b', GOLD3 = '#8f6414';
const f2 = n => +n.toFixed(2);
// Point à la distance r du centre, angle en degrés (0 = en haut, sens des aiguilles d'une montre)
const P = (r, deg) => { const a = ((deg - 90) * Math.PI) / 180; return [f2(C + r * Math.cos(a)), f2(C + r * Math.sin(a))]; };
const pt = ([x, y]) => `${x} ${y}`;
// Arc de cercle de a1 à a2 (sens horaire)
const arc = (r, a1, a2) => `M${pt(P(r, a1))}A${r} ${r} 0 ${((a2 - a1 + 360) % 360) > 180 ? 1 : 0} 1 ${pt(P(r, a2))}`;
// Anneau (lavis, avec trou au centre)
const ringPath = (r1, r2) => `${circ(C, C, r2)}${circ(C, C, r1)}`;
const washRing = (r1, r2, c, o = 0.8) => `<g filter="url(#aq)"><path d="${ringPath(r1, r2)}" fill="${c}" fill-rule="evenodd" opacity="${o}"/></g>`;
const fillRing = (r1, r2, fill, o = 1) => `<path d="${ringPath(r1, r2)}" fill="${fill}" fill-rule="evenodd" opacity="${o}"/>`;
// Chemin qui suit une courbe en coordonnées polaires : r(θ) de a1 à a2
const polar = (rf, a1, a2, n = 120) => Array.from({ length: n + 1 }, (_, i) => { const a = a1 + ((a2 - a1) * i) / n; return `${i ? 'L' : 'M'}${pt(P(rf(a), a))}`; }).join('');
// Un motif dessiné autour de (0, 0), posé à la distance r et tourné selon l'angle
const place = (r, deg, g, rot = deg, s = 1) => { const [x, y] = P(r, deg); return `<g transform="translate(${x} ${y}) rotate(${f2(rot)}) scale(${s})">${g}</g>`; };
const around = (n, fn, start = 0) => Array.from({ length: n }, (_, i) => fn(start + (360 * i) / n, i)).join('');
const svg = (body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${DEFS}${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;

/* ---------- Motifs ---------- */

// Nuage porte-bonheur (祥云) : trois volutes et leurs spirales, environ 18 de large
const xiangyun = (c1, c2, o = 0.85) => `
  ${wash('M-9 3c-2-4 1-8 5-6c0-5 7-6 9-2c4-2 8 2 5 6c-6 1-13 2-19 2z', c1, o)}
  ${ink('M-9 3c-2-4 1-8 5-6c0-5 7-6 9-2c4-2 8 2 5 6', 0.7, c2, 0.9)}
  ${ink('M-4 -3c-1.5 0-2 2-.5 2.4M5 -5c1.6-.8 3 .6 2 2M-1 -5.4c1.2-1.4 3.2-.6 2.6 1', 0.6, c2, 0.8)}
  ${ink('M-12 3h24', 0.6, c2, 0.6)}`;
// Volute de flamme pour la perle du dragon
const flame = (c = VERM) => `${wash('M0 6c-5-3-6-9-2-13c0 3 2 4 3 3c-1-3 1-6 4-7c-1 3 1 6 2 7c2-1 2-3 1-5c4 3 4 10-1 14z', c, 0.75)}`;
// Perle flamboyante
const pearl = (x, y, r = 4.6) => `
  <g transform="translate(${x} ${y})">${flame(VERM2)}<g transform="scale(-.8 .8)">${flame(OCHRE)}</g></g>
  <circle cx="${x}" cy="${y + 1}" r="${r}" fill="url(#perle)"/>
  <circle cx="${x}" cy="${y + 1}" r="${r}" fill="none" stroke="${GOLD3}" stroke-width=".5" opacity=".7"/>
  <ellipse cx="${x - r * 0.35}" cy="${y - r * 0.25}" rx="${r * 0.32}" ry="${r * 0.2}" fill="#fff" opacity=".85"/>`;
const pearlDef = `<radialGradient id="perle" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f4ead8"/><stop offset="1" stop-color="#cfc0e4"/></radialGradient>`;
// Petit éclat de lumière (cadres d'or)
const sparkle = (x, y, s = 2.2, c = '#fff8d8') => `<path d="M${x} ${y - s}L${x + s * 0.25} ${y - s * 0.25}L${x + s} ${y}L${x + s * 0.25} ${y + s * 0.25}L${x} ${y + s}L${x - s * 0.25} ${y + s * 0.25}L${x - s} ${y}L${x - s * 0.25} ${y - s * 0.25}z" fill="${c}" opacity=".9"/>`;

/* ---------- 1. Fil rouge (红绳) : cordon de soie torsadé et nœud chinois ---------- */

function fil() {
  const strand = sgn => polar(a => 42.6 + sgn * 1.25 * Math.sin((a * Math.PI) / 5), 0, 360, 360);
  const knot = `
    ${wash('M0 -8L8 0L0 8L-8 0z', VERM, 0.9)}
    ${ink('M0 -8L8 0L0 8L-8 0zM-4 -4L4 4M4 -4L-4 4M-6 -2L2 6M-2 -6L6 2M2 -6L-6 2M6 -2L-2 6', 0.7, '#7a1a12', 0.9)}
    ${[[-8, 0], [8, 0], [0, -8]].map(([x, y]) => `${wash(circ(x * 1.25, y * 1.25, 2.6), VERM, 0.85)}${ink(circ(x * 1.25, y * 1.25, 2.6), 0.6, '#7a1a12', 0.8)}`).join('')}
    <circle cx="0" cy="11" r="1.9" fill="${GOLD}"/><circle cx="-.5" cy="10.4" r=".6" fill="#fff6cf"/>
    ${ink('M-2.4 12.6L-3.4 19M-1.2 12.8L-1.6 19.5M0 13L0 20M1.2 12.8L1.6 19.5M2.4 12.6L3.4 19', 0.9, VERM, 0.95)}`;
  return svg(`
    ${washRing(40.6, 44.6, PINK2, 0.55)}
    ${ink(strand(1), 1.9, VERM)}${ink(strand(-1), 1.9, '#a8241b')}
    ${ink(strand(1), 0.5, '#ffb3a6', 0.7)}
    ${around(4, a => place(44.5, a + 45, `<circle r="1.6" fill="${GOLD}"/><circle cx="-.4" cy="-.4" r=".5" fill="#fff6cf"/>`))}
    <g transform="translate(60 95.5)">${knot}</g>`);
}

/* ---------- 2. Bordure d'or (金边) : anneau doré gravé de grecques (回纹) ---------- */

function or() {
  const meander = `<path d="M-2.6 2.2V-2.2H2.6V1.4H-.9V-.6H.9" fill="none" stroke="${GOLD3}" stroke-width=".7" stroke-linejoin="miter"/>`;
  const ruyi = `${wash('M0 -5c3 0 4.5 2.6 3 4.6c2 0 3 2.4 1 3.6c-1 .6-2.6.2-4-1.2c-1.4 1.4-3 1.8-4 1.2c-2-1.2-1-3.6 1-3.6c-1.5-2 0-4.6 3-4.6z', GOLD, 0.95)}
    ${ink('M0 -5c3 0 4.5 2.6 3 4.6c2 0 3 2.4 1 3.6c-1 .6-2.6.2-4-1.2c-1.4 1.4-3 1.8-4 1.2c-2-1.2-1-3.6 1-3.6c-1.5-2 0-4.6 3-4.6z', 0.6, GOLD3)}
    <circle cy="-.6" r="1.1" fill="${VERM}"/>`;
  return svg(`
    ${fillRing(40.2, 50.4, 'url(#orG)')}
    ${washRing(40.2, 50.4, GOLD, 0.35)}
    ${ink(circ(C, C, 40.6), 1.1, GOLD3)}${ink(circ(C, C, 50), 1.1, GOLD3)}
    ${ink(circ(C, C, 42.2), 0.5, GOLD3, 0.7)}${ink(circ(C, C, 48.4), 0.5, GOLD3, 0.7)}
    ${around(28, a => place(45.3, a, meander))}
    ${around(4, a => place(53.2, a, ruyi))}
    ${ink(arc(49.2, 300, 350), 1.2, '#fff6cf', 0.75)}${ink(arc(41.6, 120, 160), 0.8, '#fff6cf', 0.5)}
    ${sparkle(...P(50, 322), 2.6)}${sparkle(...P(42, 138), 1.6)}`,
  `<linearGradient id="orG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${GOLD2}"/><stop offset=".45" stop-color="${GOLD}"/><stop offset=".7" stop-color="#f6e2a0"/><stop offset="1" stop-color="#b8861e"/></linearGradient>`);
}

/* ---------- 3. Anneau de jade (玉环) : disque bi translucide, grains sculptés ---------- */

function jade() {
  const grain = `<circle r="1.25" fill="#d9f2e4" opacity=".55"/><circle r="1.25" fill="none" stroke="#2f6b52" stroke-width=".45" opacity=".6"/><circle cx=".25" cy="-.2" r=".45" fill="#2f6b52" opacity=".55"/>`;
  return svg(`
    ${fillRing(40.2, 52.5, 'url(#jadeG)')}
    ${washRing(40.2, 52.5, '#5e9f82', 0.3)}
    ${ink(circ(C, C, 40.6), 0.9, '#2f6b52', 0.85)}${ink(circ(C, C, 52.1), 0.9, '#2f6b52', 0.85)}
    ${around(30, a => place(44.6, a, grain))}${around(36, a => place(48.9, a + 5, grain))}
    ${ink(arc(51, 290, 345), 1.8, '#e9fff2', 0.6)}${ink(arc(41.8, 110, 150), 1.1, '#e9fff2', 0.45)}
    ${wash(ell(...P(50, 205), 4, 2), '#2f6b52', 0.18, false)}
    ${ink('M60 7.5V1', 1.3, VERM)}
    <g transform="translate(60 6)">${wash('M-3 0a3 2.2 0 1 0 6 0a3 2.2 0 1 0 -6 0z', VERM, 0.9)}<circle r=".9" fill="${GOLD}"/></g>`,
  `<radialGradient id="jadeG" cx=".4" cy=".35" r=".7"><stop offset=".55" stop-color="#b9e2cc"/><stop offset=".75" stop-color="#7cbf9f"/><stop offset=".9" stop-color="#4f9a7a"/><stop offset="1" stop-color="#3a7d61"/></radialGradient>`);
}

/* ---------- 4. Nuages porte-bonheur (祥云) ---------- */

function nuages() {
  return svg(`
    ${washRing(40.4, 43.6, GOLD, 0.7)}
    ${ink(circ(C, C, 40.8), 0.8, GOLD3, 0.8)}${ink(circ(C, C, 43.4), 0.6, GOLD3, 0.7)}
    ${around(8, (a, i) => place(48.2, a + 22.5, xiangyun(i % 2 ? INDIGO2 : '#bcd3ea', INDIGO), a + 22.5, 0.82))}
    ${around(8, a => place(51, a, xiangyun(GOLD2, GOLD3, 0.95), a, 0.5))}
    ${around(8, a => `<circle cx="${P(44.9, a)[0]}" cy="${P(44.9, a)[1]}" r=".9" fill="${GOLD}"/>`)}`);
}

/* ---------- 5. Écailles de dragon (龙鳞) et perle flamboyante ---------- */

function dragon() {
  const scale = c => `<path d="M-2.4 0A2.4 2.6 0 0 0 2.4 0z" fill="${c}" stroke="#6a1a10" stroke-width=".45"/><path d="M-1.4 .4A1.4 1.3 0 0 0 1.4 .4" fill="none" stroke="#fff3c4" stroke-width=".35" opacity=".7"/>`;
  const row = (r, n, off) => around(n, (a, i) => place(r, a, scale(i % 2 ? VERM : '#d2522f'), a + 180), off);
  return svg(`
    ${fillRing(40.2, 51.6, '#c13a22')}
    ${row(50.4, 50, 0)}${row(47.4, 46, 3.9)}${row(44.4, 42, 0)}${row(41.6, 38, 4.7)}
    ${washRing(40.2, 51.6, GOLD, 0.12)}
    ${ink(circ(C, C, 40.6), 1.2, GOLD3)}${ink(circ(C, C, 51.4), 1.4, GOLD)}${ink(circ(C, C, 52.4), 0.6, GOLD3, 0.8)}
    ${pearl(60, 4.8, 4.4)}
    ${around(2, a => place(52, a, `${wash('M0 0c-3-1-6 0-8 3c3-1 5 0 6 2', OCHRE, 0.9)}`, a - 90), 330)}`, pearlDef);
}

/* ---------- 6. Branche de prunier (梅枝) ---------- */

function prunier() {
  // La branche longe l'anneau, du bas à gauche jusqu'en haut à droite
  const pts = [[214, 60, 5.2], [228, 52, 4.6], [246, 49, 4], [266, 50, 3.6], [286, 48, 3.1], [304, 50.5, 2.6], [322, 48.5, 2.1], [340, 50, 1.6], [356, 48.4, 1.2], [8, 49.5, 0.8]];
  const branch = pts.slice(1).map((p, i) => {
    const [x1, y1] = P(pts[i][1], pts[i][0]), [x2, y2] = P(p[1], p[0]);
    return ink(`M${x1} ${y1}L${x2} ${y2}`, p[2], BROWN) + ink(`M${x1 + 0.4} ${y1 - 0.5}L${x2 + 0.4} ${y2 - 0.5}`, Math.max(0.5, p[2] * 0.25), '#8b6a52', 0.5);
  }).join('');
  const twig = (a, r, a2, r2, w) => ink(`M${pt(P(r, a))}L${pt(P(r2, a2))}`, w, BROWN);
  const flowers = [[238, 54, 5], [258, 45.5, 4.4], [276, 55, 4.8], [296, 44.8, 4], [312, 55, 4.4], [332, 45.5, 3.6], [348, 54.5, 3.6], [2, 46, 2.8]];
  return svg(`
    ${ink(circ(C, C, 41), 1, INK, 0.25)}${washRing(40.6, 42.4, PINK2, 0.45)}
    ${branch}
    ${twig(276, 49, 282, 56.5, 1.3)}${twig(258, 50, 254, 44, 1.1)}${twig(312, 49.5, 316, 56, 1)}${twig(238, 50, 236, 56, 1.4)}
    ${flowers.map(([a, r, s]) => blossom(...P(r, a), s, a % 3 ? PINK : '#f4a8b6')).join('')}
    ${[[250, 56.5], [288, 43.6], [326, 56], [10, 52], [222, 57]].map(([a, r]) => bud(...P(r, a))).join('')}
    ${[[40, 55, 30], [58, 50, -20], [72, 56, 60], [96, 53, 10]].map(([a, r, rot]) => petal(...P(r, a), rot, PINK)).join('')}`);
}

/* ---------- 7. Ombre de bambou (竹影) ---------- */

function bambou() {
  const stalk = (a1, a2, r) => {
    const segs = [];
    const step = a2 > a1 ? 14 : -14;
    for (let a = a1; step > 0 ? a < a2 : a > a2; a += step) {
      const b = step > 0 ? Math.min(a + step, a2) : Math.max(a + step, a2);
      segs.push(`${ink(arc(r, Math.min(a, b) + 0.8, Math.max(a, b) - 0.8), 4.2, JADE, 0.95)}${ink(arc(r - 0.9, Math.min(a, b) + 1.5, Math.max(a, b) - 1.5), 1, '#cfe3c6', 0.6)}`);
      const [x, y] = P(r, b); const [xi, yi] = P(r - 2.6, b); const [xo, yo] = P(r + 2.6, b);
      segs.push(ink(`M${xi} ${yi}L${xo} ${yo}`, 1, LEAF));
    }
    return segs.join('');
  };
  const tuft = (a, r, rots) => { const [x, y] = P(r, a); return rots.map(([rot, len]) => leaf(x, y, rot, len, LEAF)).join(''); };
  return svg(`
    ${washRing(40.4, 43, JADE2, 0.45)}${ink(circ(C, C, 40.8), 0.8, LEAF, 0.4)}
    ${stalk(200, 330, 47)}${stalk(160, 30, 47)}
    ${tuft(318, 49, [[-150, 12], [-120, 13], [-175, 10]])}${tuft(330, 48, [[-100, 11], [-70, 12]])}
    ${tuft(42, 49, [[-30, 12], [-60, 13], [-5, 10]])}${tuft(30, 48, [[-80, 11], [-110, 12]])}
    ${tuft(250, 50, [[160, 10], [200, 11]])}${tuft(110, 50, [[20, 10], [-20, 11]])}
    ${wash(ell(60, 112, 22, 3), JADE2, 0.35, false)}`);
}

/* ---------- 8. Étang de lotus (荷塘) ---------- */

function lotus() {
  const lily = (x, y, r, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">
    ${wash(`M0 0L${r} -2A${r} ${r * 0.62} 0 1 1 ${r} 2z`, '#5e8f5a', 0.9)}
    ${ink(`M0 0L${-r * 0.9} 0M0 0L${-r * 0.6} ${-r * 0.42}M0 0L${-r * 0.6} ${r * 0.42}M0 0L${r * 0.2} ${-r * 0.55}M0 0L${r * 0.2} ${r * 0.55}`, 0.5, LEAF, 0.7)}</g>`;
  const flower = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
    ${wash('M0 2c-6-1-9-6-8-11c4 1 7 5 8 11z', PINK, 0.85)}${wash('M0 2c6-1 9-6 8-11c-4 1-7 5-8 11z', PINK, 0.85)}
    ${wash('M0 2c-3-3-3-10 0-14c3 4 3 11 0 14z', '#f7c2cf', 0.95)}
    ${ink('M0 2c-6-1-9-6-8-11c4 1 7 5 8 11zM0 2c6-1 9-6 8-11c-4 1-7 5-8 11zM0 2c-3-3-3-10 0-14c3 4 3 11 0 14z', 0.5, CRIMSON, 0.7)}
    ${wash('M-3 2c1 2 5 2 6 0z', OCHRE, 0.9)}</g>`;
  return svg(`
    ${washRing(40.4, 44.2, INDIGO2, 0.5)}
    ${ink(arc(45.6, 120, 240), 0.6, INDIGO, 0.5)}${ink(arc(48, 135, 225), 0.5, INDIGO, 0.4)}${ink(arc(43.2, 60, 110), 0.5, INDIGO, 0.35)}${ink(arc(43.2, 250, 300), 0.5, INDIGO, 0.35)}
    ${lily(...P(48.5, 146), 8.5, -20)}${lily(...P(47.5, 212), 9.5, 195)}${lily(...P(50.5, 232), 6, 170)}
    ${ink(`M${pt(P(46, 128))}Q${pt(P(55, 110))} ${pt(P(53, 96))}`, 0.9, LEAF)}
    ${flower(...P(53, 94), 0.75)}
    ${ink(`M${pt(P(48, 190))}L${pt(P(55, 184))}`, 0.9, LEAF)}${flower(...P(57, 183), 0.95)}
    ${ink(`M${pt(P(47, 262))}Q${pt(P(55, 272))} ${pt(P(54, 280))}`, 0.8, LEAF)}
    ${wash(ell(...P(55, 281), 2, 3.2), PINK, 0.85)}
    <g transform="translate(${P(54, 40)}) rotate(20)">${ink('M-6 0h12', 1, INDIGO)}${wash(ell(-2, -2, 3.4, 1.2), '#cfe0f3', 0.8)}${wash(ell(-2, 2, 3.4, 1.2), '#cfe0f3', 0.8)}${wash(ell(2, -2, 3, 1.1), '#cfe0f3', 0.8)}${wash(ell(2, 2, 3, 1.1), '#cfe0f3', 0.8)}<circle cx="6.4" r="1" fill="${INDIGO}"/></g>`);
}

/* ---------- 9. Fenêtre ajourée (花窗) : treillis de bois d'une porte de lune ---------- */

function fenetre() {
  const n = 24;
  const cells = around(n, a => {
    const [ax, ay] = P(41.5, a), [bx, by] = P(52.5, a);
    const [cx1, cy1] = P(47, a), [m1x, m1y] = P(41.5, a + 360 / n), [m2x, m2y] = P(52.5, a + 360 / n);
    const [h1x, h1y] = P(47, a + 180 / n);
    return `<path d="M${ax} ${ay}L${bx} ${by}M${cx1} ${cy1}L${h1x} ${h1y}M${ax} ${ay}L${h1x} ${h1y}L${m2x} ${m2y}M${bx} ${by}L${h1x} ${h1y}L${m1x} ${m1y}" fill="none" stroke="#7a4b2a" stroke-width="1.15" stroke-linecap="square"/>`;
  });
  return svg(`
    ${fillRing(40.2, 53.6, '#f3e2c4', 0.92)}
    <g filter="url(#en)">${cells}</g>
    ${fillRing(40.2, 41.8, '#8a5a34')}${fillRing(52.2, 55.4, '#8a5a34')}
    ${washRing(52.2, 55.4, '#b07a48', 0.6)}
    ${ink(circ(C, C, 40.4), 0.8, '#4a2c16')}${ink(circ(C, C, 55.2), 0.9, '#4a2c16')}${ink(circ(C, C, 53.4), 0.5, '#c79a66', 0.8)}
    ${around(4, a => place(53.8, a, `<rect x="-2.6" y="-2.6" width="5.2" height="5.2" transform="rotate(45)" fill="${GOLD}" stroke="${GOLD3}" stroke-width=".5"/>`))}
    ${blossom(...P(56, 222), 4.2, PINK)}${blossom(...P(54, 236), 3.2, PINK2)}${bud(...P(57.5, 246))}`);
}

/* ---------- 10. Dragon enroulé (盘龙) — prestigieux ---------- */

function panlong() {
  // Le corps fait le tour, de la queue (en bas à droite) à la tête (en haut à droite)
  const body = a => 47 + 2.6 * Math.sin(((a - 120) * Math.PI) / 30);
  const A1 = 120, A2 = 400;
  const spine = polar(body, A1, A2, 200);
  const scales = Array.from({ length: 46 }, (_, i) => {
    const a = A1 + 8 + i * ((A2 - A1 - 22) / 46);
    return place(body(a), a, `<path d="M-1.6 -.6A1.6 1.5 0 0 0 1.6 -.6" fill="none" stroke="${GOLD3}" stroke-width=".55"/>`, a + 90);
  }).join('');
  const fins = Array.from({ length: 22 }, (_, i) => {
    const a = A1 + 14 + i * 11.5;
    return place(body(a) + 3.1, a, `<path d="M-1.6 0L0 -3.2L1.6 0z" fill="${VERM}" opacity=".9"/>`, a);
  }).join('');
  const claw = a => place(body(a) - 3.2, a, `${ink('M0 0l-1.6 3M0 0l0 3.4M0 0l1.6 3', 0.8, GOLD3)}`, a);
  const [hx, hy] = P(47.6, 40);
  const head = `<g transform="translate(${hx} ${hy}) rotate(-55)">
    ${wash('M-6 -4c4-3 10-2 12 1c2 1 3 3 2 5c-3 1-6 1-8 3c-3 0-6-2-6-5c-1-1-1-3 0-4z', GOLD, 0.98)}
    ${ink('M-6 -4c4-3 10-2 12 1c2 1 3 3 2 5c-3 1-6 1-8 3c-3 0-6-2-6-5c-1-1-1-3 0-4z', 0.7, GOLD3)}
    ${ink('M-3 -4c-2-3-4-4-7-4M0 -4.6c-1-3-2-5-5-6', 1, BROWN)}
    ${wash('M-6 0c-3 1-5 4-5 7c2-2 4-2 6-2z', VERM, 0.9)}
    <circle cx="2.5" cy="-1" r="1.3" fill="#fff"/><circle cx="2.8" cy="-1" r=".7" fill="${INK}"/>
    ${ink('M8 2c3 1 5 0 7-2M7 4c3 2 6 2 8 1', 0.6, BROWN)}
    ${ink('M3 3.4h4', 0.6, '#7a1a12')}</g>`;
  return svg(`
    ${ink(circ(C, C, 41), 0.9, GOLD3, 0.5)}
    ${ink(spine, 7, GOLD3, 0.9)}${ink(spine, 5.6, 'url(#lgG)')}
    ${scales}${fins}
    ${ink(polar(a => body(a) - 1.9, A1 + 6, A2 - 14, 160), 0.8, '#fff2c0', 0.75)}
    ${[170, 240, 300, 360].map(claw).join('')}
    ${ink(`M${pt(P(body(A1), A1))}c-3 3-2 8 2 9`, 1.6, GOLD3)}${wash(`M${pt(P(body(A1) + 1, A1 + 2))}c-4 4-4 8 0 10c-1-3 0-6 3-8z`, VERM, 0.85)}
    ${head}
    ${pearl(...P(51, 6), 4.2)}`,
  `${pearlDef}<linearGradient id="lgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${GOLD2}"/><stop offset=".5" stop-color="${GOLD}"/><stop offset="1" stop-color="#f1cf72"/></linearGradient>`);
}

/* ---------- 11. Phénix (丹凤) — prestigieux ---------- */

function fenghuang() {
  // Ailes déployées en haut, longues plumes de la queue qui descendent de chaque côté
  const feather = (len, c1, c2) => `${wash(`M0 0C${len * 0.3} -2.6 ${len * 0.75} -2.4 ${len} 0C${len * 0.75} 2.4 ${len * 0.3} 2.6 0 0z`, c1, 0.92)}${ink(`M0 0L${len} 0`, 0.5, c2, 0.8)}`;
  const wing = side => Array.from({ length: 8 }, (_, k) => {
    const i = 7 - k; // les plumes du fond d'abord
    const a = side * (9 + i * 6.5);
    const cols = [GOLD, OCHRE, VERM, '#e0822f'];
    return place(45.5 + i * 0.9, a, feather(10 + i * 1.1, cols[i % 4], '#7a1a12'), (side > 0 ? a : a + 180) - side * 18);
  }).join('');
  const tail = side => Array.from({ length: 4 }, (_, i) => {
    const a0 = side * (60 + i * 6), a1 = side * (180 - i * 7);
    const path = polar(a => 47 + i * 2.4 + 1.5 * Math.sin((a * Math.PI) / 18), a0, a1, 60);
    const [ex, ey] = P(47 + i * 2.4, a1);
    return `${ink(path, 2.6 - i * 0.3, i % 2 ? VERM : '#e0822f', 0.92)}${ink(path, 0.5, GOLD2, 0.7)}
      <circle cx="${ex}" cy="${ey}" r="${3 - i * 0.3}" fill="${INDIGO}"/><circle cx="${ex}" cy="${ey}" r="${1.8 - i * 0.2}" fill="#3fa7a0"/><circle cx="${ex}" cy="${ey}" r=".8" fill="${GOLD2}"/>`;
  }).join('');
  const head = `<g transform="translate(60 10)">
    ${wash('M-4 6c-1-5 1-9 5-9c3 0 4 2 3 4c-1 1-2 1-3 1c0 2 1 3 0 4z', VERM, 0.95)}
    ${ink('M-4 6c-1-5 1-9 5-9c3 0 4 2 3 4c-1 1-2 1-3 1c0 2 1 3 0 4z', 0.6, '#7a1a12')}
    ${wash('M4 -1l4 1l-4 1z', GOLD, 0.95)}<circle cx="1.6" cy="-1" r=".8" fill="${INK}"/>
    ${ink('M0 -3c-1-3 1-5 3-5M-1 -3c-2-2-2-5 0-6M1 -3c1-2 3-3 5-2', 0.8, GOLD3)}
    <circle cx="3" cy="-8" r=".9" fill="${GOLD}"/><circle cx="-1" cy="-9" r=".9" fill="${GOLD}"/></g>`;
  return svg(`
    ${washRing(40.4, 43.2, '#f6c9a0', 0.55)}${ink(circ(C, C, 40.8), 0.8, '#b0451f', 0.6)}
    ${tail(1)}${tail(-1)}
    ${wing(1)}${wing(-1)}
    ${head}
    ${wash(ell(60, 18.5, 5, 3), '#e0822f', 0.9)}`);
}

/* ---------- 12. Vagues et montagnes (海水江崖) — prestigieux ---------- */

function haishui() {
  // Bandes obliques (立水) en bas, vagues écumantes, trois pics rocheux ; nuages dorés en haut
  const stripes = ['#3f5f80', '#3fa7a0', '#e8c25a', '#c8372d', '#9db2c7', '#5b8566'];
  const lishui = Array.from({ length: 6 }, (_, k) => ink(polar(a => 41.5 + k * 1.45, 112, 248, 80), 1.45, stripes[k], 0.9)).join('');
  const wave = `${wash('M-7 2c0-4 3-6 6-6c3 0 5 2 4 4c-1 1-3 1-3-.5c0-1 1-1 1-.4c1-2-1-3-3-2c-3 1-4 3-3 5z', INDIGO, 0.92)}${ink('M-7 2c0-4 3-6 6-6c3 0 5 2 4 4c-1 1-3 1-3-.5', 0.5, '#fff', 0.8)}`;
  const waves = [124, 140, 156, 204, 220, 236].map(a => place(52.5, a, wave, a + 180, 1.35)).join('');
  const peak = (x, h, w) => `${wash(`M${x - w} 112L${x} ${112 - h}L${x + w} 112z`, '#6f7f8f', 0.95)}${ink(`M${x - w} 112L${x} ${112 - h}L${x + w} 112M${x - w * 0.4} ${112 - h * 0.45}L${x} ${112 - h}`, 0.7, INK, 0.8)}${wash(`M${x - w * 0.35} ${112 - h * 0.62}L${x} ${112 - h}L${x + w * 0.2} ${112 - h * 0.7}z`, '#e8c25a', 0.8)}`;
  return svg(`
    ${ink(circ(C, C, 41), 0.8, GOLD3, 0.55)}${washRing(40.4, 42.2, GOLD2, 0.6)}
    ${lishui}
    ${waves}
    ${peak(60, 21, 7.5)}${peak(49.5, 13, 5.2)}${peak(70.5, 13, 5.2)}
    ${[290, 325, 0, 35, 70].map((a, i) => place(47.6, a, xiangyun(i % 2 ? '#bcd3ea' : GOLD2, i % 2 ? INDIGO : GOLD3, 0.95), a, 0.62 + (i % 2) * 0.08)).join('')}
    ${[[300, 52], [60, 52], [0, 51]].map(([a, r]) => `<circle cx="${P(r, a)[0]}" cy="${P(r, a)[1]}" r="1.2" fill="${VERM}"/>`).join('')}`);
}

export const CADRES = { fil, or, jade, nuages, dragon, prunier, bambou, lotus, fenetre, panlong, fenghuang, haishui };
