// Bao le panda, moine de Shaolin (少林), à l'encre et à l'aquarelle (source des images de art/bao/).
// Robe safran à col croisé, ceinture rouge nouée, chapelet de bois, bandes molletières et bâton de moine.
// Sa pose suit son énergie : en forme il salue poing contre paume, un peu las il boit son thé assis en tailleur,
// fatigué il bâille appuyé sur son bâton, épuisé il s'affaisse, endormi il médite… et s'endort sur son coussin.
// Dessin dans un carré de 96 × 96.
import { PAL, circ, ell, wash, ink, blot } from './art-encre.js';

const { INK, VERM, PINK, INDIGO, INDIGO2, PAPER } = PAL;
const BEAD = '#6b3a1c';
// La robe : safran par défaut ; un skin légendaire en change les couleurs (baoDe)
const ROBE0 = { ROBE: '#df9a3c', ROBE2: '#c47a26', ROBE3: '#f0be6e', COLLAR: '#8e3a1f', SASH: '#a8301f', WOOD: '#8a5a2c' };
let { ROBE, ROBE2, ROBE3, COLLAR, SASH, WOOD } = ROBE0;
const robe = (r = {}) => { ({ ROBE, ROBE2, ROBE3, COLLAR, SASH, WOOD } = { ...ROBE0, ...r }); };
const GOLD2 = '#f3d27a';
const FUR = '#2b2624', FUR2 = '#4a4340', WRAP = '#ece1c6', CREAM = '#fbf7ee';
const washS = (d, c, w, o = 0.9) => `<g filter="url(#aq)"><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/></g>`;
// Fond plein sous un lavis : le grain de l'aquarelle ne laisse plus voir ce qui est derrière
const solid = (d, c) => `<path d="${d}" fill="${c}"/>`;
const at = (x, y, body, extra = '') => `<g transform="translate(${x} ${y})${extra}">${body}</g>`;

/* ---------- La tête : ronde, grande, avec de grands yeux brillants ---------- */

// Œil ouvert : grand iris brun, pupille, un gros reflet et un petit
const eyeOpen = (x, y, dx = 0, dy = 0) => `<ellipse cx="${x}" cy="${y}" rx="3.7" ry="4.1" fill="${CREAM}"/><g transform="translate(${dx} ${dy})"><ellipse cx="${x + 0.15}" cy="${y + 0.35}" rx="3.1" ry="3.5" fill="#5e3416"/>
  <ellipse cx="${x + 0.15}" cy="${y + 0.9}" rx="2" ry="2.2" fill="#120d0b"/><ellipse cx="${x + 0.2}" cy="${y + 2.2}" rx="2.2" ry="1" fill="#8a5a2e" opacity=".55"/>
  <circle cx="${x + 1.2}" cy="${y - 1}" r="1.45" fill="#fff"/><circle cx="${x - 1}" cy="${y + 1.7}" r=".6" fill="#fff" opacity=".9"/></g>`;
// Étoile à quatre branches (yeux brillants)
const star4 = (x, y, r) => `<path d="M${x} ${y - r}q.5 ${r - .5} ${r} ${r}q-${r - .5} .5-${r} ${r}q-.5-${r - .5}-${r}-${r}q${r - .5}-.5 ${r}-${r}z" fill="#fff"/>`;
const EL = 38.6, ER = 57.4, EY = 38;
const EYES = {
  open: `${eyeOpen(EL, EY)}${eyeOpen(ER, EY)}`,
  // Paupières mi-closes (las)
  lids: `${eyeOpen(EL, EY + 0.6)}${eyeOpen(ER, EY + 0.6)}${blot(`M${EL - 4} ${EY}q4-4 8 0v-4.6h-8z`, FUR, 1)}${blot(`M${ER - 4} ${EY}q4-4 8 0v-4.6h-8z`, FUR, 1)}${ink(`M${EL - 4} ${EY + 0.2}q4-2 8 0M${ER - 4} ${EY + 0.2}q4-2 8 0`, 0.8, CREAM, 0.9)}`,
  // Yeux qui rient (^ ^) : joie, fête
  happy: ink(`M${EL - 3.4} ${EY + 1.2}q3.4-4.6 6.8 0M${ER - 3.4} ${EY + 1.2}q3.4-4.6 6.8 0`, 1.3, CREAM, 0.97),
  // Yeux étoilés : émerveillé
  star: `${eyeOpen(EL, EY)}${eyeOpen(ER, EY)}${star4(EL + 0.2, EY + 0.4, 2.4)}${star4(ER + 0.2, EY + 0.4, 2.4)}`,
  // Regards : vers le bas (il lit), vers le haut à droite (il réfléchit)
  down: `${eyeOpen(EL, EY + 0.4, 0.1, 1.5)}${eyeOpen(ER, EY + 0.4, 0.1, 1.5)}${blot(`M${EL - 4} ${EY + 0.6}q4-3 8 0v-5.4h-8z`, FUR, 0.9)}${blot(`M${ER - 4} ${EY + 0.6}q4-3 8 0v-5.4h-8z`, FUR, 0.9)}`,
  up: `${eyeOpen(EL, EY, 1.1, -1.6)}${eyeOpen(ER, EY, 1.1, -1.6)}`,
  // Clin d'œil : œil droit fermé
  wink: `${eyeOpen(EL, EY)}${ink(`M${ER - 3.2} ${EY + 0.8}q3.2-3.8 6.4 0`, 1.3, CREAM, 0.97)}`,
  // Yeux fermés, en arcs souriants (bâillement, sommeil)
  closed: ink(`M${EL - 3.2} ${EY + 0.4}q3.2 2.8 6.4 0M${ER - 3.2} ${EY + 0.4}q3.2 2.8 6.4 0`, 1.2, CREAM, 0.95),
  // Yeux épuisés (en spirale)
  spiral: ink(`M${EL} ${EY}m-.4 0a.4 .4 0 1 1 .8 0a1.3 1.3 0 1 1-2.2 -.6a2.2 2.2 0 1 1 3.8 1.5M${ER} ${EY}m-.4 0a.4 .4 0 1 1 .8 0a1.3 1.3 0 1 1-2.2 -.6a2.2 2.2 0 1 1 3.8 1.5`, 0.85, CREAM, 0.95),
};
const MOUTHS = {
  // Petit museau en « ω », langue rose
  smile: `${ink('M45.6 46.2q1.2 1.5 2.4 0q1.2 1.5 2.4 0', 0.85, FUR)}${wash('M46.6 47q1.4 1.8 2.8 0q-1.4.8-2.8 0z', '#e07a86', 0.8, false)}`,
  flat: ink('M46 46.6q2 .7 4 0', 0.85, FUR),
  yawn: `${blot(ell(48, 47.4, 2.6, 3), '#3a1a16', 0.95)}${wash(ell(48, 48.6, 1.7, 1.2), '#e07a86', 0.95, false)}`,
  wobble: ink('M45.4 46.8q.9-1 1.8 0q.9 1 1.8 0q.9-1 1.8 0', 0.8, FUR),
  // Grand sourire ouvert, langue rose
  grin: `${blot('M44.4 46q3.6 5.2 7.2 0z', '#3a1a16', 0.96)}${wash(ell(48, 49, 1.9, 1), '#e07a86', 0.95, false)}${ink('M44.2 46h7.6', 0.7, FUR)}`,
  cheer: `${blot('M43.6 45.8q4.4 8 8.8 0z', '#3a1a16', 0.96)}${wash(ell(48, 49.8, 2.6, 1.5), '#e07a86', 0.95, false)}${ink('M43.4 45.8h9.2', 0.7, FUR)}`,
  // Petit « o » : surpris ou songeur
  o: `${blot(ell(48, 47.4, 1.4, 1.7), '#3a1a16', 0.95)}`,
  smirk: ink('M45 46.8q2.6 1.8 5.4-.6', 0.9, FUR),
  sleep: `<ellipse cx="48" cy="46.6" rx="1.1" ry=".85" fill="${FUR}" opacity=".85"/>`,
};

