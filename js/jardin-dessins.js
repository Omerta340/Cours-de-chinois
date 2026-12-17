// Le jardin du lettré, dessiné en couleurs vives : un long rouleau de 1600 × 240 en quatre zones
// (bosquet de bambous, étang, pavillon sous la montagne). Tout est en SVG : net à toutes les tailles, sans image à charger.
// Chaque élément est dessiné autour de son point d'ancrage (le pied, au sol) puis placé dans le rouleau.

export const W = 1600, H = 240;
// La scène s'étend au-dessus du cadre d'origine (0 à H) pour le ciel, et devant lui pour le premier plan
export const Y0 = -120, Y1 = 360;
export const ZONES = [0, 400, 800, 1200]; // début de chaque zone
export const ZONE_CENTERS = [190, 560, 1000, 1400]; // ce qu'on montre en arrivant sur chaque zone

const f = n => +n.toFixed(2);
const qb = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
export const at = (x, y, body, k = 1, rot = 0) => `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''}${k !== 1 ? ` scale(${k})` : ''}">${body}</g>`;
const flip = body => `<g transform="scale(-1 1)">${body}</g>`;
// Animations SMIL (balancement, ondulation) : rien quand l'iPhone demande de réduire les animations
const calme = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches || (typeof document === 'object' && document.documentElement.classList.contains('calme'));
const smil = (attr, values, dur) => (calme() ? '' : `<animate attributeName="${attr}" values="${values}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keySplines="${Array(values.split(';').length - 1).fill('.45 0 .55 1').join(';')}"/>`);
export const tourne = (values, dur) => (calme() ? '' : `<animateTransform attributeName="transform" type="rotate" values="${values}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keySplines="${Array(values.split(';').length - 1).fill('.45 0 .55 1').join(';')}"/>`);
// Le coup de vent du décor (12 s, comme le linge et les arbres) : calme, il se lève, souffle, retombe
export const vent = (x, y, a) => (calme() ? '' : `<animateTransform attributeName="transform" type="rotate" values="${[0, 0.15, 0.55, 1, 0.6, 0.85, 0.3, -0.25, 0, 0].map(k => `${f(-k * a)} ${x} ${y}`).join(';')}" keyTimes="0;.2;.32;.42;.5;.58;.68;.78;.88;1" dur="12s" repeatCount="indefinite" calcMode="spline" keySplines="${Array(9).fill('.45 0 .55 1').join(';')}"/>`);
function rnd(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

/* ---------- Dégradés (posés une seule fois dans la page, voir jardin.js) ---------- */

const lin = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a !== 1 ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const rad = (id, stops) => `<radialGradient id="${id}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const SKY = {
  aube: ['#8fb3e8', '#f7c6c9', '#ffe6c4'], jour: ['#5fbdf0', '#b8e6fb', '#fff1d2'],
  soir: ['#6a6fc9', '#f59a7a', '#ffd38a'], nuit: ['#0b1433', '#1f3366', '#36528a'],
};
const GROUND = {
  printemps: ['#a8e070', '#70c250', '#4fa645'], ete: ['#90d65a', '#5cb646', '#3f9a3e'],
  automne: ['#e3d27a', '#c4b453', '#9a8f3c'], hiver: ['#ffffff', '#eaf2f9', '#cfdeec'],
};
// Le haut du ciel (plus profond) et le bas du premier plan (plus sombre, tout près de nous)
const ZENITH = { aube: '#7a9cdc', jour: '#3aa3e6', soir: '#4d53b2', nuit: '#060c26' };
const AVANT = { printemps: '#3b8e3a', ete: '#2e8135', automne: '#847a30', hiver: '#bccfe2' };
const HILLS = { printemps: ['#8ad66c', '#56ad4f'], ete: ['#6cc552', '#3f9a45'], automne: ['#e8b85e', '#bd8a3e'], hiver: ['#f6fafd', '#d2dfeb'] };
const VOILE = { aube: '#f6dde8', jour: '#e4f2fb', soir: '#ffd9b8', nuit: '#3a4a7a' }; // l'air qui pâlit le lointain
// Matières : grain du papier, herbe, vaguelettes, tuiles, veines du bois (motifs répétés, très légers)
const MOTIFS = (() => {
  let x = 7;
  const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
  let grain = '';
  for (let i = 0; i < 70; i++) grain += `<circle cx="${(r() * 90).toFixed(1)}" cy="${(r() * 90).toFixed(1)}" r="${(0.3 + r() * 0.6).toFixed(2)}" fill="${i % 2 ? '#3b2a1a' : '#fff'}" opacity="${(i % 2 ? 0.05 + r() * 0.06 : 0.07 + r() * 0.08).toFixed(2)}"/>`;
  const motif = (id, w, h, body) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern>`;
  return motif('gv-m-grain', 90, 90, grain)
    + motif('gv-m-herbe', 26, 16, '<path d="M3 16l1-5M8 16l-1-6M14 9l1-5M19 9l-1-4M23 16l1-5" stroke="#1d5a2a" stroke-opacity=".2" stroke-width=".7" stroke-linecap="round" fill="none"/>')
    + motif('gv-m-vagues', 40, 12, '<path d="M0 6q5-2.4 10 0t10 0t10 0t10 0" stroke="#fff" stroke-opacity=".28" stroke-width=".6" fill="none"/>')
    + motif('gv-m-tuiles', 4, 6, '<path d="M0 0v6" stroke="#000" stroke-opacity=".2" stroke-width=".7"/><path d="M0 6q2-1.6 4 0" stroke="#fff" stroke-opacity=".2" stroke-width=".5" fill="none"/>')
    + motif('gv-m-bois', 30, 5, '<path d="M0 1.5h11q3 .8 6 0h13M0 4h30" stroke="#3a1a10" stroke-opacity=".18" stroke-width=".45" fill="none"/>');
})();
export const DEFS = `<defs>
  ${Object.entries(SKY).map(([k, [a, b, c]]) => lin(`gv-ciel-${k}`, [[0, a], [0.55, b], [1, c]])).join('')}
  ${Object.entries(GROUND).map(([k, [a, b, c]]) => lin(`gv-sol-${k}`, [[0, a], [0.5, b], [1, c]])).join('')}
  ${Object.entries(ZENITH).map(([k, c]) => lin(`gv-zenith-${k}`, [[0, c], [1, SKY[k][0]]])).join('')}
  ${Object.entries(AVANT).map(([k, c]) => lin(`gv-avant-${k}`, [[0, GROUND[k][2]], [1, c]])).join('')}
  ${Object.entries(HILLS).map(([k, [a, b]]) => lin(`gv-col-${k}`, [[0, a], [1, b]])).join('')}
  ${rad('gv-soleil', [[0, '#fffbe6'], [0.35, '#fff2b0', 0.9], [1, '#ffe08a', 0]])}
  ${rad('gv-lune', [[0, '#ffffff', 0.9], [0.4, '#dfe8ff', 0.5], [1, '#dfe8ff', 0]])}
  ${rad('gv-lueur', [[0, '#ffd27a', 0.9], [1, '#ffd27a', 0]])}${rad('gv-brume-r', [[0, '#fff', 0.9], [0.6, '#fff', 0.5], [1, '#fff', 0]])}
  ${lin('gv-mont-loin', [[0, '#9aa8ea'], [1, '#d6def6']])}
  ${lin('gv-mont-moy', [[0, '#6fb2d6'], [1, '#b6e0e6']])}
  ${lin('gv-mont-haut', [[0, '#7d93d8'], [0.6, '#a9bde8'], [1, '#d3e0f4']])}
  ${lin('gv-brume', [[0, '#fff', 0], [0.5, '#fff', 0.75], [1, '#fff', 0]])}
  ${lin('gv-eau', [[0, '#a6eef0'], [0.45, '#4cc3dc'], [1, '#1c86bd']])}
  ${lin('gv-glace', [[0, '#eefaff'], [0.5, '#bfe3f1'], [1, '#8cc2dc']])}
  ${lin('gv-rouge', [[0, '#ff6a45'], [1, '#c7302a']])}
  ${lin('gv-lotus', [[0, '#f0508e'], [0.45, '#ff9cc2'], [1, '#fff0f5']])}
  ${lin('gv-feuille', [[0, '#7ed36a'], [1, '#2f9a52']], 1, 1)}
  ${lin('gv-pierre', [[0, '#f1e7d6'], [1, '#b6a68c']], 1, 1)}
  ${lin('gv-roche', [[0, '#c9d3dc'], [1, '#7f8ea0']], 1, 1)}
  ${lin('gv-bambou', [[0, '#93dc6c'], [0.5, '#5cba4f'], [1, '#3d9a43']], 1, 0)}
  ${lin('gv-bois', [[0, '#a8703f'], [1, '#6e4020']], 1, 0)}
  ${lin('gv-tuile', [[0, '#2a8f86'], [1, '#155c57']])}
  ${lin('gv-or', [[0, '#ffe07a'], [1, '#e9a92c']])}
  ${lin('gv-blanc', [[0, '#ffffff'], [1, '#dde9f1']])}
  ${lin('gv-mur', [[0, '#fffaf0'], [1, '#e9dfcd']])}
  ${lin('gv-bleu', [[0, '#26c6f0'], [1, '#1667c9']], 1, 0)}
  ${lin('gv-pin', [[0, '#4cb878'], [1, '#22764a']])}
  ${rad('gv-ombre', [[0, '#1d4b2a', 0.35], [1, '#1d4b2a', 0]])}
  ${rad('gv-ombre-eau', [[0, '#0b4f7a', 0.35], [1, '#0b4f7a', 0]])}
  ${Object.entries(VOILE).map(([k, c]) => lin(`gv-air-${k}`, [[0, c, 0], [0.65, c, 0.55], [1, c, 0]])).join('')}
  ${rad('gv-contrejour-soir', [[0, '#ffc46b', 0.5], [0.45, '#ff9a4a', 0.16], [1, '#ff9a4a', 0]])}
  ${rad('gv-contrejour-aube', [[0, '#ffd6e0', 0.42], [1, '#ffd6e0', 0]])}
  ${lin('gv-volume', [[0, '#fff', 0.14], [0.45, '#fff', 0], [0.8, '#000', 0], [1, '#1a1208', 0.18]])}
  ${MOTIFS}
</defs>`;

/* ---------- Le fond : ciel, montagnes, collines, sol, étang ---------- */

const POND = 'M448 190C448 168 480 152 512 150C524 149 532 153 540 152C560 140 620 136 644 150C652 154 662 151 676 148C716 144 762 162 760 190C758 216 718 230 650 232C590 234 520 234 484 224C460 216 448 206 448 190Z';
const BASSIN = 'M1376 213C1376 197 1410 192 1452 192C1500 192 1530 199 1530 213C1530 228 1496 235 1452 235C1406 235 1376 228 1376 213Z';
// Les poissons nagent dans l'étang ou dans le bassin du ruisseau (on peut les y déplacer)
export const POND_CLIP = `<clipPath id="gv-bassin"><path d="${POND}${BASSIN.replace('M', ' M')}"/></clipPath>`;
const SOL = 'M0 130C150 121 300 124 450 124C650 121 850 123 1000 125C1080 126 1150 128 1200 128C1300 128 1450 126 1600 127V240H0Z';
const RUISSEAU = 'M1462 128C1454 146 1474 160 1454 176C1444 184 1434 190 1428 196L1470 196C1476 188 1482 180 1486 170C1494 156 1472 146 1472 128Z';

const glisse = (x, k) => `--a:${f(-(x + 70) / k)}px;--b:${f((W + 200 - x) / k)}px;--delay:-${f(300 * (x + 70) / (W + 270))}s`;
const nuage = (x, y, k, night) => at(x, y, `<g class="gd-cloud" style="${glisse(x, k)}"><g fill="#fff" opacity="${night ? 0.16 : 0.95}"><circle cx="-12" cy="0" r="7"/><circle cx="-3" cy="-5" r="9"/><circle cx="8" cy="-3" r="8"/><circle cx="16" cy="1" r="5.5"/><rect x="-19" y="0" width="40" height="6" rx="3"/></g>
  <path d="M-19 4h40" stroke="${night ? '#5a6e9a' : '#d6ecfa'}" stroke-width="3" stroke-linecap="round" opacity="${night ? 0.3 : 1}"/></g>`, k);
const hirondelle = (x, y, k) => at(x, y, '<path class="gd-flap" d="M-5 0q2.5-2.4 5 0q2.5-2.4 5 0" fill="none" stroke="#2c3b5a" stroke-width="1.1" stroke-linecap="round"/>', k);

const NUAGES = [[80, 32, 1], [250, 20, 0.8], [470, 34, 0.9], [690, 22, 0.75], [880, 52, 0.7], [1150, 30, 0.85], [1330, 22, 0.8], [1560, 40, 0.9]];
// L'ombre d'un nuage sur deux glisse au sol, au même pas que lui (le remplissage est sur le groupe : les règles d'ombre ne la touchent pas)
export const ombresNuages = (time, weather) => time !== 'jour' || weather === 'pluie' ? '' : `<g fill="url(#gv-ombre)" pointer-events="none">${NUAGES.filter((_, i) => i % 2 === 0).map(([x, , k], i) => at(x, 158 + i * 21, `<g class="gd-cloud" style="${glisse(x, k)}"><ellipse rx="72" ry="14"/></g>`, k)).join('')}</g>`;

// Feuilles mortes que le vent fait tourbillonner au ras du sol (automne)
export function feuillesSol(season, w, y0, y1) {
  if (season !== 'automne') return '';
  const r = rnd(w);
  let s = '';
  for (let i = 0; i < 9; i++) s += `<g transform="translate(${f(r() * w * 0.85)} ${f(y0 + r() * (y1 - y0))})"><path class="gd-tourbillon" d="M0-3.6q3.6 2.4 0 7.2q-3.6-4.8 0-7.2z" fill="${['#f0a43a', '#e0502e', '#c9782a'][i % 3]}" style="--d:${f(9 + r() * 6)}s;--delay:-${f(r() * 15)}s;--dx:${f(70 + r() * 90)}px"/></g>`;
  return `<g pointer-events="none">${s}</g>`;
}

// Brume de chaleur au ras du sol (été, plein jour) ; rosée, brouillard d'automne ; vapeur qui monte de l'étang à l'aube
export function vapeurs(season, time, weather) {
  if (weather === 'pluie') return '';
  const r = rnd(7);
  let s = '';
  if (season === 'ete' && time === 'jour') for (let i = 0; i < 14; i++) s += `<path class="gd-chaleur" d="M${f(40 + r() * 1520)} ${f(206 + r() * 30)}q2-4 0-8t0-8t0-8" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" style="--d:${f(2.6 + r() * 1.6)}s;--delay:-${f(r() * 4)}s"/>`;
  // Rosée (givre l'hiver) qui brille sur l'herbe à l'aube
  if (time === 'aube') for (let i = 0; i < 46; i++) { const y = 140 + r() * 96; s += `<rect class="gd-paillette" x="${f(r() * W)}" y="${f(y)}" width="${f(1.6 + r() * 2)}" height="1.1" rx=".5" fill="#fff" style="--d:${f(1.2 + r() * 2)}s;--delay:-${f(r() * 3)}s;--o:${f(0.7 + r() * 0.3)}"/>`; }
  // Brouillard d'automne qui traîne au ras du sol, le matin et le soir
  if (season === 'automne' && (time === 'aube' || time === 'soir')) for (let i = 0; i < 6; i++) s += `<ellipse class="gd-brouillard" cx="${f(r() * W)}" cy="${f(168 + r() * 60)}" rx="${f(160 + r() * 120)}" ry="${f(9 + r() * 6)}" fill="url(#gv-brume-r)" style="--d:${f(26 + r() * 14)}s;--delay:-${f(r() * 30)}s"/>`;
  if (time === 'aube' && season !== 'hiver') for (let i = 0; i < 7; i++) s += `<ellipse class="gd-vapeur" cx="${f(490 + r() * 240)}" cy="${f(176 + r() * 40)}" rx="${f(26 + r() * 20)}" ry="${f(5 + r() * 3)}" fill="url(#gv-brume-r)" style="--d:${f(9 + r() * 5)}s;--delay:-${f(r() * 12)}s"/>`;
  return s && `<g pointer-events="none">${s}</g>`;
}

export function sky(time) {
  const night = time === 'nuit';
  const astre = night
    ? `<circle class="gd-halo" cx="1080" cy="40" r="34" fill="url(#gv-lune)"/><circle cx="1080" cy="40" r="11" fill="#fdf8e6"/><circle cx="1076" cy="37" r="2.4" fill="#e8e0c4"/><circle cx="1084" cy="44" r="1.6" fill="#e8e0c4"/>`
    : time === 'soir' ? `<circle class="gd-halo" cx="1110" cy="96" r="44" fill="url(#gv-soleil)"/><circle cx="1110" cy="96" r="13" fill="#ffd98a"/>`
    : time === 'aube' ? `<circle class="gd-halo" cx="120" cy="92" r="40" fill="url(#gv-soleil)"/><circle cx="120" cy="92" r="12" fill="#fff0c8"/>`
    : `<circle class="gd-halo" cx="1060" cy="36" r="34" fill="url(#gv-soleil)"/><circle cx="1060" cy="36" r="11" fill="#fff8d8"/>`;
  return `<rect width="${W}" height="${H}" fill="url(#gv-ciel-${time})"/>${astre}
    ${NUAGES.map(([x, y, k]) => nuage(x, y, k, night)).join('')}
    ${night ? '' : `<g class="gd-swallows">${hirondelle(638, 42, 1)}${hirondelle(652, 50, 0.8)}${hirondelle(626, 54, 0.7)}</g>`}`;
}

// La mini-carte : le jardin en entier, en à-plats, sans rien qui bouge (étirée à la taille du bandeau)
export const carteFond = (season, time) => `<svg viewBox="0 ${Y0} ${W} ${Y1 - Y0}" preserveAspectRatio="none" aria-hidden="true">
  <rect y="${Y0}" width="${W}" height="${1 - Y0}" fill="url(#gv-zenith-${time})"/><rect width="${W}" height="${H}" fill="url(#gv-ciel-${time})"/>
  <path d="${LOIN}" fill="url(#gv-mont-loin)"/><path d="${CRETE}V140H0Z" fill="url(#gv-col-${season})"/><path d="${SOL}" fill="url(#gv-sol-${season})"/>
  <rect y="238" width="${W}" height="${Y1 - 238}" fill="url(#gv-avant-${season})"/>
  ${[POND, BASSIN, RUISSEAU].map(d => `<path d="${d}" fill="url(#gv-${season === 'hiver' ? 'glace' : 'eau'})"/>`).join('')}${time === 'nuit' ? `<rect y="${Y0}" width="${W}" height="${Y1 - Y0}" fill="#0d1640" opacity=".42"/>` : ''}</svg>`;

// Le haut du ciel, au-dessus du cadre d'origine : plus profond, avec des nuages plus hauts
const NUAGES_HAUT = [[170, -72, 1.1], [520, -36, 0.9], [930, -92, 1.2], [1290, -54, 1], [1540, -100, 0.85]];
export const cielHaut = time => `<rect y="${Y0}" width="${W}" height="${1 - Y0}" fill="url(#gv-zenith-${time})"/>${NUAGES_HAUT.map(([x, y, k]) => nuage(x, y, k, time === 'nuit')).join('')}`;

// Montagnes du fond (exportées pour les décors des villes, qui peuvent les recolorer)
export const LOIN = 'M0 112V80C30 70 50 58 75 56C95 55 110 66 130 64C150 62 165 48 190 46C215 44 230 60 250 66C270 72 290 60 310 56C335 52 350 62 380 68C410 74 430 60 455 50C470 44 488 46 500 56C512 66 530 70 545 66C560 62 572 48 590 40C608 32 622 44 636 56C650 68 666 66 682 60C698 54 712 58 730 62C760 68 790 50 820 40C840 34 860 30 880 26C905 20 925 30 945 18C965 6 990 14 1010 30C1030 46 1050 40 1075 30C1100 20 1130 28 1150 40C1170 52 1190 50 1200 48C1230 44 1250 30 1280 34C1310 38 1330 52 1360 50C1390 48 1410 30 1440 28C1470 26 1490 44 1520 50C1550 56 1580 46 1600 44V112Z';
export const loin = snow => `<path d="${LOIN}" fill="url(#gv-mont-loin)"/>${snow ? '<path d="M935 24l10-6l12 8l-7 1l-5 4l-4-4zM862 30l18-4l10 5l-8 2l-6 3l-6-3zM583 44l7-4l8 6l-5 0l-3 3l-3-3z" fill="#fff" opacity=".9"/>' : ''}`;
export function far(season, d = null) {
  const snow = season === 'hiver';
  return `${d?.range ?? loin(snow)}
    <path d="M820 116V70C850 60 880 50 905 46C930 42 950 56 975 54C1000 52 1020 36 1050 36C1080 36 1100 52 1125 60C1150 68 1175 62 1200 64C1225 66 1250 84 1270 116Z" fill="url(#gv-mont-haut)" opacity=".92"/>
    <path d="M0 112V92C30 84 50 76 75 80C100 84 115 92 140 88C165 84 180 72 205 74C230 76 245 88 270 90C295 92 315 80 340 78C365 76 385 86 400 88C430 84 450 76 475 80C500 84 515 92 540 88C565 84 580 72 605 74C630 76 645 88 670 90C695 92 715 80 740 78C765 76 785 86 800 88C830 84 860 82 890 86C920 90 950 92 980 88C1020 82 1060 84 1100 88C1140 92 1170 90 1200 86C1240 82 1280 88 1320 90C1360 92 1400 84 1440 86C1500 90 1550 88 1600 84V118Z" fill="url(#gv-mont-moy)"/>
    ${d?.marks ?? ''}
    <rect y="88" width="${W}" height="34" fill="url(#gv-brume)"/>
    <path d="M900 132C930 100 950 70 985 52C1010 40 1030 30 1052 30C1074 30 1090 46 1112 60C1140 78 1170 96 1200 104C1220 110 1235 122 1245 136Z" fill="${snow ? '#e8eef6' : '#5aa88a'}"/>
    <path d="M985 52C1010 40 1030 30 1052 30C1060 30 1066 32 1072 36C1050 40 1030 54 1012 72C1000 84 990 100 980 118L952 120C960 96 970 70 985 52Z" fill="${snow ? '#ffffff' : '#7cc4a0'}" opacity=".8"/>
    <path d="M1060 34c-4 20-14 40-18 70M1100 56c-6 18-10 34-10 60" stroke="${snow ? '#c9d6e2' : '#3f8a6e'}" stroke-width="2" fill="none" opacity=".5"/>
    ${pics(snow)}
    ${[[1000, 70], [1018, 56], [1120, 74], [1140, 86], [1160, 96]].map(([x, y]) => `<path d="M${x} ${y}l-4 8h8z M${x} ${y + 4}l-5 9h10z" fill="${snow ? '#b9cddd' : '#2f7a5a'}"/>`).join('')}
    ${d?.front ?? ''}`;
}

