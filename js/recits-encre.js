// Vignettes de l'histoire de la Chine, de la mythologie et des superstitions, à l'encre et à l'aquarelle (source des images de art/recits/).
// Chaque vignette tient dans un carré de 48 × 48, posée sur un médaillon de papier teinté, comme un éventail peint.
import { PAL, circ, ell, wash, ink, blot, blossom, leaf, coin, hanzi } from './art-encre.js';

const { INK, VERM, VERM2, CRIMSON, PINK, PINK2, INDIGO, INDIGO2, OCHRE, OCHRE2, JADE, JADE2, PAPER, LEAF, BROWN, SKIN, SKIN2 } = PAL;
const GOLD = '#d9a440', SEA = '#7fa9bd', NIGHT = '#2c3a5e';
const R = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const washS = (d, c, w, o = 0.85) => `<g filter="url(#aq)"><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/></g>`;
const bg = (c, o = 0.38) => wash(circ(24, 25, 21.5), c, o, false);
const ground = (c = BROWN, o = 0.22) => wash(ell(24, 43, 15, 1.8), c, o, false);
const waves = (y, c = INDIGO) => `${wash(`M3 ${y}q6-3 10 0t10 0t10 0t10 0t10 0V${y + 9}H3z`, SEA, 0.6)}${ink(`M4 ${y}q3-3 6-1q-2 2-4 0M14 ${y}q3-3 6-1q-2 2-4 0M24 ${y}q3-3 6-1q-2 2-4 0M34 ${y}q3-3 6-1q-2 2-4 0`, 0.8, c, 0.85)}`;
const head = (x, y, r = 3.6, hair = INK) => `${wash(circ(x, y, r), SKIN, 0.95)}${ink(circ(x, y, r), 0.45, '#8a5a3a', 0.7)}${blot(`M${x - r} ${y - 0.4}q0-${r + 0.6} ${r} -${r + 0.6}q${r} 0 ${r} ${r + 0.6}q-${r} -1.6 -${2 * r} 0z`, hair, 0.9)}`;
const stars = pts => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".55" fill="${PAPER}" opacity=".9"/>`).join('');

export const RECITS = {
  /* ---------- Histoire ---------- */

  // Aux origines : jarre peinte de la culture de Yangshao
  origines: `${bg(OCHRE2)}${ground()}
    ${wash('M15 20c-5 6-5 14 1 20h16c6-6 6-14 1-20c-3-2-5-3-9-3s-6 1-9 3z', '#c2703a', 0.92)}
    ${wash('M17.4 17.6c2.4-2.4 10.8-2.4 13.2 0l-.8 3h-11.6z', '#a85a2a', 0.92)}
    ${ink('M14.6 23.4h18.8M14 34.6h20', 0.9, INK, 0.75)}
    ${ink('M15 29c1.6-3.6 3.6-3.6 4.6 0s3 3.6 4.4 0s3-3.6 4.4 0s3 3.6 4.2 0', 1.1, INK, 0.9)}
    ${ink('M17 38l2-2.6l2 2.6l2-2.6l2 2.6l2-2.6l2 2.6l2-2.6', 0.8, INK, 0.8)}
    ${ink('M14.2 26.4q-2.6 1.6 0 3.6M33.8 26.4q2.6 1.6 0 3.6', 1, '#7a3f1c')}
    ${ink('M15 20c-5 6-5 14 1 20h16c6-6 6-14 1-20', 0.6, '#6a3416', 0.7)}`,

  // Les Xia : coupe tripode en bronze (jue)
  xia: `${bg(JADE2)}${ground(JADE)}
    ${ink('M18.6 29l-3.6 12M24 30.4v11M29.4 29l3.6 12', 1.6, '#4a5e48')}
    ${wash('M8 15.4l8 3.4h17l6-3.6l-.6 2.4l-5.4 3.2c-.4 6-4 10-9 10s-8.6-4-9-10l-7-3.6z', '#6f8f6a', 0.94)}
    ${wash(ell(20, 24, 2.6, 1.6), OCHRE, 0.5, false)}${wash(ell(28, 22, 2, 1.2), '#a8c49a', 0.7, false)}
    ${ink('M16.6 21.6h15.4M17.6 27.4h13.6', 0.7, '#2f4030')}${ink('M18 24.6l2-1.6l2 1.6l2-1.6l2 1.6l2-1.6l2 1.6l1.4-1', 0.6, '#2f4030')}
    ${ink('M21 18.8v-3.4M27 18.8v-3.4', 1.4, '#4a5e48')}${blot(R(19.6, 13.4, 2.8, 2.2), '#4a5e48')}${blot(R(25.6, 13.4, 2.8, 2.2), '#4a5e48')}
    ${ink('M8 15.4l8 3.4h17l6-3.6', 0.6, '#2f4030', 0.8)}`,

  // Les Shang : carapace de tortue gravée (os oraculaire)
  shang: `${bg(OCHRE2)}
    ${wash('M24 6.6c8 0 13 5 13 15.4c0 10-5 18-13 19.4c-8-1.4-13-9.4-13-19.4c0-10.4 5-15.4 13-15.4z', '#ead6ab', 0.96)}
    ${ink('M24 6.6c8 0 13 5 13 15.4c0 10-5 18-13 19.4c-8-1.4-13-9.4-13-19.4c0-10.4 5-15.4 13-15.4z', 0.8, BROWN, 0.85)}
    ${ink('M24 7.6v33M12.4 17.6h23.2M11.8 27.6h24.4', 0.5, BROWN, 0.55)}
    ${ink('M16.4 12.6l1.8 1.8l-1 2M31 21.6l-2 1l1 2.2M17.6 32.4l2-1l1.2 2', 0.6, INK, 0.8)}
    ${ink('M27.6 10.4h4v5h-4zM27.6 12.9h4M16.4 20.4l-2 4.2M16.4 20.4l2 4.2M28.4 30.4h4.2M28.4 32.4h4.2M28.4 34.6h4.2M30.5 30.4v4.2', 0.75, INK)}
    ${ink('M18 37q1.4-3 3.4 0q-1.6 1.2-3.4 0', 0.8, VERM)}`,

  // Les Zhou : lattes de bambou écrites (le temps de Confucius)
  zhou: `${bg(JADE2)}
    ${[0, 1, 2, 3, 4, 5, 6].map(i => { const x = 8.4 + i * 4.6, y = 9 + (i % 2) * 0.8; return `${wash(R(x, y, 3.8, 26), '#dcc28c', 0.95)}${ink(R(x, y, 3.8, 26), 0.35, BROWN, 0.6)}${ink(`M${x + 1.9} ${y + 4}v2M${x + 1.1} ${y + 9}h1.6M${x + 1.9} ${y + 13}v2.4M${x + 1.2} ${y + 19}h1.4M${x + 1.9} ${y + 22}v1.6`, 0.8, INK, 0.85)}`; }).join('')}
    ${ink('M7 14h34.6M7 30.6h34.6', 0.8, BROWN)}
    ${ink('M27 43.6l13-8.6', 1.7, BROWN)}${blot('M40 35l3.4-2.6l-1 3.2z', INK)}`,

  // Les Qin : un guerrier de l'armée de terre cuite
  qin: `${bg(OCHRE2)}
    ${wash('M7 48c0-10 7-15 17-15s17 5 17 15z', '#9a6040', 0.92)}
    ${[11, 15, 19, 23, 27, 31, 35].map(x => `<circle cx="${x}" cy="40" r=".55" fill="#5a3422"/><circle cx="${x + 2}" cy="44" r=".55" fill="#5a3422"/>`).join('')}
    ${ink('M9 38.4q15-4 30 0M8 42.6q16-4 32 0', 0.5, '#5a3422', 0.7)}
    ${wash('M19.6 33l4.4 5l4.4-5z', '#c99a72', 0.95)}${wash(R(21, 25, 6, 9), '#b0754c', 0.92)}
    ${wash(ell(24, 20, 8.4, 9.8), '#bb8058', 0.96)}${ink(ell(24, 20, 8.4, 9.8), 0.5, '#5a3422', 0.75)}
    ${blot('M15.6 17.6c0-8 16.8-8 16.8 0c-3-3.4-13.8-3.4-16.8 0z', '#6d4630', 0.92)}${blot(circ(30.4, 9.8, 3.1), '#6d4630', 0.92)}
    ${ink('M19.6 19.4h3M25.4 19.4h3', 0.7, '#3a2216')}${ink('M20.4 21.6h1.6M26 21.6h1.6', 0.9, '#3a2216')}
    ${ink('M20.4 25.4q3.6-1.8 7.2 0M21 25q-1.2-.6-1.4-1.8M27 25q1.2-.6 1.4-1.8', 0.7, '#3a2216')}`,

  // Les Han : un chameau sur la route de la soie
  han: `${bg(OCHRE2, 0.42)}${wash('M2 40q12-6 22-2t22 0v8H2z', OCHRE, 0.5)}
    ${ink('M15 32.6l-1.2 9.4M19 33v9.4M28.4 33v9.4M32.4 32.6l1 9.4', 1.7, '#7a5232')}
    ${wash('M11.6 27q1.6-6.6 5.6-6.6q2.6 0 3.2 3.2q1.8-4.4 5.6-4.4q4.4 0 5.4 6.2q2.4 4-1 8h-17.6q-3.2-2.2-1.2-6.4z', '#c49a63', 0.94)}
    ${wash('M31.6 29q4-2 5-9q.4-3.2 3.4-3.2q2.4 0 2.4 2.2l-1.2 1.2q-2 0-2.2 3q-.8 6.6-6.4 8.4z', '#c49a63', 0.94)}
    ${wash(R(16, 18.4, 4.4, 4), VERM, 0.9)}${wash(R(23.6, 17.6, 4.4, 4), INDIGO, 0.9)}${ink('M15 22.6h14', 0.7, BROWN)}
    ${blot(circ(40.4, 18.6, 0.6), INK)}${ink('M11.6 27q-2 2-2.4 6', 0.8, BROWN)}
    ${ink('M11.6 27q1.6-6.6 5.6-6.6q2.6 0 3.2 3.2q1.8-4.4 5.6-4.4q4.4 0 5.4 6.2', 0.5, '#7a5232', 0.7)}`,

  // Trois Royaumes : l'éventail en plumes du stratège Zhuge Liang
  troisroyaumes: `${bg(INDIGO2)}
    ${wash('M24 35.6c-10-4-14.4-14.4-12-24.4c4.6-4.4 19.4-4.4 24 0c2.4 10-2 20.4-12 24.4z', PAPER, 0.98)}
    ${ink([-11, -7.4, -3.7, 0, 3.7, 7.4, 11].map(dx => `M24 35l${(dx * 0.95).toFixed(1)} -${(23 - Math.abs(dx) * 0.4).toFixed(1)}`).join(''), 0.4, '#8a8a8a', 0.8)}
    ${ink('M24 35.6c-10-4-14.4-14.4-12-24.4c4.6-4.4 19.4-4.4 24 0c2.4 10-2 20.4-12 24.4z', 0.6, INK, 0.7)}
    ${wash('M15 13.4c5-2.6 13-2.6 18 0', INDIGO2, 0.3, false)}
    ${wash(R(22.6, 34.6, 2.8, 9.4), BROWN, 0.95)}${ink('M24 44v3', 1, VERM)}${blot(circ(24, 34.6, 1.8), GOLD, 0.95)}`,

  // Les Sui : une barque sur le Grand Canal
  sui: `${bg(INDIGO2)}
    ${wash(R(3, 30.6, 42, 10), SEA, 0.55)}${wash('M3 29q21-3 42 0v2.4q-21-3-42 0z', JADE, 0.7)}${wash('M3 40.6q21 3 42 0v4q-21 3-42 0z', JADE, 0.7)}
    ${ink('M28 34.4V11', 1.1, BROWN)}
    ${wash('M28 12.4v21l-11-1.6z', '#e8dcc4', 0.96)}${ink('M28 16.4l-8.6 1.4M28 21.4l-9.6 1.6M28 26.4l-10.4 1.8M28 12.4v21l-11-1.6z', 0.5, BROWN, 0.8)}
    ${wash('M10 35.4h27q-3 4.4-8 4.4h-12q-5 0-7-4.4z', BROWN, 0.92)}${wash(R(30, 31, 6, 4.4), OCHRE2, 0.95)}
    ${ink('M9 41.6q5-1.4 10 0M27 42.4q4-1.2 8 0', 0.6, PAPER, 0.85)}`,

  // Les Tang : un cheval en céramique « trois couleurs »
  tang: `${bg(JADE2)}
    ${wash(R(12, 41.4, 26, 3.4), JADE, 0.85)}
    ${ink('M16 30v11.4M20.4 31v10.4M28.6 31v10.4M33 30v11.4', 2.4, '#efe3c4')}${ink('M16 30v11.4M20.4 31v10.4M28.6 31v10.4M33 30v11.4', 0.4, BROWN, 0.6)}
    ${wash(ell(24.4, 26, 11, 6.6), '#d9a24a', 0.94)}
    ${wash('M30.4 23.4q1.4-7.4 5-11.4q2.6-2.6 4.6-.6l3.4 5.4q.6 1.8-1.2 2.2l-3.2-1.2q-1.6 1.2-2.6 6.8z', '#d9a24a', 0.94)}${wash('M36.4 10.4l.6-3l1.6 3z', '#d9a24a', 0.94)}
    ${wash('M18 21.4q6-2 12 0l1 8q-7 2.4-14 0z', JADE, 0.85)}${wash('M19 27.4q2 3 0 5M23 28.4q1 3-1 5M27 28q1.6 2.6 0 4.6', JADE, 0.6, false)}
    ${ink('M35.4 11q-3 3-4.4 9.6', 1.8, BROWN)}${ink('M13.6 24q-4 3-3 10', 1.4, BROWN)}${blot(circ(39.4, 14.2, 0.6), INK)}${ink('M42.4 17.4l-.6.4', 0.6, INK)}
    ${ink(ell(24.4, 26, 11, 6.6), 0.5, '#8a5a1a', 0.6)}`,

  // Les Song : un rouleau de paysage
  song: `${bg(OCHRE2, 0.28)}
    ${ink('M24 2.6l-8 4.4M24 2.6l8 4.4', 0.6, BROWN)}
    ${wash(R(11, 6.6, 26, 35), '#c9b48a', 0.94)}${wash(R(13.4, 9, 21.2, 30), PAPER, 0.98)}
    ${wash('M14 33l5-11.4l3 4l4.4-10l5.6 12.4v8H14z', INDIGO2, 0.75)}${ink('M14.4 33l4.6-11.4l3 4M22 25.6l4.4-10l5.6 12.4', 0.7, INK, 0.75)}
    ${wash('M13.4 30q10-2 21.2 0v2.4q-10-2-21.2 0z', PAPER, 0.9, false)}
    ${ink('M17 35.4q2-1 4 0M24.6 36.4h3.6', 0.6, INK, 0.7)}${blot('M25.4 35.8l2.8-.4l-.4.9z', INK, 0.7)}
    ${ink('M30 14.6v4M29 16q1-2 2 0', 0.5, LEAF)}${wash(R(15, 12, 2.4, 3), VERM, 0.9, false)}
    ${ink('M9.4 6.6h29.2M9 41.8h30', 2.6, BROWN)}`,

  // Les Yuan : une yourte dans la steppe
  yuan: `${bg(INDIGO2, 0.32)}${wash('M2 38.4q22-4 44 0v8H2z', JADE2, 0.85)}
    ${wash('M10 38v-9.6q14-11 28 0v9.6z', PAPER, 0.98)}${wash('M9 28.6q15-13.4 30 0q-15-5-30 0z', '#e6d6b4', 0.96)}
    ${wash(R(21, 30, 6, 8), VERM, 0.92)}${ink(R(21, 30, 6, 8), 0.5, '#7e2418', 0.8)}
    ${ink('M10 32h11M27 32h11', 1.2, INDIGO)}${ink('M10.6 34.6q2-1.4 4 0t4 0M28.6 34.6q2-1.4 4 0t4 0', 0.6, INDIGO)}
    ${ink('M9 28.6q15-13.4 30 0M10 38v-9.6M38 38v-9.6M15 23.6l-1 4.4M33 23.6l1 4.4', 0.6, BROWN, 0.75)}
    ${wash(circ(24, 16.2, 1.6), GOLD, 0.95)}${ink('M24 16.2v-6', 0.8, BROWN)}${wash('M24 10.2l5.6 1.4l-5.6 1.4z', VERM, 0.9)}`,

  // Les Ming : un vase bleu et blanc
  ming: `${bg(INDIGO2, 0.32)}${ground(INDIGO)}
    ${wash('M24 5.6c-3 0-4 2-4 4c0 2 1 3 1 4c-6 3-9.4 9-9.4 16c0 7 4.4 11 7.4 12.4h10c3-1.4 7.4-5.4 7.4-12.4c0-7-3.4-13-9.4-16c0-1 1-2 1-4c0-2-1-4-4-4z', '#f6f3ea', 0.98)}
    ${ink('M24 5.6c-3 0-4 2-4 4c0 2 1 3 1 4c-6 3-9.4 9-9.4 16c0 7 4.4 11 7.4 12.4h10c3-1.4 7.4-5.4 7.4-12.4c0-7-3.4-13-9.4-16c0-1 1-2 1-4c0-2-1-4-4-4z', 0.6, '#2f4f8a', 0.8)}
    ${ink('M20.4 9h7.2M21 13.6h6M13.6 22h20.8M12.4 36h23.2', 0.8, '#2f4f8a')}
    ${ink('M14 30c3-5 6 2 9-2s6-4 9 0s3 3 3 3', 1, '#2f4f8a')}
    ${[[16.6, 27.4, -40], [22.6, 30.4, 30], [28.6, 26.6, -30], [33, 30.8, 40]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})">${wash(ell(x, y, 2.2, 1), '#3a5f9a', 0.85, false)}</g>`).join('')}
    ${wash('M21.4 33.4q2.6-3 5.2 0q-2.6 1.4-5.2 0z', '#3a5f9a', 0.85, false)}${ink('M19 19l2-2.4l2 2.4l2-2.4l2 2.4l2-2.4', 0.7, '#2f4f8a')}
    ${ink('M16 39.4q8 1.6 16 0', 0.6, '#2f4f8a', 0.7)}`,

  // Les Qing : le chapeau d'un mandarin, plume de paon
  qing: `${bg(OCHRE2)}
    ${ink('M25.4 15.6q8 4.4 15.4 14', 2.2, JADE)}${wash(circ(40, 29, 2.7), INDIGO, 0.92)}${wash(circ(40, 29, 1.2), OCHRE, 0.95, false)}
    ${wash('M11 30.4q13-17 26 0q-13-5.4-26 0z', VERM, 0.92)}
    ${ink([-11, -8, -5, -2, 1, 4, 7, 10].map(dx => `M24 14.6l${dx} ${(14.6 - Math.abs(dx) * 0.2).toFixed(1)}`).join(''), 0.45, '#8a2216', 0.8)}
    ${wash('M7 31q17-8.6 34 0q0 5.4-17 5.4q-17 0-17-5.4z', '#3a2e2a', 0.94)}${ink('M7.6 31.6q16.4 4.4 32.8 0', 0.6, '#6a5a50', 0.8)}
    ${wash(R(22.4, 13.4, 3.2, 2.4), GOLD, 0.95)}${wash(circ(24, 11.6, 2.6), VERM, 0.95)}${ink(circ(24, 11.6, 2.6), 0.4, '#7e2418', 0.8)}`,

  // La République : un pousse-pousse dans les rues de Shanghai
  republique: `${bg(PINK2, 0.34)}${ink('M4 43.4h40', 0.8, BROWN, 0.5)}
    ${ink(circ(19, 34, 8.6), 1.2, INK)}${ink('M19 25.4v17.2M10.4 34h17.2M13 28l12 12M25 28l-12 12', 0.4, INK, 0.7)}${blot(circ(19, 34, 1.2), INK)}
    ${wash('M12.6 25.4h15.4l-1 6h-13.4z', VERM, 0.92)}${ink('M12.6 25.4h15.4l-1 6h-13.4z', 0.5, '#7e2418', 0.8)}
    ${wash('M12.6 25.6q-2.6-12 9-13.4q4.4-.4 5.4 3l-2 10.4z', '#2a2420', 0.88)}${ink('M14 22q3-6 9-7M13.4 18.6q4-4 9-4', 0.4, PAPER, 0.4)}
    ${ink('M26.6 29.4l17.4 6.6', 1.4, BROWN)}${ink('M25 32.4l6 2.6', 1, BROWN)}`,

  // Aujourd'hui : Shanghai et sa tour de la Perle
  rpc: `${bg(PINK2, 0.34)}${wash(circ(13, 15, 5), VERM, 0.55, false)}
    ${wash(R(3, 37.6, 42, 6), INDIGO2, 0.6)}${ink('M6 40h6M18 41h8M32 40h7', 0.6, PAPER, 0.8)}
    ${wash('M5 37.6v-12h5v12zM11 37.6v-17h4.4v17zM27 37.6v-14h4v14z', '#8fa3b8', 0.85)}
    ${wash('M32.6 37.6v-21.4l2-4.4l2 4.4v21.4z', '#6d849c', 0.9)}${wash('M38 37.6v-27q2-3.6 3.6 0v27z', '#55708c', 0.9)}
    ${ink('M20 37.6l2.2-9M24.4 37.6l-2.2-9M22.2 23v-6.6M22.2 13v-6.4', 0.9, '#4a5a78')}
    ${wash(circ(22.2, 25.6, 3.2), CRIMSON, 0.9)}${wash(circ(22.2, 14.8, 2.1), CRIMSON, 0.9)}
    ${ink('M33.6 19h2M33.6 23h2M33.6 27h2M39 15h1.6M39 19h1.6M39 23h1.6', 0.5, PAPER, 0.7)}`,

  // La Grande Muraille sur ses crêtes (carte de la série)
  muraille: `${bg(JADE2)}
    ${wash('M3 40l9-12l8 6l10-14l9 9l6-5v21H3z', JADE, 0.55)}${wash('M3 44l10-6l10 4l12-8l10 5v10H3z', '#8fa48a', 0.6)}
    ${washS('M3 33l7-4l6 3l7-9l7 4l6-8l9 2', '#c9a06a', 4.6, 0.9)}${ink('M3 33l7-4l6 3l7-9l7 4l6-8l9 2', 1.2, '#7a4a28')}
    ${ink('M4.6 31.6v-2.4h2v2.2M12.6 28.4v-2.4h2v2.2M18.4 30.4v-2.4h2v2.2M25 22.4v-2.4h2v2.2M31.6 25.6v-2.4h2v2.2M38.6 19.6v-2.4h2v2.2', 0.8, '#7a4a28')}
    ${wash('M21 23.6h6v-6h-6z', '#b98a5c', 0.95)}${blot('M19.8 17.8l4.2-3.4l4.2 3.4z', '#5a3a24', 0.9)}
    ${wash('M40 17.6h5v-5h-5z', '#b98a5c', 0.95)}${blot('M39 12.8l3.5-2.8l3.5 2.8z', '#5a3a24', 0.9)}
    ${ink('M8 12q2-1.6 4 0q2-1.6 4 0', 0.8, INK, 0.6)}`,

  /* ---------- Mythologie ---------- */

  // Pangu sépare le ciel et la terre
  pangu: `${wash('M3.4 22q20.6-22 41.2 0z', INDIGO2, 0.75)}${wash('M3.4 29q20.6 20 41.2 0z', OCHRE, 0.7)}
    ${ink('M3.4 22q20.6-22 41.2 0M3.4 29q20.6 20 41.2 0', 0.6, INK, 0.5)}${stars([[12, 16], [18, 11], [33, 12], [38, 17]])}
    ${ink('M24 21.6v7.6', 3, SKIN2)}${ink('M24 22l-8-8.6M24 22l8-8.6', 2, SKIN2)}${ink('M24 29l-5.4 7.4M24 29l5.4 7.4', 2.2, SKIN2)}
    ${ink('M24 22l-8-8.6M24 22l8-8.6M24 29l-5.4 7.4M24 29l5.4 7.4', 0.5, '#8a5a3a', 0.6)}
    ${head(24, 17.6, 3.2)}${ink('M21 15q-2-2-1.4-4M27 15q2-2 1.4-4', 0.7, INK)}
    ${leaf(20.4, 28.6, 20, 4.4, LEAF)}${leaf(24.4, 29.6, -30, 4.4, JADE)}
    ${ink('M33 12.4l4-4.2', 1.2, BROWN)}${blot('M36 6.4l3.4 3.6l-2.4 1.4l-2.6-3z', '#5d574e', 0.9)}`,

  // Nüwa répare le ciel avec des pierres de cinq couleurs
  nuwa: `${bg(PINK2)}
    ${ink('M8 9l5 3l3-3l5 4l4-3', 1, INK, 0.8)}
    ${[[10, 8, VERM], [15, 11.6, OCHRE], [20.6, 10.6, JADE], [26, 9.4, INDIGO], [31, 7.6, PAPER]].map(([x, y, c]) => `${wash(circ(x, y, 2), c, 0.95)}${ink(circ(x, y, 2), 0.35, INK, 0.5)}`).join('')}
    ${washS('M25 30q11 3 8 9t-13 3q-6-2-2-6q3-2 6 0', JADE, 4.2, 0.92)}${ink('M28 31.4l1 1M32 34l1 1M30 40l-1 1M22 41l1 1', 0.6, LEAF)}
    ${wash('M20 21q5-3 10 0l1 9.4h-12z', PINK, 0.92)}${ink('M20 21q5-3 10 0l1 9.4h-12z', 0.45, CRIMSON, 0.7)}
    ${ink('M21 22l-5-8M29 22l2-6', 1.6, SKIN2)}${wash(circ(15.6, 12.6, 1.8), GOLD, 0.95)}
    ${head(25, 17, 3.4)}${blot(circ(25, 12.6, 2), INK)}`,

  // Houyi abat les soleils
  houyi: `${bg(OCHRE2)}
    ${wash(circ(38, 10, 5), VERM, 0.9)}${wash(circ(30, 6.4, 2.6), VERM2, 0.5, false)}${wash(circ(43, 20, 2.4), VERM2, 0.5, false)}
    ${blot('M29 17l2.4-1.4l1 1.4l-1.6 2l-1.6-.6z', INK, 0.85)}${ink('M30.4 19.4v1.6M31.4 19.4l.4 1.6M29.6 19.2l-.4 1.4', 0.4, INK)}
    ${ink('M15 14q13 2 15 15', 1.3, BROWN)}${ink('M15 14l15 15', 0.4, INK, 0.8)}${ink('M21 23l14-11', 0.7, INK)}${blot('M35 12l-2.4.4l1 1.6z', INK)}
    ${wash('M11 30q4-4 9-2l2 13h-12z', INDIGO, 0.92)}${ink('M18 29l3-5M13 30l-2-6', 1.6, SKIN2)}
    ${head(15.4, 24.6, 3.2)}${ink('M10 41h13', 1, INK, 0.6)}`,

  // Chang'e s'envole vers la lune
  change: `${wash(circ(24, 25, 21.5), NIGHT, 0.75, false)}${stars([[8, 14], [14, 9], [40, 33], [37, 40], [10, 30]])}
    ${wash(circ(30, 16, 11), '#f3ecd2', 0.96)}${wash(circ(26, 13, 2.2) + circ(34, 19, 1.6), '#dcd2b4', 0.8, false)}
    ${wash('M31 20q1-3 3-2q2-2 2 1q1 2-1 3h-3q-1 0-1-2z', '#cfc6a8', 0.9, false)}
    ${washS('M16 34q-6 4-10 2M18 36q-5 6-11 6', PINK2, 1.4, 0.95)}
    ${wash('M14 26q4-3 7 1l-3 9q-4 1-6-1z', PINK, 0.92)}${ink('M14 26q4-3 7 1l-3 9q-4 1-6-1z', 0.45, CRIMSON, 0.7)}
    ${ink('M20 27l4-4M15 27l-3-3', 1.3, SKIN)}${head(17.2, 22.6, 2.8)}${blot(circ(17.6, 19.4, 1.6), INK)}`,

  // Le Bouvier et la Tisserande : le pont de pies sur la Voie lactée
  qixi: `${wash(circ(24, 25, 21.5), NIGHT, 0.72, false)}
    ${washS('M6 40Q22 26 42 10', PAPER, 7, 0.4)}${stars([[10, 34], [18, 30], [27, 22], [35, 16], [14, 38], [31, 18], [39, 13]])}
    ${[[14, 25], [19, 21.4], [24.6, 19.6], [30, 20.4], [35, 23.6]].map(([x, y]) => `${blot(`M${x - 3} ${y}q2-2.6 5-1.6q1.6.6 1 1.6q-3 1.4-6 0z`, INK, 0.95)}${wash(ell(x, y - 0.3, 1.4, 0.6), PAPER, 0.95, false)}${ink(`M${x - 3} ${y}l-2 1`, 0.8, INDIGO)}`).join('')}
    ${head(9, 30, 2)}${wash('M7 32.4h4l1 6h-6z', INDIGO2, 0.95)}
    ${head(39, 29.4, 2)}${wash('M37 31.6h4l1 6h-6z', PINK, 0.95)}
    <circle cx="9" cy="24" r="1" fill="#fff6cf"/><circle cx="39" cy="23.4" r="1" fill="#fff6cf"/>`,

  // Le Roi singe, Sun Wukong
  wukong: `${bg(OCHRE2)}
    ${wash(`${ell(14, 40, 9, 3.6)}${ell(24, 41, 10, 4)}${ell(34, 40, 8, 3.4)}`, PAPER, 0.95)}${ink('M7 40q4 3 9 0M20 42q4 2 8 0M31 40q3 2 6 0', 0.6, INDIGO2)}
    ${ink('M7 41L41 7', 2.4, GOLD)}${ink('M7 41l2.6-2.6M38.4 9.6L41 7', 2.6, VERM)}
    ${wash('M16 33q0-6 8-6.4q8 .4 8 6.4l-1 6h-14z', VERM, 0.9)}${wash('M19 31.6q5 2 10 0l-.4 2.4q-4.6 1.6-9.2 0z', GOLD, 0.9)}
    ${wash(circ(24, 19, 8.4), '#b98a55', 0.94)}${wash('M24 27q-6.4-.4-6.4-6q0-4 3.2-4.4q1.6 1.4 3.2 0q1.6 1.4 3.2 0q3.2.4 3.2 4.4q0 5.6-6.4 6z', '#f2c9a0', 0.96)}
    ${wash(circ(15.4, 19.4, 2.4) + circ(32.6, 19.4, 2.4), '#b98a55', 0.94)}
    ${ink('M15.8 14q8.2-4 16.4 0', 1.6, GOLD)}${blot(circ(21.4, 20.6, 0.9) + circ(26.6, 20.6, 0.9), INK)}
    ${ink('M22 24q2 1.4 4 0M23 22.6h2', 0.6, '#6a3a1a')}`,

  // Yu le Grand dompte les eaux
  yu: `${bg(JADE2)}${waves(34)}${waves(39.4, INDIGO2)}
    ${ink('M33 9l-4 26', 1.3, BROWN)}${blot('M31.6 33l4 1.4l-.4 4.6l-4.6-1.6z', '#5d574e', 0.9)}
    ${wash('M15 24q5-3 9 0l1 11h-11z', '#8a6a4a', 0.92)}${ink('M23 25l8-6M16 26l-3 5', 1.6, SKIN2)}
    ${head(19.4, 20, 3)}${wash('M13 18.4q6.4-6 13 0z', '#d9b56a', 0.95)}${ink('M13 18.4q6.4-6 13 0z', 0.45, BROWN, 0.8)}`,

  // Jingwei veut combler la mer
  jingwei: `${bg(INDIGO2)}${waves(33)}${waves(38.6, INDIGO2)}
    ${blot('M18 18q-6-9-12-9q4 6 10 11z', '#3a3640', 0.9)}${blot('M21 17q2-11 9-13q-1 8-6 14z', '#4a4650', 0.88)}
    ${blot('M14 21q8-5 17-3q2 1 1 3q-8 3-18 1z', '#3a3640', 0.94)}${blot('M14.6 21l-6 1.6l5 1.4z', '#3a3640', 0.9)}
    ${wash(circ(32.4, 18.6, 2.5), '#3a3640', 0.94)}${ink('M31 17q1.6-1.2 3 0', 0.8, OCHRE)}${blot(circ(33.2, 18.2, 0.5), PAPER)}
    ${blot('M34.6 18.8l3.6 1l-3.6 1z', PAPER, 0.95)}${ink('M37.6 19.8l5 1.6M39.6 20.4l1.6-1.6M40.6 20.8l1 1.4', 0.7, BROWN)}
    ${ink('M22 22.6l-1 2.6M25 22.6l.4 2.6', 0.8, VERM)}${wash(circ(26, 28, 1.3), '#8d877c', 0.95)}${ink('M26 25v1.4', 0.4, INK, 0.5)}`,

  // Kuafu court après le soleil
  kuafu: `${bg(OCHRE2)}${wash(circ(38, 12, 6), VERM, 0.85)}${wash(circ(38, 12, 9), VERM2, 0.22, false)}
    ${ink('M4 43h40', 0.8, BROWN, 0.5)}
    ${ink('M20 22l2 9', 3.4, '#8a6a4a')}${ink('M22 31l-7 11M22 31l8 6l1 6', 2.2, SKIN2)}${ink('M21 23l-8 3M21 23l9-5', 1.8, SKIN2)}
    ${wash('M17 22q4-2 7 0l-1 9q-3 1-5 0z', '#8a6a4a', 0.92)}${ink('M30 18l3 24', 1, BROWN)}${head(19, 18, 3.2)}${ink('M16 15q-3-1-5 1M17 14q-2-3-5-2', 0.7, INK)}
    ${blossom(8, 36, 3.4)}${blossom(11, 40, 2.6, PINK2)}${ink('M4 43l5-6l3 4', 1, BROWN)}`,

  // La légende du Serpent blanc
  serpentblanc: `${bg(INDIGO2)}${ink('M8 8l-2 5M14 6l-2 5M36 7l-2 5M42 12l-2 5M10 18l-2 5', 0.5, INDIGO, 0.6)}
    ${wash('M8 20q16-14 32 0z', PINK, 0.9)}${ink('M8 20q16-14 32 0M24 9v11M16 13l8 7M32 13l-8 7M12 16l12 4M36 16l-12 4', 0.45, CRIMSON, 0.75)}
    ${ink('M24 20v12q0 2-2 2', 1, BROWN)}
    ${wash(ell(24, 42.6, 15, 2), INDIGO, 0.25, false)}
    ${washS('M11 40q-4-4 2-6q8-2 14 0t10 4q-2 4-10 3q-6-1-10 1', '#8d877c', 5, 0.9)}${washS('M11 40q-4-4 2-6q8-2 14 0t10 4q-2 4-10 3q-6-1-10 1', '#fbf8f0', 3.6, 1)}
    ${ink('M14 35l1 1M19 34.4l1 1M24 34.6l1 1M30 36.4l.6 1.2', 0.5, '#b4ad9f')}
    ${wash(ell(36, 37.4, 3, 2), '#fbf8f0', 1)}${ink(ell(36, 37.4, 3, 2), 0.5, '#8d877c', 0.9)}${blot(circ(37, 36.8, 0.6), VERM)}${ink('M39 37.6l2 .4M41 38l1-.8M41 38l1 .6', 0.5, VERM)}`,

  // Nian, le monstre qui craint le rouge et le bruit
  nian: `${bg(PINK2)}
    ${ink('M12 14l-4-7M22 12l1-8', 1.6, '#3a3640')}
    ${wash('M8 32q-2-16 12-18q12 1 12 15q-2 9-12 9q-8 0-12-6z', '#5b6f8a', 0.94)}${ink('M8 32q-2-16 12-18q12 1 12 15q-2 9-12 9q-8 0-12-6z', 0.6, '#2c3a4e', 0.8)}
    ${wash(circ(14, 23, 2.6) + circ(24, 22, 2.6), GOLD, 0.95)}${blot(circ(14.6, 23.4, 1) + circ(24.6, 22.4, 1), INK)}
    ${wash('M12 32q7 4 14 0q-1 4-7 4q-6 0-7-4z', PAPER, 0.95)}${ink('M12 32q7 4 14 0M15 33l1 2M19 34v2M23 33l-1 2', 0.5, '#2c3a4e', 0.8)}
    ${ink('M38 4v36', 0.6, BROWN)}${[8, 13, 18, 23, 28, 33].map((y, i) => `${wash(R(i % 2 ? 38 : 34.6, y, 3.4, 4.4), VERM, 0.95)}${ink(`M${i % 2 ? 39.7 : 36.3} ${y + 1.2}h1`, 0.5, GOLD)}`).join('')}
    ${ink('M36 40l-3 4M38 41v4M40 40l3 4M34 42l-3 1M42 42l3 1', 0.8, OCHRE)}${wash(circ(38, 41, 1.6), GOLD, 0.9, false)}`,

  // Les Huit Immortels traversent la mer, chacun avec son objet magique
  baxian: `${bg(JADE2)}${waves(31)}${waves(37, INDIGO2)}
    ${wash('M14 28q-5 0-5-5q0-4 4-5q-2-2 0-5q3-2 5 0q2 3 0 5q4 1 4 5q0 5-5 5z', '#d9a24a', 0.94)}${ink('M14 28q-5 0-5-5q0-4 4-5q-2-2 0-5q3-2 5 0q2 3 0 5q4 1 4 5q0 5-5 5z', 0.5, BROWN, 0.8)}
    ${ink('M13 18h4', 1, VERM)}${washS('M17 18q4 1 5 4', VERM, 0.9)}
    ${wash('M30 9q8-3 11 4q-2 7-10 9q-4-6-1-13z', '#cfb37a', 0.92)}${ink('M31 22q2-7 9-10M33 21l3-6M31.6 15l4-3', 0.5, BROWN, 0.8)}${ink('M31 22l-3 6', 1.4, BROWN)}
    ${ink('M20 34l14-6', 1.6, JADE)}${ink('M23 32.6l.6 0M26 31.4h.6M29 30.2h.6', 0.8, LEAF)}`,
};

/* ---------- Superstitions ---------- */

const GREY = '#8d877c', PORC = '#fbfaf6';
const digit = (t, x, y, size, c = INK) => `<text x="${x}" y="${y}" font-family="Lora, Georgia, serif" font-weight="700" font-size="${size}" text-anchor="middle" fill="${c}">${t}</text>`;
const turn = (a, x, y, inner) => `<g transform="rotate(${a} ${x} ${y})">${inner}</g>`;
// Un trigramme du yi jing (1 = trait plein, 0 = trait brisé), posé sur un côté du miroir bagua
const trigram = (bits, a) => turn(a, 24, 24, bits.map((b, i) => ink(b ? `M20.6 ${9.6 + i * 1.7}h6.8` : `M20.6 ${9.6 + i * 1.7}h2.8M24.6 ${9.6 + i * 1.7}h2.8`, 0.9, GOLD)).join(''));
const lotusLamp = (x, y) => `${wash(circ(x, y - 4.4, 4.6), '#ffd98a', 0.3, false)}${wash(ell(x, y - 4.2, 1, 1.9), '#ffcf5a', 0.95, false)}
  ${wash(`M${x - 5.4} ${y}q.6-3.6 3-3.2q.6-2.8 2.4-3.4q1.8.6 2.4 3.4q2.4-.4 3 3.2z`, PINK, 0.92)}${ink(`M${x - 5.4} ${y}h10.8M${x - 2.4} ${y - 3.2}l.4 3.2M${x + 2.4} ${y - 3.2}l-.4 3.2`, 0.4, CRIMSON, 0.7)}
  ${wash(ell(x, y + 1.6, 4.4, 0.8), '#ffd98a', 0.25, false)}`;

Object.assign(RECITS, {
  // Le 4 : l'ascenseur qui saute le 4e étage
  quatre: `${bg(INDIGO2)}
    ${wash('M15 6h18q3 0 3 3v31q0 3-3 3H15q-3 0-3-3V9q0-3 3-3z', '#cfc8ba', 0.95)}${ink('M15 6h18q3 0 3 3v31q0 3-3 3H15q-3 0-3-3V9q0-3 3-3z', 0.6, BROWN, 0.7)}
    ${[[19, 14, '5'], [29, 14, '6'], [19, 24, '3'], [29, 24, '4'], [19, 34, '1'], [29, 34, '2']].map(([x, y, t]) => `${wash(circ(x, y, 3.8), PAPER, 0.95)}${ink(circ(x, y, 3.8), 0.5, GREY, 0.9)}${digit(t, x, y + 1.9, 5.4, t === '4' ? GREY : INK)}`).join('')}
    ${ink(circ(29, 24, 4.9), 1, VERM, 0.95)}${ink('M25.6 20.6l6.8 6.8', 1.2, VERM, 0.95)}`,

  // Le 8 : le chiffre de la fortune et les pièces
  huit: `${bg(OCHRE2)}
    ${wash(circ(24, 20, 13), VERM, 0.92)}${ink(circ(24, 20, 11), 0.6, GOLD, 0.9)}${hanzi('八', 24, 27.4, 19, '#f3d27a')}
    ${coin(13, 39, 4.4, GOLD)}${coin(22, 41.4, 4.4, GOLD)}${coin(31, 40.4, 4.4, GOLD)}${coin(38.6, 36.4, 3.6, GOLD)}`,

  // Le 6, le 9 et le 520 : un cœur
  neuf: `${bg(PINK2)}
    ${wash('M24 41C14 34 7 27 7 19c0-6 4-10 9-10c4 0 6.5 2.2 8 5c1.5-2.8 4-5 8-5c5 0 9 4 9 10c0 8-7 15-17 22z', CRIMSON, 0.9)}
    ${washS('M12.4 15.6q1.6-2.6 4.4-2.6', PAPER, 1.6, 0.6)}${digit('520', 24, 27.4, 10.6, PAPER)}
    ${ink('M24 41C14 34 7 27 7 19c0-6 4-10 9-10c4 0 6.5 2.2 8 5c1.5-2.8 4-5 8-5c5 0 9 4 9 10c0 8-7 15-17 22z', 0.6, '#8a2236', 0.7)}
    ${blossom(39, 9.4, 3, PINK)}${blossom(9.4, 38, 2.6, PINK)}`,

  // Le rouge : une enveloppe rouge et un nœud porte-bonheur
  rouge: `${bg(PINK2)}
    ${turn(-8, 22, 25, `${wash('M13 9h18q2 0 2 2v28q0 2-2 2H13q-2 0-2-2V11q0-2 2-2z', VERM, 0.92)}${wash('M11 11q0-2 2-2h18q2 0 2 2v5q-5 3.4-11 3.4T11 16z', '#a8301c', 0.88)}
      ${coin(22, 19.4, 3.6, GOLD)}${hanzi('福', 22, 36, 10, '#f3d27a')}${ink('M13 9h18q2 0 2 2v28q0 2-2 2H13q-2 0-2-2V11q0-2 2-2z', 0.6, '#7a1c12', 0.7)}`)}
    ${ink('M38 5v7', 0.6, BROWN)}${wash('M38 11.6l3.6 3.6l-3.6 3.6l-3.6-3.6z', VERM, 0.95)}${ink('M38 12.6l2.6 2.6l-2.6 2.6l-2.6-2.6z', 0.4, GOLD)}
    ${ink('M38 18.8v3', 0.8, VERM)}${ink('M36.8 21.8l-.6 10M38 21.8v11M39.2 21.8l.6 10', 0.6, VERM, 0.9)}`,

  // Le blanc du deuil : le chrysanthème blanc
  blanc: `${bg(INDIGO2, 0.5)}
    ${ink('M24 44q-1-9 1-17', 1.3, LEAF)}${leaf(24.2, 38, -150, 9, JADE)}${leaf(24.6, 33, -28, 8, JADE)}
    ${Array.from({ length: 16 }, (_, k) => turn(k * 22.5, 24, 19, `${wash(ell(24, 11.6, 1.9, 6.4), PORC, 0.97)}${ink(ell(24, 11.6, 1.9, 6.4), 0.3, GREY, 0.7)}`)).join('')}
    ${Array.from({ length: 10 }, (_, k) => turn(k * 36 + 18, 24, 19, `${wash(ell(24, 15, 1.5, 4), '#f1efe8', 0.97)}${ink(ell(24, 15, 1.5, 4), 0.3, GREY, 0.6)}`)).join('')}
    ${wash(circ(24, 19, 2.4), '#e9dca8', 0.95)}`,

  // L'horloge : un réveil avec un nœud de cadeau
  horloge: `${bg(OCHRE2)}${ground()}
    ${ink('M15 39l-3.4 4.6M33 39l3.4 4.6', 1.6, BROWN)}
    ${wash(circ(15, 12.4, 4.2), GOLD, 0.92)}${wash(circ(33, 12.4, 4.2), GOLD, 0.92)}
    ${wash(circ(24, 27, 13.4), INDIGO, 0.92)}${wash(circ(24, 27, 10.6), PAPER, 0.97)}${ink(circ(24, 27, 10.6), 0.6, BROWN, 0.8)}
    ${Array.from({ length: 12 }, (_, k) => turn(k * 30, 24, 27, ink(k % 3 ? 'M24 17.6v.9' : 'M24 17.4v1.8', k % 3 ? 0.5 : 0.8))).join('')}
    ${ink('M24 27v-6.6M24 27l4.6 2.8', 1.1)}<circle cx="24" cy="27" r=".9" fill="${INK}"/>
    ${wash('M24 13c-3-5-9-5-8-1.6c.8 2.4 5 2.4 8 1.6zM24 13c3-5 9-5 8-1.6c-.8 2.4-5 2.4-8 1.6z', VERM, 0.95)}${ink('M24 13l-3 5M24 13l3 5', 1, VERM)}${wash(circ(24, 13, 1.4), '#a8301c', 0.95, false)}`,

  // La poire coupée en deux et le parapluie
  poire: `${bg(JADE2)}${ground(JADE)}
    ${wash('M18 15c-3 0-4 3-4 6c0 3-6 6-6 12c0 6 5 9.6 10 9.6z', '#e2c95a', 0.94)}${wash('M18 23c-2 4-5 6-5 11c0 4 3 7 5 7.6z', '#f6edc4', 0.9, false)}
    ${ink('M18 15c-3 0-4 3-4 6c0 3-6 6-6 12c0 6 5 9.6 10 9.6', 0.6, BROWN, 0.8)}${ink('M18 15c0-3 1-5 3-6', 1.1, BROWN)}${wash('M19.6 10c3-3 7-3 8.4-1c-3 2.4-6 2.4-8.4 1z', JADE, 0.9)}
    ${turn(10, 23, 30, `${wash('M23 15c3 0 4 3 4 6c0 3 6 6 6 12c0 6-5 9.6-10 9.6z', '#e2c95a', 0.94)}${wash('M23 23c2 4 5 6 5 11c0 4-3 7-5 7.6z', '#f6edc4', 0.9, false)}${ink('M23 15c3 0 4 3 4 6c0 3 6 6 6 12c0 6-5 9.6-10 9.6', 0.6, BROWN, 0.8)}
      ${blot(ell(25, 33, 0.7, 1.3), BROWN)}${blot(ell(25.4, 36.4, 0.7, 1.3), BROWN)}`)}
    ${blot(ell(16.4, 33, 0.7, 1.3), BROWN)}${blot(ell(16, 36.4, 0.7, 1.3), BROWN)}
    ${wash('M30 15.4q7-11 14 0q-1.6-1.4-3.4 0q-1.8-1.4-3.6 0q-1.8-1.4-3.6 0q-1.8-1.4-3.4 0z', VERM2, 0.9)}${ink('M30 15.4q7-11 14 0M37 7v8.4M33.4 9.6l1 5.8M40.6 9.6l-1 5.8', 0.45, '#7a1c12', 0.75)}
    ${ink('M37 15v10q0 2-1.6 2', 0.9, BROWN)}`,

  // Le chapeau vert
  chapeauvert: `${bg(OCHRE2)}${ground(JADE)}
    ${wash(ell(24, 33, 17, 4.6), '#3f6a4c', 0.94)}${wash('M13 33c0-12 4-19 11-19s11 7 11 19c-4 1.6-18 1.6-22 0z', JADE, 0.94)}
    ${wash('M13.4 29.4c5 1.4 16 1.4 21.2 0l.2 3.4c-5 1.4-16.6 1.4-21.6 0z', LEAF, 0.92)}
    ${washS('M18 18q3-3 6-3', '#a9c4a4', 1.4, 0.7)}${ink('M24 14.4c-.8 1.6-.8 3.6 0 5', 0.6, LEAF, 0.7)}
    ${ink('M13 33c0-12 4-19 11-19s11 7 11 19', 0.6, LEAF, 0.8)}${ink(ell(24, 33, 17, 4.6), 0.5, '#2a4434', 0.7)}`,

  // Les baguettes plantées dans le riz, comme des bâtonnets d'encens
  baguettesriz: `${bg(INDIGO2, 0.4)}
    ${ink('M21 9q-2-2 0-4q2-2 0-4M27 10q2-2 0-4q-2-2 0-4', 0.6, GREY, 0.7)}
    ${ink('M21 26V11', 1.6, BROWN)}${ink('M27 26V12', 1.6, BROWN)}
    ${wash(ell(24, 43.4, 13, 1.8), INK, 0.12, false)}
    ${wash('M7 27h34c0 9-7 16-17 16S7 36 7 27z', PAPER, 1)}${ink('M7 27c0 9 7 16 17 16s17-7 17-16', 0.8)}${ink('M10 32q7 3.4 14 0t14 0', 0.7, INDIGO, 0.85)}${ink('M14 37.4q5 2 10 0t10 0', 0.5, INDIGO, 0.7)}
    ${wash('M8 27c3-6 9-8 16-8s13 2 16 8z', PORC, 1)}${[[13, 24], [18, 22], [24, 21], [30, 22], [35, 24.4], [21, 25], [28, 25]].map(([x, y]) => ink(`M${x} ${y}q1.1-.8 2 0`, 0.5, '#c8bfb2')).join('')}
    ${ink(ell(24, 27, 17, 2), 0.5, '#b8a998')}`,

  // Le poisson entier du réveillon
  poisson: `${bg(PINK2)}
    ${wash(ell(24, 31, 20, 8.4), PORC, 1)}${ink(ell(24, 31, 20, 8.4), 0.6, GREY, 0.8)}${ink(ell(24, 31, 17, 6.4), 0.5, INDIGO, 0.6)}
    ${wash('M9 29c6-7 18-8 25-2l6-5c-1 4-1 8 0 11l-6-4c-7 6-19 5-25 0z', VERM2, 0.92)}${wash('M15 25.6c4-2 9-2 13-.4c-3 2-8 2.6-13 .4z', VERM, 0.6, false)}
    ${ink('M9 29c6-7 18-8 25-2l6-5c-1 4-1 8 0 11l-6-4c-7 6-19 5-25 0z', 0.6, '#8a2a1e', 0.8)}<circle cx="13.4" cy="28" r=".9" fill="${INK}"/>
    ${ink('M18 28q1.4 1.4 0 2.8M22 27.6q1.4 1.6 0 3.2M26 27.6q1.4 1.6 0 3.2', 0.4, '#8a2a1e', 0.7)}
    ${ink('M17 24.4q4-2.4 8 0M21 23q3-1.6 6 .4', 0.9, JADE)}${ink('M24 33.4q-1 3.4 2 4.6', 0.5, '#8a2a1e', 0.6)}`,

  // Les nouilles de longue vie
  nouilleslongues: `${bg(OCHRE2)}
    ${ink('M42 5L27.4 19.6', 1.4, BROWN)}${ink('M45 8.4L29.6 21', 1.4, BROWN)}
    ${ink('M28 19.6q-4 4-.6 7q3 3-1 6M29.4 20.4q-1.6 5 1.6 7.4q2.6 2-.4 5.6M27 19.4q-5 2.6-3.4 7q1.6 3.6-2.4 5.4', 1, '#d9b04e')}
    ${wash(ell(24, 43.4, 14, 1.8), INK, 0.12, false)}
    ${wash('M6 29h36c0 8-8 14-18 14S6 37 6 29z', VERM, 0.92)}${ink('M6 29c0 8 8 14 18 14s18-6 18-14', 0.7, '#7a1c12', 0.8)}${ink('M10 34q7 3 14 0t14 0', 0.7, GOLD, 0.9)}
    ${wash(ell(24, 29, 18, 3.4), '#e8c37a', 0.95, false)}${ink('M10 28.4q4 2.4 8 0t8 0t8 0t6 0M12 30.4q4 1.6 8 0t8 0t8 0', 0.6, '#b8892e')}
    ${wash(circ(14, 28, 2.2), JADE2, 0.9, false)}${wash(ell(33, 28.4, 2.6, 1.4), '#f0a08c', 0.9, false)}`,

  // Le 福 collé à l'envers
  fuenvers: `${bg(PINK2, 0.3)}
    ${wash('M24 3.6l20 21.4l-20 21.4l-20-21.4z', VERM, 0.94)}${ink('M24 7.6l16.2 17.4l-16.2 17.4l-16.2-17.4z', 0.6, GOLD, 0.9)}
    ${turn(180, 24, 25, hanzi('福', 24, 30.8, 16, INK))}`,

  // Les tabous du Nouvel An : un bol brisé (碎碎平安)
  nouvelan: `${bg(PINK2)}${ground(VERM, 0.18)}
    ${wash('M8 23h15.4l-2 4l3 4l-2.4 10C14 40 8 33 8 23z', PORC, 1)}${ink('M8 23c0 10 6 17 14 18', 0.8)}${ink('M10 29q6 3 11 1M13 35q4 2 8 1', 0.7, INDIGO, 0.8)}${ink('M8 23h15.4l-2 4l3 4l-2.4 10', 0.5, GREY, 0.9)}
    ${turn(12, 30, 32, `${wash('M24.4 23H40c0 10-6 17-14.6 18l2.4-10l-3-4z', PORC, 1)}${ink('M40 23c0 10-6 17-14.6 18', 0.8)}${ink('M28 30q6 1 10-2M28 36q4 0 7-2', 0.7, INDIGO, 0.8)}${ink('M24.4 23H40M25.4 41l2.4-10l-3-4l2-4', 0.5, GREY, 0.9)}`)}
    ${wash('M22 43l2-2l1.6 2.2z', PORC, 1)}${wash('M30 44l1.4-1.6l1.4 1.8z', PORC, 1)}
    ${[[12, 12], [24, 8], [36, 12]].map(([x, y]) => ink(`M${x} ${y - 3}v6M${x - 3} ${y}h6M${x - 1.8} ${y - 1.8}l3.6 3.6M${x + 1.8} ${y - 1.8}l-3.6 3.6`, 0.6, GOLD)).join('')}`,

  // L'année de son signe : les chaussettes rouges
  benming: `${bg(OCHRE2)}
    ${turn(-6, 30, 24, `${wash('M24 7h9v18q0 3 3 4.4l4.6 2.2q3 1.6 2 4.6q-1 2.6-4 2.6h-7q-7.6 0-7.6-8z', VERM, 0.92)}${wash('M24 7h9v4.4h-9z', '#a8301c', 0.95)}${ink('M24 9.2h9', 0.6, GOLD)}${ink('M24 7h9v18q0 3 3 4.4l4.6 2.2q3 1.6 2 4.6q-1 2.6-4 2.6h-7q-7.6 0-7.6-8z', 0.5, '#7a1c12', 0.7)}`)}
    ${turn(6, 16, 26, `${wash('M9 10h9v18q0 3 3 4.4l4.6 2.2q3 1.6 2 4.6q-1 2.6-4 2.6h-7q-7.6 0-7.6-8z', VERM2, 0.94)}${wash('M9 10h9v4.4H9z', VERM, 0.95)}${ink('M9 12.2h9', 0.6, GOLD)}${hanzi('福', 13.6, 26, 6, GOLD)}${ink('M9 10h9v18q0 3 3 4.4l4.6 2.2q3 1.6 2 4.6q-1 2.6-4 2.6h-7q-7.6 0-7.6-8z', 0.5, '#7a1c12', 0.7)}`)}`,

  // Le fengshui : le miroir bagua au-dessus de la porte
  miroir: `${bg(JADE2)}
    ${ink('M24 2.6v4', 0.7, BROWN)}
    ${wash('M17 7.6h14l9.8 9.8v14l-9.8 9.8H17l-9.8-9.8v-14z', VERM, 0.94)}${ink('M17 7.6h14l9.8 9.8v14l-9.8 9.8H17l-9.8-9.8v-14z', 0.6, '#7a1c12', 0.8)}
    ${[[1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1], [1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0]].map((b, k) => trigram(b, k * 45)).join('')}
    ${wash(circ(24, 24, 6.6), '#dfe9ee', 0.98)}${ink(circ(24, 24, 6.6), 0.8, GOLD)}${washS('M20.6 21.4q1.4-2.4 4-2.8', PAPER, 1.4, 0.95)}`,

  // Le mois des fantômes : lanternes-lotus sur l'eau et un petit esprit
  fantomes: `${wash(circ(24, 25, 21.5), NIGHT, 0.75, false)}${stars([[9, 15], [15, 9], [38, 9], [42, 19]])}
    ${wash(circ(13, 14, 4.4), '#f3ecd2', 0.9)}
    ${wash('M25 20c0-6 3-10 6.4-10s6.4 4 6.4 10v6l-1.6-1.6l-1.6 1.6l-1.6-1.6l-1.6 1.6l-1.6-1.6l-1.6 1.6l-1.2-1.4z', '#eef2f6', 0.62)}
    <circle cx="29.6" cy="17.4" r=".8" fill="${NIGHT}"/><circle cx="33.4" cy="17.4" r=".8" fill="${NIGHT}"/>
    <clipPath id="sup-eau"><circle cx="24" cy="25" r="21.5"/></clipPath><g clip-path="url(#sup-eau)">${waves(33)}${waves(38.6, INDIGO2)}</g>${lotusLamp(15, 34)}${lotusLamp(33, 38.4)}`,

  // La pie (oiseau de la joie) sur une branche de prunier
  pie: `${bg(PINK2)}
    ${ink('M4 35q12-4 22-2.4t18-6M26 32.6q4-6 10-8', 1.6, BROWN)}${blossom(10, 33, 2.8)}${blossom(38, 22, 2.6)}${blossom(42, 27.6, 2.2, PINK2)}${blossom(20, 35.4, 2.2, PINK2)}
    <g transform="translate(26 28) scale(1.35) translate(-26 -28)">
    ${blot('M19 27l-9.6 4l.9 1.5l9.6-3.1z', '#2c3a5e', 0.95)}
    ${blot('M18 26c2-5 8-7 12-5c2 1 3 3 2 6c-2 4-8 5-13 3z', INK, 0.94)}${wash('M21 28c3 1 7 .4 9.6-2c.2 3-3 5.4-7 5.2z', PAPER, 0.97)}
    ${wash('M21 23.4q4-2 7-.6l-1 1.6q-3-.8-5.6.4z', PAPER, 0.85)}
    ${blot(circ(31.4, 20, 3.4), INK)}${blot('M34.4 19.4l3.4.8l-3.4 1z', INK)}<circle cx="32.4" cy="19.2" r=".6" fill="${PAPER}"/>
    ${ink('M25 31l-1 2.6M28 30.6l.4 2.6', 0.6, INK)}</g>`,

  // L'œil qui saute : à gauche la richesse, à droite les ennuis
  paupiere: `${bg(OCHRE2)}
    ${ink('M14 15l-2-3.4M24 12.6V8.6M34 15l2-3.4', 0.9, INK, 0.8)}
    ${wash('M9 26q15-13 30 0q-15 13-30 0z', PAPER, 0.98)}${wash(circ(24, 26, 5.6), '#8a5a3a', 0.95)}${blot(circ(24, 26, 2.6), INK)}<circle cx="25.6" cy="24.4" r="1.1" fill="${PAPER}"/>
    ${ink('M9 26q15-13 30 0q-15 13-30 0z', 0.8)}${ink('M13 21.6l-1.4-2M18 18.8l-.8-2.2M24 17.8v-2.2M30 18.8l.8-2.2M35 21.6l1.4-2', 0.6)}
    ${coin(11, 39.4, 4.4, GOLD)}
    ${wash('M31 40q-3.4 0-3.4-2.6q0-2.6 3-2.6q1-3 4.4-3q3.4 0 4.4 3q3 0 3 2.6q0 2.6-3.4 2.6z', GREY, 0.85)}${ink('M32 42.6l-.8 2M35.4 42.6l-.8 2M38.6 42.6l-.8 2', 0.6, INDIGO, 0.8)}`,
});

/* ---------- Cuisine chinoise : les plats des régions (js/cuisine.js) ---------- */

const SAUCE = '#b8452c', SOY = '#7a4423', GLAZE = '#a63e22', TOFU = '#f7efdc', CHICK = '#f0d49a', PORK = '#efc0ad', SHRIMP = '#f19a7f';
const GREEN = '#6f9a4e', CHILI = '#d2372a', CLAY = '#9a5a36', GOLDEN = '#e2a94a', NOODLE = '#f1dca0', BAMBOO = '#d9b47a';
// Assiette de porcelaine à bord bleu, vue de biais
const plate = (y = 30, rx = 19, ry = 9.5) => `${wash(ell(24, y + 1.6, rx - 1, ry - 1), INK, 0.12, false)}${wash(ell(24, y, rx, ry), PORC, 1)}${ink(ell(24, y, rx, ry), 0.6, GREY, 0.8)}${ink(ell(24, y, rx - 3, ry - 2.2), 0.5, INDIGO, 0.5)}`;
// Bol de porcelaine : le contenu se peint ensuite dans l'ouverture ell(24, y, 15.4, 4.2)
const bowl = (y = 26) => `${wash(ell(24, 43.2, 13, 1.8), INK, 0.14, false)}${wash(`M7 ${y}c0 10 7 17 17 17s17-7 17-17z`, PORC, 1)}${ink(`M7 ${y}c0 10 7 17 17 17s17-7 17-17`, 0.8)}
  ${ink(`M10.4 ${y + 7}q6.8 3 13.6 0t13.6 0`, 0.7, INDIGO, 0.85)}${ink(`M15 ${y + 12.6}q4.5 1.6 9 0t9 0`, 0.5, INDIGO, 0.7)}${wash(ell(24, y, 17, 5), '#efe9dc', 1)}${ink(ell(24, y, 17, 5), 0.6, GREY, 0.8)}`;
// Marmite en terre à deux anses
const pot = (y = 26, c = CLAY) => `${wash(ell(24, 43.2, 14, 1.8), INK, 0.14, false)}${wash(R(4.6, y - 0.6, 4.4, 2.8), c, 0.95)}${wash(R(39, y - 0.6, 4.4, 2.8), c, 0.95)}
  ${wash(`M8 ${y}c0 10 5 16.4 16 16.4s16-6.4 16-16.4z`, c, 0.95)}${ink(`M8 ${y}c0 10 5 16.4 16 16.4s16-6.4 16-16.4`, 0.7, '#5a3018', 0.85)}${ink(`M10.6 ${y + 6}q13.4 3.4 26.8 0`, 0.5, '#f0d4a2', 0.6)}
  ${wash(ell(24, y, 16, 4.6), '#6a3a20', 0.95)}`;
// Panier vapeur en bambou : les bouchées se posent dans ell(24, y, 15, 4.4)
const steamer = (y = 25) => `${wash(ell(24, 43.4, 15, 1.8), INK, 0.12, false)}${wash(`M7 ${y}v10c0 3 7.6 5.4 17 5.4s17-2.4 17-5.4v-10z`, BAMBOO, 0.96)}
  ${ink(`M7 ${y + 4}c0 3 7.6 5.4 17 5.4s17-2.4 17-5.4M7 ${y + 8}c0 3 7.6 5.4 17 5.4s17-2.4 17-5.4`, 0.6, '#8a6230', 0.8)}${ink(`M7 ${y}v10c0 3 7.6 5.4 17 5.4s17-2.4 17-5.4v-10`, 0.7, '#6a4a22')}
  ${wash(ell(24, y, 17, 5), '#c9a062', 0.96)}${wash(ell(24, y, 15, 4.2), '#e9e2c8', 1)}${ink(ell(24, y, 17, 5), 0.6, '#6a4a22', 0.9)}`;
const steam = (xs, y = 16) => xs.map(x => ink(`M${x} ${y}q-2-2 0-4q2-2 0-4`, 0.6, GREY, 0.6)).join('');
const cube = (x, y, w = 3.4, h = 2.6, c = TOFU, e = '#b59a6a') => `${wash(R(x, y, w, h), c, 0.98)}${ink(R(x, y, w, h), 0.35, e, 0.7)}`;
const bits = (pts, c = GREEN, w = 0.9) => ink(pts.map(([x, y]) => `M${x} ${y}l1.2-.6`).join(''), w, c);
const dots = (pts, c = INK, r = 0.35, o = 0.8) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`).join('');
const chili = (x, y, a = 0, c = CHILI) => turn(a, x, y, `${wash(`M${x - 2.4} ${y}q2.4-1.6 4.8 0q-2.4 1.6-4.8 0z`, c, 0.95)}${ink(`M${x + 2.4} ${y}l.9-.5`, 0.5, LEAF)}`);
const shrimp = (x, y, a = 0, c = SHRIMP) => turn(a, x, y, `${washS(`M${x - 2} ${y + 1}q-1-3 2-3.4q3-.2 3 2.6`, c, 2.2, 0.95)}${ink(`M${x - 1.4} ${y - 1.6}l.8.8M${x + .4} ${y - 2.2}l.2 1M${x + 2} ${y - 1.6}l-.6.8`, 0.4, '#b8553a', 0.8)}`);
const fish = (c, o = 0.95) => `${wash('M8 30c6-7 18-8 25-2l7-5c-1 4-1 8 0 11l-7-4c-7 6-19 5-25 0z', c, o)}${ink('M8 30c6-7 18-8 25-2l7-5c-1 4-1 8 0 11l-7-4c-7 6-19 5-25 0z', 0.55, BROWN, 0.7)}<circle cx="12.4" cy="29" r=".9" fill="${INK}"/>`;
const longPlate = (y = 32) => plate(y, 21, 8.4);

