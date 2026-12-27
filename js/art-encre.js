// Illustrations « encre et aquarelle » : traits d'encre au pinceau, lavis d'aquarelle, papier découpé.
// Chaque dessin tient dans un carré de 48 × 48 et utilise les filtres de DEFS (bords d'aquarelle, grain du papier).
const INK = '#2a2420', VERM = '#c8372d', VERM2 = '#e0604f', CRIMSON = '#c4455c', PINK = '#e98fa0', PINK2 = '#f4c3cc';
const INDIGO = '#3f5f80', INDIGO2 = '#9db2c7', OCHRE = '#d39a50', OCHRE2 = '#f0d4a2', JADE = '#5b8566', JADE2 = '#a9c4a4';
const PAPER = '#fbf6ec', LEAF = '#2f4a37', BROWN = '#5a3a24';

// Filtres : aq = aquarelle (bords irréguliers + grain du pigment), en = trait d'encre, pap = papier découpé
export const DEFS = `<defs>
<filter id="aq" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="11" result="m"/>
<feColorMatrix in="m" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -.75 1.22" result="ma"/>
<feComposite in="d" in2="ma" operator="in" result="t"/>
<feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="9" result="g"/>
<feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -.25 1.06" result="ga"/>
<feComposite in="t" in2="ga" operator="in" result="u"/>
<feGaussianBlur in="u" stdDeviation=".3"/>
</filter>
<filter id="en" filterUnits="userSpaceOnUse" x="-60" y="-60" width="540" height="420">
<feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="2" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="1" xChannelSelector="R" yChannelSelector="G"/>
</filter>
<filter id="pap" x="-10%" y="-10%" width="125%" height="125%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="5" result="g"/>
<feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -.3 1.06" result="ga"/>
<feComposite in="SourceGraphic" in2="ga" operator="in" result="t"/>
<feDropShadow in="t" dx=".5" dy=".9" stdDeviation=".55" flood-color="#4a120a" flood-opacity=".38"/>
</filter>
</defs>`;

/* ---------- Outils de dessin ---------- */

const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
// Lavis : forme colorée aux bords irréguliers, plus foncés là où le pigment s'accumule
const wash = (d, c, o = 0.78, edge = true) => `<g filter="url(#aq)"><path d="${d}" fill="${c}" opacity="${o}"/>${edge ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="1" opacity="${Math.min(1, o + 0.2)}"/>` : ''}</g>`;
// Trait d'encre au pinceau
const ink = (d, w = 1.3, c = INK, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}" filter="url(#en)"/>`;
// Tache d'encre pleine (forme remplie)
const blot = (d, c = INK, o = 0.92) => `<path d="${d}" fill="${c}" opacity="${o}" filter="url(#en)"/>`;
// Fleur de prunier : cinq pétales en lavis, un cœur rouge
function blossom(x, y, r, c = PINK) {
  const petals = [0, 1, 2, 3, 4].map(k => {
    const a = (k * 72 - 90) * Math.PI / 180;
    return circ(+(x + Math.cos(a) * r * 0.52).toFixed(2), +(y + Math.sin(a) * r * 0.52).toFixed(2), +(r * 0.5).toFixed(2));
  }).join('');
  return `${wash(petals, c, 0.72, false)}<circle cx="${x}" cy="${y}" r="${(r * 0.22).toFixed(2)}" fill="${VERM}" opacity=".85"/>
    <g fill="${VERM}" opacity=".7">${[0, 1, 2, 3, 4].map(k => { const a = (k * 72 - 54) * Math.PI / 180; return `<circle cx="${(x + Math.cos(a) * r * 0.36).toFixed(2)}" cy="${(y + Math.sin(a) * r * 0.36).toFixed(2)}" r="${(r * 0.07).toFixed(2)}"/>`; }).join('')}</g>`;
}
const bud = (x, y, c = VERM) => `<ellipse cx="${x}" cy="${y}" rx="1.1" ry="1.5" fill="${c}" opacity=".85" filter="url(#en)"/>`;
const petal = (x, y, rot = 0, c = PINK) => `<ellipse cx="${x}" cy="${y}" rx="1.3" ry=".8" fill="${c}" opacity=".7" transform="rotate(${rot} ${x} ${y})"/>`;
// Feuille de bambou effilée
const leaf = (x, y, rot, len = 11, c = LEAF) => `<path d="M${x} ${y}q${len * 0.45} ${-len * 0.2} ${len} 0q${-len * 0.45} ${len * 0.14} ${-len} 0z" fill="${c}" opacity=".88" transform="rotate(${rot} ${x} ${y})" filter="url(#en)"/>`;

/* ---------- Bao le panda, au pinceau ---------- */

function baoInk({ eyes, mouth = '', extra = '', droop = 0 }) {
  return `${blot(circ(12, 13 + droop, 6.2), INK, 0.88)}${blot(circ(36, 13 + droop, 6.2), INK, 0.88)}${wash(circ(12, 13 + droop, 6.4), INK, 0.5, false)}${wash(circ(36, 13 + droop, 6.4), INK, 0.5, false)}
    <ellipse cx="24" cy="27" rx="16.8" ry="15.6" fill="${PAPER}"/>
    ${wash(ell(24, 34, 12, 5.5), '#b9b0a6', 0.28, false)}
    ${ink('M9.5 22c-2 8 2 17 10 19.5', 1.7)}${ink('M28.5 41.6c7-1.6 11.8-8.6 10.3-17.6', 1.2)}${ink('M15 12.6c5-2.2 13-2.2 18 0', 0.9, INK, 0.8)}
    ${blot('M12.5 22c1-4 6-5.5 8-2.2c1.6 2.8-.6 8.6-3.8 9.2c-3 .6-5-3.2-4.2-7z', INK, 0.86)}
    ${blot('M35.5 22c-1-4-6-5.5-8-2.2c-1.6 2.8.6 8.6 3.8 9.2c3 .6 5-3.2 4.2-7z', INK, 0.86)}
    ${eyes}
    ${blot('M21.8 30.6c1.3-1 3.1-1 4.4 0c.3.9-1.2 2.2-2.2 2.2s-2.5-1.3-2.2-2.2z')}
    ${wash(circ(13.6, 31.5, 2.2), PINK, 0.4, false)}${wash(circ(34.4, 31.5, 2.2), PINK, 0.4, false)}
    ${mouth}${extra}`;
}
const baoEyes = (o = 1) => `<circle cx="17.4" cy="24.4" r="1.7" fill="${PAPER}" opacity="${o}"/><circle cx="17.7" cy="24.6" r=".9" fill="${INK}"/>
  <circle cx="30.6" cy="24.4" r="1.7" fill="${PAPER}" opacity="${o}"/><circle cx="30.3" cy="24.6" r=".9" fill="${INK}"/>`;

/* ---------- Les dessins ---------- */

export const ENCRE = {
  // panda : l'image de profil reprend le visage de Bao (tools/hd/pantin.js)
  panda: '',

  lanterne: `${ink('M24 1v7', 0.8)}
    ${wash(circ(24, 23.5, 16), '#ffd27a', 0.18, false)}
    <path d="M17 9.2h14l1.4 2.4H15.6z" fill="#d9a440"/>${ink('M17 9.2h14l1.4 2.4H15.6z', 0.5, '#7a4e14')}${ink('M18.6 10.4h10.8', 0.5, '#fff3c8', 0.8)}
    <ellipse cx="24" cy="23.5" rx="14" ry="12.6" fill="#d9442e"/>
    ${wash(ell(24, 23.5, 14, 12.6), VERM, 0.9)}
    ${wash(ell(24, 23.5, 8, 8.4), '#ffb86a', 0.55, false)}${wash(ell(24, 23, 4, 4.6), '#ffe4a0', 0.55, false)}
    ${wash('M30 13.6c6 4 7.4 14 1 19.6c3-6 3-13-1-19.6z', '#8e231c', 0.45, false)}
    ${[15, 19.5, 24, 28.5, 32].map(y => { const w = 14 * Math.sqrt(Math.max(0, 1 - ((y - 23.5) / 12.6) ** 2)); return `<path d="M${(24 - w).toFixed(1)} ${y}Q24 ${y + 1.6} ${(24 + w).toFixed(1)} ${y}" fill="none" stroke="#8e231c" stroke-width=".55" opacity=".55"/>`; }).join('')}
    ${ink('M20.5 25c2-2.6 5-3 7.5-1.4M22.6 23.2l-.6-2.4M25.4 22.6l.8-2.2', 0.6, INK, 0.75)}
    <ellipse cx="15.6" cy="19" rx="1.8" ry="4.6" fill="#fff" opacity=".45" transform="rotate(18 15.6 19)"/>
    <path d="M15.6 35.4h16.8l-1.4 2.6H17z" fill="#d9a440"/>${ink('M15.6 35.4h16.8l-1.4 2.6H17z', 0.5, '#7a4e14')}
    ${ink('M24 38v3.4', 1, '#d9a440')}${blot(circ(24, 41.6, 1.3), '#d9a440')}
    ${ink('M22.6 42.6l-.6 4.8M24 42.8v5M25.4 42.6l.6 4.8', 0.7, VERM)}`,
  bambou: `${wash('M17.6 47l1-13.4l.4-11.8l.5-12.2l.6-9.4h3.2l-.4 9.4l-.5 12.2l-.4 11.8l-.8 13.4z', JADE, 0.82)}
    ${wash('M30.2 47l-.3-11.5l-.4-10.5l-.3-9.5h2.4l.3 9.5l.4 10.5l.3 11.5z', JADE2, 0.85)}
    ${ink('M18.3 34.2q2 .8 3.8 0M18.9 22.2q2 .8 3.6 0M19.4 10q1.8.8 3.4 0', 1.1, LEAF)}
    ${ink('M29.8 35.4q1.4.6 2.6 0M29.5 25q1.4.6 2.6 0', 0.9, LEAF, 0.8)}
    ${leaf(22.5, 10, -32, 13)}${leaf(22.8, 10.5, -8, 11)}${leaf(22, 22, 18, 12)}${leaf(31.5, 16, -48, 11, '#3d5c45')}${leaf(31.8, 16.4, -14, 10, '#3d5c45')}${leaf(18.6, 30, 200, 10)}`,

  prunier: `${ink('M2 46C9 40 14 33 20 29.5S33 22 38 15s7-10 8-12', 2.6)}
    ${ink('M20.5 29.2c2.5-5 1.6-10 5.5-17', 1.5)}${ink('M31 23c3 2.2 7.5 2.8 12 1.6', 1.2)}${ink('M10 39.6c-3-2-4.5-5-4.2-9', 1.1)}
    ${blossom(26, 11.5, 4.4)}${blossom(21.4, 28.6, 3.8)}${blossom(36.4, 18.4, 4.2)}${blossom(43.5, 24.4, 3)}${blossom(6, 29.5, 3.2)}${blossom(13.5, 37.4, 3.4, PINK2)}
    ${bud(44.6, 5.6)}${bud(29.6, 7)}${bud(40.6, 13.2)}
    ${petal(10, 18, 30)}${petal(33, 33, -20)}${petal(41, 40, 50, PINK2)}`,

  montagne: `${wash(circ(33, 13.5, 8.4), VERM, 0.85)}
    ${wash('M0 41L9 30l5 3.5l11-14l10 11l5-3.5l8 7V48H0z', PINK2, 0.85)}
    ${wash('M0 48v-6l8-6.5l6 4l9-9.5l8 9l6-3l11 7v5z', CRIMSON, 0.78)}
    ${ink('M14 39.5l4-4.4M23 30.6l2 2.6M31 39.8l3-1.4', 0.6, INK, 0.55)}
    ${ink('M7 15q1.8-1.6 3 0q1.2-1.6 3 0M14 9.5q1.2-1.1 2 0q.8-1.1 2 0', 0.65)}`,

  the: `${['M18 17c-2.6-3 2.6-5 0-8.6', 'M24 15.6c-2.6-3 2.6-5 0-8.6', 'M30 17c-2.6-3 2.6-5 0-8.6'].map(d => `<g filter="url(#aq)"><path d="${d}" fill="none" stroke="#d8d0c6" stroke-width="2.2" stroke-linecap="round" opacity=".55"/></g>${ink(d, 0.6, '#9a8f86', 0.65)}`).join('')}
    ${wash(ell(24, 42, 17.5, 3.8), '#efe6d6', 1)}${ink(ell(24, 42, 17.5, 3.8), 0.7, '#a8998a')}${ink(ell(24, 41.4, 11, 2), 0.5, '#c8b8a4', 0.8)}
    <path d="M9.6 22H38.4C38.4 33.8 32 40.2 24 40.2S9.6 33.8 9.6 22z" fill="#f7f3ea"/>
    ${wash('M9.6 22H38.4C38.4 33.8 32 40.2 24 40.2S9.6 33.8 9.6 22z', '#f4efe4', 1, false)}
    ${wash('M30 25c6 0 7 8 1 13c-2 1.4-4 2-7 2.2c5-3 7-9 6-15.2z', INDIGO2, 0.35, false)}
    ${wash('M10 24.6h28l-.5 2.6H10.5z', '#2f4f8a', 0.85, false)}${ink('M11 34q3-2 6 0t6 0t6 0t6 0', 0.6, '#2f4f8a', 0.85)}
    ${[[16, 30.4], [24, 31.6], [32, 30.4]].map(([x, y]) => `${wash(circ(x, y, 1.7), '#3a5f9a', 0.85, false)}<circle cx="${x}" cy="${y}" r=".5" fill="#f7f3ea"/>`).join('')}
    ${ink('M9.6 22C9.6 33.8 16 40.2 24 40.2S38.4 33.8 38.4 22', 0.9, '#5a4a3c')}
    ${wash(ell(24, 22, 14.4, 2.8), '#f7f3ea', 1, false)}${wash(ell(24, 22.3, 12.6, 2.1), '#c98a3a', 0.9, false)}${wash(ell(21, 21.8, 5, 0.8), '#f2c98a', 0.8, false)}
    ${ink(ell(24, 22, 14.4, 2.8), 0.7, '#5a4a3c')}<ellipse cx="14.4" cy="28.6" rx="1.4" ry="4.2" fill="#fff" opacity=".7" transform="rotate(14 14.4 28.6)"/>`,
  lapin: `<mask id="mlapin"><rect width="48" height="48" fill="#fff"/><g fill="#000">
      <ellipse cx="12.6" cy="20.2" rx="1.7" ry="1" transform="rotate(-12 12.6 20.2)"/>
      <ellipse cx="19.6" cy="9.4" rx=".75" ry="4.6" transform="rotate(18 19.6 9.4)"/><ellipse cx="14.8" cy="8.8" rx=".7" ry="4" transform="rotate(-4 14.8 8.8)"/>
      ${[0, 1, 2, 3, 4].map(k => { const a = (k * 72 - 90) * Math.PI / 180; return `<circle cx="${(28.5 + Math.cos(a) * 2.4).toFixed(2)}" cy="${(31.5 + Math.sin(a) * 2.4).toFixed(2)}" r="1.35"/>`; }).join('')}
      <path d="M31.5 36.5q3-1 5 1q-3 1.5-5-1zM24 36q-2.5-2-2-5q2 2.5 2 5z"/>
    </g><g fill="none" stroke="#000" stroke-width=".55" stroke-linecap="round">
      <path d="M7.4 22.6l-3 .4M7.6 23.6l-2.8 1.4M18 27q-1 2 0 4M20 26.4q-1 2.2 0 4.6M36 26q1.5 1.5 1.6 3.6M23.5 40.6q1 1.4 2.6 1.6"/>
      <path d="M12 41.4v1.2M14 41.6v1.2"/>
    </g><circle cx="28.5" cy="31.5" r=".9" fill="#fff"/></mask>
    <g filter="url(#pap)"><g mask="url(#mlapin)" fill="${VERM}">
      <ellipse cx="27" cy="33" rx="13" ry="10"/><ellipse cx="14" cy="21" rx="7.6" ry="7"/>
      <ellipse cx="19.4" cy="8.6" rx="2.9" ry="8.2" transform="rotate(18 19.4 8.6)"/><ellipse cx="14.6" cy="8.2" rx="2.7" ry="7.6" transform="rotate(-4 14.6 8.2)"/>
      <path d="M11 25.5L20.5 23.5L23 34L12 37z"/><ellipse cx="13" cy="41" rx="4.2" ry="2.4"/><ellipse cx="31" cy="42.8" rx="7.4" ry="2.7"/><circle cx="39.6" cy="29.6" r="3.3"/>
      <path d="M7.2 21.6q-1.2-1.4.4-3.2l3 1.6z"/>
    </g></g>`,

  dragon: `${ink('M11 41C3 34 13 27.5 21.5 29.5S39 31 34 21S18 15 25.5 8.6', 5.2)}
    <path d="M11 41C3 34 13 27.5 21.5 29.5S39 31 34 21S18 15 25.5 8.6" fill="none" stroke="${PAPER}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M11 41C3 34 13 27.5 21.5 29.5S39 31 34 21S18 15 25.5 8.6" fill="none" stroke="${INK}" stroke-width="3.2" stroke-dasharray=".45 1.6" opacity=".6"/>
    ${wash('M24 9.6l6.5-2.6l4.4.8l-2.6 2l3.2 1.2l-6 1.6z', '#d8d0c4', 0.6, false)}${ink('M24 9.6l6.5-2.6l4.4.8l-2.6 2l3.2 1.2l-6 1.6z', 0.8)}
    ${ink('M25.6 7.6l-3.6-5.2M27.6 6.8l-1.6-5', 0.7)}${ink('M34.6 8.4c3.4-2.2 5.6 1 9-1.6M33 11.2c3 1.4 4.6 4 7.6 3.4', 0.45)}
    <circle cx="29.2" cy="8.4" r=".55" fill="${INK}"/>
    ${ink('M8.5 41.5l-4 3M9.6 42.6l-2.6 4.4M10.8 42.6l.2 4.6', 0.7)}
    ${ink('M15.2 31.4l-2-2.6m2 2.6l-2.8-.4M33.6 26.6l2.6-1.8m-2.6 1.8l2.8.6', 0.7)}
    ${blossom(7, 22.5, 3.6, VERM2)}${blossom(41, 36.5, 4, VERM2)}${blossom(39.5, 15.5, 2.8, VERM2)}${blossom(20, 44, 2.6, VERM2)}
    ${ink('M41 40.4l2 5M7 26l-1.6 4', 0.6)}`,

  carpe: `${ink('M3 40q8 3 16 0t16 0t12 0M8 44.5q6 2 12 0t12 0', 0.7, INDIGO, 0.6)}
    ${wash('M7 25C13 15.5 29 14.6 37 21.6L44.6 16.6C43.4 21.6 43.4 25.6 44.6 30.6L37 26.6C29 33.6 13 33 7 25z', PAPER, 1)}
    ${wash('M14 18.8C18 16.6 24 16.4 28 18c-2 3-7 4.4-12 3.6z', VERM2, 0.85, false)}${wash('M27 26.5c3 .8 6 .4 8-1.2l-1 3.6c-2.4 1.4-5 1.6-7.6.8z', VERM2, 0.8, false)}
    ${wash('M37 21.6L44.6 16.6C43.4 21.6 43.4 25.6 44.6 30.6L37 26.6z', VERM, 0.7, false)}
    ${wash('M20 29.5l-3 6l6.2-4.6z', OCHRE2, 0.85, false)}${wash('M22 17.2l2-5.4l3 5.8z', VERM2, 0.6, false)}
    ${ink('M7 25C13 15.5 29 14.6 37 21.6L44.6 16.6C43.4 21.6 43.4 25.6 44.6 30.6L37 26.6C29 33.6 13 33 7 25z', 0.75)}
    <circle cx="12.4" cy="23.4" r=".9" fill="${INK}"/>${ink('M7.6 25.6l-3.4 1.2M8 26.6l-2.8 2.4', 0.45)}`,

  pleinelune: `${wash(circ(26, 21, 16), OCHRE2, 0.9)}${wash(circ(30, 17, 6), '#fff6e2', 0.5, false)}
    ${ink('M1 41C11 36 19 37 27 31S40 22 47 23.5', 2.2)}${ink('M24 33.4c-1.6-4-1-7 1.4-10M35.6 25.6c2.4 2.6 3.2 5.4 2.8 8.4', 1.1)}
    ${blossom(25.4, 22.6, 3.2)}${blossom(38.4, 34, 3)}${blossom(12, 38.6, 3.2, PINK2)}${bud(44.4, 21.4)}${bud(5.6, 41.6)}
    ${ink('M17 12.5q1.6-1.4 2.6 0q1-1.4 2.6 0', 0.6)}`,

  coffre: `${wash('M8 21.5h32V40c0 1.1-.9 2-2 2H10c-1.1 0-2-.9-2-2z', VERM, 0.85)}
    ${wash('M8 21.5V18c0-4.4 3.6-7 8-7h16c4.4 0 8 2.6 8 7v3.5z', '#a8301c', 0.85)}
    ${wash('M13 11.4h3.6V42H13zM31.4 11.4H35V42h-3.6z', OCHRE, 0.85, false)}
    ${wash('M8 20.6h32v2.4H8z', OCHRE, 0.9, false)}${wash(circ(24, 27.5, 3.4), OCHRE2, 0.95)}
    ${ink('M8 21.5h32M10 42h28c1.1 0 2-.9 2-2V18c0-4.4-3.6-7-8-7H16c-4.4 0-8 2.6-8 7v22c0 1.1.9 2 2 2z', 0.8)}
    <path d="M24 26.4v2.6" stroke="${INK}" stroke-width=".9" stroke-linecap="round"/>`,

  rouleau: `${wash('M12 8.5h24v31H12z', '#f4e7cc', 0.95)}${wash('M12 30h24v9.5H12z', OCHRE2, 0.35, false)}
    ${blot('M9 6h30c.8 0 1.4.6 1.4 1.4v1.4c0 .8-.6 1.4-1.4 1.4H9c-.8 0-1.4-.6-1.4-1.4V7.4C7.6 6.6 8.2 6 9 6z', BROWN)}
    ${blot('M9 38h30c.8 0 1.4.6 1.4 1.4v1.4c0 .8-.6 1.4-1.4 1.4H9c-.8 0-1.4-.6-1.4-1.4v-1.4C7.6 38.6 8.2 38 9 38z', BROWN)}
    ${ink('M24.2 12.8v14.6M17.6 18.4v9.4h13.6v-9.6', 1.7)}
    <rect x="29.2" y="31.2" width="4.4" height="4.4" rx=".6" fill="${VERM}" opacity=".85" filter="url(#en)"/>
    <path d="M30.4 32.6h2M31.4 32.4v2.4M30.4 34.4h2" stroke="#fbe9e2" stroke-width=".45"/>`,
};