// Zone 4 : pics de roche à la chinoise, d'où descend le ruisseau (la cascade s'y plante)
function pics(snow) {
  const c = snow ? ['#dfe7ef', '#ffffff', '#b9cddd'] : ['#5f9e86', '#8cc8a8', '#3f7a64'];
  const pic = (d, light) => `<path d="${d}" fill="${c[0]}"/><path d="${light}" fill="${c[1]}" opacity=".7"/>`;
  return pic('M1372 132C1376 104 1382 74 1396 56C1404 46 1414 48 1418 62C1422 80 1424 104 1430 132Z', 'M1396 56C1404 46 1414 48 1418 62C1408 60 1400 70 1394 90C1390 104 1388 118 1386 132H1378C1380 104 1386 74 1396 56Z')
    + pic('M1430 132C1436 96 1444 58 1458 38C1468 24 1484 22 1490 36C1498 54 1500 90 1512 132Z', 'M1458 38C1468 24 1484 22 1490 36C1478 34 1468 46 1462 66C1456 86 1452 110 1450 132H1440C1444 96 1448 60 1458 38Z')
    + pic('M1506 132C1512 108 1520 86 1534 74C1544 66 1556 70 1560 84C1566 100 1570 118 1574 132Z', 'M1534 74C1544 66 1556 70 1560 84C1550 82 1542 90 1538 104C1534 116 1532 124 1530 132H1520C1524 108 1528 86 1534 74Z')
    + [[1398, 54], [1416, 62], [1484, 30], [1494, 46], [1546, 70]].map(([x, y]) => `<path d="M${x} ${y}l-3 6h6z M${x} ${y + 3}l-4 7h8z" fill="${c[2]}"/>`).join('');
}

const arbreRond = (x, y, r, season, dark = false) => {
  const c = { printemps: ['#4fae5a', '#86d47a'], ete: ['#2f8f4c', '#5cbf6a'], automne: ['#d98a2e', '#f4b64a'], hiver: ['#c9d6e2', '#ffffff'] }[season];
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${dark ? c[0] : c[0]}"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.55)}" fill="${c[1]}" opacity=".9"/>`;
};
const haie = (x, y, w, season) => {
  const c = { printemps: ['#3f9a4c', '#6cc455'], ete: ['#2f8a45', '#4fae4c'], automne: ['#b8702e', '#e0a040'], hiver: ['#cfdbe6', '#ffffff'] }[season];
  let s = `<ellipse cx="${x}" cy="${y + 2}" rx="${w * 0.55}" ry="3" fill="url(#gv-ombre)"/>`;
  s += `<g class="gd-buisson" style="--delay:-${f(x / 90)}s">`;
  for (let i = 0; i < w / 8; i++) { const cx = x - w / 2 + 4 + i * 8; s += `<circle cx="${cx}" cy="${y - 5}" r="7" fill="${c[0]}"/><circle cx="${cx - 2}" cy="${y - 8}" r="3.6" fill="${c[1]}"/>`; }
  return s + '</g>';
};
const CRETE = 'M0 125C40 108 80 104 120 112C160 120 190 106 230 104C270 102 300 114 340 110C370 107 390 104 420 108C460 112 500 104 540 110C580 116 600 106 640 104C680 102 710 114 740 110C770 107 790 104 820 108C860 112 900 118 940 114C980 110 1020 104 1060 106C1100 108 1150 114 1200 110C1250 106 1300 112 1350 114C1400 116 1450 106 1500 108C1540 110 1570 114 1600 112';
export function hills(season) {
  const line = CRETE;
  const trees = [[150, 108, 7], [162, 105, 9], [175, 109, 6], [20, 112, 7], [555, 108, 7], [566, 105, 9], [579, 109, 6], [755, 103, 8], [768, 106, 6], [784, 102, 7], [1000, 106, 6], [1012, 103, 8], [1180, 108, 7], [1262, 106, 7], [1274, 103, 9], [1590, 108, 7]];
  return `<path d="${line}V140H0Z" fill="url(#gv-col-${season})"/>
    <path d="${line}" fill="none" stroke="${season === 'hiver' ? '#fff' : season === 'automne' ? '#ffe2a0' : '#c4f08e'}" stroke-width="2" opacity=".6"/>
    ${trees.map(([x, y, r]) => arbreRond(x, y, r, season)).join('')}`;
}

function grassMarks(season) {
  const r = rnd(9);
  const c1 = season === 'hiver' ? '#ffffff' : season === 'automne' ? '#f2e39a' : '#bdf08a';
  const c2 = season === 'hiver' ? '#b9cddd' : season === 'automne' ? '#8a7f34' : '#4e9f3d';
  let t = '';
  for (let i = 0; i < 200; i++) {
    const x = r() * W, y = 128 + r() * 108;
    if (((x - 604) / 162) ** 2 + ((y - 190) / 50) ** 2 < 1 || ((x - 1452) / 80) ** 2 + ((y - 213) / 24) ** 2 < 1 || (x > 1420 && x < 1490 && y < 196)) continue;
    t += `<path${y > 196 ? ` class="gd-herbe" style="--delay:${f(x / W * 7 - 7)}s"` : ''} d="M${f(x)} ${f(y)}l1.2 -3.4l1.2 3.4l1.2 -2.6" fill="none" stroke="${r() < 0.5 ? c1 : c2}" stroke-width=".7" stroke-linecap="round" opacity=".8"/>`;
  }
  return t;
}
function azalee(x, y, k, seed, season) {
  const r = rnd(seed);
  const bloom = season === 'printemps' || season === 'ete';
  const leaf = season === 'hiver' ? '#9fb3a5' : season === 'automne' ? '#b2652e' : '#3f9a4c';
  let s = `<ellipse cx="0" cy="2" rx="16" ry="4" fill="url(#gv-ombre)"/><g class="gd-buisson" style="--delay:-${seed}s"><path d="M-15 2c0-10 8-15 15-15s15 5 15 15z" fill="${leaf}"/>`;
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI, d = 4 + r() * 9;
    const cx = f(Math.cos(a) * d * 1.1), cy = f(-Math.sin(a) * d * 0.9 - 2), rr = f(2.1 + r() * 1.2), c = r() < 0.5;
    if (bloom) s += `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="${c ? '#ff4f9a' : '#ff86bd'}"/><circle cx="${cx}" cy="${cy}" r=".6" fill="#fff3a8"/>`;
    else if (season === 'automne') s += `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="${c ? '#e0602e' : '#f0a43a'}"/>`;
  }
  if (season === 'hiver') s += '<path d="M-13 -4c4-8 9-10 13-10s10 3 13 10c-5-3-9-4-13-4s-8 1-13 4z" fill="#fff"/>';
  return at(x, y, s + '</g>', k);
}
function roseaux(x, y, k, season, flipIt = false) {
  const g = season === 'hiver' ? ['#c8b98a', '#a89a6a'] : season === 'automne' ? ['#c9a24a', '#a8862e'] : ['#3fa34d', '#5cbf55'];
  const blades = [[-4, -30, -8], [-1, -38, -2], [3, -34, 6], [6, -26, 10], [0, -24, 2]];
  let s = blades.map(([dx, h, b], i) => `<path d="M${dx} 0q${f(b * 0.3)} ${f(h * 0.5)} ${b} ${h}q${f(-b * 0.2)} ${f(-h * 0.45)} ${f(-b * 0.85 + 1.6)} ${-h}z" fill="${g[i % 2]}"/>`).join('');
  s += `<path d="M-1 0v-36" stroke="#4d8f3a" stroke-width="1"/><rect x="-2.6" y="-41" width="3.2" height="9" rx="1.6" fill="#8b5a2b"/>
    <path d="M4 0v-30" stroke="#4d8f3a" stroke-width="1"/><rect x="2.4" y="-35" width="3.2" height="8" rx="1.6" fill="#9b6530"/>`;
  return at(x, y, `<g class="gd-roseau" style="--delay:-${f(x / 300)}s">${flipIt ? flip(s) : s}</g>`, k);
}
const pierres = pts => pts.map(([x, y, r]) => `<ellipse cx="${x}" cy="${f(y + r * 0.35)}" rx="${f(r * 1.3)}" ry="${f(r * 0.55)}" fill="#3a6d4a" opacity=".25"/><ellipse cx="${x}" cy="${y}" rx="${f(r * 1.2)}" ry="${f(r * 0.7)}" fill="url(#gv-pierre)"/><ellipse cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.25)}" rx="${f(r * 0.45)}" ry="${f(r * 0.2)}" fill="#fff" opacity=".6"/>`).join('');
// Petit chemin de dalles qui relie les trois zones
function chemin(season) {
  const r = rnd(31);
  let s = '';
  for (let x = 196; x < 1580; x += 15 + r() * 6) {
    if ((x > 440 && x < 770) || (x > 1366 && x < 1536)) continue;
    const y = 214 + Math.sin(x / 70) * 5;
    s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(6 + r() * 2)}" ry="${f(2.4 + r() * 0.6)}" fill="${season === 'hiver' ? '#dfe7ee' : '#e9dcc2'}"/><ellipse cx="${f(x - 1)}" cy="${f(y - 0.8)}" rx="3" ry=".9" fill="#fff" opacity=".55"/>`;
  }
  return s;
}

// Ronds dans l'eau qui s'élargissent puis s'effacent (étang et bassin)
const RONDS = [[520, 176, 0], [600, 210, 1.6], [700, 190, 3.1], [560, 220, 4.4], [660, 168, 5.6], [1430, 214, 2.4], [1490, 222, 4.8]]
  .map(([x, y, d]) => `<ellipse class="gd-ripple" cx="${x}" cy="${y}" rx="7" ry="2" fill="none" stroke="#fff" stroke-width=".8" style="--delay:-${d}s"/>`).join('');
export function ground(season) {
  const winter = season === 'hiver';
  const ripples = (() => {
    const r = rnd(5);
    let s = '';
    for (let i = 0; i < 22; i++) {
      const x = 470 + r() * 270, y = 160 + r() * 66, w = 6 + r() * 12;
      s += `<path d="M${f(x)} ${f(y)}q${f(w / 2)} -1.6 ${f(w)} 0" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity="${f(0.35 + r() * 0.4)}"/>`;
    }
    return s;
  })();
  return `<path d="${SOL}" fill="url(#gv-sol-${season})"/>${winter ? '' : `<path d="${SOL}" fill="url(#gv-m-herbe)"/>`}
    ${haie(70, 140, 80, season)}${haie(250, 138, 64, season)}${haie(850, 142, 96, season)}${haie(1170, 146, 60, season)}
    ${grassMarks(season)}${chemin(season)}
    ${azalee(484, 148, 1, 3, season)}${azalee(696, 146, 1.1, 8, season)}${azalee(730, 150, 0.8, 12, season)}${azalee(1150, 214, 1.1, 5, season)}${azalee(820, 226, 0.9, 7, season)}
    <path d="${POND}" fill="#d8c49a" transform="translate(0 2)"/>
    <path d="${POND}" fill="url(#gv-${winter ? 'glace' : 'eau'})"/>
    <g clip-path="url(#gv-bassin)">${winter ? '<path d="M480 200l60-20M600 214l70-24M520 222l40-10" stroke="#fff" stroke-width="1.2" opacity=".7"/>' : ripples + RONDS}
      <path d="${POND}" fill="none" stroke="#0e6c9b" stroke-width="6" opacity=".18"/></g>
    ${pierres([[452, 176, 7], [466, 160, 6], [496, 151, 7], [550, 146, 5], [636, 145, 5], [690, 149, 7], [730, 157, 6], [754, 175, 7], [756, 200, 6], [738, 220, 7], [700, 230, 6], [472, 220, 7], [452, 204, 6]])}
    ${roseaux(762, 182, 1, season)}${roseaux(458, 188, 0.9, season, true)}
    ${haie(1300, 142, 70, season)}
    <path d="${RUISSEAU}" fill="url(#gv-${winter ? 'glace' : 'eau'})"/><path d="${BASSIN}" fill="#d8c49a" transform="translate(0 2)"/><path d="${BASSIN}" fill="url(#gv-${winter ? 'glace' : 'eau'})"/>
    ${winter ? '' : '<path d="M1464 140q4 8 -2 16M1470 164q-6 8 -16 14M1400 214q10-3 20 0M1470 222q12-3 24 0M1440 204q8-2 16 0" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".6"/>'}
    ${pierres([[1380, 204, 6], [1384, 226, 6], [1528, 206, 6], [1520, 228, 7], [1456, 128, 4], [1478, 132, 5], [1426, 194, 4], [1482, 194, 5]])}
    ${roseaux(1532, 214, 0.9, season)}`;
}

// Le premier plan, devant le cadre d'origine : herbe plus haute, pas japonais qui viennent vers nous, fleurs, touffes au bord
const PAS = [[318, 224], [304, 244], [292, 266], [280, 292], [268, 322], [258, 354], [1012, 224], [1026, 245], [1042, 270], [1058, 298], [1072, 328], [1088, 360]];
const ROCHERS = [[140, 302, 11], [712, 334, 9], [1334, 290, 12]];
const TOUFFES = [40, 380, 760, 1190, 1530];
export function premierPlan(season) {
  const winter = season === 'hiver', r = rnd(17), y = Y1 - 238;
  const k = yy => f(depth(yy) / depth(220)); // plus près, plus grand
  const c1 = winter ? '#ffffff' : season === 'automne' ? '#f2e39a' : '#bdf08a';
  const c2 = winter ? '#a9bfd4' : season === 'automne' ? '#7a6f2c' : '#3f8f35';
  let s = `<rect y="238" width="${W}" height="${y}" fill="url(#gv-avant-${season})"/>${winter ? '' : `<rect y="238" width="${W}" height="${y}" fill="url(#gv-m-herbe)"/>`}`;
  for (let i = 0; i < 150; i++) {
    const x = r() * W, yy = 244 + r() * (Y1 - 250), g = k(yy);
    s += `<path class="gd-herbe" style="--delay:${f(x / W * 7 - 7)}s" d="M${f(x)} ${f(yy)}l${f(1.2 * g)} ${f(-3.4 * g)}l${f(1.2 * g)} ${f(3.4 * g)}l${f(1.2 * g)} ${f(-2.6 * g)}" fill="none" stroke="${r() < 0.5 ? c1 : c2}" stroke-width="${f(0.7 * g)}" stroke-linecap="round" opacity=".8"/>`;
  }
  s += PAS.map(([x, yy]) => { const g = k(yy); return `<ellipse cx="${x}" cy="${f(yy + 1.2 * g)}" rx="${f(7 * g)}" ry="${f(2.6 * g)}" fill="#000" opacity=".12"/><ellipse cx="${x}" cy="${yy}" rx="${f(7 * g)}" ry="${f(2.6 * g)}" fill="${winter ? '#dfe7ee' : '#e9dcc2'}"/><ellipse cx="${f(x - g)}" cy="${f(yy - 0.8 * g)}" rx="${f(3 * g)}" ry="${f(0.9 * g)}" fill="#fff" opacity=".55"/>`; }).join('');
  s += pierres(ROCHERS);
  // Fleurs (au printemps et en été), feuilles tombées (automne)
  const fl = { printemps: ['#ff9cc0', '#fff'], ete: ['#ffd84a', '#b58cff'], automne: ['#f0a43a', '#e0502e'] }[season];
  if (fl) for (let i = 0; i < 26; i++) {
    const x = 20 + r() * (W - 40), yy = 250 + r() * (Y1 - 262), g = k(yy), c = fl[i % 2];
    s += season === 'automne' ? at(f(x), f(yy), `<path d="M0-3q3 2 0 6q-3-4 0-6z" fill="${c}" opacity=".85" transform="rotate(${f(r() * 180)})"/>`, g)
      : at(f(x), f(yy), `<path d="M0 0v-5" stroke="${c2}" stroke-width=".8"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${f(Math.cos(a * Math.PI / 180) * 1.6)}" cy="${f(-5 + Math.sin(a * Math.PI / 180) * 1.6)}" r="1.3" fill="${c}"/>`).join('')}<circle cy="-5" r=".9" fill="#ffd257"/>`, g);
  }
  // Touffes au ras du bord : on les voit de tout près, coupées par le cadre
  s += TOUFFES.map((x, i) => at(x, Y1 + 4, `<g class="gd-roseau" style="--delay:-${i * 0.7}s">${[-34, -22, -10, 2, 14, 26].map((a, j) => `<path d="M0 0q${f(a * 0.3)} -18 ${f(a * 0.7)} -${26 + (j % 3) * 6}" stroke="${j % 2 ? c2 : winter ? '#d4e2ee' : season === 'automne' ? '#a89a46' : '#5cae48'}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}</g>`)).join('');
  return `<g class="gd-avant">${s}</g>`;
}

// Calques par-dessus la scène : teinte de l'heure, puis lueurs
// Lumière : contre-jour doré le soir (rosé à l'aube) depuis le soleil, haut éclairé et bas plus sombre (volume)
export function lumiere(time, y0 = 0, h = H) {
  const cj = time === 'soir' ? '<circle cx="1110" cy="96" r="560" fill="url(#gv-contrejour-soir)"/>' : time === 'aube' ? '<circle cx="120" cy="92" r="480" fill="url(#gv-contrejour-aube)"/>' : '';
  return `<g pointer-events="none">${cj}${time === 'nuit' ? '' : `<rect y="${y0}" width="${W}" height="${h}" fill="url(#gv-volume)"/>`}</g>`;
}
// Profondeur : un voile d'air sur le lointain ; grain du papier aquarelle par-dessus tout
export const brumeLoin = (time, o = 1) => `<rect y="20" width="${W}" height="130" fill="url(#gv-air-${time})" opacity="${o}" pointer-events="none"/>`;
export const grain = (w, y0 = 0, h = H) => `<rect y="${y0}" width="${w}" height="${h}" fill="url(#gv-m-grain)" pointer-events="none"/>`;
export function overlay(time, y0 = 0, h = H) {
  const c = { nuit: ['#0d1640', 0.42], soir: ['#ff7a3a', 0.1], aube: ['#ff9aa0', 0.07] }[time];
  return c ? `<rect y="${y0}" width="${W}" height="${h}" fill="${c[0]}" opacity="${c[1]}" pointer-events="none"/>` : '';
}
export const glow = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#gv-lueur)"/>`;

// Pétales au printemps, feuilles en automne, neige en hiver, étoiles la nuit, lucioles les soirs d'été
// y0, h : la hauteur à couvrir (le jardin agrandi : du haut du ciel au premier plan), par bandes de H
export function particles(season, time, y0 = 0, h = H) {
  const r = rnd(season.length * 31 + time.length);
  let s = '';
  if (time === 'nuit') for (let i = 0; i < 50; i++) s += `<circle class="gd-star" cx="${f(r() * W)}" cy="${f(y0 + r() * (90 - y0))}" r="${f(0.5 + r() * 0.8)}" fill="#fff" style="--delay:-${f(r() * 4)}s"/>`;
  if (season === 'ete' && (time === 'nuit' || time === 'soir')) {
    for (let i = 0; i < 24; i++) s += `<circle class="gd-fly gd-blink" cx="${f(r() * W)}" cy="${f(150 + r() * 70)}" r="1.4" fill="#f7ef8a" style="--delay:-${f(r() * 5)}s"/>`;
    return s;
  }
  const shape = {
    printemps: () => `<ellipse rx="2.2" ry="1.3" fill="${r() < 0.5 ? '#ffc2d8' : '#ff8fb8'}" opacity=".9"/>`,
    automne: () => `<path d="M0-3q3 2 0 6q-3-4 0-6z" fill="${r() < 0.5 ? '#f0a43a' : '#e0502e'}" opacity=".9"/>`,
    hiver: () => `<circle r="${f(1 + r() * 1.2)}" fill="#fff"/>`,
  }[season];
  if (!shape) return s;
  const n = season === 'hiver' ? 70 : 32;
  for (let b = y0; b < y0 + h; b += H) for (let i = 0; i < n; i++) s += `<g transform="translate(${f(r() * W)} ${b})"><g class="gd-p" style="--d:${f(7 + r() * 7)}s;--delay:-${f(r() * 12)}s;--dx:${f(r() * 60 - 20)}px">${shape()}</g></g>`;
  return s;
}

// Pluie certains jours (avec des ronds sur l'étang), brume à l'aube et sous la pluie, étoiles filantes les nuits claires
// eau : l'ellipse où tombent les ronds de pluie (l'étang ; au village, une flaque)
export function meteo(time, weather, eau = EAUX[0], y0 = 0, h = H) {
  const r = rnd(weather.length * 13 + time.length);
  let s = '';
  if (weather === 'pluie') {
    s += `<rect y="${y0}" width="${W}" height="${h}" fill="#56657a" opacity=".2"/>`;
    for (let b = y0; b < y0 + h; b += H) for (let i = 0; i < 70; i++) s += `<path class="gd-pluie" d="M${f(r() * (W + 60))} ${b - 18}l-4 16" stroke="#dfeaf6" stroke-width=".9" stroke-linecap="round" opacity=".7" style="--d:${f(0.7 + r() * 0.4)}s;--delay:-${f(r() * 2)}s"/>`;
    const [cx, cy, rx, ry] = eau;
    for (let i = 0; i < 7; i++) s += `<ellipse class="gd-onde" cx="${f(cx + (r() - 0.5) * rx * 1.4)}" cy="${f(cy + (r() - 0.5) * ry)}" rx="6" ry="2" fill="none" stroke="#eef6ff" stroke-width=".7" style="--delay:-${f(r() * 2.4)}s"/>`;
  }
  if (time === 'aube' || weather === 'pluie') for (let i = 0; i < 5; i++) s += `<ellipse class="gd-brume" cx="${f(i * 360 + r() * 120)}" cy="${f(125 + r() * 45)}" rx="${f(220 + r() * 90)}" ry="${f(20 + r() * 12)}" fill="url(#gv-brume-r)" style="--delay:-${f(r() * 20)}s"/>`;
  if (time === 'nuit' && weather !== 'pluie') for (const [x, y, d, delay] of [[1300, 20, 11, 2], [420, 14, 17, 9]]) s += `<path class="gd-filante" d="M${x} ${y}l26-10" stroke="#fff" stroke-width="1.2" stroke-linecap="round" style="--d:${d}s;--delay:-${delay}s"/>`;
  return s;
}