Object.assign(RECITS, {
  // Tofu mapo : sauce rouge, tofu blanc, ciboule et poivre
  mapo: `${bg(PINK2)}${steam([20, 28], 17)}${bowl(25)}
    ${wash(ell(24, 25.4, 15.4, 4.2), SAUCE, 0.95)}${wash(ell(19, 24.6, 5, 1.4), CHILI, 0.55, false)}
    ${[[12.6, 23.4], [17.4, 24.6], [22.4, 22.6], [27.4, 24.2], [32, 23], [20, 25.8], [29.4, 26]].map(([x, y]) => cube(x, y)).join('')}
    ${bits([[15.8, 23], [25.6, 26.4], [31, 25.4], [21.8, 22.4], [34.6, 25.6]])}${dots([[14, 26.4], [19.4, 23.4], [26.4, 23], [33.4, 26.4], [24, 27.6]])}`,

  // Poulet Gongbao : dés de poulet, cacahuètes, piments
  gongbao: `${bg(OCHRE2)}${plate(30)}${wash(ell(24, 30.4, 14, 6), SAUCE, 0.35, false)}
    ${[[13, 27], [18, 25.4], [24, 26.6], [29.6, 25.6], [15.6, 31], [21, 30], [27, 31.4], [32.4, 29.4]].map(([x, y]) => cube(x, y, 3.4, 2.8, CHICK, '#b9843f')).join('')}
    ${[[17, 28.6], [23, 33], [30.6, 32.6], [26.6, 28.6], [12.4, 30.6], [34.6, 27.4]].map(([x, y]) => `${wash(ell(x, y, 1.5, 1), '#b9773d', 0.95)}${ink(ell(x, y, 1.5, 1), 0.3, BROWN, 0.6)}`).join('')}
    ${chili(20.6, 27.6, -20)}${chili(29, 28, 25)}${chili(16, 33, 10)}${chili(34, 31.6, -30)}${bits([[23.4, 25.2], [19.4, 32.4], [31.6, 26.6], [13.6, 29.4]], GREEN, 1.2)}`,

  // Porc deux fois cuit : tranches recourbées, poireau, huile rouge
  huiguo: `${bg(JADE2)}${plate(30)}${wash(ell(24, 30.6, 14, 6.2), CHILI, 0.3, false)}
    ${[[11, 29, -10], [16, 26, 8], [22, 28.6, -6], [27, 25.6, 12], [31, 29.6, -14], [18, 32.4, 6], [25, 32.6, -4]].map(([x, y, a]) => turn(a, x, y, `${wash(`M${x} ${y}q3.4-3.6 7 0q-3.4 2-7 0z`, PORK, 0.97)}${ink(`M${x} ${y}q3.4-3.6 7 0`, 0.6, GLAZE, 0.8)}${ink(`M${x + 1} ${y - 0.6}q2.5-1.6 5 0`, 0.4, '#fff6ea', 0.8)}`)).join('')}
    ${[[14, 31.4, -30], [21, 26.4, 20], [29.4, 31, -25], [33.6, 27.4, 30], [20.6, 34, 15]].map(([x, y, a]) => turn(a, x, y, `${wash(ell(x, y, 2.8, 0.9), GREEN, 0.95)}${wash(ell(x - 1.4, y, 1.2, 0.8), '#e3ecc6', 0.95)}`)).join('')}`,

  // Porc laqué cantonais : tranches au bord rouge
  chashao: `${bg(PINK2)}${plate(31, 19, 9)}
    ${[0, 1, 2, 3, 4].map(i => { const x = 11 + i * 5.2, y = 26.4 + i * 0.4; return turn(-16, x + 2.2, y + 4, `${wash(R(x, y, 4.6, 8.4), GLAZE, 0.96)}${wash(R(x + 0.9, y + 0.9, 2.8, 6.6), '#f4c7b1', 0.97)}${ink(R(x, y, 4.6, 8.4), 0.4, '#6a2010', 0.7)}`); }).join('')}
    ${washS('M10 24q8-3 16-1t14 0', '#e9a24a', 1.1, 0.7)}${leaf(36, 34, -20, 5, JADE)}${leaf(38.4, 33, 30, 4.4, JADE)}`,

  // Poulet blanc : morceaux nacrés et sauce gingembre-ciboule
  baiqieji: `${bg(JADE2)}${plate(31)}
    ${[[10, 27.4], [14.6, 26.6], [19.2, 26.4], [23.8, 26.8], [12.4, 31.4], [17, 30.8], [21.6, 30.8], [26.2, 31.4]].map(([x, y]) => `${wash(`M${x} ${y + 1}q2.1-2 4.2 0v2.6h-4.2z`, '#f8ecd2', 0.98)}${wash(`M${x} ${y + 1}q2.1-2 4.2 0v.9q-2.1-1.6-4.2 0z`, '#efc04e', 0.95)}${ink(`M${x} ${y + 1}q2.1-2 4.2 0v2.6h-4.2z`, 0.35, '#b08a4a', 0.7)}${ink(`M${x + 2.1} ${y + 3.6}v-1.2`, 0.4, '#d9c9a8', 0.8)}`).join('')}
    ${wash(ell(34.6, 29.4, 5.4, 3.4), PORC, 1)}${ink(ell(34.6, 29.4, 5.4, 3.4), 0.5, INDIGO, 0.7)}${wash(ell(34.6, 29.4, 4, 2.2), GREEN, 0.9)}${dots([[33, 29], [35.6, 28.6], [34.4, 30.2], [36.4, 30]], '#f0d48a', 0.5, 0.95)}`,

  // Raviolis de crevettes dans leur panier vapeur
  xiajiao: `${bg(OCHRE2)}${steam([17, 24, 31], 15)}${steamer(25)}
    ${[[17, 25.6], [31, 25.6], [24, 23.4]].map(([x, y]) => `${wash(`M${x - 5.4} ${y + 1.6}q5.4-7.4 10.8 0q-5.4 2-10.8 0z`, '#f8f3ec', 0.92)}${wash(ell(x, y - 0.6, 2.8, 1.5), SHRIMP, 0.55, false)}${ink(`M${x - 5.4} ${y + 1.6}q5.4-7.4 10.8 0`, 0.45, GREY, 0.8)}${ink(`M${x - 2} ${y - 3.4}l.6 1.4M${x} ${y - 4}v1.6M${x + 2} ${y - 3.4}l-.6 1.4`, 0.4, GREY, 0.7)}`).join('')}`,

  // Carpe aigre-douce : poisson doré et sauce brillante
  tangcu: `${bg(INDIGO2)}${longPlate(33)}
    ${turn(-8, 24, 29, `${fish('#cf7a32')}${wash('M12 27c6-4 14-4 20-1', '#c0392b', 0.5, false)}${ink('M15 26.6l1.6 6M19 25.6l1.6 7.4M23 25.4l1.6 7.4M27 26l1.4 6.4', 0.5, '#7a2a12', 0.8)}`)}
    ${washS('M9 36q8 2 16 1t14-1', SAUCE, 1.4, 0.7)}${bits([[17, 24], [22, 23.4], [27.6, 24.2]], GREEN, 1)}`,

  // Agneau sauté à la ciboule
  congbao: `${bg(JADE2)}${plate(30)}
    ${[[12, 27, -10], [18, 25.4, 15], [24, 28, -5], [29.6, 26, 10], [15, 31.4, 5], [22, 32, -12], [30, 31, 8]].map(([x, y, a]) => turn(a, x, y, `${wash(`M${x - 3} ${y}q1-2 3-1.6q3 0 3 1.6q-3 1.4-6 0z`, '#8a5a3a', 0.95)}${ink(`M${x - 2} ${y - 0.4}q2-.6 4 0`, 0.35, '#c99a7a', 0.8)}`)).join('')}
    ${[[15, 28.6, -20], [22, 29.6, 10], [29, 29.4, -25], [17, 33, -5], [33.4, 27, 30]].map(([x, y, a]) => turn(a, x, y, `${wash(ell(x + 1.2, y, 3.4, 1), GREEN, 0.95)}${wash(ell(x - 2.2, y, 1.8, 0.9), '#e3ecc6', 0.95)}${ink(ell(x, y, 4.6, 1), 0.3, LEAF, 0.6)}`)).join('')}`,

  // Tofu doré du Shandong
  guota: `${bg(OCHRE2)}${plate(30)}${wash(ell(24, 30.6, 14, 6), '#e9c27a', 0.35, false)}
    ${[[10.4, 25.6], [16.4, 26.4], [22.4, 25.2], [28.4, 26.2], [13.6, 30.6], [20, 31], [26.4, 30.4]].map(([x, y]) => `${wash(R(x, y, 5.6, 4), GOLDEN, 0.95)}${wash(R(x + 0.8, y + 0.7, 4, 2.4), '#f0c873', 0.9, false)}${ink(R(x, y, 5.6, 4), 0.4, '#9a6a24', 0.8)}`).join('')}
    ${bits([[14, 29.6], [21, 29.2], [27, 29.6], [32.6, 31], [18, 34.6]], GREEN, 1.1)}`,

  // Poisson écureuil : chair ciselée, sauce rouge, queue relevée
  songshu: `${bg(PINK2)}${longPlate(33)}
    ${wash('M7 32q0-5 5-6q4 0 4 4.4q0 3.6-4 4q-5 .4-5-2.4z', '#d9853a', 0.95)}<circle cx="10" cy="30" r=".8" fill="${INK}"/>
    ${wash('M17 27q10-3 18 0l5-8q2 6-1 11q-2 5-8 6q-8 1.6-14-1.4z', '#e08a3a', 0.95)}
    ${[18, 21, 24, 27, 30, 33].map(x => [28, 30.6, 33].map(y => `<circle cx="${x + (y % 2)}" cy="${y}" r="1.1" fill="#f2b35a" opacity=".95"/>`).join('')).join('')}
    ${wash('M18 29q8-2 16 0q-1 5-8 5.6q-6 .4-8-1.6z', CHILI, 0.45, false)}${washS('M20 26.6q6-1.4 12 0', CHILI, 1.6, 0.8)}
    ${dots([[22, 26.2], [25, 25.8], [28, 26.2], [31, 26.8]], '#f7ecc8', 0.55, 1)}`,

  // Tête de lion : grosse boulette et chou chinois
  shizitou: `${bg(JADE2)}${bowl(27)}${wash(ell(24, 27.4, 15.4, 4.2), '#e9d9b0', 0.95)}
    ${wash('M9 27q4-5 9-2q-3 3-9 2z', '#b7cf94', 0.95)}${wash('M30 26q5-4 9 1q-5 2-9-1z', '#b7cf94', 0.95)}${ink('M10 26.6q4-1 8-1.4M31 26.4q4-.6 7 .4', 0.5, GREEN, 0.8)}
    ${wash(circ(24, 22.6, 7.4), '#a8673a', 0.96)}${wash(ell(21.6, 20, 3, 2), '#c98a54', 0.7, false)}${ink(circ(24, 22.6, 7.4), 0.5, BROWN, 0.7)}
    ${dots([[20, 23], [26, 19], [27.6, 24], [23, 26], [22, 18.6], [28.6, 21]], BROWN, 0.6, 0.6)}`,

  // Riz sauté de Yangzhou : riz doré, crevettes, jambon, petits pois
  yangzhou: `${bg(OCHRE2)}${plate(32, 18, 8.4)}
    ${wash('M9 32q1-12 15-12t15 12q-15 3-30 0z', '#f2cf6a', 0.97)}${ink('M9 32q1-12 15-12t15 12', 0.5, '#b9892e', 0.6)}
    ${[[13, 30], [16, 27], [20, 24.6], [25, 23.6], [29, 25], [32.6, 28], [18, 30], [27, 29], [23, 27.4], [35, 31], [11, 31.6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".9" ry=".5" fill="#fff6d8" opacity=".9"/>`).join('')}
    ${shrimp(17.4, 28.4, -10)}${shrimp(28.6, 27.4, 15)}${shrimp(23, 31, 0)}
    ${dots([[14.6, 28.6], [21, 26.6], [26.4, 25.6], [31, 30], [19.6, 31.6], [33, 26.6]], GREEN, 0.95, 0.95)}
    ${[[22, 24], [30.4, 27.6], [15.6, 31], [26, 31.6]].map(([x, y]) => cube(x, y, 1.6, 1.4, '#d9605a', '#9a3030')).join('')}`,

  // Poisson du lac de l'Ouest : poché, sauce brune et gingembre
  cuyu: `${bg(INDIGO2)}${longPlate(33)}
    ${turn(-4, 24, 30, `${fish('#e2d3b6')}${wash('M11 29c6-5 16-5 22-1c-6 4-16 4-22 1z', '#8a4a22', 0.7)}`)}
    ${washS('M8 36q9 2.4 18 1t15-1.4', '#8a4a22', 1.6, 0.6)}${ink('M15 27l3-1.4M19 28.6l3.4-1M24 27.4l3-1.6M27 29.4l3.4-.6M21 30.6l3-.4', 0.5, '#f0cc6a')}`,

  // Porc Dongpo : cube de poitrine ficelé, laqué
  dongpo: `${bg(OCHRE2)}${pot(29, '#7a4a30')}${wash(ell(24, 29, 15, 4), SOY, 0.9)}
    ${wash('M15 20l9-4.4l9 4.4l-9 4.4z', '#b4442a', 0.97)}${wash('M15 20v8l9 4.4v-8z', '#c0583a', 0.97)}${wash('M33 20v8l-9 4.4v-8z', '#a33a22', 0.97)}
    ${ink('M15 22.4l9 4.4l9-4.4M15 25.6l9 4.4l9-4.4', 1.1, '#f6dcc4', 0.9)}${ink('M15 20l9 4.4l9-4.4M24 24.4v8', 0.5, '#5a1a0a', 0.7)}
    ${ink('M19.6 17.8l9 4.4M28.4 17.8l-9 4.4', 0.7, '#efe2c2', 0.95)}${wash(ell(21, 18.6, 3, 1), '#e8846a', 0.6, false)}`,

  // Crevettes au thé Longjing
  longjing: `${bg(JADE2)}${plate(30)}
    ${shrimp(13, 29, -20, '#f6d6c8')}${shrimp(19, 26.4, 10, '#f6d6c8')}${shrimp(25.4, 28.6, -5, '#f6d6c8')}${shrimp(31, 26, 20, '#f6d6c8')}${shrimp(17, 32.4, 15, '#f6d6c8')}${shrimp(29, 32, -15, '#f6d6c8')}${shrimp(23, 33.6, 0, '#f6d6c8')}
    ${leaf(15, 27, -30, 4.6, JADE)}${leaf(27, 25.6, 20, 4.2, JADE)}${leaf(22, 30.6, -10, 4.6, '#7aa070')}${leaf(32, 29.6, 40, 4, JADE)}${leaf(11, 32, 10, 4, '#7aa070')}`,

  // Bouddha saute le mur : jarre scellée d'une feuille de lotus
  fotiao: `${bg(OCHRE2)}${steam([18, 30], 14)}${wash(ell(24, 43.4, 13, 1.8), INK, 0.14, false)}
    ${wash('M16 19q-8 4-8 12.4q0 10 16 11.6q16-1.6 16-11.6q0-8.4-8-12.4z', '#6a3a22', 0.96)}${wash('M13 26q4-3 7 0', '#a8704a', 0.6, false)}
    ${ink('M16 19q-8 4-8 12.4q0 10 16 11.6q16-1.6 16-11.6q0-8.4-8-12.4', 0.6, '#3a1a0a', 0.8)}
    ${wash(ell(24, 18.4, 10, 3.4), GREEN, 0.96)}${ink('M24 18.4l-8-1.6M24 18.4l8-1.6M24 18.4l-5 2.4M24 18.4l5 2.4M24 18.4v-3', 0.4, LEAF, 0.8)}
    ${ink('M14.6 20.6q9.4 3 18.8 0', 0.9, '#d9b46a')}${wash('M24 27l4 4l-4 4l-4-4z', VERM, 0.94)}${hanzi('福', 24, 33.4, 5.6, INK)}`,

  // Porc « litchi » : boules rouges bosselées et châtaignes d'eau
  lizhi: `${bg(PINK2)}${plate(30)}${wash(ell(24, 30.6, 14, 6), SAUCE, 0.3, false)}
    ${[[13, 28], [19, 26], [25.4, 27], [31.6, 26.6], [16, 32], [22.6, 31.6], [29, 31.6]].map(([x, y]) => `${wash(circ(x, y, 3.1), '#cf3f2c', 0.96)}${dots([[x - 1, y - 1], [x + 1, y - 0.6], [x, y + 1], [x - 1.4, y + 0.8], [x + 1.4, y + 1]], '#8a1a10', 0.4, 0.7)}<circle cx="${x - 1}" cy="${y - 1.6}" r=".7" fill="#fff" opacity=".6"/>`).join('')}
    ${[[34.6, 30], [10.6, 31.4], [26, 34.4]].map(([x, y]) => `${wash(ell(x, y, 1.9, 1.4), '#f4efe2', 0.98)}${ink(ell(x, y, 1.9, 1.4), 0.4, GREY, 0.8)}`).join('')}`,

  // Omelette aux huîtres dans sa poêle
  haili: `${bg(INDIGO2)}${wash(ell(22, 32, 15, 1.8), INK, 0.14, false)}${ink('M36 26l9-6', 2.4, '#3a3532')}
    ${wash(ell(22, 28.6, 17, 9), '#3a3532', 0.96)}${wash(ell(22, 28, 14.4, 7.2), GOLDEN, 0.95)}${wash(ell(18, 26.4, 6, 3), '#f2c96a', 0.7, false)}
    ${[[15, 27], [21, 25], [27, 27.4], [19, 31], [25.6, 31], [12.6, 30]].map(([x, y]) => `${wash(ell(x, y, 2.2, 1.4), '#bdb3a4', 0.95)}${ink(ell(x, y, 2.2, 1.4), 0.4, '#6a6258', 0.8)}`).join('')}
    ${bits([[17, 24.6], [23.4, 28.6], [29, 25], [14, 32.4], [21, 33]], GREEN, 1.1)}${washS('M11 25q8 4 21 1', '#d9452a', 0.7, 0.8)}`,

  // Tête de poisson sous les piments rouges hachés
  duojiao: `${bg(PINK2)}${plate(31)}
    ${wash('M9 32q4-11 15-11q11 0 15 11q-15 4-30 0z', '#cfcac0', 0.96)}${ink('M9 32q4-11 15-11q11 0 15 11', 0.5, GREY, 0.8)}${ink('M24 21.4v11', 0.4, GREY, 0.6)}
    ${[[13, 30], [16, 27], [19, 25], [22, 24], [26, 24], [29, 25.4], [32, 27.6], [35, 30.4], [15, 31.4], [19, 29], [23, 27.6], [27, 28], [31, 30.6], [21, 32], [26, 31.6]].map(([x, y], i) => cube(x - 1, y - 1, 2, 1.7, i % 3 ? CHILI : '#ee7a3a', '#8a1a10')).join('')}
    ${bits([[17, 25.6], [24, 26], [30, 27.4], [20, 30.6], [28, 30.4]], GREEN, 1.1)}`,

  // Porc sauté aux piments verts
  lajiao: `${bg(JADE2)}${plate(30)}
    ${[[12, 27, -20], [18, 25, 10], [25, 27.4, -10], [31, 25.4, 20], [15, 31.6, 5], [23, 32, -15], [30, 31, 10]].map(([x, y, a]) => turn(a, x, y, `${wash(`M${x - 3.4} ${y}q3.4-2.4 6.8 0q-3.4 2.4-6.8 0z`, GREEN, 0.96)}${wash(`M${x - 2.4} ${y}q2.4-1 4.8 0q-2.4 1-4.8 0z`, '#b9d69a', 0.9, false)}${dots([[x - 1.4, y], [x + 1.6, y - 0.3]], INK, 0.45, 0.6)}`)).join('')}
    ${[[16, 28], [22, 29.4], [28, 28.6], [19, 33.6], [33, 29.4]].map(([x, y]) => `${wash(ell(x, y, 2.4, 1.3), '#c98a6a', 0.95)}${ink(ell(x, y, 2.4, 1.3), 0.35, BROWN, 0.6)}`).join('')}
    ${dots([[21, 26], [26, 30.6], [14, 30]], '#f7f2e2', 0.7, 1)}`,

  // Poulet de Dong'an : lanières, gingembre et piment
  dongan: `${bg(OCHRE2)}${plate(30)}${wash(ell(24, 30.6, 14, 6), '#f0d4a2', 0.4, false)}
    ${[[12, 27, -15], [17, 25, 10], [23, 27, -5], [29, 25.4, 15], [14, 31, 5], [21, 31.6, -10], [28, 30.6, 5], [33, 28.4, -20]].map(([x, y, a]) => turn(a, x, y, `${wash(R(x - 2.6, y - 0.8, 5.2, 1.7), '#f3dfb4', 0.96)}${ink(R(x - 2.6, y - 0.8, 5.2, 1.7), 0.3, '#b08a4a', 0.7)}`)).join('')}
    ${ink('M15 28.4l4-1.4M20 30l4.6-.6M26 28.6l3.6-1.6M18 33l4-.4M30 31.6l3-1', 0.6, '#e2b23a')}
    ${[[16, 29.6], [25, 25.6], [31, 30], [22, 33.4]].map(([x, y]) => `${ink(circ(x, y, 0.9), 0.6, CHILI)}`).join('')}${bits([[13, 29], [27, 32.6], [34, 31.4]], GREEN, 1.1)}`,

  // Poisson qui sent fort, braisé au porc et au bambou
  chougui: `${bg(INDIGO2)}${longPlate(33)}
    ${turn(-4, 24, 30, `${fish('#9a6a3a')}${ink('M15 27.6l1.4 5M20 26.6l1.4 6M25 26.6l1.4 6', 0.5, '#5a3018', 0.8)}`)}
    ${washS('M8 36q9 2.4 18 1t15-1.4', SOY, 1.8, 0.7)}
    ${cube(13, 34.4, 1.8, 1.6, '#f0dca0', '#a07a3a')}${cube(30, 35, 1.8, 1.6, '#f0dca0', '#a07a3a')}${cube(21.6, 35.6, 1.6, 1.4, PORK, '#9a4a3a')}${chili(18, 25, -10)}${chili(29, 25.4, 20)}`,

  // Marmite à étages : raviolis d'œuf, porc, tofu, chou
  yipinguo: `${bg(OCHRE2)}${steam([18, 30], 15)}${pot(26, '#6a4a3a')}${wash(ell(24, 26.2, 14.4, 4), '#d9b47a', 0.9)}
    ${wash('M10.6 26q2-2.6 5-2.4q-1 3-5 2.4z', '#b7cf94', 0.95)}${wash('M33 24q3.4-.4 4.6 2q-3 .8-4.6-2z', '#b7cf94', 0.95)}
    ${[[16, 25.4, -10], [22, 23.6, 5], [28.6, 25, 15]].map(([x, y, a]) => turn(a, x, y, `${wash(`M${x - 3} ${y + 0.6}q3-4.4 6 0q-3 1-6 0z`, '#f2c44a', 0.97)}${ink(`M${x - 3} ${y + 0.6}q3-4.4 6 0`, 0.4, '#b9892e', 0.8)}`)).join('')}
    ${[[19.4, 27.4], [25.6, 27.6]].map(([x, y]) => `${wash(R(x - 2, y - 0.9, 4, 1.8), '#c0583a', 0.95)}${ink(`M${x - 2} ${y}h4`, 0.5, '#f6dcc4', 0.9)}`).join('')}`,

  // Galettes du Huangshan, dorées et parsemées de sésame
  shaobing: `${bg(OCHRE2)}${wash(ell(24, 34, 19, 7.4), '#c9a062', 0.9)}${ink(ell(24, 34, 19, 7.4), 0.6, '#6a4a22', 0.8)}${ink('M8 33q16 4 32 0M10 36.4q14 3.4 28 0', 0.4, '#8a6230', 0.6)}
    ${[[24, 26.6], [16, 32.4], [32, 32.4]].map(([x, y]) => `${wash(ell(x, y + 1.6, 7.2, 4.2), '#a8662a', 0.95)}${wash(ell(x, y, 7, 4.2), '#e0a548', 0.97)}${wash(ell(x - 1.4, y - 0.8, 3.6, 1.8), '#f2c86a', 0.8, false)}${ink(ell(x, y, 7, 4.2), 0.45, '#8a5a1e', 0.8)}
      ${dots([[x - 3, y - 1], [x - 1, y - 2], [x + 1.4, y - 1.4], [x + 3, y], [x - 2, y + 1], [x + 0.4, y + 0.6], [x + 2.4, y + 1.8], [x - 0.6, y + 2]], '#fff8e4', 0.4, 0.95)}`).join('')}`,

  // Canard laqué de Pékin, avec ciboule et crêpes
  kaoya: `${bg(PINK2)}${plate(32, 19, 9)}
    ${wash('M30 37q7 0 7-2.4t-7-2.4q-7 0-7 2.4t7 2.4z', '#f6edd6', 0.96)}${ink('M23 34.6q7 2 14 0', 0.4, '#c9b48a', 0.8)}
    ${ink('M13 28q-5-4-2.6-9.4q1.6-2.6 4.4-1', 3, '#8a3416')}${wash('M14.4 17.4l3.4.8l-3 1.4z', '#e2a03a', 0.95)}<circle cx="13.6" cy="18.6" r=".6" fill="${INK}"/>
    ${wash('M10 30c0-6 7-10 16-10c8 0 12 4 12 8.4c0 4.6-6 7.6-14 7.6c-9 0-14-2.4-14-6z', '#a8461f', 0.97)}${washS('M15 24.6q7-3.6 15-2', '#e8935a', 1.4, 0.8)}
    ${ink('M10 30c0-6 7-10 16-10c8 0 12 4 12 8.4', 0.5, '#5a1a08', 0.7)}${ink('M8 38l9-2M9.6 39.4l8.4-1.6', 1.2, GREEN)}${ink('M8 38l3-.6M9.6 39.4l3-.6', 1.2, '#eef2dc')}`,

  // Nouilles à la sauce de soja, concombre en julienne
  zhajiang: `${bg(JADE2)}${ink('M30 20l14-14M32.6 21.4l12-15', 1.2, BROWN)}${bowl(26)}
    ${wash(ell(24, 26.4, 15.4, 4.2), NOODLE, 0.97)}${ink('M10 26q3-2 6 0t6 0t6 0t6 0t5 0M11 28q3-1.4 6 0t6 0t6 0t6 0', 0.5, '#c9a45a', 0.9)}
    ${wash(ell(22, 25.4, 5.6, 2.4), '#6a3a1e', 0.95)}${dots([[20.6, 25], [23, 24.6], [22.4, 26.2]], '#c98a54', 0.5, 0.9)}
    ${ink('M28 24.6l6-1.4M28.6 25.8l6-1M29 27l5.6-.6', 0.7, GREEN)}${ink('M12 24.6l4 .6M12.4 26l4 .2', 0.7, '#e98fa0')}`,

  // Porc à la sauce de Pékin sur ciboule, feuilles de tofu
  jingjiang: `${bg(OCHRE2)}${plate(30)}
    ${ink('M10 31q8-4 16-1M11 32.6q8-3 16-.6M12 34q8-2 15 0', 0.6, '#eef0e0')}${bits([[25.6, 29.6], [26.4, 31.6], [26.4, 33.4]], GREEN, 0.8)}
    ${wash('M11 30q2-6 8-6.6q7-.4 9 5q-8 3-17 1.6z', '#7a3e1e', 0.95)}${ink('M13 28.6l6-2.6M15 29.4l6-3M18 29.6l6-2.4M14 27l4-1.6', 0.45, '#b0683a', 0.9)}
    ${[[29.4, 24.6], [30.4, 26.6], [31.4, 28.6]].map(([x, y]) => `${wash(R(x, y, 7, 4.4), '#f1e2b8', 0.97)}${ink(R(x, y, 7, 4.4), 0.4, '#b9a06a', 0.8)}`).join('')}`,

  // Petits pains à la soupe dans le panier vapeur
  xiaolong: `${bg(INDIGO2)}${steam([16, 24, 32], 14)}${steamer(26)}
    ${[[16.6, 26.4], [31.4, 26.4], [24, 24.4], [24, 28.6]].map(([x, y]) => `${wash(`M${x - 4.4} ${y + 1.2}q0-5.4 4.4-6q4.4.6 4.4 6q-4.4 1.6-8.8 0z`, '#fbf8f2', 0.97)}${ink(`M${x - 4.4} ${y + 1.2}q0-5.4 4.4-6q4.4.6 4.4 6`, 0.45, GREY, 0.85)}
      ${ink(`M${x} ${y - 4.6}q-2.6 1.6-3.4 5M${x} ${y - 4.6}q-.8 2-1.2 5.4M${x} ${y - 4.6}q.8 2 1.2 5.4M${x} ${y - 4.6}q2.6 1.6 3.4 5`, 0.35, GREY, 0.7)}`).join('')}`,

  // Nouilles à l'huile de ciboule
  congyou: `${bg(OCHRE2)}${bowl(26)}${wash(ell(24, 26.4, 15.4, 4.2), '#c48a3e', 0.97)}
    ${ink('M10 26q3-2 6 0t6 0t6 0t6 0t5 0M11 28q3-1.4 6 0t6 0t6 0t6 0M12 24.6q3-1.4 6 0t6 0t6 0t6 0', 0.5, '#7a4a1e', 0.9)}
    ${ink('M17 24.4q2-2 4 0q2 2 4 0M22 26q2-2 4 0M27 24.6q2-1.6 3.4.4', 1.3, '#3e220e')}${wash(ell(21, 25.6, 3, 0.8), '#f2c86a', 0.5, false)}`,

  // Soupe de printemps : bouillon laiteux, bambou et porc
  yanduxian: `${bg(JADE2)}${steam([19, 29], 15)}${pot(26)}${wash(ell(24, 26.2, 14.4, 4), '#f2ece0', 0.97)}
    ${[[15, 25.4, -15], [22, 24, 10], [30, 25.6, -10]].map(([x, y, a]) => turn(a, x, y, `${wash(`M${x - 2.6} ${y + 1.4}l2.6-4l2.6 4z`, '#efd590', 0.97)}${ink(`M${x - 1.6} ${y}h3.2M${x - 0.8} ${y - 1.4}h1.6`, 0.35, '#a8843a', 0.8)}`)).join('')}
    ${[[19, 27.4], [27, 27.6]].map(([x, y]) => `${wash(R(x - 2, y - 0.8, 4, 1.6), '#e9a8a0', 0.95)}${ink(`M${x - 2} ${y}h4`, 0.5, '#fff0e8', 0.9)}`).join('')}${wash(circ(33.6, 27, 1.3), '#e8d9b4', 0.97)}${ink(circ(33.6, 27, 1.3), 0.4, '#a08a5a')}`,

  // Poulet du grand plat : poulet, pommes de terre, piments, nouilles larges
  dapanji: `${bg(OCHRE2)}${plate(31, 21, 10)}
    ${washS('M8 33q8 3 16 1.6t16-2', NOODLE, 2.6, 0.95)}${washS('M9 29.4q6-4 12 0', NOODLE, 2.2, 0.9)}${wash(ell(24, 29.6, 13, 5.4), SAUCE, 0.5, false)}
    ${[[13, 28], [20, 26], [27.4, 27], [33, 29.6], [18, 31.4], [26, 31.6]].map(([x, y]) => `${wash(`M${x - 2.6} ${y}q.6-2.4 2.6-2.4q2.6 0 2.6 2.2q-.6 2-2.6 2q-2.4 0-2.6-1.8z`, '#c0662e', 0.96)}${ink(`M${x - 1.2} ${y - 1}q1.2-.6 2.4 0`, 0.4, '#f2b06a', 0.8)}`).join('')}
    ${[[16.4, 29], [23.4, 29], [30, 26.6], [22, 33.6]].map(([x, y]) => cube(x - 1.4, y - 1.2, 2.8, 2.4, '#ecc860', '#a8842a')).join('')}
    ${chili(11, 31.6, 20)}${chili(29.6, 32.6, -15)}${chili(35.6, 27.4, 30)}${[[15, 25.6], [25, 24.6], [33.4, 32.4]].map(([x, y]) => wash(`M${x - 1.6} ${y}q1.6-1.2 3.2 0q-1.6 1.2-3.2 0z`, GREEN, 0.95)).join('')}`,

  // Brochettes d'agneau au cumin
  chuan: `${bg(PINK2)}${ground(BROWN, 0.18)}
    ${[[0, 0], [5, 3], [10, 6]].map(([dx, dy]) => `<g transform="translate(${dx - 4} ${dy - 2})">${ink('M8 40L36 12', 0.9, '#a8844a')}
      ${[[15, 33], [19.6, 28.4], [24.2, 23.8], [28.8, 19.2]].map(([x, y], i) => `${wash(`M${x - 2.4} ${y - 1}l2-2.2l2.8 2.2l-.6 2.8l-2.8 1z`, i % 2 ? '#8a4a24' : '#9a5a2a', 0.97)}${dots([[x - 1, y - 1.4], [x + 0.6, y], [x - 0.2, y + 0.8]], i % 2 ? '#d93a2a' : '#e8c46a', 0.4, 0.95)}${ink(`M${x - 2.4} ${y - 1}l2-2.2l2.8 2.2`, 0.5, '#3a1a0a', 0.8)}`).join('')}</g>`).join('')}`,

  // Riz pilaf ouïghour : riz doré, carottes, agneau, raisins
  zhuafan: `${bg(OCHRE2)}${plate(32, 18, 8.4)}
    ${wash('M9 32q1-12 15-12t15 12q-15 3-30 0z', '#e8b04e', 0.97)}${ink('M9 32q1-12 15-12t15 12', 0.5, '#a8742a', 0.6)}
    ${[[13, 30], [17, 26.4], [21, 24.4], [27, 24], [31, 26.4], [34, 30], [19, 30], [25, 28.6], [29, 30.4]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".9" ry=".5" fill="#fbe3a4" opacity=".95"/>`).join('')}
    ${ink('M14 28l4-1.6M23 26.6l4.6-.4M28 29l3.6 1.4M17 31.4l4.4-.6M30.6 24.6l2.6 1.6', 0.9, '#e0702a')}
    ${[[21, 21.6], [26.6, 22], [24, 19.6]].map(([x, y]) => `${wash(`M${x - 2.4} ${y}q.6-2.4 2.4-2.4q2.4 0 2.4 2.2q-.4 1.8-2.4 1.8q-2.2 0-2.4-1.6z`, '#8a5030', 0.96)}`).join('')}
    ${dots([[15.6, 29.4], [20, 27.6], [26, 31], [31.6, 28.4], [23, 30.6], [12, 31.4]], '#5a2a3a', 0.6, 0.95)}`,

  // Nouilles qui passent le pont : bouillon brûlant, viande crue, œuf de caille
  guoqiao: `${bg(INDIGO2)}${steam([16, 32], 13)}${ink('M28 4L19 25M31 5L21.6 25.4', 1.2, BROWN)}${ink('M20 26q-1 4 1 8M21 26q.6 4-.4 8M19.4 26.4q-2 3.4-.6 7.6', 0.6, '#f6f0e4')}${bowl(27)}
    ${wash(ell(24, 27.4, 15.4, 4.2), '#f0cf78', 0.95)}${wash(ell(17, 26.6, 4, 1.2), '#fff2c0', 0.7, false)}
    ${[[28, 26.4, 10], [32.6, 27.6, -10], [13, 28, -5]].map(([x, y, a]) => turn(a, x, y, `${wash(ell(x, y, 2.6, 1.2), '#f0a8a0', 0.95)}${ink(ell(x, y, 2.6, 1.2), 0.3, '#b05a5a', 0.7)}`)).join('')}
    ${wash(ell(24.6, 29, 1.8, 1.2), '#fbf8f0', 0.98)}${wash(circ(24.6, 28.8, 0.7), '#f2b830', 1)}${bits([[16, 28.4], [30, 29], [35, 26.6], [11, 26.6]], GREEN, 1)}`,

  // Poulet à la marmite à vapeur du Yunnan
  qiguo: `${bg(OCHRE2)}${steam([24], 13)}${wash(ell(24, 43.2, 14, 1.8), INK, 0.14, false)}
    ${wash(R(5, 26.6, 4.4, 2.8), '#7a4636', 0.95)}${wash(R(38.6, 26.6, 4.4, 2.8), '#7a4636', 0.95)}
    ${wash('M8 28c0 9 6 14.4 16 14.4s16-5.4 16-14.4z', '#7a4636', 0.96)}${ink('M8 28c0 9 6 14.4 16 14.4s16-5.4 16-14.4', 0.7, '#3a1a10', 0.85)}
    ${ink('M11.6 33.6q12.4 3.4 24.8 0', 0.5, '#e8c9a0', 0.8)}${hanzi('汽锅', 24, 39.6, 4.6, '#e8c9a0')}
    ${wash(ell(24, 28, 16, 4.6), '#5a3022', 0.97)}${wash(ell(24, 28.2, 14, 3.6), '#f0cf78', 0.95)}
    ${[[14.6, 28.4], [18.6, 29.6], [30, 29.4], [33.4, 28]].map(([x, y]) => `${wash(ell(x, y, 2.2, 1.3), '#f3dfb4', 0.96)}${ink(ell(x, y, 2.2, 1.3), 0.3, '#b08a4a', 0.7)}`).join('')}
    ${wash(R(21.6, 20.6, 4.8, 7.6), '#7a4636', 0.97)}${wash(ell(24, 20.6, 2.4, 0.9), '#3a1a10', 0.95)}${dots([[29.6, 27], [17, 27.2]], '#d2372a', 0.6, 0.95)}`,

  // Gâteaux aux pétales de rose
  xianhua: `${bg(PINK2)}${plate(32, 18, 8)}
    ${[[17, 29.6], [30, 29], [23.6, 34]].map(([x, y]) => `${wash(ell(x, y + 1.2, 6.4, 3.6), '#e6cfa8', 0.95)}${wash(ell(x, y, 6.2, 3.6), '#f8ecd4', 0.98)}${ink(ell(x, y, 6.2, 3.6), 0.45, '#b89a6a', 0.8)}${wash(circ(x, y - 0.2, 1.3), '#c8372d', 0.9)}`).join('')}
    ${wash('M30 23.4q4-3 7 0q-3 3-7 0z', '#d9607a', 0.95)}${ink('M30.6 23.4q3-1.4 5.6 0', 0.4, '#f8ecd4', 0.9)}
    ${[[10, 26, -20], [37, 33, 30], [13, 36.6, 10]].map(([x, y, a]) => turn(a, x, y, wash(`M${x} ${y}q1.6-2 3.2 0q-1.6 1.6-3.2 0z`, PINK, 0.95))).join('')}`,

  // Porc croustillant de Harbin : grandes tranches dorées, carotte et coriandre
  guobaorou: `${bg(OCHRE2)}${plate(31)}${wash(ell(24, 31, 14, 6), '#e8a040', 0.3, false)}
    ${[[9.6, 25, -12], [17, 23.2, 8], [24.4, 24.6, -6], [30.4, 24, 14], [12.6, 29.8, 6], [20.4, 29.4, -10], [27.6, 30.2, 8]].map(([x, y, a]) => turn(a, x + 3.6, y + 2.4,
      `${wash(`M${x} ${y + 1.4}q0-1.4 1.4-1.4h5.4q1.4 0 1.4 1.4v2q0 1.4-1.4 1.4h-5.4q-1.4 0-1.4-1.4z`, '#e2a646', 0.97)}${wash(`M${x + 1.2} ${y + 1.2}q2.6-.8 5 0`, '#f8d890', 0.8, false)}${ink(`M${x} ${y + 1.4}q0-1.4 1.4-1.4h5.4q1.4 0 1.4 1.4v2q0 1.4-1.4 1.4h-5.4q-1.4 0-1.4-1.4z`, 0.4, '#9a5a1e', 0.8)}`)).join('')}
    ${ink('M15 27.4l3.6-1M22.6 28l3.4.6M29.6 28.4l3-1.4M18 33.4l3.4-.4M33.4 32l2.6-1.2', 0.8, '#e0702a')}${bits([[13.4, 27.4], [26.4, 27], [31.6, 30.6], [17, 32], [24.6, 33.6]], GREEN, 1.1)}`,

  // Les trois trésors de la terre : pomme de terre, aubergine, poivron, sauce brillante
  disanxian: `${bg(JADE2)}${plate(31)}${wash(ell(24, 31, 14, 6), SOY, 0.35, false)}
    ${[[13, 27], [22, 25.4], [28.6, 30.6], [17.4, 32]].map(([x, y]) => `${wash(`M${x - 2.6} ${y}l1.4-2.4h3l1.8 2.6l-1.6 2.2h-3z`, '#e8b452', 0.97)}${ink(`M${x - 2.6} ${y}l1.4-2.4h3l1.8 2.6l-1.6 2.2h-3z`, 0.4, '#9a6a1e', 0.8)}`).join('')}
    ${[[17.6, 26.4, -20], [27.6, 25.6, 15], [23, 31.4, -5], [32.4, 28.4, 30]].map(([x, y, a]) => turn(a, x, y, `${wash(`M${x - 3} ${y}q0-2 3-2q3 0 3 2q0 2-3 2q-3 0-3-2z`, '#5a2e5e', 0.96)}${wash(ell(x + 0.6, y + 0.2, 1.8, 1.1), '#e8dcb0', 0.9)}`)).join('')}
    ${[[12.6, 31.4, 10], [20.4, 28.6, -15], [33.6, 32.4, 20], [25.6, 27.6, 0]].map(([x, y, a]) => turn(a, x, y, `${wash(R(x - 1.8, y - 1.4, 3.6, 2.8), '#5f9a3e', 0.96)}${ink(R(x - 1.8, y - 1.4, 3.6, 2.8), 0.35, '#2e5a1e', 0.8)}`)).join('')}
    ${dots([[15.4, 29.4], [24.6, 29.4], [30.4, 27.6], [19.6, 34]], '#f8f0d8', 0.5, 0.95)}`,

  // Porc mijoté aux nouilles de patate douce, dans la marmite
  dunfentiao: `${bg(OCHRE2)}${steam([18, 30], 14)}${pot(26)}${wash(ell(24, 26.2, 14.4, 4), '#8a4a22', 0.95)}
    ${ink('M11 26q3-1.6 6 0t6 0t6 0t6 0M12.4 27.6q3-1.4 6 0t6 0t6 0t5 0M13 24.8q3-1.2 6 0t6 0t6 0', 0.6, '#c9b08a', 0.85)}
    ${[[15.4, 25.6], [22, 24.4], [28.6, 26.6], [33.2, 24.8]].map(([x, y]) => `${wash(R(x - 2, y - 1.4, 4, 2.8), '#a8542a', 0.97)}${wash(R(x - 2, y - 1.4, 4, 1), '#f0d0b0', 0.9)}${ink(R(x - 2, y - 1.4, 4, 2.8), 0.35, '#4a2010', 0.8)}`).join('')}
    ${wash('M18.6 27.6q2-1.6 4.4-.4q-2 1.6-4.4.4z', '#cfe0a8', 0.95)}${wash('M30 23.2q2-1.4 4.2 0q-2 1.4-4.2 0z', '#cfe0a8', 0.95)}`,

  // Pain fourré de Xi'an : petit pain doré ouvert sur la viande hachée
  roujiamo: `${bg(PINK2)}${wash(ell(24, 41, 15, 2), INK, 0.14, false)}
    ${wash('M9 34q15 9 30 0l-2 3q-13 7-26 0z', '#f4ecd8', 0.97)}${ink('M9 34q15 9 30 0', 0.5, '#c9b48a', 0.8)}${ink('M13 36.6l2-2.4M17 38l2-2.8M22 38.8l1.6-3M27 38.4l1.4-3M31.6 37l1.6-2.6', 0.6, CHILI, 0.8)}
    ${wash('M10 33q14 5 28 0q0 3-3 4q-11 3-22 0q-3-1-3-4z', '#e2b062', 0.97)}${ink('M10 33q14 5 28 0', 0.5, '#9a6a2a', 0.8)}
    ${wash('M10.6 31q3-3.4 6-1.6q3-3 6 0q3-2.6 6 0q3-2.4 6 0q2 .6 3 2q-14 4.6-27 0z', '#7a3a1a', 0.97)}${dots([[14, 30.4], [19.6, 29.6], [25, 29.8], [30.6, 30.2]], '#d8a07a', 0.5, 0.9)}${bits([[16.6, 31], [27.6, 31.2], [22, 31.4]], GREEN, 1)}
    ${wash('M9.6 28q1-9 14.4-9t14.4 9q-14.4 3.4-28.8 0z', '#e0a650', 0.97)}${wash('M13 24q5-3.4 11-3.4', '#f6d690', 0.7, false)}
    ${ink('M9.6 28q1-9 14.4-9t14.4 9', 0.6, '#8a5a1e', 0.85)}${ink(ell(24, 24.4, 3, 1.6), 0.4, '#a8742a', 0.8)}${ink(ell(24, 24.4, 6.6, 3.2), 0.4, '#a8742a', 0.7)}${ink(ell(24, 24.6, 10.4, 4.4), 0.4, '#a8742a', 0.6)}`,

  // Nouilles à l'huile brûlante : nouilles larges, piment, ail, ciboule
  youpomian: `${bg(JADE2)}${steam([18, 26, 33], 14)}${bowl(26)}
    ${wash(ell(24, 26.4, 15.4, 4.2), '#f1dca0', 0.97)}${washS('M10 26.4q4-2 8 0t8 0t8 0t5 .4', '#f8ebc4', 2, 0.95)}${washS('M11 28.4q4-1.6 8 0t8 0t8 0', '#f8ebc4', 1.8, 0.9)}${ink('M10 25.4q4-2 8 0t8 0t8 0t5 .4M11 27.4q4-1.6 8 0t8 0t8 0', 0.35, '#c9a45a', 0.8)}
    ${wash(ell(21, 25.4, 4.6, 1.8), '#c8321e', 0.95)}${dots([[19.4, 25], [21, 24.6], [22.6, 25.2], [20.4, 25.8]], '#8a1a0a', 0.4, 0.9)}${dots([[25.6, 25], [26.6, 25.6], [25, 26]], '#fbf6e6', 0.55, 0.95)}
    ${bits([[27.8, 24.6], [29, 25.6], [17, 26.4], [15.4, 25]], GREEN, 1.1)}${wash('M30.4 27q2.4-1.6 4.4.2q-2.4 1.2-4.4-.2z', '#5f9a3e', 0.95)}${washS('M14 24q6-2 13-1', '#e8a040', 0.8, 0.6)}`,

  // Soupe d'agneau au pain émietté, ail confit à côté
  paomo: `${bg(OCHRE2)}${steam([20, 28], 14)}${bowl(25)}
    ${wash(ell(24, 25.4, 15.4, 4.2), '#f2e6cc', 0.97)}${ink('M11 25.6q3-1.2 6 0t6 0t6 0t6 0', 0.4, '#e0d4b8', 0.9)}
    ${[[13, 25.4], [15.6, 26.6], [18.6, 24.4], [21.4, 26.2], [26.6, 26.6], [29.4, 24.6], [32, 26], [34, 24.8], [24, 24.2]].map(([x, y]) => cube(x - 0.8, y - 0.6, 1.6, 1.2, '#f8f0dc', '#c9b48a')).join('')}
    ${[[17, 25.2, -10], [25.4, 25.4, 8], [30.6, 26.4, -6]].map(([x, y, a]) => turn(a, x, y, `${wash(ell(x, y, 2.4, 1), '#b8886a', 0.95)}${ink(ell(x, y, 2.4, 1), 0.3, '#6a3a20', 0.7)}`)).join('')}
    ${bits([[14, 24.4], [22.6, 26.8], [33, 25.6], [28.6, 23.8]], GREEN, 1.1)}
    ${wash(ell(39.6, 39.4, 5.6, 2.2), PORC, 1)}${ink(ell(39.6, 39.4, 5.6, 2.2), 0.45, INDIGO, 0.7)}${[[37.6, 38.6], [40.2, 38.2], [41.6, 39.4], [38.8, 39.8]].map(([x, y]) => `${wash(ell(x, y, 1.2, 0.9), '#ecdde8', 0.97)}${ink(ell(x, y, 1.2, 0.9), 0.3, '#9a6a8a', 0.8)}`).join('')}`,

  // Pains ananas : croûte dorée craquelée en carreaux, beurre froid
  boluobao: `${bg(PINK2)}${plate(32, 19, 8.6)}
    ${[[16.4, 29.6], [31.4, 30.4]].map(([x, y]) => `${wash(ell(x, y + 1.4, 7.6, 4), '#c98a3a', 0.96)}${wash(`M${x - 7.6} ${y + 1}q0-7.4 7.6-7.4t7.6 7.4q-7.6 2.4-15.2 0z`, '#eab45a', 0.97)}${wash(`M${x - 4.6} ${y - 3.4}q3-2.2 7-1`, '#f8dc96', 0.8, false)}
      ${ink(`M${x - 7.6} ${y + 1}q0-7.4 7.6-7.4t7.6 7.4`, 0.5, '#8a5a1e', 0.85)}${ink(`M${x - 5.4} ${y - 2.4}l7 5.2M${x - 2.4} ${y - 5}l8 6.2M${x - 6.6} ${y + 0.4}l3.4 2.2M${x + 5.4} ${y - 2.4}l-7 5.2M${x + 2.4} ${y - 5}l-8 6.2M${x + 6.6} ${y + 0.4}l-3.4 2.2`, 0.4, '#b9782a', 0.75)}`).join('')}
    ${wash(R(28.4, 28.2, 6, 2.4), '#fbe9a4', 0.97)}${ink(R(28.4, 28.2, 6, 2.4), 0.35, '#c9a44a', 0.8)}`,

  // Tartelettes aux œufs : pâte dorée cannelée, crème jaune brillante
  danta: `${bg(OCHRE2)}${plate(32, 19, 8.6)}
    ${[[16, 28.4], [31.6, 28.4], [23.8, 34]].map(([x, y]) => `${wash(ell(x, y + 1.2, 6.6, 3.6), '#c98a3a', 0.96)}${wash(ell(x, y, 6.4, 3.4), '#e8b056', 0.97)}${ink(ell(x, y, 6.4, 3.4), 0.45, '#8a5a1e', 0.85)}
      ${ink([0, 40, 80, 120, 160, 200, 240, 280, 320].map(d => { const t = d * Math.PI / 180; return `M${(x + 6.4 * Math.cos(t)).toFixed(1)} ${(y + 3.4 * Math.sin(t)).toFixed(1)}l${(-0.9 * Math.cos(t)).toFixed(1)} ${(-0.5 * Math.sin(t)).toFixed(1)}`; }).join(''), 0.4, '#9a6a2a', 0.7)}
      ${wash(ell(x, y - 0.2, 4.8, 2.4), '#f6cc3e', 0.97)}${wash(ell(x - 1.4, y - 0.8, 1.8, 0.7), '#fff2b0', 0.85, false)}`).join('')}`,

  // Nouilles aux wontons : bouillon clair, nouilles fines, raviolis aux crevettes
  yuntunmian: `${bg(INDIGO2)}${steam([18, 30], 14)}${bowl(26)}
    ${wash(ell(24, 26.4, 15.4, 4.2), '#f0dfae', 0.9)}
    ${[[13.6, 26.4], [33, 26.2]].map(([x, y]) => `${wash(`M${x - 3.4} ${y + 0.6}q.4-3.6 3.4-3.6q3 0 3.4 3.6q-3.4 1.4-6.8 0z`, '#fbf4e4', 0.96)}${wash(ell(x, y - 0.6, 1.6, 1), SHRIMP, 0.6, false)}${ink(`M${x - 3.4} ${y + 0.6}q.4-3.6 3.4-3.6q3 0 3.4 3.6`, 0.4, GREY, 0.8)}${ink(`M${x - 3.4} ${y + 0.6}q-1 .4-1.4-.4M${x + 3.4} ${y + 0.6}q1 .4 1.4-.4`, 0.4, GREY, 0.7)}`).join('')}
    ${ink('M17 24.6q2-1.4 4 0t4 0t4 0M17.4 25.8q2-1.4 4 0t4 0t4 0M17 27q2-1.4 4 0t4 0t4 0M18 23.6q2-1.2 4 0t4 0t3 0', 0.55, '#d8a83a', 0.95)}
    ${bits([[16, 27.6], [30, 27.8], [24, 28.4], [27.4, 23.6]], GREEN, 1.1)}`,

  // Riz au porc braisé : riz blanc, porc brillant, œuf braisé
  luroufan: `${bg(JADE2)}${bowl(26)}
    ${wash(ell(24, 26.4, 15.4, 4.2), '#fbf8ee', 0.98)}${dots([[11, 26.6], [13, 28], [35, 26.4], [33.4, 28], [12.6, 25], [36, 25.2]], '#d8d2c0', 0.45, 0.9)}
    ${wash('M14 26q2-4 9-4.4q7 0 9 4.4q-9 3-18 0z', '#6a3014', 0.96)}${dots([[17, 24.6], [20, 23.4], [23, 24.2], [26, 23.4], [28.6, 24.6], [21.6, 25.4], [25, 25.6]], '#c98a5a', 0.5, 0.9)}${wash(ell(22, 23.4, 3, 0.7), '#e8b088', 0.5, false)}
    ${wash(ell(31.6, 25.4, 3.6, 2.6), '#9a5a2a', 0.97)}${wash(ell(31.6, 25.2, 2.4, 1.6), '#f6f0e0', 0.97)}${wash(circ(31.6, 25.2, 1.1), '#f2b830', 1)}
    ${wash('M11 25q2-1.6 4.6-.4q-2 1.4-4.6.4z', '#f0d23e', 0.95)}${bits([[16, 27.4], [29, 27.6]], GREEN, 1.1)}`,

  // Soupe de nouilles au bœuf : bouillon rouge, jarret, pak-choï
  niuroumian: `${bg(PINK2)}${steam([19, 29], 14)}${ink('M30 20l14-14M32.6 21.4l12-15', 1.2, BROWN)}${bowl(26)}
    ${wash(ell(24, 26.4, 15.4, 4.2), '#a8401e', 0.95)}${dots([[12, 26], [16, 27.6], [33, 27.6], [36, 25.6], [27, 28]], '#e0702a', 0.7, 0.7)}
    ${ink('M15 27.4q2-1.2 4 0t4 0t4 0t4 0', 0.6, '#f1dca0', 0.95)}
    ${[[15.6, 25], [21, 23.8], [26.6, 25.4]].map(([x, y]) => `${wash(`M${x - 2.4} ${y}q.4-2.2 2.6-2.2q2.4.2 2.4 2.4q-.4 1.8-2.6 1.8q-2.2-.2-2.4-2z`, '#6a2a12', 0.97)}${ink(`M${x - 1.2} ${y - 0.8}q1.2.6 2.4 0`, 0.35, '#c98a6a', 0.8)}`).join('')}
    ${wash('M30 25.6q3-4.4 7-2q-2 3.6-7 2z', '#5f9a3e', 0.96)}${wash('M30 25.6q3-1.6 5.6-1.4', '#e3ecc6', 0.9, false)}${ink('M30 25.6q3-4.4 7-2', 0.4, '#2e5a1e', 0.8)}${bits([[19, 26.6], [24, 27.4]], GREEN, 1.1)}`,

  // Thé aux perles : thé au lait glacé, perles noires, grosse paille
  naicha: `${bg(OCHRE2)}${wash(ell(24, 43.4, 10, 1.6), INK, 0.14, false)}
    ${washS('M31 3l-5.6 30', '#d9607a', 2.6, 0.95)}
    ${wash('M14.6 13h18.8l-2.6 28q-.2 1.8-2 1.8h-9.6q-1.8 0-2-1.8z', '#e2c49a', 0.95)}${wash('M15.6 13h16.8l-.4 4.4h-16z', '#f4ead8', 0.6, false)}
    ${[[18.6, 17.4], [24.6, 18.6], [21, 21.6]].map(([x, y]) => `${wash(R(x, y, 3.6, 3), '#fbf8f2', 0.5, false)}${ink(R(x, y, 3.6, 3), 0.3, '#ffffff', 0.7)}`).join('')}
    ${dots([[18.6, 40.4], [21, 40.6], [23.4, 40.6], [25.8, 40.6], [28.2, 40.4], [19.4, 38.2], [21.8, 38.4], [24.2, 38.2], [26.6, 38.4], [29, 38], [20.6, 36], [23, 36.2], [25.4, 36], [27.8, 36.2], [22, 34]], '#3a2418', 1.1, 0.95)}
    ${ink('M14.6 13h18.8l-2.6 28q-.2 1.8-2 1.8h-9.6q-1.8 0-2-1.8z', 0.6, GREY, 0.85)}${ink('M14 13h20', 1, GREY, 0.8)}${ink('M17 15.6l1.6 24', 0.5, '#ffffff', 0.6)}`,
});