// Sourcils : petits traits crème sur les taches noires, ils portent toute l'expression
const BROWS = {
  up: `M${EL - 3.6} ${EY - 5.6}q3.2-2.2 6.6-.6M${ER - 3} ${EY - 6.2}q3.4-1.6 6.6.6`,
  flat: `M${EL - 3.6} ${EY - 4.6}q3.4-.6 6.6.2M${ER - 3} ${EY - 4.4}q3.2-.8 6.6-.2`,
  worry: `M${EL - 3.6} ${EY - 4.2}q3.4-1.6 6.4-3.4M${ER + 3.4} ${EY - 4.2}q-3.4-1.6-6.4-3.4`,
  // Sourcils froncés : concentré, déterminé
  angry: `M${EL - 3.8} ${EY - 7}q3.2 .6 6.8 3.4M${ER + 3.8} ${EY - 7}q-3.2 .6-6.8 3.4`,
  calm: `M${EL - 3.4} ${EY - 4.4}q3.2 1.8 6.4 0M${ER - 3} ${EY - 4.4}q3.2 1.8 6.4 0`,
};
// Le visage du panda ; chaque animal du zodiaque (ANIMAUX, plus bas) en remplace les oreilles, la couleur et les marques
const PANDA = {
  face: CREAM, line: FUR, lid: CREAM, lidc: FUR, paw: FUR, paw2: FUR2, patch: true,
  back: () => `${blot(circ(28.4, 18, 8.2), FUR, 0.95)}${blot(circ(67.6, 18, 8.2), FUR, 0.95)}${wash(circ(29.2, 19, 4.2), '#7a6a66', 0.7, false)}${wash(circ(66.8, 19, 4.2), '#7a6a66', 0.7, false)}`,
  mark: () => '', front: () => '', crown: () => '',
  nose: () => `${blot('M45.8 42.6c1.1-1.2 3.3-1.2 4.4 0c.4 1.1-.9 2.4-2.2 2.4s-2.6-1.3-2.2-2.4z', FUR, 0.96)}<ellipse cx="47.2" cy="42.9" rx=".9" ry=".45" fill="#fff" opacity=".6"/>`,
};
let T = PANDA;
// Mélange de deux couleurs « #rrggbb » : t = 0 la première, t = 1 la seconde
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
function head({ eyes = 'open', mouth = 'smile', blush = 0.6, brows = 'up' } = {}) {
  const FACE = 'M23.4 35.4c0-13.8 10.6-21.6 24.6-21.6s24.6 7.8 24.6 21.6c0 12.4-10.8 19.8-24.6 19.8S23.4 47.8 23.4 35.4z';
  // Les yeux ont été écrits pour le panda (traits crème sur taches noires) : on les repeint pour les autres
  const yeux = T === PANDA ? EYES[eyes] : EYES[eyes].replaceAll(`stroke="${CREAM}"`, `stroke="${T.lid}"`).replaceAll('fill="#2b2624"', `fill="${T.lidc}"`).replaceAll('#5e3416', T.iris || '#5e3416');
  // Fourrure en volume : lumière au centre, ombre teintée vers les bords, joues duveteuses
  const ombre = mix(T.face, '#40283a', 0.3), clair = mix(T.face, '#ffffff', 0.55);
  const volume = `<defs><radialGradient id="fg" cx=".42" cy=".34" r=".78"><stop offset=".35" stop-color="${clair}" stop-opacity="0"/><stop offset="1" stop-color="${ombre}" stop-opacity="${T === PANDA ? 0.55 : 0.85}"/></radialGradient></defs><path d="M24 35.4c0-13.4 10.4-21 24-21s24 7.6 24 21c0 12-10.6 19.2-24 19.2S24 47.4 24 35.4z" fill="url(#fg)"/>`;
  return `${wash(ell(48, 57.4, 15.6, 3.6), INK, 0.2, false)}
    ${T.back()}
    ${solid('M24 35.4c0-13.4 10.4-21 24-21s24 7.6 24 21c0 12-10.6 19.2-24 19.2S24 47.4 24 35.4z', T.face)}${wash(FACE, T.face, 1, false)}
    ${volume}
    ${T.mark()}
    ${wash(ell(44, 21.6, 10, 4.4), T === PANDA ? '#ffffff' : clair, T === PANDA ? 0.75 : 0.6, false)}
    ${ink('M26.4 30c1.2-6.4 5.4-11 11.4-13', 1.1, '#fff', 0.85)}${ink('M60.4 17.8c4.6 2.2 8.2 6.4 9.4 11.6', 0.8, '#e9dfd0', 0.7)}
    ${ink('M44.6 55.4l-.6 1.6M48 55.8v1.8M51.4 55.4l.6 1.6', 0.7, T.line, 0.5)}
    ${T === PANDA ? ink('M46.4 14.6q.4-3.2 2.8-3.6q-1 1.6-.4 3.6M49.6 14.4q1.8-2.4 3.8-1.9q-1.6.8-1.9 2.1', 0.95, FUR, 0.8) : ''}
    ${ink('M24.2 39.4l-1.7.9M25.2 43l-1.6 1.1M71.8 39.4l1.7.9M70.8 43l1.6 1.1', 0.7, ombre, 0.85)}${ink('M25 36.6l-2.6-.4M26.2 41.4l-2.8.6M71 36.6l2.6-.4M69.8 41.4l2.8.6M30 51l-1.4 1.8M66 51l1.4 1.8', 0.6, ombre, 0.7)}
    ${wash('M27.6 44c4.6 7 11.6 9.6 20.4 9.6s15.8-2.6 20.4-9.6c-3.4 2.2-10 4-20.4 4S31 46.2 27.6 44z', ombre, 0.45, false)}
    ${ink('M23.6 37.4c1 11.4 10.8 17.6 24.4 17.6s23.4-6.2 24.4-17.6', 1.25, T.line, 0.55)}${ink('M37.4 16.2c3.4-1.4 7-2.2 10.6-2.2s7.2.8 10.6 2.2', 0.9, T.line, 0.28)}
    ${T.patch ? `<g transform="rotate(34 ${EL - 0.4} ${EY - 0.4})">${blot(ell(EL - 0.4, EY - 0.4, 6.4, 7.6), FUR, 0.93)}</g>
    <g transform="rotate(-34 ${ER + 0.4} ${EY - 0.4})">${blot(ell(ER + 0.4, EY - 0.4, 6.4, 7.6), FUR, 0.93)}</g>` : ''}
    ${yeux}
    ${ink(BROWS[brows], 1.05, T.lid, T === PANDA ? 0.9 : 0.75)}
    ${T.nose()}
    ${ink('M41.6 45.6h.1M54.4 45.6h.1M40.2 47.4h.1M55.8 47.4h.1', 0.9, T.line, 0.28)}
    ${MOUTHS[mouth]}
    ${T.front()}
    ${T.crown()}
    ${blush ? `${wash(ell(31.4, 45.4, 3.8, 2.5), PINK, blush, false)}${wash(ell(64.6, 45.4, 3.8, 2.5), PINK, blush, false)}` : ''}`;
}

/* ---------- Le moine : robe, ceinture, chapelet ---------- */

// Chapelet de bois autour du cou, avec la grosse perle et son gland rouge
function beads(cx = 48, cy = 52, rx = 13.4, ry = 8.4, from = 0.06, to = 0.94) {
  let s = '';
  for (let i = 0; i <= 12; i++) {
    const t = from + (to - from) * (i / 12);
    const a = Math.PI * t;
    const x = cx - Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    s += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.75" fill="${BEAD}"/><circle cx="${(x - 0.5).toFixed(2)}" cy="${(y - 0.6).toFixed(2)}" r=".55" fill="#c98a52" opacity=".9"/>`;
  }
  const by = cy + ry + 2.6;
  return `${s}<circle cx="${cx}" cy="${by}" r="2.6" fill="${BEAD}"/><circle cx="${cx - 0.8}" cy="${by - 0.9}" r=".8" fill="#c98a52"/>
    ${ink(`M${cx} ${by + 2.4}v3.2`, 1, SASH)}${blot(`M${cx - 1.6} ${by + 5.2}h3.2l.8 4.4h-4.8z`, SASH, 0.9)}`;
}

