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
// Tuiles et veines du bois des petits objets (motifs répétés, très légers)
const motif = (id, w, h, body) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern>`;
const MOTIFS = motif('gv-m-tuiles', 4, 6, '<path d="M0 0v6" stroke="#000" stroke-opacity=".2" stroke-width=".7"/><path d="M0 6q2-1.6 4 0" stroke="#fff" stroke-opacity=".2" stroke-width=".5" fill="none"/>');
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
  
  
  ${lin('gv-brume', [[0, '#fff', 0], [0.5, '#fff', 0.75], [1, '#fff', 0]])}
  ${lin('gv-eau', [[0, '#a6eef0'], [0.45, '#4cc3dc'], [1, '#1c86bd']])}
  ${lin('gv-glace', [[0, '#eefaff'], [0.5, '#bfe3f1'], [1, '#8cc2dc']])}
  ${lin('gv-rouge', [[0, '#ff6a45'], [1, '#c7302a']])}
  ${lin('gv-lotus', [[0, '#f0508e'], [0.45, '#ff9cc2'], [1, '#fff0f5']])}
  ${lin('gv-feuille', [[0, '#7ed36a'], [1, '#2f9a52']], 1, 1)}
  ${lin('gv-pierre', [[0, '#f1e7d6'], [1, '#b6a68c']], 1, 1)}
  ${lin('gv-roche', [[0, '#c9d3dc'], [1, '#7f8ea0']], 1, 1)}
  
  ${lin('gv-bois', [[0, '#a8703f'], [1, '#6e4020']], 1, 0)}
  ${lin('gv-tuile', [[0, '#2a8f86'], [1, '#155c57']])}
  ${lin('gv-or', [[0, '#ffe07a'], [1, '#e9a92c']])}
  ${lin('gv-chaud', [[0, '#ffe3a0'], [1, '#ffae42']])}${lin('gv-vitre', [[0, '#4a3a34'], [0.5, '#6f7f86'], [1, '#a9c4c8']])}
  ${lin('gv-blanc', [[0, '#ffffff'], [1, '#dde9f1']])}
  
  ${lin('gv-bleu', [[0, '#26c6f0'], [1, '#1667c9']], 1, 0)}
  
  ${rad('gv-ombre', [[0, '#1d4b2a', 0.35], [1, '#1d4b2a', 0]])}
  ${rad('gv-ombre-eau', [[0, '#0b4f7a', 0.35], [1, '#0b4f7a', 0]])}
  ${Object.entries(VOILE).map(([k, c]) => lin(`gv-air-${k}`, [[0, c, 0], [0.65, c, 0.55], [1, c, 0]])).join('')}
  ${rad('gv-contrejour-soir', [[0, '#ffc46b', 0.42], [0.28, '#ff9a4a', 0.16], [0.7, '#ff8a3a', 0]])}
  ${rad('gv-contrejour-aube', [[0, '#ffd6e0', 0.42], [1, '#ffd6e0', 0]])}
  ${lin('gv-volume', [[0, '#fff', 0.14], [0.45, '#fff', 0], [0.8, '#000', 0], [1, '#1a1208', 0.18]])}
  ${MOTIFS}
</defs>`;

/* ---------- Le fond : ciel, montagnes, collines, sol, étang ---------- */

export const POND = 'M448 190C448 168 480 152 512 150C524 149 532 153 540 152C560 140 620 136 644 150C652 154 662 151 676 148C716 144 762 162 760 190C758 216 718 230 650 232C590 234 520 234 484 224C460 216 448 206 448 190Z';
export const BASSIN = 'M1376 213C1376 197 1410 192 1452 192C1500 192 1530 199 1530 213C1530 228 1496 235 1452 235C1406 235 1376 228 1376 213Z';
// Les poissons nagent dans l'étang ou dans le bassin du ruisseau (on peut les y déplacer)
export const POND_CLIP = `<clipPath id="gv-bassin"><path d="${POND}${BASSIN.replace('M', ' M')}"/></clipPath>`;
export const SOL = 'M0 130C150 121 300 124 450 124C650 121 850 123 1000 125C1080 126 1150 128 1200 128C1300 128 1450 126 1600 127V240H0Z';
export const RUISSEAU = 'M1462 128C1454 146 1474 160 1454 176C1444 184 1434 190 1428 196L1470 196C1476 188 1482 180 1486 170C1494 156 1472 146 1472 128Z';

const glisse = (x, k) => `--a:${f(-(x + 70) / k)}px;--b:${f((W + 200 - x) / k)}px;--delay:-${f(300 * (x + 70) / (W + 270))}s`;
const nuage = (x, y, k, night) => at(x, y, `<g class="gd-cloud" style="${glisse(x, k)}"><g opacity="${night ? 0.2 : 0.95}">${piece('nuage', `-${1 + Math.abs(x) % 3}`)}</g></g>`, k * 1.1);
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
    ? `<circle class="gd-halo" cx="770" cy="26" r="34" fill="url(#gv-lune)"/>${at(770, 26, piece('lune'))}`
    : time === 'soir' ? `<circle class="gd-halo" cx="1110" cy="96" r="44" fill="url(#gv-soleil)"/><circle cx="1110" cy="96" r="13" fill="#ffd98a"/>`
    : time === 'aube' ? `<circle class="gd-halo" cx="120" cy="92" r="40" fill="url(#gv-soleil)"/><circle cx="120" cy="92" r="12" fill="#fff0c8"/>`
    : `<circle class="gd-halo" cx="770" cy="24" r="34" fill="url(#gv-soleil)"/><circle cx="770" cy="24" r="11" fill="#fff8d8"/>`;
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
const deux = (nom, y, h) => image(`${nom}-0`, 0, y, 801, h) + image(`${nom}-1`, 800, y, 801, h); // un fond peint, en deux moitiés
export const loin = snow => deux(`loin${snow ? '-neige' : ''}`, 8, 132);
export function far(season, d = null) {
  return `${d?.range ?? loin(season === 'hiver')}${deux(`monts${neige(season)}`, 8, 132)}
    ${d?.marks ?? ''}
    <rect y="96" width="${W}" height="30" fill="url(#gv-brume)" opacity=".7"/>
    ${d?.front ?? ''}`;
}

export const CRETE = 'M0 125C40 108 80 104 120 112C160 120 190 106 230 104C270 102 300 114 340 110C370 107 390 104 420 108C460 112 500 104 540 110C580 116 600 106 640 104C680 102 710 114 740 110C770 107 790 104 820 108C860 112 900 118 940 114C980 110 1020 104 1060 106C1100 108 1150 114 1200 110C1250 106 1300 112 1350 114C1400 116 1450 106 1500 108C1540 110 1570 114 1600 112';
export const hills = season => deux(`collines-${season}`, 84, 58);