// De passage : un animal qui traverse le devant de la scène (de droite à gauche), puis disparaît un long moment
// Bao se promène avec l'objet de sa dernière fête, qui flotte au-dessus de sa tête (js/bao-fin.js)
export const baoPromene = img => `<g class="gd-balade" pointer-events="none">${at(0, 250, `<ellipse cx="0" cy="0" rx="13" ry="3" fill="url(#gv-ombre)"/><g class="gd-trot">
  <image href="${artURL('bao-fete')}" x="-22" y="-42" width="44" height="44"/><g class="gd-bob-soft"><image href="${img}" x="-8" y="-52" width="16" height="16"/></g></g>`, 1.25)}</g>`;
export const passant = (id, ctx) => `<g class="gd-passe" pointer-events="none">${at(0, 238, `<g class="gd-trot">${drawItem(id, { ...ctx, thumb: true })}</g>`, 1.3)}</g>`;
// Un oiseau (tourné vers la droite) arrive en volant, se pose, picore, puis repart ; c : [corps, tête et ailes, ventre]
const oiseau = (c, vol) => `<path d="M-4 -5l-6 -2l1 4z" fill="${c[1]}"/><ellipse cx="0" cy="-5" rx="5" ry="3.6" fill="${c[0]}"/><ellipse cx="1" cy="-3.6" rx="3.4" ry="2" fill="${c[2]}"/>
  <circle cx="4.4" cy="-8" r="2.8" fill="${c[1]}"/><path d="M7 -8.4l2.2 .8l-2.2 .7z" fill="#e8a030"/><circle cx="5.2" cy="-8.6" r=".6" fill="#111"/>
  ${vol ? `<path class="gd-flap" d="M-3 -7l1 -7l5 6z" fill="${c[1]}"/>` : `<path d="M-3 -6q3 -2 6 0" stroke="${c[1]}" stroke-width="1.2" fill="none"/>`}`;
export const MOINEAU = ['#b07a4a', '#7a4a2a', '#efe0c8'], PIGEON = ['#a9b8c8', '#6f7f94', '#dde4ec'];
export const oiseauPose = (x, y, c, k, d, delay) => `<g class="gd-pose" style="--d:${d}s;--delay:${delay}s" pointer-events="none">${at(x, y, `
  <g class="gd-pose-vol">${oiseau(c, true)}</g><g class="gd-pose-sol"><ellipse cx="0" cy=".4" rx="5" ry="1.2" fill="url(#gv-ombre)"/><path d="M-.6 -1.6v1.8M1.4 -1.6v1.8" stroke="#c08030" stroke-width=".7"/><g class="gd-peck">${oiseau(c)}</g></g>`, k)}</g>`;

// Le soleil (ou la lune) brille sur l'eau : une traînée de paillettes qui s'élargit vers nous, du côté de l'astre
const ASTRE = { jour: [690, '#fffbe6', 'gv-soleil'], soir: [700, '#ffe08a', 'gv-soleil'], aube: [508, '#ffe2d4', 'gv-soleil'], nuit: [695, '#f0f4ff', 'gv-lune'] };
export function scintille(time, weather) {
  if (weather === 'pluie') return '';
  const [px, c, halo] = ASTRE[time], r = rnd(time.length * 31);
  let s = '';
  for (const [gx, top, bas, n] of [[px, 152, 232, 36], [1404, 196, 232, 10]]) {
    s += `<ellipse cx="${gx}" cy="${(top + bas) / 2}" rx="${n > 10 ? 26 : 14}" ry="${(bas - top) / 2}" fill="url(#${halo})" opacity="${time === 'nuit' ? 0.3 : 0.4}"/>`;
    for (let i = 0; i < n; i++) {
      const y = top + r() * (bas - top), large = 5 + (y - top) * 0.3;
      s += `<rect class="gd-paillette" x="${f(gx + (r() + r() - 1) * large)}" y="${f(y)}" width="${f(4 + r() * 8)}" height="${f(1 + r() * 0.7)}" rx=".5" fill="${c}" style="--d:${f(0.8 + r() * 1.6)}s;--delay:-${f(r() * 3)}s;--o:${f(0.6 + r() * 0.4)}"/>`;
    }
  }
  return `<g pointer-events="none">${s}</g>`;
}

// Reflets de lumière qui scintillent sur l'étang
export function reflets(time) {
  const r = rnd(time.length * 17), [cx, cy, rx, ry] = EAUX[0], nuit = time === 'nuit';
  let s = '';
  for (let i = 0; i < 9; i++) s += `<ellipse class="gd-reflet" cx="${f(cx + (r() - 0.5) * rx * 1.5)}" cy="${f(cy + (r() - 0.5) * ry * 1.2)}" rx="${f(4 + r() * 7)}" ry=".9" fill="${nuit ? '#cfdcff' : '#fff'}" style="--o:${nuit ? 0.45 : 0.8};--delay:-${f(r() * 3.2)}s"/>`;
  return `<g pointer-events="none">${s}</g>`;
}

/* ---------- Bao, toujours là : il pêche au bord de l'étang (et dort la nuit) ---------- */

export function bao(time) {
  const night = time === 'nuit';
  const eyes = night
    ? '<path d="M-4.6 -33.6q2.4 1.6 4.8 0M4.8 -33.6q2.4 1.6 4.8 0" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round"/>'
    : '<circle cx="-1.8" cy="-34" r="1.2" fill="#fff"/><circle cx="6.8" cy="-34" r="1.2" fill="#fff"/>';
  return at(434, 222, `<ellipse cx="4" cy="2" rx="20" ry="4" fill="url(#gv-ombre)"/>
    <path d="M30 -24L74 -42" stroke="#9b6a3a" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M74 -42q2 14 4 22" stroke="#fff" stroke-width=".5" fill="none" opacity=".9"/>
    <g class="gd-bob" style="animation-duration:3s"><circle cx="78" cy="-19" r="1.8" fill="#ff4f3a"/><path d="M76.2 -19h3.6" stroke="#fff" stroke-width=".8"/></g>
    <ellipse cx="0" cy="-12" rx="14" ry="13" fill="#fff"/><ellipse cx="0" cy="-8" rx="9" ry="7" fill="#f6f1e8"/>
    <path d="M-12 -2c-2 -4 2 -8 7 -6c3 1 3 6 0 8c-3 1-6 0-7-2z" fill="#262626"/><path d="M12 -2c2 -4 -2 -8 -7 -6c-3 1-3 6 0 8c3 1 6 0 7-2z" fill="#262626"/>
    <ellipse cx="-6" cy="0" rx="2.6" ry="1.6" fill="#ffc9d6"/><ellipse cx="6" cy="0" rx="2.6" ry="1.6" fill="#ffc9d6"/>
    <path d="M4 -19c8 0 16 -2 24 -5c2 -1 3 1 2 3c-8 5-17 7-25 7z" fill="#262626"/>
    <path d="M-13 -18c-4 4-4 10 0 12" stroke="#262626" stroke-width="5" stroke-linecap="round" fill="none"/>
    <circle cx="2" cy="-33" r="12" fill="#fff"/>
    <circle cx="-7.5" cy="-43" r="4.6" fill="#262626"/><circle cx="11" cy="-43" r="4.6" fill="#262626"/>
    <ellipse cx="-2.5" cy="-33.5" rx="3.2" ry="4" fill="#262626" transform="rotate(20 -2.5 -33.5)"/><ellipse cx="7.5" cy="-33.5" rx="3.2" ry="4" fill="#262626" transform="rotate(-20 7.5 -33.5)"/>
    ${eyes}
    <ellipse cx="2.6" cy="-28.6" rx="1.8" ry="1.2" fill="#262626"/><path d="M1 -26.6q1.6 1.4 3.2 0" stroke="#262626" stroke-width=".7" fill="none"/>
    <circle cx="-5" cy="-28" r="1.8" fill="#ffb3c4" opacity=".7"/><circle cx="10" cy="-28" r="1.8" fill="#ffb3c4" opacity=".7"/>
    <path d="M-16 -41c4-1 32-1 37 0c-2-2-5-3-8-3c-1-5-6-8-11-8s-9 3-10 8c-3 0-6 1-8 3z" fill="#f2c25a"/><path d="M-6 -44c5 1 11 1 16 0" stroke="#d9442e" stroke-width="1.6"/>
    <path d="M-15 -41c5 .6 30 .6 35 0" stroke="#c99a3a" stroke-width=".8" fill="none"/>
    ${night ? '<text x="16" y="-50" font-size="7" font-weight="700" fill="#fff" opacity=".85">z</text><text x="21" y="-56" font-size="5" font-weight="700" fill="#fff" opacity=".7">z</text>' : ''}`);
}

/* ---------- Les éléments à planter ---------- */
// Chaque dessin : fonction (ctx) → SVG autour de (0, 0) ; ctx = { season, time, lit, thumb }.
// x, y : place dans le rouleau ; box : cadre de la vignette, en coordonnées du dessin.

const bloom = s => s === 'printemps' || s === 'ete';
const LEAF = { printemps: ['#8fd85e', '#5cb84f'], ete: ['#5cb84f', '#3f9a45'], automne: ['#f4b64a', '#e07a2e'], hiver: ['#d9e4ec', '#b9c9d6'] };