// Robe debout : col croisé, plis, ceinture nouée, bandes molletières et chaussons
function robeStanding({ legs = 'stance' } = {}) {
  const feet = legs === 'stance'
    ? `${wash('M32.4 79h9l-.8 7.4h-7.4z', WRAP, 0.96)}${wash('M54.6 79h9l-.8 7.4h-7.4z', WRAP, 0.96)}
       ${ink('M32.8 81.4l8.2 1.4M33 84l7.8 1.4M55 81.4l8.2 1.4M55.2 84l7.8 1.4', 0.6, '#a8987a', 0.9)}
       ${blot(ell(36.4, 89.2, 6.2, 3), FUR, 0.95)}${blot(ell(59.6, 89.2, 6.2, 3), FUR, 0.95)}`
    : `${wash('M37.6 79h8.4l-.6 7.4h-7.2z', WRAP, 0.96)}${wash('M50 79h8.4l-.6 7.4h-7.2z', WRAP, 0.96)}
       ${ink('M38 81.4l7.6 1.2M38.2 84l7.2 1.2M50.4 81.4l7.6 1.2M50.6 84l7.2 1.2', 0.6, '#a8987a', 0.9)}
       ${blot(ell(41.6, 89.2, 5.6, 2.8), FUR, 0.95)}${blot(ell(54.4, 89.2, 5.6, 2.8), FUR, 0.95)}`;
  return `${feet}
    ${solid('M30.6 50.4c-4.2 7.4-7.4 16.2-7.2 24.4c.2 4.4 9 6.4 24.6 6.4s24.4-2 24.6-6.4c.2-8.2-3-17-7.2-24.4c-7-3.8-27.8-3.8-34.8 0z', ROBE)}${wash('M30 50c-4.4 7.6-7.6 16.6-7.4 25c.2 4.6 9.2 6.6 25.4 6.6s25.2-2 25.4-6.6c.2-8.4-3-17.4-7.4-25c-7-4-29-4-36 0z', ROBE, 0.97)}
    ${wash('M30 50c-4.4 7.6-7.6 16.6-7.4 25c.4 2 2.6 3.4 6.4 4.4c.6-10.6 1.6-20.6 3.4-30z', ROBE2, 0.45, false)}
    ${wash('M66 50c4.4 7.6 7.6 16.6 7.4 25c-.4 2-2.6 3.4-6.4 4.4c-.6-10.6-1.6-20.6-3.4-30z', ROBE2, 0.45, false)}
    ${ink('M36 70.4c-.4 3.4-.6 6.4-.6 9.4M48 70.8v10.6M60 70.4c.4 3.4.6 6.4.6 9.4M42 71c-.2 3.2-.2 6.2-.2 9.8M54 71c.2 3.2.2 6.2.2 9.8', 0.6, ROBE2, 0.85)}
    ${wash('M23 74.4c.2 4.6 9.2 6.6 25 6.6s24.8-2 25-6.6l.2 1.2c-.2 4.6-9.2 6.6-25.2 6.6s-25-2-25.2-6.6z', ROBE2, 0.85, false)}
    ${ink('M30 50c-4.4 7.6-7.6 16.6-7.4 25c.2 4.6 9.2 6.6 25.4 6.6s25.2-2 25.4-6.6c.2-8.4-3-17.4-7.4-25', 0.9, '#7a4a16', 0.6)}
    ${wash('M40 54c3 3 6 5 8 9c2-4 5-6 8-9c-4-1-12-1-16 0z', ROBE3, 0.55, false)}
    ${wash('M33 52c4-2.4 10-3.4 15-3.4c-6 1.2-11 3.6-15 7.6z', ROBE3, 0.7, false)}${wash('M63 52c-4-2.4-9-3.4-13-3.4c5 1.2 9 3.6 13 7.6z', ROBE3, 0.5, false)}
    ${wash('M37.4 47.4l17.8 20.2l3.4-2.4l-15.8-19.6z', COLLAR, 0.92)}${wash('M58.6 47.4l-9.6 11l2.6 2.4l9.6-11.6z', COLLAR, 0.9)}
    ${ink('M37.8 46.8l17.6 20M58.4 46.8l-9.4 10.8', 0.7, CREAM, 0.85)}${ink('M39 48.4l16 18.2M57.6 48.4l-8.4 9.8', 0.4, '#e8b84a', 0.9)}
    ${wash('M25.4 64.6q22.6 4.4 45.2 0l.6 5.2q-23.2 4.2-46.4 0z', SASH, 0.94)}${ink('M25.4 64.6q22.6 4.4 45.2 0', 0.6, '#6a1a10', 0.7)}${ink('M26 67.2q22 4.2 44 0', 0.45, '#e8b84a', 0.85)}${ink('M26 65.8q22 4.2 44 0', 0.4, '#d4655a', 0.6)}
    ${blot(circ(59.4, 67.2, 2.4), SASH, 0.96)}${wash(circ(58.6, 66.4, 0.9), '#e08a7a', 0.8, false)}${wash('M58.4 68.8l-2.4 9.4l2.4.4l1.8-9.4zM60.4 68.8l2.4 9l-2.2.8l-1.8-9.2z', SASH, 0.92)}`;
}

// Robe assise en tailleur : la robe s'étale, les jambes croisées devant
function robeSeated(dy = 0) {
  const y = v => (v + dy).toFixed(1);
  return `${solid(`M31 ${y(50)}c-3 8-6 16-10 22c-3.6 5.6-1.6 11 5.6 12.4c12 2 31 2 43 0c7.2-1.4 9.2-6.8 5.6-12.4c-4-6-7-14-10-22c-7-3.8-27.2-3.8-34.2 0z`, ROBE)}${wash(`M30.4 ${y(49.6)}c-3 8-6 16-10 22c-4 6-2 12 6 13.4c12 2 32 2 44 0c8-1.4 10-7.4 6-13.4c-4-6-7-14-10-22c-7-4.2-28.2-4.2-35.2 0z`, ROBE, 0.97)}
    ${wash(`M30.4 ${y(49.6)}c-3 8-6 16-10 22c-2 3-2.4 6-1.2 8.4c3-6 7-17 11.2-30.4z`, ROBE2, 0.45, false)}
    ${wash(`M65.6 ${y(49.6)}c3 8 6 16 10 22c2 3 2.4 6 1.2 8.4c-3-6-7-17-11.2-30.4z`, ROBE2, 0.45, false)}
    ${wash(`M22 ${y(80)}c8-6 18-7.4 26-7.4s18 1.4 26 7.4c-6 4-18 5.4-26 5.4s-20-1.4-26-5.4z`, ROBE3, 0.75, false)}
    ${ink(`M24 ${y(80.4)}c8-5.6 16-7 24-7s16 1.4 24 7M34 ${y(74)}q4 6 2 11M62 ${y(74)}q-4 6-2 11`, 0.7, ROBE2, 0.85)}
    ${blot(ell(30, +y(82.4), 7.4, 3.4), FUR, 0.94)}${blot(ell(66, +y(82.4), 7.4, 3.4), FUR, 0.94)}
    ${wash(ell(27.6, +y(82.6), 2.8, 1.8), '#7a6f6a', 0.7, false)}${wash(ell(68.4, +y(82.6), 2.8, 1.8), '#7a6f6a', 0.7, false)}
    ${wash(`M37.4 ${y(47.4)}l17.8 20.2l3.4-2.4l-15.8-19.6z`, COLLAR, 0.92)}${wash(`M58.6 ${y(47.4)}l-9.6 11l2.6 2.4l9.6-11.6z`, COLLAR, 0.9)}
    ${wash(`M27.4 ${y(64.6)}q20.6 4.4 41.2 0l.6 5.2q-21.2 4.2-42.4 0z`, SASH, 0.94)}${blot(circ(59.4, +y(67.2), 2.4), SASH, 0.96)}`;
}