// L'allée de gravier serpente devant l'étang et le bassin ; trois sentiers s'en vont vers les collines. Suite de points [x, y]
const courbe = P => P.slice(1).flatMap(([x, y], i) => { const [a, b] = P[i], [c, d] = P[i - 1] || P[i], [e, f] = P[i + 2] || P[i + 1], n = Math.ceil(Math.hypot(x - a, y - b) / 3); return Array.from({ length: n }, (_, k) => { const t = k / n, h = (p0, p1, p2, p3) => p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0))); return [h(c, a, x, e), h(d, b, y, f)]; }); });
export const CHEMINS = [
  [[-20, 226], [60, 214], [150, 222], [240, 208], [318, 219], [410, 242], [520, 253], [640, 254], [742, 246], [800, 226], [886, 214], [980, 222], [1070, 212], [1160, 224], [1250, 214], [1335, 232], [1440, 251], [1530, 242], [1572, 222], [1620, 214]],
  [[300, 214], [262, 196], [196, 184], [172, 170], [214, 156], [226, 146], [186, 136], [168, 126]],
  [[886, 214], [888, 192], [872, 174], [908, 160], [962, 150], [940, 139], [896, 132], [912, 124]],
  [[1172, 222], [1196, 200], [1286, 184], [1352, 168], [1330, 154], [1286, 145], [1318, 135], [1352, 127]],
].map(courbe);

// Plantes du décor (images peintes) : elles bougent quand le vent passe
const haie = (x, y, w, season) => { const b = w > 72 ? 96 : 64; return at(x, y, `<ellipse cy="2" rx="${w * 0.55}" ry="3" fill="url(#gv-ombre)"/><g class="gd-buisson" style="--delay:-${f(x / 90)}s">${piece(`haie${b}`, `-${season}`)}</g>`, f(w / b * 1.08)); };
const azalee = (x, y, k, season) => at(x, y, `<ellipse cy="2" rx="16" ry="4" fill="url(#gv-ombre)"/><g class="gd-buisson" style="--delay:-${x % 7}s">${piece('azalee', `-${season}`)}</g>`, k);
const roseaux = (x, y, k, season, flipIt = false) => at(x, y, `<g class="gd-roseau" style="--delay:-${f(x / 300)}s">${flipIt ? flip(piece('roseaux', `-${season}`)) : piece('roseaux', `-${season}`)}</g>`, k);
const touffe = (x, y, k, season, cls = 'gd-herbe') => at(x, y, `<g class="${cls}" style="--delay:${f(x / W * 7 - 7)}s">${piece('touffe', `-${season}`)}</g>`, k);

// Ronds dans l'eau qui s'élargissent puis s'effacent (étang et bassin)
const RONDS = [[520, 176, 0], [600, 210, 1.6], [700, 190, 3.1], [560, 220, 4.4], [660, 168, 5.6], [1430, 214, 2.4], [1490, 222, 4.8]]
  .map(([x, y, d]) => `<ellipse class="gd-ripple" cx="${x}" cy="${y}" rx="7" ry="2" fill="none" stroke="#fff" stroke-width=".8" style="--delay:-${d}s"/>`).join('');
export function ground(season) {
  const winter = season === 'hiver', eau = `url(#gv-${winter ? 'glace' : 'eau'})`, r = rnd(9);
  // De petites touffes qui ondulent, posées sur la prairie peinte (hors de l'eau et du chemin)
  let t = '';
  if (!winter) for (let i = 0; i < 46; i++) { const x = r() * W, y = 136 + r() * 100; if (!inWater(x, y, 1.25) && !inStream(x, y) && !CHEMINS.some(C => C.some(([a, b]) => Math.hypot(x - a, (y - b) * 2) < 14 * depth(y)))) t += touffe(f(x), f(y), f(0.07 + 0.11 * depth(y)), season); }
  return `<path d="${SOL}" fill="url(#gv-sol-${season})"/><path d="${POND}${RUISSEAU}${BASSIN}" fill="${eau}"/>${deux(`sol-${season}`, 118, 242)}
    ${haie(70, 140, 80, season)}${haie(250, 138, 64, season)}${haie(850, 142, 96, season)}${haie(1170, 146, 60, season)}${haie(1300, 142, 70, season)}${t}
    ${azalee(484, 148, 1, season)}${azalee(696, 146, 1.1, season)}${azalee(730, 150, 0.8, season)}${azalee(1150, 214, 1.1, season)}${azalee(820, 226, 0.9, season)}
    ${winter ? '' : `<g clip-path="url(#gv-bassin)">${RONDS}</g>`}
    ${roseaux(762, 182, 1, season)}${roseaux(458, 188, 0.9, season, true)}${roseaux(1532, 214, 0.9, season)}`;
}

// Le premier plan, devant le cadre d'origine : herbe plus haute, pas japonais qui viennent vers nous, fleurs, touffes au bord
export const PAS = [[318, 224], [304, 244], [292, 266], [280, 292], [268, 322], [258, 354], [1012, 224], [1026, 245], [1042, 270], [1058, 298], [1072, 328], [1088, 360]];
export const ROCHERS = [[140, 302, 11], [712, 334, 9], [1334, 290, 12]];
const TOUFFES = [40, 380, 760, 1190, 1530];
export function premierPlan(season) {
  const r = rnd(17);
  let s = '';
  if (season !== 'hiver') for (let i = 0; i < 44; i++) { const y = 246 + r() * (Y1 - 262); s += touffe(f(r() * W), f(y), f(0.2 + 0.16 * depth(y)), season); }
  // Touffes au ras du bord : on les voit de tout près, coupées par le cadre
  return `<g class="gd-avant">${s}${TOUFFES.map(x => touffe(x, Y1 + 4, 1.15, season, 'gd-roseau')).join('')}</g>`;
}