function bambou({ season }) {
  const r = rnd(4);
  const stalks = [[-36, 170], [-26, 204], [-17, 222], [-8, 190], [1, 214], [10, 198], [19, 226], [28, 182], [36, 160]];
  let s = '<ellipse cx="0" cy="1" rx="38" ry="5" fill="url(#gv-ombre)"/>';
  for (const [x, h] of stalks) {
    s += `<rect x="${x - 3}" y="${-h}" width="6" height="${h}" rx="2.8" fill="url(#gv-bambou)"/>`;
    for (let y = -20; y > -h; y -= 22) s += `<path d="M${x - 2.8} ${y}h5.6" stroke="#2f7d38" stroke-width="1.1"/><path d="M${x - 1.6} ${y - 1.6}v-6" stroke="#c4f09a" stroke-width=".8" opacity=".7"/>`;
  }
  const leaves = [];
  for (let i = 0; i < 110; i++) {
    const [x, h] = stalks[i % stalks.length];
    const y = -h * (0.4 + r() * 0.6), side = r() < 0.5 ? -1 : 1, len = 10 + r() * 7, rot = side * (20 + r() * 40);
    leaves.push(`<path d="M${x} ${f(y)}q${f(side * len * 0.45)} ${f(-len * 0.18)} ${f(side * len)} ${f(len * 0.12)}q${f(-side * len * 0.5)} ${f(len * 0.14)} ${f(-side * len)} ${f(-len * 0.12)}z" fill="${r() < 0.5 ? '#4fb04a' : '#86d46a'}" transform="rotate(${f(rot * 0.3)} ${x} ${f(y)})"/>`);
  }
  s += leaves.join('');
  if (season === 'hiver') s += stalks.map(([x, h]) => `<ellipse cx="${x}" cy="${-h}" rx="4" ry="1.6" fill="#fff"/>`).join('');
  const [ombre, tiges] = [s.slice(0, s.indexOf('/>') + 2), s.slice(s.indexOf('/>') + 2)];
  return `${ombre}<g class="gd-wind">${tiges}</g>`;
}
function pandaPetit() {
  return `<ellipse cx="0" cy="1" rx="13" ry="2.6" fill="url(#gv-ombre)"/>
    <g class="gd-wind" style="animation-duration:2.4s"><path d="M9 -4L16 -30" stroke="#6cc04f" stroke-width="2.2" stroke-linecap="round"/><path d="M15 -26l6 -3M14 -22l-5 -4" stroke="#4fae4a" stroke-width="1.6" stroke-linecap="round"/></g>
    <ellipse cx="0" cy="-8" rx="10" ry="9" fill="#fff"/>
    <ellipse cx="-7" cy="-1.5" rx="4" ry="2.6" fill="#262626"/><ellipse cx="7" cy="-1.5" rx="4" ry="2.6" fill="#262626"/>
    <path d="M6 -12c4 -2 6 -6 8 -10" stroke="#262626" stroke-width="3.6" stroke-linecap="round" fill="none"/>
    <path d="M-7 -12c-3 2-3 6-1 8" stroke="#262626" stroke-width="3.6" stroke-linecap="round" fill="none"/>
    <circle cx="0" cy="-20" r="8" fill="#fff"/><circle cx="-6" cy="-26.5" r="3" fill="#262626"/><circle cx="6" cy="-26.5" r="3" fill="#262626"/>
    <ellipse cx="-3.2" cy="-20.6" rx="2.2" ry="2.8" fill="#262626" transform="rotate(20 -3.2 -20.6)"/><ellipse cx="3.2" cy="-20.6" rx="2.2" ry="2.8" fill="#262626" transform="rotate(-20 3.2 -20.6)"/>
    <circle cx="-2.8" cy="-21" r=".8" fill="#fff"/><circle cx="2.8" cy="-21" r=".8" fill="#fff"/><ellipse cx="0" cy="-17" rx="1.3" ry=".9" fill="#262626"/>
    <circle cx="-5" cy="-16.6" r="1.2" fill="#ffb3c4" opacity=".7"/><circle cx="5" cy="-16.6" r="1.2" fill="#ffb3c4" opacity=".7"/>`;
}
function palissade({ season }) {
  let s = '<rect x="-32" y="-1" width="64" height="2" rx="1" fill="#000" opacity=".1"/>';
  for (let x = -30; x <= 30; x += 5) s += `<rect x="${x - 1.6}" y="-20" width="3.2" height="20" rx="1.4" fill="${x % 10 ? '#e8c76a' : '#d9b456'}"/><circle cx="${x}" cy="-20" r="1.6" fill="#f3d98a"/>`;
  s += '<rect x="-33" y="-15" width="66" height="2.2" rx="1" fill="#b88a3a"/><rect x="-33" y="-7" width="66" height="2.2" rx="1" fill="#b88a3a"/>';
  for (let x = -30; x <= 30; x += 10) s += `<path d="M${x - 1.4} -14.4l2.8 1.2M${x - 1.4} -6.4l2.8 1.2" stroke="#7a3a2a" stroke-width="1"/>`;
  if (season === 'hiver') s += '<path d="M-33 -15.6h66" stroke="#fff" stroke-width="1.4"/>';
  return s;
}
function lapin() {
  return `<ellipse cx="0" cy="1" rx="10" ry="2" fill="url(#gv-ombre)"/>
    <ellipse cx="-1" cy="-6" rx="8" ry="6" fill="#fff"/><circle cx="-8.4" cy="-6.6" r="2.4" fill="#fff"/>
    <circle cx="6" cy="-11" r="4.8" fill="#fff"/>
    <ellipse cx="4.4" cy="-20" rx="1.8" ry="5.6" fill="#fff" transform="rotate(-12 4.4 -20)"/><ellipse cx="4.4" cy="-20" rx=".8" ry="4" fill="#ffc2d2" transform="rotate(-12 4.4 -20)"/>
    <ellipse cx="7.6" cy="-19.6" rx="1.8" ry="5.4" fill="#f4f0ea" transform="rotate(10 7.6 -19.6)"/>
    <circle cx="8" cy="-11.6" r="1" fill="#2a2a2a"/><circle cx="8.3" cy="-11.9" r=".3" fill="#fff"/><ellipse cx="10.6" cy="-9.8" rx=".9" ry=".7" fill="#ff8fa8"/>
    <path d="M-4 0c0 -2 2 -2 3 -1M3 0c0-2 2-2 3-1" stroke="#e6ded4" stroke-width="1.4" stroke-linecap="round" fill="none"/>
    <circle cx="6.6" cy="-8.4" r="1.2" fill="#ffc2d2" opacity=".7"/>`;
}
function pagode({ lit }) {
  const tiers = [[0, 22, 16], [-16, 19, 14], [-30, 16, 12.5], [-43, 13.5, 11], [-55, 11, 10]];
  let s = '<rect x="-17" y="-4" width="34" height="5" rx="1" fill="#efe2c4"/><rect x="-14" y="-6" width="28" height="3" fill="#d8c59c"/>';
  tiers.forEach(([y, w, h], i) => {
    s += `<rect x="${-w / 2 + 3}" y="${y - h - 6}" width="${w - 6}" height="${h}" fill="#e2503a"/>
      <rect ${lit ? `class="gd-glow" style="--delay:-${i * 0.5}s" ` : ''}x="-2.2" y="${y - h - 3}" width="4.4" height="${f(h * 0.55)}" rx="2" fill="${lit ? '#ffd27a' : '#7a2018'}"/>
      <path d="M${-w / 2 - 4} ${y - 6}q${w / 2 + 4} -5 ${w + 8} 0l-3 -3.4q${-(w / 2 + 1)} -3 ${-(w + 2)} 0z" fill="url(#gv-tuile)"/>
      <path d="M${-w / 2 - 4} ${y - 6}l-2 -2M${w / 2 + 4} ${y - 6}l2 -2" stroke="#155c57" stroke-width="1.4" stroke-linecap="round"/>`;
    if (i === 4) s += `<path d="M0 ${y - h - 6}v-12" stroke="url(#gv-or)" stroke-width="2"/><circle cx="0" cy="${y - h - 18}" r="2" fill="url(#gv-or)"/>`;
  });
  return s;
}
function pin({ season }) {
  const snow = season === 'hiver';
  const cloud = (x, y, w) => {
    const parts = [[-0.6, 0.12, 0.42], [-0.25, -0.12, 0.5], [0.2, -0.18, 0.5], [0.6, 0.08, 0.42], [0, 0.12, 0.6]];
    return `<ellipse cx="${x}" cy="${f(y + w * 0.2)}" rx="${f(w * 1.05)}" ry="${f(w * 0.3)}" fill="#1d5f3c"/>`
      + parts.map(([dx, dy, k]) => `<ellipse cx="${f(x + dx * w)}" cy="${f(y + dy * w * 0.5)}" rx="${f(w * k)}" ry="${f(w * k * 0.62)}" fill="url(#gv-pin)"/>`).join('')
      + [[-0.35, -0.2], [0.1, -0.28], [0.5, -0.06]].map(([dx, dy]) => `<ellipse cx="${f(x + dx * w)}" cy="${f(y + dy * w * 0.5)}" rx="${f(w * 0.22)}" ry="${f(w * 0.1)}" fill="#8fe0a8" opacity=".55"/>`).join('')
      + (snow ? `<path d="M${f(x - w * 0.9)} ${f(y - w * 0.05)}q${f(w * 0.45)} ${f(-w * 0.4)} ${f(w * 0.9)} ${f(-w * 0.28)}q${f(w * 0.45)} ${f(-w * 0.1)} ${f(w * 0.9)} ${f(w * 0.28)}q${f(-w * 0.9)} ${f(-w * 0.12)} ${f(-w * 1.8)} 0z" fill="#fff"/>` : '');
  };
  return `<ellipse cx="0" cy="1" rx="30" ry="5" fill="url(#gv-ombre)"/>
    <path d="M-9 0c4-20-4-38 4-62c6-18 2-36 12-56l7 3c-8 18-4 38-10 56c-7 22 1 40-3 59z" fill="url(#gv-bois)"/>
    <path d="M-3 -10c2-14-1-26 3-40M4 -70c2-10 4-22 8-30" stroke="#c48a5a" stroke-width="1.2" fill="none" opacity=".6"/>
    <path d="M-1 -48c-12-6-26-6-38 0M4 -84c12-8 26-10 38-4M8 -112c-10-6-22-6-32-2M-2 -30c12-4 24-2 32 4" stroke="#6e4020" stroke-width="4" stroke-linecap="round" fill="none"/>
    ${cloud(-40, -50, 26)}${cloud(30, -28, 22)}${cloud(42, -90, 30)}${cloud(-26, -114, 24)}${cloud(10, -134, 28)}`;
}
function prunier({ season }) {
  const r = rnd(17);
  const branches = 'M0 0c-2-14 4-24 0-36c-3-10-10-14-14-24M0 -36c8-6 16-6 22-16c4-6 4-12 10-16M-4 -26c-10-2-18 2-26-4M2 -50c2-8 0-16 6-22';
  let s = `<ellipse cx="0" cy="1" rx="22" ry="4" fill="url(#gv-ombre)"/>
    <path d="${branches}" stroke="#5e3522" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="${branches}" stroke="#8a5a3a" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".6" transform="translate(-1 -1)"/>`;
  const tips = [[-14, -60], [32, -68], [-30, -30], [8, -72], [22, -52], [-8, -40], [12, -40], [-20, -48], [28, -60], [0, -58], [-26, -38], [18, -76]];
  for (let i = 0; i < 34; i++) {
    const [tx, ty] = tips[i % tips.length];
    const x = f(tx + (r() - 0.5) * 14), y = f(ty + (r() - 0.5) * 12);
    if (season === 'printemps' || season === 'hiver') {
      const c = season === 'hiver' ? (r() < 0.5 ? '#e8325a' : '#ff5a7a') : (r() < 0.5 ? '#ff8fb8' : '#ffc2d8');
      s += `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-1.5" r="1.4" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r=".8" fill="#ffd34d"/></g>`;
    } else s += `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="2.2" fill="${LEAF[season][i % 2]}" transform="rotate(${f(r() * 180)} ${x} ${y})"/>`;
  }
  if (season === 'hiver') s += '<path d="M-14 -60q-6 -6 -12 -8M22 -52q6-8 10-16M0 -36q10-6 22-16" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".9"/>';
  return s;
}
function pies() {
  const bird = (x, y, s) => at(x, y, `<g class="gd-peck" style="--delay:-${f(x * -0.2)}s"><path d="M-2 0l-14 4l2-3l-2-2z" fill="#1d2a4a"/><ellipse cx="2" cy="-1" rx="6" ry="4" fill="#1a1f2e"/>
    <path d="M-1 0c2 3 7 4 9 0c-2 1-6 1-9 0z" fill="#fff"/><path d="M0 -3c2-1 5-1 6 1" stroke="#5a8fd8" stroke-width="1.4" fill="none"/>
    <circle cx="7" cy="-3.6" r="3" fill="#1a1f2e"/><path d="M9.6 -4l4 .8l-4 .8z" fill="#2a2a2a"/><circle cx="8" cy="-4.2" r=".6" fill="#fff"/>
    <path d="M1 3l1 3M4 3l1 3" stroke="#2a2a2a" stroke-width=".7"/></g>`, s);
  return `<path d="M-22 0c6-8 14-14 26-18c8-2 14-6 18-12" stroke="#6e4020" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <path d="M-4 -12c-4-4-6-8-6-12M10 -20c4-2 8-2 10 0" stroke="#6e4020" stroke-width="1.6" stroke-linecap="round" fill="none"/>
    ${bird(-4, -14, 1)}${flip(bird(-14, -24, 0.9))}`;
}
function lanterne({ lit }) {
  return `${lit ? `<g class="gd-glow">${glow(0, -20, 14)}</g>` : ''}<ellipse cx="0" cy="1" rx="10" ry="2.4" fill="url(#gv-ombre)"/>
    <rect x="-7" y="-4" width="14" height="4" rx="1" fill="url(#gv-roche)"/><rect x="-2.4" y="-14" width="4.8" height="10" fill="url(#gv-roche)"/>
    <rect x="-6" y="-16" width="12" height="2.4" rx="1" fill="#8f9cab"/>
    <rect x="-5" y="-24" width="10" height="8" fill="url(#gv-roche)"/><rect x="-2.6" y="-22.4" width="5.2" height="5" rx="1" fill="${lit ? '#ffd27a' : '#4a5260'}"/>
    <path d="M-9 -24q9 -5 18 0l-2 -2.4q-7 -3.4 -14 0z" fill="#8f9cab"/><path d="M-9 -24l-1.6 -1.6M9 -24l1.6 -1.6" stroke="#6f7c8b" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="0" cy="-28" r="1.6" fill="#a5b1bf"/>`;
}
function pierre() {
  return `<ellipse cx="0" cy="1" rx="14" ry="3" fill="url(#gv-ombre)"/>
    <path d="M-10 0c-4-8 0-14-2-22c-2-8 4-14 10-14c8 0 12 6 10 12c-2 6 4 10 2 16c-2 6-2 6-2 8z" fill="url(#gv-roche)"/>
    <ellipse cx="-2" cy="-24" rx="3" ry="4" fill="#55657a"/><ellipse cx="4" cy="-12" rx="2.4" ry="3.2" fill="#55657a"/><ellipse cx="-5" cy="-8" rx="1.8" ry="2.2" fill="#55657a"/>
    <path d="M-6 -30c2-3 6-4 9-3" stroke="#fff" stroke-width="1.4" opacity=".6" fill="none" stroke-linecap="round"/>`;
}
function table() {
  const stool = x => `<ellipse cx="${x}" cy="0" rx="5" ry="1.6" fill="#000" opacity=".12"/><path d="M${x - 4} 0v-6h8v6z" fill="url(#gv-roche)"/><ellipse cx="${x}" cy="-6" rx="4" ry="1.4" fill="#c9d3dc"/>`;
  return `${stool(-19)}${stool(19)}<ellipse cx="0" cy="1" rx="14" ry="2.4" fill="url(#gv-ombre)"/>
    <path d="M-4 0v-10h8v10z" fill="url(#gv-roche)"/><ellipse cx="0" cy="-11" rx="14" ry="3.6" fill="#aab6c3"/><ellipse cx="0" cy="-12" rx="14" ry="3.4" fill="#d5dde5"/>
    <path d="M-6 -12.6l3 -1M2 -11l5 1" stroke="#8a96a5" stroke-width=".6"/>`;
}
function the() {
  const vapeur = (x, d) => `<path class="gd-steam" d="M${x} -10c-1.6 -2 1.6 -3 0 -5c-1.6 -2 1 -3 .4 -4.6" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round" style="--delay:${d}s"/>`;
  return `<ellipse cx="0" cy="0" rx="10" ry="1.8" fill="#000" opacity=".1"/>${vapeur(-2, 0)}${vapeur(-.6, -1.5)}${vapeur(7, -.8)}
    <ellipse cx="-2" cy="-4" rx="5" ry="4" fill="#fff"/><path d="M-6 -4.6h8" stroke="#2f62c9" stroke-width=".9"/><circle cx="-2" cy="-2.4" r="1" fill="#2f62c9"/>
    <path d="M3 -5l4 -2.4" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/><path d="M-7 -6c-2 0-2 3 0 3" stroke="#fff" stroke-width="1.2" fill="none"/>
    <ellipse cx="-2" cy="-8" rx="2.4" ry=".9" fill="#2f62c9"/><circle cx="-2" cy="-9" r=".9" fill="#2f62c9"/>
    <path d="M5 0v-2.6h4v2.6z" fill="#fff"/><path d="M5 -1.6h4" stroke="#2f62c9" stroke-width=".6"/>
    <path d="M-12 0v-2.4h4v2.4z" fill="#fff"/><path d="M-12 -1.4h4" stroke="#2f62c9" stroke-width=".6"/>`;
}
function chrysanthemes({ season }) {
  const pot = x => `<path d="M${x - 6} -9h12l-2 9h-8z" fill="#fff"/><path d="M${x - 5.6} -6h11.2" stroke="#2f62c9" stroke-width="1.2"/><path d="M${x - 4} -3h8" stroke="#2f62c9" stroke-width=".6"/>`;
  const head = (x, y, c1, c2) => `<circle cx="${x}" cy="${y}" r="5" fill="${c1}"/>${[0, 40, 80, 120, 160, 200, 240, 280, 320].map(a => `<ellipse cx="${x}" cy="${y - 3.4}" rx=".9" ry="2.2" fill="${c2}" transform="rotate(${a} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="1.6" fill="#ffb02e"/>`;
  const leaves = x => `<path d="M${x} -9v-6M${x - 4} -11l4 -3l4 3" stroke="#3f9a45" stroke-width="2" stroke-linecap="round" fill="none"/>`;
  const [a, b] = season === 'automne' ? ['#ffcf33', '#ff9a1a'] : ['#ffd84a', '#ffe98a'];
  return `<ellipse cx="0" cy="1" rx="17" ry="2.6" fill="url(#gv-ombre)"/>${leaves(-9)}${leaves(9)}${pot(-9)}${pot(9)}${head(-9, -17, a, b)}${head(9, -18, season === 'automne' ? '#ff7a2e' : '#ff9a6a', '#ffc28a')}`;
}
function pivoines({ season }) {
  const r = rnd(6);
  let s = '<ellipse cx="0" cy="1" rx="19" ry="3" fill="url(#gv-ombre)"/>';
  if (season === 'hiver') return s + '<path d="M-12 0l-4-12M-4 0l-2-14M4 0l2-12M12 0l5-10" stroke="#7a5a3a" stroke-width="1.6" stroke-linecap="round"/><path d="M-17 -11l3 -1M-7 -14l2 -1M5 -12l2 -1" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>';
  const leaf = season === 'automne' ? ['#c45a2a', '#e08a3a'] : ['#3f9a45', '#5cbf55'];
  s += '<path d="M-18 0c0-12 8-18 18-18s18 6 18 18z" fill="' + leaf[0] + '"/>';
  for (let i = 0; i < 12; i++) s += `<ellipse cx="${f(-14 + r() * 28)}" cy="${f(-4 - r() * 12)}" rx="3.6" ry="2" fill="${leaf[1]}" transform="rotate(${f(r() * 160)})"/>`;
  if (bloom(season)) {
    const fl = (x, y, c1, c2) => `<g transform="translate(${x} ${y})"><circle r="5.6" fill="${c1}"/>${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cy="-3.6" rx="2.6" ry="2.4" fill="${c2}" transform="rotate(${a})"/>`).join('')}<circle r="2.6" fill="${c1}"/><circle r="1" fill="#ffd34d"/></g>`;
    s += fl(-8, -14, '#e8326a', '#ff7aa8') + fl(7, -16, '#ff9ac0', '#ffd0e2') + fl(0, -8, '#c8325a', '#ff5a8a');
  }
  return s;
}
function cerf() {
  return `<ellipse cx="0" cy="1" rx="12" ry="2" fill="url(#gv-ombre)"/>
    <path d="M-6 -10v10M-3 -10v10M6 -10v10M9 -10l1 10" stroke="#8a5226" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="1" cy="-13" rx="11" ry="5.4" fill="#d08a44"/><ellipse cx="2" cy="-10.4" rx="8" ry="2.4" fill="#f4dcb8"/>
    ${[[-3, -15], [2, -16], [6, -14], [-1, -12.6], [5, -11.8], [-6, -13.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#fff4e0"/>`).join('')}
    <path d="M11 -15l2 -5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
    <g class="gd-nod"><path d="M-9 -15c-2 -4 -2 -8 0 -10" stroke="#d08a44" stroke-width="4.4" stroke-linecap="round" fill="none"/>
    <ellipse cx="-11" cy="-26" rx="4" ry="3.2" fill="#d08a44"/><path d="M-14.6 -25.6l-2.4 1l2.4 1" fill="#d08a44"/><circle cx="-16.6" cy="-24.6" r=".8" fill="#2a1a10"/>
    <circle cx="-11.4" cy="-27" r=".8" fill="#2a1a10"/><ellipse cx="-7.4" cy="-28" rx="2" ry="1" fill="#d08a44" transform="rotate(-30 -7.4 -28)"/>
    <path d="M-11 -29c-1-4 1-7 0-10M-11 -35l-3 -2M-11 -33l3 -2M-9 -29c2-3 4-5 6-6M-5 -33l2 -3" stroke="#a8743a" stroke-width="1.2" stroke-linecap="round" fill="none"/></g>`;
}
function grue() {
  return `<g class="gd-bob" style="animation-duration:7s">
    <path d="M10 0l14 3M10 1l14 6M9 2l12 8" stroke="#2a2a2a" stroke-width=".8" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="13" ry="4.4" fill="url(#gv-blanc)"/><path d="M-10 2q10 3 20 0" stroke="#c9d6e0" stroke-width="1.2" fill="none"/>
    <path d="M8 1l9 3.6l-7 -1.2z" fill="#1d1d1d"/>
    <path d="M-11 -1c-6 -1-11 -1-15 1" stroke="#fff" stroke-width="2.8" stroke-linecap="round" fill="none"/>
    <path d="M-11 -1c-6 -1-11 -1-15 1" stroke="#1d1d1d" stroke-width="1" stroke-linecap="round" fill="none" opacity=".55" transform="translate(0 1.4)"/>
    <circle cx="-26" cy="0" r="2.6" fill="#fff"/><path d="M-27.6 -2.2a2.4 2.4 0 0 1 3.2 -.6l-.2 1.8z" fill="#e8322c"/><circle cx="-26.6" cy="-.6" r=".7" fill="#1a1a1a"/><path d="M-28.4 .6l-7 .9l7 .7z" fill="#d9b86a"/>
    <g class="gd-wing"><path d="M-7 -2c2-9 11-15 24-13c-4 4-9 9-13 13z" fill="#fff"/><path d="M-4 -5c4-4 9-7 14-8" stroke="#dbe6ee" stroke-width="1" fill="none"/><path d="M9 -13c4 -1 8 -1 9 -2c-1 3 -5 7 -9 9z" fill="#1d1d1d"/></g></g>`;
}
function cerfvolant({ thumb }) {
  return `<g>${thumb ? '' : '<path d="M0 6C10 60 50 120 70 178" stroke="#6b5b4b" stroke-width=".5" fill="none" opacity=".7"/>'}
    <g class="gd-sway"><path d="M0 -14l12 12l-12 8l-12 -8z" fill="#e8322c"/><path d="M0 -14l12 12l-12 8z" fill="#ff6a45"/>
    <path d="M0 -14v20M-12 -2h24" stroke="#ffd34d" stroke-width=".9"/><circle cx="0" cy="-3" r="3" fill="#ffd34d"/><circle cx="0" cy="-3" r="1.2" fill="#e8322c"/>
    <path d="M0 6q-4 6 0 12q4 6 0 12" stroke="#ffd34d" stroke-width="1.2" fill="none"/>${[10, 18, 26].map(y => `<path d="M-2 ${y}l2 -2l2 2l-2 2z" fill="#2f9ae0"/>`).join('')}</g>${thumb ? '' : tourne('-4 70 178;3 70 178;-4 70 178', 8)}</g>`;
}
function saule({ season }) {
  const r = rnd(21);
  const greens = season === 'automne' ? [['#d9a23a', '#e8b84a'], ['#f2cf5a', '#ffe07a']] : season === 'printemps' ? [['#56b04a', '#6cc455'], ['#a6e36d', '#c8f08a']] : [['#3f9f45', '#56b04a'], ['#8fd85e', '#b4ea74']];
  const bare = season === 'hiver';
  const brin = (x, y, len, c, w) => `<path d="M${f(x)} ${f(y)}c${f(1 + r() * 2)} ${f(len * 0.35)} ${f(-2 + r() * 2)} ${f(len * 0.7)} ${f(r() * 3)} ${f(len)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${bare ? '' : ' stroke-dasharray="3.2 .9"'}/>`;
  let back = '', front = '';
  for (let i = 0; i < 70; i++) {
    const x = 6 + r() * 86, y = 46 + Math.pow(Math.abs(x - 48) / 42, 2) * 22 + r() * 8;
    const len = 46 + r() * 44 - Math.abs(x - 48) * 0.45;
    if (bare) { if (i % 2) back += brin(x, y, len * 0.8, '#8a6a4a', 0.6); continue; }
    if (i % 2) back += brin(x, y, len, greens[0][i % 4 > 1 ? 1 : 0], f(1.3 + r() * 0.8));
    else front += brin(x, y, len * 0.9, greens[1][i % 4 > 1 ? 1 : 0], f(1.1 + r() * 0.8));
  }
  const tufts = bare ? '' : [[22, 56, 14], [40, 44, 17], [62, 42, 16], [82, 54, 13], [50, 58, 15], [30, 66, 10], [74, 66, 10]]
    .map(([x, y, rr]) => `<ellipse cx="${x}" cy="${y}" rx="${rr}" ry="${f(rr * 0.62)}" fill="${greens[0][1]}"/><ellipse cx="${x - 3}" cy="${y - 3}" rx="${f(rr * 0.6)}" ry="${f(rr * 0.32)}" fill="${greens[1][0]}"/>`).join('');
  return `<ellipse cx="40" cy="158" rx="24" ry="5" fill="url(#gv-ombre)"/><g class="gd-wind-hang">${back}</g>
    <path d="M32 158c4-20 2-44 10-70c3-9 7-16 12-21l3 3c-5 6-8 12-10 19c-6 22-4 46-2 69z" fill="#7a4a2a"/>
    <path d="M36 150c2-14 2-30 6-50" stroke="#9c6a3e" stroke-width="1.4" fill="none" opacity=".7"/>
    <path d="M44 100c8-6 18-8 28-6M42 86c-8-6-18-8-26-4M50 72c6-8 14-12 24-12M48 70c-6-8-14-10-22-8" stroke="#7a4a2a" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${bare ? '<path d="M46 99c8-6 16-7 24-5M50 71c6-7 13-10 22-11" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>' : ''}
    ${tufts}<g class="gd-wind-hang" style="--delay:-1.4s">${front}</g>`;
}
function pont() {
  const posts = [0.12, 0.27, 0.42, 0.58, 0.73, 0.88].map(t => {
    const x = qb(120, 190, 262, t), y = qb(152, 94, 152, t);
    return `<path d="M${f(x)} ${f(y)}v-8" stroke="#c7302a" stroke-width="2"/><circle cx="${f(x)}" cy="${f(y - 8.5)}" r="1.4" fill="#ffd34d"/>`;
  }).join('');
  return `<path d="M118 154Q190 92 264 154L256 157Q190 110 126 157Z" fill="url(#gv-rouge)"/><path d="M118 154Q190 92 264 154L256 157Q190 110 126 157Z" fill="url(#gv-m-bois)"/>
    <path d="M127 157Q190 112 255 157" fill="none" stroke="#9b2420" stroke-width="2.4"/>
    <path d="M120 146Q190 84 262 146" fill="none" stroke="#e8432f" stroke-width="2"/>${posts}
    <path d="M121 152.5Q190 92 262 152.5" fill="none" stroke="#ffb199" stroke-width=".8" opacity=".8"/>`;
}
export const pontReflet = () => `<g opacity=".3" transform="translate(400 306) scale(1 -1)">${pont()}</g>`;

function carpe(rot, k, [base, t1, t2]) {
  return at(0, 0, `<ellipse cx="0" cy="1.5" rx="12" ry="4" fill="url(#gv-ombre-eau)"/>
    <path d="M-10 0C-13 -3 -16 -5 -17.5 -4C-15.5 -2 -15.5 2 -17.5 4C-16 5 -13 3 -10 0Z" fill="${t1}" opacity=".85"/>
    <path d="M2 -3C0 -7.5 -3.5 -7.5 -3.5 -5ZM2 3C0 7.5 -3.5 7.5 -3.5 5Z" fill="${t1}" opacity=".8"/>
    <path d="M8 0C8 -3.2 3 -4.3 -2 -3.3C-6 -2.4 -9 -1 -11 0C-9 1 -6 2.4 -2 3.3C3 4.3 8 3.2 8 0Z" fill="${base}"/>
    <ellipse cx="2.5" cy="-1" rx="3.2" ry="1.9" fill="${t2}"/><ellipse cx="-4.5" cy=".8" rx="2.8" ry="1.6" fill="${t2}"/>
    <path d="M6 -1.2c-4-1.6-9-1-13 .2" stroke="#fff" stroke-width=".8" opacity=".55" fill="none" stroke-linecap="round"/>
    <circle cx="6" cy="-1.7" r=".55" fill="#222"/><circle cx="6" cy="1.7" r=".55" fill="#222"/>`, k, rot);
}
const KOI = [['#fff8ef', '#ffd2b0', '#ff6a2a'], ['#ff8a2a', '#ffc08a', '#fff2e0'], ['#ffd84a', '#fff2a8', '#ff9a2a'], ['#ffffff', '#ffd6d6', '#e8322c']];
function carpes({ thumb }) {
  if (thumb) return at(0, 0, carpe(18, 1, KOI[0])) + at(16, 8, carpe(196, 0.95, KOI[1]));
  const swim = (d, path, i) => `<g>${carpe(0, i === 3 ? 0.8 : 0.95, KOI[i])}<animateMotion dur="${d}s" repeatCount="indefinite" rotate="auto" path="${path}"/></g>`;
  return swim(18, 'M560 206a44 12 0 1 0 88 0a44 12 0 1 0 -88 0', 0) + swim(23, 'M690 214a40 9 0 1 1 -80 0a40 9 0 1 1 80 0', 1)
    + swim(15, 'M610 196a30 8 0 1 0 60 0a30 8 0 1 0 -60 0', 2) + swim(26, 'M520 220a36 7 0 1 1 72 0a36 7 0 1 1 -72 0', 3);
}
// Une carpe saute hors de l'étang toutes les 14 s : arc, puis ronds et gouttes là où elle sort et où elle retombe
export function sautCarpe() {
  if (calme()) return '';
  const d = 14, a = 0.82, b = 0.875, y = 206;
  const anim = (attr, values, kt) => `<animate attributeName="${attr}" values="${values}" keyTimes="${kt}" dur="${d}s" repeatCount="indefinite"/>`;
  const rond = (x, t) => `<ellipse cx="${x}" cy="${y}" rx="2" ry=".8" fill="none" stroke="#eef6ff" stroke-width=".8" opacity="0">${anim('rx', '2;2;22;22', `0;${t};${f(t + 0.09)};1`)}${anim('ry', '.8;.8;5;5', `0;${t};${f(t + 0.09)};1`)}${anim('opacity', '0;0;.9;0;0', `0;${t};${f(t + 0.004)};${f(t + 0.09)};1`)}</ellipse>`;
  const goutte = (x, dx, h, t) => `<circle r="1" fill="#eef6ff" opacity="0"><animateMotion path="M${x} ${y}q${dx / 2} ${-h * 2} ${dx} 0" keyPoints="0;0;1;1" keyTimes="0;${t};${f(t + 0.045)};1" calcMode="linear" dur="${d}s" repeatCount="indefinite"/>${anim('opacity', '0;0;1;1;0;0', `0;${t};${f(t + 0.003)};${f(t + 0.035)};${f(t + 0.045)};1`)}</circle>`;
  const eclabousse = (x, t) => rond(x, t) + rond(x, f(t + 0.025)) + [[-9, 6], [-4, 10], [4, 9], [10, 5]].map(([dx, h]) => goutte(x, dx, h, t)).join('');
  return `<g class="gd-saut-carpe" pointer-events="none">${eclabousse(586, a)}${eclabousse(616, b)}<g opacity="0">${carpe(0, 0.9, KOI[1])}<animateMotion path="M584 ${y + 2}Q601 140 618 ${y + 2}" rotate="auto" keyPoints="0;0;1;1" keyTimes="0;${a};${b};1" calcMode="linear" dur="${d}s" repeatCount="indefinite"/>${anim('opacity', '0;0;1;1;0;0', `0;${a};${f(a + 0.002)};${f(b - 0.002)};${b};1`)}</g></g>`;
}
// On nourrit les carpes : des grains tombent en (x, y), trois carpes accourent, gobent, puis repartent (5,6 s)
export function repasCarpes(x, y) {
  const r = Math.random, onde = (cx, cy, d, rx = 3) => `<ellipse class="gd-onde" cx="${f(cx)}" cy="${f(cy)}" rx="${rx}" ry="${f(rx * 0.3)}" fill="none" stroke="#eef6ff" stroke-width=".6" opacity="0" style="--delay:${d}s;animation-iteration-count:1;animation-fill-mode:forwards"/>`;
  let s = '';
  for (let i = 0; i < 6; i++) { const gx = x + (r() - 0.5) * 12, gy = y + (r() - 0.5) * 4; s += `<circle class="gd-grain" cx="${f(gx)}" cy="${f(gy)}" r=".9" fill="#c98a4a" style="--delay:${f(i * 0.06)}s"/>${onde(gx, gy, f(0.3 + i * 0.06))}`; }
  for (let i = 0; i < 3; i++) {
    const a = (r() < 0.5 ? 0 : 180) + (r() - 0.5) * 50;
    s += `<g transform="translate(${f(x + (i - 1) * 5)} ${f(y + (i - 1) * 1.6)}) rotate(${f(a)})"><g class="gd-koi-repas" style="--d:-${f(45 + r() * 20)}px;--delay:${f(i * 0.25)}s">${carpe(0, 0.85, KOI[(i + 1) % KOI.length])}</g></g>`;
  }
  for (const d of [2, 2.5, 3.1]) s += onde(x + (r() - 0.5) * 8, y, d, 2.4);
  return s;
}
// Un insecte posé en (x, y) s'envole, fait une boucle et revient se poser : posé de 0 à t, en vol de t à 1 (sur d secondes)
// Posé, on peut le toucher : il s'envole (garden-pose)
const sePose = (id, x, y, vol, pose, boucle, d, t) => calme() ? at(x, y, pose) : `<g class="gd-insecte" data-act="garden-pose" data-id="${id}" data-d="${d}" data-t="${t}" pointer-events="none">
  <g class="gd-ins-vol" opacity="0">${vol}<animate attributeName="opacity" values="0;1" keyTimes="0;${t}" calcMode="discrete" dur="${d}s" repeatCount="indefinite"/></g>
  <g class="gd-ins-pose"><circle r="10" fill="transparent" pointer-events="all"/>${pose}<animate attributeName="opacity" values="1;0" keyTimes="0;${t}" calcMode="discrete" dur="${d}s" repeatCount="indefinite"/></g>
  <animateMotion path="M${x} ${y}${boucle}" keyPoints="0;0;1" keyTimes="0;${t};1" calcMode="spline" keySplines="0 0 1 1;.45 0 .55 1" dur="${d}s" repeatCount="indefinite"/></g>`;
// Une libellule se pose sur la massette du roseau, un papillon sur l'azalée du bord de l'étang (ailes qui battent lentement)
export const seposent = (lib, pap) => (lib ? sePose('libellules', 763, 139, at(0, 0, libellule(), 1, -6), at(0, 0, libellule().replace('class="gd-flutter"', ''), 1, -6), 'C723 109 653 159 693 179S773 114 763 139', 13, 0.45) : '')
  + (pap ? sePose('papillons', 698, 130, papillon('#ffcc33', '#ff8a1f'), papillon('#ffcc33', '#ff8a1f').replace('class="gd-flutter"', 'class="gd-flutter" style="animation-duration:1.7s"'), 'C738 80 808 120 778 90S668 70 698 130', 16, 0.4) : '');
function nenuphar(x, y, r, rot, autumn) {
  const ry = r * 0.42, a1 = (rot - 12) * Math.PI / 180, a2 = (rot + 12) * Math.PI / 180;
  const p = `M${x} ${y}L${f(x + r * Math.cos(a2))} ${f(y + ry * Math.sin(a2))}A${r} ${f(ry)} 0 1 1 ${f(x + r * Math.cos(a1))} ${f(y + ry * Math.sin(a1))}Z`;
  return `<ellipse cx="${x + 1}" cy="${f(y + 1.2)}" rx="${r}" ry="${f(ry)}" fill="#0b5f7f" opacity=".25"/><path d="${p}" fill="${autumn ? '#b8a23a' : 'url(#gv-feuille)'}"/>
    <path d="M${x} ${y}l${f(-r * 0.7)} ${f(-ry * 0.4)}M${x} ${y}l${f(-r * 0.2)} ${f(ry * 0.8)}M${x} ${y}l${f(r * 0.6)} ${f(ry * 0.6)}" stroke="${autumn ? '#8a7a2a' : '#2c8a46'}" stroke-width=".6" opacity=".7"/>
    <ellipse cx="${f(x - r * 0.35)}" cy="${f(y - ry * 0.35)}" rx="${f(r * 0.35)}" ry="${f(ry * 0.25)}" fill="#c8f59a" opacity="${autumn ? 0.2 : 0.55}"/>`;
}
// etat : ouvert, ferme (bouton), eclot (s'ouvre lentement) ou referme (se ferme lentement)
function fleurLotus(x, y, k, etat = 'ouvert') {
  if (calme()) etat = { eclot: 'ouvert', referme: 'ferme' }[etat] || etat;
  const bouge = etat === 'eclot' || etat === 'referme', lent = (attr, a, b, type = '') => `<animate${type ? 'Transform' : ''} attributeName="${attr}"${type} values="${a};${b}" dur="7s" begin="1s" fill="freeze" calcMode="spline" keySplines=".4 0 .2 1"/>`;
  const petal = (rot, s = 1) => {
    const ferme = f(rot * 0.16), [a, b] = etat === 'eclot' ? [ferme, rot] : [rot, ferme];
    return `<g transform="scale(${s})"><path d="M0 0C-4 -4 -3.4 -10 0 -13C3.4 -10 4 -4 0 0Z" fill="url(#gv-lotus)" transform="rotate(${etat === 'ouvert' ? rot : etat === 'ferme' ? ferme : a})">${bouge ? lent('transform', a, b, ' type="rotate"') : ''}</path></g>`;
  };
  const coeur = etat === 'ferme' ? '' : `<ellipse cx="0" cy="-2" rx="3" ry="1.4" fill="#ffd34d"${etat === 'ouvert' ? '/>' : `>${lent('opacity', etat === 'eclot' ? 0 : 1, etat === 'eclot' ? 1 : 0)}</ellipse>`}`;
  return at(x, y, `${petal(-62, 0.8)}${petal(62, 0.8)}${petal(-35, 0.95)}${petal(35, 0.95)}${petal(-14)}${petal(14)}${petal(0, 1.05)}${coeur}`, k);
}
function lotus({ season, time }) {
  if (season === 'hiver') return '<path d="M690 196l-3 -10M712 208l2 -9M674 212l-2 -8" stroke="#8a6a3a" stroke-width="1.2" stroke-linecap="round"/><circle cx="687" cy="185" r="2.4" fill="#8a6a3a"/>';
  const aut = season === 'automne';
  return `${nenuphar(690, 198, 11, 30, aut)}${nenuphar(712, 210, 9, 200, aut)}${nenuphar(670, 214, 8, 120, aut)}${nenuphar(718, 186, 7, -40, aut)}${nenuphar(550, 176, 7, 10, aut)}
    ${bloom(season) ? (e => `${fleurLotus(692, 196, 1.15, e)}${fleurLotus(718, 184, 0.85, e)}${fleurLotus(673, 212, 0.75, e)}`)({ aube: 'eclot', soir: 'referme', nuit: 'ferme' }[time]) : '<circle cx="692" cy="190" r="3" fill="#7a8a3a"/><path d="M692 193v6" stroke="#6a7a2a" stroke-width="1.2"/>'}`;
}
function canard(male) {
  const corps = male
    ? `<path d="M-9 0C-9 -5 -4 -8 2 -8C7 -8 10 -5 11.5 -2C12.5 0 10.5 1 8 1H-7C-9 1-9 .5-9 0Z" fill="#d99550"/>
       <path d="M0 -8C5 -9 10 -6 12 -2C9 -4 5 -6 0 -6Z" fill="#3b3753"/>
       <path d="M2 -8C3 -13.5 6.5 -14.5 8.5 -12.5C7.5 -10.5 6.5 -8.5 5 -7Z" fill="#ff8a1f"/><path d="M4 -9.5l3-3.5" stroke="#fff" stroke-width=".6"/>
       <path d="M-9 0C-10 -4 -8 -8 -5 -9C-4 -6 -5 -2 -4 1H-8Z" fill="#7b2f5c"/><path d="M-5 -9c-.5 3 0 6 1 9" stroke="#fff" stroke-width=".7" fill="none"/>
       <circle cx="-8" cy="-11" r="4.6" fill="#2f7d6d"/><path d="M-11.5 -13C-8 -17.5 -3 -15.5 0 -11C-3 -12 -6 -11 -8 -9Z" fill="#c9442a"/>
       <path d="M-10.5 -12.4C-7 -14.4 -3 -13 0 -10.2L-1 -9.2C-4 -11 -7 -11.6 -9.8 -10.8Z" fill="#fff"/>
       <path d="M-11.5 -10C-12.5 -6.5 -10 -5.5 -6.5 -6.8C-8 -8 -9 -9 -9.4 -10Z" fill="#ffad3b"/>
       <path d="M-12.4 -11.2L-16.2 -10.2L-12.4 -9.2Z" fill="#e83a2c"/><circle cx="-9.8" cy="-11.8" r=".9" fill="#111"/>`
    : `<path d="M-9 0C-9 -5 -4 -8 2 -8C7 -8 10 -5 11.5 -2C12.5 0 10.5 1 8 1H-7C-9 1-9 .5-9 0Z" fill="#b39a7c"/>
       <path d="M1 -8C6 -8.5 10 -6 12 -2C9 -4 5 -6 1 -6Z" fill="#6f5a48"/>
       <g fill="#f4e8d6">${[[-5, -4], [-2, -2], [1, -4.5], [3, -1.6], [6, -3.6], [-3.5, -6], [8, -1.6]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="1" ry=".7"/>`).join('')}</g>
       <path d="M-9 0C-10 -4 -8 -8 -5 -9C-4 -6 -5 -2 -4 1H-8Z" fill="#cdbda6"/>
       <circle cx="-8" cy="-11" r="4.6" fill="#8e8a86"/><path d="M-11 -13.5C-8 -17 -3 -15.5 0 -11.5C-3 -12.5 -6 -12 -8 -10.5Z" fill="#7a7672"/>
       <circle cx="-9.6" cy="-11.6" r="1.9" fill="#fff"/><path d="M-8.6 -11.4C-6 -11 -3.5 -10.6 -1.6 -9.6" stroke="#fff" stroke-width=".9" fill="none"/>
       <circle cx="-9.8" cy="-11.6" r=".9" fill="#111"/><path d="M-12.4 -11.2L-15.8 -10.2L-12.4 -9.2Z" fill="#c98a7a"/>`;
  return `<ellipse cx="1" cy="1.2" rx="14" ry="2.4" fill="#0b4f7a" opacity=".22"/><g opacity=".25" transform="translate(0 2) scale(1 -.6)">${corps}</g>${corps}
    <path d="M-12 1.5q12 2.5 26 0" stroke="#fff" stroke-width=".9" fill="none" opacity=".7"/>`;
}
const canards = () => `<g class="gd-bob" style="animation-duration:11s">${at(0, 0, canard(true), 1.25)}${at(28, 6, canard(false), 1.15)}</g>`;
function barque() {
  return `<g class="gd-bob" style="animation-duration:9s"><ellipse cx="0" cy="2" rx="22" ry="2.6" fill="#0b4f7a" opacity=".25"/>
    <path d="M-22 -6q22 12 44 0l-3 6q-19 6 -38 0z" fill="url(#gv-bois)"/><path d="M-21 -5.4q21 11 42 0" stroke="#d9a26a" stroke-width="1.2" fill="none"/>
    <path d="M-6 -6v-9h10v9" fill="#3a74c9"/><circle cx="-1" cy="-18" r="3.4" fill="#f2c9a0"/>
    <path d="M-9 -19q8 -9 16 0z" fill="#e8c06a"/><path d="M-9 -19h16" stroke="#b8902e" stroke-width=".8"/>
    <path d="M4 -12L26 -30" stroke="#7a4a2a" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M12 -6c0-3 2-5 4-5c2 0 3 1 3 3l3 1l-3 .6c0 1-1 1-2 1z" fill="#2a2f3a"/><circle cx="17" cy="-9" r=".6" fill="#ffd34d"/></g>`;
}
function grenouille() {
  return `${nenuphar(0, 3, 9, 90)}<ellipse cx="0" cy="1" rx="7" ry="1.8" fill="#1f6d39" opacity=".35"/><g class="gd-jump">
    <path d="M-7 0c-1-3 1-5 3-5M7 0c1-3-1-5-3-5" stroke="#3ea33c" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <ellipse cx="0" cy="-4" rx="6" ry="4.6" fill="#5cc43e"/><ellipse cx="0" cy="-2.6" rx="3.6" ry="2.6" fill="#d9f5a0"/>
    <circle cx="-3.2" cy="-8.2" r="2.4" fill="#5cc43e"/><circle cx="3.2" cy="-8.2" r="2.4" fill="#5cc43e"/>
    <circle cx="-3.2" cy="-8.4" r="1.5" fill="#fff"/><circle cx="3.2" cy="-8.4" r="1.5" fill="#fff"/><circle cx="-3" cy="-8.3" r=".8" fill="#111"/><circle cx="3" cy="-8.3" r=".8" fill="#111"/>
    <path d="M-2.4 -5.4q2.4 1.6 4.8 0" stroke="#2c7a2a" stroke-width=".6" fill="none"/>
    <circle cx="-4.6" cy="-4" r=".9" fill="#ff8fb0" opacity=".7"/><circle cx="4.6" cy="-4" r=".9" fill="#ff8fb0" opacity=".7"/></g>`;
}
function tortue() {
  return `<ellipse cx="0" cy="-1" rx="11" ry="5" fill="url(#gv-pierre)"/><ellipse cx="-2" cy="-3" rx="4" ry="1.4" fill="#fff" opacity=".5"/>
    <g class="gd-crawl" style="animation-duration:11s"><path d="M-8 -5c-3 0-5-1.6-5-3.4c0-1.4 1.6-2 3.2-1.4" fill="#8fcf5a"/><circle cx="-12" cy="-8.4" r="2.6" fill="#8fcf5a"/><circle cx="-13" cy="-9" r=".6" fill="#111"/>
    <path d="M-8 -5c0-6 4-9 9-9s9 3 9 9z" fill="#4b8f3a"/>
    <path d="M-3.5 -5l1-5h5l1 5M-6.5 -7.5l3 -2.5M6.5 -7.5l-3 -2.5" stroke="#a6dd72" stroke-width=".9" fill="none"/>
    <path d="M-5 -5l-1 2M5 -5l1 2" stroke="#8fcf5a" stroke-width="2" stroke-linecap="round"/></g>`;
}
function libellule() {
  const w = '<g class="gd-flutter"><ellipse cx="-3" cy="-2.4" rx="4.4" ry="1.3" fill="#e6f8ff" opacity=".85" transform="rotate(-18)"/><ellipse cx="-3" cy="2.4" rx="4.4" ry="1.3" fill="#e6f8ff" opacity=".85" transform="rotate(18)"/></g>';
  return `${w}<ellipse cx="2" cy="-2.2" rx="4" ry="1.2" fill="#e6f8ff" opacity=".8" transform="rotate(14)"/><ellipse cx="2" cy="2.2" rx="4" ry="1.2" fill="#e6f8ff" opacity=".8" transform="rotate(-14)"/>
    <path d="M-10 0H3" stroke="#1f6fe0" stroke-width="1.4" stroke-linecap="round"/><circle cx="4" cy="0" r="1.5" fill="#2fb2ff"/>`;
}
function libellules({ thumb }) {
  const hit = '<circle r="9" fill="transparent"/>';
  if (thumb) return at(0, 0, libellule(), 1, -10) + at(18, -8, libellule(), 0.9, 20);
  return `<g>${hit}${at(0, 0, libellule(), 1, -10)}<animateMotion dur="7s" repeatCount="indefinite" path="M606 176q10-8 18 0t-8 8t-10-8z"/></g>
    <g>${hit}${at(0, 0, libellule(), 0.9, 20)}<animateMotion dur="9s" repeatCount="indefinite" path="M652 166q12-6 20 2t-10 6t-10-8z"/></g>`;
}
function papillon(c1, c2) {
  return `<circle r="8" fill="transparent"/><g class="gd-flutter"><path d="M0 0C-3 -7 -9 -8 -9 -3C-9 0 -4 1 0 0Z" fill="${c1}"/><path d="M0 0C3 -7 9 -8 9 -3C9 0 4 1 0 0Z" fill="${c1}"/>
    <path d="M0 0C-3 4 -6 5 -6 2.4C-6 1 -3 .4 0 0ZM0 0C3 4 6 5 6 2.4C6 1 3 .4 0 0Z" fill="${c2}"/>
    <circle cx="-5" cy="-3.6" r="1" fill="#fff" opacity=".8"/><circle cx="5" cy="-3.6" r="1" fill="#fff" opacity=".8"/></g>
    <path d="M0 -3V3" stroke="#3a2a1a" stroke-width="1.1" stroke-linecap="round"/><path d="M0 -3l-1.6 -2.6M0 -3l1.6 -2.6" stroke="#3a2a1a" stroke-width=".5"/>`;
}
const papillons = ({ thumb }) => thumb ? at(0, 0, papillon('#ffcc33', '#ff8a1f'), 1, -10) + at(18, 4, papillon('#ff7ab6', '#ffb3d6'), 0.85, 12)
  : at(700, 168, `<g class="gd-drift"><g transform="rotate(-10)">${papillon('#ffcc33', '#ff8a1f')}</g></g>`) + at(510, 140, `<g class="gd-drift" style="--delay:-2.2s"><g transform="rotate(12) scale(.85)">${papillon('#ff7ab6', '#ffb3d6')}</g></g>`)
    + at(300, 200, `<g class="gd-drift" style="--delay:-4s"><g transform="scale(.8)">${papillon('#7ad0ff', '#c4ecff')}</g></g>`);