// Manche large et patte qui en sort
const sleeve = (d, folds = '') => `${solid(d, ROBE)}${wash(d, ROBE, 0.97)}${folds ? ink(folds, 0.6, ROBE2, 0.9) : ''}${ink(d, 0.7, '#7a4a16', 0.55)}`;
// Bande de tissu blanc au poignet, comme les moines combattants
const wrap = (x, y, rot = 0) => `<g transform="rotate(${rot} ${x} ${y})">${wash(`M${x - 3.4} ${y - 1.6}h6.8v3.2h-6.8z`, WRAP, 0.97)}${ink(`M${x - 3} ${y - 0.4}l6 .8M${x - 3} ${y + 1}l6 .8`, 0.5, '#a8987a', 0.9)}</g>`;
const cuff = d => wash(d, COLLAR, 0.9);
const paw = (x, y, r = 3.4) => `${blot(circ(x, y, r), T.paw, 0.95)}${wash(circ(x - r * 0.3, y - r * 0.3, r * 0.35), T.paw2, 0.6, false)}`;
// Bâton de moine, cerclé de rouge aux deux bouts
const staff = (x1, y1, x2, y2) => {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
  const band = t => `M${(x1 + dx * t - ux * 1.6).toFixed(1)} ${(y1 + dy * t - uy * 1.6).toFixed(1)}L${(x1 + dx * t + ux * 1.6).toFixed(1)} ${(y1 + dy * t + uy * 1.6).toFixed(1)}`;
  return `${washS(`M${x1} ${y1}L${x2} ${y2}`, WOOD, 3.4, 0.95)}${ink(`M${x1} ${y1}L${x2} ${y2}`, 0.5, '#4a2a10', 0.7)}${ink(`M${x1 + 0.6} ${y1}L${x2 + 0.6} ${y2}`, 0.6, '#c48a50', 0.6)}
    ${ink(band(0.05) + band(0.95), 3.6, VERM, 0.95)}`;
};
const shadow = (w = 26) => wash(ell(48, 90.6, w, 3), INK, 0.13, false);
const sweat = (x, y) => wash(`M${x} ${y}c1.8 2.4 2.8 3.8 2.8 5a2.8 2.8 0 0 1-5.6 0c0-1.2 1-2.6 2.8-5z`, INDIGO2, 0.9);