/* ---------- Bao fatigué, épuisé, endormi ---------- */

const lidEyes = `${ink('M15.4 25q2 1.2 4 0M28.6 25q2 1.2 4 0', 0.9, PAPER)}`;
Object.assign(ENCRE, {
});

/* ---------- Les 12 animaux du zodiaque, en papier découpé rouge (剪纸) ---------- */

// Silhouette rouge (solid) ajourée par les découpes (cuts : formes ; slits : fentes au trait)
const papercut = (id, solid, cuts, slits = '') => `<mask id="m-${id}"><rect width="48" height="48" fill="#fff"/><g fill="#000">${cuts}</g>
  <g fill="none" stroke="#000" stroke-width=".85" stroke-linecap="round">${slits}</g></mask>
  <g filter="url(#pap)"><g mask="url(#m-${id})" fill="${VERM}">${solid}</g></g>`;
// Fleur ajourée (le cœur reste rouge)
const flowerCut = (x, y, r) => `${[0, 1, 2, 3, 4].map(k => { const a = (k * 72 - 90) * Math.PI / 180; return `<ellipse cx="${(x + Math.cos(a) * r * 0.55).toFixed(2)}" cy="${(y + Math.sin(a) * r * 0.55).toFixed(2)}" rx="${(r * 0.36).toFixed(2)}" ry="${(r * 0.24).toFixed(2)}" transform="rotate(${k * 72} ${(x + Math.cos(a) * r * 0.55).toFixed(2)} ${(y + Math.sin(a) * r * 0.55).toFixed(2)})"/>`; }).join('')}<circle cx="${x}" cy="${y}" r="${(r * 0.18).toFixed(2)}" fill="#fff"/>`;
const eyeCut = (x, y, rot = -10, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${1.7 * s}" ry="${1 * s}" transform="rotate(${rot} ${x} ${y})"/>`;
const swirl = (x, y, r = 2) => `M${x} ${y}a${r} ${r} 0 1 1 ${r} ${r}`;
const tailStroke = (d, w = 2.2) => `<path d="${d}" fill="none" stroke="${VERM}" stroke-width="${w}" stroke-linecap="round"/>`;

delete ENCRE.dragon; // le dragon du zodiaque passe en papier découpé
ENCRE.lapin = papercut('lapin', `<ellipse cx="27" cy="33" rx="13" ry="10"/><ellipse cx="14" cy="21" rx="7.6" ry="7"/>
      <ellipse cx="19.4" cy="8.6" rx="2.9" ry="8.2" transform="rotate(18 19.4 8.6)"/><ellipse cx="14.6" cy="8.2" rx="2.7" ry="7.6" transform="rotate(-4 14.6 8.2)"/>
      <path d="M11 25.5L20.5 23.5L23 34L12 37z"/><ellipse cx="13" cy="41" rx="4.2" ry="2.4"/><ellipse cx="31" cy="42.8" rx="7.4" ry="2.7"/><circle cx="39.6" cy="29.6" r="3.3"/>
      <path d="M7.2 21.6q-1.2-1.4.4-3.2l3 1.6z"/>`,
  `${eyeCut(12.6, 20.2, -12)}<ellipse cx="19.6" cy="9.4" rx=".75" ry="4.6" transform="rotate(18 19.6 9.4)"/><ellipse cx="14.8" cy="8.8" rx=".7" ry="4" transform="rotate(-4 14.8 8.8)"/>
      ${flowerCut(28.5, 31.5, 4.4)}<path d="M31.5 36.5q3-1 5 1q-3 1.5-5-1zM24 36q-2.5-2-2-5q2 2.5 2 5z"/>`,
  'M7.4 22.6l-3 .4M7.6 23.6l-2.8 1.4M18 27q-1 2 0 4M20 26.4q-1 2.2 0 4.6M36 26q1.5 1.5 1.6 3.6M23.5 40.6q1 1.4 2.6 1.6M12 41.4v1.2M14 41.6v1.2');

Object.assign(ENCRE, {
  rat: papercut('rat', `<ellipse cx="27" cy="31" rx="13" ry="9"/><ellipse cx="12.5" cy="28" rx="8.5" ry="6" transform="rotate(-12 12.5 28)"/><path d="M3 29.5l5-4.5l1 5z"/>
      <circle cx="16" cy="19.6" r="4.8"/><ellipse cx="17" cy="39.6" rx="3.4" ry="1.8"/><ellipse cx="32" cy="40" rx="4.6" ry="2"/>${tailStroke('M39 34c5 1 7-3 5-7s-6-4-4-9', 2)}`,
    `${eyeCut(10.6, 26, -15)}<circle cx="16" cy="19.6" r="2.6"/>${flowerCut(28, 30.5, 4.6)}<path d="M20 34q2 3 6 3.6q-4 .4-6-3.6z"/>`,
    'M3.6 28.4l-2.6-1.6M3.8 30l-2.8.4M21 26q-1.4 2.4-.6 5M35.6 25.8q1.6 2 1.4 4.8M24 23.6q3-1 6-.4'),
  boeuf: papercut('boeuf', `<ellipse cx="27" cy="29" rx="15" ry="9.5"/><ellipse cx="10.5" cy="25" rx="7" ry="6.5"/><path d="M5.5 26h7v5.5c0 1.4-1 2.4-2.4 2.4H7.8c-1.3 0-2.3-1-2.3-2.4z"/>
      <path d="M6 20c-3-1-4.6-4-3.6-7c1.6 2.4 3.4 3.4 5.6 3.4zM15 20c3-1 4.6-4 3.6-7c-1.6 2.4-3.4 3.4-5.6 3.4z"/>
      <rect x="14" y="35" width="3.6" height="9" rx="1.2"/><rect x="20" y="36" width="3.4" height="8.4" rx="1.2"/><rect x="31" y="36" width="3.4" height="8.4" rx="1.2"/><rect x="37" y="35" width="3.6" height="9" rx="1.2"/>${tailStroke('M41.6 26c3 2 3 6 1.6 9', 1.4)}`,
    `${eyeCut(9, 23.6, 0)}<circle cx="7.6" cy="30.6" r=".8"/><circle cx="10.4" cy="30.6" r=".8"/>${flowerCut(28, 28, 5)}`,
    `${swirl(18, 33)}${swirl(36, 33)}M4.6 16.6q1 1.6 3 2.4M16.4 16.6q-1 1.6-3 2.4M20 22q4-2 8-2M33 21.4q3 0 5.4 2`),
  tigre: papercut('tigre', `<ellipse cx="27" cy="31" rx="14" ry="8.5"/><circle cx="11" cy="24" r="7.6"/><circle cx="7.4" cy="17.4" r="2.8"/><circle cx="15" cy="16.6" r="2.8"/>
      <rect x="15" y="35" width="4" height="9" rx="1.6"/><rect x="21.5" y="36" width="3.6" height="8.4" rx="1.4"/><rect x="31" y="36" width="3.6" height="8.4" rx="1.4"/><rect x="36.6" y="35" width="4" height="9" rx="1.6"/>
      ${tailStroke('M40.6 28c4-1 6-4 4.4-8.4', 2)}`,
    `${eyeCut(8.2, 22.6, 0, 0.9)}${eyeCut(13.6, 22.4, 0, 0.9)}<path d="M9.6 26.6h2.8l-1.4 1.6z"/><path d="M21 25q2 3 1 7l1.6-.2q.8-4-1.4-7zM26.4 24q2 3.6 1 8l1.6-.2q.8-4.6-1.4-8zM32 24.4q2 3 1 7l1.6-.2q.8-4-1.4-7zM37 26q1.6 2.4.8 5.6l1.4-.2q.6-3.4-1-5.8z"/>`,
    'M8.6 19h4.8M8.6 20.4h4.8M11 18.6v2.2M5.6 26.4l-3 .6M5.8 27.6l-2.8 1.4M16.4 26.4l3 .6M42 22.6l2 .8M42.6 25.6l1.8-.4'),
  dragon: papercut('dragon', `${tailStroke('M8 42C2 35 12 28.5 20.5 30.5S38 32 33 22S18 16 25 9.6', 7)}
      <path d="M22.6 11l8.4-4.6l6 1.4l-3.4 2.6l4.4 1.8l-8 2.6z"/><path d="M25 8.2l-4.6-6.6l2 .2l4.6 5.4zM28.4 7l-1.4-6.4l1.6.6l1.8 5.6z"/>
      ${tailStroke('M37 9c3.6-2.2 6 .6 9.2-1.8M35.6 12.8c3 1.6 4.6 4 7.6 3.4', 0.9)}<path d="M8 42l-5 3l3-5zM9.4 43.4l-2 4.4l3.4-3.6z"/>
      <path d="M13.6 31.4l-4-1l2.4 3zM33.4 27l4-.4l-3 2.6z"/>`,
    `<circle cx="28.8" cy="9.6" r=".9"/>`,
    'M6.4 37.4q1.6.8 3.4.4M9.2 33q1.6 1 3.6.6M14.4 30.2q1.4 1.4 3.4 1.2M20.4 29.6q1.2 1.6 3 1.6M26.4 30.6q1 1.6 2.6 2M32 28.6q1.6.8 3.2.2M34.6 23.2q1.6 0 2.8-1M32.6 18.2q1.2-.4 2.2-1.6M28.4 15.2q.8-1.2.8-2.6M23.2 14.4q-.2-1.4.4-2.6'),
  serpent: papercut('serpent', `${tailStroke('M8 40c-6-6 4-12 14-9s18 2 15-6s-16-5-14-13', 6)}<ellipse cx="25.6" cy="10" rx="5.4" ry="4" transform="rotate(-20 25.6 10)"/>
      ${tailStroke('M30.6 8.4l4.6-1.6m-1.6.6l1.8 1.4', 0.8)}`,
    `${eyeCut(26.6, 8.8, -20, 0.8)}`,
    'M6.6 37.4l2.4-2.4M9.8 33.6l2.6-1M14 31.4l2.4-.2M19.4 31.2l2 1M24.6 32.6l2 .8M30 32.2l1.6-1.6M34.4 28.4l1.6-2M35 22.4l1-2.4M31 17.6l1.6-1.6M25.6 15.8l1.4-1.8M7.4 39.4l1.4 1.2'),
  cheval: papercut('cheval', `<ellipse cx="28" cy="27" rx="13" ry="8"/><path d="M17 26c-2-6-4-10-8-14l-3-1.6c-2 1-2.6 3-1.4 5l3.6 2c2 3 3.6 7 5 12z"/>
      <path d="M8 9.6l1.6-4.6l2 4.6z"/><rect x="17" y="31" width="3" height="13" rx="1.2"/><rect x="22" y="32" width="3" height="12" rx="1.2"/><rect x="32" y="32" width="3" height="12" rx="1.2"/><rect x="37" y="31" width="3" height="13" rx="1.2"/>
      <path d="M40.6 23c4 1 6 5 5.4 11c-1.6-3-3.4-5-6-6z"/><path d="M10.4 10l2.6-1.6l3.6 5l2.4 6.4l-2 2l-3-6z"/>`,
    `${eyeCut(8.6, 12.6, 30, 0.8)}${flowerCut(29, 26, 4.6)}`,
    'M12.6 11.6l1.6 1.6M14.4 14.6l1.8 1.2M15.8 17.8l1.8.8M5.4 15.6l1.8-.4M42.6 27q1 2 1.2 4M20 20q3-1.4 6-1.4'),
  chevre: papercut('chevre', `<circle cx="20" cy="27" r="6"/><circle cx="27" cy="24" r="6.4"/><circle cx="34" cy="27" r="6"/><circle cx="24" cy="32" r="6.2"/><circle cx="31.4" cy="32" r="6"/>
      <ellipse cx="11" cy="23" rx="5.2" ry="7" transform="rotate(25 11 23)"/>${tailStroke('M12 17c-4-4 0-10 4-7c2 1.6 1 4-1 4', 2.2)}
      <rect x="19" y="35" width="3" height="9" rx="1.2"/><rect x="24" y="36" width="3" height="8" rx="1.2"/><rect x="30" y="36" width="3" height="8" rx="1.2"/><rect x="35" y="35" width="3" height="9" rx="1.2"/>
      <path d="M6 29l2.4-1.4l1 5.4z"/>`,
    `${eyeCut(9.6, 21.6, 25, 0.8)}`,
    `${swirl(21, 25.6, 1.6)}${swirl(28, 22.6, 1.6)}${swirl(33.6, 26.4, 1.6)}${swirl(24, 30.6, 1.6)}${swirl(30.6, 30.4, 1.6)}${swirl(18.6, 31, 1.4)}${swirl(35.6, 31.4, 1.4)}`),
  singe: papercut('singe', `<ellipse cx="25" cy="33" rx="9" ry="10"/><circle cx="24" cy="15" r="8.4"/><circle cx="14.6" cy="15.4" r="3.6"/><circle cx="33.4" cy="15.4" r="3.6"/>
      ${tailStroke('M33 40c6 2 11-2 10-8c-.8-4-5-4-5.4-.4', 2.2)}${tailStroke('M18 27c-4 2-6 6-5 10M30 27c3 3 4 7 2.6 10', 3)}<ellipse cx="19.4" cy="43" rx="3.6" ry="2"/><ellipse cx="29" cy="43" rx="3.6" ry="2"/>`,
    `<path d="M24 11.4c3.6-2.6 7.6 0 6.6 4.6c-.6 3.4-3.4 5.6-6.6 5.6s-6-2.2-6.6-5.6c-1-4.6 3-7.2 6.6-4.6z"/><circle cx="14.6" cy="15.4" r="1.8"/><circle cx="33.4" cy="15.4" r="1.8"/>${flowerCut(25, 33, 4.6)}`,
    ''),
  coq: papercut('coq', `<circle cx="22" cy="29" r="10.6"/><circle cx="14" cy="15" r="5.6"/><path d="M12 19.4l8 5l-6 3z"/>
      <circle cx="11.6" cy="9" r="2.2"/><circle cx="14.6" cy="8.4" r="2.2"/><circle cx="17.2" cy="10" r="2"/><path d="M8.6 14.4l-4 1.6l4 1.4z"/><ellipse cx="10.4" cy="20" rx="1.6" ry="2.4"/>
      ${tailStroke('M30 24c4-8 10-10 14-8M31 27c5-6 10-6 14-3M31 30c5-3 9-2 12 1M30.4 33c4 0 7 2 8.4 5', 2.4)}${tailStroke('M19 39l-1 6M25 39.6l1 5.4', 1.4)}`,
    `${eyeCut(13.4, 14, 0, 0.8)}`,
    'M15.6 27q4 4 10 3.4M16.6 31q4 3.4 9.4 2.6M18 34.8q3.4 2 7.4 1.2M14 22.4q2 1.6 4.6 1.6'),
  chien: papercut('chien', `<ellipse cx="29" cy="31" rx="11" ry="10"/><ellipse cx="15" cy="19" rx="7.2" ry="6.6"/><path d="M6 20l4-2.6l.8 5l-4 .4c-1.2 0-1.8-1.6-.8-2.8z"/>
      <path d="M17 26l8-2l-2 10l-8-1z"/><ellipse cx="20" cy="41" rx="4.6" ry="2.4"/><ellipse cx="34" cy="42" rx="6" ry="2.4"/>${tailStroke('M39.4 26c4-2 5-6 3-9', 2.4)}
      <path d="M17.4 13.6c2-2.4 5.6-2.4 6.4 0l-1 8.4c-2.6.6-4.6-1-5.4-3.4z"/>`,
    `${eyeCut(13, 17.6, -5, 0.85)}<circle cx="6.8" cy="20.2" r=".8"/>${flowerCut(30, 31, 4.8)}`,
    'M19.6 15.6l1.4 4.6M16 26.4q4 1.4 8 0M38 33q1.6 2 1.4 4.6'),
  cochon: papercut('cochon', `<ellipse cx="25" cy="28" rx="16" ry="12"/><ellipse cx="9.4" cy="27" rx="4" ry="4.6"/><path d="M14 17l3-6l4 6z"/>
      <rect x="13" y="36" width="4" height="7.6" rx="1.4"/><rect x="19" y="37" width="3.8" height="7" rx="1.4"/><rect x="29" y="37" width="3.8" height="7" rx="1.4"/><rect x="35" y="36" width="4" height="7.6" rx="1.4"/>
      ${tailStroke('M40.6 24c3.4-1.4 4.6 1.6 2.6 2.8s-2.6-2-.6-3.8', 1.4)}`,
    `${eyeCut(15.4, 22.6, 0, 0.85)}<ellipse cx="8.4" cy="25.6" rx=".7" ry="1"/><ellipse cx="8.4" cy="28.6" rx=".7" ry="1"/><path d="M16.2 14.6l1-2.2l1.4 2.4z"/>
      <circle cx="28" cy="27" r="4.6"/><rect x="26.6" y="25.6" width="2.8" height="2.8" fill="#fff"/>`,
    `${swirl(20, 31, 1.6)}${swirl(34.4, 31, 1.6)}M22 19q6-2 12 0`),
});

/* ---------- Fêtes ---------- */

const flame = (x, y, s = 1, c1 = VERM, c2 = OCHRE) => `<g transform="translate(${x} ${y}) scale(${s})">${wash('M0 0c-7-4-8-12-3-19c0 5 3 6 4 3c-1-6 3-11 8-13c-2 5 1 8 3 10c3 4 3 11-3 15c-2 2-6 3-9 4z', c1, 0.85)}${wash('M2 -2c-3-2-3-7 0-10c0 3 2 3 2 1c2 2 3 6 1 8z', c2, 0.85, false)}</g>`;
const coin = (x, y, r, c = OCHRE) => `${wash(circ(x, y, r), c, 0.88)}${ink(circ(x, y, r * 0.78), 0.5, '#8a5a1c', 0.6)}<rect x="${x - r * 0.24}" y="${y - r * 0.24}" width="${r * 0.48}" height="${r * 0.48}" fill="${PAPER}" stroke="#8a5a1c" stroke-width=".5"/>`;
const hanzi = (ch, x, y, size, c = INK, w = 400) => `<text x="${x}" y="${y}" font-family="WenKai, 'Kaiti SC', STKaiti, KaiTi, serif" font-size="${size}" font-weight="${w}" text-anchor="middle" fill="${c}" filter="url(#en)">${ch}</text>`;

Object.assign(ENCRE, {
  lanternes: `${ink('M2 6q22 8 44 0', 0.8)}${ink('M14 9.6v5M34 9.6v5', 0.7)}
    <g transform="translate(-10 4) scale(.7)">${ENCRE.lanterne.replace(/<path d="M24 1v7"[^>]*>/, '')}</g><g transform="translate(14 7) scale(.7)">${ENCRE.lanterne.replace(/<path d="M24 1v7"[^>]*>/, '')}</g>`,
  petards: `${ink('M24 2c-3 4 3 6 0 10', 0.9, BROWN)}${[0, 1, 2, 3, 4].map(k => { const y = 12 + k * 6.6; return `${wash(`M${17} ${y}h6v6h-6z`, VERM, 0.85)}${wash(`M${25} ${y + 2}h6v6h-6z`, VERM2, 0.85)}${ink(`M17 ${y + 1.6}h6M25 ${y + 3.6}h6`, 0.6, OCHRE, 0.9)}`; }).join('')}
    ${ink('M24 12v34', 0.7, BROWN)}${flame(30, 10, 0.32, OCHRE, '#f6e1a8')}`,
  hongbao: `${wash('M11 5h26c1.1 0 2 .9 2 2v34c0 1.1-.9 2-2 2H11c-1.1 0-2-.9-2-2V7c0-1.1.9-2 2-2z', VERM, 0.88)}
    ${wash('M9 7c0-1.1.9-2 2-2h26c1.1 0 2 .9 2 2v6c-5 4-10 5-15 5s-10-1-15-5z', '#a8301c', 0.85)}${coin(24, 17, 4.4)}${hanzi('福', 24, 36, 11, OCHRE)}`,
  eventail: `${wash('M24 40L4 22c5-9 12-14 20-14s15 5 20 14z', PINK2, 0.9)}${wash('M24 40L10 15c4-4 9-7 14-7s10 3 14 7z', '#f7dade', 0.4, false)}
    ${[-60, -40, -20, 0, 20, 40, 60].map(a => ink(`M24 40L${(24 + Math.sin(a * Math.PI / 180) * 30).toFixed(1)} ${(40 - Math.cos(a * Math.PI / 180) * 30).toFixed(1)}`, 0.5, BROWN, 0.6)).join('')}
    ${ink('M10 22c4-2 7-5 9-9M15 24c3-1 5-3 6-6', 0.9)}${blossom(18, 14, 3)}${blossom(13, 21, 2.4, VERM2)}${blossom(30, 13, 2.6)}${ink('M4 22c5-9 12-14 20-14s15 5 20 14', 0.8)}<circle cx="24" cy="40" r="1.6" fill="${BROWN}"/>`,
  bateau: `${ink('M2 38q6-3 12 0t12 0t12 0t10 0M6 43q6-3 12 0t12 0t12 0', 0.8, INDIGO, 0.75)}
    ${wash('M4 30h38l-4 7H9z', VERM, 0.85)}${wash('M38 30l6-8l2 2l-3 6z', '#2f6b4f', 0.8)}${wash('M4 30l-2-6l4 1l2 5z', '#2f6b4f', 0.8)}
    ${[10, 17, 24, 31].map(x => `<circle cx="${x}" cy="26.5" r="2" fill="${INK}" opacity=".85"/>${ink(`M${x} 28.5l-3 7`, 0.8, BROWN)}`).join('')}
    ${ink('M4 30h38', 0.8)}<circle cx="44.6" cy="22.4" r=".7" fill="${INK}"/>`,
  tangyuan: `${wash(ell(24, 30, 18, 4), INDIGO2, 0.6, false)}${wash('M6 26h36c0 9-8 16-18 16S6 35 6 26z', PAPER, 1)}${wash('M8 30c4 6 10 9 16 9', INDIGO2, 0.5, false)}
    ${ink('M6 26c0 9 8 16 18 16s18-7 18-16', 0.9)}${ink('M12 33q3-1.6 6 0t6 0t6 0t6 0', 0.6, INDIGO, 0.7)}${wash(ell(24, 26, 18, 3.6), '#f3e6d0', 0.9, false)}
    ${wash(circ(17, 23, 4.4), '#fff9f0', 1)}${wash(circ(26, 22, 4.6), '#fff9f0', 1)}${wash(circ(33, 24.6, 4), '#fbe1e4', 1)}${ink(circ(17, 23, 4.4) + circ(26, 22, 4.6) + circ(33, 24.6, 4), 0.45, '#b8a998')}`,
  cerfvolant: `${ink('M24 40c-2 3 2 5 0 7', 0.7, BROWN)}${ink('M27 30c6 4 8 10 14 12', 0.6, INK, 0.7)}${wash('M24 4L38 20L24 38L10 20z', VERM, 0.85)}
    ${wash('M24 4L38 20L24 20z', '#f39a7f', 0.5, false)}${ink('M24 4V38M10 20h28', 0.6, BROWN)}${ink('M24 4L38 20L24 38L10 20z', 0.7)}
    ${[[33, 34], [38, 38]].map(([x, y]) => `<path d="M${x} ${y}l2.4-1.6l.6 2.8z" fill="${OCHRE}" opacity=".9"/>`).join('')}`,
  voielactee: `${wash('M2 8c10-4 34-4 44 0v32c-10 4-34 4-44 0z', '#2e3f5c', 0.92)}${wash('M2 36C14 26 30 18 46 8v8C32 24 18 32 2 42z', '#8aa0c8', 0.5, false)}
    ${[[8, 14], [16, 10], [38, 14], [42, 30], [12, 30], [30, 36], [20, 20], [34, 24], [26, 27], [40, 21]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 0.6 : 0.9}" fill="#fff4d6"/>`).join('')}
    ${blot('M18 26l3-2l2 1l3-3l-1 3l3 1l-4 1l-1 2z', PAPER, 0.95)}`,
  bonhomme: `${wash(circ(24, 33, 11), PAPER, 1)}${wash(circ(24, 16, 7.6), PAPER, 1)}${wash('M15 37c3 4 8 6 13 5', INDIGO2, 0.45, false)}
    ${ink(circ(24, 33, 11) + circ(24, 16, 7.6), 0.7, '#8b96a8')}${blot('M17 10h14l-1.6-6h-10.8z', INK)}${ink('M15 10h18', 1)}
    ${wash('M17 22c4 2 10 2 14 0l-1 3.6c-4 1.4-8 1.4-12 0z', VERM, 0.9)}${wash('M28 24l2 8l3-1l-2-7z', VERM, 0.85)}
    <circle cx="21.4" cy="15" r=".9" fill="${INK}"/><circle cx="26.6" cy="15" r=".9" fill="${INK}"/><path d="M24 17l4 1.2l-4 .6z" fill="${OCHRE}"/>
    ${[29, 34, 39].map(y => `<circle cx="24" cy="${y}" r=".9" fill="${INK}"/>`).join('')}${ink('M13 30l-8-6M35 30l8-6', 0.9, BROWN)}`,
  labazhou: `${wash(ell(24, 41, 17, 3), OCHRE2, 0.8)}${wash('M7 24h34c0 9-7 15-17 15S7 33 7 24z', '#a8301c', 0.85)}${ink('M7 24c0 9 7 15 17 15s17-6 17-15', 0.9)}
    ${wash(ell(24, 24, 17, 3.4), '#c98a5a', 0.85)}${[[14, 23.4, '#7a2e2a'], [20, 24.6, OCHRE], [27, 23.2, '#5a3a24'], [33, 24.4, '#7a2e2a'], [23, 22.4, '#f3e6d0'], [30, 25, OCHRE]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${c}"/>`).join('')}
    ${ink('M30 21l12-14M33 22l12-12', 1, BROWN)}${ink('M13 31q5 3 11 3', 0.6, OCHRE, 0.8)}`,
  feuxartifice: `${[[18, 16, VERM, 9], [33, 22, OCHRE, 8], [20, 33, PINK, 7]].map(([x, y, c, r]) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(k => { const a = k * 30 * Math.PI / 180; return ink(`M${(x + Math.cos(a) * r * 0.3).toFixed(1)} ${(y + Math.sin(a) * r * 0.3).toFixed(1)}L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`, 1, c, 0.85); }).join('') + `<circle cx="${x}" cy="${y}" r="1.4" fill="${c}"/>`).join('')}
    ${ink('M20 46c0-4 0-8-1-12M34 46c0-6 0-12-1-18', 0.6, '#8a7f76', 0.6)}`,
  fete: `${ink('M6 8c8 4 16 4 24 0s12-2 16 2', 0.8, BROWN)}${[[8, 10, VERM], [16, 12, OCHRE], [24, 11, JADE], [32, 9, PINK], [40, 9, VERM]].map(([x, y, c]) => wash(`M${x - 3} ${y}h6l-3 6z`, c, 0.85, false)).join('')}
    ${wash(ell(24, 33, 12, 9), VERM, 0.88)}${wash(ell(24, 33, 12, 3), '#a8301c', 0.8, false)}${ink(ell(24, 33, 12, 9), 0.8)}${coin(24, 33, 3.4)}
    ${ink('M12 33v6c0 2 5 4 12 4s12-2 12-4v-6', 0.8)}${ink('M10 24l4 4M38 24l-4 4', 1, BROWN)}<circle cx="9.4" cy="23.4" r="1.4" fill="${BROWN}"/><circle cx="38.6" cy="23.4" r="1.4" fill="${BROWN}"/>`,
  encens: `${ink('M18 30c-3-6 4-9 0-15s3-9 1-13M24 28c-3-6 4-9 0-15s3-9 1-12M30 30c-3-6 4-9 0-15', 0.8, '#9b928a', 0.6)}
    ${ink('M18 42V28M24 42V26M30 42V28', 1.1, BROWN)}<circle cx="18" cy="28" r=".9" fill="${VERM}"/><circle cx="24" cy="26" r=".9" fill="${VERM}"/><circle cx="30" cy="28" r=".9" fill="${VERM}"/>
    ${wash('M10 38h28l-2 7H12z', OCHRE, 0.88)}${wash('M8 36h32v3H8z', '#a8701c', 0.85)}${ink('M10 38h28l-2 7H12z', 0.7)}`,
  fudai: `${wash('M14 16c-6 6-9 14-6 22c2 5 8 7 16 7s14-2 16-7c3-8 0-16-6-22z', VERM, 0.88)}${wash('M16 16h16c-2 3-5 4-8 4s-6-1-8-4z', '#a8301c', 0.85)}
    ${wash('M15 12c2-4 5-6 9-6s7 2 9 6l-3 4H18z', VERM2, 0.85)}${ink('M16 16q8 3 16 0', 1.4, OCHRE)}${ink('M24 17l-3 6M24 17l3 6', 0.9, OCHRE)}${hanzi('福', 24, 37, 11, OCHRE)}
    ${ink('M14 16c-6 6-9 14-6 22c2 5 8 7 16 7s14-2 16-7c3-8 0-16-6-22', 0.7)}`,
  tetedragon: `${wash(ell(24, 44, 17, 2.4), INK, 0.12, false)}
    ${wash('M8 22c-2-8 2-15 8-17c-1 4 0 7 2 9c1-5 4-9 9-10c-2 4-2 8 0 10c3-4 7-6 12-5c-3 2-5 5-5 9', '#c8372d', 0.85)}
    ${ink('M14 11l-4-8M14 11l-6-3M20 10l-1-8M20 10l-5-5', 1.4, '#d9a440')}
    <path d="M6 30c0-9 7-16 17-16c8 0 13 4 16 9c3 0 6 2 7 5c-1 3-4 4-7 4l-2 4c-3 4-9 6-15 6c-9 0-16-4-16-12z" fill="#4f9a6a"/>
    ${wash('M6 30c0-9 7-16 17-16c8 0 13 4 16 9c3 0 6 2 7 5c-1 3-4 4-7 4l-2 4c-3 4-9 6-15 6c-9 0-16-4-16-12z', '#4f9a6a', 0.95)}
    ${wash('M8 34c4 5 10 8 17 8c5 0 9-1 12-4', '#a9d8b4', 0.55, false)}
    ${ink('M12 26q3-2 6 0M10 31q3-2 6 0M15 35q3-2 6 0', 0.6, '#2f6a44', 0.85)}
    ${ink('M6 30c0-9 7-16 17-16c8 0 13 4 16 9c3 0 6 2 7 5c-1 3-4 4-7 4l-2 4c-3 4-9 6-15 6c-9 0-16-4-16-12z', 0.9, '#1f4a30')}
    <path d="M26 17c3-2 7-2 9 1c-3 0-6 1-8 3z" fill="#1f4a30" opacity=".85"/>
    ${wash(ell(30, 22.6, 3.6, 3.2), '#fbf3dc', 1)}<circle cx="30.8" cy="22.8" r="1.9" fill="#d9a440"/><circle cx="31" cy="22.8" r="1.1" fill="${INK}"/><circle cx="31.6" cy="22" r=".5" fill="#fff"/>
    <path d="M37 34l8-2.6c0 2-1.4 3.6-3.6 4.2z" fill="#c8372d"/>${ink('M37.6 32.6l1 1.6M40.4 31.8l.8 1.6', 0.7, '#fbf3dc')}
    ${blot(ell(43.4, 26.4, 1.2, 0.9), INK)}
    ${ink('M44 27c3-2 4 1 3 3s-3 2-1 5M38 36c2 4 6 6 9 5', 0.8, '#d9a440')}
    ${wash('M14 40c-3 3-4 6-2 8M20 42c-1 3 0 5 2 6', '#c8372d', 0.8)}`,
  dragonor: `${ink('M8 40C2 33 12 26.5 20.5 28.5S38 30 33 20S18 14 25 7.6', 5.8, '#a86f1e')}<path d="M8 40C2 33 12 26.5 20.5 28.5S38 30 33 20S18 14 25 7.6" fill="none" stroke="${OCHRE2}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M8 40C2 33 12 26.5 20.5 28.5S38 30 33 20S18 14 25 7.6" fill="none" stroke="#a86f1e" stroke-width="3.4" stroke-dasharray=".5 1.6" opacity=".7"/>
    ${wash('M23 8.6l7-3l5 1l-3 2.4l4 1.4l-7 2z', OCHRE, 0.9)}${ink('M23 8.6l7-3l5 1l-3 2.4l4 1.4l-7 2z', 0.7, '#7a4e14')}${ink('M24.6 6.6l-3.6-5M26.6 6l-1.4-5', 0.8, '#7a4e14')}
    ${ink('M35 7.4c3.4-2.2 5.6 1 9-1.6', 0.5, '#7a4e14')}<circle cx="28.4" cy="7.4" r=".55" fill="${INK}"/>${wash(circ(40, 34, 4), VERM, 0.85)}${ink('M37 32c2 1 4 1 6 0', 0.5, '#7a2016')}`,
  lion: `${wash('M6 26c0-12 8-20 18-20s18 8 18 20c0 9-8 16-18 16S6 35 6 26z', VERM, 0.85)}${wash('M10 30c0-8 6-14 14-14s14 6 14 14', OCHRE, 0.5, false)}
    ${wash('M4 18c2-6 6-9 10-10l-2 6zM44 18c-2-6-6-9-10-10l2 6z', OCHRE, 0.85)}${ink('M6 26c0-12 8-20 18-20s18 8 18 20c0 9-8 16-18 16S6 35 6 26z', 0.9)}
    ${wash(circ(17, 23, 4), PAPER, 1)}${wash(circ(31, 23, 4), PAPER, 1)}<circle cx="17.6" cy="23" r="2" fill="${INK}"/><circle cx="30.4" cy="23" r="2" fill="${INK}"/>
    ${ink('M14 16q3-3 6 0M28 16q3-3 6 0', 1.4, INK)}${wash('M15 32h18c-2 5-5 7-9 7s-7-2-9-7z', '#f3e6d0', 0.95)}${ink('M15 32h18M18 32v3M22 32v4M26 32v4M30 32v3', 0.6)}
    ${wash(circ(24, 28, 2.4), '#f39a7f', 0.9)}${[[8, 38], [40, 38], [24, 44]].map(([x, y]) => wash(circ(x, y, 2), OCHRE2, 0.9, false)).join('')}`,
  opera: `${wash('M8 10c5-4 27-4 32 0c2 12 0 24-7 30c-4 3-14 3-18 0C8 34 6 22 8 10z', PAPER, 1)}${wash('M8 10c5-4 27-4 32 0c.5 4 .5 8 0 11H8c-.5-3-.5-7 0-11z', VERM, 0.85)}
    ${wash('M15 21l-4 5l6 2l3-5zM33 21l4 5l-6 2l-3-5z', INK, 0.85)}${wash('M24 6c-2 6-2 12 0 16c2-4 2-10 0-16z', OCHRE, 0.9)}
    ${ink('M8 10c5-4 27-4 32 0c2 12 0 24-7 30c-4 3-14 3-18 0C8 34 6 22 8 10z', 0.9)}${ink('M19 34q5 3 10 0', 1.2, VERM)}${ink('M13 16q4-2 8 1M35 16q-4-2-8 1', 1.1)}`,
  palais: `${wash('M2 18c8 2 36 2 44 0l-4-6c-10 2-26 2-36 0z', '#2f4a52', 0.88)}${wash('M6 18h36v4H6z', OCHRE, 0.85)}
    ${wash('M8 22h32v18H8z', VERM, 0.85)}${wash('M20 28h8v12h-8z', '#7a2016', 0.85)}${[11, 16, 33, 37].map(x => wash(`M${x} 26h2.4v12H${x}z`, '#a8301c', 0.85, false)).join('')}
    ${wash('M4 40h40v4H4z', '#b8a998', 0.8)}${ink('M2 18c8 2 36 2 44 0M6 12c10 2 26 2 36 0', 0.9)}${ink('M2 18l-1.4-3M46 18l1.4-3', 0.8)}${wash('M20 7h8l2 5H18z', '#2f4a52', 0.85)}`,
  maison: `${wash('M4 22L24 8l20 14z', '#3b3640', 0.85)}${ink('M2 23c8-1 14-7 22-15c8 8 14 14 22 15', 1)}${wash('M9 22h30v20H9z', '#f3e6d0', 0.95)}
    ${wash('M20 28h8v14h-8z', VERM, 0.88)}${wash('M12 26h5v5h-5zM31 26h5v5h-5z', INDIGO2, 0.7)}${ink('M12 26h5v5h-5zM31 26h5v5h-5zM14.5 26v5M33.5 26v5', 0.5)}${ink('M9 22v20h30V22', 0.8)}
    <circle cx="26.4" cy="35" r=".7" fill="${OCHRE}"/>${wash(circ(10, 14, 2.4), VERM, 0.85)}${ink('M10 16v3', 0.5)}`,
});

/* ---------- Nourriture ---------- */

Object.assign(ENCRE, {
  theiere: `${ink('M31 11c-2.4-3 2.4-5 0-8.4', 0.7, '#9a8f86', 0.6)}${wash(ell(24, 42, 15, 2.6), INK, 0.12, false)}
    ${wash('M38 24c5.4-.4 8 2.6 8 6.4c0 4-3.4 6.6-8 7.4', '#8a4a34', 0.9)}${ink('M38 24c5.4-.4 8 2.6 8 6.4c0 4-3.4 6.6-8 7.4', 0.8, '#4a2418')}
    ${wash('M10.4 27c-4.4-1-7.4-3.6-8.4-9c1.2-.2 2.2.4 3 1.2c1.6 2 3 4 5.6 5z', '#8a4a34', 0.92)}${ink('M10.4 27c-4.4-1-7.4-3.6-8.4-9', 0.7, '#4a2418')}
    <path d="M10 25c0-7 6.6-10.4 14-10.4S38 18 38 25v6c0 6.6-6.4 10-14 10s-14-3.4-14-10z" fill="#9a5038"/>
    ${wash('M10 25c0-7 6.6-10.4 14-10.4S38 18 38 25v6c0 6.6-6.4 10-14 10s-14-3.4-14-10z', '#9a5038', 0.95)}
    ${wash('M28 17c6 2 9 6 9 12c0 5-2 8-6 10c3-3 4-7 3-11c-.6-4-3-8-6-11z', '#5a2a1c', 0.45, false)}
    ${ink('M10 25c0-7 6.6-10.4 14-10.4S38 18 38 25v6c0 6.6-6.4 10-14 10s-14-3.4-14-10z', 0.85, '#4a2418')}
    ${ink('M11 29q13 4 26 0', 0.6, '#d9a440', 0.9)}${ink('M15 33q3-2 6 0q3-2 6 0q3-2 6 0', 0.6, '#e8c26a', 0.8)}
    ${wash(ell(24, 15.2, 8.4, 2.2), '#7a3a28', 0.95)}${wash('M19.6 14.4c0-2.6 2-4 4.4-4s4.4 1.4 4.4 4z', '#9a5038', 0.95)}${ink('M19.6 14.4c0-2.6 2-4 4.4-4s4.4 1.4 4.4 4', 0.6, '#4a2418')}
    ${blot(circ(24, 9.6, 1.6), '#4a2418')}<ellipse cx="15.6" cy="24.6" rx="1.6" ry="4" fill="#fff" opacity=".45" transform="rotate(30 15.6 24.6)"/>`,
  raviolis: `${['M15 13c-2.4-3 2.4-5 0-8.4', 'M24 11c-2.4-3 2.4-5 0-8.4', 'M33 13c-2.4-3 2.4-5 0-8.4'].map(d => `<g filter="url(#aq)"><path d="${d}" fill="none" stroke="#e2dad0" stroke-width="2.2" stroke-linecap="round" opacity=".55"/></g>${ink(d, 0.6, '#9a8f86', 0.6)}`).join('')}
    ${wash(ell(24, 43.4, 20, 2.6), INK, 0.12, false)}
    <path d="M4.6 28.6h38.8v9.4c0 3.4-8.6 5.6-19.4 5.6S4.6 41.4 4.6 38z" fill="#d9b56a"/>
    ${wash('M4.6 28.6h38.8v9.4c0 3.4-8.6 5.6-19.4 5.6S4.6 41.4 4.6 38z', '#d9b56a', 0.95)}
    ${ink('M4.6 33.4c0 3.2 8.6 5.4 19.4 5.4s19.4-2.2 19.4-5.4M8 30v10M14 31v11M20 31.4v11.8M28 31.4v11.8M34 31v11M40 30v10', 0.5, '#9a7a3a', 0.8)}
    ${ink('M4.6 28.6v9.4c0 3.4 8.6 5.6 19.4 5.6s19.4-2.2 19.4-5.6v-9.4', 0.8, '#6a4a1a')}
    ${wash(ell(24, 28.6, 19.4, 4.2), '#c9a35a', 0.95)}${wash(ell(24, 28.6, 17, 3.2), '#e9d3a0', 0.9, false)}${ink(ell(24, 28.6, 19.4, 4.2), 0.7, '#6a4a1a')}
    ${[[13, 26.6], [24, 24.6], [35, 26.6], [18.4, 29.4], [29.6, 29.4]].map(([x, y]) => `<path d="M${x - 5.6} ${y}c0-4.4 2.6-7 5.6-7s5.6 2.6 5.6 7c-3.4 1.6-7.8 1.6-11.2 0z" fill="#fbf6ec"/>${wash(`M${x - 5.6} ${y}c0-4.4 2.6-7 5.6-7s5.6 2.6 5.6 7c-3.4 1.6-7.8 1.6-11.2 0z`, '#fbf6ec', 1, false)}${ink(`M${x - 5.6} ${y}c0-4.4 2.6-7 5.6-7s5.6 2.6 5.6 7`, 0.5, '#a8998a')}${ink(`M${x - 2.4} ${y - 5.2}q.8 1.6 0 3.4M${x} ${y - 6.6}v3.6M${x + 2.4} ${y - 5.2}q-.8 1.6 0 3.4`, 0.45, '#b8a998')}<ellipse cx="${x - 2.4}" cy="${y - 3.6}" rx="1" ry="1.8" fill="#fff" opacity=".8"/>`).join('')}`,
  gateau: `${wash(ell(24, 43.4, 17, 2.6), INK, 0.12, false)}
    <path d="${[...Array(24).keys()].map(k => { const a = k * Math.PI / 12, r = k % 2 ? 17 : 18.4; return `${k ? 'L' : 'M'}${(24 + Math.cos(a) * r).toFixed(2)} ${(25 + Math.sin(a) * r).toFixed(2)}`; }).join('')}Z" fill="#c98a3a"/>
    ${wash([...Array(24).keys()].map(k => { const a = k * Math.PI / 12, r = k % 2 ? 17 : 18.4; return `${k ? 'L' : 'M'}${(24 + Math.cos(a) * r).toFixed(2)} ${(25 + Math.sin(a) * r).toFixed(2)}`; }).join('') + 'Z', '#cf9440', 0.95)}
    ${wash(circ(24, 25, 14), '#e2b46a', 0.9, false)}${wash(circ(24, 25, 10.4), '#d9a04a', 0.85, false)}
    ${ink(circ(24, 25, 14) + circ(24, 25, 10.4), 0.6, '#8a5a1c', 0.8)}
    ${ink([...Array(12).keys()].map(k => { const a = k * Math.PI / 6; return `M${(24 + Math.cos(a) * 10.8).toFixed(1)} ${(25 + Math.sin(a) * 10.8).toFixed(1)}q${(Math.cos(a + 1.2) * 1.6).toFixed(1)} ${(Math.sin(a + 1.2) * 1.6).toFixed(1)} ${(Math.cos(a) * 3).toFixed(1)} ${(Math.sin(a) * 3).toFixed(1)}`; }).join(''), 0.6, '#8a5a1c', 0.8)}
    ${hanzi('月', 24, 30.2, 12, '#7a4e14')}
    ${ink([...Array(24).keys()].map(k => { const a = k * Math.PI / 12, r = k % 2 ? 17 : 18.4; return `${k ? 'L' : 'M'}${(24 + Math.cos(a) * r).toFixed(2)} ${(25 + Math.sin(a) * r).toFixed(2)}`; }).join('') + 'Z', 0.8, '#7a4e14')}
    <ellipse cx="15.6" cy="16.4" rx="4.6" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-40 15.6 16.4)"/>`,
  nouilles: `${ink('M28 14l14-12M31 15l14-11', 1.2, BROWN)}${wash(ell(24, 42, 15, 2.6), OCHRE2, 0.8)}${wash('M5 22h38c0 10-8 18-19 18S5 32 5 22z', PAPER, 1)}
    ${wash('M7 26c3 8 9 12 17 12', INDIGO2, 0.4, false)}${ink('M5 22c0 10 8 18 19 18s19-8 19-18', 0.9)}${ink('M10 30q7-3 14 0t14 0', 0.7, INDIGO, 0.8)}
    ${wash(ell(24, 22, 19, 4), '#e8c37a', 0.9, false)}${ink('M10 21q4 3 8 0t8 0t8 0t6 0M12 23q4 2 8 0t8 0t8 0', 0.6, '#b8892e')}
    ${wash(circ(17, 20.6, 2.4), JADE2, 0.9, false)}${wash(ell(30, 20.4, 3, 1.6), '#f0a08c', 0.9, false)}`,
  baguettes: `${ink('M8 42L38 6', 1.8, BROWN)}${ink('M13 44L43 10', 1.8, BROWN)}${ink('M30 15.6l5-6M35 19.6l5-6', 2, VERM)}${wash(ell(18, 41, 10, 2.4), INDIGO2, 0.5, false)}`,
  bubbletea: `${ink('M27 2l-3 13', 1.6, VERM)}${wash('M13 14h22l-3 30H16z', '#e6c48e', 0.88)}${wash('M13 14h22l-.8 6H13.8z', '#f3e6d0', 0.9, false)}
    ${[[18, 38], [22, 40], [26, 38.6], [30, 40], [20, 35], [28, 35.4], [24, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${INK}" opacity=".85"/>`).join('')}
    ${ink('M13 14h22l-3 30H16z', 0.7)}${wash('M11.6 12h24.8v3H11.6z', '#c4a678', 0.8)}`,
  peche: `${wash('M24 14c-9-2-17 4-17 14s7 16 17 16s17-6 17-16s-8-16-17-14z', '#f3a98f', 0.88)}${wash('M24 14c4 6 4 20 0 30c-6-2-12-8-12-16', '#f8c9a8', 0.6, false)}
    ${wash('M30 22c4 4 6 10 4 16', PINK, 0.5, false)}${ink('M24 14c2 8 2 20 0 30', 0.5, '#c46a5a', 0.6)}${ink('M24 14c0-4 1-7 3-10', 1.2, BROWN)}
    ${wash('M26 9c6-5 12-4 15-1c-5 3-10 3-15 1z', JADE, 0.85)}${ink('M26 9q7-1 14-1', 0.5, LEAF)}`,
  bol: `${wash(ell(24, 41, 15, 2.6), OCHRE2, 0.8)}${wash('M5 20h38c0 11-8 19-19 19S5 31 5 20z', PAPER, 1)}${ink('M5 20c0 11 8 19 19 19s19-8 19-19', 0.9)}
    ${ink('M8 26q8 4 16 0t16 0', 0.8, INDIGO, 0.85)}${ink('M12 32q6 3 12 0t12 0', 0.6, INDIGO, 0.7)}${wash('M6 20c3-7 10-10 18-10s15 3 18 10z', '#fbfaf6', 1)}
    ${[[14, 16], [19, 13], [25, 12], [31, 14], [35, 17], [22, 17], [28, 17]].map(([x, y]) => ink(`M${x} ${y}q1.2-.8 2 0`, 0.5, '#c8bfb2')).join('')}${ink(ell(24, 20, 19, 2.2), 0.5, '#b8a998')}`,
  panier: `${wash(circ(16, 18, 6), VERM2, 0.88)}${wash(circ(27, 15, 6.4), '#f3a98f', 0.88)}${wash(circ(35, 20, 5.4), OCHRE, 0.88)}${wash(ell(22, 12, 3, 1.4), JADE, 0.8, false)}
    ${wash('M5 22h38l-5 20H10z', '#c4955a', 0.9)}${[26, 31, 36].map(y => ink(`M${6 + (y - 22) / 4} ${y}h${36 - (y - 22) / 2}`, 0.6, '#7a5a34', 0.8)).join('')}
    ${[12, 18, 24, 30, 36].map(x => ink(`M${x} 22l${(24 - x) / 6} 20`, 0.5, '#7a5a34', 0.7)).join('')}${ink('M5 22h38l-5 20H10z', 0.8, '#5a3a24')}${ink('M12 22c0-12 24-12 24 0', 1.2, '#7a5a34')}`,
});

/* ---------- Nature ---------- */

const petals = (x, y, n, r, len, c, o = 0.85) => [...Array(n).keys()].map(k => { const a = k * 360 / n; return `<ellipse cx="${x}" cy="${y - r - len / 2}" rx="${len * 0.22}" ry="${len / 2}" fill="${c}" opacity="${o}" transform="rotate(${a} ${x} ${y})"/>`; }).join('');
Object.assign(ENCRE, {
  lotus: `${wash(ell(24, 40, 18, 4.4), JADE, 0.75)}${ink('M10 40q14 4 28 0', 0.5, LEAF, 0.6)}
    <g filter="url(#aq)">${[-50, -25, 25, 50].map(a => `<ellipse cx="24" cy="24" rx="4.6" ry="11" fill="${PINK2}" opacity=".9" transform="rotate(${a} 24 36)"/>`).join('')}<ellipse cx="24" cy="23" rx="5" ry="12" fill="${PINK}" opacity=".9"/></g>
    ${ink('M24 11c-3 5-3 18 0 24M24 11c3 5 3 18 0 24', 0.5, CRIMSON, 0.7)}${wash(ell(24, 35, 6, 2), OCHRE, 0.9, false)}`,
  pousse: `${wash(ell(24, 42, 12, 3), '#b8956a', 0.7)}${ink('M24 42V22', 1.6, LEAF)}
    ${wash('M24 26c-2-8-10-12-17-10c2 7 9 11 17 10z', JADE, 0.85)}${wash('M24 22c1-8 8-13 16-12c-1 8-8 12-16 12z', '#79a37c', 0.85)}${ink('M24 26c-5-3-10-6-15-9M24 22c5-3 10-7 14-10', 0.5, LEAF, 0.7)}`,
  saule: `${ink('M24 2c-4 6-4 12-2 18', 1.6, BROWN)}${ink('M23 6c-6 2-12 8-14 16M24 8c6 2 12 8 14 16', 1, BROWN)}
    ${[[10, 12], [14, 9], [18, 7], [27, 7], [31, 9], [36, 12], [22, 12], [26, 12]].map(([x, y], i) => ink(`M${x} ${y}c${i % 2 ? 2 : -2} 10 ${i % 2 ? -1 : 1} 20 ${i % 2 ? 1 : -1} ${28 + (i % 3) * 3}`, 0.8, '#5b8566', 0.85)).join('')}
    ${[[9, 28], [12, 34], [16, 38], [31, 36], [35, 32], [38, 26], [22, 40], [27, 42]].map(([x, y], i) => leaf(x, y, 80 + (i % 2) * 20, 4, '#79a37c')).join('')}`,
  chrysantheme: `${ink('M24 46V30', 1.2, LEAF)}${leaf(24, 40, 200, 8, '#4f7a58')}${leaf(24, 37, -30, 8, '#4f7a58')}
    <g filter="url(#aq)">${petals(24, 20, 16, 4, 10, OCHRE, 0.75)}${petals(24, 20, 12, 2, 7, '#e8b84a', 0.85)}</g>${wash(circ(24, 20, 3.4), '#c4842e', 0.95)}`,
  pluie: `${wash('M8 22c-4 0-6-3-6-6s3-6 7-6c1-4 5-7 10-7c4 0 7 2 9 5c1-1 3-1 4-1c5 0 9 4 9 8c3 0 5 3 5 5c0 3-2 5-5 5H9z', INDIGO2, 0.85)}${wash('M10 22h30c2-1 3-3 2-5', '#7d93ab', 0.5, false)}
    ${[[12, 28], [20, 30], [28, 28], [36, 30], [16, 38], [24, 40], [32, 38]].map(([x, y]) => ink(`M${x} ${y}l-2 5`, 1, INDIGO, 0.8)).join('')}`,
  flocon: `<g filter="url(#en)">${[0, 60, 120].map(a => `<path d="M24 4V44M24 10l-4-4M24 10l4-4M24 38l-4 4M24 38l4 4M24 16l-6-3M24 16l6-3M24 32l-6 3M24 32l6 3" stroke="${INDIGO}" stroke-width="1.5" stroke-linecap="round" fill="none" transform="rotate(${a} 24 24)" opacity=".9"/>`).join('')}</g>${wash(circ(24, 24, 3), INDIGO2, 0.8)}`,
  soleil: `${[...Array(12).keys()].map(k => { const a = k * 30 * Math.PI / 180; return ink(`M${(24 + Math.cos(a) * 15).toFixed(1)} ${(24 + Math.sin(a) * 15).toFixed(1)}L${(24 + Math.cos(a) * 20).toFixed(1)} ${(24 + Math.sin(a) * 20).toFixed(1)}`, 1.4, OCHRE, 0.85); }).join('')}${wash(circ(24, 24, 11.5), VERM, 0.82)}${wash(circ(21, 21, 5), '#f39a7f', 0.5, false)}`,
  lune: `${wash('M30 6c-11 1-19 9-19 19s8 18 19 19c-6-4-10-11-10-19s4-15 10-19z', OCHRE, 0.88)}${wash('M24 10c-6 4-8 10-8 16', '#f6dfa8', 0.6, false)}
    ${[[36, 14], [40, 26], [34, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="${OCHRE}"/>`).join('')}`,
  etoile: `${wash('M24 4l5.6 13l14 1.2l-10.6 9.2l3.2 13.6L24 33.6l-12.2 7.4L15 27.4L4.4 18.2l14-1.2z', OCHRE, 0.88)}${wash('M24 10l3 9l-6 0z', '#f6dfa8', 0.6, false)}${ink('M24 4l5.6 13l14 1.2l-10.6 9.2l3.2 13.6L24 33.6l-12.2 7.4L15 27.4L4.4 18.2l14-1.2z', 0.6, '#8a5a1c', 0.6)}`,
  etincelles: `${[[18, 22, 10], [34, 12, 6], [36, 34, 5]].map(([x, y, r]) => wash(`M${x} ${y - r}q${r * 0.2} ${r * 0.8} ${r} ${r}q${-r * 0.8} ${r * 0.2} ${-r} ${r}q${-r * 0.2} ${-r * 0.8} ${-r} ${-r}q${r * 0.8} ${-r * 0.2} ${r} ${-r}z`, OCHRE, 0.88)).join('')}${[[10, 38], [42, 22], [26, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="${PINK}"/>`).join('')}`,
  jardin: `${wash('M4 44h40v-3H4z', '#b8a998', 0.8)}${wash(circ(24, 27, 13), '#f3e6d0', 0.95)}${wash('M13 32c4-4 8-5 11-3s8 1 11-2v8H13z', JADE2, 0.8, false)}
    ${ink(circ(24, 27, 13), 2.6, '#7a2016')}${wash('M2 16c8-1 36-1 44 0l-3-5c-10 1-28 1-38 0z', '#2f4a52', 0.88)}${wash('M6 16h4v28H6zM38 16h4v28h-4z', VERM, 0.85)}
    ${ink('M24 40c0-6 1-10 4-14', 1, BROWN)}${blossom(28, 24, 3)}${blossom(23, 30, 2.4, PINK2)}`,
});
/* ---------- Objets, études, icônes ---------- */

const SKIN = '#f2d3b8', SKIN2 = '#d9a98a';
const book = (x, y, w, h, c) => `${wash(`M${x} ${y}h${w}v${h}h${-w}z`, c, 0.85)}${ink(`M${x} ${y}h${w}v${h}h${-w}z`, 0.6)}`;
const bubble = (d, c = PAPER) => `${wash(d, c, 0.95)}${ink(d, 0.9)}`;
const medal = (n, c1, c2) => `${wash('M15 2h7l3 10h-7zM33 2h-7l-3 10h7z', VERM, 0.88, false)}${ink('M15 2l3 10M33 2l-3 10', 0.5, '#7a2016', 0.6)}
  ${wash(circ(24, 30, 13), c1, 0.9)}${wash(circ(24, 30, 9.6), c2, 0.75, false)}${ink(circ(24, 30, 13), 0.7, '#6b5a3a')}${hanzi(n, 24, 35.4, 14, '#5a4022')}`;
Object.assign(ENCRE, {
  tortue: `${wash('M10 30c0-9 6-15 14-15s14 6 14 15z', JADE, 0.85)}${ink('M10 30c0-9 6-15 14-15s14 6 14 15z', 0.8)}${ink('M18 17l3 6h6l3-6M21 23l-4 7M27 23l4 7M15 22h5M28 22h5', 0.6, LEAF)}
    ${wash('M38 26c3-2 6-2 8 0c0 3-3 4-6 4z', '#a9c4a4', 0.9)}<circle cx="43" cy="26.4" r=".7" fill="${INK}"/>${wash('M8 30h32c0 2-2 3-4 3H12c-2 0-4-1-4-3z', OCHRE2, 0.9)}
    ${wash(ell(14, 34, 3, 2), '#a9c4a4', 0.9)}${wash(ell(34, 34, 3, 2), '#a9c4a4', 0.9)}${ink('M4 30q3 1 5-1', 0.8, LEAF)}`,
  paon: `<g filter="url(#aq)">${[-60, -40, -20, 0, 20, 40, 60].map(a => `<ellipse cx="24" cy="12" rx="4" ry="11" fill="${JADE}" opacity=".55" transform="rotate(${a} 24 30)"/><circle cx="24" cy="5" r="2.4" fill="${INDIGO}" opacity=".85" transform="rotate(${a} 24 30)"/><circle cx="24" cy="5" r="1.1" fill="${OCHRE}" transform="rotate(${a} 24 30)"/>`).join('')}</g>
    ${wash('M24 18c-4 0-5 4-4 8c-3 4-3 10 1 14h6c4-4 4-10 1-14c1-4 0-8-4-8z', INDIGO, 0.9)}${ink('M24 18c-4 0-5 4-4 8c-3 4-3 10 1 14h6c4-4 4-10 1-14c1-4 0-8-4-8z', 0.6)}
    <circle cx="23" cy="21" r=".7" fill="${PAPER}"/>${ink('M24 18l-1-4M24 18l1-4M24 18v-4.6', 0.5)}${ink('M20 20l-3-.6', 0.8, OCHRE)}`,
  mahjong: `${wash('M12 5h24c1.6 0 3 1.4 3 3v32c0 1.6-1.4 3-3 3H12c-1.6 0-3-1.4-3-3V8c0-1.6 1.4-3 3-3z', '#f6efe0', 1)}${wash('M9 36h30v4c0 1.6-1.4 3-3 3H12c-1.6 0-3-1.4-3-3z', JADE, 0.8)}
    ${ink('M12 5h24c1.6 0 3 1.4 3 3v32c0 1.6-1.4 3-3 3H12c-1.6 0-3-1.4-3-3V8c0-1.6 1.4-3 3-3z', 0.8)}${hanzi('中', 24, 29, 20, VERM)}`,
  pinceau: `${ink('M38 4L18 30', 3.2, '#b98a45')}${ink('M38 4L18 30', 0.6, BROWN, 0.6)}${wash('M18 28l-3 4l-6 10c3-1 7-4 10-7l2-4z', INK, 0.92)}${ink('M35 8l-2.4 3', 3.4, VERM)}
    ${ink('M4 44c6-3 12-3 18-1', 1.6, INK, 0.7)}`,
  boussole: `${wash(circ(24, 24, 18), OCHRE, 0.88)}${wash(circ(24, 24, 13), '#f6e7c8', 0.95)}${ink(circ(24, 24, 18) + circ(24, 24, 13), 0.7, '#8a5a1c')}
    ${wash('M24 12l3 12h-6z', VERM, 0.92)}${wash('M24 36l3-12h-6z', INK, 0.85)}${hanzi('北', 24, 10.4, 5, '#7a4e14')}${hanzi('南', 24, 41.6, 5, '#7a4e14')}<circle cx="24" cy="24" r="1.2" fill="${OCHRE}"/>`,
  cadran: `${wash(circ(24, 24, 18), OCHRE, 0.88)}${wash(circ(24, 24, 13), '#f6e7c8', 0.95)}${ink(circ(24, 24, 18) + circ(24, 24, 13), 0.7, '#8a5a1c')}
    ${hanzi('北', 24, 10.4, 5, '#7a4e14')}${hanzi('南', 24, 41.6, 5, '#7a4e14')}`,
  aiguille: `${wash('M24 12l3 12h-6z', VERM, 0.92)}${wash('M24 36l3-12h-6z', INK, 0.85)}<circle cx="24" cy="24" r="1.2" fill="${OCHRE}"/>`,
  salut: `${wash('M14 26c-2-5-1-10 2-11c2-.5 3 1 4 4l1-12c0-2 4-2 4 0v10l1-12c0-2 4-2 4 0v12l1-9c0-2 4-2 4 0v14c0 8-4 14-11 14c-5 0-8-4-10-10z', SKIN, 0.95)}
    ${ink('M14 26c-2-5-1-10 2-11c2-.5 3 1 4 4l1-12c0-2 4-2 4 0v10l1-12c0-2 4-2 4 0v12l1-9c0-2 4-2 4 0v14c0 8-4 14-11 14c-5 0-8-4-10-10z', 0.8, '#8a5a3a')}${ink('M38 8q4 3 4 8M41 5q5 4 5 11', 0.9, OCHRE, 0.8)}`,
  doigt: `${wash('M18 44c-4-4-5-10-4-16c1-3 4-3 5-1V8c0-3 5-3 5 0v14c0-2 4-2 4 0v2c0-2 4-2 4 0v2c0-2 4-2 4 0v8c0 6-3 10-6 10z', SKIN, 0.95)}
    ${ink('M18 44c-4-4-5-10-4-16c1-3 4-3 5-1V8c0-3 5-3 5 0v14c0-2 4-2 4 0v2c0-2 4-2 4 0v2c0-2 4-2 4 0v8c0 6-3 10-6 10z', 0.8, '#8a5a3a')}${ink('M21 4l-3-3M25 4l3-3', 0.8, OCHRE)}`,
  boulier: `${wash('M4 6h40v36H4z', '#f3e6d0', 0.7, false)}${ink('M4 6h40v36H4zM4 16h40', 1.6, BROWN)}${[10, 17, 24, 31, 38].map(x => ink(`M${x} 6v36`, 0.5, BROWN, 0.7)).join('')}
    ${[[10, 11], [17, 13], [24, 11], [31, 13], [38, 11], [10, 22], [10, 26], [17, 22], [24, 30], [24, 34], [31, 22], [31, 26], [31, 30], [38, 34]].map(([x, y], i) => wash(ell(x, y, 3, 1.8), i % 3 ? VERM : '#a8301c', 0.9)).join('')}`,
  tringles: `${wash('M4 6h40v36H4z', '#f3e6d0', 0.7, false)}${ink('M4 6h40v36H4zM4 16h40', 1.6, BROWN)}${[10, 17, 24, 31, 38].map(x => ink(`M${x} 6v36`, 0.5, BROWN, 0.7)).join('')}`,
  boules1: `${[[10, 11], [24, 11], [38, 11], [17, 22], [31, 22], [31, 26], [31, 30]].map(([x, y], i) => wash(ell(x, y, 3, 1.8), i % 3 ? VERM : '#a8301c', 0.9)).join('')}`,
  boules2: `${[[17, 13], [31, 13], [10, 22], [10, 26], [24, 30], [24, 34], [38, 34]].map(([x, y], i) => wash(ell(x, y, 3, 1.8), i % 3 ? VERM : '#a8301c', 0.9)).join('')}`,
  calendrier: `${wash('M8 10h32v32H8z', '#fbf6ec', 1)}${wash('M8 10h32v9H8z', VERM, 0.88)}${ink('M8 10h32v32H8z', 0.8)}${ink('M16 6v7M32 6v7', 1.6, INK)}
    ${hanzi('日', 24, 37, 15, INK)}${ink('M12 22h4M18 22h4', 0.5, '#b8a998')}`,
  epingle: `${wash(ell(24, 42, 8, 2.2), INK, 0.25, false)}${wash('M24 42c-7-9-12-15-12-22a12 12 0 0 1 24 0c0 7-5 13-12 22z', VERM, 0.88)}${ink('M24 42c-7-9-12-15-12-22a12 12 0 0 1 24 0c0 7-5 13-12 22z', 0.8)}${wash(circ(24, 20, 4.4), PAPER, 1)}`,
  course: `${wash(circ(30, 8, 4), SKIN, 0.95)}${ink(circ(30, 8, 4), 0.6, '#8a5a3a')}${wash('M27 13c-3 3-5 8-4 13l6 2l3-12z', VERM, 0.88)}
    ${ink('M24 26l-6 8l-7 2M27 28l4 8l-2 8M28 15l7 5l5-2M26 15l-7 2l-4 5', 2, INK, 0.9)}${ink('M2 18h8M4 24h7M2 30h6', 0.8, '#9b928a', 0.7)}`,
  question: `${bubble('M8 8h32c2 0 4 2 4 4v18c0 2-2 4-4 4H20l-9 8v-8H8c-2 0-4-2-4-4V12c0-2 2-4 4-4z')}${hanzi('？', 24, 28, 18, VERM, 700)}`,
  reflexion: `${bubble('M24 6c10 0 18 6 18 13s-8 13-18 13c-2 0-4 0-6-1l-8 5l2-7c-4-3-6-6-6-10c0-7 8-13 18-13z', '#fbf1e0')}${hanzi('思', 24, 25, 13, INDIGO)}${wash(circ(8, 40, 2), INK, 0.4, false)}${wash(circ(4, 45, 1.2), INK, 0.3, false)}`,
  ombrelle: `${wash('M4 22C6 12 14 6 24 6s18 6 20 16c-3-2-6-2-8 0c-3-2-6-2-8 0c-3-2-6-2-8 0c-3-2-6-2-8 0c-2-2-5-2-8 0z', VERM, 0.88)}
    ${[10, 17, 24, 31, 38].map(x => ink(`M24 6L${x} 22`, 0.5, '#7a2016', 0.6)).join('')}${ink('M24 6v34c0 3 4 3 4 0', 1.2, BROWN)}${blossom(16, 14, 2.6, PINK2)}${blossom(31, 12, 2.2, PINK2)}`,
  coeur: `${wash('M24 42C10 32 4 24 4 16c0-6 4-10 10-10c4 0 8 2 10 6c2-4 6-6 10-6c6 0 10 4 10 10c0 8-6 16-20 26z', VERM, 0.88)}${wash('M10 14c0-3 2-5 5-5', '#f39a7f', 0.6, false)}`,
  palette: `${wash('M24 6C12 6 4 14 4 24s8 18 18 18c3 0 4-2 3-4s0-5 3-5h6c5 0 10-4 10-10C44 13 35 6 24 6z', '#f3e6d0', 0.95)}${ink('M24 6C12 6 4 14 4 24s8 18 18 18c3 0 4-2 3-4s0-5 3-5h6c5 0 10-4 10-10C44 13 35 6 24 6z', 0.8)}
    ${[[14, 16, VERM], [24, 12, OCHRE], [34, 16, JADE], [36, 25, INDIGO], [12, 27, PINK]].map(([x, y, c]) => wash(circ(x, y, 3.4), c, 0.9)).join('')}`,
  train: `${wash('M10 8h28c3 0 5 2 5 5v20c0 3-2 5-5 5H10c-3 0-5-2-5-5V13c0-3 2-5 5-5z', INDIGO2, 0.88)}${wash('M5 26h38v7c0 3-2 5-5 5H10c-3 0-5-2-5-5z', '#f3e6d0', 0.9)}
    ${wash('M9 12h30v11H9z', '#eef3f6', 0.95)}${ink('M10 8h28c3 0 5 2 5 5v20c0 3-2 5-5 5H10c-3 0-5-2-5-5V13c0-3 2-5 5-5zM24 12v11M9 12h30v11H9z', 0.7)}${ink('M5 26h38', 1.4, VERM)}
    <circle cx="13" cy="31" r="1.6" fill="${OCHRE}"/><circle cx="35" cy="31" r="1.6" fill="${OCHRE}"/>${ink('M12 38l-4 6M36 38l4 6M6 44h36', 0.9)}`,
  musique: `${ink('M18 34V10l20-5v24', 1.6)}${ink('M18 14l20-5', 2.6)}${wash(ell(14, 35, 5, 3.6), VERM, 0.9)}${wash(ell(34, 30, 5, 3.6), VERM, 0.9)}${ink('M4 44q4-2 8 0t8 0', 0.7, PINK, 0.8)}`,
  livres: `${book(6, 30, 34, 8, VERM)}${book(9, 22, 30, 8, INDIGO)}${book(7, 14, 32, 8, JADE)}${ink('M10 34h26M13 26h22M11 18h24', 0.4, PAPER, 0.8)}${wash('M30 6l6 2l-2 6l-6-2z', OCHRE, 0.85)}`,
  livre: `${wash('M24 12c-6-3-12-3-19-1v28c7-2 13-2 19 1z', '#fbf6ec', 1)}${wash('M24 12c6-3 12-3 19-1v28c-7-2-13-2-19 1z', '#f6eedd', 1)}
    ${ink('M24 12c-6-3-12-3-19-1v28c7-2 13-2 19 1c6-3 12-3 19-1V11c-7-2-13-2-19 1zM24 12v28', 0.8)}${ink('M9 17h11M9 21h11M9 25h9M28 17h11M28 21h11M28 25h8', 0.6, '#9b928a')}${hanzi('文', 33, 35, 7, VERM)}`,
  caractere: `${wash('M7 6h34v36H7z', '#fbf6ec', 1)}${ink('M7 6h34v36H7zM24 6v36M7 24h34', 0.4, VERM, 0.5)}${ink('M7 6h34v36H7z', 0.8)}${hanzi('字', 24, 35, 26, INK)}`,
  histoires: `${wash('M10 8h24c2 0 4 2 4 4v26H14c-2 0-4-2-4-4z', '#fbf6ec', 1)}${ink('M10 8h24c2 0 4 2 4 4v26H14c-2 0-4-2-4-4z', 0.8)}${ink('M15 15h17M15 20h17M15 25h12', 0.6, '#9b928a')}
    ${ink('M38 14l-14 20', 2.4, '#b98a45')}${wash('M24 33l-2 3l-1 4l3-2l2-3z', INK, 0.9)}${wash(circ(13, 36, 3), VERM, 0.85)}`,
  fiches: `${wash('M14 10h24v30H14z', INDIGO2, 0.7)}${wash('M10 6h24v30H10z', '#fbf6ec', 1)}${ink('M10 6h24v30H10z', 0.8)}${ink('M14 13h16M14 18h16M14 23h12', 0.6, '#9b928a')}${ink('M14 29l3 3l6-6', 1.2, JADE)}`,
  diplome: `${wash('M6 12h36v20H6z', '#f4e7cc', 0.95)}${ink('M6 12h36v20H6z', 0.7)}${blot('M4 10h40v4H4zM4 30h40v4H4z', BROWN)}${ink('M12 18h24M12 22h18', 0.7, '#9b928a')}
    ${wash(circ(33, 32, 5), VERM, 0.9)}${wash('M30 36l-2 8l4-2l2 2l1-8zM36 36l2 8l-4-2', VERM, 0.85, false)}`,
  carte: `${wash('M4 10l12-4l16 4l12-4v32l-12 4l-16-4l-12 4z', '#f4e7cc', 0.95)}${ink('M4 10l12-4l16 4l12-4v32l-12 4l-16-4l-12 4zM16 6v32M32 10v32', 0.7)}
    ${ink('M9 32c4-4 8-2 11-6s6-8 11-8', 1, VERM, 0.8)}<path d="M9 32" stroke="${VERM}"/>${wash('M36 22c-3-4-5-6-5-9a5 5 0 0 1 10 0c0 3-2 5-5 9z', VERM, 0.9)}${wash(circ(10, 32, 1.8), INDIGO, 0.85)}`,
  tons: `${ink('M6 12h36', 2.2, '#d13b2f')}${ink('M6 26l14-8', 2.2, '#d98213')}${ink('M24 22q5 10 9 4t9-6', 2.2, '#2a9256')}${ink('M6 32l14 10', 2.2, '#2d64c8')}`,
  revision: `${ink('M38 20A15 15 0 0 0 11 15', 2.4, VERM)}${wash('M8 9l1 10l9-3z', VERM, 0.9, false)}${ink('M10 28a15 15 0 0 0 27 5', 2.4, JADE)}${wash('M40 39l-1-10l-9 3z', JADE, 0.9, false)}`,
  amis: `${wash(circ(16, 14, 6), SKIN, 0.95)}${wash(circ(32, 14, 6), SKIN, 0.95)}${blot('M10 13c0-6 12-8 12 0c-3-2-8-2-12 0zM26 12c1-6 12-6 12 2c-4-3-8-4-12-2z', INK, 0.88)}
    ${wash('M4 42c0-10 5-17 12-17s10 4 11 8c1-4 5-8 10-8c6 0 9 7 9 17z', VERM, 0.85)}${wash('M24 42c0-8 4-17 10-17c6 0 10 7 10 17z', INDIGO, 0.85)}
    ${ink(circ(16, 14, 6) + circ(32, 14, 6), 0.6, '#8a5a3a')}<circle cx="14" cy="15" r=".6" fill="${INK}"/><circle cx="18" cy="15" r=".6" fill="${INK}"/><circle cx="30" cy="15" r=".6" fill="${INK}"/><circle cx="34" cy="15" r=".6" fill="${INK}"/>`,
  gens: `${wash('M8 46c0-11 7-17 16-17s16 6 16 17z', INDIGO, 0.88)}${wash('M20 29l4 6l4-6z', PAPER, 1)}${wash(ell(24, 17, 9, 10), SKIN, 0.95)}
    ${blot('M15 16c0-9 18-10 18 0c-3-3-7-4-9-2c-3-2-7-1-9 2z', INK, 0.9)}${ink(ell(24, 17, 9, 10), 0.6, '#8a5a3a')}<circle cx="20.6" cy="18" r=".8" fill="${INK}"/><circle cx="27.4" cy="18" r=".8" fill="${INK}"/>${ink('M22.6 22.4q1.4.8 2.8 0', 0.6, '#8a3a2a')}`,
  cadeau: `${wash('M8 20h32v22H8z', VERM, 0.88)}${wash('M6 14h36v7H6z', '#a8301c', 0.88)}${wash('M21 14h6v28h-6z', OCHRE, 0.9, false)}${ink('M8 20h32v22H8zM6 14h36v7H6z', 0.7)}
    ${wash('M24 14c-6-1-10-4-8-7c2-3 6 0 8 7zM24 14c6-1 10-4 8-7c-2-3-6 0-8 7z', OCHRE, 0.9)}`,
  piece: `${coin(24, 24, 18)}${hanzi('通', 24, 15, 7, '#7a4e14')}${hanzi('寶', 24, 40, 7, '#7a4e14')}`,
  envoyer: `${wash('M4 22L44 6L32 42L22 28z', '#eef3f6', 1)}${wash('M44 6L22 28l-2 12l6-8', INDIGO2, 0.85)}${ink('M4 22L44 6L32 42L22 28zM44 6L22 28', 0.8, INDIGO)}${ink('M4 34q6-2 10 0', 0.7, '#9b928a', 0.6)}`,
  coller: `${wash('M10 8h28v36H10z', '#c4955a', 0.88)}${wash('M14 12h20v28H14z', '#fbf6ec', 1)}${blot('M18 4h12v8H18z', '#5a5048')}${ink('M10 8h28v36H10z', 0.7)}${ink('M17 19h14M17 24h14M17 29h10', 0.6, '#9b928a')}`,
  force: `${flame(22, 44, 1.3)}${ink('M36 10l3-4M40 16l4-2M8 12l-3-4', 1, OCHRE, 0.8)}`,
  flamme: `${flame(21, 44, 1.25, VERM2, '#f6d17a')}`,
  medaille1: medal('一', OCHRE, '#f6dfa8'),
  medaille2: medal('二', '#a9b2ba', '#e4e8ec'),
  medaille3: medal('三', '#c48a5a', '#ecc9a8'),
  lettre: `${wash('M5 12h38v26H5z', '#fbf6ec', 1)}${wash('M5 12l19 14l19-14z', '#efe3cc', 0.95)}${ink('M5 12h38v26H5zM5 12l19 14l19-14', 0.8)}${wash(circ(24, 25, 4.4), VERM, 0.92)}${hanzi('福', 24, 27.4, 5.4, '#fbe9e2')}`,
  photo: `${wash('M6 14h36v26H6z', '#5a5048', 0.88)}${wash('M16 10h10l2 4H14z', '#5a5048', 0.88)}${wash(circ(24, 27, 8.4), INDIGO, 0.9)}${wash(circ(24, 27, 5), INDIGO2, 0.85)}
    ${wash(circ(22, 25, 1.6), PAPER, 0.9, false)}${ink('M6 14h36v26H6z', 0.7)}${wash('M34 17h5v3h-5z', VERM, 0.9, false)}`,
  epees: `${ink('M8 40L36 8M40 40L12 8', 1.8, '#8a96a3')}${ink('M8 40L36 8M40 40L12 8', 0.5, '#5a6470')}${ink('M10 34l6 6M38 34l-6 6', 2.6, BROWN)}${ink('M6 42l4-4M42 42l-4-4', 2.4, BROWN)}
    ${wash(circ(5, 44, 1.8), VERM, 0.9, false)}${wash(circ(43, 44, 1.8), VERM, 0.9, false)}`,
  trophee: `${wash('M14 6h20v12c0 6-4 10-10 10s-10-4-10-10z', OCHRE, 0.9)}${ink('M14 10c-6 0-8 2-8 5s3 6 8 6M34 10c6 0 8 2 8 5s-3 6-8 6', 1.4, OCHRE)}
    ${wash('M21 28h6v6h-6zM14 34h20v8H14z', '#a8701c', 0.88)}${ink('M14 6h20v12c0 6-4 10-10 10s-10-4-10-10z', 0.7, '#7a4e14')}${hanzi('冠', 24, 19, 8, '#7a4e14')}${wash('M16 36h16v3H16z', VERM, 0.85, false)}`,
  casque: `${ink('M8 28c0-14 6-21 16-21s16 7 16 21', 2.6)}${wash('M4 26h9v14H8c-2 0-4-2-4-4z', VERM, 0.9)}${wash('M44 26h-9v14h5c2 0 4-2 4-4z', VERM, 0.9)}${ink('M4 26h9v14H8c-2 0-4-2-4-4zM44 26h-9v14h5c2 0 4-2 4-4z', 0.7)}`,
  ecrire: `${ink('M40 4L20 28', 3, '#b98a45')}${wash('M20 26l-4 4l-4 8c3-1 6-3 8-6l2-3z', INK, 0.92)}${ink('M4 42c4-4 8-4 12-2s8 2 12-2', 1.8, INK, 0.85)}`,
  cible: `${wash(circ(24, 24, 18), PAPER, 1)}${wash(circ(24, 24, 18), VERM, 0.3, false)}${ink(circ(24, 24, 18) + circ(24, 24, 12), 2.2, VERM)}${wash(circ(24, 24, 6), VERM, 0.9)}
    ${ink('M24 24L42 6', 1.4, BROWN)}${wash('M40 4l6 0l-2 2l2 2h-6z', OCHRE, 0.9, false)}`,
  son: `${wash('M6 18h8l12-10v32L14 30H6z', VERM, 0.88)}${ink('M6 18h8l12-10v32L14 30H6z', 0.7)}${ink('M32 17q4 7 0 14M37 12q7 12 0 24', 1.6, INK, 0.8)}`,
  ampoule: `${wash('M24 4c-8 0-14 6-14 13c0 5 3 8 5 11c1 2 2 4 2 6h14c0-2 1-4 2-6c2-3 5-6 5-11c0-7-6-13-14-13z', '#f6d17a', 0.9)}${wash(circ(19, 14, 4), '#fff6dc', 0.7, false)}
    ${ink('M24 4c-8 0-14 6-14 13c0 5 3 8 5 11c1 2 2 4 2 6h14c0-2 1-4 2-6c2-3 5-6 5-11c0-7-6-13-14-13z', 0.7, '#8a5a1c')}${wash('M17 34h14v6c0 2-2 4-4 4h-6c-2 0-4-2-4-4z', '#9b928a', 0.88)}${ink('M17 37h14M17 40h14', 0.6, '#5a5048')}`,
  puzzle: `${wash('M8 14h10c-1-3 0-6 4-6s5 3 4 6h10v10c3-1 6 0 6 4s-3 5-6 4v10H26c1-3 0-5-3-5s-4 2-3 5H8V32c3 1 5 0 5-3s-2-4-5-3z', JADE, 0.85)}${ink('M8 14h10c-1-3 0-6 4-6s5 3 4 6h10v10c3-1 6 0 6 4s-3 5-6 4v10H26c1-3 0-5-3-5s-4 2-3 5H8V32c3 1 5 0 5-3s-2-4-5-3z', 0.7, LEAF)}`,
  avion: `${wash('M4 26l16-3l14-15c2-2 6-2 6 1L28 25l14 8l-2 3l-16-4l-8 7l2 6l-3 1l-5-8l-8-4z', INDIGO2, 0.88)}${ink('M4 26l16-3l14-15c2-2 6-2 6 1L28 25l14 8l-2 3l-16-4l-8 7l2 6l-3 1l-5-8l-8-4z', 0.7, INDIGO)}${ink('M2 40q8-2 14 0', 0.7, '#9b928a', 0.6)}`,
  valise: `${wash('M6 14h36v28H6z', OCHRE, 0.88)}${ink('M18 14V8h12v6', 1.6, BROWN)}${wash('M6 24h36v3H6z', '#8a5a1c', 0.85, false)}${ink('M6 14h36v28H6zM14 14v28M34 14v28', 0.7, BROWN)}
    ${wash(circ(37, 34, 3.4), VERM, 0.9)}${hanzi('中', 37, 35.6, 4.4, PAPER)}${ink('M10 44v2M38 44v2', 1.4)}`,
  chrono: `${wash(circ(24, 27, 17), PAPER, 1)}${ink(circ(24, 27, 17), 2.4, VERM)}${blot('M20 4h8v5h-8z', VERM)}${ink('M24 27V16M24 27l7 5', 1.6)}${ink('M37 13l3-3', 1.6, VERM)}<circle cx="24" cy="27" r="1.4" fill="${INK}"/>`,
  sourire: `${blossom(24, 24, 18, PINK)}${blossom(10, 9, 4, PINK2)}${blossom(39, 40, 4, PINK2)}`,
  hotel: `${wash('M8 10h32v34H8z', '#f3e6d0', 0.95)}${wash('M4 8h40v4H4z', '#2f4a52', 0.88)}${[[12, 16], [21, 16], [30, 16], [12, 24], [21, 24], [30, 24], [12, 32], [30, 32]].map(([x, y]) => wash(`M${x} ${y}h6v5h-6z`, INDIGO2, 0.85)).join('')}
    ${wash('M20 34h8v10h-8z', VERM, 0.88)}${ink('M8 10h32v34H8z', 0.8)}${wash('M16 2h16v6H16z', VERM, 0.9)}${hanzi('店', 24, 7, 5, PAPER)}`,
  taxi: `${wash('M6 26l4-9c1-2 3-3 5-3h18c2 0 4 1 5 3l4 9v10H6z', '#e9b84a', 0.9)}${wash('M13 16h22l3 9H10z', '#eef3f6', 0.95)}${ink('M24 16v9', 0.7)}${wash('M19 9h10v5H19z', VERM, 0.9)}
    ${ink('M6 26l4-9c1-2 3-3 5-3h18c2 0 4 1 5 3l4 9v10H6z', 0.7)}${wash(circ(14, 37, 4), INK, 0.9)}${wash(circ(34, 37, 4), INK, 0.9)}${wash(circ(14, 37, 1.6), '#b8b0a6', 0.9, false)}${wash(circ(34, 37, 1.6), '#b8b0a6', 0.9, false)}
    ${wash('M7 29h4v3H7zM37 29h4v3h-4z', '#fff3c4', 0.9, false)}`,
});

/* ---------- Personnages du jeu de rôle (portraits à l'encre) ---------- */

function personInk({ hair = INK, style = 'short', outfit = INDIGO, collar = PAPER, extra = '', skin = SKIN }) {
  const back = { bun: blot(circ(24, 7.4, 4.6), hair), long: blot('M13 20c0-12 22-12 22 0v15H13z', hair) }[style] || '';
  const top = {
    short: 'M14.6 19c0-10 18.8-10 18.8 0c-3-3-7-4-9.4-2c-2.6-2-6.6-1-9.4 2z',
    bun: 'M15 19c0-10 18-10 18 0c-5-4-13-4-18 0z', long: 'M14.6 20c0-10 18.8-10 18.8 0c-5-5-13.8-5-18.8 0z',
    grey: 'M15 19c0-10 18-10 18 0c-5-4-13-4-18 0z', cap: 'M14 17c0-8 20-8 20 0zM12.6 15.6h22.8v2.6H12.6z',
    straw: 'M4 19L24 6l20 13z', chef: 'M16 14c-4 0-4-7 1-7c1-4 7-4 8-1c2-3 8-2 8 2c5 0 5 6 1 6zM16 12.4h16v5H16z',
  }[style] || '';
  const topColor = { straw: '#d9b56a', chef: PAPER, grey: '#cfc8be' }[style] || hair;
  return `${back}${wash('M7 48c0-10 7-15 17-15s17 5 17 15z', outfit, 0.88)}${wash('M19.4 33l4.6 6l4.6-6z', collar, 0.95)}
    ${wash('M21 26h6v8h-6z', SKIN2, 0.9)}${wash(ell(24, 21, 9.4, 10.6), skin, 0.95)}${ink(ell(24, 21, 9.4, 10.6), 0.55, '#8a5a3a', 0.8)}
    ${style === 'straw' || style === 'chef' ? wash(top, topColor, 0.92) : blot(top, topColor, 0.9)}
    <ellipse cx="20.4" cy="22" rx=".8" ry=".6" fill="${INK}"/><ellipse cx="27.6" cy="22" rx=".8" ry=".6" fill="${INK}"/>${ink('M19 19.8q1.4-.8 2.8 0M26.2 19.8q1.4-.8 2.8 0', 0.5, '#5a4030', 0.8)}
    ${ink('M22.6 26.4q1.4.9 2.8 0', 0.6, '#9a3a2a')}${wash(circ(18.4, 24.6, 1.6), PINK, 0.25, false)}${wash(circ(29.6, 24.6, 1.6), PINK, 0.25, false)}${extra}`;
}
Object.assign(ENCRE, {
  receptionniste: personInk({ style: 'bun', outfit: '#2f4a6a', collar: PAPER, extra: wash('M21 40h6v2h-6z', OCHRE, 0.9, false) }),
  marchand: personInk({ style: 'straw', outfit: '#5b8566', collar: '#e8dcc4' }),
  serveur: personInk({ style: 'chef', outfit: PAPER, collar: VERM, extra: ink('M7 48c0-10 7-15 17-15s17 5 17 15', 0.5, '#b8a998') }),
  chauffeur: personInk({ style: 'cap', hair: '#2f4a6a', outfit: '#3f5f80', collar: PAPER }),
  mamie: personInk({ style: 'grey', hair: '#cfc8be', outfit: '#9b4a6b', collar: '#f3d9e3', extra: `${ink(circ(20.4, 22, 2.6) + circ(27.6, 22, 2.6), 0.55, INK)}${ink('M23 22h2', 0.5)}${blot(circ(24, 8.6, 3.6), '#cfc8be')}` }),
  ami: personInk({ style: 'short', outfit: '#b8453a', collar: '#f3e6d0' }),
  guichetiere: personInk({ style: 'long', outfit: '#2f4560', collar: PAPER, extra: `${wash('M15 14.6c3-6 15-6 18 0z', '#2f4560', 0.9)}${wash('M14.6 13.4h18.8v2.2H14.6z', VERM, 0.9, false)}` }),
  pharmacienne: personInk({ style: 'bun', outfit: PAPER, collar: JADE, extra: wash('M32 36h2v2h2v2h-2v2h-2v-2h-2v-2h2z', JADE, 0.95, false) }),
  vendeuse: personInk({ style: 'long', outfit: '#9b4a6b', collar: '#f3e6d0', extra: ink('M17 35q7 7 14 0', 1, OCHRE) }),
  pharmacie: `${wash('M6 8h36v6H6z', JADE2, 0.9)}${wash('M8 14h32v28H8z', PAPER, 0.95)}${ink('M6 8h36v6H6zM8 14h32v28H8z', 0.8)}
    ${wash('M20 18h8v7h7v8h-7v7h-8v-7h-7v-8h7z', JADE, 0.92)}`,
  vetements: `${wash('M16 8l-10 6l4 9l5-3v22h18V20l5 3l4-9l-10-6c-1 3-4 5-8 5s-7-2-8-5z', VERM, 0.88)}
    ${ink('M16 8l-10 6l4 9l5-3v22h18V20l5 3l4-9l-10-6c-1 3-4 5-8 5s-7-2-8-5z', 0.8)}${ink('M24 13v8M21 17h6M21 25h6', 0.9, OCHRE)}${wash('M15 36h18v6H15z', '#a8301c', 0.7, false)}`,
});

/* ---------- Décor de l'app : branche de cerisier et lanternes, montagnes au lavis, grain du papier ---------- */

const lanternInk = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${ink('M0 -14v8', 0.7)}
  ${blot('M-5 -6h10l1.6 2.4h-13.2z')}${wash('M-5.6 -3.6h11.2v13h-11.2z', '#f7c3cc', 0.75, false)}
  ${ink('M-5.6 -3.6h11.2v13h-11.2zM-1.9 -3.6v13M1.9 -3.6v13', 0.7)}${blot('M-6.6 9.4h13.2l-1.6 2.4h-10z')}
  ${ink('M0 11.8v4', 0.6)}${ink('M-.6 15.6l-.3 5M.6 15.6l.3 5', 0.6, CRIMSON)}</g>`;

export const DECOR_BRANCH = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 170">${DEFS}
  ${ink('M200 18C176 22 160 30 140 44S104 64 82 70S48 80 30 96', 4.2)}
  ${ink('M140 44c-6 12-8 24-4 38M104 62c4-12 14-22 26-26M82 70c-4 8-12 13-22 15M168 26c4 10 12 16 24 18', 1.8)}
  ${blossom(140, 44, 7)}${blossom(118, 52, 6)}${blossom(96, 66, 6.5, PINK2)}${blossom(64, 82, 5.5)}${blossom(160, 30, 5.5, PINK2)}
  ${blossom(136, 80, 5)}${blossom(184, 42, 5)}${blossom(45, 90, 4.6, PINK2)}${blossom(128, 38, 4)}
  ${bud(30, 96)}${bud(176, 22)}${bud(110, 58)}${bud(70, 77)}
  ${petal(60, 120, 20)}${petal(92, 140, -30)}${petal(150, 112, 40, PINK2)}${petal(30, 140, 10)}${petal(120, 160, -10, PINK2)}
  ${lanternInk(118, 92)}${lanternInk(78, 102, 0.8)}</svg>`;

// (morceaux « data-peint » : voir tools/hd/villes.js)
export const DECOR_MOUNTAINS = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 130">${[
    ['M0 130V92L40 58l26 18l48-46l44 40l30-22l52 38l40-30l50 34l30-14l40 22V130z', '#8fa0c4', 74], ['M0 130V104l50-26l36 20l44-30l52 40l34-16l60 30l48-26l76 36v-2z', '#d9a0b4', 52], ['M0 130v-14l70-18l46 16l60-14l70 18l64-10l90 22z', '#b8607a', 40],
  ].map(([d, c, h]) => `<g data-peint="mont" data-o='${JSON.stringify({ d, c, h, pics: 6 })}'/>`).join('')}</svg>`;

// Grain du papier (motif répété)
export const PAPER_GRAIN = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="p" x="0" y="0"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .15 0 0 0 .55 -.18"/></filter><rect width="160" height="160" filter="url(#p)"/></svg>`;

// Le tableau peint en haut de chaque écran : ciel rosé, soleil rouge, montagnes dans la brume, pagode,
// grande branche de cerisier en fleurs et lanternes qui brillent (le haut passe sous la barre de titre)
const glowLantern = (x, y, sc) => `${wash(circ(x, y + 2 * sc, 9 * sc), '#f7b9c4', 0.32, false)}${lanternInk(x, y, sc)}`;
// Branche de prunier anguleuse : segments de plus en plus fins, avec un reflet de pinceau sec
const branchSeg = pts => pts.slice(1).map((p, i) => {
  const [x1, y1] = pts[i], [x2, y2, w] = p;
  return ink(`M${x1} ${y1}L${x2} ${y2}`, w) + ink(`M${x1 + 0.6} ${y1 - w * 0.25}L${x2 + 0.6} ${y2 - w * 0.25}`, Math.max(0.6, w * 0.25), '#7a6f68', 0.45);
}).join('');
const MAIN = [[-12, 58], [30, 66, 8.5], [62, 63, 7.4], [88, 80, 6.6], [120, 84, 5.6], [150, 100, 4.8], [176, 104, 3.8], [206, 121, 3], [234, 126, 2.2]];
const TWIGS = [[[62, 63], [70, 47, 2.6], [86, 39, 1.8]], [[120, 84], [128, 69, 2.2], [146, 62, 1.5]], [[150, 100], [158, 121, 2], [154, 137, 1.3]],
  [[88, 80], [97, 99, 2], [92, 110, 1.3]], [[176, 104], [195, 97, 1.8], [208, 86, 1.2]], [[30, 66], [25, 47, 2.4], [37, 34, 1.6]], [[206, 121], [214, 136, 1.3]]];
const SCENE_BLOSSOMS = [[30, 60, 9], [46, 70, 11], [64, 58, 8], [76, 72, 10], [96, 76, 12], [70, 46, 8], [86, 38, 7], [110, 86, 9], [126, 70, 9], [144, 62, 7.5],
  [136, 94, 11], [158, 104, 9], [152, 124, 8], [176, 100, 9.5], [194, 96, 8], [208, 86, 6.5], [196, 120, 8], [220, 124, 7], [236, 126, 6], [97, 99, 8],
  [24, 46, 7], [38, 34, 6.5], [14, 62, 7], [166, 114, 6], [114, 72, 6]];
export const DECOR_SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" preserveAspectRatio="xMidYMin slice">${DEFS}
  <defs><linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4c4cb" stop-opacity=".9"/><stop offset=".55" stop-color="#f8e3dc" stop-opacity=".55"/><stop offset="1" stop-color="#f8e6df" stop-opacity="0"/></linearGradient></defs>
  <rect width="400" height="240" fill="url(#ciel)"/>
  ${wash(circ(322, 112, 27), VERM, 0.7)}
  ${ink('M262 98q4-3.5 8 0q4-3.5 8 0M284 86q3-2.6 6 0q3-2.6 6 0M248 112q2.6-2.2 5 0q2.4-2.2 5 0', 1.1)}
  ${wash('M110 240V172l38-30l22 14l40-44l34 38l28-20l40 34l44-32l44 26V240z', INDIGO2, 0.45)}
  ${wash('M150 240V196l36-26l26 16l44-34l32 28l40-22l72 40V240z', '#8ea4ba', 0.42)}
  <g transform="translate(246 166) scale(1.15)">${blot('M0 0l-15 5h30zM-10 5h20v4h-20zM0 -12l-12 6h24zM-8 -6h16v6h-16zM0 -23l-9 5h18zM-6 -18h12v6h-12zM-1 -31h2v8h-2z', '#3b3640', 0.78)}</g>
  ${wash('M60 240v-22l60-16l40 12l60-20l52 18l44-10l84 20V240z', PINK2, 0.6)}
  ${branchSeg(MAIN)}${TWIGS.map(branchSeg).join('')}
  ${SCENE_BLOSSOMS.map(([x, y, r], i) => blossom(x, y, r, i % 3 === 1 ? PINK2 : PINK)).join('')}
  ${[[42, 28], [92, 33], [214, 80], [158, 142], [100, 114], [244, 130], [8, 52], [150, 56]].map(([x, y]) => bud(x, y)).join('')}
  ${[[60, 160, 20], [120, 182, -30], [204, 172, 40], [36, 138, 10], [272, 196, -10], [164, 206, 25], [232, 214, 60], [90, 218, -40], [250, 160, 15]].map(([x, y, r], i) => petal(x, y, r, i % 2 ? PINK2 : PINK)).join('')}
  ${ink('M88 82v34M176 106v32M130 88v26', 0.8)}
  ${glowLantern(88, 130, 1.55)}${glowLantern(176, 152, 1.3)}${glowLantern(130, 124, 0.95)}</svg>`;

// Outils partagés avec les autres sources de dessins (jardin, histoire, mythologie)
export const PAL = { INK, VERM, VERM2, CRIMSON, PINK, PINK2, INDIGO, INDIGO2, OCHRE, OCHRE2, JADE, JADE2, PAPER, LEAF, BROWN, SKIN, SKIN2 };
export { circ, ell, wash, ink, blot, blossom, bud, petal, leaf, lanternInk, branchSeg, baoInk, baoEyes, lidEyes, coin, hanzi };