function lucioles({ lit, thumb }) {
  const r = rnd(42);
  let s = '';
  const n = thumb ? 6 : 16;
  for (let i = 0; i < n; i++) {
    const x = f(thumb ? r() * 36 - 18 : 420 + r() * 380), y = f(thumb ? r() * 20 - 14 : 140 + r() * 80), d = `--delay:-${f(r() * 5)}s`;
    s += lit || thumb ? `<circle class="gd-fly gd-blink" cx="${x}" cy="${y}" r="3.6" fill="url(#gv-lueur)" style="${d}"/><circle class="gd-fly gd-blink" cx="${x}" cy="${y}" r="1.2" fill="#f7ef8a" style="${d}"/>`
      : `<circle class="gd-fly gd-blink" cx="${x}" cy="${y}" r="1" fill="#c9b64a" style="${d}"/>`;
  }
  return s;
}
function pavillon({ lit, season }) {
  const col = x => `<rect x="${x - 2}" y="-44" width="4" height="40" fill="#d5372b"/><rect x="${x - 2}" y="-44" width="1.4" height="40" fill="#ff7a5a" opacity=".6"/>`;
  const lamp = x => `<g>${lit ? `<g class="gd-glow">${glow(x, -36, 9)}</g>` : ''}<path d="M${x} -46v3" stroke="#7a3a2a" stroke-width=".8"/><ellipse cx="${x}" cy="-38" rx="3" ry="4" fill="${lit ? '#ffcf5a' : '#e8322c'}"/><path d="M${x - 1.6} -41.6h3.2M${x - 1.6} -34.4h3.2" stroke="#ffd34d" stroke-width=".9"/><path d="M${x} -34v3" stroke="#ffd34d" stroke-width=".8"/>${tourne(`-6 ${x} -46;6 ${x} -46;-6 ${x} -46`, x > 0 ? 3 : 3.4)}</g>`;
  return `<ellipse cx="0" cy="2" rx="50" ry="5" fill="url(#gv-ombre)"/>
    <path d="M-46 0h92l-4 -6h-84z" fill="#e9dcc2"/><path d="M-42 -6h84v2h-84z" fill="#cdbb98"/>
    <path d="M-10 0h20l-2 6h-16z" fill="#e9dcc2" transform="translate(0 0)"/>
    ${col(-34)}${col(-12)}${col(12)}${col(34)}
    <path d="M-38 -14h76" stroke="#c7302a" stroke-width="1.6"/>${[-30, -24, -18, -6, 0, 6, 18, 24, 30].map(x => `<path d="M${x} -14v-6" stroke="#c7302a" stroke-width="1"/>`).join('')}<path d="M-38 -20h76" stroke="#c7302a" stroke-width="1.2"/>
    <path d="M-44 -44h88" stroke="#2a8f86" stroke-width="3"/>
    <path d="M-56 -46q16 4 30 -6l26 -10l26 10q14 10 30 6q-8 -2 -12 -8l-44 -20l-44 20q-4 6 -12 8z" fill="url(#gv-tuile)"/>
    <path d="M-56 -46q16 4 30 -6l26 -10l26 10q14 10 30 6" stroke="#ffd34d" stroke-width="1" fill="none"/>
    <path d="M-34 -66q10 2 18 -4l16 -8l16 8q8 6 18 4q-6 -2 -9 -6l-25 -14l-25 14q-3 4 -9 6z" fill="url(#gv-tuile)"/>
    <path d="M0 -82v-8" stroke="url(#gv-or)" stroke-width="2.2"/><circle cx="0" cy="-91" r="2.4" fill="url(#gv-or)"/>
    <rect x="-8" y="-56" width="16" height="7" rx="1" fill="#1d3a6a"/><text x="0" y="-50.6" text-anchor="middle" font-size="5.6" fill="#ffd34d" font-weight="700">亭</text>
    ${season === 'hiver' ? '<path d="M-50 -47q14 2 24 -6l26 -10l26 10q10 8 24 6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>' : ''}
    ${lamp(-23)}${lamp(23)}`;
}
function portelune({ season }) {
  return `<ellipse cx="0" cy="2" rx="58" ry="4" fill="url(#gv-ombre)"/>
    <path d="M-54 0V-48H54V0ZM0 -44a20 20 0 1 0 0.01 0Z" fill="url(#gv-mur)" fill-rule="evenodd"/>
    <path d="M-20 -24a20 20 0 1 1 40 0a20 20 0 1 1 -40 0" fill="none" stroke="#b8a888" stroke-width="2.4"/>
    <path d="M-58 -48h116l-4 -6h-108z" fill="url(#gv-tuile)"/><path d="M-58 -48h116" stroke="#0f4a46" stroke-width="1.4"/>
    ${[-50, -38, -26, 26, 38, 50].map(x => `<path d="M${x} -54v6" stroke="#1d6a64" stroke-width="1"/>`).join('')}
    <rect x="-46" y="-36" width="14" height="14" fill="#cdbb98"/><path d="M-46 -29h14M-39 -36v14M-44 -34l10 10M-34 -34l-10 10" stroke="#8a7a5a" stroke-width=".9"/>
    <rect x="32" y="-36" width="14" height="14" fill="#cdbb98"/><path d="M32 -29h14M39 -36v14M34 -34l10 10M44 -34l-10 10" stroke="#8a7a5a" stroke-width=".9"/>
    ${season === 'hiver' ? '<path d="M-58 -55h116" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' : ''}`;
}
function lion(left) {
  const s = `<path d="M-8 0h16v-5h-16z" fill="url(#gv-roche)"/><path d="M-9 -5h18v-2h-18z" fill="#8f9cab"/>
    <path d="M-6 -7c0-6 2-10 6-10s7 3 7 6v4z" fill="#b9a98a"/>
    <circle cx="-2" cy="-19" r="6.4" fill="#c9b994"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<circle cx="-2" cy="-24.4" r="2" fill="#a89870" transform="rotate(${a} -2 -19)"/>`).join('')}
    <circle cx="-2" cy="-19" r="4.6" fill="#d8caa8"/><circle cx="-3.6" cy="-20" r=".9" fill="#3a3020"/><circle cx="-.4" cy="-20" r=".9" fill="#3a3020"/><path d="M-4 -17q2 1.6 4 0" stroke="#3a3020" stroke-width=".7" fill="none"/>
    ${left ? '<circle cx="5" cy="-9" r="3" fill="#e8c05a"/><path d="M3 -10.4l4 2.8M3 -7.6l4 -2.8" stroke="#b8902e" stroke-width=".6"/>' : '<circle cx="5" cy="-9" r="2.6" fill="#c9b994"/><circle cx="5.6" cy="-9.4" r=".5" fill="#3a3020"/>'}`;
  return left ? s : flip(s);
}
const lions = () => `${at(-36, 0, lion(true))}${at(36, 0, lion(false))}`;
function lampions({ lit }) {
  const l = (x, y, d) => `<g>${lit ? `<g class="gd-glow" style="--delay:-${d}s">${glow(x, y, 11)}</g>` : ''}<path d="M${x} ${y - 7}v-3" stroke="#7a3a2a" stroke-width=".8"/><ellipse cx="${x}" cy="${y}" rx="5" ry="6" fill="${lit ? '#ffb03a' : '#e8322c'}"/><ellipse cx="${x - 1.6}" cy="${y - 1}" rx="1.4" ry="3.6" fill="#fff" opacity=".25"/>
    <path d="M${x - 3} ${y - 5.4}h6M${x - 3} ${y + 5.4}h6" stroke="#ffd34d" stroke-width="1.2"/><path d="M${x} ${y + 6}v5M${x - 1} ${y + 6}v4M${x + 1} ${y + 6}v4" stroke="#ffd34d" stroke-width=".7"/>${tourne(`-5 ${x} ${y - 10};5 ${x} ${y - 10};-5 ${x} ${y - 10}`, 2.6 + d)}</g>`;
  return `<ellipse cx="0" cy="1" rx="26" ry="2.6" fill="url(#gv-ombre)"/>
    <path d="M-24 0v-40M24 0v-40" stroke="url(#gv-bois)" stroke-width="2.6"/><circle cx="-24" cy="-41" r="1.8" fill="#ffd34d"/><circle cx="24" cy="-41" r="1.8" fill="#ffd34d"/>
    <path d="M-24 -38q24 10 48 0" stroke="#7a3a2a" stroke-width=".8" fill="none"/>${l(-12, -26, 0)}${l(0, -23, .5)}${l(12, -26, .25)}`;
}
function paon() {
  const r = rnd(8);
  let fan = '';
  for (let i = 0; i < 13; i++) {
    const a = -160 + i * 11.5, rad2 = a * Math.PI / 180, x = f(Math.cos(rad2) * 22), y = f(Math.sin(rad2) * 18 - 8);
    fan += `<path d="M0 -8L${x} ${y}" stroke="#3a9a6a" stroke-width="1.6"/><ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.4" fill="#2bb07a" transform="rotate(${f(a + 90)} ${x} ${y})"/>
      <circle cx="${x}" cy="${y}" r="2.2" fill="#ffd34d"/><circle cx="${x}" cy="${y}" r="1.3" fill="#1f5fd0"/><circle cx="${x}" cy="${y}" r=".6" fill="#0a1f4a"/>`;
  }
  void r;
  return `<ellipse cx="0" cy="1" rx="18" ry="2.6" fill="url(#gv-ombre)"/><g class="gd-fan">${fan}</g>
    <path d="M-2 0v-4M2 0v-4" stroke="#8a6a4a" stroke-width="1"/>
    <ellipse cx="0" cy="-9" rx="5" ry="6.4" fill="#1f6fd6"/><ellipse cx="-1.4" cy="-11" rx="1.6" ry="3" fill="#5ab0ff" opacity=".6"/>
    <path d="M0 -14c-1-4 0-8 1-10" stroke="#1f6fd6" stroke-width="3" stroke-linecap="round" fill="none"/>
    <circle cx="1" cy="-25" r="2.6" fill="#1f6fd6"/><path d="M3 -25.4l3 1l-3 .6z" fill="#e8c05a"/><circle cx="1.6" cy="-25.8" r=".6" fill="#111"/>
    <path d="M0 -28l-1 -4M1 -28l0 -4.4M2 -28l1 -4" stroke="#1f6fd6" stroke-width=".5"/><circle cx="-1" cy="-32" r=".8" fill="#2bb07a"/><circle cx="1" cy="-32.4" r=".8" fill="#2bb07a"/><circle cx="3" cy="-32" r=".8" fill="#2bb07a"/>`;
}
function arcenciel({ time }) {
  const c = ['#ff5a5a', '#ffa53a', '#ffe14a', '#5ad16a', '#3ab0ff', '#7a6aff'];
  return `<g opacity="${time === 'nuit' ? 0.15 : 0.5}" fill="none">${c.map((col, i) => `<path d="M${-380 + i * 4} 0A${380 - i * 4} ${170 - i * 4} 0 0 1 ${380 - i * 4} 0" stroke="${col}" stroke-width="4.4"/>`).join('')}</g>`;
}
function dragon({ thumb } = {}) {
  const body = 'M-56 -6C-44 -22 -30 -22 -18 -8C-6 6 8 6 20 -8C32 -22 46 -22 58 -8';
  // Ondulation : le corps passe d'une vague à la vague décalée (même tracé, points déplacés)
  const vague = smil('d', `${body};M-56 -6C-44 6 -30 6 -18 -6C-6 -20 8 -20 20 -6C32 6 46 6 58 -8;${body}`, 3.2);
  const fins = [];
  for (let t = 0.08; t < 0.95; t += 0.075) fins.push(t);
  return `<g class="${thumb ? '' : 'gd-cross'}"><g class="gd-float"><path d="${body}" stroke="#c98a1a" stroke-width="11" fill="none" stroke-linecap="round">${vague}</path>
    <path d="${body}" stroke="url(#gv-or)" stroke-width="9" fill="none" stroke-linecap="round">${vague}</path>
    <path d="${body}" stroke="#fff3c4" stroke-width="2.4" fill="none" stroke-dasharray="2 3" transform="translate(0 2.6)" opacity=".8">${vague}</path>
    <path d="${body}" stroke="#e8322c" stroke-width="2" fill="none" stroke-dasharray="3 2.4" transform="translate(0 -4.6)">${vague}</path>
    <path d="M58 -8l10 -6l-3 6l4 5z" fill="#e8322c"/>
    ${[['M-20 -2l-3 6', 7.9], ['M18 -3l3 6', 0], ['M38 -14l-2 6', 21]].map(([d, dy]) => `<path d="${d}" stroke="#c98a1a" stroke-width="2" stroke-linecap="round">${dy && !calme() ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 ${dy};0 0" dur="3.2s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>` : ''}</path>`).join('')}

    <path d="M-56 -6c-4-6-12-8-16-4c-2 2-2 6 2 8c4 2 10 2 14-4z" fill="url(#gv-or)"/>
    <path d="M-70 -2l-6 4l7 -1z" fill="#fff"/><path d="M-72 -6c-4 0-6 -2-8 -4M-71 -1c-4 2-8 2-10 6" stroke="#e8322c" stroke-width=".9" fill="none" stroke-linecap="round"/>
    <path d="M-62 -11l-4 -8M-58 -12l0 -8" stroke="#c98a1a" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M-56 -10c4-4 8-4 10-2" stroke="#e8322c" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="-65" cy="-6" r="1.4" fill="#fff"/><circle cx="-65.4" cy="-6" r=".8" fill="#111"/></g></g>`;
}
function phenix({ thumb } = {}) {
  return `<g class="${thumb ? '' : 'gd-cross'}" style="--delay:-21s"><g class="gd-float" style="animation-duration:6.5s">
    <path d="M8 2c10 4 24 4 34 14M8 3c12 0 26 -2 36 4M6 4c8 6 18 12 22 22" stroke="#ff6a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M8 2c10 4 24 4 34 14M6 4c8 6 18 12 22 22" stroke="#ffd34d" stroke-width=".8" fill="none"/>
    <circle cx="42" cy="16" r="2.6" fill="#2bb0a0"/><circle cx="44" cy="7" r="2.4" fill="#2bb0a0"/><circle cx="28" cy="26" r="2.6" fill="#2bb0a0"/>
    <ellipse cx="0" cy="0" rx="10" ry="5" fill="#e8322c"/><ellipse cx="-2" cy="1.6" rx="6" ry="2.2" fill="#ffb03a"/>
    <path d="M-8 -2c-4-4-6-6-10-6" stroke="#e8322c" stroke-width="3" stroke-linecap="round" fill="none"/>
    <circle cx="-18" cy="-8" r="2.8" fill="#e8322c"/><path d="M-20.6 -8l-4 1.6l4 .6z" fill="#ffd34d"/><circle cx="-18.6" cy="-8.6" r=".7" fill="#111"/>
    <path d="M-17 -10.6c1-4 4-6 6-5M-18 -10.6c0-4 2-7 4-7" stroke="#ffd34d" stroke-width=".9" fill="none" stroke-linecap="round"/>
    <g class="gd-wing"><path d="M-4 -3c2-10 12-16 24-14c-4 3-8 6-10 10c-4 2-8 4-14 4z" fill="#ff8a2a"/><path d="M4 -10c4-3 10-5 16-7c-3 4-6 7-10 9z" fill="#ffd34d"/></g></g></g>`;
}
function kongming({ lit, thumb }) {
  const l = (x, y, k, d) => at(x, y, `<g class="gd-rise" style="--delay:${d}s">${lit ? '<circle cy="2" r="15" fill="url(#gv-lueur)"/>' : ''}
    <path d="M-5.6 -9c1.6 -1.4 9.6 -1.4 11.2 0l1.8 14c-1.8 2.2 -12.8 2.2 -14.8 0z" fill="${lit ? '#ffcf86' : '#fff1d2'}"/>
    <path d="M-5.6 -9c1.6 -1.4 9.6 -1.4 11.2 0l.7 5h-12.6z" fill="#ff6a45"/>
    <path d="M-7.6 5c2 2.2 13 2.2 15 0" stroke="#e8a04a" stroke-width="1" fill="none"/>
    <path d="M-6.4 -4h12.8" stroke="#ffe07a" stroke-width=".8"/>
    <path d="M-1.8 -0.6h3.6M0 -2.4v6M-2.4 1.8h4.8" stroke="#e8322c" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M-3 -9.2l-1 -3M3 -9.2l1 -3" stroke="#e8a04a" stroke-width=".8"/>
    ${lit ? '<ellipse cy="5.6" rx="2.4" ry="3" fill="#ffb347"/><ellipse cy="5.8" rx="1.1" ry="1.8" fill="#fff6c8"/>' : '<ellipse cy="5.4" rx="2" ry="1" fill="#ffb347" opacity=".8"/>'}
    <path d="M-4 -7q-.6 4 -.2 9" stroke="#fff" stroke-width="1" fill="none" opacity=".55" stroke-linecap="round"/></g>`, k);
  return thumb ? l(0, 0, 1, 0) + l(14, -9, 0.8, 0) : l(0, 0, 1, 0) + l(22, -22, 0.8, -2.6) + l(40, 2, 0.62, -5);
}