const makeBao = () => ({
  // En pleine forme : le salut de Shaolin, poing droit contre paume gauche, bâton dans le dos
  'bao-forme': `${shadow()}
    ${staff(20, 89, 78, 20)}
    ${robeStanding()}
    ${sleeve('M31 50.6c-5.6 4.4-8 10-6.4 14.6c1.8 3.4 9.4 2.4 15.4-1.8l3.2-4.6c-3-4.4-7-7.4-12.2-8.2z', 'M28 58q3 2 8 0M27 62q4 1.6 9-.6')}${cuff('M38.4 67.6l4.4-5.8l2.4 1.6l-4.6 5.8z')}
    ${sleeve('M65 50.6c5.6 4.4 8 10 6.4 14.6c-1.8 3.4-9.4 2.4-15.4-1.8l-3.2-4.6c3-4.4 7-7.4 12.2-8.2z', 'M68 58q-3 2-8 0M69 62q-4 1.6-9-.6')}${cuff('M57.6 67.6l-4.4-5.8l-2.4 1.6l4.6 5.8z')}
    ${wrap(42.4, 65.2, -50)}${wrap(53.6, 65.2, 50)}
    ${beads()}
    ${blot('M50.6 56.4c2.4-.6 4.2.8 4.4 3.4l.4 7.4c.1 1.8-1.4 3-3.2 2.8l-3.2-.4c-1.4-.2-2.2-1.4-2.2-2.8l.2-7.6c0-1.4 1.6-2.6 3.6-2.8z', T.paw, 0.95)}
    ${ink('M50.6 57.6v4M52.6 57.4v4.2M54.2 58.4v3.6', 0.55, T.paw2, 0.95)}
    ${paw(44.2, 64.8, 4.2)}${ink('M41.4 63.2q2.8-1.2 5.6 0M41.6 65.6q2.8-1.2 5.4 0M41.8 68q2.6-1 5 0', 0.6, '#6a625e', 0.95)}
    ${head({ eyes: 'open', mouth: 'smile' })}
    ${['M12 30l1.2 2.8l2.8 1.2l-2.8 1.2l-1.2 2.8l-1.2-2.8l-2.8-1.2l2.8-1.2z', 'M83 40l.9 2.1l2.1.9l-2.1.9l-.9 2.1l-.9-2.1l-2.1-.9l2.1-.9z', 'M17 14l.7 1.6l1.6.7l-1.6.7l-.7 1.6l-.7-1.6l-1.6-.7l1.6-.7z'].map(d => wash(d, '#e8b84a', 0.95)).join('')}
    ${wash('M86 30.6c-1.2-1.6-3.6-.8-3.4 1.2c.2 1.8 3.4 3.6 3.4 3.6s3.2-1.8 3.4-3.6c.2-2-2.2-2.8-3.4-1.2z', '#e0707e', 0.9)}`,

  // Un peu las : assis en tailleur, il boit son thé ; le bâton repose à côté
  'bao-las': `${shadow(32)}
    ${staff(76, 88, 86, 30)}
    ${robeSeated()}
    ${sleeve('M31 50.6c-5 5-7 11-5 15.6c2 3.4 9 3 14.6-.6l2-4.4c-3-4.4-6.6-9.4-11.6-10.6z')}${cuff('M37.6 65.4l3.6-5.6l2.6 1.4l-3.6 5.8z')}
    ${sleeve('M65 50.6c5 5 7 11 5 15.6c-2 3.4-9 3-14.6-.6l-2-4.4c3-4.4 6.6-9.4 11.6-10.6z')}${cuff('M58.4 65.4l-3.6-5.6l-2.6 1.4l3.6 5.8z')}
    ${beads()}
    ${wash('M40.4 61.6h15.2l-2.2 8.8q-5.4 2.2-10.8 0z', CREAM, 1)}${ink('M40.4 61.6h15.2l-2.2 8.8q-5.4 2.2-10.8 0z', 0.7, INDIGO, 0.9)}
    ${wash(ell(48, 61.6, 7.6, 1.5), '#a8783e', 0.9, false)}${ink('M42.4 65.8q2.8-1.8 5.6 0t5.6 0', 0.9, INDIGO)}
    ${paw(40.6, 66, 3.4)}${paw(55.4, 66, 3.4)}
    ${ink('M45.4 59.6q-1.4-2.2.3-4.2M50.6 59.6q-1.4-2.2.3-4.2', 0.7, INDIGO2, 0.85)}
    ${head({ eyes: 'lids', mouth: 'flat', blush: 0.3, brows: 'flat' })}`,

  // Fatigué : appuyé sur son bâton, il bâille et se frotte l'œil
  'bao-fatigue': `${shadow()}
    ${staff(73, 90, 73, 22)}
    ${robeStanding({ legs: 'close' })}
    ${sleeve('M65 50.6c4.4 3 6.4 6.4 7 9.6l-.2 4.6c-3.6 1.4-7.4-.2-9.4-3.4l-2.2-5.8c.8-2.4 2.6-4.4 4.8-5z')}${cuff('M68.6 62.6l5.8.2l-.4 3l-5.8-.4z')}
    ${paw(73, 61.6, 3.6)}
    ${sleeve('M31 50.6c-4.4 2-6.6 6-6.6 10c0 4 2.6 6 6.6 5.4l4-6.4c-.2-4-1.6-7.2-4-9z')}
    ${beads()}
    ${head({ eyes: 'closed', mouth: 'yawn', blush: 0.35, brows: 'worry' })}
    ${sleeve('M28.6 52.4c-2.4 5.6-1.8 11.4 1.8 13.8c3.4 2.2 6.6-.4 7.2-4.6l1.8-14.4c-4.8-1-9 1.6-10.8 5.2z')}${cuff('M36.2 49.4l3.2-.4l-.6 5.4l-3.2.2z')}
    ${ink('M37.8 50.4L37.4 43', 5.4, T.paw, 0.92)}${paw(37.2, 41.4, 3.8)}
    ${sweat(17, 18)}`,

  // Épuisé : assis par terre, affaissé, le bâton tombé à côté
  'bao-epuise': `${shadow(32)}
    ${staff(10, 88, 86, 84)}
    <g transform="translate(0 2)">${robeSeated()}</g>
    ${sleeve('M31 52.6c-4.6 4.4-6.4 12-5 19.4c1 3.4 4.6 4 7 1.4l2.4-8.6c-.6-5-2-9.6-4.4-12.2z')}${paw(29.4, 74.6, 3.4)}
    ${sleeve('M65 52.6c4.6 4.4 6.4 12 5 19.4c-1 3.4-4.6 4-7 1.4l-2.4-8.6c.6-5 2-9.6 4.4-12.2z')}${paw(66.6, 74.6, 3.4)}
    ${beads(48, 55)}
    <g transform="rotate(9 48 46) translate(0 2)">${head({ eyes: 'spiral', mouth: 'wobble', blush: 0.2, brows: 'worry' })}</g>
    ${sweat(74, 14)}${sweat(79.6, 23)}`,

  // Endormi : il méditait sur son coussin… et s'est endormi
  'bao-dort': `${wash(ell(48, 86, 31, 6.6), '#d9a24a', 0.95)}${ink(ell(48, 86, 31, 6.6), 0.8, '#8a5a1a', 0.7)}
    ${ink('M24 86q24-6 48 0M30 89.6q18-4 36 0M20 84q28-9 56 0', 0.6, '#a8742a', 0.8)}
    ${robeSeated(-3)}
    ${sleeve('M31 47.6c-5 5-6.6 11.4-4.6 16c2.4 3 8.6 3.8 14 1.4l3-3.6c-3.4-5.6-7.2-11-12.4-13.8z')}
    ${sleeve('M65 47.6c5 5 6.6 11.4 4.6 16c-2.4 3-8.6 3.8-14 1.4l-3-3.6c3.4-5.6 7.2-11 12.4-13.8z')}
    ${paw(43.6, 64.6, 3.4)}${paw(52.4, 64.6, 3.4)}${beads(48, 60, 6.6, 3.6, 0, 1)}
    <g transform="rotate(-7 48 44) translate(0 1.4)">${head({ eyes: 'closed', mouth: 'sleep', blush: 0.35, brows: 'calm' })}</g>
    ${wash('M80 7a7 7 0 1 0 5 12a6 6 0 1 1-5-12z', '#f3e3b0', 0.95)}
    ${ink('M76.6 24h5l-5 5h5M84 33h3.6l-3.6 3.6h3.6', 1, INDIGO)}`,

  // Il salue de la patte : « 你好 ! »
  'bao-salut': `${shadow()}
    ${staff(13, 90, 15, 24)}
    ${robeStanding()}
    ${sleeve('M31 50.6c-5 3-8 9-8 16c0 3 2 5 5 5c3 0 5-2 5.6-5l2-8c-1-4-2.4-6.4-4.6-8z', 'M27 60q2 1.4 5 0')}${wrap(28.4, 69, 4)}${paw(28, 73, 3.4)}
    ${beads()}
    ${sleeve('M62 52c5-4 10-10 13-18c1.4-3.4 6.6-2.6 6.4 1.2c-.6 9-5.6 17-12 22c-3.6 2.6-9 2.4-9.4-1.6z', 'M70 46q3-2 5-6M66 52q4-2 7-6')}${wrap(77, 40.4, 24)}
    ${paw(79.6, 31, 4.2)}${blot(circ(76.2, 27.6, 1.7) + circ(79.8, 26.4, 1.7) + circ(83.2, 28, 1.6), T.paw, 0.95)}
    ${ink('M86 20q4 4 3 10M90 16q6 6 4 16', 0.9, INDIGO2, 0.65)}
    ${head({ eyes: 'happy', mouth: 'grin', blush: 0.7 })}
    ${wash('M10 18l.9 2.1l2.1.9l-2.1.9l-.9 2.1l-.9-2.1l-2.1-.9l2.1-.9z', '#e8b84a', 0.95)}`,

  // Il fait la fête : bras en l'air, yeux étoilés, confettis
  'bao-fete': `${shadow()}
    ${robeStanding()}
    ${[0, 1].map(m => `<g ${m ? 'transform="translate(96 0) scale(-1 1)"' : ''}>${sleeve('M33 56c-6-2-13-10-16-20c-1-3.6 4-5.2 6-2c3.4 6.4 8 11 14 13z', 'M27 50q3 1 5 4M22 42q2 2 5 3')}${wrap(21.6, 39.6, -26)}${paw(19.6, 31.6, 4.2)}${blot(circ(16.4, 28, 1.7) + circ(19.8, 26.8, 1.7) + circ(23, 28.4, 1.6), T.paw, 0.95)}</g>`).join('')}
    ${beads()}
    ${head({ eyes: 'star', mouth: 'cheer', blush: 0.85 })}
    ${[[10, 12, '#e0707e', 20], [30, 5, '#4aa6c8', -30], [66, 4, '#e8b84a', 40], [86, 14, '#7ac07a', -20], [48, 3, '#e0707e', 10], [90, 40, '#e8b84a', 30], [6, 42, '#4aa6c8', -40], [78, 8, '#e0707e', 70], [20, 18, '#7ac07a', 50]]
      .map(([x, y, c, r]) => `<rect x="${x}" y="${y}" width="3.4" height="1.8" rx=".4" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')}
    ${washS('M4 20c4 4 2 10 6 12M92 22c-4 4-2 10-6 12', VERM, 1.1, 0.85)}
    ${['M82 22l1 2.2l2.2 1l-2.2 1l-1 2.2l-1-2.2l-2.2-1l2.2-1z', 'M12 6l.8 1.8l1.8.8l-1.8.8l-.8 1.8l-.8-1.8l-1.8-.8l1.8-.8z'].map(d => wash(d, '#e8b84a', 0.95)).join('')}`,

  // Il lit un livre, concentré
  'bao-etude': `${shadow()}
    ${robeStanding()}
    ${sleeve('M31 50.6c-5.6 4.4-8 10-6.4 14.6c1.8 3.4 9.4 2.4 15.4-1.8l3.2-4.6c-3-4.4-7-7.4-12.2-8.2z', 'M28 58q3 2 8 0')}
    ${sleeve('M65 50.6c5.6 4.4 8 10 6.4 14.6c-1.8 3.4-9.4 2.4-15.4-1.8l-3.2-4.6c3-4.4 7-7.4 12.2-8.2z', 'M68 58q-3 2-8 0')}
    ${beads()}
    ${solid('M27 62q10.4-4.6 21 0q10.6-4.6 21 0v13.6q-10.4-4.2-21 0q-10.6-4.2-21 0z', '#a8301f')}
    ${solid('M29 62.8q9.6-3.6 19 .4v11.4q-9.4-3-19 0z', CREAM)}${solid('M48 63.2q9.4-4 19-.4v11.4q-9.6-3-19 0z', '#f6efe0')}
    ${ink('M29 62.8q9.6-3.6 19 .4v11.4q-9.4-3-19 0zM48 63.2q9.4-4 19-.4v11.4q-9.6-3-19 0zM48 63.2v11.4', 0.6, INDIGO, 0.75)}
    ${ink('M31.4 66q6-1.8 13 .2M31.4 68.6q6-1.8 13 .2M31.4 71.2q6-1.8 10 .2M51.6 66.2q6-1.8 13-.2M51.6 68.8q6-1.8 13-.2M51.6 71.4q6-1.8 8 0', 0.45, FUR, 0.6)}
    ${paw(27.6, 70.6, 3.6)}${paw(68.4, 70.6, 3.6)}
    ${head({ eyes: 'down', mouth: 'flat', blush: 0.4, brows: 'flat' })}`,

  // Il est prêt au combat : position de Shaolin, poing en avant
  'bao-kungfu': `${shadow(30)}
    ${staff(78, 90, 84, 22)}
    ${robeStanding()}
    ${sleeve('M31 52c-5 4-7 9-6 14c1 3 5 3 8 0l2-8z')}${paw(29.4, 68, 3.8)}
    ${sleeve('M62 49c6 0 12 1 17 3l2 8c-6 1-13 0-19-2z', 'M66 52q4 1 8 .6M66 56q4 .8 8 .2')}${cuff('M60.6 49.6l1.6-.2l1.4 8l-2 .2z')}
    ${blot(circ(83.6, 55, 4.6), T.paw, 0.96)}${ink('M80.6 52.6q2.4-.6 5 0M80.4 55q2.4-.6 5.2 0M80.6 57.4q2.4-.6 5 0', 0.5, '#6a625e', 0.95)}${wash(circ(81.8, 53, 1.6), T.paw2, 0.6, false)}
    ${ink('M91 49h4.6M92 55h4M91 61h4.4', 0.8, INDIGO2, 0.6)}
    ${beads()}
    ${head({ eyes: 'open', mouth: 'smirk', blush: 0.5, brows: 'angry' })}
    ${wash('M8 88q3-3 7-1q3-2 6 0q-3 3-7 2q-3 2-6-1z', '#d8d0c4', 0.55, false)}`,

  // Il réfléchit, la patte au menton, un point d'interrogation dans une bulle
  'bao-pense': `${shadow()}
    ${staff(20, 89, 78, 20)}
    ${robeStanding()}
    ${sleeve('M28 58c10 10 24 12 34 8l1.4 5c-12 6-28 3-38-8z', 'M34 64q6 3 14 2')}${paw(62, 70, 3.4)}
    ${beads()}
    <g transform="rotate(5 48 46)">${head({ eyes: 'up', mouth: 'o', blush: 0.55, brows: 'up' })}</g>
    ${sleeve('M66 54c4 4 3 9-1 11l-8 1c-2-1-2-3 0-5z')}${paw(55.4, 57.4, 3.6)}${ink('M53.6 55.8q1.8-.8 3.6 0', 0.5, '#6a625e', 0.95)}
    ${wash(ell(85, 12, 10, 8), '#fbf8f0', 0.97)}${ink(ell(85, 12, 10, 8), 0.8, INDIGO, 0.8)}${wash(circ(73.6, 23.8, 2.2), '#fbf8f0', 0.97)}${ink(circ(73.6, 23.8, 2.2), 0.6, INDIGO, 0.8)}${wash(circ(69.4, 29.4, 1.3), '#fbf8f0', 0.97)}${ink(circ(69.4, 29.4, 1.3), 0.5, INDIGO, 0.8)}
    ${ink('M81.4 9.6q0-3.6 3.6-3.6t3.6 3.4q0 2.4-2.6 3.6q-1 .6-1 2.2', 1.3, INDIGO)}${blot(circ(85, 18.2, .9), INDIGO)}`,

  // Fatigué : il s'étire de tout son long en bâillant
  'bao-bailleur': `${shadow()}
    ${robeStanding({ legs: 'close' })}
    ${[0, 1].map(m => `<g ${m ? 'transform="translate(96 0) scale(-1 1)"' : ''}>${sleeve('M33 56c-9-3-17-12-20-24c-.8-3.6 4.2-5 6-1.2c3 7 8 13 15 16z', 'M24 50q3 1 5 4M18 42q2 2 5 3')}${wrap(18.6, 38, -24)}${paw(15.6, 28.6, 4.2)}${blot(circ(12.2, 25, 1.7) + circ(15.6, 23.8, 1.7) + circ(18.8, 25.4, 1.6), T.paw, 0.95)}</g>`).join('')}
    ${beads()}
    ${head({ eyes: 'closed', mouth: 'yawn', blush: 0.35, brows: 'worry' })}
    ${wash('M88 38c1.4 1.8 2.2 3 2.2 4a2.2 2.2 0 0 1-4.4 0c0-1 .8-2.2 2.2-4z', INDIGO2, 0.85)}
    ${ink('M10 12h5l-5 5h5M18 6h3.6l-3.6 3.6h3.6', 1, INDIGO, 0.85)}`,

  // Fatigué : il somnole debout, la tête penchée contre son bâton
  'bao-somnole': `${shadow()}
    ${staff(70, 90, 70, 28)}
    ${robeStanding({ legs: 'close' })}
    ${sleeve('M31 50.6c-5 3-8 9-8 16c0 3 2 5 5 5c3 0 5-2 5.6-5l2-8c-1-4-2.4-6.4-4.6-8z', 'M27 60q2 1.4 5 0')}${wrap(28.4, 69, 4)}${paw(28, 73, 3.4)}
    ${beads()}
    <g transform="rotate(9 48 46) translate(0 1)">${head({ eyes: 'lids', mouth: 'flat', blush: 0.3, brows: 'calm' })}</g>
    ${sleeve('M65 50.6c4.4 3 6.4 6.4 7 9.6l-.2 4.6c-3.6 1.4-7.4-.2-9.4-3.4l-2.2-5.8c.8-2.4 2.6-4.4 4.8-5z')}${cuff('M66 62.6l5.8.2l-.4 3l-5.8-.4z')}${paw(70, 60.6, 3.6)}
    ${ink('M12 22h5l-5 5h5M20 14h3.6l-3.6 3.6h3.6', 1, INDIGO, 0.85)}`,

  // Endormi : assis, il ronfle (bulle au nez)
  'bao-ronfle': `${shadow(32)}
    ${staff(78, 88, 86, 34)}
    ${robeSeated()}
    ${sleeve('M31 50.6c-5 5-7 11-5 15.6c2 3.4 9 3 14.6-.6l2-4.4c-3-4.4-6.6-9.4-11.6-10.6z')}${cuff('M37.6 65.4l3.6-5.6l2.6 1.4l-3.6 5.8z')}
    ${sleeve('M65 50.6c5 5 7 11 5 15.6c-2 3.4-9 3-14.6-.6l-2-4.4c3-4.4 6.6-9.4 11.6-10.6z')}${cuff('M58.4 65.4l-3.6-5.6l-2.6 1.4l3.6 5.8z')}
    ${paw(43.6, 66, 3.4)}${paw(52.4, 66, 3.4)}${beads()}
    <g transform="rotate(-4 48 44) translate(0 1.4)">${head({ eyes: 'closed', mouth: 'sleep', blush: 0.4, brows: 'calm' })}
      ${wash(circ(54.4, 47.6, 3.6), '#cfe6f2', 0.8, false)}${ink(circ(54.4, 47.6, 3.6), 0.6, INDIGO2, 0.8)}<ellipse cx="53" cy="46.2" rx="1" ry=".7" fill="#fff" opacity=".9" transform="rotate(-30 53 46.2)"/></g>
    ${ink('M70 22h6l-6 6h6M80 12h4.4l-4.4 4.4h4.4', 1.2, INDIGO, 0.9)}`,

  // Endormi : la tête appuyée sur la patte, le coude sur le genou
  'bao-accoude': `${shadow(32)}
    ${robeSeated()}
    ${sleeve('M65 50.6c5 5 7 11 5 15.6c-2 3.4-9 3-14.6-.6l-2-4.4c3-4.4 6.6-9.4 11.6-10.6z')}${paw(56, 70, 3.4)}
    ${beads()}
    <g transform="rotate(13 48 46) translate(-2 2)">${head({ eyes: 'closed', mouth: 'sleep', blush: 0.4, brows: 'calm' })}</g>
    ${sleeve('M29 51c-5 6-7 14-4 20c2 3.4 7 2.4 8-1.4l2-12c-1.4-3.4-3.4-6-6-6.6z', 'M27 60q2 1.4 5 .6')}${paw(25.6, 56, 3.8)}${ink('M23.4 54.6q1.6-.8 3.4 0M23.2 57.4q1.8-.8 3.6 0', 0.5, '#6a625e', 0.95)}
    ${ink('M74 20h5l-5 5h5M82 11h3.6l-3.6 3.6h3.6', 1, INDIGO, 0.9)}${wash('M82 40q3-4 6-1q-3 5-6 1z', '#f3e3b0', 0.0, false)}`,

  // Épuisé : plié en deux, la tête lourde, la langue pendante
  'bao-affale': `${shadow(32)}
    ${staff(10, 88, 86, 84)}
    <g transform="translate(0 2)">${robeSeated()}</g>
    ${sleeve('M31 52.6c-4.6 4.4-6.4 12-5 19.4c1 3.4 4.6 4 7 1.4l2.4-8.6c-.6-5-2-9.6-4.4-12.2z')}${paw(29.4, 74.6, 3.4)}
    ${sleeve('M65 52.6c4.6 4.4 6.4 12 5 19.4c-1 3.4-4.6 4-7 1.4l-2.4-8.6c.6-5 2-9.6 4.4-12.2z')}${paw(66.6, 74.6, 3.4)}
    ${beads(48, 57)}
    <g transform="rotate(16 48 46) translate(2 5)">${head({ eyes: 'spiral', mouth: 'wobble', blush: 0.2, brows: 'worry' })}${wash('M46.4 48.4q1.6 5 3.2 0q-1.6 1-3.2 0z', '#e07a86', 0.95)}</g>
    ${sweat(76, 22)}${sweat(82, 32)}${ink('M12 30h5l-5 5h5M20 22h3.6l-3.6 3.6h3.6', 1, INDIGO, 0.7)}`,

  // Épuisé : il s'évente avec un éventail rouge
  'bao-eventail': `${shadow(32)}
    ${staff(10, 88, 60, 86)}
    <g transform="translate(0 2)">${robeSeated()}</g>
    ${sleeve('M31 52.6c-4.6 4.4-6.4 12-5 19.4c1 3.4 4.6 4 7 1.4l2.4-8.6c-.6-5-2-9.6-4.4-12.2z')}${paw(29.4, 74.6, 3.4)}
    ${beads(48, 55)}
    <g transform="rotate(6 48 46) translate(0 2)">${head({ eyes: 'lids', mouth: 'o', blush: 0.5, brows: 'worry' })}</g>
    <g transform="translate(79 36) rotate(-14)">${solid('M0 0L-15-17a21 21 0 0 1 30 0z', VERM)}${wash('M0 0L-15-17a21 21 0 0 1 30 0z', '#d23a2a', 0.97)}${ink('M0 0L-10-19M0 0L-5-21M0 0V-21M0 0L5-21M0 0L10-19', 0.5, GOLD2, 0.9)}${ink('M-15-17a21 21 0 0 1 30 0', 0.9, '#8a1e18', 0.8)}${wash('M-12-11q12-8 24 0', GOLD2, 0.4, false)}${ink('M0 0v5', 1.6, WOOD)}</g>
    ${sleeve('M62 54c4-3 8-6 10-11c1-3 5-2.6 5 1c-.4 6-4 11-9 14c-3 1.6-6 1-6-4z', 'M66 52q3-2 5-5')}${paw(78, 43, 3.6)}
    ${ink('M64 38q-5-1-9-4M62 44q-6 .6-10-2M66 31q-4-2-7-6', 0.9, INDIGO2, 0.6)}${sweat(15, 26)}${sweat(20.6, 35)}`,

  // Épuisé : son âme s'échappe par la bouche
  'bao-ame': `${shadow(32)}
    ${staff(10, 88, 86, 84)}
    <g transform="translate(0 2)">${robeSeated()}</g>
    ${sleeve('M31 52.6c-4.6 4.4-6.4 12-5 19.4c1 3.4 4.6 4 7 1.4l2.4-8.6c-.6-5-2-9.6-4.4-12.2z')}${paw(29.4, 74.6, 3.4)}
    ${sleeve('M65 52.6c4.6 4.4 6.4 12 5 19.4c-1 3.4-4.6 4-7 1.4l-2.4-8.6c.6-5 2-9.6 4.4-12.2z')}${paw(66.6, 74.6, 3.4)}
    ${beads(48, 55)}
    <g transform="rotate(9 48 46) translate(0 2)">${head({ eyes: 'spiral', mouth: 'yawn', blush: 0.15, brows: 'worry' })}</g>
    ${ink('M62 42q5-2 4-7t4-7q4-4 8-3', 1, '#b8c4d4', 0.8)}
    <g transform="translate(80 22) rotate(8)">${solid('M0 0c-6 0-8-6-8-10c0-6 4-10 8-10s8 4 8 10c0 4-2 10-8 10z', '#f4f8fc', 0.97)}${wash('M0 0c-6 0-8-6-8-10c0-6 4-10 8-10s8 4 8 10c0 4-2 10-8 10z', '#e6eef8', 0.9)}${ink('M-7 -3q2 5 4 0q2 5 3 0q2 5 4 0q2 5 3 -1', 0.7, '#9fb0c8', 0.8)}${ink('M-8 -10c0-6 4-10 8-10s8 4 8 10', 0.7, '#9fb0c8', 0.8)}${blot(circ(-2.8, -11, 1.1) + circ(2.8, -11, 1.1), INDIGO)}${blot(ell(0, -6.6, 1.2, 1.5), INDIGO)}${wash(ell(-4.4, -8, 1.6, 1), PINK, 0.7, false)}${wash(ell(4.4, -8, 1.6, 1), PINK, 0.7, false)}</g>
    ${sweat(18, 24)}`,
});
export const BAO = makeBao();

/* ---------- Les 12 animaux du zodiaque : la même tête et le même moine, un autre visage ---------- */
export const E = (x, y, r, o, i) => `${blot(circ(x, y, r), o, 0.95)}${wash(circ(x + 0.5, y + 1, r * 0.5), i, 0.8, false)}`;
export const both = f => `${f(0)}<g transform="translate(96 0) scale(-1 1)">${f(1)}</g>`;
export const DK = '#3a2a24';
export const NOSE = c => blot('M45.8 42.6c1.1-1.2 3.3-1.2 4.4 0c.4 1.1-.9 2.4-2.2 2.4s-2.6-1.3-2.2-2.4z', c, 0.96);
export const MUZ = (c, ry = 6.2, y = 47, rx = 10) => wash(ell(48, y, rx, ry), c, 0.95, false);
export const nos = (y = 44.2) => `<ellipse cx="45.4" cy="${y}" rx=".75" ry=".55" fill="${DK}"/><ellipse cx="50.6" cy="${y}" rx=".75" ry=".55" fill="${DK}"/>`;
const noir = (o = {}) => ({ line: DK, lid: DK, lidc: o.face, paw: o.paw || o.face, paw2: o.paw2 || '#fff', mark: () => '', nose: () => NOSE('#c4767a'), front: () => '', ...o });
// Une robe de couleur propre à chaque animal (Bao garde la sienne, orange)
const R = (ROBE, ROBE2, ROBE3, COLLAR, SASH, WOOD = '#8a5a2c') => ({ ROBE, ROBE2, ROBE3, COLLAR, SASH, WOOD });
export const ROBES = {
  rat: R('#9c8470', '#7c6652', '#bda791', '#f2e6d8', '#8a3a3a'),
  boeuf: R('#5f8a5a', '#47703f', '#8db586', '#e8dcb0', '#8c3b22'),
  tigre: R('#c8372d', '#9e261f', '#e46a5c', '#f2c14e', '#2b2b2b'),
  lapin: R('#b79ad8', '#9478bc', '#d6c4ee', '#ffffff', '#e0568a'),
  dragon: R('#2e8f86', '#1e6f68', '#5fc0b4', '#e9c15a', '#d9a441'),
  serpent: R('#7f9a3a', '#627a28', '#a8c25e', '#f0e4a0', '#3a5a20'),
  cheval: R('#3b4f86', '#2a3a68', '#6a7fb8', '#f4f0e6', '#c98a2a'),
  chevre: R('#7fb6d8', '#5a96bc', '#aad2ea', '#ffffff', '#e8c86a'),
  singe: R('#a0427a', '#7e2f5e', '#c97aa6', '#f6d56a', '#d9382b'),
  coq: R('#f2c230', '#d4a01a', '#f8dc78', '#d9382b', '#7a2a1a'),
  chien: R('#5a5f6e', '#40444f', '#848a9c', '#e8c868', '#c0392b'),
  cochon: R('#d96a7a', '#b84e5e', '#ec96a2', '#fbe4d0', '#8a3a2a'),
};
export const ANIMAUX = {
  rat: noir({ face: '#d6cdc4', paw: '#b9afa6', back: () => both(() => E(24.6, 20, 9.6, '#b9afa6', '#f0a8b0')),
    mark: () => `${MUZ('#efe8df', 6, 47, 9)}${ink('M36 46l-14-3M36 48.4l-14 3M60 46l14-3M60 48.4l14 3', 0.5, DK, 0.7)}`, nose: () => NOSE('#e48a96') }),
  boeuf: noir({ face: '#bd8f62', paw: '#9a6c44', back: () => both(() => `${blot('M33 21c-7-.5-12-5-12-12c3 4 7 6 12 6z', '#f2e8cf', 0.97)}${E(21.6, 30, 5.2, '#a87850', '#e8a898')}`),
    mark: () => `${MUZ('#ecb9a2', 6.6, 47, 11)}${nos(44)}`, nose: () => '' }),
  tigre: noir({ face: '#f0a642', iris: '#c8801a', paw: '#e08e2a', back: () => both(() => E(29.4, 18.6, 7.6, '#e0902e', '#fbe4c0')),
    mark: () => `${ink('M44.4 15.6l.8 5.4M48 14.6v7.4M51.6 15.6l-.8 5.4', 1.6, DK, 0.9)}${ink('M24.8 32l5.4 1.6M24.4 37.6l6 .6M71.2 32l-5.4 1.6M71.6 37.6l-6 .6M26 43l5 .6M70 43l-5 .6', 1.5, DK, 0.85)}${MUZ('#fff5e2', 6.2, 47.4, 9.6)}`, nose: () => NOSE('#d27a6a') }),
  lapin: noir({ face: '#f6f1e9', paw: '#e6ddd0', back: () => both(() => `${blot('M31 25c-5-9-6-19-3-22c4-1 8 8 9 21z', '#f6f1e9', 0.97)}${wash('M32 22c-3-6-3-13-2-15c2 0 4 6 5 14z', '#f2a9b4', 0.85, false)}${ink('M28 3.4c-1 3 0 9 3 16', 0.6, '#cfc4b4', 0.7)}`),
    nose: () => NOSE('#ee94a2'), mark: () => ink('M36 47c-5 0-9 1-12 3M60 47c5 0 9 1 12 3', 0.5, DK, 0.5) }),
  dragon: noir({ face: '#8ccaa6', iris: '#d89a1a', paw: '#6fb190', back: () => `${ink('M33 18l-5-9l-4-4M29 9l-4 .4M63 18l5-9l4-4M67 9l4 .4', 1.7, '#d9a441', 0.97)}${both(() => E(23.6, 28, 6, '#66ad88', '#c4e6d4'))}`,
    mark: () => `${MUZ('#b0e0c6', 6.4, 47, 10)}${wash(circ(48, 21, 3.2), '#d9a441', 0.7, false)}${ink('M37 47c-6 1-10 4-12 10M59 47c6 1 10 4 12 10', 0.9, '#d9a441', 0.95)}`, nose: () => `${NOSE('#4e9a76')}${nos(44.4)}` }),
  serpent: noir({ face: '#9fcf78', iris: '#7a9a1a', paw: '#7fb35a', back: () => '',
    mark: () => `${ink('M48 15l4.2 5.4l-4.2 5.4l-4.2-5.4z', 1.1, '#4f8a3a', 0.9)}${wash('M48 15l4.2 5.4l-4.2 5.4l-4.2-5.4z', '#6fa84e', 0.6, false)}${ink('M27 34l3 2M69 34l-3 2M26 40l3.4 1.4M70 40l-3.4 1.4', 1, '#6fa84e', 0.8)}${MUZ('#d8eebc', 5.6, 47.6, 9)}`,
    nose: () => nos(43.6), front: () => `${ink('M48 47.4v5.6M48 53l-1.8 2.4M48 53l1.8 2.4', 0.8, '#d23a2a', 0.95)}` }),
  cheval: noir({ face: '#c58a5a', paw: '#a46c40', back: () => both(() => E(29, 17, 6, '#a46c40', '#ecc2a0') + blot('M28 22l-3-12l9 8z', '#a46c40', 0.95)),
    mark: () => `${blot('M39 16c2-5 6-6 9-5c3-1 7 0 9 5c-6-2-12-2-18 0z', '#3b2a20', 0.95)}${wash('M46.4 20q2 8 1.4 18h2.4q-.6-10 1.4-18z', '#fbf3e6', 0.9, false)}${MUZ('#dfae86', 6.4, 48.2, 8.6)}`, nose: () => nos(45) }),
  chevre: noir({ face: '#f2e9da', paw: '#ddd0bb', back: () => both(() => `${blot('M34 18c-7-1-12-7-11-13c3 5 8 7 12 8z', '#c3b08e', 0.97)}${E(21.6, 29, 5.6, '#e4d6c0', '#f0b4b0')}`),
    mark: () => '', nose: () => NOSE('#e8a4a0'), front: () => blot('M44.4 54q3.6 9.6 7.2 0z', '#f8f2e8', 0.97) }),
  singe: noir({ face: '#f2d5b2', paw: '#a87244', back: () => both(() => E(21.6, 36, 7.6, '#b98254', '#f2c9a4')),
    mark: () => `${blot('M24 33c0-13 10-19 24-19s24 6 24 19c-4-5-9-8-14-8c-3 4-6 6-10 6s-7-2-10-6c-5 0-10 3-14 8z', '#b98254', 0.95)}${MUZ('#f8e4cc', 6, 47, 8.6)}`, nose: () => nos(43.6) }),
  coq: noir({ face: '#fff3d6', paw: '#e8d4a8', back: () => blot(circ(42, 13.4, 4.4) + circ(48, 10.6, 5) + circ(54, 13.4, 4.4), '#d9382b', 0.97),
    mark: () => '', nose: () => `${blot('M44 42q4-2.4 8 0q-1 5.4-4 7.4q-3-2-4-7.4z', '#f2b233', 0.97)}${ink('M44.6 44.6h6.8', 0.4, '#b27a16')}`, front: () => blot('M45.6 52.6q2.4 7 4.8 0z', '#d9382b', 0.97) }),
  chien: noir({ face: '#e3bb82', paw: '#c29458', back: () => both(() => blot('M28 19c-9 0-12 12-9 25c3 2 8 0 10-7z', '#7b4a2a', 0.96)),
    mark: () => `${MUZ('#f8e8cc', 6.4, 47.6, 9.8)}${wash(ell(60, 36, 4.2, 5.4), '#9a6a3c', 0.5, false)}`, nose: () => blot('M43.6 41.8c2-1.6 6.8-1.6 8.8 0c.8 1.6-2 4-4.4 4s-5.2-2.4-4.4-4z', DK, 0.97) }),
  cochon: noir({ face: '#f7bcb6', paw: '#e89c98', back: () => both(() => blot('M30 24c-4-5-4-11-1-13c4 0 8 3 9 8z', '#ee9a98', 0.96)),
    mark: () => '', nose: () => `${wash(ell(48, 43.6, 6.6, 4.6), '#f08f90', 0.97, false)}<ellipse cx="45.6" cy="43.8" rx=".9" ry="1.3" fill="#a8505a"/><ellipse cx="50.4" cy="43.8" rx=".9" ry="1.3" fill="#a8505a"/>` }),
};

// La silhouette de chaque animal : largeur et hauteur du corps (pieds fixes au sol), pour qu'on les reconnaisse même en ombre
export const FORMES = {
  rat: [0.86, 0.88], boeuf: [1.06, 0.95], tigre: [1.05, 0.98], lapin: [0.9, 1], dragon: [0.94, 1], serpent: [0.8, 0.98],
  cheval: [0.88, 1], chevre: [0.9, 0.99], singe: [0.92, 0.9], coq: [0.88, 0.92], chien: [1, 0.94], cochon: [1.08, 0.9],
};
const forme = (animal, svg) => { const [sx, sy] = FORMES[animal] || [1, 1]; return sx === 1 && sy === 1 ? svg : `<g transform="translate(48 90) scale(${sx} ${sy}) translate(-48 -90)">${svg}</g>`; };
// Halo des skins légendaires : lueur au sol et anneau de points lumineux
const halo = c => `${wash(ell(48, 90.4, 34, 4.2), c, 0.45, false)}<circle cx="48" cy="50" r="45.6" fill="none" stroke="${c}" stroke-width=".9" stroke-linecap="round" stroke-dasharray=".1 2.6" opacity=".8"/>`;
// Les poses d'un animal : Bao (le panda) devient le Rat, le Tigre, le Dragon… ; `legende` (js/skins-encre.js) en fait un skin légendaire
export function baoDe(animal, legende) {
  T = { ...PANDA, ...ANIMAUX[animal], ...legende?.theme, patch: false }; robe(legende ? legende.robe : ROBES[animal]);
  try { const P = makeBao(); for (const k in P) { const f = forme(animal, P[k]); P[k] = legende ? `${legende.aura()}${halo(legende.robe.COLLAR)}${f}${legende.fx()}` : f; } return P; } finally { T = PANDA; robe(); }
}

// L'image de profil « Panda » : le visage de Bao, dans le carré de 48 × 48 des illustrations (js/art-encre.js)
export const ICONES = {
  panda: `<g transform="translate(-11.5 .5) scale(.74)">${head({ eyes: 'open', mouth: 'smile' })}</g>`,
};
