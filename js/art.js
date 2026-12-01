// Illustrations de l'app (remplacent les emojis) : dessins vectoriels simples, aux couleurs de la Chine.
// Chaque dessin tient dans un carré de 48 × 48. art('panda') renvoie le SVG, à la taille du texte (1em).
const R = '#d9452c', R2 = '#a8301c', G = '#e5b04a', G2 = '#c98b1c', J = '#2f8a6a', J2 = '#1f6b52', K = '#2b2118';
const P = '#fbf3e2', W = '#ffffff', S = '#f6cfae', S2 = '#e3a983', B = '#4a7fb5', B2 = '#2c5a8a', PK = '#f29ab4';
const BR = '#9a6236', BR2 = '#6b4226', GR = '#a7a29a', GR2 = '#7d786f', Y = '#f6d55c', O = '#ef8a3a', N = '#2a3561';

const eye = (x, y, r = 2.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="${W}"/>`;
const cheeks = (x1, x2, y, c = PK) => `<circle cx="${x1}" cy="${y}" r="2.6" fill="${c}" opacity=".55"/><circle cx="${x2}" cy="${y}" r="2.6" fill="${c}" opacity=".55"/>`;
const smile = (x, y, w = 3) => `<path d="M${x - w} ${y}q${w} ${w * 0.8} ${w * 2} 0" stroke="${K}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;

// Bao le panda, de plus en plus fatigué : oreilles (hauteur), yeux, bouche, détails
const baoHead = (eyes, mouth, extra = '', earY = 12) => `<circle cx="${earY === 12 ? 12 : 11}" cy="${earY}" r="7" fill="${K}"/><circle cx="${earY === 12 ? 36 : 37}" cy="${earY}" r="7" fill="${K}"/>
    <circle cx="24" cy="27" r="17" fill="${W}" stroke="#e4ddd0" stroke-width="1"/>
    <ellipse cx="16.5" cy="25" rx="4.6" ry="6.4" fill="${K}" transform="rotate(-28 16.5 25)"/><ellipse cx="31.5" cy="25" rx="4.6" ry="6.4" fill="${K}" transform="rotate(28 31.5 25)"/>
    ${eyes}<ellipse cx="24" cy="32" rx="3" ry="2.2" fill="${K}"/>${mouth}${extra}`;
const drop = (x, y) => `<path d="M${x} ${y}c1.7 2.3 2.5 3.5 2.5 4.5a2.5 2.5 0 0 1-5 0c0-1 .8-2.2 2.5-4.5z" fill="${B}" opacity=".75"/>`;

// Personnage (buste) pour le jeu de rôle et les thèmes
function person({ hair = K, style = 'short', skin = S, outfit = B, collar = W, extra = '' }) {
  const hairBack = {
    bun: `<circle cx="24" cy="9" r="5" fill="${hair}"/>`,
    long: `<path d="M11 20c0-12 26-12 26 0v14H11z" fill="${hair}"/>`,
  }[style] || '';
  const hairTop = {
    short: `<path d="M13 20c0-10 22-10 22 0c-4-4-9-5-11-3c-3-2-8-1-11 3z" fill="${hair}"/>`,
    bun: `<path d="M13.5 20c0-10 21-10 21 0c-5-5-16-5-21 0z" fill="${hair}"/>`,
    long: `<path d="M13 21c0-10 22-10 22 0c-6-6-16-6-22 0z" fill="${hair}"/>`,
    grey: `<path d="M13.5 20c0-10 21-10 21 0c-5-5-16-5-21 0z" fill="${hair}"/>`,
    cap: `<path d="M12.5 18c0-9 23-9 23 0z" fill="${hair}"/><rect x="11" y="16.5" width="26" height="3" rx="1.5" fill="${hair}"/>`,
    straw: `<path d="M5 19L24 6l19 13z" fill="#e2c27a"/><path d="M12 15h24" stroke="#c9a456" stroke-width="1.2"/>`,
    chef: `<path d="M15 14c-4 0-4-7 1-7c1-4 7-4 8-1c2-3 8-2 8 2c5 0 5 6 1 6z" fill="${W}"/><rect x="15" y="12.5" width="18" height="5" fill="${W}"/>`,
  }[style] || '';
  return `${hairBack}
    <path d="M7 48c0-10 7-15 17-15s17 5 17 15z" fill="${outfit}"/>
    <path d="M19 33l5 6l5-6" fill="${collar}"/>
    <rect x="21" y="27" width="6" height="7" fill="${S2}"/>
    <ellipse cx="24" cy="21" rx="10" ry="11" fill="${skin}"/>
    ${hairTop}
    ${eye(20, 22, 1.4)}${eye(28, 22, 1.4)}
    ${smile(24, 27, 2.2)}${cheeks(17.5, 30.5, 25.5)}
    ${extra}`;
}

export const ART = {
  /* ----- Animaux ----- */
  panda: `<circle cx="12" cy="12" r="7" fill="${K}"/><circle cx="36" cy="12" r="7" fill="${K}"/>
    <circle cx="24" cy="27" r="17" fill="${W}" stroke="#e4ddd0" stroke-width="1"/>
    <ellipse cx="16.5" cy="25" rx="4.6" ry="6.4" fill="${K}" transform="rotate(-28 16.5 25)"/><ellipse cx="31.5" cy="25" rx="4.6" ry="6.4" fill="${K}" transform="rotate(28 31.5 25)"/>
    <circle cx="17.3" cy="24.2" r="1.9" fill="${W}"/><circle cx="30.7" cy="24.2" r="1.9" fill="${W}"/>
    <ellipse cx="24" cy="32" rx="3" ry="2.2" fill="${K}"/>${smile(24, 35.5, 2.4)}${cheeks(12.5, 35.5, 32)}`,
  // Bao un peu fatigué : paupières à moitié fermées, bouche droite
  'bao-las': baoHead(
    `<path d="M15.2 24.4a2.1 2.1 0 0 0 4.2 0z" fill="${W}"/><path d="M28.6 24.4a2.1 2.1 0 0 0 4.2 0z" fill="${W}"/>`,
    `<path d="M21.8 36h4.4" stroke="${K}" stroke-width="1.5" stroke-linecap="round"/>`,
    cheeks(12.5, 35.5, 32)),
  // Bao fatigué : yeux tombants, bouche ondulée, une goutte de sueur
  'bao-fatigue': baoHead(
    `<path d="M15 25.8l4.6-1.2M28.4 24.6l4.6 1.2" stroke="${W}" stroke-width="1.5" stroke-linecap="round"/>`,
    `<path d="M21.2 36.4q1.4-1.2 2.8 0t2.8 0" stroke="${K}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
    drop(38, 13)),
  // Bao épuisé : oreilles basses, cernes, il bâille
  'bao-epuise': baoHead(
    `<path d="M15 24.8h4.6M28.4 24.8h4.6" stroke="${W}" stroke-width="1.4" stroke-linecap="round"/><circle cx="17.3" cy="26.3" r=".9" fill="${W}"/><circle cx="30.7" cy="26.3" r=".9" fill="${W}"/>
     <path d="M13.6 32.2q2.8 1.5 5.6 0M28.8 32.2q2.8 1.5 5.6 0" stroke="#9d93a8" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
    `<ellipse cx="24" cy="37" rx="2.3" ry="2.8" fill="#7a2a20"/><ellipse cx="24" cy="38.4" rx="1.4" ry="1" fill="${PK}"/>`,
    drop(38.5, 14) + drop(6.5, 20), 15),
  // Bao endormi : yeux fermés, bulle, « Z z »
  'bao-dort': `<g transform="rotate(-12 24 28)">${baoHead(
    `<path d="M15.1 24.2q2.2 2.2 4.4 0M28.5 24.2q2.2 2.2 4.4 0" stroke="${W}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
    `<ellipse cx="24" cy="36.4" rx="1.3" ry="1.1" fill="#7a2a20"/>`,
    `<circle cx="29" cy="34" r="2.9" fill="#d6ecfa" stroke="${B}" stroke-width=".8" opacity=".9"/>${cheeks(12.5, 35.5, 31.5)}`, 15)}</g>
    <path d="M34.5 3.5h5.5l-5.5 6.5h5.5" stroke="${B}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M41.8 11.5h3.6l-3.6 4.2h3.6" stroke="${B}" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  rat: `<circle cx="11" cy="15" r="8" fill="${GR}"/><circle cx="37" cy="15" r="8" fill="${GR}"/><circle cx="11" cy="15" r="5" fill="${PK}"/><circle cx="37" cy="15" r="5" fill="${PK}"/>
    <path d="M24 13c9 0 14 8 14 15c0 7-6 12-14 16c-8-4-14-9-14-16c0-7 5-15 14-15z" fill="#bdb8b0"/>
    ${eye(19, 26)}${eye(29, 26)}<circle cx="24" cy="38" r="2.4" fill="${PK}"/>
    <path d="M18 36l-9-2M18 38l-9 1M30 36l9-2M30 38l9 1" stroke="${GR2}" stroke-width="1"/>`,
  boeuf: `<path d="M9 14c-4-1-6-6-4-10c2 4 6 5 9 5zM39 14c4-1 6-6 4-10c-2 4-6 5-9 5z" fill="#efe3c8"/>
    <ellipse cx="8" cy="20" rx="5" ry="3" fill="${BR}" transform="rotate(-20 8 20)"/><ellipse cx="40" cy="20" rx="5" ry="3" fill="${BR}" transform="rotate(20 40 20)"/>
    <path d="M12 16c0-6 24-6 24 0v14c0 4-4 6-12 6s-12-2-12-6z" fill="${BR}"/>
    <path d="M21 10c2 3 4 3 6 0c0 5-6 5-6 0z" fill="${BR2}"/>
    ${eye(18, 23)}${eye(30, 23)}<ellipse cx="24" cy="36" rx="11" ry="8" fill="#e9c9a6"/><ellipse cx="20" cy="36" rx="1.8" ry="2.4" fill="${BR2}"/><ellipse cx="28" cy="36" rx="1.8" ry="2.4" fill="${BR2}"/>`,
  tigre: `<circle cx="11" cy="12" r="6" fill="${O}"/><circle cx="37" cy="12" r="6" fill="${O}"/><circle cx="11" cy="12" r="3" fill="${K}"/><circle cx="37" cy="12" r="3" fill="${K}"/>
    <ellipse cx="24" cy="27" rx="17" ry="16" fill="${O}"/>
    <path d="M18 13h12M19 17h10M24 11v9M7 24l6 1M7 30l6-1M41 24l-6 1M41 30l-6-1" stroke="${K}" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="24" cy="35" rx="10" ry="7" fill="${W}"/>${eye(18, 25)}${eye(30, 25)}
    <path d="M21 31h6l-3 3z" fill="${K}"/>${smile(24, 37, 2.4)}`,
  lapin: `<ellipse cx="17" cy="11" rx="4.5" ry="11" fill="${W}" stroke="#e4ddd0"/><ellipse cx="31" cy="11" rx="4.5" ry="11" fill="${W}" stroke="#e4ddd0"/>
    <ellipse cx="17" cy="11" rx="2.2" ry="8" fill="${PK}"/><ellipse cx="31" cy="11" rx="2.2" ry="8" fill="${PK}"/>
    <ellipse cx="24" cy="31" rx="14" ry="13" fill="${W}" stroke="#e4ddd0"/>${eye(19, 29)}${eye(29, 29)}
    <path d="M22.5 34h3l-1.5 1.8z" fill="${PK}"/>${smile(24, 37, 2)}${cheeks(15, 33, 34)}`,
  dragon: `<path d="M8 36c-4-8 2-20 14-22c8-1 14 2 18 6l-4 4c4 2 6 6 4 10c-6 0-10-2-12-5c-6 4-14 7-20 7z" fill="${J}"/>
    <path d="M18 14c-2-5 0-9 4-11c-1 4 0 7 2 9zM26 13c1-5 5-8 9-8c-3 3-4 6-4 9z" fill="${G}"/>
    <path d="M10 26c4-2 9-1 12 2" stroke="${J2}" stroke-width="1.6" fill="none"/>
    <path d="M36 34c3 3 8 4 11 2M33 36c1 4 5 8 9 8" stroke="${G}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M30 31c3 1 7 1 10-1" stroke="${R}" stroke-width="2" stroke-linecap="round"/>
    ${eye(27, 21, 2.6)}<path d="M23 17q4-3 8 0" stroke="${K}" stroke-width="1.4" fill="none"/>
    <circle cx="37" cy="25" r="1.2" fill="${K}"/><path d="M6 30l-4-3M7 34l-5 1M8 38l-3 4" stroke="${R}" stroke-width="2" stroke-linecap="round"/>`,
  serpent: `<path d="M12 40c-8-2-8-12 2-12h18c8 0 8-10 0-10H22" stroke="${J}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M12 40c-8-2-8-12 2-12h18c8 0 8-10 0-10H22" stroke="${Y}" stroke-width="2" stroke-dasharray="2 5" fill="none" stroke-linecap="round"/>
    <ellipse cx="18" cy="15" rx="8" ry="6.5" fill="${J}"/>${eye(15, 13, 1.8)}${eye(21, 13, 1.8)}
    <path d="M10 17l-4 1l3 1l-3 1l4 0" stroke="${R}" stroke-width="1.2" fill="none"/>${cheeks(13, 23, 17)}`,
  cheval: `<path d="M14 44l2-12c-5-2-8-7-7-12c1-7 8-13 17-14l3-4l2 5c6 3 10 9 10 17v20z" fill="${BR}"/>
    <path d="M29 2l2 5c-6-1-10 1-12 5c4-1 8 0 11 3c-3 1-6 4-6 8c3-2 6-2 9 0c-2 2-3 5-2 8c2-2 5-2 7-1V16c0-7-4-12-9-14z" fill="${BR2}"/>
    <ellipse cx="13" cy="27" rx="7" ry="5" fill="#c99872"/>${eye(17, 18)}<ellipse cx="10" cy="26" rx="1.3" ry="1.8" fill="${BR2}"/>`,
  chevre: `<path d="M13 12c-6-4-9 2-7 7M35 12c6-4 9 2 7 7" stroke="#c9b48a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <ellipse cx="9" cy="22" rx="5" ry="2.6" fill="#efe9dc" transform="rotate(20 9 22)"/><ellipse cx="39" cy="22" rx="5" ry="2.6" fill="#efe9dc" transform="rotate(-20 39 22)"/>
    <path d="M13 18c0-8 22-8 22 0c0 8-4 16-11 18c-7-2-11-10-11-18z" fill="#f4efe3" stroke="#e1d9c8"/>
    ${eye(19, 22)}${eye(29, 22)}<ellipse cx="24" cy="30" rx="3" ry="2" fill="${PK}"/>
    <path d="M21 35c1 5 2 8 3 10c1-2 2-5 3-10z" fill="#e1d9c8"/>`,
  singe: `<circle cx="9" cy="24" r="6" fill="${BR}"/><circle cx="39" cy="24" r="6" fill="${BR}"/><circle cx="9" cy="24" r="3.5" fill="#e9c9a6"/><circle cx="39" cy="24" r="3.5" fill="#e9c9a6"/>
    <circle cx="24" cy="24" r="16" fill="${BR}"/>
    <path d="M14 26c0-8 4-11 10-8c6-3 10 0 10 8c0 8-4 12-10 12s-10-4-10-12z" fill="#e9c9a6"/>
    ${eye(19.5, 24)}${eye(28.5, 24)}<circle cx="22.5" cy="30" r=".9" fill="${K}"/><circle cx="25.5" cy="30" r=".9" fill="${K}"/>${smile(24, 33, 3)}
    <path d="M18 10c3-3 9-3 12 0" stroke="${BR2}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  coq: `<path d="M18 10c-1-5 3-8 6-5c1-4 7-4 7 1c4-1 6 3 3 6z" fill="${R}"/>
    <path d="M14 44c-4-10-2-22 6-30c6-5 14-3 16 4c2 6-2 9-6 12c6 2 10 8 8 14z" fill="${W}" stroke="#e4ddd0"/>
    <path d="M36 18l7 2l-7 3z" fill="${G}"/><path d="M33 24c2 2 2 6-1 7c-2-2-1-5 1-7z" fill="${R}"/>${eye(30, 17)}
    <path d="M14 44c-6-2-10-8-9-16c3 3 6 4 9 4c-3 4-2 8 0 12z" fill="${O}"/><path d="M8 30c-2-6 0-10 4-12" stroke="${J}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  chien: `<path d="M8 22L10 6l11 9zM40 22L38 6l-11 9z" fill="${O}"/><path d="M11 18l1-8l5 5zM37 18l-1-8l-5 5z" fill="#f6dcc0"/>
    <ellipse cx="24" cy="27" rx="16" ry="15" fill="${O}"/>
    <path d="M10 30c4-1 8 1 10 5c-3 6-8 6-10 2zM38 30c-4-1-8 1-10 5c3 6 8 6 10 2z" fill="#f8efe2"/>
    <ellipse cx="24" cy="35" rx="7" ry="6" fill="#f8efe2"/>${eye(18, 25)}${eye(30, 25)}
    <ellipse cx="24" cy="31.5" rx="2.6" ry="1.8" fill="${K}"/>${smile(24, 35, 2.2)}`,
  cochon: `<path d="M9 18L11 7l10 7zM39 18L37 7l-10 7z" fill="#f3a7b5"/>
    <circle cx="24" cy="27" r="16" fill="#f8c1cb"/>${eye(17.5, 23)}${eye(30.5, 23)}
    <ellipse cx="24" cy="32" rx="7" ry="5" fill="#ef98a9"/><ellipse cx="21.5" cy="32" rx="1.4" ry="2" fill="#b4566b"/><ellipse cx="26.5" cy="32" rx="1.4" ry="2" fill="#b4566b"/>
    ${cheeks(13, 35, 30, '#ef7f97')}`,
  tortue: `<ellipse cx="38" cy="28" rx="6" ry="5" fill="#8cc07a"/>${eye(40, 26, 1.4)}
    <path d="M8 36l-2 5M16 37l-1 6M30 37l1 6M38 35l3 5" stroke="#8cc07a" stroke-width="4" stroke-linecap="round"/>
    <path d="M6 34c0-12 8-20 17-20s17 8 17 20z" fill="${J}"/>
    <path d="M23 14v20M12 22l11 5l11-5M9 31l14-4l14 4" stroke="${J2}" stroke-width="1.5" fill="none"/>
    <path d="M4 34h38" stroke="${J2}" stroke-width="2.4" stroke-linecap="round"/>`,
  carpe: `<path d="M6 26c8-12 22-14 30-6l8-6c-1 6-1 10 0 16l-8-6c-8 8-22 6-30 2z" fill="${O}"/>
    <path d="M14 20c4 2 6 6 5 11c-3-2-5-6-5-11zM26 17c3 3 4 8 2 12c-3-3-3-8-2-12z" fill="${W}"/>
    <path d="M17 33c2 4 6 6 10 5c-4-2-6-4-6-7z" fill="${O}"/>${eye(11, 24, 1.8)}
    <path d="M6 27q-2 1-1 3" stroke="${R2}" stroke-width="1" fill="none"/>`,
  paon: `${[[-60, B], [-35, J], [-10, B], [15, J], [40, B]].map(([a, c]) => `<g transform="rotate(${a} 24 34)"><ellipse cx="24" cy="15" rx="5" ry="12" fill="${J}"/><circle cx="24" cy="10" r="4" fill="${c}"/><circle cx="24" cy="10" r="2" fill="${G}"/></g>`).join('')}
    <path d="M20 44c-2-8 0-15 4-18c4 3 6 10 4 18z" fill="#1f5fa8"/><circle cx="24" cy="24" r="4" fill="#1f5fa8"/>
    <path d="M27 24l4 1l-4 1z" fill="${G}"/><circle cx="25" cy="23" r="1" fill="${W}"/><path d="M22 20l-1-4M24 19.5v-4M26 20l1-4" stroke="#1f5fa8" stroke-width="1"/>`,
  lion: `<circle cx="24" cy="25" r="20" fill="${G}"/>
    ${Array.from({ length: 12 }, (_, i) => { const a = i * 30 * Math.PI / 180; return `<circle cx="${(24 + Math.cos(a) * 19).toFixed(1)}" cy="${(25 + Math.sin(a) * 19).toFixed(1)}" r="4.5" fill="${W}"/>`; }).join('')}
    <circle cx="24" cy="25" r="15" fill="${R}"/><path d="M24 4l3 8h-6z" fill="${G}"/>
    <ellipse cx="17" cy="21" rx="5" ry="4.5" fill="${W}"/><ellipse cx="31" cy="21" rx="5" ry="4.5" fill="${W}"/>${eye(17, 21, 2.6)}${eye(31, 21, 2.6)}
    <path d="M13 15q4-3 8 0M27 15q4-3 8 0" stroke="${G}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="24" cy="29" rx="5" ry="3.5" fill="${G}"/><path d="M15 33c3 5 15 5 18 0z" fill="${W}"/><path d="M15 33h18" stroke="${R2}" stroke-width="1.4"/>`,

  /* ----- Dragons et fêtes ----- */
  tetedragon: `<path d="M24 44c-10 0-17-6-17-16c0-8 7-15 17-15s17 7 17 15c0 10-7 16-17 16z" fill="${G}"/>
    <path d="M14 15c-4-4-5-10-2-13c1 4 4 7 7 8zM34 15c4-4 5-10 2-13c-1 4-4 7-7 8z" fill="${R}"/>
    <path d="M7 28c-4 0-6 3-5 6M41 28c4 0 6 3 5 6" stroke="${R}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="17" cy="25" rx="5" ry="4.5" fill="${W}"/><ellipse cx="31" cy="25" rx="5" ry="4.5" fill="${W}"/>${eye(17, 25, 2.6)}${eye(31, 25, 2.6)}
    <path d="M12 19q5-3 10 0M26 19q5-3 10 0" stroke="${R2}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M16 35c4 3 12 3 16 0" stroke="${R2}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="20" cy="32" r="1.2" fill="${R2}"/><circle cx="28" cy="32" r="1.2" fill="${R2}"/>`,
  dragonor: `<circle cx="24" cy="24" r="21" fill="#fbecc4"/>
    <path d="M24 9c9 0 15 6 15 15s-6 15-15 15c-6 0-11-4-11-10s4-9 9-9s8 3 8 7" stroke="${G2}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M24 9c9 0 15 6 15 15s-6 15-15 15c-6 0-11-4-11-10s4-9 9-9s8 3 8 7" stroke="${Y}" stroke-width="2" stroke-dasharray="1.5 3.5" fill="none" stroke-linecap="round"/>
    <circle cx="30" cy="27" r="4.5" fill="${G2}"/><circle cx="31" cy="26" r="1.2" fill="${K}"/><path d="M28 23l-1-4M31 23l2-4" stroke="${R}" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="10" cy="12" r="3" fill="${R}"/><path d="M8 10l4 4M12 10l-4 4" stroke="${G}" stroke-width=".8"/>`,
  lanterne: `<path d="M24 2v6" stroke="${G2}" stroke-width="2"/><rect x="16.5" y="7" width="15" height="4" rx="1.5" fill="${G}"/>
    <ellipse cx="24" cy="24" rx="16" ry="14" fill="${R}"/>
    <path d="M24 10.5c-6 4-6 23 0 27M24 10.5c6 4 6 23 0 27M14.5 14.5c-3 6-3 13 0 19M33.5 14.5c3 6 3 13 0 19" stroke="${R2}" stroke-width="1.3" fill="none"/>
    <ellipse cx="19" cy="18" rx="3" ry="5" fill="${W}" opacity=".18"/>
    <rect x="16.5" y="36.5" width="15" height="4" rx="1.5" fill="${G}"/><path d="M20 41v6M24 41v7M28 41v6" stroke="${G}" stroke-width="1.6" stroke-linecap="round"/>`,
  lanternes: `<circle cx="30" cy="16" r="12" fill="#f7ecc3"/><circle cx="26" cy="13" r="2" fill="#e8d9a0"/><circle cx="33" cy="20" r="1.5" fill="#e8d9a0"/>
    <path d="M2 30c6-4 12-4 18 0c4-2 8-2 11 1" stroke="${W}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M12 26v4" stroke="${G2}" stroke-width="1.4"/><ellipse cx="12" cy="36" rx="7" ry="6.5" fill="${R}"/><rect x="8.5" y="29" width="7" height="2.4" rx="1" fill="${G}"/><rect x="8.5" y="41" width="7" height="2.4" rx="1" fill="${G}"/>
    <path d="M12 43.4v4" stroke="${G}" stroke-width="1.4"/>`,
  petards: `<path d="M24 2c-3 4-3 8 0 10" stroke="${G2}" stroke-width="1.6" fill="none"/>
    ${[[14, 13, -25], [30, 17, 25], [13, 26, -20], [31, 30, 20], [15, 39, -15], [30, 42, 15]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 4}" y="${y - 7}" width="8" height="14" rx="2" fill="${R}"/><rect x="${x - 4}" y="${y - 1.5}" width="8" height="3" fill="${G}"/></g>`).join('')}
    <path d="M24 12v34" stroke="${R2}" stroke-width="1.6"/><path d="M21 4l-3-2M27 4l3-2M24 1v-1" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`,
  hongbao: `<rect x="9" y="5" width="30" height="40" rx="3" fill="${R}"/><path d="M9 8c0-2 1.5-3 3-3h24c1.5 0 3 1 3 3v6c-8 6-22 6-30 0z" fill="${R2}"/>
    <circle cx="24" cy="18" r="6" fill="${G}"/><rect x="21.5" y="15.5" width="5" height="5" rx=".6" fill="${R2}"/>
    <path d="M15 30h18M15 35h18M24 28v12" stroke="${G}" stroke-width="1.6" stroke-linecap="round"/>`,
  eventail: `<path d="M24 40L4 22a28 28 0 0 1 40 0z" fill="${R}"/>
    <path d="M24 40L4 22a28 28 0 0 1 40 0z" fill="none" stroke="${G}" stroke-width="2"/>
    ${[-50, -30, -10, 10, 30, 50].map(a => `<path d="M24 40L${(24 + Math.sin(a * Math.PI / 180) * 26).toFixed(1)} ${(40 - Math.cos(a * Math.PI / 180) * 26).toFixed(1)}" stroke="${R2}" stroke-width="1"/>`).join('')}
    <path d="M13 22c4-5 6-4 8-1c2-4 6-4 8 1" stroke="${W}" stroke-width="1.6" fill="none" opacity=".8"/>
    <circle cx="24" cy="40" r="3" fill="${G2}"/><path d="M24 43v4" stroke="${R}" stroke-width="1.6"/>`,
  bateau: `<path d="M2 40c4 2 8 2 12 0s8-2 12 0s8 2 12 0s6-2 8 0" stroke="${B}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M6 30h32l4-8c3 0 5 2 4 5l-4 9H10z" fill="${R}"/>
    <path d="M42 22c-1-5 2-8 5-8c-1 3-1 5 0 7z" fill="${J}"/><circle cx="44" cy="20" r="1" fill="${K}"/>
    <path d="M6 30c-3-1-4-4-2-6c1 2 2 3 4 3z" fill="${J}"/><path d="M10 33h30" stroke="${G}" stroke-width="1.6"/>
    ${[14, 21, 28, 35].map(x => `<circle cx="${x}" cy="25" r="2.4" fill="${K}"/><path d="M${x} 27l-4 12" stroke="${BR}" stroke-width="1.6"/>`).join('')}`,
  tangyuan: `<path d="M5 24h38c0 11-8 19-19 19S5 35 5 24z" fill="${W}" stroke="#e1d9c8"/><path d="M5 24h38" stroke="${B}" stroke-width="2"/>
    <path d="M9 32c4 2 8 2 12 0s8-2 12 0s6 2 8 0" stroke="${B}" stroke-width="1.4" fill="none"/>
    <circle cx="17" cy="20" r="6" fill="${W}" stroke="#e8ded0"/><circle cx="29" cy="19" r="6" fill="#fbe3ea" stroke="#efcbd6"/><circle cx="23" cy="13" r="5.5" fill="${W}" stroke="#e8ded0"/>
    <circle cx="17" cy="20" r="1.4" fill="${K}" opacity=".25"/>`,
  cerfvolant: `<path d="M24 4l16 14l-16 18L8 18z" fill="${R}"/><path d="M24 4v32M8 18h32" stroke="${G}" stroke-width="1.6"/>
    <circle cx="19" cy="15" r="2" fill="${G}"/><circle cx="29" cy="15" r="2" fill="${G}"/><path d="M19 22q5 4 10 0" stroke="${G}" stroke-width="1.6" fill="none"/>
    <path d="M24 36c-4 3 3 5-1 8M24 36c3 2-2 5 2 8" stroke="${G2}" stroke-width="1.6" fill="none"/>`,
  voielactee: `<circle cx="24" cy="24" r="21" fill="${N}"/>
    <path d="M6 34C14 26 26 18 42 12" stroke="#8f86c9" stroke-width="9" stroke-linecap="round" opacity=".5"/>
    <path d="M6 34C14 26 26 18 42 12" stroke="${W}" stroke-width="2" stroke-dasharray="1 4" stroke-linecap="round" opacity=".7"/>
    <path d="M13 14l1 3l3 1l-3 1l-1 3l-1-3l-3-1l3-1zM35 31l1 3l3 1l-3 1l-1 3l-1-3l-3-1l3-1z" fill="${Y}"/>
    <path d="M22 28q2-2 4 0q2-2 4 0" stroke="${K}" stroke-width="1.6" fill="none"/>`,
  montagne: `<circle cx="36" cy="12" r="6" fill="${O}"/>
    <path d="M2 44L18 16l10 14l6-8l12 22z" fill="${J}"/><path d="M18 16l-5 9l3-1l2 3l3-3l2 2z" fill="${W}"/>
    <path d="M16 12h6l-1-2h-4zM17 12v4M21 12v4" stroke="${R2}" stroke-width="1.2" fill="${R}"/>
    <path d="M30 40c2-4 6-4 8 0M34 36c-2-3 0-6 3-6" stroke="${G}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  bonhomme: `<circle cx="24" cy="34" r="12" fill="${W}" stroke="#dfe6ee"/><circle cx="24" cy="17" r="9" fill="${W}" stroke="#dfe6ee"/>
    <path d="M14 11l10-9l10 9z" fill="${R}"/><path d="M15 24c5 3 13 3 18 0l1 4l-4-1v7l-4-6c-4 1-8 0-11-1z" fill="${R}"/>
    ${eye(20.5, 16, 1.5)}${eye(27.5, 16, 1.5)}<path d="M24 19l5 1.5l-5 1z" fill="${O}"/><circle cx="24" cy="33" r="1.4" fill="${K}"/><circle cx="24" cy="39" r="1.4" fill="${K}"/>
    <path d="M12 30l-8-5M36 30l8-5" stroke="${BR}" stroke-width="2" stroke-linecap="round"/>`,
  labazhou: `<path d="M5 22h38c0 12-8 20-19 20S5 34 5 22z" fill="#5a7fa8"/><path d="M5 22h38" stroke="${B2}" stroke-width="2"/>
    <ellipse cx="24" cy="22" rx="18" ry="4.5" fill="#efd9b4"/>
    ${[[16, 21, R2], [21, 23, BR2], [27, 21, R], [32, 23, G2], [19, 20, '#6b3a2a'], [29, 19, BR2], [24, 21, '#e6c27a']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${c}"/>`).join('')}
    <path d="M10 30c4 2 9 2 14 0s10-2 14 0" stroke="${W}" stroke-width="1.4" fill="none" opacity=".6"/>
    <path d="M18 14c-2-3 2-5 0-8M26 14c-2-3 2-5 0-8M34 14c-2-3 2-5 0-8" stroke="${GR}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".7"/>`,
  feuxartifice: `<circle cx="24" cy="24" r="21" fill="${N}"/>
    ${Array.from({ length: 10 }, (_, i) => { const a = i * 36 * Math.PI / 180; const x = 22 + Math.cos(a) * 12, y = 20 + Math.sin(a) * 12; return `<path d="M${(22 + Math.cos(a) * 4).toFixed(1)} ${(20 + Math.sin(a) * 4).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${i % 2 ? Y : R}" stroke-width="2" stroke-linecap="round"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.4" fill="${i % 2 ? Y : PK}"/>`; }).join('')}
    <path d="M33 38l2-4l2 4l-2 4z" fill="${G}"/><circle cx="11" cy="37" r="1.2" fill="${W}"/>`,
  pleinelune: `<circle cx="24" cy="24" r="21" fill="${N}"/><circle cx="24" cy="22" r="13" fill="#f7ecc3"/>
    <circle cx="19" cy="18" r="2.4" fill="#e8d9a0"/><circle cx="28" cy="25" r="1.8" fill="#e8d9a0"/><circle cx="25" cy="16" r="1.2" fill="#e8d9a0"/>
    <path d="M6 36c4-3 8-3 12 0c3-2 7-2 10 0" stroke="${W}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>`,
  prunier: `<path d="M4 44c8-6 14-14 18-24c2-5 6-10 12-12" stroke="${BR2}" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${[[30, 16, 7], [14, 30, 6], [40, 30, 5]].map(([x, y, r]) => `${[0, 72, 144, 216, 288].map(a => `<circle cx="${(x + Math.cos((a - 90) * Math.PI / 180) * r * 0.55).toFixed(1)}" cy="${(y + Math.sin((a - 90) * Math.PI / 180) * r * 0.55).toFixed(1)}" r="${(r * 0.5).toFixed(1)}" fill="${PK}"/>`).join('')}<circle cx="${x}" cy="${y}" r="${(r * 0.25).toFixed(1)}" fill="${Y}"/>`).join('')}
    <circle cx="22" cy="12" r="2" fill="#f7c3d2"/>`,
  lotus: `<path d="M4 38c6 6 34 6 40 0c-6-3-34-3-40 0z" fill="${J}"/>
    <path d="M24 36c-8-2-12-10-11-18c6 2 10 8 11 18zM24 36c8-2 12-10 11-18c-6 2-10 8-11 18z" fill="#f6b3c8"/>
    <path d="M24 36c-5-6-5-18 0-26c5 8 5 20 0 26z" fill="${PK}"/>
    <path d="M24 36c-10 0-17-5-19-11c7 0 14 4 19 11zM24 36c10 0 17-5 19-11c-7 0-14 4-19 11z" fill="#f8c9d6"/>`,
  bambou: `<rect x="12" y="4" width="7" height="42" rx="3" fill="#7bb661"/><rect x="27" y="10" width="6" height="36" rx="3" fill="#6ea64a"/>
    <path d="M12 16h7M12 29h7M27 22h6M27 35h6" stroke="#4b7d31" stroke-width="2"/>
    <path d="M19 15c6-4 12-4 18-2c-6 3-12 4-18 2zM33 26c4-5 9-6 13-5c-3 4-8 6-13 5zM12 25c-5-3-9-3-11-1c4 2 7 2 11 1z" fill="#4f8f3a"/>`,

  /* ----- Nourriture et objets ----- */
  the: `<path d="M8 22h32c0 10-7 18-16 18S8 32 8 22z" fill="${W}" stroke="#d9e3ea"/><path d="M8 22h32" stroke="${B}" stroke-width="2"/>
    <path d="M14 29c3-2 5 2 8 0s5 2 8 0s5 2 6 0" stroke="${B}" stroke-width="1.6" fill="none"/>
    <ellipse cx="24" cy="42" rx="18" ry="3.5" fill="#d9e3ea"/><ellipse cx="24" cy="22" rx="16" ry="3" fill="#9dbf6a"/>
    <path d="M18 16c-2-3 2-5 0-9M26 16c-2-3 2-5 0-9M32 16c-2-3 2-5 0-8" stroke="${GR}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".7"/>`,
  theiere: `<path d="M38 24c5-1 8-5 8-9c-3 1-6 4-7 6" stroke="${BR}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M11 22c-5-2-8 4-4 8c2 2 4 1 5 0" stroke="${BR}" stroke-width="3" fill="none"/>
    <ellipse cx="24" cy="30" rx="16" ry="13" fill="${BR}"/><ellipse cx="24" cy="18" rx="10" ry="3" fill="${BR2}"/><circle cx="24" cy="13.5" r="3" fill="${BR2}"/>
    <path d="M12 30c4 2 20 2 24 0" stroke="${G}" stroke-width="1.4" fill="none"/><ellipse cx="18" cy="26" rx="3" ry="5" fill="${W}" opacity=".15"/>`,
  raviolis: `<ellipse cx="24" cy="38" rx="21" ry="6" fill="${W}" stroke="#d9e3ea"/><ellipse cx="24" cy="38" rx="15" ry="3.6" fill="none" stroke="${B}" stroke-width="1.2"/>
    ${[[15, 30], [33, 30], [24, 24]].map(([x, y]) => `<path d="M${x - 10} ${y + 4}c0-9 20-9 20 0c-6 3-14 3-20 0z" fill="#f8efdc" stroke="#e5d6b8"/><path d="M${x - 6} ${y - 1}l1.5 3M${x - 2} ${y - 2.6}l1 3.4M${x + 2} ${y - 2.6}l-1 3.4M${x + 6} ${y - 1}l-1.5 3" stroke="#d9c49c" stroke-width="1.1" stroke-linecap="round"/>`).join('')}`,
  gateau: `<circle cx="24" cy="24" r="20" fill="${G2}"/>
    ${Array.from({ length: 12 }, (_, i) => { const a = i * 30 * Math.PI / 180; return `<circle cx="${(24 + Math.cos(a) * 18).toFixed(1)}" cy="${(24 + Math.sin(a) * 18).toFixed(1)}" r="3.6" fill="${G2}"/>`; }).join('')}
    <circle cx="24" cy="24" r="14" fill="${G}"/><circle cx="24" cy="24" r="10" fill="none" stroke="${G2}" stroke-width="1.6"/>
    <path d="M24 17v14M17 24h14M19 19l10 10M29 19l-10 10" stroke="${G2}" stroke-width="1.6" stroke-linecap="round"/><circle cx="24" cy="24" r="3" fill="${G2}"/>`,
  nouilles: `<path d="M24 4l-10 16M30 4l-12 17" stroke="${BR}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M5 22h38c0 12-8 20-19 20S5 34 5 22z" fill="${R}"/><path d="M5 22h38" stroke="${R2}" stroke-width="2"/>
    <path d="M10 30h28" stroke="${G}" stroke-width="1.6" stroke-dasharray="3 3"/>
    <ellipse cx="24" cy="22" rx="18" ry="4.5" fill="#f3dfae"/><path d="M10 22c3-3 6 2 9-1s6 2 9-1s6 2 9-1" stroke="#e2c27a" stroke-width="1.4" fill="none"/>
    <circle cx="30" cy="21" r="2.6" fill="${W}"/><circle cx="30" cy="21" r="1.2" fill="${Y}"/><path d="M15 20l4-1" stroke="${J}" stroke-width="2" stroke-linecap="round"/>`,
  baguettes: `<path d="M8 42L38 6M14 44L42 10" stroke="${BR}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M30 15.5l4.6-5.5M35 18l4.4-5.2" stroke="${R}" stroke-width="3.6" stroke-linecap="round"/>
    <ellipse cx="13" cy="41" rx="7" ry="3" fill="${R}"/><path d="M10 40q3-2 6 0" stroke="${G}" stroke-width="1"/>`,
  bubbletea: `<path d="M27 2l-3 12" stroke="${R}" stroke-width="3" stroke-linecap="round"/>
    <path d="M12 14h24l-3 30H15z" fill="#f2e3cc" stroke="#e0caa6"/><path d="M11 12h26v4H11z" fill="${W}" stroke="#e0caa6"/>
    ${[[18, 38], [23, 40], [28, 38], [20, 34], [26, 35], [31, 33]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${BR2}"/>`).join('')}
    <path d="M14 24h20" stroke="${W}" stroke-width="1.4" opacity=".8"/>`,
  peche: `<path d="M24 42c-11 0-17-8-17-16c0-9 8-14 17-9c9-5 17 0 17 9c0 8-6 16-17 16z" fill="#f7a99a"/>
    <path d="M24 17c-2 8-1 17 0 25" stroke="#e7867a" stroke-width="1.4" fill="none"/><path d="M14 22c-3 6 0 12 4 15" stroke="${W}" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round"/>
    <path d="M24 17c-2-5-8-8-14-7c3 5 8 8 14 7zM24 17c3-4 8-6 13-5c-3 4-8 6-13 5z" fill="${J}"/><path d="M24 17v-6" stroke="${BR}" stroke-width="2"/>`,
  mahjong: `<rect x="10" y="4" width="28" height="40" rx="4" fill="${J}"/><rect x="10" y="4" width="28" height="36" rx="4" fill="#fbf6ea" stroke="#e1d9c8"/>
    <rect x="16" y="15" width="16" height="11" rx="1.5" fill="none" stroke="${R}" stroke-width="3"/><path d="M24 9v26" stroke="${R}" stroke-width="3.4" stroke-linecap="round"/>`,
  opera: `<path d="M24 46c-12 0-19-10-19-22C5 12 13 3 24 3s19 9 19 21c0 12-7 22-19 22z" fill="${W}" stroke="#e1d9c8"/>
    <path d="M24 3c-5 6-5 14 0 20c5-6 5-14 0-20z" fill="${R}"/>
    <path d="M8 22c3-6 9-7 13-3c-1 4-6 6-13 3zM40 22c-3-6-9-7-13-3c1 4 6 6 13 3z" fill="${K}"/>
    <circle cx="15" cy="21" r="1.8" fill="${W}"/><circle cx="33" cy="21" r="1.8" fill="${W}"/>
    <path d="M7 28c5 6 9 8 12 7M41 28c-5 6-9 8-12 7" stroke="${R}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M18 38c4 3 8 3 12 0c-2 4-10 4-12 0z" fill="${R2}"/><path d="M21 30h6" stroke="${K}" stroke-width="2" stroke-linecap="round"/>`,
  pinceau: `<path d="M36 4l8 8L22 34l-8-8z" fill="${BR}"/><path d="M36 4l8 8l-3 3l-8-8z" fill="${R}"/>
    <path d="M14 26l8 8c-2 4-6 7-12 8c-3 0-5 0-6 2c0-4 1-8 3-11c2-4 4-6 7-7z" fill="${K}"/><path d="M14 26l8 8l-3 2l-7-7z" fill="#e8dcc0"/>
    <path d="M29 42c3-2 8-2 12 1" stroke="${K}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>`,
  boussole: `<circle cx="24" cy="24" r="21" fill="${G}"/><circle cx="24" cy="24" r="16" fill="#fbf3e2"/><circle cx="24" cy="24" r="12" fill="none" stroke="${G2}" stroke-width="1"/>
    ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M${(24 + Math.cos(a * Math.PI / 180) * 13).toFixed(1)} ${(24 + Math.sin(a * Math.PI / 180) * 13).toFixed(1)}L${(24 + Math.cos(a * Math.PI / 180) * 15.5).toFixed(1)} ${(24 + Math.sin(a * Math.PI / 180) * 15.5).toFixed(1)}" stroke="${G2}" stroke-width="1.6"/>`).join('')}
    <path d="M24 12l4 12h-8z" fill="${R}"/><path d="M24 36l4-12h-8z" fill="${K}"/><circle cx="24" cy="24" r="2.4" fill="${G2}"/>`,
  palais: `<path d="M2 18q22-4 44 0l-6 4H8z" fill="${G}"/><path d="M8 13q16-10 32 0l2 5q-18-3-36 0z" fill="${G2}"/>
    <path d="M10 22h28v18H10z" fill="${R}"/><path d="M14 22v18M20 22v18M28 22v18M34 22v18" stroke="${R2}" stroke-width="1.6"/>
    <rect x="21" y="29" width="6" height="11" fill="${R2}"/><path d="M4 40h40v4H4z" fill="${GR}"/><path d="M24 6v3" stroke="${G}" stroke-width="2"/>`,

  /* ----- Thèmes du vocabulaire ----- */
  salut: `<path d="M16 44c-6-4-9-12-8-20l2-10c1-2 4-2 4 1l-1 9l2-16c0-3 4-3 4 0l-1 15l3-17c0-3 4-3 4 0l-2 17l4-14c1-3 5-2 4 1l-4 15l5-8c2-3 6-1 4 2l-7 13c-3 5-6 8-13 2z" fill="${S}" stroke="${S2}" stroke-width="1"/>
    <path d="M38 8q4 2 5 6M40 4q5 3 6 8" stroke="${R}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  gens: person({ hair: K, style: 'short', outfit: R }),
  maison: `<path d="M3 20q21-12 42 0l-4 3H7z" fill="${GR2}"/><path d="M8 20q16-9 32 0" stroke="${K}" stroke-width="1" fill="none" opacity=".4"/>
    <path d="M9 23h30v20H9z" fill="#efe5d2"/><rect x="19" y="28" width="10" height="15" fill="${R}"/><circle cx="21.5" cy="36" r=".9" fill="${G}"/><circle cx="26.5" cy="36" r=".9" fill="${G}"/>
    <rect x="11" y="27" width="6" height="6" fill="${R2}"/><rect x="31" y="27" width="6" height="6" fill="${R2}"/><path d="M14 27v6M11 30h6M34 27v6M31 30h6" stroke="#efe5d2" stroke-width=".8"/>`,
  boulier: `<rect x="4" y="6" width="40" height="36" rx="3" fill="${BR}"/><rect x="8" y="10" width="32" height="28" fill="#f3e6cc"/><path d="M8 19h32" stroke="${BR}" stroke-width="2"/>
    ${[12, 18, 24, 30, 36].map((x, i) => `<path d="M${x} 10v28" stroke="${BR2}" stroke-width="1"/><ellipse cx="${x}" cy="${i % 2 ? 13.5 : 16}" rx="2.6" ry="1.8" fill="${R}"/>${[0, 1, 2, 3].map(k => `<ellipse cx="${x}" cy="${(i % 3 === 0 ? 23 : 28) + k * 3.4}" rx="2.6" ry="1.6" fill="${R2}"/>`).join('')}`).join('')}`,
  calendrier: `<rect x="6" y="8" width="36" height="36" rx="4" fill="${W}" stroke="#e1d9c8"/><path d="M6 12c0-2 2-4 4-4h28c2 0 4 2 4 4v6H6z" fill="${R}"/>
    <path d="M15 4v8M33 4v8" stroke="${GR2}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="20" cy="30" r="5" fill="${O}"/><path d="M26 34c0-4 4-6 7-4c3-1 6 1 5 4z" fill="#d7e1ea"/>`,
  epingle: `<path d="M24 46s-14-14-14-25a14 14 0 0 1 28 0c0 11-14 25-14 25z" fill="${R}"/><circle cx="24" cy="21" r="6" fill="${W}"/>
    <path d="M19 22l5-5l5 5M20.5 22v4h7v-4" stroke="${R}" stroke-width="1.4" fill="none"/>`,
  course: `<circle cx="29" cy="7" r="5" fill="${S}"/><path d="M26 13l-6 12l8 4l-4 13" stroke="${R}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M24 15l10 4l6-3M21 23l-10 2" stroke="${S}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M20 25l-6 10l-8 0" stroke="${B2}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4 18h6M2 24h5M5 30h4" stroke="${GR}" stroke-width="1.6" stroke-linecap="round"/>`,
  question: `<path d="M6 8c0-2 2-4 4-4h28c2 0 4 2 4 4v22c0 2-2 4-4 4H20l-9 8v-8h-1c-2 0-4-2-4-4z" fill="${J}"/>
    <path d="M19 15c0-3 2-5 5-5s5 2 5 5c0 4-5 4-5 8" stroke="${W}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="24" cy="28" r="2" fill="${W}"/>`,
  ombrelle: `<path d="M3 24a21 21 0 0 1 42 0z" fill="${R}"/>
    ${[9, 17, 24, 31, 39].map(x => `<path d="M24 3L${x} 24" stroke="${R2}" stroke-width="1"/>`).join('')}
    <path d="M3 24c3-3 6-3 7 0c2-3 5-3 7 0c2-3 5-3 7 0c2-3 5-3 7 0c2-3 5-3 7 0c1-3 4-3 7 0" fill="${G}"/>
    <path d="M24 24v18c0 3-5 3-5 0" stroke="${BR}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="24" cy="3" r="1.6" fill="${G}"/>`,
  coeur: `<path d="M24 43S4 30 4 17c0-6 5-11 11-11c4 0 7 2 9 5c2-3 5-5 9-5c6 0 11 5 11 11c0 13-20 26-20 26z" fill="${R}"/>
    <path d="M8 22h9l3-6l4 12l3-6h13" stroke="${W}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  palette: `<path d="M24 4C12 4 4 13 4 24s9 20 18 20c4 0 5-3 4-6s1-6 5-6h6c4 0 7-3 7-8C44 13 35 4 24 4z" fill="#efe1c3"/>
    <circle cx="14" cy="20" r="3.6" fill="${R}"/><circle cx="22" cy="12" r="3.6" fill="${G}"/><circle cx="32" cy="13" r="3.6" fill="${J}"/><circle cx="37" cy="22" r="3.6" fill="${B}"/><circle cx="13" cy="31" r="3.6" fill="${K}"/>`,
  train: `<path d="M10 40c-4 0-6-3-6-7V18C4 9 12 4 24 4s20 5 20 14v15c0 4-2 7-6 7z" fill="${W}" stroke="#d9e0e6"/>
    <path d="M8 18c0-6 7-10 16-10s16 4 16 10v4H8z" fill="#3d5a80"/><path d="M4 28h40" stroke="${R}" stroke-width="3"/>
    <circle cx="13" cy="33" r="2.4" fill="${Y}"/><circle cx="35" cy="33" r="2.4" fill="${Y}"/><path d="M10 44l4-4M38 44l-4-4" stroke="${GR2}" stroke-width="2.4" stroke-linecap="round"/>`,
  musique: `<path d="M18 36V10l22-5v26" stroke="${K}" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M18 16l22-5" stroke="${K}" stroke-width="3"/>
    <ellipse cx="13" cy="37" rx="6" ry="4.6" fill="${R}"/><ellipse cx="35" cy="32" rx="6" ry="4.6" fill="${R}"/>`,
  livres: `<rect x="6" y="30" width="36" height="9" rx="1.5" fill="${R}"/><rect x="9" y="21" width="32" height="9" rx="1.5" fill="${J}"/><rect x="5" y="12" width="34" height="9" rx="1.5" fill="${B}"/>
    <path d="M10 30v9M13 21v9M9 12v9" stroke="${W}" stroke-width="1.6" opacity=".6"/><path d="M28 6l6 6M30 4l6 6" stroke="${G}" stroke-width="1.6"/>
    <path d="M26 8l6-6l6 6l-6 6z" fill="${G}"/>`,
  diplome: `<rect x="9" y="6" width="30" height="34" fill="#fbf1dc" stroke="#e2cf9f"/><rect x="5" y="3" width="38" height="5" rx="2.5" fill="${BR}"/><rect x="5" y="38" width="38" height="5" rx="2.5" fill="${BR}"/>
    <path d="M15 14h18M15 19h18M15 24h12" stroke="${K}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
    <rect x="27" y="27" width="8" height="8" rx="1" fill="${R}"/><path d="M29 29h4M31 29v4M29 33h4" stroke="${P}" stroke-width=".9"/>`,

  /* ----- Explorer et interface ----- */
  carte: `<path d="M4 10l13-5l14 5l13-5v33l-13 5l-14-5l-13 5z" fill="#f3e6cc"/><path d="M17 5v33M31 10v33" stroke="#e0caa6" stroke-width="1.2"/>
    <path d="M8 34c4-6 8-2 12-8s8-4 12-10" stroke="${R}" stroke-width="2" stroke-dasharray="3 3" fill="none" stroke-linecap="round"/>
    <circle cx="8" cy="34" r="2.4" fill="${J}"/><path d="M36 10l-3 3l3 3l3-3z" fill="${R}"/><path d="M33 10l6 6M39 10l-6 6" stroke="${R}" stroke-width="2" stroke-linecap="round"/>`,
  tons: `<path d="M5 12h8" stroke="${R}" stroke-width="3.4" stroke-linecap="round"/><path d="M17 20l8-8" stroke="${G2}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M27 12c2 6 6 6 8 0" stroke="${J}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M37 12l6 8" stroke="${B}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M10 30c3-4 3-4 6 0s3 4 6 0s3-4 6 0s3 4 6 0s3-4 6 0" stroke="${K}" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>
    <circle cx="10" cy="38" r="3" fill="${R}"/><circle cx="20" cy="38" r="3" fill="${G2}"/><circle cx="30" cy="38" r="3" fill="${J}"/><circle cx="40" cy="38" r="3" fill="${B}"/>`,
  livre: `<path d="M24 12c-6-5-14-6-20-5v30c6-1 14 0 20 5c6-5 14-6 20-5V7c-6-1-14 0-20 5z" fill="${W}" stroke="#e1d9c8"/>
    <path d="M24 12v30" stroke="#d6cdb8" stroke-width="1.4"/><path d="M8 13c4 0 9 1 12 3M8 19c4 0 9 1 12 3M8 25c4 0 9 1 12 3M28 16c3-2 8-3 12-3M28 22c3-2 8-3 12-3" stroke="${K}" stroke-width="1.4" opacity=".45" stroke-linecap="round"/>
    <rect x="30" y="27" width="7" height="7" rx="1" fill="${R}"/>`,
  caractere: `<rect x="5" y="5" width="38" height="38" rx="4" fill="#fbf3e2" stroke="#e2cf9f"/><path d="M24 5v38M5 24h38M5 5l38 38M43 5L5 43" stroke="${R}" stroke-width=".8" stroke-dasharray="2 2" opacity=".5"/>
    <path d="M24 10v6M12 18h24M24 18c0 8-5 14-12 18M24 24c3 6 8 10 13 12" stroke="${K}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
  revision: `<path d="M38 18A15 15 0 0 0 10 16" stroke="${J}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M8 8v10h10" stroke="${J}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M10 30a15 15 0 0 0 28 2" stroke="${R}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M40 40V30H30" stroke="${R}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  fiches: `<rect x="12" y="4" width="28" height="34" rx="3" fill="${J}" transform="rotate(8 26 21)"/><rect x="8" y="8" width="28" height="34" rx="3" fill="${W}" stroke="#e1d9c8"/>
    <path d="M14 16h12M14 22h16M14 28h10" stroke="${K}" stroke-width="1.8" stroke-linecap="round" opacity=".5"/><circle cx="29" cy="33" r="4" fill="${R}"/>`,
  amis: `<circle cx="16" cy="15" r="7" fill="${S}"/><path d="M9 13c0-7 14-7 14 0c-3-3-11-3-14 0z" fill="${K}"/>
    <circle cx="32" cy="15" r="7" fill="${S}"/><path d="M25 14c0-8 14-8 14 0c-2-2-5-2-7-1c-2-1-5-1-7 1z" fill="${BR2}"/>
    <path d="M3 42c0-10 6-15 13-15c4 0 7 1 9 4v11z" fill="${R}"/><path d="M45 42c0-10-6-15-13-15c-4 0-7 1-9 4v11z" fill="${J}"/>
    <path d="M18 34c3-2 9-2 12 0" stroke="${S}" stroke-width="4" stroke-linecap="round"/>`,
  jardin: `<path d="M4 44V20c0-3 2-5 5-5h30c3 0 5 2 5 5v24z" fill="#f3eee2" stroke="#d9cfba"/><path d="M2 18l4-6h36l4 6z" fill="${J2}"/>
    <circle cx="24" cy="31" r="10" fill="#a9d18e"/><path d="M14 31a10 10 0 0 1 20 0" fill="#bfe0ef"/><path d="M20 41c0-6 2-9 4-10c2 1 4 4 4 10z" fill="${J}"/><circle cx="24" cy="31" r="10" fill="none" stroke="#b9ad98" stroke-width="1.6"/>`,
  histoires: `<path d="M8 8h22c2 0 4 2 4 4v28c0 2-2 4-4 4H8z" fill="${R}"/><path d="M12 8h22c2 0 4 2 4 4v28c0 2-2 4-4 4H12z" fill="#fbf1dc" stroke="#e2cf9f"/>
    <path d="M17 16h15M17 21h15M17 26h10" stroke="${K}" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>
    <path d="M38 28l6-2l-2 6l-12 12l-4 1l1-4z" fill="${G}"/>`,
  coffre: `<rect x="5" y="20" width="38" height="22" rx="3" fill="${R}"/><path d="M5 20c0-8 6-12 19-12s19 4 19 12z" fill="${R2}"/>
    <path d="M5 20h38M24 8v34M5 30h38" stroke="${G}" stroke-width="2.4"/><rect x="20" y="24" width="8" height="9" rx="1.5" fill="${G}"/><circle cx="24" cy="28" r="1.4" fill="${R2}"/>`,
  cadeau: `<rect x="6" y="18" width="36" height="26" rx="2" fill="${R}"/><rect x="4" y="12" width="40" height="8" rx="2" fill="${R2}"/>
    <path d="M24 12v32" stroke="${G}" stroke-width="5"/><path d="M24 12c-4-8-14-8-12-2c1 3 7 3 12 2zM24 12c4-8 14-8 12-2c-1 3-7 3-12 2z" fill="${G}"/>`,
  etincelles: `<path d="M24 4l3 11l11 3l-11 3l-3 11l-3-11l-11-3l11-3z" fill="${G}"/><path d="M38 30l1.6 5l5 1.6l-5 1.6l-1.6 5l-1.6-5l-5-1.6l5-1.6z" fill="${Y}"/><path d="M10 32l1.2 3.6l3.6 1.2l-3.6 1.2l-1.2 3.6l-1.2-3.6l-3.6-1.2l3.6-1.2z" fill="${PK}"/>`,
  piece: `<circle cx="24" cy="24" r="19" fill="${G}"/><circle cx="24" cy="24" r="15" fill="none" stroke="${G2}" stroke-width="1.6"/><rect x="19" y="19" width="10" height="10" rx="1" fill="${G2}"/>
    <path d="M24 10v4M24 34v4M10 24h4M34 24h4" stroke="${G2}" stroke-width="2" stroke-linecap="round"/>`,
  envoyer: `<path d="M4 22L44 4L32 44l-9-15z" fill="${B}"/><path d="M44 4L23 29l-2 12l-4-14z" fill="${B2}"/><path d="M44 4L4 22l13 5z" fill="#7aa7d6"/>`,
  coller: `<rect x="8" y="8" width="32" height="38" rx="4" fill="${BR}"/><rect x="12" y="12" width="24" height="30" rx="2" fill="${W}"/><rect x="17" y="4" width="14" height="8" rx="2" fill="${GR2}"/>
    <path d="M16 20h16M16 26h16M16 32h10" stroke="${K}" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>`,
  force: `<path d="M24 46c-9 0-15-6-15-14c0-9 8-12 8-22c5 3 7 8 7 12c2-3 2-6 1-10c8 5 13 12 13 20c0 8-6 14-14 14z" fill="${R}"/><path d="M24 46c-5 0-8-4-8-8c0-5 4-7 5-11c3 3 3 6 3 8c2-1 3-3 3-6c3 3 5 6 5 9c0 4-3 8-8 8z" fill="${G}"/>`,
  flamme: `<path d="M24 46c-9 0-15-6-15-14c0-9 8-12 8-22c5 3 7 8 7 12c2-3 2-6 1-10c8 5 13 12 13 20c0 8-6 14-14 14z" fill="${O}"/><path d="M24 46c-5 0-8-4-8-8c0-5 4-7 5-11c3 3 3 6 3 8c2-1 3-3 3-6c3 3 5 6 5 9c0 4-3 8-8 8z" fill="${Y}"/>`,
  medaille1: `<path d="M14 2l6 16h8l6-16h-7l-3 8l-3-8z" fill="${R}"/><circle cx="24" cy="30" r="14" fill="${G}"/><circle cx="24" cy="30" r="10" fill="none" stroke="${G2}" stroke-width="1.6"/><path d="M22 25l3-2v14" stroke="${G2}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  medaille2: `<path d="M14 2l6 16h8l6-16h-7l-3 8l-3-8z" fill="${B}"/><circle cx="24" cy="30" r="14" fill="#d5d8dc"/><circle cx="24" cy="30" r="10" fill="none" stroke="#a4aab2" stroke-width="1.6"/><path d="M20 26c0-4 8-4 8 0c0 3-8 6-8 10h8" stroke="#8a919a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  medaille3: `<path d="M14 2l6 16h8l6-16h-7l-3 8l-3-8z" fill="${J}"/><circle cx="24" cy="30" r="14" fill="#e3a36b"/><circle cx="24" cy="30" r="10" fill="none" stroke="#b8763f" stroke-width="1.6"/><path d="M20 25h7l-4 5c4 0 5 2 5 3.5c0 4-6 5-8 2" stroke="#9a5f2e" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  lettre: `<rect x="4" y="11" width="40" height="28" rx="3" fill="${W}" stroke="#e1d9c8"/><path d="M4 13l20 15l20-15" stroke="#e1d9c8" stroke-width="2" fill="none"/>
    <path d="M24 34s-7-4-7-8c0-2 2-4 4-4c1 0 2 1 3 2c1-1 2-2 3-2c2 0 4 2 4 4c0 4-7 8-7 8z" fill="${R}"/>`,
  photo: `<rect x="4" y="12" width="40" height="28" rx="5" fill="${K}"/><path d="M16 12l3-6h10l3 6z" fill="${K}"/><circle cx="24" cy="26" r="9" fill="#5a6b80"/><circle cx="24" cy="26" r="5.5" fill="${B}"/><circle cx="22" cy="24" r="1.8" fill="${W}" opacity=".7"/><circle cx="37" cy="18" r="2" fill="${R}"/>`,
  epees: `<path d="M8 6l26 26M40 6L14 32" stroke="#c8d0d8" stroke-width="4" stroke-linecap="round"/><path d="M8 6l26 26M40 6L14 32" stroke="${W}" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M30 34l6-6M18 34l-6-6" stroke="${G}" stroke-width="4" stroke-linecap="round"/><path d="M34 36l7 7M14 36l-7 7" stroke="${BR2}" stroke-width="4" stroke-linecap="round"/><circle cx="42" cy="44" r="2.2" fill="${R}"/><circle cx="6" cy="44" r="2.2" fill="${R}"/>`,
  trophee: `<path d="M14 6h20v12c0 7-4 12-10 12s-10-5-10-12z" fill="${G}"/><path d="M14 10H6c0 8 4 12 9 12M34 10h8c0 8-4 12-9 12" stroke="${G}" stroke-width="3" fill="none"/>
    <path d="M21 30h6v6h-6z" fill="${G2}"/><rect x="14" y="36" width="20" height="7" rx="1.5" fill="${R}"/><path d="M24 12l2 4l4 .5l-3 3l1 4l-4-2l-4 2l1-4l-3-3l4-.5z" fill="${Y}"/>`,
  casque: `<path d="M8 30v-6a16 16 0 0 1 32 0v6" stroke="${K}" stroke-width="4" fill="none"/><rect x="4" y="27" width="10" height="16" rx="4" fill="${R}"/><rect x="34" y="27" width="10" height="16" rx="4" fill="${R}"/>`,
  ecrire: `<path d="M36 4l8 8L22 34l-8-8z" fill="${BR}"/><path d="M14 26l8 8c-2 4-6 7-12 8c-3 0-5 0-6 2c0-4 1-8 3-11c2-4 4-6 7-7z" fill="${K}"/>`,
  cible: `<circle cx="22" cy="26" r="18" fill="${R}"/><circle cx="22" cy="26" r="12.5" fill="${W}"/><circle cx="22" cy="26" r="7" fill="${R}"/><circle cx="22" cy="26" r="2.6" fill="${W}"/>
    <path d="M22 26L42 6" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/><path d="M38 4l6 0l-2 4l-4 2z" fill="${G}"/>`,
  son: `<path d="M6 18h8l12-10v32L14 30H6z" fill="${R}"/><path d="M32 16c4 4 4 12 0 16M37 11c7 7 7 19 0 26" stroke="${R}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  ampoule: `<path d="M24 4c-9 0-15 7-15 15c0 6 4 9 6 13h18c2-4 6-7 6-13c0-8-6-15-15-15z" fill="${Y}"/><rect x="16" y="33" width="16" height="5" rx="1.5" fill="${GR}"/><rect x="18" y="39" width="12" height="4" rx="1.5" fill="${GR2}"/>
    <path d="M20 22c0-4 3-7 6-7" stroke="${W}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>`,
  reflexion: `<path d="M6 8c0-2 2-4 4-4h28c2 0 4 2 4 4v22c0 2-2 4-4 4H20l-9 8v-8h-1c-2 0-4-2-4-4z" fill="${O}"/>
    <path d="M19 15c0-3 2-5 5-5s5 2 5 5c0 4-5 4-5 8" stroke="${W}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="24" cy="28" r="2" fill="${W}"/>`,
  pousse: `<path d="M24 44V24" stroke="#5f9a3e" stroke-width="3" stroke-linecap="round"/><path d="M24 26c-2-10-10-14-18-12c2 8 10 13 18 12zM24 22c2-10 10-14 18-12c-2 8-10 13-18 12z" fill="#7bb661"/>
    <path d="M10 44h28" stroke="${BR}" stroke-width="4" stroke-linecap="round"/>`,
  doigt: `<path d="M18 46c-5-3-8-8-8-14v-8c0-2 3-3 4 0v4V8c0-3 5-3 5 0v14l1-4c1-3 5-2 4 1l1-1c1-3 5-2 5 1v1c1-2 5-1 5 2v9c0 8-4 13-9 15z" fill="${S}" stroke="${S2}" stroke-width="1"/>`,
  pluie: `<path d="M12 28c-6 0-9-4-9-8s4-8 9-7c1-6 6-9 12-9c7 0 11 5 12 10c5 0 9 3 9 7s-3 7-8 7z" fill="#cfdbe6"/>
    <path d="M14 34l-3 8M24 34l-3 8M34 34l-3 8" stroke="${B}" stroke-width="3" stroke-linecap="round"/>`,
  puzzle: `<path d="M6 12h12c-2-6 10-6 8 0h12v12c6-2 6 10 0 8v12H26c2-6-10-6-8 0H6V32c-6 2-6-10 0-8z" fill="${J}"/><path d="M6 24h32M22 12v32" stroke="${J2}" stroke-width="1.2" opacity=".6"/>`,
  rouleau: `<rect x="9" y="6" width="30" height="36" fill="#fbf1dc" stroke="#e2cf9f"/><rect x="6" y="3" width="36" height="5" rx="2.5" fill="${BR}"/><rect x="6" y="40" width="36" height="5" rx="2.5" fill="${BR}"/>
    <path d="M24 12v8M17 20h14M24 20c0 6-4 11-9 14M24 26c2 4 5 7 9 8" stroke="${K}" stroke-width="2.6" fill="none" stroke-linecap="round"/><rect x="30" y="30" width="5" height="5" fill="${R}"/>`,
  flocon: `${[0, 60, 120].map(a => `<g transform="rotate(${a} 24 24)"><path d="M24 4v40M24 10l-5-5M24 10l5-5M24 38l-5 5M24 38l5 5" stroke="#7fb2d6" stroke-width="3" stroke-linecap="round" fill="none"/></g>`).join('')}<circle cx="24" cy="24" r="3" fill="${W}" stroke="#7fb2d6" stroke-width="2"/>`,
  chrysantheme: `${Array.from({ length: 14 }, (_, i) => `<ellipse cx="24" cy="12" rx="3" ry="9" fill="${i % 2 ? Y : G}" transform="rotate(${i * 360 / 14} 24 22)"/>`).join('')}
    <circle cx="24" cy="22" r="5" fill="${O}"/><path d="M24 34v12M24 40c-4-2-8-1-10 2c4 1 7 0 10-2" stroke="${J}" stroke-width="2" fill="${J}"/>`,
  saule: `<path d="M6 4c10 2 22 2 36 0" stroke="${BR2}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    ${[10, 18, 26, 34, 40].map((x, i) => `<path d="M${x} 4c-2 12 2 24 ${i % 2 ? 4 : -2} 36" stroke="#7bb661" stroke-width="1.6" fill="none"/>${[12, 20, 28, 36].map(y => `<ellipse cx="${x + (y - 4) / 12 * (i % 2 ? 1.2 : -0.6)}" cy="${y}" rx="1.6" ry="3.6" fill="#8cc07a" transform="rotate(${i % 2 ? 20 : -20} ${x} ${y})"/>`).join('')}`).join('')}`,
  bol: `<path d="M5 20h38c0 12-8 20-19 20S5 32 5 20z" fill="#5a7fa8"/><ellipse cx="24" cy="20" rx="19" ry="4.6" fill="#efd9b4"/>`,
  avion: `<path d="M44 6c-2-2-6-1-9 2l-8 8L9 11l-4 4l14 8l-7 7l-5-1l-3 3l7 4l4 7l3-3l-1-5l7-7l8 14l4-4l-5-18l8-8c3-3 4-7 2-9z" fill="${B}"/><path d="M44 6c-2-2-6-1-9 2l-8 8l3 3l9-9c3-3 6-3 5-4z" fill="${W}" opacity=".35"/><circle cx="36" cy="12" r="1.6" fill="${W}"/>`,
  valise: `<rect x="17" y="5" width="14" height="8" rx="3" fill="none" stroke="${BR2}" stroke-width="3"/><rect x="5" y="12" width="38" height="30" rx="5" fill="${R}"/>
    <path d="M5 22h38" stroke="${R2}" stroke-width="2"/><path d="M14 12v30M34 12v30" stroke="${G}" stroke-width="3"/>
    <circle cx="24" cy="31" r="5" fill="${G}"/><path d="M21 31h6M24 28v6" stroke="${R2}" stroke-width="1.4"/><circle cx="12" cy="44" r="2" fill="${K}"/><circle cx="36" cy="44" r="2" fill="${K}"/>`,
  chrono: `<circle cx="24" cy="27" r="17" fill="${W}" stroke="${R}" stroke-width="4"/><rect x="20" y="3" width="8" height="5" rx="1.5" fill="${R}"/><path d="M24 8v3M37 13l3-3" stroke="${R}" stroke-width="3" stroke-linecap="round"/>
    <path d="M24 27V16" stroke="${K}" stroke-width="3" stroke-linecap="round"/><path d="M24 27l7 5" stroke="${G2}" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="27" r="2.4" fill="${K}"/>`,
  etoile: `<path d="M24 4l6 13l14 2l-10 10l3 14l-13-7l-13 7l3-14L4 19l14-2z" fill="${G}"/><path d="M24 12l3 7l7 1" stroke="${W}" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>`,
  soleil: `${Array.from({ length: 8 }, (_, i) => `<path d="M24 2v6" stroke="${O}" stroke-width="3" stroke-linecap="round" transform="rotate(${i * 45} 24 24)"/>`).join('')}<circle cx="24" cy="24" r="12" fill="${Y}"/><circle cx="24" cy="24" r="12" fill="none" stroke="${O}" stroke-width="2"/>`,
  lune: `<path d="M30 6c-11 2-18 11-16 22c2 10 12 16 22 14c-12-3-17-18-6-36z" fill="${Y}"/><circle cx="36" cy="12" r="1.6" fill="${Y}"/><circle cx="40" cy="22" r="1.2" fill="${Y}"/>`,
  sourire: `<circle cx="24" cy="24" r="20" fill="${Y}"/>${eye(17, 20, 2.6)}${eye(31, 20, 2.6)}<path d="M14 28c3 7 17 7 20 0" stroke="${K}" stroke-width="2.6" fill="none" stroke-linecap="round"/>${cheeks(12, 36, 28, O)}`,
  fete: `<path d="M6 44l8-26l18 18z" fill="${R}"/><path d="M10 31l7 7M12 24l12 12" stroke="${G}" stroke-width="2"/>
    <path d="M26 14c2-5 6-6 9-4M34 22c5-1 8 1 9 5M30 6l1-4M40 14l4-2" stroke="${J}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="22" cy="8" r="2" fill="${G}"/><circle cx="42" cy="34" r="2" fill="${PK}"/><circle cx="38" cy="6" r="1.6" fill="${B}"/>`,

  /* ----- Jeu de rôle : décors et personnages ----- */
  hotel: `<rect x="8" y="10" width="32" height="34" fill="#f3e6cc"/><path d="M4 12q20-8 40 0l-2 2H6z" fill="${R}"/>
    ${[14, 22, 30].map(x => [18, 26].map(y => `<rect x="${x}" y="${y}" width="5" height="5" fill="${B}"/>`).join('')).join('')}
    <rect x="20" y="34" width="8" height="10" fill="${R2}"/><rect x="16" y="5" width="16" height="5" rx="1" fill="${G}"/><path d="M19 7.5h10" stroke="${R2}" stroke-width="1.4"/>`,
  panier: `<path d="M6 22h36l-4 20H10z" fill="#c99a5a"/><path d="M8 28h32M9 34h30M10 22l2 20M18 22l1 20M26 22v20M34 22l-1 20" stroke="#a8783c" stroke-width="1.2"/>
    <path d="M12 22c0-14 24-14 24 0" stroke="#a8783c" stroke-width="2.4" fill="none"/>
    <circle cx="16" cy="19" r="5" fill="${R}"/><circle cx="25" cy="17" r="5.5" fill="${O}"/><circle cx="33" cy="19" r="4.6" fill="#9ccc65"/><path d="M25 11l2-3" stroke="${J}" stroke-width="1.6"/>`,
  taxi: `<path d="M6 30l4-10c1-3 3-4 6-4h16c3 0 5 1 6 4l4 10v8H6z" fill="${Y}"/><path d="M6 30h36" stroke="${G2}" stroke-width="1.4"/>
    <path d="M12 24l3-6h18l3 6z" fill="#bcd7ea"/><path d="M24 18v6" stroke="${Y}" stroke-width="1.6"/><rect x="19" y="11" width="10" height="5" rx="1" fill="${R}"/>
    <rect x="6" y="31" width="36" height="4" fill="#3b6fb5"/><circle cx="14" cy="39" r="4.5" fill="${K}"/><circle cx="34" cy="39" r="4.5" fill="${K}"/><circle cx="14" cy="39" r="1.8" fill="${GR}"/><circle cx="34" cy="39" r="1.8" fill="${GR}"/>`,
  encens: `<path d="M8 27h32v4H8z" fill="${G2}"/><path d="M10 31h28l-3 9H13z" fill="${BR}"/><path d="M14 40l-2 5M34 40l2 5" stroke="${BR2}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M16 35h16" stroke="${G}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M19 27V15M24 27V11M29 27V15" stroke="${R2}" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="19" cy="14.5" r="1.5" fill="${O}"/><circle cx="24" cy="10.5" r="1.5" fill="${O}"/><circle cx="29" cy="14.5" r="1.5" fill="${O}"/>
    <path d="M24 9c-3-2 2-4-1-7M19 13c-2-2 1-3-1-6M29 13c2-2-1-3 1-6" stroke="${GR}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".85"/>`,
  fudai: `<path d="M13 18c-5 6-7 14-5 20c2 5 8 7 16 7s14-2 16-7c2-6 0-14-5-20z" fill="${R}"/>
    <path d="M15 18c2-5 5-7 9-7s7 2 9 7z" fill="${R2}"/><path d="M14 18c6 2.5 14 2.5 20 0" stroke="${G}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M24 19l-4 6M24 19l4 6" stroke="${G}" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="18" y="26" width="12" height="12" rx="1" transform="rotate(45 24 32)" fill="${G}"/>
    <path d="M21 29.5h6M24 27.5v9M21 32.5h6M22 35.5h4" stroke="${R2}" stroke-width="1.3" stroke-linecap="round"/>
    <ellipse cx="17" cy="30" rx="2.5" ry="5" fill="${W}" opacity=".15"/>`,
  receptionniste: person({ hair: K, style: 'bun', outfit: '#3d5a80', collar: W, extra: `<rect x="28" y="40" width="7" height="3" rx="1" fill="${G}"/>` }),
  marchand: person({ hair: K, style: 'straw', skin: '#f0c49c', outfit: '#5f8f45', collar: '#e9dcc0' }),
  serveur: person({ hair: K, style: 'chef', outfit: W, collar: R, extra: `<path d="M20 36l4 3l4-3" stroke="${R}" stroke-width="2" fill="none"/>` }),
  chauffeur: person({ hair: '#3d5a80', style: 'cap', outfit: '#6b7a8f', collar: W, extra: `<path d="M17 28c2 4 12 4 14 0c-2 2-12 2-14 0z" fill="${K}" opacity=".7"/>` }),
  mamie: person({ hair: '#cfcac2', style: 'bun', outfit: '#9b4a6b', collar: '#f3d9e3', extra: `<circle cx="20" cy="22" r="3" fill="none" stroke="${K}" stroke-width="1"/><circle cx="28" cy="22" r="3" fill="none" stroke="${K}" stroke-width="1"/><path d="M23 22h2" stroke="${K}" stroke-width="1"/>` }),
  guichetiere: person({ hair: K, style: 'long', outfit: B2, collar: W, extra: `<path d="M13.5 15c3-6 18-6 21 0z" fill="${B2}"/><rect x="13" y="13.5" width="22" height="2.6" rx="1.3" fill="${R}"/>` }),
};

// SVG prêt à insérer, à la taille du texte (1em)
export function art(id, cls = '', label = '') {
  const body = ART[id] || ART.lanterne;
  return `<svg class="art ${cls}" viewBox="0 0 48 48" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;
}

// Image (data URL) pour les dessins sur canvas
export const artURL = (id, size = 256) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 48 48">${ART[id] || ART.lanterne}</svg>`)}`;