// La liste : où chaque élément se place dans le rouleau, et le cadre de sa vignette

/* ---------- Zone 4 (le ruisseau) et nouveaux éléments ---------- */

// Arbre « de fond » : des touffes rondes sur des branches ; en hiver, les branches nues sous la neige
function arbreFond(pts, [c1, c2], season, extra = '') {
  const bare = season === 'hiver';
  const branches = `<path d="M0 0C-1 -8 1 -14 0 -18${pts.map(([x, y]) => `M0 -16Q${f(x * 0.3)} ${f(y * 0.6)} ${x} ${y}`).join('')}" stroke="#7a4a2a" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M-2 0h4l-1 -16h-2z" fill="#7a4a2a"/>`;
  if (bare) return `<ellipse cx="0" cy="1" rx="14" ry="2.4" fill="url(#gv-ombre)"/>${branches}<path d="${pts.map(([x, y]) => `M${f(x * 0.6)} ${f(y * 0.8 - 1)}L${x} ${f(y - 1)}`).join('')}" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`;
  return `<ellipse cx="0" cy="1" rx="14" ry="2.4" fill="url(#gv-ombre)"/>${branches}
    ${pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c1}"/>`).join('')}
    ${pts.map(([x, y, r]) => `<circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.5)}" fill="${c2}" opacity=".85"/>`).join('')}${extra}`;
}
function pecher({ season }) {
  const pts = [[-12, -30, 9], [0, -37, 11], [12, -30, 9], [-5, -24, 8], [8, -23, 8]];
  const r = rnd(7);
  const dots = (n, c, rr) => Array.from({ length: n }, () => `<circle cx="${f(r() * 36 - 18)}" cy="${f(-20 - r() * 24)}" r="${rr}" fill="${c}"/>`).join('');
  const look = { printemps: [['#ffb3cc', '#ffe0ea'], dots(16, '#ff5c8f', 1.3)], ete: [['#5cb84f', '#8fd85e'], [[-10, -26], [6, -32], [12, -22], [-2, -20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#ffb36b"/><circle cx="${x - 0.8}" cy="${y - 0.8}" r="1.3" fill="#ff7a7a" opacity=".8"/>`).join('')], automne: [['#f0a43a', '#f7c95e'], ''], hiver: [['#fff', '#fff'], ''] }[season];
  return arbreFond(pts, look[0], season, look[1]);
}
function ginkgo({ season }) {
  const pts = [[0, -52, 9], [-8, -42, 9], [8, -42, 9], [-11, -30, 9], [11, -30, 9], [0, -34, 11]];
  const gold = season === 'automne';
  const fallen = gold ? Array.from({ length: 9 }, (_, i) => `<path d="M${-16 + i * 4} ${i % 2 ? 0 : 2}l2 -2.4l2 2.4z" fill="#ffd21f"/>`).join('') : '';
  return arbreFond(pts, { printemps: ['#8fd85e', '#c4f08e'], ete: ['#5cb84f', '#8fd85e'], automne: ['#ffc21f', '#ffe56a'], hiver: ['#fff', '#fff'] }[season], season, fallen);
}
function erable({ season }) {
  const pts = [[-16, -30, 9], [-4, -38, 11], [10, -36, 10], [18, -27, 8], [0, -26, 10], [-10, -22, 7]];
  return arbreFond(pts, { printemps: ['#8fd85e', '#d6f0a0'], ete: ['#4fae4c', '#7cc96a'], automne: ['#e8402e', '#ff8a4a'], hiver: ['#fff', '#fff'] }[season], season);
}
function osmanthe({ season }) {
  const pts = [[0, -30, 12], [-10, -24, 9], [10, -24, 9], [-5, -36, 8], [6, -37, 8]];
  const r = rnd(11);
  const fleurs = season === 'automne' ? Array.from({ length: 26 }, () => `<circle cx="${f(r() * 30 - 15)}" cy="${f(-18 - r() * 26)}" r=".9" fill="#ffb020"/>`).join('') : '';
  // Toujours vert : en hiver, de la neige sur le feuillage
  if (season === 'hiver') return arbreFond(pts, ['#2f8a45', '#4fae4c'], 'ete', pts.map(([x, y, rr]) => `<ellipse cx="${x}" cy="${y - rr * 0.7}" rx="${rr * 0.7}" ry="${f(rr * 0.3)}" fill="#fff"/>`).join(''));
  return arbreFond(pts, ['#2f8a45', '#4fae4c'], season, fleurs);
}
function cascade({ season }) {
  if (season === 'hiver') return '<path d="M1460 44C1458 72 1462 102 1458 128H1474C1470 102 1474 72 1472 44Z" fill="#e8f6ff"/><path d="M1462 46v8M1466 46v12M1470 46v7" stroke="#b9dcf0" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="1466" cy="44" rx="9" ry="3" fill="#cfdbe6"/>';
  return `<ellipse cx="1466" cy="44" rx="9" ry="3" fill="#4f8a74"/>
    <path d="M1460 44C1458 72 1462 102 1458 128H1474C1470 102 1474 72 1472 44Z" fill="#bfe9ff"/>
    <path d="M1462 46C1461 74 1464 104 1461 126M1466 46V126M1470 46C1471 74 1468 104 1471 126" class="gd-flow" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <g fill="#fff" opacity=".85"><ellipse cx="1466" cy="128" rx="12" ry="4"/><circle cx="1458" cy="126" r="3.4"/><circle cx="1474" cy="126" r="3"/><circle cx="1466" cy="124" r="3.6"/></g>`;
}
function zigzag() {
  const pts = [[1386, 238], [1408, 226], [1394, 214], [1424, 205], [1438, 194]];
  const line = pts.map(p => p.join(' ')).join(' ');
  return `<polyline points="${pts.map(([x, y]) => `${x} ${y + 4}`).join(' ')}" fill="none" stroke="#0e6c9b" stroke-width="5" opacity=".2" stroke-linejoin="round"/>
    <polyline points="${line}" fill="none" stroke="#b8a682" stroke-width="7" stroke-linejoin="round"/>
    <polyline points="${line}" fill="none" stroke="#f3ead6" stroke-width="5" stroke-linejoin="round"/>
    ${pts.map(([x, y]) => `<path d="M${x} ${y - 1}v-6" stroke="#d5372b" stroke-width="1.6"/><circle cx="${x}" cy="${y - 7.4}" r="1.1" fill="#ffd34d"/>`).join('')}
    <polyline points="${pts.map(([x, y]) => `${x} ${y - 5}`).join(' ')}" fill="none" stroke="#e8432f" stroke-width="1.2" stroke-linejoin="round"/>`;
}
export const toit = (w, h, c1, c2, snow) => {
  const d = `M${-w} 0C${-w * 0.7} -2 ${-w * 0.4} ${-h * 0.6} 0 ${-h}C${w * 0.4} ${-h * 0.6} ${w * 0.7} -2 ${w} 0C${w + 3} -1 ${w + 4} -4 ${w + 5} -6C${w * 0.6} 3 ${-w * 0.6} 3 ${-w - 5} -6C${-w - 4} -4 ${-w - 3} -1 ${-w} 0Z`;
  return `<path d="${d}" fill="${c1}"/><path d="${d}" fill="url(#gv-m-tuiles)"/><path d="M${-w * 0.8} -2C${-w * 0.4} ${-h * 0.55} ${w * 0.4} ${-h * 0.55} ${w * 0.8} -2" stroke="${c2}" stroke-width="1.2" fill="none" opacity=".7"/>${snow ? `<path d="M${-w * 0.7} ${f(-h * 0.25)}C${-w * 0.35} ${-h * 0.7} ${w * 0.35} ${-h * 0.7} ${w * 0.7} ${f(-h * 0.25)}" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>` : ''}`;
};
function shuixie({ lit, season }) {
  return `<path d="M-22 0v7M-8 0v7M8 0v7M22 0v7" stroke="#8a5a3a" stroke-width="2"/><ellipse cx="0" cy="8" rx="28" ry="2.4" fill="#0e6c9b" opacity=".2"/>
    <rect x="-27" y="-4" width="54" height="5" rx="1" fill="#c98a4a"/><rect x="-27" y="-4" width="54" height="1.6" fill="#e8b878"/>
    ${[-20, -7, 7, 20].map(x => `<rect x="${x - 1.4}" y="-27" width="2.8" height="23" fill="#d5372b"/>`).join('')}
    <path d="M-24 -10h48M-24 -7h48" stroke="#e8432f" stroke-width="1"/>${[-16, -12, 12, 16].map(x => `<path d="M${x} -10v3" stroke="#e8432f" stroke-width=".8"/>`).join('')}
    <g>${lit ? `<g class="gd-glow">${glow(0, -20, 8)}</g>` : ''}<circle cx="0" cy="-20" r="2.8" fill="${lit ? '#ffd84a' : '#ff6a4a'}"/><path d="M0 -26v3" stroke="#8a5a3a" stroke-width=".6"/>${tourne('-8 0 -26;8 0 -26;-8 0 -26', 2.8)}</g>
    ${at(0, -27, toit(30, 14, '#2f8f7a', '#7fd0b8', season === 'hiver'))}<circle cx="0" cy="-42" r="2" fill="#ffd34d"/>`;
}
function encens() {
  const smoke = d => `<g class="gd-rise" style="--delay:${d}s"><path d="M0 -15c-3 -4 3 -6 0 -10c-3 -4 2 -6 1 -9" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".7"/></g>`;
  return `<ellipse cx="0" cy="1" rx="11" ry="2" fill="url(#gv-ombre)"/>
    <path d="M-6 -3l-2 4M6 -3l2 4M0 -3v4" stroke="#8a6420" stroke-width="2" stroke-linecap="round"/>
    <path d="M-9 -12h18c0 6-4 9-9 9s-9-3-9-9z" fill="url(#gv-or)"/><path d="M-9 -12h18" stroke="#8a6420" stroke-width="1.2"/>
    <path d="M-7 -12c-3 0-4 -4-1 -4M7 -12c3 0 4 -4 1 -4" stroke="#b8862e" stroke-width="1.4" fill="none"/>
    <path d="M-6 -7h12" stroke="#ffe08a" stroke-width=".8" opacity=".8"/><circle cx="0" cy="-8" r="1.6" fill="#d5372b"/>
    ${smoke(0)}${smoke(-3)}`;
}
function louchuang({ season }) {
  const grille = [-6, -3, 0, 3, 6].map(o => { const h = f(Math.sqrt(81 - o * o)); return `M${-18 + o} ${f(-22 - h)}V${f(-22 + h)}M${f(-18 - h)} ${-22 + o}H${f(-18 + h)}`; }).join('');
  return `<rect x="-40" y="-40" width="80" height="40" fill="#fbf6ec"/><rect x="-40" y="-6" width="80" height="6" fill="#c9c2b4"/>
    <path d="M-44 -40h88l-3 -5h-82z" fill="#4a5a66"/><path d="M-41 -45h82" stroke="#6a7a86" stroke-width="1.4"/><path d="M-46 -40q2 -4 4 -6M46 -40q-2 -4 -4 -6" stroke="#4a5a66" stroke-width="2" fill="none"/>
    ${season === 'hiver' ? '<path d="M-42 -45.6h84" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' : ''}
    <circle cx="-18" cy="-22" r="9" fill="#9ad0a0"/><path d="${grille}" stroke="#8a7a6a" stroke-width=".8"/><circle cx="-18" cy="-22" r="9.6" fill="none" stroke="#8a7a6a" stroke-width="2"/>
    <path d="M18 -32l10 10l-10 10l-10 -10z" fill="#9ad0a0"/><path d="M13 -27l10 10M15 -29.6l10 10M13 -17l10 -10M15 -14.4l10 -10M18 -32v20M8 -22h20" stroke="#8a7a6a" stroke-width=".7"/>
    <path d="M18 -33.4l11.4 11.4l-11.4 11.4l-11.4 -11.4z" fill="none" stroke="#8a7a6a" stroke-width="2"/>`;
}
function bonsai({ season }) {
  return `<ellipse cx="0" cy="1" rx="12" ry="2" fill="url(#gv-ombre)"/>
    <path d="M-10 0v-8M10 0v-8M-12 -8h24" stroke="#6a3a24" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-8 -16h16l-2 6h-12z" fill="#2f6fb8"/><path d="M-8 -14.4h16" stroke="#fff" stroke-width="1"/>
    <path d="M0 -16c-1 -4 3 -6 1 -10c-2 -3 -6 -3 -7 -6M1 -24c3 -1 6 -2 8 -5" stroke="#7a4a2a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    ${[[-8, -32, 6], [9, -30, 5], [1, -36, 5]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r * 0.45)}" fill="#3f9a45"/><ellipse cx="${x - 1}" cy="${f(y - 1)}" rx="${f(r * 0.6)}" ry="${f(r * 0.25)}" fill="${season === 'hiver' ? '#fff' : '#6cc455'}"/>`).join('')}`;
}
function orchidee() {
  const fleur = (x, y) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-1.8" rx="1.1" ry="1.9" fill="${a === 144 || a === 216 ? '#c86fd8' : '#f6e8ff'}" transform="rotate(${a})"/>`).join('')}<circle r=".8" fill="#ffd34d"/></g>`;
  return `<ellipse cx="0" cy="1" rx="9" ry="1.8" fill="url(#gv-ombre)"/>
    <path d="M-1 -9c-6 -6 -12 -8 -16 -6M0 -9c-3 -8 -8 -12 -12 -12M1 -9c5 -6 11 -8 15 -5M0 -9c2 -8 6 -11 10 -12" stroke="#2f7a3a" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <path d="M0 -9c0 -8 2 -14 6 -18M0 -9c-1 -6 -3 -12 -6 -15" stroke="#5a8a3a" stroke-width=".7" fill="none"/>
    ${fleur(6, -27)}${fleur(2, -23)}${fleur(-6, -24)}${fleur(-3, -19)}
    <path d="M-7 -10h14l-2 10h-10z" fill="#fff"/><path d="M-6.6 -7h13.2M-5.8 -3h11.6" stroke="#2f6fb8" stroke-width="1"/><circle cx="0" cy="-5" r="1.2" fill="#2f6fb8"/>`;
}
function glycine({ season }) {
  const bare = season === 'hiver';
  const grappe = (x, n) => Array.from({ length: n }, (_, i) => `<circle cx="${f(x + Math.sin(i) * 0.8)}" cy="${-39 + i * 2.2}" r="${f(2.2 - i * 0.28)}" fill="${['#8f5fd8', '#b58cf0', '#d9c2ff'][i % 3]}"/>`).join('');
  const leaves = { printemps: '#8fd85e', ete: '#4fae4c', automne: '#f0c43a', hiver: '' }[season];
  return `<ellipse cx="0" cy="1" rx="28" ry="2.4" fill="url(#gv-ombre)"/>
    <path d="M-22 0v-42M22 0v-42" stroke="#8a5a2a" stroke-width="3"/><rect x="-28" y="-45" width="56" height="3.4" rx="1" fill="#a8743a"/>
    ${[-24, -12, 0, 12, 24].map(x => `<rect x="${x - 1}" y="-47" width="2" height="7" fill="#8a5a2a"/>`).join('')}
    <path d="M-22 -2c3 -6 -3 -12 0 -18s-3 -14 0 -22M22 -2c-3 -6 3 -12 0 -18s3 -14 0 -22" stroke="#6a8a3a" stroke-width="1.2" fill="none"/>
    ${bare ? '<path d="M-28 -45.4h56" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' : `<g class="gd-wind-hang">${[-24, -16, -8, 0, 8, 16, 24].map(x => `<ellipse cx="${x}" cy="-44" rx="5" ry="2.4" fill="${leaves}"/>`).join('')}
    ${season === 'printemps' || season === 'ete' ? [-22, -14, -6, 2, 10, 18, 25].map((x, i) => grappe(x, season === 'ete' ? 4 : 7 - (i % 2) * 2)).join('') : ''}</g>`}`;
}
function balancoire() {
  return `<ellipse cx="0" cy="1" rx="16" ry="2.4" fill="url(#gv-ombre)"/>
    <path d="M-16 0l4 -40M16 0l-4 -40" stroke="#8a5a2a" stroke-width="2.4" stroke-linecap="round"/><rect x="-15" y="-42" width="30" height="3" rx="1" fill="#d5372b"/>
    ${at(0, -40, '<g class="gd-sway" style="animation-duration:2.6s"><path d="M-5 0v30M5 0v30" stroke="#c9a46a" stroke-width=".9"/><rect x="-7" y="29" width="14" height="2.6" rx="1" fill="#a8743a"/></g>')}`;
}
function cage({ lit }) {
  const bars = [-6, -3, 0, 3, 6].map(x => `M${x} -40C${f(x * 0.9)} -44 ${f(x * 0.5)} -47 0 -48M${x} -40V-24`).join('');
  return `<ellipse cx="0" cy="1" rx="8" ry="1.8" fill="url(#gv-ombre)"/>
    <path d="M-10 0V-56h12" stroke="#7a4a2a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-13 0h6" stroke="#7a4a2a" stroke-width="2"/>
    <path d="M0 -56v6" stroke="#7a4a2a" stroke-width=".8"/><circle cx="0" cy="-49" r="1.4" fill="none" stroke="#b8862e" stroke-width=".8"/>
    <path d="M-7 -40h14M-7 -32h14" stroke="#b8862e" stroke-width=".8"/>
    <g class="gd-bob" style="animation-duration:4s"><ellipse cx="0" cy="-29" rx="3" ry="2.2" fill="#ffd21f"/><circle cx="-2.2" cy="-31.4" r="1.8" fill="#ffd21f"/><path d="M-3.8 -31.4l-1.6 .6l1.6 .4z" fill="#ff8a1f"/>${lit ? '' : '<circle cx="-2.6" cy="-31.8" r=".5" fill="#111"/>'}<path d="M2.6 -29l3 1.4" stroke="#e8b81a" stroke-width="1.2"/></g>
    <path d="M-5 -26.6h10" stroke="#7a4a2a" stroke-width=".8"/>
    <path d="${bars}" stroke="#b8862e" stroke-width=".7" fill="none"/><rect x="-7.6" y="-25" width="15.2" height="3" rx="1" fill="#8a5a2a"/>`;
}

/* ---------- Arbre à vœux et décors de fête ---------- */

// L'arbre à vœux (许愿树), derrière l'étang : un ruban rouge par jour où l'objectif est atteint
export const VOEUX = { x: 528, y: 148 };
export function voeux(n, season) {
  const c = LEAF[season];
  const r = rnd(17);
  const pts = [[-14, -30, 10], [0, -40, 13], [14, -30, 10], [-7, -22, 9], [8, -22, 9]];
  let rubans = '';
  for (let i = 0; i < Math.min(n, 40); i++) {
    const x = f(r() * 34 - 17), y = f(-18 - r() * 26), l = f(5 + r() * 4);
    rubans += `<path d="M${x} ${y}q${f(r() * 2 - 1)} ${f(l / 2)} 0 ${l}" stroke="${i % 5 ? '#e8322c' : '#ffcf3a'}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  }
  return `<ellipse cx="0" cy="1" rx="16" ry="2.6" fill="url(#gv-ombre)"/>
    <path d="M-3 0c1-6 0-12-1-18M3 0c-1-6 0-12 1-18M0 -16L-12 -28M0 -18L12 -28M0 -18V-36" stroke="#6a3e22" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-4 0h8l-2 -18h-4z" fill="#6a3e22"/>
    ${season === 'hiver' ? pts.map(([x, y, rr]) => `<ellipse cx="${x}" cy="${f(y - rr * 0.4)}" rx="${f(rr * 0.8)}" ry="${f(rr * 0.35)}" fill="#fff"/>`).join('') : pts.map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${c[1]}"/><circle cx="${f(x - rr * 0.3)}" cy="${f(y - rr * 0.35)}" r="${f(rr * 0.5)}" fill="${c[0]}" opacity=".8"/>`).join('')}
    ${rubans}<path d="M-4 -10h8" stroke="#e8322c" stroke-width="2"/>`;
}

// Décors des fêtes chinoises : { body, glows } (glows = lueurs [x, y, r] posées par-dessus la nuit)
const guirlande = (x1, x2) => {
  const pts = [0.15, 0.35, 0.5, 0.65, 0.85].map(t => [x1 + (x2 - x1) * t, 22 + 18 * 4 * t * (1 - t)]);
  return { body: `<path d="M${x1} 22Q${(x1 + x2) / 2} 58 ${x2} 22" stroke="#7a3a2a" stroke-width=".8" fill="none"/>${pts.map(([x, y]) => at(f(x), f(y), '<path d="M0 0v2" stroke="#7a3a2a" stroke-width=".6"/><ellipse cx="0" cy="7" rx="4.2" ry="5" fill="#e8322c"/><path d="M-2 7h4M0 2.4v9.2" stroke="#ffcf3a" stroke-width=".6"/><path d="M0 12v3" stroke="#ffcf3a" stroke-width="1"/>')).join('')}`, glows: pts.map(([x, y]) => [f(x), f(y + 7), 7]) };
};
const lanterneEau = (x, y) => at(x, y, '<ellipse cx="0" cy="1" rx="5" ry="1.4" fill="#0e6c9b" opacity=".3"/><path d="M-4 0l-2 -4l3 1l1 -4l2 3l2 -3l1 4l3 -1l-2 4z" fill="#ff8fb8"/><rect x="-1.4" y="-6" width="2.8" height="4" rx=".6" fill="#ffe08a"/>');
const DECOR = {
  nouvelan: () => {
    const g = [[60, 340], [460, 740], [860, 1140], [1260, 1540]].map(([a, b]) => guirlande(a, b));
    return { body: g.map(x => x.body).join(''), glows: g.flatMap(x => x.glows) };
  },
  lanternes: () => {
    const pts = [[520, 200], [570, 222], [650, 210], [700, 194], [600, 180], [1420, 220], [1480, 206]];
    return { body: pts.map(([x, y]) => lanterneEau(x, y)).join('') + guirlande(860, 1140).body, glows: [...pts.map(([x, y]) => [x, y - 4, 6]), ...guirlande(860, 1140).glows] };
  },
  qingming: () => ({ body: [[300, 30, -8], [720, 22, 6], [1040, 40, -4], [1380, 26, 10]].map(([x, y, rot]) => at(x, y, cerfvolant({}), 0.9, rot)).join(''), glows: [] }),
  bateaux: () => ({ body: at(600, 214, `<ellipse cx="0" cy="3" rx="36" ry="2.4" fill="#0e6c9b" opacity=".25"/>
    <path d="M-34 -2h62c2 0 4 -1 6 -4l-2 8c-1 2-3 3-5 3h-56c-3 0-5-2-5-4z" fill="#ffcf3a"/><path d="M-34 -1h66" stroke="#e8322c" stroke-width="1.6"/>
    <path d="M32 -6c2 -6 6 -9 10 -9c-1 3 0 5 2 6c-3 1-6 1-8 0z" fill="#3fae5a"/><circle cx="39" cy="-12" r="1" fill="#fff"/><path d="M42 -14l4 -4M40 -15l1 -5" stroke="#e8322c" stroke-width="1"/>
    <path d="M-36 -2c-3 -3 -4 -6 -2 -9" stroke="#3fae5a" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${[-24, -14, -4, 6, 16].map(x => `<circle cx="${x}" cy="-6" r="2.4" fill="#f3d0a8"/><path d="M${x - 2.4} -7.4h4.8" stroke="#e8322c" stroke-width="1"/><path d="M${x} -4l5 5" stroke="#8a5a2a" stroke-width=".8"/>`).join('')}
    <ellipse cx="25" cy="-5" rx="3.4" ry="2.6" fill="#e8322c"/><path d="M23 -7.4h4" stroke="#ffcf3a" stroke-width=".6"/>`), glows: [] }),
  qixi: () => {
    const r = rnd(77);
    let s = '';
    for (let i = 0; i < 90; i++) { const t = r(); s += `<circle class="gd-star" cx="${f(200 + t * 1200)}" cy="${f(70 - t * 52 + (r() - 0.5) * 22)}" r="${f(0.5 + r() * 1.1)}" fill="${r() < 0.3 ? '#ffd6f0' : '#fff'}" style="--delay:-${f(r() * 4)}s"/>`; }
    return { body: `<path d="M200 70Q800 40 1400 18" stroke="#fff" stroke-width="18" opacity=".12" fill="none" stroke-linecap="round"/>${s}`, glows: [] };
  },
  lune: () => ({ body: `<circle cx="720" cy="42" r="30" fill="url(#gv-lune)"/><circle cx="720" cy="42" r="15" fill="#ffe9a8"/><circle cx="715" cy="38" r="2.6" fill="#f5d27a"/><circle cx="725" cy="47" r="1.8" fill="#f5d27a"/>
    ${at(398, 230, '<ellipse cx="0" cy="0" rx="11" ry="2.6" fill="#fff"/><ellipse cx="0" cy="-.6" rx="9" ry="1.8" fill="#e8f0f6"/>' + [[-5, -2.6], [4, -2.6], [0, -5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.2" fill="#d98a2e"/><ellipse cx="${x}" cy="${y - 0.8}" rx="3" ry="1.2" fill="#f0b05a"/>`).join(''))}`, glows: [[720, 42, 40]] }),
};
export const feteDecor = id => DECOR[id]?.() || null;

/* ---------- Visiteurs : des animaux de passage, attirés par un élément planté ---------- */

const yeux = (x, y, lit) => lit ? `<path d="M${x - 1} ${y}q1 .9 2 0" stroke="#2a1a10" stroke-width=".6" fill="none"/>` : `<g class="gd-cligne" style="--delay:-${f(Math.abs(x * 0.7) % 4)}s"><circle cx="${x}" cy="${y}" r=".9" fill="#1a1a1a"/><circle cx="${f(x + 0.3)}" cy="${f(y - 0.3)}" r=".3" fill="#fff"/></g>`;
function aigrette() {
  return `<ellipse cx="0" cy="0" rx="10" ry="1.8" fill="#fff" opacity=".45"/>
    <path d="M-1 0v-12M3 0l-1 -12" stroke="#3a3a3a" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M8 -14c4 1 8 4 10 8M8 -13c3 2 6 5 7 9" stroke="#fff" stroke-width=".7" fill="none" stroke-linecap="round"/>
    <path d="M-7 -17c2-6 12-8 16-2c2 3 0 6-4 6c-5 1-10 0-12-4z" fill="url(#gv-blanc)" stroke="#c9d6e2" stroke-width=".4"/>
    <g class="gd-nod" style="animation-duration:7s;--delay:-2s"><path d="M-5 -17c-5-4 2-9-1-15" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="-6.4" cy="-32.6" rx="3.2" ry="2.5" fill="#fff" stroke="#c9d6e2" stroke-width=".3"/>
    <path d="M-9 -33.2l-9 1.1l9 1.2z" fill="#f2c230"/><circle cx="-7.4" cy="-33.2" r=".8" fill="#111"/>
    <path d="M-4.4 -34c3-1.4 6 -.4 8 2" stroke="#fff" stroke-width=".8" fill="none" stroke-linecap="round"/></g>`;
}
function martin() {
  return `<ellipse cx="0" cy="0" rx="6" ry="1.4" fill="#fff" opacity=".45"/><path d="M0 1v-14M0 -8l4 -3" stroke="#8a5a2a" stroke-width="1.8" stroke-linecap="round"/>
    <g class="gd-perch"><path d="M2 -16l5 6l-5 -2z" fill="#1580b8"/>
    <ellipse cx="0" cy="-18.6" rx="4.4" ry="5" fill="#ff8a2a"/>
    <path d="M-1 -24c4-1 6 2 5 7c-1 2-3 1-4-1c-1-2-2-3-1-6z" fill="#1fa8d8"/><path d="M1 -21c1.4 .4 2 1.6 2 3" stroke="#7fe0ff" stroke-width=".7" fill="none"/>
    <circle cx="-1" cy="-25.4" r="3.5" fill="#1fa8d8"/><circle cx="-2.4" cy="-23.8" r="1.2" fill="#fff"/><circle cx="-1.2" cy="-25.6" r=".5" fill="#7fe0ff"/>
    <path d="M-3.8 -26.2l-8 1.4l8 .9z" fill="#2a2a2a"/>${yeux(-2.2, -26.2)}
    <path d="M-1 -13.6v1.4M1 -13.6v1.4" stroke="#ff5a2a" stroke-width=".8"/></g>`;
}
function ecureuil() {
  return `<ellipse cx="0" cy="1" rx="10" ry="2" fill="url(#gv-ombre)"/>
    <g class="gd-tail" style="animation-duration:1.4s"><path d="M3 -1c9 1 12-10 7-18c-3-5-9-5-9 0c3 2 5 7 0 11z" fill="#d4682a"/><path d="M7 -16c2 2 3 5 2 8" stroke="#f3a060" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>
    <ellipse cx="-1" cy="-6" rx="5.2" ry="6.4" fill="#e07a35"/><ellipse cx="-2.6" cy="-5" rx="2.6" ry="4.2" fill="#ffe0b8"/>
    <circle cx="-3" cy="-14" r="4.2" fill="#e07a35"/><path d="M-1.6 -17.2l1 -4.4l1.8 3.6z" fill="#e07a35"/><path d="M-1 -18.4l.6 -2l.8 1.6z" fill="#ffb98a"/>
    <ellipse cx="-6.4" cy="-9.4" rx="1.7" ry="2" fill="#9a5a26"/><path d="M-6.4 -11.4v-.8" stroke="#5a3a1a" stroke-width=".6"/>
    <path d="M-4 -9c-1 0-2 .4-2.4 1M-2.6 -8.6c-1 .2-2 .8-2.6 1.4" stroke="#c7642a" stroke-width="1.2" stroke-linecap="round" fill="none"/>
    ${yeux(-4.6, -14.6)}<circle cx="-7.1" cy="-13.4" r=".6" fill="#5a2a1a"/><circle cx="-4.6" cy="-12.4" r=".9" fill="#ff8fa8" opacity=".6"/>
    <path d="M-4 0h3M1 0h3" stroke="#c7642a" stroke-width="1.6" stroke-linecap="round"/>`;
}
function abeille(d) {
  return `<g class="gd-drift" style="--delay:${d}s"><g class="gd-flutter"><ellipse cx="-1" cy="-3" rx="2.2" ry="1.4" fill="#fff" opacity=".9" transform="rotate(-25 -1 -3)"/><ellipse cx="1.4" cy="-3" rx="2" ry="1.3" fill="#eaf6ff" opacity=".9" transform="rotate(25 1.4 -3)"/></g>
    <ellipse cx="0" cy="0" rx="3.2" ry="2.2" fill="#ffcc1a"/><path d="M-.8 -2.1v4.2M1.2 -1.9v3.8" stroke="#2a2a2a" stroke-width=".9"/><circle cx="-3" cy="-.2" r="1.2" fill="#2a2a2a"/><circle cx="-3.3" cy="-.6" r=".3" fill="#fff"/></g>`;
}
const abeilles = ({ thumb }) => `<circle cx="4" cy="-2" r="10" fill="transparent"/>${at(0, 0, abeille(0))}${at(10, -6, abeille(-1.6), 0.85)}${thumb ? '' : at(-6, -12, abeille(-3), 0.8)}`;
function herisson() {
  let spikes = '';
  for (let a = 200; a <= 340; a += 14) { const r = a * Math.PI / 180; spikes += `M${f(1 + Math.cos(r) * 7)} ${f(-1 + Math.sin(r) * 7.4)}l${f(Math.cos(r) * 3)} ${f(Math.sin(r) * 3)}`; }
  return `<ellipse cx="0" cy="1" rx="11" ry="2" fill="url(#gv-ombre)"/>
    <path d="M-7 0c-1-8 4-11 9-11s9 3 8 11z" fill="#7a5232"/><path d="${spikes}" stroke="#4e3420" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M-2 -7c2-1 5-1 7 1M-1 -4c2-1 5-1 7 1" stroke="#a87a50" stroke-width=".8" fill="none"/>
    <path d="M-6 0c-4 0-8-1.4-9-3.4c1.6-2.4 5-4.6 9-4.6z" fill="#f0d2aa"/><circle cx="-14.8" cy="-3.2" r="1" fill="#2a1a10"/>
    ${yeux(-9.6, -4.8)}<circle cx="-8.6" cy="-2.6" r=".9" fill="#ff8fa8" opacity=".6"/><circle cx="-6.4" cy="-7.2" r="1.3" fill="#e8bc8a"/>
    <path d="M-5 0v1M2 0v1" stroke="#5a3a22" stroke-width="1.4" stroke-linecap="round"/>`;
}
function chaton({ lit }) {
  return `<ellipse cx="0" cy="1" rx="10" ry="2" fill="url(#gv-ombre)"/>
    <g class="gd-tail"><path d="M5 -1c6 0 9-3 7-8" stroke="#f0a040" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M11.4 -6.4l1 -1.4" stroke="#d9822a" stroke-width="2.8" stroke-linecap="round"/></g>
    <path d="M-6 0c-1-7 1-12 6-12s7 5 6 12z" fill="#f5a94a"/><path d="M2 -9l3 1M2.4 -6l3 1" stroke="#d9822a" stroke-width="1" stroke-linecap="round"/>
    <ellipse cx="-2" cy="-6" rx="2.8" ry="4.2" fill="#fff4e0"/>
    <circle cx="-2" cy="-15" r="5.2" fill="#f5a94a"/>
    <path d="M-6.6 -17.4l-.8 -5.2l4 3z M2.6 -17.4l.8 -5.2l-4 3z" fill="#f5a94a"/><path d="M-6.2 -18.4l-.3 -2.6l1.8 1.5z M2.2 -18.4l.3 -2.6l-1.8 1.5z" fill="#ffb3c2"/>
    <path d="M-2 -20.2v2.2M-4 -19.6l.6 1.6M0 -19.6l-.6 1.6" stroke="#d9822a" stroke-width=".8" stroke-linecap="round"/>
    ${yeux(-4.2, -15.4, lit)}${yeux(0.2, -15.4, lit)}<path d="M-2.8 -13.4l.8 .8l.8 -.8z" fill="#ff8fa8"/>
    <path d="M-5 -13l-4 -.6M-5 -12.2l-4 .6M1 -13l4 -.6M1 -12.2l4 .6" stroke="#fff" stroke-width=".35"/>
    <circle cx="-5.4" cy="-13" r="1" fill="#ff8fa8" opacity=".55"/><circle cx="1.4" cy="-13" r="1" fill="#ff8fa8" opacity=".55"/>
    <ellipse cx="-4" cy="-.6" rx="2" ry="1.2" fill="#fff4e0"/><ellipse cx="0" cy="-.6" rx="2" ry="1.2" fill="#fff4e0"/>`;
}
function hibou({ lit }) {
  const eye = x => `<g class="gd-cligne" style="animation-duration:5.5s"><circle cx="${x}" cy="-11" r="2.6" fill="${lit ? '#ffd84a' : '#fff4d0'}"/><circle cx="${x}" cy="-11" r="1.2" fill="#111"/><circle cx="${f(x + 0.4)}" cy="-11.4" r=".4" fill="#fff"/></g>`;
  return `<path d="M-12 1c6-2 14-2 24 0" stroke="#6a4a2a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M-5 -14l-2.4 -5.4l4.6 3z M5 -14l2.4 -5.4l-4.6 3z" fill="#9a6a34"/>
    <ellipse cx="0" cy="-8" rx="6.4" ry="8.4" fill="#a8743a"/><ellipse cx="0" cy="-5.4" rx="4.2" ry="5.4" fill="#ecd2a4"/>
    <path d="M-2 -6l1 1l1 -1M1 -4l1 1l1 -1M-2 -2.4l1 1l1 -1" stroke="#b88a54" stroke-width=".6" fill="none"/>
    <path d="M-6.2 -9c-1.4 3-1 7 1 9M6.2 -9c1.4 3 1 7-1 9" stroke="#8a5a2a" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${eye(-2.6)}${eye(2.6)}<path d="M-.9 -9.4l.9 1.8l.9 -1.8z" fill="#e8a030"/>
    <path d="M-2 0v1.4M2 0v1.4" stroke="#e8a030" stroke-width="1" stroke-linecap="round"/>`;
}
function renard() {
  return `<ellipse cx="0" cy="1" rx="12" ry="2" fill="url(#gv-ombre)"/>
    <g class="gd-tail" style="animation-duration:2.6s"><path d="M4 -1c9 2 14-3 12-9c-1-3-4-3-5 0c-1 3-3 6-7 6z" fill="#ee7a2a"/><path d="M14.4 -9.6c1.4 1.4 1.8 3 1.4 4.6c-1.4-.4-2.6-1.6-3-3.4z" fill="#fff"/></g>
    <path d="M-6 0c-1-7 1-12 6-12s7 5 6 12z" fill="#f08a32"/>
    <path d="M-4 0c-1-4 0-8 2.4-10c2 2 2.4 6 1.4 10z" fill="#fff"/>
    <path d="M-3.4 -19c3 0 5.4 2 5.4 5s-3 4-6 4h-5.2c-1.2 0-1.4-1.2-.4-1.8z" fill="#f08a32"/>
    <path d="M-9.4 -11.8c2 .8 5 1 7 .2c-1 1.6-3 2-5 1.8z" fill="#fff"/>
    <path d="M-2 -18.4l.6 -6l3.6 5z M1.6 -17.6l2.4 -5.4l1.4 5z" fill="#f08a32"/><path d="M-1.2 -19.2l.3 -3l1.6 2.4z" fill="#4a2a1a"/>
    <circle cx="-9.6" cy="-12.2" r="1" fill="#1a1a1a"/>${yeux(-3.4, -15.2)}
    <path d="M-4 0v-3M3 0v-3" stroke="#3a2a1a" stroke-width="2" stroke-linecap="round"/>`;
}

import { PLUS, PLUS_ORDER } from './jardin-plus.js';
import { artURL } from './art.js';
export const ITEMS = {
  ...PLUS,
  arcenciel: { x: 820, y: 190, draw: arcenciel, box: [-382, -172, 764, 176], sky: true },
  dragon: { x: 960, y: 44, draw: dragon, box: [-82, -24, 154, 34], sky: true },
  phenix: { x: 1120, y: 64, draw: phenix, box: [-26, -20, 74, 50], sky: true },
  cerfvolant: { x: 110, y: 40, draw: cerfvolant, box: [-14, -16, 28, 50], sky: true },
  grue: { x: 270, y: 58, k: 1.2, draw: grue, box: [-34, -16, 58, 24], sky: true },
  kongming: { x: 1130, y: 100, k: 1.3, draw: kongming, box: [-8, -24, 32, 32], sky: true },
  pagode: { x: 150, y: 124, k: 0.9, draw: pagode, box: [-24, -96, 48, 98] },
  cerf: { x: 236, y: 158, k: 1.25, draw: cerf, box: [-20, -42, 34, 44] },
  pies: { x: 300, y: 154, k: 1.2, draw: pies, box: [-26, -32, 52, 34] },
  prunier: { x: 290, y: 182, k: 1.4, draw: prunier, box: [-40, -86, 80, 88] },
  pierre: { x: 196, y: 196, k: 1.5, draw: pierre, box: [-16, -38, 32, 40] },
  table: { x: 112, y: 206, k: 1.6, draw: table, box: [-26, -18, 52, 20] },
  the: { x: 112, y: 187, k: 1.6, draw: the, box: [-13, -11, 26, 12] },
  lanterne: { x: 338, y: 214, k: 1.5, lights: [[0, -20, 10]], draw: lanterne, box: [-12, -31, 24, 33] },
  bambou: { x: 34, y: 238, draw: bambou, box: [-42, -220, 84, 224] },
  panda: { x: 76, y: 232, k: 1.4, draw: pandaPetit, box: [-14, -32, 36, 34] },
  palissade: { x: 160, y: 238, k: 1.3, draw: palissade, box: [-34, -23, 68, 25] },
  lapin: { x: 222, y: 234, k: 1.4, draw: lapin, box: [-12, -27, 25, 29] },
  chrysanthemes: { x: 270, y: 236, k: 1.4, draw: chrysanthemes, box: [-18, -25, 36, 27] },
  pivoines: { x: 312, y: 238, k: 1.4, draw: pivoines, box: [-20, -24, 40, 26] },
  pin: { x: 362, y: 236, draw: pin, box: [-74, -152, 150, 156] },
  saule: { x: 400, y: 0, draw: saule, box: [0, 36, 100, 128] },
  pont: { x: 400, y: 0, draw: pont, box: [114, 80, 154, 80] },
  carpes: { x: 0, y: 0, draw: carpes, box: [-20, -9, 40, 22], water: true },
  lotus: { x: 0, y: 0, draw: lotus, box: [656, 168, 76, 50] },
  canards: { x: 500, y: 178, draw: canards, box: [-22, -22, 60, 30] },
  barque: { x: 620, y: 186, draw: barque, box: [-24, -32, 52, 36] },
  grenouille: { x: 632, y: 219, draw: grenouille, box: [-10, -12, 20, 16] },
  tortue: { x: 744, y: 222, draw: tortue, box: [-14, -15, 26, 20] },
  libellules: { x: 0, y: 0, draw: libellules, box: [-12, -16, 36, 22] },
  papillons: { x: 0, y: 0, draw: papillons, box: [-11, -10, 34, 20] },
  lucioles: { x: 0, y: 0, draw: lucioles, box: [-22, -20, 44, 26] },
  portelune: { x: 886, y: 190, k: 1.5, draw: portelune, box: [-60, -56, 120, 60] },
  lions: { x: 886, y: 210, k: 1.5, draw: lions, box: [-48, -28, 96, 30] },
  pavillon: { x: 1086, y: 184, k: 1.55, lights: [[-23, -38, 8], [23, -38, 8]], draw: pavillon, box: [-58, -94, 116, 102] },
  lampions: { x: 792, y: 222, k: 1.3, lights: [[-12, -26, 10], [0, -23, 10], [12, -26, 10]], draw: lampions, box: [-27, -44, 54, 46] },
  paon: { x: 990, y: 236, k: 1.5, draw: paon, box: [-26, -36, 52, 38] },
  // Zone 4 et nouveaux éléments
  pecher: { x: 1236, y: 150, draw: pecher, box: [-22, -50, 44, 54] },
  ginkgo: { x: 1298, y: 152, draw: ginkgo, box: [-22, -64, 44, 68] },
  osmanthe: { x: 1350, y: 156, draw: osmanthe, box: [-24, -48, 48, 52] },
  erable: { x: 1578, y: 152, draw: erable, box: [-28, -52, 56, 56] },
  cascade: { x: 0, y: 0, draw: cascade, box: [1452, 38, 28, 94] },
  louchuang: { x: 1252, y: 200, k: 1.3, draw: louchuang, box: [-48, -48, 96, 50] },
  shuixie: { x: 1508, y: 206, k: 1.2, lights: [[0, -20, 8]], draw: shuixie, box: [-38, -46, 76, 56] },
  zigzag: { x: 0, y: 0, draw: zigzag, box: [1380, 184, 64, 60] },
  glycine: { x: 1318, y: 236, k: 1.3, draw: glycine, box: [-30, -50, 60, 52] },
  cage: { x: 1360, y: 236, k: 1.2, draw: cage, box: [-15, -58, 26, 60] },
  bonsai: { x: 1222, y: 236, k: 1.3, draw: bonsai, box: [-15, -40, 30, 42] },
  orchidee: { x: 1272, y: 236, k: 1.3, draw: orchidee, box: [-18, -32, 36, 34] },
  balancoire: { x: 1566, y: 236, k: 1.3, draw: balancoire, box: [-18, -44, 36, 46] },
  encens: { x: 1086, y: 234, k: 1.3, lights: [[0, -12, 6]], draw: encens, box: [-12, -36, 24, 38] },
  // Visiteurs (hors ORDER : un seul à la fois, choisi par le jardin)
  aigrette: { x: 714, y: 214, k: 1.3, draw: aigrette, box: [-22, -40, 44, 44] },
  martin: { x: 752, y: 200, k: 1.3, draw: martin, box: [-13, -30, 22, 32] },
  ecureuil: { x: 380, y: 236, k: 1.3, draw: ecureuil, box: [-11, -23, 25, 25] },
  abeilles: { x: 306, y: 206, k: 1.4, draw: abeilles, box: [-6, -14, 22, 18] },
  herisson: { x: 176, y: 238, k: 1.4, draw: herisson, box: [-17, -16, 30, 18] },
  chaton: { x: 1126, y: 238, k: 1.4, draw: chaton, box: [-12, -24, 26, 26] },
  hibou: { x: 336, y: 150, k: 1.3, draw: hibou, box: [-13, -21, 26, 23] },
  renard: { x: 848, y: 238, k: 1.4, draw: renard, box: [-12, -26, 30, 28] },
};
/* ---------- Aménager : chaque élément se déplace, mais reste où il a sa place ---------- */
// L'eau, à peu près : l'étang et le bassin du ruisseau (ellipses), et le ruisseau qui descend des pics
export const EAUX = [[604, 190, 156, 44], [1453, 213, 77, 21]];
export const inWater = (x, y, m = 1) => EAUX.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= m);
const inStream = (x, y) => x > 1428 && x < 1488 && y > 120 && y < 196;
// Le point d'appui des éléments dessinés à leur place dans le rouleau (les autres : leur x, y)
const ANCRES = { saule: [440, 158], carpes: [604, 208], lotus: [694, 204], libellules: [640, 176], papillons: [605, 154] };
export const anchorOf = id => ANCRES[id] || [ITEMS[id].x, ITEMS[id].y];
// Ce qui ne bouge pas : l'arc-en-ciel, les ponts, la cascade, les lucioles partout ; le service à thé suit sa table
export const FIXES = new Set(['arcenciel', 'pont', 'zigzag', 'cascade', 'lucioles', 'the']);
const EAU = new Set(['carpes', 'lotus', 'canards', 'barque']), RIVE = new Set(['grenouille', 'tortue', 'shuixie']), AIR = new Set(['papillons', 'libellules']);
export const plante = id => MOUV[id] === 'wind'; // arbres et fleurs : ils frissonnent quand on les touche
export const kindOf = id => (ITEMS[id].sky ? 'ciel' : EAU.has(id) ? 'eau' : RIVE.has(id) ? 'rive' : AIR.has(id) ? 'air' : 'terre');
export function placeOk(id, x, y) {
  if (FIXES.has(id) || x < 8 || x > W - 8) return false;
  switch (kindOf(id)) {
    case 'ciel': return y >= Y0 + 14 && y <= 110;
    case 'eau': return inWater(x, y, 0.75);
    case 'rive': return y >= 132 && y <= Y1 - 2 && !inStream(x, y);
    case 'air': return y >= 120 && y <= Y1 - 4;
    default: return y >= 118 && y <= Y1 - 2 && !inWater(x, y, 1.1) && !inStream(x, y);
  }
}
// Perspective : plus un élément descend (vient vers nous), plus il est grand
export const depth = y => 0.6 + (Math.min(Y1, Math.max(110, y)) - 120) / 240;
// L'écart des lignes de fuite à la hauteur y (1 au bas du cadre d'origine)
const FOND = y => 0.661 + 0.339 * (y - 118) / 122;
// Le quadrillage montré pendant qu'on aménage : lignes de fuite, l'eau en pointillés, la limite du ciel
export function editGrid() {
  const fuite = Array.from({ length: 33 }, (_, i) => { const xb = i * 50; return `M${f(800 + (xb - 800) * 0.661)} 118L${f(800 + (xb - 800) * FOND(Y1))} ${Y1}`; }).join('');
  const rangs = [124, 134, 148, 166, 190, 220, 250, 284, 322].map(y => `M0 ${y}H${W}`).join('');
  return `<g class="gd-grid" pointer-events="none"><path d="${fuite}${rangs}" stroke="#fff" stroke-width=".8" opacity=".45" fill="none"/>
    ${EAUX.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#2fb2ff" stroke-width="1.4" stroke-dasharray="5 4"/>`).join('')}
    <path d="M0 110H${W}" stroke="#fff" stroke-width="1" stroke-dasharray="3 5" opacity=".7"/></g>`;
}
// Pendant qu'on porte un élément : les cases du quadrillage où il peut aller en vert, les autres en rouge
export function casesSVG(id) {
  const ciel = kindOf(id) === 'ciel', rows = ciel ? [-106, -76, -46, -16, 14, 40, 66, 92, 110] : [118, 124, 134, 148, 166, 190, 220, 250, 284, 322, 360];
  const xAt = (xb, y) => (ciel ? xb : 800 + (xb - 800) * FOND(y)); // lignes de fuite du quadrillage
  const d = { ok: '', ko: '' };
  for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < W / 50; i++) {
    const [a, b] = [rows[r], rows[r + 1]], pts = [[xAt(i * 50, a), a], [xAt(i * 50 + 50, a), a], [xAt(i * 50 + 50, b), b], [xAt(i * 50, b), b]];
    d[placeOk(id, pts.reduce((t, [x]) => t + x, 0) / 4, (a + b) / 2) ? 'ok' : 'ko'] += `M${pts.map(([x, y]) => `${f(x)} ${y}`).join('L')}Z`;
  }
  return `<g class="gd-cases" pointer-events="none"><path d="${d.ok}" fill="#3fd07a" opacity=".34"/><path d="${d.ko}" fill="#ff4a3a" opacity=".18"/></g>`;
}

// Petite bulle « ? » au-dessus d'un visiteur pas encore rencontré
export function visitBubble(id) {
  const { x, y, k = 1, box } = ITEMS[id];
  return at(x, f(y + box[1] * k - 6), '<g class="gd-bob gd-ask"><circle r="5" fill="#fff" stroke="#ffb020" stroke-width="1.2"/><text y="2.4" text-anchor="middle" font-size="7" font-weight="700" fill="#e0453a">?</text></g>');
}
// Ordre de dessin : du fond vers l'avant
export const ORDER = ['arcenciel', 'dragon', 'phenix', 'cerfvolant', 'grue', 'kongming', 'cascade', 'pecher', 'ginkgo', 'osmanthe', 'erable', 'louchuang', 'pagode', 'cerf', 'pies', 'prunier', 'pierre', 'table', 'the', 'lanterne', 'portelune', 'lions', 'pavillon', 'lampions',
  'saule', 'pont', 'lotus', 'canards', 'barque', 'grenouille', 'tortue', 'bambou', 'panda', 'palissade', 'lapin', 'chrysanthemes', 'pivoines', 'pin', 'paon', 'encens', 'shuixie', 'zigzag', 'glycine', 'cage', 'bonsai', 'orchidee', 'balancoire', 'libellules', 'papillons', 'lucioles', ...PLUS_ORDER];

// Un élément à sa place dans le rouleau (ou seul dans sa vignette)
// Mouvement d'ensemble de chaque élément (l'ombre au sol reste en place)
const MOUV = {
  arcenciel: 'shimmer', panda: 'breathe', lapin: 'saut', ecureuil: 'saut', herisson: 'crawl', chaton: 'breathe', renard: 'breathe', hibou: 'breathe',
  prunier: 'wind', pecher: 'wind', ginkgo: 'wind', osmanthe: 'wind', erable: 'wind', pin: 'wind', bonsai: 'wind',
  chrysanthemes: 'wind', pivoines: 'wind', orchidee: 'wind', cerisier: 'wind', narcisses: 'wind', camelia: 'wind', lotus: 'bob-soft', paon: 'breathe', cerf: 'breathe', canards: 'promene',
};
// Pétales (printemps) et feuilles ou fleurs (automne) qui se détachent des arbres et tombent au pied
const CHUTE = { prunier: ['printemps', '#ffc2d8', '#fff'], pecher: ['printemps', '#ff9cc0', '#ffd6e6'], osmanthe: ['automne', '#ffd257', '#ffb02e'], ginkgo: ['automne', '#ffd84a', '#f2c230'], erable: ['automne', '#e0502e', '#f08a3a'] };
function chute(id, { season, thumb }) {
  const c = CHUTE[id];
  if (!c || thumb || c[0] !== season) return '';
  const [x0, y0, w, h] = ITEMS[id].box, r = rnd(id.length * 7);
  let s = '';
  for (let i = 0; i < 6; i++) {
    const x = f(x0 + w * (0.2 + r() * 0.6)), y = f(y0 + h * (0.1 + r() * 0.35));
    s += `<g transform="translate(${x} ${y})"><ellipse class="gd-chute" rx="1.8" ry="1.1" fill="${c[1 + (i % 2)]}" style="--fy:${f(-y)}px;--dx:${f(r() * 18 - 6)}px;--d:${f(5 + r() * 4)}s;--delay:-${f(r() * 9)}s"/></g>`;
  }
  return s;
}
export function drawItem(id, ctx) {
  const it = ITEMS[id];
  let body = it.draw(ctx);
  if (MOUV[id]) {
    const ombre = body.match(/^\s*<ellipse[^>]*gv-ombre[^>]*\/>/)?.[0] || '';
    body = `${ombre}<g class="gd-${MOUV[id]}">${body.slice(ombre.length)}</g>`;
  }
  body += chute(id, ctx);
  if (ctx.thumb) return body;
  return it.x || it.y || it.k ? at(it.x, it.y, body, it.k || 1) : body;
}