// Calques par-dessus la scène : teinte de l'heure, puis lueurs
// Lumière : contre-jour doré le soir (rosé à l'aube) depuis le soleil, haut éclairé et bas plus sombre (volume)
export function lumiere(time, y0 = 0, h = H) {
  const cj = time === 'soir' ? '<circle cx="1110" cy="96" r="560" fill="url(#gv-contrejour-soir)"/>' : time === 'aube' ? '<circle cx="120" cy="92" r="480" fill="url(#gv-contrejour-aube)"/>' : '';
  return `<g pointer-events="none">${cj}${time === 'nuit' ? '' : `<rect y="${y0}" width="${W}" height="${h}" fill="url(#gv-volume)"/>`}</g>`;
}
// Profondeur : un voile d'air sur le lointain
export const brumeLoin = (time, o = 1) => `<rect y="20" width="${W}" height="130" fill="url(#gv-air-${time})" opacity="${o}" pointer-events="none"/>`;
// L'heure posée d'un bloc sur la scène : un voile de soir ou de nuit, percé par les lampes et réchauffé autour d'elles.
// Une seule image calculée une fois : bien plus légère pour le téléphone que des masques ou des dizaines de dégradés.
// lampes : [x, y, rayon, force (0 à 1), hauteur / largeur]
const VOILES = { nuit: [770, 26, '#101a4c', 0.5, '#080d33', 0.66], soir: [1110, 96, '#c8501e', 0.12, '#2b1352', 0.42], aube: [120, 92, '#ffc0b0', 0.08, '#6a62a8', 0.2] };
const rgba = (c, a) => `rgba(${[1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).join(',')},${a})`;
let vus = {};
export function voile(time, lampes = [], w = W, y0 = 0, h = H) {
  const V = VOILES[time];
  if (!V) return '';
  const cle = [time, w, h, ...lampes].join(), [sx, sy, c0, a0, c1, a1] = V;
  if (vus.cle !== cle) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), e = 0.5, x0 = sx * w / W;
    c.width = w * e; c.height = h * e; g.setTransform(e, 0, 0, e, 0, -y0 * e);
    const ciel = g.createRadialGradient(x0, sy, 60, x0, sy, w * 0.62); ciel.addColorStop(0, rgba(c0, a0)); ciel.addColorStop(1, rgba(c1, a1));
    g.fillStyle = ciel; g.fillRect(0, y0, w, h);
    const taches = (mode, col, k) => { g.globalCompositeOperation = mode; for (const [x, y, r, f = 1, ky = 1] of lampes) { g.save(); g.translate(x, y); g.scale(1, ky); const t = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [p, o] of [[0, 1], [0.3, 0.72], [0.65, 0.22], [1, 0]]) t.addColorStop(p, rgba(col, o * f * k)); g.fillStyle = t; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); } };
    taches('destination-out', '#000000', 0.94); taches('source-over', '#ff9f45', time === 'nuit' ? 0.26 : 0.14);
    vus = { cle, url: c.toDataURL() };
  }
  return `<image href="${vus.url}" y="${y0}" width="${w}" height="${h}" preserveAspectRatio="none" pointer-events="none"/>`;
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
  // Neige, pétales et feuilles qui tombent : sur un canevas posé sur la scène (meteoVivante, js/particules.js)
  return s;
}

// Pluie certains jours (avec des ronds sur l'étang), brume à l'aube et sous la pluie, étoiles filantes les nuits claires
// eau : l'ellipse où tombent les ronds de pluie (l'étang ; au village, une flaque)
export function meteo(time, weather, eau = EAUX[0], y0 = 0, h = H) {
  const r = rnd(weather.length * 13 + time.length);
  let s = '';
  if (weather === 'pluie') {
    s += `<rect y="${y0}" width="${W}" height="${h}" fill="#56657a" opacity=".2"/>`;
    const [cx, cy, rx, ry] = eau;
    for (let i = 0; i < 7; i++) s += `<ellipse class="gd-onde" cx="${f(cx + (r() - 0.5) * rx * 1.4)}" cy="${f(cy + (r() - 0.5) * ry)}" rx="6" ry="2" fill="none" stroke="#eef6ff" stroke-width=".7" style="--delay:-${f(r() * 2.4)}s"/>`;
  }
  if (time === 'aube' || weather === 'pluie') for (let i = 0; i < 5; i++) s += `<ellipse class="gd-brume" cx="${f(i * 360 + r() * 120)}" cy="${f(125 + r() * 45)}" rx="${f(220 + r() * 90)}" ry="${f(20 + r() * 12)}" fill="url(#gv-brume-r)" fill-opacity=".42" style="--delay:-${f(r() * 20)}s"/>`;
  if (time === 'nuit' && weather !== 'pluie') for (const [x, y, d, delay] of [[1300, 20, 11, 2], [420, 14, 17, 9]]) s += `<path class="gd-filante" d="M${x} ${y}l26-10" stroke="#fff" stroke-width="1.2" stroke-linecap="round" style="--d:${d}s;--delay:-${delay}s"/>`;
  return s;
}

// De passage : un animal qui traverse le devant de la scène (de droite à gauche), puis disparaît un long moment
// La mascotte se promène, à petits pas, avec l'objet de sa dernière fête qui flotte au-dessus de sa tête (js/bao-fin.js)
export const baoPromene = img => `<g class="gd-balade" pointer-events="none">${at(0, 250, `<ellipse cx="0" cy="0" rx="13" ry="3" fill="url(#gv-ombre)"/>
  ${mascotteSVG('marche', -22, -42.5, 44)}<g class="gd-bob-soft"><image href="${img}" x="-8" y="-58" width="16" height="16"/></g>`, 1.25)}</g>`;
export const passant = (id, ctx) => `<g class="gd-passe" pointer-events="none">${at(0, 238, `<g class="gd-trot">${drawItem(id, { ...ctx, thumb: true })}</g>`, 1.3)}</g>`;
// Un oiseau (tourné vers la droite) arrive en volant, se pose, picore, puis repart ; c : [corps, tête et ailes, ventre]
export const MOINEAU = 'moineau', PIGEON = 'pigeon';
export const oiseauPose = (x, y, c, k, d, delay) => `<g class="gd-pose" style="--d:${d}s;--delay:${delay}s" pointer-events="none">${at(x, y, `
  <g class="gd-pose-vol">${bete(`${c}-vol`)}${bouge('gd-flap', `${c}-aile`, -1, -5)}</g><g class="gd-pose-sol"><ellipse cx="0" cy=".4" rx="5" ry="1.2" fill="url(#gv-ombre)"/>${bouge('gd-peck', `${c}-pose`, 0.5, 0)}</g>`, k)}</g>`;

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

/* ---------- La mascotte, toujours là : elle pêche au bord de l'étang (et s'endort sur sa canne la nuit) ---------- */

// La canne, le fil et le bouchon, dans le carré de 96 × 96 de la mascotte (js/pantin.js) : ils suivent sa main
const CANNE = `<path d="M66 64L170 20" stroke="#4a2c12" stroke-width="2.6" stroke-linecap="round"/><path d="M66 63.6L170 19.8" stroke="#b9824a" stroke-width="1.7" stroke-linecap="round"/><path d="M66 63.1L150 27.6" stroke="#ecc48a" stroke-width=".5" stroke-linecap="round"/>
  <path d="M92 53l.6 1.6M118 42l.6 1.6M144 31l.6 1.6" stroke="#5a3616" stroke-width="1.1"/>
  <path d="M170 20q4 22 6.5 36" stroke="#fff" stroke-width=".8" fill="none" opacity=".9"/>
  <circle cx="176.5" cy="58" r="3" fill="#e8402c"/><path d="M173.5 58a3 3 0 0 0 6 0z" fill="#fff"/><circle cx="175.5" cy="56.8" r=".8" fill="#fff" opacity=".8"/>`;
export function bao(time, m) {
  const chapeau = '<image href="art/tresors/porte-douli-dessus.webp" width="96" height="96"/>';
  return at(434, 222, `<ellipse cx="2" cy="1" rx="22" ry="4.5" fill="url(#gv-ombre)"/>${mascotteSVG(time === 'nuit' ? 'nuit' : 'peche', -29, -53, 58, { canne: CANNE, dessus: chapeau }, m)}`);
}

/* ---------- Les éléments à planter ---------- */
// Chaque dessin : fonction (ctx) → SVG autour de (0, 0) ; ctx = { season, time, lit, thumb }.
// x, y : place dans le rouleau ; box : cadre de la vignette, en coordonnées du dessin.

const bloom = s => s === 'printemps' || s === 'ete';

const bambou = ({ season }) => `<ellipse cx="0" cy="1" rx="42" ry="5" fill="url(#gv-ombre)"/><g class="gd-wind" style="--delay:-.5s">${piece('bambou', `-fond-${season}`)}</g><g class="gd-wind">${piece('bambou', `-devant-${season}`)}</g>`;
function pandaPetit() {
  return `<ellipse cx="0" cy="1" rx="13" ry="2.6" fill="url(#gv-ombre)"/>${bete('panda-corps')}${bouge('gd-tete', 'panda-bambou', 5, -8, 'animation-duration:2.4s')}${bete('panda-bras')}${teteBete('panda', 0, -14, { d: 1 })}`;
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
  return `<ellipse cx="0" cy="1" rx="8" ry="2" fill="url(#gv-ombre)"/>${bete('lapin-corps')}${teteBete('lapin', 0, -10, { d: 2 })}`;
}
function pagode({ lit, season }) {
  return `${lit ? [[-6, 15], [-22, 13.6], [-36.6, 12.4], [-49.8, 11], [-61.6, 10]].map(([y, h], i) => `<rect class="gd-glow" style="--delay:-${i * 0.5}s" x="-2.6" y="${f(y - h * 0.65)}" width="5.2" height="${f(h * 0.65)}" fill="#ffd27a"/>`).join('') : '<path d="M-2.6 -76h5.2v70h-5.2z" fill="#3a120e"/>'}${piece('bati-pagode', neige(season))}`;
}
const pin = ({ season }) => `<ellipse cx="0" cy="1" rx="32" ry="5" fill="url(#gv-ombre)"/>${piece('pin', `-${season}`)}`;
const prunier = ({ season }) => `<ellipse cx="0" cy="1" rx="22" ry="4" fill="url(#gv-ombre)"/>${piece('prunier', `-${season}`)}`;
function pies() {
  const bird = (x, y, d) => at(x, y, bouge('gd-peck', 'pie-corps', 1.5, 5, `--delay:-${d}s`));
  return `${bete('pies-branche')}${bird(-6, -19.4, 1)}${flip(at(-14, -27.4, bird(0, 0, 3), 0.9))}`;
}
function lanterne({ lit }) {
  return `${lit ? `<g class="gd-glow">${glow(0, -20, 14)}</g>` : ''}<ellipse cx="0" cy="1" rx="10" ry="2.4" fill="url(#gv-ombre)"/>
    <rect x="-7" y="-4" width="14" height="4" rx="1" fill="url(#gv-roche)"/><rect x="-2.4" y="-14" width="4.8" height="10" fill="url(#gv-roche)"/>
    <rect x="-6" y="-16" width="12" height="2.4" rx="1" fill="#8f9cab"/>
    <rect x="-5" y="-24" width="10" height="8" fill="url(#gv-roche)"/><rect x="-2.6" y="-22.4" width="5.2" height="5" rx="1" fill="${lit ? '#ffd27a' : '#4a5260'}"/>
    <path d="M-9 -24q9 -5 18 0l-2 -2.4q-7 -3.4 -14 0z" fill="#8f9cab"/><path d="M-9 -24l-1.6 -1.6M9 -24l1.6 -1.6" stroke="#6f7c8b" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="0" cy="-28" r="1.6" fill="#a5b1bf"/>`;
}
const pierre = ({ season }) => piece('bati-pierre', neige(season));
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
  return `<ellipse cx="5" cy="1" rx="14" ry="2" fill="url(#gv-ombre)"/>${bete('cerf-corps')}${teteBete('cerf', -8, -23, { cls: 'gd-nod', d: 1.3 })}`;
}
function grue() {
  return `<g class="gd-bob" style="animation-duration:7s">${bouge('gd-wing', 'grue-aile2', 0, -2)}${bete('grue-corps')}${bouge('gd-wing', 'grue-aile', 2, -1)}</g>`;
}
function cerfvolant({ thumb }) {
  return `<g>${thumb ? '' : '<path d="M0 6C10 60 50 120 70 178" stroke="#6b5b4b" stroke-width=".5" fill="none" opacity=".7"/>'}
    <g class="gd-sway"><path d="M0 -14l12 12l-12 8l-12 -8z" fill="#e8322c"/><path d="M0 -14l12 12l-12 8z" fill="#ff6a45"/>
    <path d="M0 -14v20M-12 -2h24" stroke="#ffd34d" stroke-width=".9"/><circle cx="0" cy="-3" r="3" fill="#ffd34d"/><circle cx="0" cy="-3" r="1.2" fill="#e8322c"/>
    <path d="M0 6q-4 6 0 12q4 6 0 12" stroke="#ffd34d" stroke-width="1.2" fill="none"/>${[10, 18, 26].map(y => `<path d="M-2 ${y}l2 -2l2 2l-2 2z" fill="#2f9ae0"/>`).join('')}</g>${thumb ? '' : tourne('-4 70 178;3 70 178;-4 70 178', 8)}</g>`;
}
const saule = ({ season }) => `<ellipse cx="40" cy="159" rx="26" ry="5" fill="url(#gv-ombre)"/><g class="gd-wind-hang">${piece('saule', `-fond-${season}`)}</g>${piece('saule', `-tronc-${season}`)}<g class="gd-wind-hang" style="--delay:-1.4s">${piece('saule', `-devant-${season}`)}</g>`;
const pont = () => piece('bati-pont');
export const pontReflet = () => `<g opacity=".3" transform="translate(400 306) scale(1 -1)">${pont()}</g>`;

// Quatre carpes (0 à 3), vues de dessus, la tête à droite : la queue bat
const carpe = (rot, k, i) => at(0, 0, `<ellipse cx="0" cy="1.5" rx="12" ry="4" fill="url(#gv-ombre-eau)"/>${bouge('gd-tail', `koi${i}-queue`, -11, 0, `animation-duration:.8s;--delay:-${i * 0.3}s`)}${bete(`koi${i}-corps`)}`, k, rot);
function carpes({ thumb }) {
  if (thumb) return at(0, 0, carpe(18, 1, 0)) + at(16, 8, carpe(196, 0.95, 1));
  const swim = (d, path, i) => `<g>${carpe(0, i === 3 ? 0.8 : 0.95, i)}<animateMotion dur="${d}s" repeatCount="indefinite" rotate="auto" path="${path}"/></g>`;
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
  return `<g class="gd-saut-carpe" pointer-events="none">${eclabousse(586, a)}${eclabousse(616, b)}<g opacity="0">${carpe(0, 0.9, 1)}<animateMotion path="M584 ${y + 2}Q601 140 618 ${y + 2}" rotate="auto" keyPoints="0;0;1;1" keyTimes="0;${a};${b};1" calcMode="linear" dur="${d}s" repeatCount="indefinite"/>${anim('opacity', '0;0;1;1;0;0', `0;${a};${f(a + 0.002)};${f(b - 0.002)};${b};1`)}</g></g>`;
}
// On nourrit les carpes : des grains tombent en (x, y), trois carpes accourent, gobent, puis repartent (5,6 s)
export function repasCarpes(x, y) {
  const r = Math.random, onde = (cx, cy, d, rx = 3) => `<ellipse class="gd-onde" cx="${f(cx)}" cy="${f(cy)}" rx="${rx}" ry="${f(rx * 0.3)}" fill="none" stroke="#eef6ff" stroke-width=".6" opacity="0" style="--delay:${d}s;animation-iteration-count:1;animation-fill-mode:forwards"/>`;
  let s = '';
  for (let i = 0; i < 6; i++) { const gx = x + (r() - 0.5) * 12, gy = y + (r() - 0.5) * 4; s += `<circle class="gd-grain" cx="${f(gx)}" cy="${f(gy)}" r=".9" fill="#c98a4a" style="--delay:${f(i * 0.06)}s"/>${onde(gx, gy, f(0.3 + i * 0.06))}`; }
  for (let i = 0; i < 3; i++) {
    const a = (r() < 0.5 ? 0 : 180) + (r() - 0.5) * 50;
    s += `<g transform="translate(${f(x + (i - 1) * 5)} ${f(y + (i - 1) * 1.6)}) rotate(${f(a)})"><g class="gd-koi-repas" style="--d:-${f(45 + r() * 20)}px;--delay:${f(i * 0.25)}s">${carpe(0, 0.85, (i + 1) % 4)}</g></g>`;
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
  + (pap ? sePose('papillons', 698, 130, papillon('j'), papillon('j').replace('class="gd-flutter"', 'class="gd-flutter" style="animation-duration:1.7s"'), 'C738 80 808 120 778 90S668 70 698 130', 16, 0.4) : '');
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
const canard = male => { const c = bete(`canard${male ? 'm' : 'f'}-corps`); return `<ellipse cx="1" cy="1.2" rx="14" ry="2.4" fill="#0b4f7a" opacity=".22"/><g opacity=".25" transform="translate(0 1.4) scale(1 -.6)">${c}</g>${c}
    <path d="M-12 1.5q12 2.5 26 0" stroke="#fff" stroke-width=".9" fill="none" opacity=".7"/>`; };
const canards = () => `<g class="gd-bob" style="animation-duration:11s">${at(0, 0, canard(true), 1.25)}${at(28, 6, canard(false), 1.15)}</g>`;
function barque() {
  return `<g class="gd-bob" style="animation-duration:9s"><ellipse cx="0" cy="2" rx="22" ry="2.6" fill="#0b4f7a" opacity=".25"/>
    <path d="M-22 -6q22 12 44 0l-3 6q-19 6 -38 0z" fill="url(#gv-bois)"/><path d="M-21 -5.4q21 11 42 0" stroke="#d9a26a" stroke-width="1.2" fill="none"/>
    <path d="M-6 -6v-9h10v9" fill="#3a74c9"/><circle cx="-1" cy="-18" r="3.4" fill="#f2c9a0"/>
    <path d="M-9 -19q8 -9 16 0z" fill="#e8c06a"/><path d="M-9 -19h16" stroke="#b8902e" stroke-width=".8"/>
    <path d="M4 -12L26 -30" stroke="#7a4a2a" stroke-width="1.2" stroke-linecap="round"/>
    ${at(15.5, -3.6, bete('cormoran-corps'))}</g>`;
}
function grenouille() {
  return `${nenuphar(0, 3, 9, 90)}<ellipse cx="0" cy="1" rx="8" ry="1.8" fill="#1f6d39" opacity=".35"/><g class="gd-jump">${bete('grenouille-corps')}</g>`;
}
function tortue() {
  return `<ellipse cx="0" cy="-1" rx="11" ry="5" fill="url(#gv-pierre)"/><ellipse cx="-2" cy="-3" rx="4" ry="1.4" fill="#fff" opacity=".5"/>
    <g class="gd-crawl" style="animation-duration:11s">${at(0, -4, bete('tortue-corps'), 0.9)}</g>`;
}
const libellule = () => `<g transform="rotate(90)"><g class="gd-flutter">${bete('libellule-ailes')}</g>${bete('libellule-corps')}</g>`;
function libellules({ thumb }) {
  const hit = '<circle r="9" fill="transparent"/>';
  if (thumb) return at(0, 0, libellule(), 1, -10) + at(18, -8, libellule(), 0.9, 20);
  return `<g>${hit}${at(0, 0, libellule(), 1, -10)}<animateMotion dur="7s" repeatCount="indefinite" path="M606 176q10-8 18 0t-8 8t-10-8z"/></g>
    <g>${hit}${at(0, 0, libellule(), 0.9, 20)}<animateMotion dur="9s" repeatCount="indefinite" path="M652 166q12-6 20 2t-10 6t-10-8z"/></g>`;
}
// c : jaune (j), rose (r) ou bleu (b)
const papillon = c => `<circle r="8" fill="transparent"/><g class="gd-flutter">${bete(`pap${c}-ailes`)}</g>${bete(`pap${c}-corps`)}`;
const papillons = ({ thumb }) => thumb ? at(0, 0, papillon('j'), 1, -10) + at(18, 4, papillon('r'), 0.85, 12)
  : at(700, 168, `<g class="gd-drift"><g transform="rotate(-10)">${papillon('j')}</g></g>`) + at(510, 140, `<g class="gd-drift" style="--delay:-2.2s"><g transform="rotate(12) scale(.85)">${papillon('r')}</g></g>`)
    + at(300, 200, `<g class="gd-drift" style="--delay:-4s"><g transform="scale(.8)">${papillon('b')}</g></g>`);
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
  const lamp = x => `<g>${lit ? `<g class="gd-glow">${glow(x, -36, 9)}</g>` : ''}<path d="M${x} -46v3" stroke="#7a3a2a" stroke-width=".8"/><ellipse cx="${x}" cy="-38" rx="3" ry="4" fill="${lit ? '#ffcf5a' : '#e8322c'}"/><path d="M${x - 1.6} -41.6h3.2M${x - 1.6} -34.4h3.2" stroke="#ffd34d" stroke-width=".9"/><path d="M${x} -34v3" stroke="#ffd34d" stroke-width=".8"/>${tourne(`-6 ${x} -46;6 ${x} -46;-6 ${x} -46`, x > 0 ? 3 : 3.4)}</g>`;
  return `${piece('bati-pavillon', neige(season))}<text y="-51.6" text-anchor="middle" font-size="6" fill="#ffd34d" font-weight="700">亭</text>
    ${lamp(-23)}${lamp(23)}`;
}
const portelune = ({ season }) => piece('bati-portelune', neige(season));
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
  return `<ellipse cx="0" cy="1" rx="18" ry="2.6" fill="url(#gv-ombre)"/><g class="gd-fan">${bete('paon-roue')}</g>${bete('paon-corps')}`;
}
function arcenciel({ time }) {
  const c = ['#ff5a5a', '#ffa53a', '#ffe14a', '#5ad16a', '#3ab0ff', '#7a6aff'];
  return `<g opacity="${time === 'nuit' ? 0.15 : 0.5}" fill="none">${c.map((col, i) => `<path d="M${-380 + i * 4} 0A${380 - i * 4} ${170 - i * 4} 0 0 1 ${380 - i * 4} 0" stroke="${col}" stroke-width="4.4"/>`).join('')}</g>`;
}
function dragon({ thumb } = {}) {
  const patte = [[31, 3, 0], [84, 2, 0], [24, 4, 1], [76, 3, 1]].map(([x, y, devant]) => [x, y, bete('dragonp-patte'), devant]);
  return `<g class="${thumb ? '' : 'gd-cross'}"><g class="gd-float">${at(-46, -5, onde('dragon-corps', bouge('gd-tete', 'dragonh-fils', -24, -3, 'animation-duration:2.6s') + bete('dragonh-tete'), { avec: patte }), 0.88)}</g></g>`;
}
function phenix({ thumb } = {}) {
  return `<g class="${thumb ? '' : 'gd-cross'}" style="--delay:-21s"><g class="gd-float" style="animation-duration:6.5s">${bouge('gd-wing', 'phenix-aile2', -2, -2)}${bouge('gd-tete', 'phenix-queue', 5, 4)}${bete('phenix-corps')}${bouge('gd-wing', 'phenix-aile', 2, -1)}</g></g>`;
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

const arbre = id => ({ season }) => `<ellipse cx="0" cy="1" rx="15" ry="2.6" fill="url(#gv-ombre)"/>${piece(id, `-${season}`)}`;
const pecher = arbre('pecher'), ginkgo = arbre('ginkgo'), erable = arbre('erable'), osmanthe = arbre('osmanthe');
function cascade({ season }) {
  if (season === 'hiver') return piece('cascade', '-hiver');
  return `${piece('cascade', '')}<path d="M1462 50C1461 76 1463 104 1461 124M1466 48V126M1470 50C1471 76 1469 104 1471 124" class="gd-flow" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/>
    <g fill="#fff" opacity=".5"><ellipse class="gd-vapeur" cx="1466" cy="126" rx="13" ry="4" style="--d:5s"/><ellipse class="gd-vapeur" cx="1462" cy="122" rx="8" ry="4" style="--d:4s;--delay:-2s"/></g>`;
}
const zigzag = () => piece('bati-zigzag');
export const toit = (w, h, c1, c2, snow) => {
  const d = `M${-w} 0C${-w * 0.7} -2 ${-w * 0.4} ${-h * 0.6} 0 ${-h}C${w * 0.4} ${-h * 0.6} ${w * 0.7} -2 ${w} 0C${w + 3} -1 ${w + 4} -4 ${w + 5} -6C${w * 0.6} 3 ${-w * 0.6} 3 ${-w - 5} -6C${-w - 4} -4 ${-w - 3} -1 ${-w} 0Z`;
  return `<path d="${d}" fill="${c1}"/><path d="${d}" fill="url(#gv-m-tuiles)"/><path d="M${-w * 0.8} -2C${-w * 0.4} ${-h * 0.55} ${w * 0.4} ${-h * 0.55} ${w * 0.8} -2" stroke="${c2}" stroke-width="1.2" fill="none" opacity=".7"/>${snow ? `<path d="M${-w * 0.7} ${f(-h * 0.25)}C${-w * 0.35} ${-h * 0.7} ${w * 0.35} ${-h * 0.7} ${w * 0.7} ${f(-h * 0.25)}" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>` : ''}`;
};
function shuixie({ lit, season }) {
  return `<ellipse cx="0" cy="8" rx="28" ry="2.4" fill="#0e6c9b" opacity=".2"/>${piece('bati-shuixie', neige(season))}
    <g>${lit ? `<g class="gd-glow">${glow(0, -20, 8)}</g>` : ''}<circle cx="0" cy="-20" r="2.8" fill="${lit ? '#ffd84a' : '#ff6a4a'}"/><path d="M0 -26v3" stroke="#8a5a3a" stroke-width=".6"/>${tourne('-8 0 -26;8 0 -26;-8 0 -26', 2.8)}</g>`;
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
const louchuang = ({ season }) => piece('bati-louchuang', neige(season));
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
function cage() {
  const bars = [-6, -3, 0, 3, 6].map(x => `M${x} -40C${f(x * 0.9)} -44 ${f(x * 0.5)} -47 0 -48M${x} -40V-24`).join('');
  return `<ellipse cx="0" cy="1" rx="8" ry="1.8" fill="url(#gv-ombre)"/>
    <path d="M-10 0V-56h12" stroke="#7a4a2a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-13 0h6" stroke="#7a4a2a" stroke-width="2"/>
    <path d="M0 -56v6" stroke="#7a4a2a" stroke-width=".8"/><circle cx="0" cy="-49" r="1.4" fill="none" stroke="#b8862e" stroke-width=".8"/>
    <path d="M-7 -40h14M-7 -32h14" stroke="#b8862e" stroke-width=".8"/>
    <g class="gd-bob" style="animation-duration:4s">${at(0.6, -26.8, bete('canari-pose'), 0.56)}</g>
    <path d="M-5 -26.6h10" stroke="#7a4a2a" stroke-width=".8"/>
    <path d="${bars}" stroke="#b8862e" stroke-width=".7" fill="none"/><rect x="-7.6" y="-25" width="15.2" height="3" rx="1" fill="#8a5a2a"/>`;
}

/* ---------- Arbre à vœux et décors de fête ---------- */

// L'arbre à vœux (许愿树), derrière l'étang : un ruban rouge par jour où l'objectif est atteint
export const VOEUX = { x: 528, y: 148 };
export function voeux(n, season) {
  const r = rnd(17);
  let rubans = '';
  for (let i = 0; i < Math.min(n, 40); i++) {
    const x = f(r() * 34 - 17), y = f(-18 - r() * 26), l = f(5 + r() * 4);
    rubans += `<path d="M${x} ${y}q${f(r() * 2 - 1)} ${f(l / 2)} 0 ${l}" stroke="${i % 5 ? '#e8322c' : '#ffcf3a'}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  }
  return `<ellipse cx="0" cy="1" rx="16" ry="2.6" fill="url(#gv-ombre)"/>${piece('voeux', `-${season}`)}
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
export const feteDecor = id => { const d = DECOR[id]?.(); return d ? { ...d, body: hd(d.body) } : null; };

/* ---------- Visiteurs : des animaux de passage, attirés par un élément planté ---------- */

function aigrette() {
  return `<ellipse cx="0" cy="0" rx="10" ry="1.8" fill="#fff" opacity=".45"/>${bete('aigrette-corps')}${bouge('gd-nod', 'aigrette-tete', -4, -16.6, 'animation-duration:7s;--delay:-2s')}`;
}
function martin() {
  return `<ellipse cx="0" cy="0" rx="6" ry="1.4" fill="#fff" opacity=".45"/>${bete('martin-perchoir')}<g class="gd-perch">${bete('martin-corps')}</g>`;
}
function ecureuil() {
  return `<ellipse cx="0" cy="1" rx="10" ry="2" fill="url(#gv-ombre)"/>${bouge('gd-tail', 'ecureuil-queue', 2.4, -1.4, 'animation-duration:1.4s')}${bete('ecureuil-corps')}${teteBete('ecureuil', 0, -9.6, { d: 3 })}`;
}
const abeille = d => `<g class="gd-drift" style="--delay:${d}s"><g class="gd-flutter">${bete('abeille-ailes')}</g>${bete('abeille-corps')}</g>`;
const abeilles = ({ thumb }) => `<circle cx="4" cy="-2" r="10" fill="transparent"/>${at(0, 0, abeille(0))}${at(10, -6, abeille(-1.6), 0.85)}${thumb ? '' : at(-6, -12, abeille(-3), 0.8)}`;
function herisson() {
  return `<ellipse cx="0" cy="1" rx="14" ry="2" fill="url(#gv-ombre)"/>${bete('herisson-corps')}${teteBete('herisson', -6, -2, { d: 2.4 })}`;
}
function chaton({ lit }) {
  return `<ellipse cx="0" cy="1" rx="9" ry="2" fill="url(#gv-ombre)"/>${bouge('gd-tail', 'chaton-queue', 3.6, -1.7)}${bete('chaton-corps')}${teteBete('chaton', 0, -10.4, { d: 1.6, dort: lit })}`;
}
const hibou = () => bete('hibou-corps') + teteBete('hibou', 0, -9.6, { d: 0.8 });
function renard() {
  return `<ellipse cx="2" cy="1" rx="12" ry="2" fill="url(#gv-ombre)"/>${bouge('gd-tail', 'renard-queue', 3, -2, 'animation-duration:2.6s')}${bete('renard-corps')}${teteBete('renard', 0, -11, { d: 0.4 })}`;
}

import { PLUS, PLUS_ORDER } from './jardin-plus.js';
import { mascotteSVG } from './art.js';
import { OMBRES } from './ombres-table.js';
import { hd, image, piece, neige, bete, bouge, teteBete, onde } from './hd.js';
export const ITEMS = {
  ...PLUS,
  arcenciel: { x: 820, y: 190, draw: arcenciel, box: [-382, -172, 764, 176], sky: true },
  dragon: { x: 960, y: 44, draw: dragon, box: [-75, -25, 146, 39], sky: true },
  phenix: { x: 1120, y: 64, draw: phenix, box: [-28, -37, 88, 74], sky: true },
  cerfvolant: { x: 110, y: 40, draw: cerfvolant, box: [-14, -16, 28, 50], sky: true },
  grue: { x: 270, y: 58, k: 1.2, draw: grue, box: [-33, -31, 65, 39], sky: true },
  kongming: { x: 1130, y: 100, k: 1.3, draw: kongming, box: [-8, -24, 32, 32], sky: true },
  pagode: { x: 150, y: 124, k: 0.9, draw: pagode, box: [-24, -96, 48, 98] },
  cerf: { x: 236, y: 158, k: 1.05, draw: cerf, box: [-21, -42, 38, 43] },
  pies: { x: 300, y: 154, k: 0.88, draw: pies, box: [-28, -37, 62, 41] },
  prunier: { x: 290, y: 182, k: 1.4, draw: prunier, box: [-40, -86, 80, 88] },
  pierre: { x: 196, y: 196, k: 1.5, draw: pierre, box: [-16, -38, 32, 40] },
  table: { x: 112, y: 206, k: 1.6, draw: table, box: [-26, -18, 52, 20] },
  the: { x: 112, y: 187, k: 1.08, draw: the, box: [-13, -11, 26, 12] },
  lanterne: { x: 338, y: 214, k: 1.5, lights: [[0, -20, 10]], draw: lanterne, box: [-12, -31, 24, 33] },
  bambou: { x: 34, y: 238, draw: bambou, box: [-42, -220, 84, 224] },
  panda: { x: 76, y: 232, k: 1.4, draw: pandaPetit, box: [-12, -35, 33, 37] },
  palissade: { x: 160, y: 238, k: 1.3, draw: palissade, box: [-34, -23, 68, 25] },
  lapin: { x: 222, y: 234, k: 0.95, draw: lapin, box: [-12, -27, 25, 29] },
  chrysanthemes: { x: 270, y: 236, k: 1.1, draw: chrysanthemes, box: [-18, -25, 36, 27] },
  pivoines: { x: 312, y: 238, k: 1.05, draw: pivoines, box: [-20, -24, 40, 26] },
  pin: { x: 362, y: 236, draw: pin, box: [-74, -152, 150, 156] },
  saule: { x: 400, y: 0, draw: saule, box: [0, 36, 100, 128] },
  pont: { x: 400, y: 0, draw: pont, box: [114, 80, 154, 80] },
  carpes: { x: 0, y: 0, draw: carpes, box: [-20, -9, 40, 22], water: true },
  lotus: { x: 0, y: 0, draw: lotus, box: [656, 168, 76, 50] },
  canards: { x: 500, y: 178, draw: canards, box: [-21, -23, 68, 34] },
  barque: { x: 620, y: 186, draw: barque, box: [-24, -32, 52, 36] },
  grenouille: { x: 632, y: 219, draw: grenouille, box: [-12, -13, 24, 21] },
  tortue: { x: 744, y: 222, draw: tortue, box: [-15, -18, 28, 23] },
  libellules: { x: 0, y: 0, draw: libellules, box: [-12, -16, 36, 22] },
  papillons: { x: 0, y: 0, draw: papillons, box: [-11, -10, 34, 20] },
  lucioles: { x: 0, y: 0, draw: lucioles, box: [-22, -20, 44, 26] },
  portelune: { x: 886, y: 190, k: 1.5, draw: portelune, box: [-60, -56, 120, 60] },
  lions: { x: 886, y: 210, k: 1.9, draw: lions, box: [-48, -28, 96, 30] },
  pavillon: { x: 1086, y: 184, k: 1.55, lights: [[-23, -38, 8], [23, -38, 8]], draw: pavillon, box: [-58, -94, 116, 102] },
  lampions: { x: 792, y: 222, k: 1.3, lights: [[-12, -26, 10], [0, -23, 10], [12, -26, 10]], draw: lampions, box: [-27, -44, 54, 46] },
  paon: { x: 990, y: 236, k: 1.12, draw: paon, box: [-31, -41, 61, 43] },
  // Zone 4 et nouveaux éléments
  pecher: { x: 1236, y: 150, draw: pecher, box: [-22, -50, 44, 54] },
  ginkgo: { x: 1298, y: 152, draw: ginkgo, box: [-22, -64, 44, 68] },
  osmanthe: { x: 1350, y: 156, draw: osmanthe, box: [-24, -48, 48, 52] },
  erable: { x: 1578, y: 152, draw: erable, box: [-28, -52, 56, 56] },
  cascade: { x: 0, y: 0, draw: cascade, box: [1452, 38, 28, 94] },
  louchuang: { x: 1252, y: 200, k: 1.3, draw: louchuang, box: [-48, -48, 96, 50] },
  shuixie: { x: 1508, y: 206, k: 1.42, lights: [[0, -20, 8]], draw: shuixie, box: [-38, -46, 76, 56] },
  zigzag: { x: 0, y: 0, draw: zigzag, box: [1380, 184, 64, 60] },
  glycine: { x: 1318, y: 236, k: 1.5, draw: glycine, box: [-30, -50, 60, 52] },
  cage: { x: 1360, y: 236, k: 1.2, draw: cage, box: [-15, -58, 26, 60] },
  bonsai: { x: 1222, y: 236, k: 1.02, draw: bonsai, box: [-15, -40, 30, 42] },
  orchidee: { x: 1272, y: 236, k: 0.88, draw: orchidee, box: [-18, -32, 36, 34] },
  balancoire: { x: 1566, y: 236, k: 1.6, draw: balancoire, box: [-18, -44, 36, 46] },
  encens: { x: 1086, y: 234, k: 1.12, lights: [[0, -12, 6]], draw: encens, box: [-12, -36, 24, 38] },
  // Visiteurs (hors ORDER : un seul à la fois, choisi par le jardin)
  aigrette: { x: 714, y: 214, k: 1.0, draw: aigrette, box: [-23, -40, 48, 43] },
  martin: { x: 752, y: 200, k: 0.98, draw: martin, box: [-16, -34, 26, 38] },
  ecureuil: { x: 380, y: 236, k: 0.92, draw: ecureuil, box: [-11, -23, 25, 25] },
  abeilles: { x: 306, y: 206, k: 1.4, draw: abeilles, box: [-6, -14, 22, 18] },
  herisson: { x: 176, y: 238, k: 0.98, draw: herisson, box: [-14, -16, 30, 18] },
  chaton: { x: 1126, y: 238, k: 0.98, draw: chaton, box: [-12, -24, 26, 26] },
  hibou: { x: 336, y: 150, k: 0.92, draw: hibou, box: [-16, -23, 31, 27] },
  renard: { x: 848, y: 238, k: 1.15, draw: renard, box: [-12, -26, 30, 28] },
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
// L'ombre portée : le soleil (ou la lune) est derrière, elle vient vers nous et s'écarte de lui. X : où se tient l'élément
const OMBRE_VERS = { jour: [770, 0.85, 0.36, 0.46], aube: [120, 1.15, 0.5, 0.36], soir: [1110, 1.3, 0.55, 0.46], nuit: [770, 0.8, 0.34, 0.4] }; // [x de l'astre, écart, longueur, force]
export function ombrePortee(id, X, time, weather) {
  if (!OMBRES[id]) return '';
  const { x = 0, y = 0, k = 1 } = ITEMS[id], py = (anchorOf(id)[1] - y) / k, [sol, e, l, a] = OMBRE_VERS[time], s = Math.max(-0.9, Math.min(0.9, (X - sol) / 1000 * e));
  return at(x, y, `<g transform="matrix(1 0 ${f(-s)} ${-l} ${f(py * s)} ${f(py * (1 + l))})">${image(`ombre/${id}`, ...OMBRES[id], `opacity="${f(weather === 'pluie' ? a * 0.35 : a)}"`)}</g>`, k);
}
export function drawItem(id, ctx) {
  const it = ITEMS[id];
  let body = id === 'arcenciel' ? it.draw(ctx) : hd(it.draw(ctx));
  if (MOUV[id]) {
    const ombre = body.match(/^\s*<ellipse[^>]*gv-ombre[^>]*\/>/)?.[0] || '';
    body = `${ombre}<g class="gd-${MOUV[id]}">${body.slice(ombre.length)}</g>`;
  }
  body += chute(id, ctx);
  if (ctx.thumb) return body;
  return it.x || it.y || it.k ? at(it.x, it.y, body, it.k || 1) : body;
}
