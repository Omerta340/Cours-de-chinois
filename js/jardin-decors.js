// Les décors du jardin : chaque ville finie dans la série offre son paysage au loin.
// Même jardin, mêmes plantes : seuls les montagnes du fond et deux monuments changent
// (l'un derrière l'étang, l'autre derrière le bosquet). Dessinés comme le reste du rouleau, en SVG.
import { at, toit, LOIN } from './jardin-dessins.js';

const f = n => +n.toFixed(1);
function rnd(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
const B = 112; // pied des monuments : caché par les collines
const ETANG = 640, BOSQUET = 250;
const HILL = { printemps: '#7fb48a', ete: '#669f76', automne: '#c39a62', hiver: '#e3eaf2' };
const TREE = { printemps: '#5f9e6e', ete: '#4b8a5e', automne: '#c07a3a', hiver: '#cdd9e4' };
const WARM = '#ffd97a';

// Fenêtres en grille ; le soir, la plupart s'allument
function fen(x, y, cols, rows, dx, dy, w, h, lit, off, seed = 1) {
  const r = rnd(seed);
  let s = '';
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s += `<rect x="${f(x + i * dx)}" y="${f(y + j * dy)}" width="${w}" height="${h}" fill="${lit && r() < 0.72 ? WARM : off}"/>`;
  return s;
}
const bosquets = (pts, season) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${TREE[season]}"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.5)}" fill="#fff" opacity=".18"/>`).join('');
const colline = (d, season) => `<path d="${d}" fill="${HILL[season]}"/>`;
const croix = (x, y) => `<path d="M${x} ${y}v-10M${x - 3} ${y - 7}h6" stroke="#e9b84a" stroke-width="1.4"/>`;

/* ---------- Les montagnes du fond ---------- */

const hump = (x, top, w) => `M${f(x - w)} 118C${f(x - w)} ${f(top + w * 0.9)} ${f(x - w * 0.55)} ${f(top)} ${f(x)} ${f(top)}C${f(x + w * 0.55)} ${f(top)} ${f(x + w)} ${f(top + w * 0.9)} ${f(x + w)} 118Z`;
// Pitons karstiques de Guilin : des pains de sucre serrés
function karst() {
  const r = rnd(7);
  let back = '', front = '';
  for (let x = -10; x < 1630; x += 30 + r() * 24) back += hump(x, 20 + r() * 40, 16 + r() * 14);
  for (let x = 20; x < 1630; x += 46 + r() * 40) front += hump(x, 48 + r() * 26, 18 + r() * 12);
  return `<path d="${back}" fill="url(#gv-mont-loin)"/><path d="${front}" fill="#8ab5c2"/>`;
}
// Himalaya : crêtes en dents de scie, toujours enneigées
function himalaya() {
  const r = rnd(11);
  let d = 'M0 118V72', caps = '', prev = [0, 72];
  for (let x = 30; x < 1660; x += 60 + r() * 60) {
    const top = [x, f(10 + r() * 30)], val = [f(x + 30 + r() * 24), f(58 + r() * 14)];
    d += `L${top}L${val}`;
    const L = [f(top[0] + (prev[0] - top[0]) * 0.34), f(top[1] + (prev[1] - top[1]) * 0.34)], R = [f(top[0] + (val[0] - top[0]) * 0.34), f(top[1] + (val[1] - top[1]) * 0.34)];
    caps += `M${top}L${R}L${f((top[0] + R[0]) / 2 + 2)} ${f(R[1] - 3)}L${f(top[0])} ${f(R[1] + 2)}L${f((top[0] + L[0]) / 2)} ${f(L[1] - 4)}L${L}Z`;
    prev = val;
  }
  return `<path d="${d}L1600 118Z" fill="#8e9ed4"/><path d="${caps}" fill="#fff"/>`;
}
// Collines rondes en deux plans (Hangzhou, Chengdu)
function collines(c1, c2, seed, brume = false) {
  const r = rnd(seed);
  const layer = (y0, amp, step) => {
    let d = `M0 118V${y0}`;
    for (let x = 0; x < 1600;) { const w = step * (0.7 + r() * 0.6), top = f(y0 - amp * (0.5 + r() * 0.5)); d += `C${f(x + w * 0.25)} ${top} ${f(x + w * 0.75)} ${top} ${f(x + w)} ${y0}`; x += w; }
    return `${d}V118Z`;
  };
  return `<path d="${layer(76, 44, 170)}" fill="${c1}"/>${brume ? '<rect y="44" width="1600" height="30" fill="url(#gv-brume)"/>' : ''}<path d="${layer(92, 28, 120)}" fill="${c2}"/>`;
}
// Plaine (Shanghai, Tianjin) : à peine une ligne de collines
const plaine = () => '<path d="M0 118V94C200 89 400 96 600 92S1000 88 1200 93S1500 90 1600 92V118Z" fill="url(#gv-mont-loin)" opacity=".75"/>';
// Le Zijin shan de Nankin : la « montagne pourpre »
const pourpre = () => `<path d="${LOIN}" fill="#b4a2d8"/>`;

/* ---------- Les monuments ---------- */

// Pékin : le Temple du Ciel, et la Grande Muraille sur sa crête
function templeCiel({ snow }) {
  const roof = (y, w, h) => `<path d="M${-w - 3} ${y}Q0 ${y - h} ${w + 3} ${y}Q0 ${y + 3} ${-w - 3} ${y}Z" fill="#2f55a8"/><path d="M${f(-w * 0.7)} ${y - 1}Q0 ${y - h + 2} ${f(w * 0.7)} ${y - 1}" stroke="${snow ? '#fff' : '#5f86d0'}" stroke-width="${snow ? 2 : 1}" fill="none"/>`;
  const hall = (y, w, h) => `<rect x="${-w / 2}" y="${y}" width="${w}" height="${h}" fill="#c83c2c"/>${[-0.3, -0.1, 0.1, 0.3].map(k => `<path d="M${f(k * w)} ${y}v${h}" stroke="#e8a040" stroke-width=".6"/>`).join('')}`;
  return `<rect x="-48" y="-6" width="96" height="6" fill="#efe9dc"/><rect x="-40" y="-12" width="80" height="6" fill="#e4dccb"/><rect x="-32" y="-18" width="64" height="6" fill="#efe9dc"/>
    <path d="M-48 -6h96M-40 -12h80M-32 -18h64" stroke="#fff" stroke-width="1.2"/>
    ${hall(-32, 34, 14)}${roof(-32, 26, 20)}${hall(-45, 24, 8)}${roof(-44, 20, 18)}${hall(-57, 16, 8)}${roof(-56, 14, 20)}
    <path d="M0 -66v-8" stroke="#e9b84a" stroke-width="2"/><circle cx="0" cy="-75" r="2.6" fill="#f2c94c"/>`;
}
function muraille({ season }) {
  const crest = 'M-86 0C-58 -10 -40 -30 -12 -40C8 -46 28 -38 48 -26C66 -15 80 -6 94 0';
  const tour = (x, y, k) => at(x, y, `<rect x="-8" y="-16" width="16" height="16" fill="#d6c191"/><rect x="-3" y="-11" width="6" height="7" rx="3" fill="#6d5a3e"/><path d="M-8 -17h16" stroke="#d6c191" stroke-width="3" stroke-dasharray="2.4 2"/>`, k);
  return `${colline('M-100 6C-60 -10 -40 -34 -12 -44C10 -50 32 -42 52 -28C72 -14 88 -4 104 6Z', season)}
    <path d="${crest}" stroke="#d6c191" stroke-width="4" fill="none"/><path d="${crest}" stroke="#d6c191" stroke-width="2.4" fill="none" stroke-dasharray="2.2 2" transform="translate(0 -3)"/>
    <path d="${crest}" stroke="#f4e8c8" stroke-width="1" fill="none" transform="translate(0 -1.4)"/>${tour(-12, -40, 1)}${tour(56, -22, 0.8)}${tour(-62, -12, 0.7)}`;
}
// Tianjin : la grande roue sur le pont, les maisons européennes des « Cinq avenues »
function tianjinEye({ lit }) {
  const R = 40, cy = -62;
  const pts = n => Array.from({ length: n }, (_, i) => [f(Math.cos((i / n) * Math.PI * 2) * R), f(cy + Math.sin((i / n) * Math.PI * 2) * R)]);
  const colors = ['#ff6a6a', '#ffd84a', '#6ad0ff', '#9aff8a', '#ff9ae0'];
  const svg = `<path d="M-22 -14L0 ${cy}L22 -14M-14 -14L0 ${cy}L14 -14" stroke="#9aa7bd" stroke-width="2.4" fill="none"/>
    ${pts(16).map(([x, y]) => `<path d="M0 ${cy}L${x} ${y}" stroke="#c9d3e2" stroke-width=".6"/>`).join('')}
    <circle cx="0" cy="${cy}" r="${R}" fill="none" stroke="#e4eaf3" stroke-width="2.4"/><circle cx="0" cy="${cy}" r="${R - 4}" fill="none" stroke="#c9d3e2" stroke-width=".8"/>
    <circle cx="0" cy="${cy}" r="4" fill="#b8c2d4"/>
    ${pts(24).map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.3" fill="${lit ? colors[i % 5] : '#f4f6fa'}" stroke="#8a96ae" stroke-width=".5"/>`).join('')}
    <rect x="-74" y="-16" width="148" height="5" fill="#e8e2d6"/><path d="M-74 -16h148" stroke="#fff" stroke-width="1"/>
    <path d="M-66 -11q15 10 30 0M-36 -11q18 12 36 0M0 -11q18 12 36 0M36 -11q15 10 30 0" stroke="#cfc6b4" stroke-width="2" fill="none"/>`;
  return [svg, lit ? pts(8).map(([x, y]) => [x, y, 9]) : []];
}
function cinqAvenues({ lit, snow }) {
  return `<rect x="-58" y="-34" width="36" height="34" fill="#efd9b8"/><path d="M-62 -34L-40 -48L-18 -34Z" fill="${snow ? '#f4f6fa' : '#b8503a'}"/>${fen(-53, -28, 4, 3, 8, 9, 4, 5, lit, '#8a6a50', 3)}
    <rect x="-16" y="-44" width="32" height="44" fill="#f3e7d2"/><rect x="-5" y="-62" width="10" height="18" fill="#f3e7d2"/><path d="M-7 -62Q0 -74 7 -62Z" fill="${snow ? '#f4f6fa' : '#5f8f7a'}"/>
    <circle cx="0" cy="-54" r="3" fill="#fff" stroke="#8a6a50" stroke-width=".6"/>${fen(-12, -38, 4, 4, 7, 9, 3.6, 5, lit, '#8a6a50', 5)}
    <rect x="18" y="-30" width="38" height="30" fill="#e2c5a0"/><path d="M16 -30L22 -40H52L58 -30Z" fill="${snow ? '#f4f6fa' : '#6d7c94'}"/>${fen(22, -25, 4, 3, 9, 8, 4, 5, lit, '#7a5a40', 7)}`;
}
// Nankin : le mausolée de Sun Yat-sen au flanc de la montagne pourpre, la muraille des Ming
function mausolee({ season, snow }) {
  const steps = Array.from({ length: 10 }, (_, i) => { const y = -4 - i * 4, w = 14 - i * 0.9; return `<path d="M${f(-w)} ${y}h${f(w * 2)}" stroke="#d6d0c2" stroke-width=".6"/>`; }).join('');
  return `${colline('M-120 6C-80 -18 -46 -56 -4 -62C40 -58 76 -24 120 6Z', season)}${bosquets([[-60, -18, 9], [-44, -30, 8], [40, -30, 8], [58, -18, 9], [-80, -6, 8], [80, -6, 8]], season)}
    <path d="M-15 2L-5 -44H5L15 2Z" fill="#f0ece2"/>${steps}
    <rect x="-16" y="-56" width="32" height="12" fill="#f4f1ea"/><rect x="-4" y="-52" width="8" height="8" fill="#3c4a5a"/>${at(0, -56, toit(19, 8, '#2f5fa8', '#8fb0e0', snow))}
    <rect x="-10" y="-12" width="20" height="5" fill="#f4f1ea"/>${at(0, -12, toit(12, 5, '#2f5fa8', '#8fb0e0', snow))}`;
}
function porteMing({ snow }) {
  return `<rect x="-100" y="-26" width="200" height="26" fill="#a9a39a"/><path d="M-100 -27h200" stroke="#a9a39a" stroke-width="4" stroke-dasharray="3 2.6"/>
    <path d="M-100 -18h200M-100 -9h200" stroke="#968f86" stroke-width=".6"/>
    <path d="M-9 0V-12a9 9 0 0 1 18 0V0Z" fill="#3d3a38"/><path d="M-40 0V-8a5 5 0 0 1 10 0V0ZM30 0V-8a5 5 0 0 1 10 0V0Z" fill="#3d3a38"/>
    <rect x="-22" y="-40" width="44" height="12" fill="#c8402e"/>${[-16, -8, 0, 8, 16].map(x => `<path d="M${x} -40v12" stroke="#8a2a20" stroke-width="1"/>`).join('')}
    ${at(0, -40, toit(28, 10, '#5c6670', '#9aa6b2', snow))}<rect x="-15" y="-55" width="30" height="7" fill="#c8402e"/>${at(0, -55, toit(20, 8, '#5c6670', '#9aa6b2', snow))}`;
}
// Suzhou : la pagode penchée de la colline du Tigre, les maisons blanches aux pignons en escalier
function huqiu({ season }) {
  let s = '';
  for (let i = 0; i < 7; i++) {
    const w = 22 - i * 2.2, h = 9.4 - i * 0.4, y = -20 - i * 10;
    s += `<rect x="${f(-w / 2)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" fill="#bd8f60"/><rect x="${f(-w / 2 - 2.4)}" y="${f(y - h - 1.6)}" width="${f(w + 4.8)}" height="2" fill="#86613e"/><path d="M-1.6 ${f(y)}v-4a1.6 1.6 0 0 1 3.2 0v4Z" fill="#4a3424"/>`;
  }
  return `${colline('M-80 6C-48 -12 -24 -24 0 -24C26 -24 50 -12 80 6Z', season)}${bosquets([[-44, -8, 9], [-28, -16, 8], [30, -14, 8], [48, -6, 9]], season)}
    <g transform="rotate(3.5 0 -20)">${s}<path d="M-3 -91L0 -100L3 -91Z" fill="#86613e"/></g>`;
}
function maisonsSuzhou({ snow }) {
  const maison = (x, w, h) => {
    const g = (gx, dir) => `<path d="M${gx} ${-h}v-4h${dir * 5}v-4h${dir * 5}v-4h${dir * 5}" stroke="#3a3f46" stroke-width="2.4" fill="none"/>`;
    return `<rect x="${x}" y="${-h}" width="${w}" height="${h}" fill="#f6f4ee"/><path d="M${x + 6} ${-h - 4}h${w - 12}" stroke="${snow ? '#fff' : '#3a3f46'}" stroke-width="3"/>
      ${g(x, 1)}${g(x + w, -1)}<rect x="${x + w / 2 - 3}" y="-12" width="6" height="12" fill="#5a4636"/><rect x="${x + 6}" y="${-h + 8}" width="6" height="5" fill="#5a4636"/><rect x="${x + w - 12}" y="${-h + 8}" width="6" height="5" fill="#5a4636"/>`;
  };
  return `${maison(-70, 48, 30)}${maison(-18, 40, 38)}${maison(26, 50, 26)}`;
}
// Shanghai : la tour de la Perle de l'Orient et les gratte-ciel de Pudong, le Bund
function pudong({ lit }) {
  const r = rnd(3);
  let small = '';
  for (let x = -74; x < 80; x += 10 + r() * 6) { const h = 18 + r() * 26; small += `<rect x="${f(x)}" y="${f(-h)}" width="9" height="${f(h)}" fill="${['#b9c6d6', '#a7b5c8', '#c8d2de'][Math.floor(r() * 3)]}"/>${fen(x + 1.5, -h + 3, 2, Math.floor(h / 6), 3.4, 6, 2, 3, lit, '#8f9db2', Math.floor(x + 99))}`; }
  const svg = `${small}
    <path d="M-36 0L-32 -30M-24 0L-28 -30M-30 0V-30" stroke="#c9cfdb" stroke-width="2"/><rect x="-32" y="-96" width="4" height="66" fill="#c9cfdb"/>
    <circle cx="-30" cy="-34" r="10" fill="#e3679b"/><circle cx="-33" cy="-37" r="3.4" fill="#fff" opacity=".5"/>
    <circle cx="-30" cy="-70" r="7" fill="#e3679b"/><circle cx="-32" cy="-72" r="2.4" fill="#fff" opacity=".5"/><circle cx="-30" cy="-90" r="3" fill="#e3679b"/><path d="M-30 -93v-16" stroke="#c9cfdb" stroke-width="1.4"/>
    <path d="M-2 0V-60L0 -70L2 -78L4 -86L6 -78L8 -70L10 -60V0Z" fill="#8f9bb0"/><path d="M4 -86v-10" stroke="#8f9bb0" stroke-width="1"/>${fen(0, -56, 2, 9, 5, 6, 2, 3, lit, '#6f7b90', 9)}
    <path d="M16 0V-86L24 -94L32 -86V0Z" fill="#a9bfd6"/><path d="M20 -86h8v6h-8z" fill="#e9eff5"/>${fen(19, -76, 2, 12, 6, 6, 2.4, 3, lit, '#8ba3bd', 11)}
    <path d="M38 0C38 -40 40 -80 44 -104C46 -108 50 -108 52 -104C54 -80 56 -40 58 0Z" fill="#9fc3d8"/><path d="M41 -10C46 -40 46 -70 50 -100" stroke="#d8eaf3" stroke-width="1.2" fill="none"/>${fen(42, -90, 2, 14, 6, 6, 2.2, 3, lit, '#7fa3ba', 13)}`;
  return [svg, lit ? [[-30, -34, 12], [-30, -70, 9], [-30, -90, 6], [48, -104, 6]] : []];
}
function bund({ lit, snow }) {
  return `<rect x="-80" y="-26" width="38" height="26" fill="#e3d6be"/>${fen(-76, -22, 5, 3, 7, 7, 3.4, 4, lit, '#8a7a62', 2)}
    <rect x="-40" y="-30" width="34" height="30" fill="#ddcfb4"/><rect x="-30" y="-46" width="14" height="16" fill="#ddcfb4"/><circle cx="-23" cy="-39" r="3.4" fill="#fff" stroke="#8a7a62" stroke-width=".6"/><path d="M-32 -46Q-23 -58 -14 -46Z" fill="${snow ? '#f4f6fa' : '#7fa38f'}"/>${fen(-36, -25, 4, 3, 7.4, 8, 3.4, 4, lit, '#8a7a62', 4)}
    <rect x="-4" y="-28" width="40" height="28" fill="#e8dcc6"/><path d="M4 -28Q16 -46 28 -28Z" fill="${snow ? '#f4f6fa' : '#7fa38f'}"/>${fen(0, -23, 5, 3, 7.4, 8, 3.4, 4, lit, '#8a7a62', 6)}
    <rect x="38" y="-22" width="42" height="22" fill="#d9c8aa"/>${fen(42, -18, 5, 2, 7.6, 8, 3.4, 4, lit, '#8a7a62', 8)}`;
}
// Hangzhou : la pagode Leifeng sur sa colline, la fine pagode Baochu
function leifeng({ season, snow }) {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const w = 18 - i * 2.4, y = -28 - i * 11;
    s += `<rect x="${f(-w / 2)}" y="${y - 9}" width="${f(w)}" height="9" fill="#c9a065"/><rect x="-1.6" y="${y - 7}" width="3.2" height="5" rx="1.6" fill="#7a4a24"/>${at(0, y - 8, toit(f(w / 2 + 6), 5, '#a2442e', '#e8a070', snow))}`;
  }
  return `${colline('M-90 6C-56 -16 -28 -30 0 -30C28 -30 56 -16 90 6Z', season)}${bosquets([[-52, -10, 9], [-34, -20, 8], [36, -18, 8], [54, -8, 9]], season)}${s}<path d="M0 -91v-12" stroke="#e9b84a" stroke-width="2"/><circle cx="0" cy="-103" r="2" fill="#f2c94c"/>`;
}
function baochu({ season }) {
  let tiers = '';
  for (let i = 0; i < 7; i++) { const y = -26 - i * 6, w = 4 - i * 0.35; tiers += `<path d="M${f(-w - 2)} ${y}h${f(w * 2 + 4)}" stroke="#7d7062" stroke-width="1"/>`; }
  return `${colline('M-70 6C-46 -8 -20 -26 4 -28C28 -26 50 -12 70 6Z', season)}${bosquets([[-34, -10, 8], [28, -12, 8]], season)}
    <path d="M-5 -24L-2 -72L0 -78L2 -72L5 -24Z" fill="#a89a86"/>${tiers}`;
}
// Hong Kong : la forêt de tours de Central, le Peak et sa tour en forme de wok
function central({ lit }) {
  const r = rnd(5);
  const cols = ['#9db0c8', '#c3ccd6', '#8fa2b8', '#d6dbe2', '#b4c2d2'];
  let s = '';
  for (let x = -82; x < 84; x += 9 + r() * 5) { const h = 22 + r() * 40; s += `<rect x="${f(x)}" y="${f(-h)}" width="9" height="${f(h)}" fill="${cols[Math.floor(r() * 5)]}"/>${fen(x + 1.6, -h + 3, 2, Math.floor(h / 6), 3.6, 6, 2, 3, lit, '#7f90a6', Math.floor(x + 99))}`; }
  const svg = `${s}
    <path d="M-44 0V-70L-38 -80L-32 -70V0Z" fill="#d6c27a"/><path d="M-38 -80v-10" stroke="#d6c27a" stroke-width="1"/>${fen(-42, -66, 2, 10, 5, 6, 2, 3, lit, '#a8954e', 21)}
    <path d="M-10 0V-60L10 -96V0Z" fill="#8fa6c4"/><path d="M-10 -60L10 0M10 -60L-10 0M-10 -30L10 -96" stroke="#d6e2ee" stroke-width=".9"/><path d="M6 -96v-12M10 -96v-10" stroke="#c9d3de" stroke-width="1"/>
    <rect x="22" y="-104" width="18" height="104" fill="#b9c4cf"/><path d="M22 -104l3 -5h12l3 5" fill="#b9c4cf"/><path d="M27 -104v104M35 -104v104" stroke="#d8e0e8" stroke-width=".8"/>${fen(24, -98, 3, 16, 5, 6, 2.4, 3, lit, '#8f9db0', 23)}`;
  return [svg, lit ? [[-38, -80, 5], [8, -100, 5], [31, -106, 6]] : []];
}
function peak({ season }) {
  return `${colline('M-90 6C-70 -10 -50 -40 -20 -56C-4 -62 12 -58 30 -44C56 -24 74 -8 90 6Z', season)}${bosquets([[-50, -22, 8], [-32, -40, 8], [24, -40, 8], [46, -24, 9], [-70, -6, 8]], season)}
    <rect x="-6" y="-64" width="4" height="6" fill="#c9cfd8"/><path d="M-18 -66C-14 -74 -4 -72 -2 -68C2 -72 12 -74 16 -66C10 -62 -12 -62 -18 -66Z" fill="#c9cfd8"/><path d="M-18 -66h34" stroke="#9aa4b2" stroke-width=".8"/><path d="M34 -44v-14M36 -58l-4 4" stroke="#9aa4b2" stroke-width="1"/>`;
}
// Canton : la tour de Canton, fine et torsadée ; la tour Zhenhai sur la colline Yuexiu
function cantonTower({ lit }) {
  const lines = Array.from({ length: 13 }, (_, i) => `<path d="M${-20 + i * 4} 0L${-4 + i * 4} -98M${-4 + i * 4} 0L${-20 + i * 4} -98" stroke="${lit ? '#ffd2f4' : '#dbe4ee'}" stroke-width=".6"/>`).join('');
  const svg = `<rect x="38" y="-78" width="12" height="78" fill="#a9bdd0"/>${fen(40, -74, 2, 12, 5, 6, 2.4, 3, lit, '#8ba0b6', 31)}<rect x="-62" y="-40" width="12" height="40" fill="#b9c6d4"/><rect x="-46" y="-30" width="10" height="30" fill="#c8d2de"/><rect x="56" y="-34" width="12" height="34" fill="#c3ccd6"/>
    <clipPath id="gv-tour-canton"><path d="M-14 0Q-2 -60 -8 -98H8Q2 -60 14 0Z"/></clipPath>
    <path d="M-14 0Q-2 -60 -8 -98H8Q2 -60 14 0Z" fill="${lit ? '#c060d0' : '#9fb3c9'}"/><g clip-path="url(#gv-tour-canton)">${lines}</g>
    <path d="M-8 -98H8" stroke="#e4eaf2" stroke-width="1.4"/><rect x="-1" y="-124" width="2" height="26" fill="#c9d3de"/>`;
  return [svg, lit ? [[0, -40, 10], [0, -70, 9], [0, -100, 7]] : []];
}
function zhenhai({ season, snow }) {
  let s = '';
  for (let i = 0; i < 5; i++) { const y = -30 - i * 8, w = 34 - i * 2; s += `<rect x="${-w / 2}" y="${y - 7}" width="${w}" height="7" fill="#c23a2c"/>${fen(-w / 2 + 3, y - 5, 4, 1, (w - 8) / 3, 0, 2, 3, false, '#7a1e16', i)}<path d="M${-w / 2 - 3} ${y - 7}h${w + 6}" stroke="${snow ? '#fff' : '#3f8a6a'}" stroke-width="2"/>`; }
  return `${colline('M-80 6C-50 -12 -26 -30 0 -30C26 -30 52 -12 80 6Z', season)}${bosquets([[-50, -8, 9], [-30, -18, 8], [36, -16, 8], [52, -6, 9]], season)}${s}${at(0, -77, toit(20, 9, '#3f8a6a', '#8fd0b0', snow))}`;
}
// Guilin : la colline de la Trompe d'éléphant qui boit dans la rivière, les pitons et leur petite pagode
function elephant() {
  return `<path d="M-120 6C-118 -30 -100 -60 -86 -64C-72 -66 -66 -40 -62 6ZM96 6C96 -40 110 -66 124 -66C138 -64 140 -30 142 6Z" fill="#7aa9b4"/>
    <path d="M-66 0C-64 -36 -42 -56 -8 -58C20 -59 44 -48 52 -28C56 -16 58 -6 60 0ZM16 0C16 -14 22 -26 33 -26C44 -26 48 -14 48 0Z" fill="#5e9a7e" fill-rule="evenodd"/>
    <path d="M-60 -4C-58 -34 -40 -52 -8 -56C-30 -48 -44 -30 -48 -4Z" fill="#7fb899" opacity=".8"/><path d="M-8 -58v-6l3 -4l3 4v6Z" fill="#c9c1ae"/>`;
}
function pitons() {
  return `<path d="${hump(-40, 58, 26)}" fill="#7aa9b4" transform="translate(0 -118)"/><path d="${hump(30, 52, 22)}" fill="#7aa9b4" transform="translate(0 -118)"/>
    <path d="${hump(-6, 40, 24)}" fill="#5e9a7e" transform="translate(0 -118)"/><path d="M-9 -78v-10l3 -5l3 5v10Z" fill="#d8cfb8"/><path d="M-11 -88h10" stroke="#a89a7a" stroke-width="1"/>`;
}
// Kunming : l'arche du Cheval d'or et du Coq de jade, les goélands de la ville du printemps ; les Collines de l'Ouest
function archeKunming({ snow }) {
  const post = x => `<rect x="${x - 2}" y="-34" width="4" height="34" fill="#c23a2c"/>`;
  return `${[-46, -22, 22, 46].map(post).join('')}<rect x="-50" y="-36" width="100" height="5" fill="#e0b040"/><rect x="-14" y="-46" width="28" height="9" fill="#2f7a6a"/><rect x="-10" y="-44" width="20" height="5" fill="#e0b040"/>
    ${at(0, -46, toit(26, 11, '#2c5f8a', '#7fb0d8', snow))}${at(-34, -36, toit(16, 8, '#2c5f8a', '#7fb0d8', snow))}${at(34, -36, toit(16, 8, '#2c5f8a', '#7fb0d8', snow))}<circle cx="0" cy="-58" r="2.4" fill="#f2c94c"/>`;
}
const mouette = (x, y, k) => at(x, y, '<path d="M-6 0q3-4 6 0q3-4 6 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M-6 0l-1 1M6 0l1 1" stroke="#3a3f46" stroke-width="1.2"/><circle cx="0" cy=".6" r="1" fill="#e2462e"/>', k);
function collinesOuest({ season }) {
  return `<path d="M-100 6C-90 -14 -80 -30 -66 -32C-56 -34 -52 -24 -44 -26C-30 -30 -26 -48 -12 -50C4 -52 10 -40 24 -38C40 -36 52 -22 70 -16C84 -12 92 -4 100 6Z" fill="${season === 'hiver' ? '#dfe7ef' : '#6f9aa8'}"/>
    <rect x="-46" y="-34" width="8" height="5" fill="#c23a2c"/>${at(-42, -34, toit(6, 3, '#2c5f8a', '#7fb0d8'))}`;
}
// Lhassa : le palais du Potala, blanc et rouge ; un stupa et ses drapeaux de prière
function potala({ lit }) {
  const blanc = (x, y, w, h) => `<path d="M${x} ${y + h}L${x + 2} ${y}H${x + w - 2}L${x + w} ${y + h}Z" fill="#f4f1ea"/>`;
  const svg = `<path d="M-100 6C-80 -12 -60 -26 -30 -30C6 -34 50 -26 100 6Z" fill="#a7926e"/><path d="M-60 -6l10 -6l-10 -4l12 -6M60 -6l-10 -6l10 -4l-12 -6" stroke="#efe9dc" stroke-width="1.6" fill="none"/>
    ${blanc(-74, -44, 54, 22)}${blanc(20, -44, 54, 22)}${blanc(-52, -58, 30, 14)}${blanc(22, -58, 30, 14)}
    <path d="M-20 -26L-18 -70H18L20 -26Z" fill="#9b2f2a"/><path d="M-18 -70H18" stroke="#5a1a16" stroke-width="2"/>
    ${fen(-70, -40, 9, 3, 5.6, 6, 2.4, 2.6, lit, '#4a3a30', 41)}${fen(24, -40, 9, 3, 5.6, 6, 2.4, 2.6, lit, '#4a3a30', 43)}${fen(-14, -64, 5, 5, 6, 7, 2.4, 3, lit, '#3a1410', 45)}
    ${[-10, 0, 10].map(x => at(x, -70, toit(5, 4, '#e8b43a', '#ffe08a'))).join('')}`;
  return [svg, []];
}
function drapeaux() {
  const C = ['#2f6fd0', '#f4f4f4', '#d83a32', '#3aa85a', '#f2c230'];
  const corde = (x1, y1, x2, y2, sag, n) => {
    let s = `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}" stroke="#8a7a62" stroke-width=".5" fill="none"/>`;
    for (let i = 1; i < n; i++) { const t = i / n, x = f((1 - t) ** 2 * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2), y = f((1 - t) ** 2 * y1 + 2 * (1 - t) * t * ((y1 + y2) / 2 + sag) + t * t * y2); s += `<rect x="${x - 2}" y="${y}" width="4" height="5" fill="${C[i % 5]}"/>`; }
    return s;
  };
  return `<rect x="-14" y="-8" width="28" height="8" fill="#f4f1ea"/><rect x="-10" y="-14" width="20" height="6" fill="#ebe5d8"/><path d="M-9 -14Q-10 -30 0 -31Q10 -30 9 -14Z" fill="#f4f1ea"/>
    <rect x="-2.4" y="-46" width="4.8" height="15" fill="#e8b43a"/><path d="M-2.4 -42h4.8M-2.4 -38h4.8M-2.4 -34h4.8" stroke="#b8862a" stroke-width=".6"/><path d="M-3 -48q3 3 6 0" stroke="#e8b43a" stroke-width="1.4" fill="none"/>
    ${corde(0, -46, -90, -6, 10, 14)}${corde(0, -46, 90, -10, 10, 14)}${corde(0, -46, 60, -40, 8, 9)}`;
}
// Chengdu : le grand Bouddha de Leshan dans sa falaise rouge ; la tour Wangjiang au milieu des bambous
function leshan({ season }) {
  return `<path d="M-64 6V-66C-54 -76 54 -76 64 -66V6Z" fill="#b0765a"/><path d="M-64 -40h20M44 -52h20M-64 -20h14M50 -24h14" stroke="#946048" stroke-width="1"/>
    ${bosquets([[-54, -70, 8], [-38, -74, 8], [-20, -76, 7], [20, -76, 7], [38, -74, 8], [54, -70, 8]], season)}
    <path d="M-36 6V-54Q0 -74 36 -54V6Z" fill="#8d5a42"/>
    <path d="M-28 6V-24Q-26 -34 -12 -36H12Q26 -34 28 -24V6Z" fill="#b98462"/><path d="M-20 -14q8 4 16 0M4 -14q8 4 16 0M-6 -34v34M6 -34v34" stroke="#94603f" stroke-width=".8" fill="none"/>
    <ellipse cx="0" cy="-48" rx="11" ry="13" fill="#c08a68"/><path d="M-11 -50C-12 -62 -6 -64 0 -64C6 -64 12 -62 11 -50C8 -56 -8 -56 -11 -50Z" fill="#3f4a5a"/>
    <path d="M-12 -46v8M12 -46v8" stroke="#a87452" stroke-width="2"/><path d="M-5 -48h3M2 -48h3M-2 -40h4" stroke="#6a3f2a" stroke-width=".8"/>`;
}
function wangjiang({ season, snow }) {
  const bambou = x => `<path d="M${x} 0V-46" stroke="#5fae5a" stroke-width="1.6"/><path d="M${x} -40l6 -4M${x} -30l-6 -3M${x} -20l6 -3M${x} -44l-5 -4" stroke="#3f9a45" stroke-width="2" stroke-linecap="round"/>`;
  return `${[-60, -50, -42, 40, 48, 58].map(bambou).join('')}
    <rect x="-12" y="-16" width="24" height="16" fill="#b8473a"/>${at(0, -16, toit(17, 6, '#4f5a5a', '#9aa6a6', snow))}
    <rect x="-10" y="-30" width="20" height="10" fill="#b8473a"/>${at(0, -30, toit(14, 6, '#4f5a5a', '#9aa6a6', snow))}
    <rect x="-8" y="-43" width="16" height="9" fill="#b8473a"/>${at(0, -43, toit(11, 6, '#4f5a5a', '#9aa6a6', snow))}
    <rect x="-6" y="-55" width="12" height="8" fill="#b8473a"/>${at(0, -55, toit(9, 7, '#4f5a5a', '#9aa6a6', snow))}<circle cx="0" cy="-63" r="1.8" fill="#f2c94c"/>`;
}
// Chongqing : Hongyadong, maisons sur pilotis accrochées à la falaise ; le téléphérique au-dessus du Yangzi
function hongyadong({ lit }) {
  const r = rnd(4);
  let tours = '', etages = '';
  for (let x = -60; x < 64; x += 14 + r() * 6) { const h = 22 + r() * 26; tours += `<rect x="${f(x)}" y="${f(-50 - h)}" width="11" height="${f(h + 4)}" fill="#a9b4c4"/>${fen(x + 2, -50 - h + 3, 2, Math.floor(h / 6), 4.4, 6, 2, 3, lit, '#8693a6', Math.floor(x + 99))}`; }
  const glows = [];
  for (let i = 0; i < 6; i++) {
    const y = -8 - i * 8, w = 120 - i * 14;
    etages += `<rect x="${-w / 2}" y="${y}" width="${w}" height="7" fill="#7a4a30"/>${fen(-w / 2 + 3, y + 2, Math.floor(w / 6), 1, 6, 0, 3, 3, lit, '#4a2a1a', i + 50)}
      <path d="M${-w / 2 - 3} ${y}q${w / 2 + 3} -3 ${w + 6} 0" stroke="#3b3d44" stroke-width="2" fill="none"/>`;
    for (let x = -w / 2 + 10; x < w / 2; x += 22) { etages += `<circle cx="${f(x)}" cy="${y + 3}" r="1.4" fill="#e2462e"/>`; if (lit && i % 2 === 0) glows.push([f(x), y + 3, 7]); }
  }
  return [`<path d="M-74 6V-44Q-64 -52 -44 -54H50Q66 -52 74 -44V6Z" fill="#8f8a7e"/>${tours}${etages}`, glows];
}
function telepherique({ season }) {
  return `${colline('M-110 6C-96 -14 -80 -34 -60 -40C-50 -42 -40 -36 -34 -30C-20 -16 -10 -4 0 6Z', season)}${colline('M20 6C40 -6 60 -14 80 -16C92 -16 102 -10 110 6Z', season)}
    ${fen(-84, -30, 4, 3, 8, 8, 6, 6, false, '#d6cfc4', 1)}<rect x="-66" y="-46" width="10" height="8" fill="#c9c3b8"/><rect x="68" y="-24" width="10" height="8" fill="#c9c3b8"/>
    <path d="M-60 -44Q10 -26 72 -22M-60 -42Q10 -24 72 -20" stroke="#5a5f68" stroke-width=".6" fill="none"/>
    <path d="M6 -32v6" stroke="#5a5f68" stroke-width=".8"/><rect x="-2" y="-26" width="16" height="10" rx="2" fill="#d83a32"/><rect x="1" y="-24" width="10" height="4" fill="#cfe6f2"/>`;
}
// Xi'an : la grande pagode de l'Oie sauvage ; la muraille et sa porte
function oieSauvage({ snow }) {
  let s = '<rect x="-32" y="-8" width="64" height="8" fill="#c9b08a"/>';
  let y = -8;
  for (let i = 0; i < 7; i++) {
    const w = 40 - i * 3.4, h = 11 - i * 0.5;
    s += `<rect x="${f(-w / 2)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" fill="#c8a47a"/><path d="M-2 ${f(y - 2)}v-4a2 2 0 0 1 4 0v4Z" fill="#5a3e26"/><rect x="${f(-w / 2 - 2)}" y="${f(y - h - 2)}" width="${f(w + 4)}" height="2" fill="${snow ? '#f4f6fa' : '#a88458'}"/>`;
    y -= h + 2;
  }
  return `${at(-46, -2, toit(14, 6, '#5d5a58', '#9a958e', snow))}${at(46, -2, toit(14, 6, '#5d5a58', '#9a958e', snow))}${s}<path d="M-3 ${f(y)}L0 ${f(y - 12)}L3 ${f(y)}Z" fill="#a88458"/>`;
}
function porteXian({ snow }) {
  return `<rect x="-100" y="-24" width="200" height="24" fill="#8f8578"/><path d="M-100 -25h200" stroke="#8f8578" stroke-width="4" stroke-dasharray="3 2.6"/><path d="M-100 -12h200" stroke="#7d7468" stroke-width=".6"/>
    <path d="M-8 0V-10a8 8 0 0 1 16 0V0Z" fill="#3d3a38"/>
    <rect x="-28" y="-40" width="56" height="14" fill="#b5412f"/>${[-22, -12, -2, 8, 18].map(x => `<rect x="${x}" y="-37" width="4" height="8" fill="#5a1e16"/>`).join('')}
    ${at(0, -40, toit(36, 12, '#5d5a58', '#9a958e', snow))}<rect x="-20" y="-56" width="40" height="9" fill="#b5412f"/>${at(0, -56, toit(26, 10, '#5d5a58', '#9a958e', snow))}`;
}
// Luoyang : les grottes de Longmen et leur grand Bouddha ; la pagode Qiyun du temple du Cheval blanc
function longmen({ season }) {
  const r = rnd(8);
  let niches = '';
  for (let i = 0; i < 26; i++) { const x = -92 + r() * 184, y = -56 + r() * 50, w = 2 + r() * 4; if (Math.abs(x) < 34) continue; niches += `<path d="M${f(x - w)} ${f(y)}v${f(-w)}a${f(w)} ${f(w)} 0 0 1 ${f(w * 2)} 0v${f(w)}Z" fill="#7d6a52"/>`; }
  return `<path d="M-100 6V-58C-80 -66 -40 -70 0 -70C40 -70 80 -66 100 -58V6Z" fill="#c9b18c"/><path d="M-100 -36h40M60 -44h40M-90 -16h30M70 -20h30" stroke="#b39a74" stroke-width="1"/>
    ${bosquets([[-86, -62, 8], [-64, -66, 8], [-40, -70, 7], [40, -70, 7], [64, -66, 8], [86, -62, 8]], season)}${niches}
    <path d="M-30 6V-44Q0 -70 30 -44V6Z" fill="#9b8668"/><circle cx="0" cy="-42" r="14" fill="none" stroke="#b8a07c" stroke-width="2"/>
    <path d="M-16 6V-20Q-14 -30 -6 -31H6Q14 -30 16 -20V6Z" fill="#d8c3a0"/><ellipse cx="0" cy="-40" rx="7" ry="9" fill="#e0cdaa"/><path d="M-7 -42C-7 -50 -3 -51 0 -51C3 -51 7 -50 7 -42C4 -46 -4 -46 -7 -42Z" fill="#7d6a52"/>
    <path d="M-24 6V-26a3 3 0 0 1 6 0V6ZM18 6V-26a3 3 0 0 1 6 0V6Z" fill="#cdb894"/>`;
}
function qiyun({ snow }) {
  let eaves = '';
  for (let i = 0; i < 12; i++) { const y = -22 - i * 4, w = 10 - Math.max(0, i - 5) * 0.9; eaves += `<path d="M${f(-w - 1)} ${y}h${f(w * 2 + 2)}" stroke="#9a7a54" stroke-width="1"/>`; }
  return `<rect x="-34" y="-10" width="30" height="10" fill="#c23a2c"/>${at(-19, -10, toit(19, 7, '#5d5a58', '#9a958e', snow))}
    <path d="M-10 0V-30Q-10 -62 0 -70Q10 -62 10 -30V0Z" fill="#c9a77e"/>${eaves}<path d="M0 -70v-8" stroke="#9a7a54" stroke-width="1.6"/><circle cx="0" cy="-79" r="1.6" fill="#9a7a54"/>`;
}
// Harbin : la cathédrale Sainte-Sophie et son bulbe vert ; l'hiver, les palais de glace (sinon le monument des crues)
function sophia({ snow, lit }) {
  const bulbe = (x, y, w, h) => `<path d="M${x - w} ${y}C${x - w - 2} ${y - h * 0.5} ${x - 2} ${y - h * 0.8} ${x} ${y - h}C${x + 2} ${y - h * 0.8} ${x + w + 2} ${y - h * 0.5} ${x + w} ${y}Z" fill="#3f8a62"/>${snow ? `<path d="M${f(x - w * 0.7)} ${f(y - h * 0.45)}Q${x} ${f(y - h * 0.9)} ${f(x + w * 0.7)} ${f(y - h * 0.45)}" stroke="#fff" stroke-width="2" fill="none"/>` : ''}${croix(x, y - h)}`;
  const arc = (x, y) => `<path d="M${x - 2} ${y}v-6a2 2 0 0 1 4 0v6Z" fill="${lit ? WARM : '#4a2a20'}"/>`;
  return `<rect x="-36" y="-30" width="72" height="30" fill="#a8553e"/><rect x="-12" y="-52" width="24" height="22" fill="#a8553e"/><rect x="-44" y="-58" width="16" height="58" fill="#a8553e"/>
    <path d="M-36 -30h72M-12 -52h24" stroke="#c9775c" stroke-width="1.4"/>
    ${[-22, -14, 14, 22, 30].map(x => arc(x, -12)).join('')}${[-6, 0, 6].map(x => arc(x, -38)).join('')}${arc(-36, -40)}${arc(-36, -20)}
    ${bulbe(0, -52, 14, 28)}${bulbe(-36, -58, 7, 14)}${bulbe(26, -30, 6, 12)}`;
}
function glace({ lit, season }) {
  if (season !== 'hiver') {
    const cols = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (i / 10); return `<rect x="${f(-Math.cos(a) * 40 - 1.6)}" y="${f(-20 - Math.sin(a) * 4)}" width="3.2" height="${f(18)}" fill="#e4ddd0"/>`; }).join('');
    return [`<path d="M-44 0V-4Q0 -10 44 -4V0Z" fill="#d8d0c0"/>${cols}<path d="M-44 -22Q0 -30 44 -22" stroke="#d8d0c0" stroke-width="3" fill="none"/><rect x="-4" y="-64" width="8" height="58" fill="#e8e2d6"/><rect x="-6" y="-8" width="12" height="8" fill="#d8d0c0"/><path d="M-3 -64v-6h6v6M0 -76v6" stroke="#9aa0a8" stroke-width="2"/>`, []];
  }
  const tour = (x, w, h, roof) => `<rect x="${x - w / 2}" y="${-h}" width="${w}" height="${h}" fill="#bfe6f7" stroke="#8ccbe8" stroke-width=".8"/><path d="M${x - w / 2 - 1} ${-h - roof}L${x} ${-h - roof * 2.2}L${x + w / 2 + 1} ${-h - roof}Z" fill="#d8f2fb" stroke="#8ccbe8" stroke-width=".8"/><rect x="${x - w / 2 - 1}" y="${-h - roof}" width="${w + 2}" height="${roof}" fill="#d8f2fb"/>`;
  const svg = `<rect x="-60" y="-24" width="120" height="24" fill="#cdeef9" stroke="#8ccbe8" stroke-width=".8"/><path d="M-60 -25h120" stroke="#cdeef9" stroke-width="4" stroke-dasharray="3 2.6"/>
    ${tour(-44, 14, 40, 5)}${tour(44, 14, 40, 5)}${tour(-18, 12, 48, 5)}${tour(18, 12, 48, 5)}${tour(0, 18, 62, 7)}<path d="M-6 0V-12a6 6 0 0 1 12 0V0Z" fill="#8ccbe8"/>`;
  return [svg, lit ? [[-44, -30, 12], [0, -50, 16], [44, -30, 12], [-18, -36, 10], [18, -36, 10]] : []];
}

/* ---------- Les 16 décors, un par ville (même identifiant que l'unité de la série) ---------- */

export const DECORS = {
  tons: { range: null, etang: templeCiel, bosquet: muraille },
  saluer: { range: plaine, etang: tianjinEye, bosquet: cinqAvenues },
  presenter: { range: pourpre, etang: mausolee, bosquet: porteMing },
  compter: { range: null, etang: huqiu, bosquet: maisonsSuzhou },
  famille: { range: plaine, etang: pudong, bosquet: bund },
  temps: { range: () => collines('#a7c4c6', '#8db6a8', 21), etang: leifeng, bosquet: baochu },
  manger: { range: null, etang: central, bosquet: peak },
  lieux: { range: null, etang: cantonTower, bosquet: zhenhai },
  verbes: { range: karst, etang: elephant, bosquet: pitons },
  questions: { range: null, etang: archeKunming, bosquet: collinesOuest, ciel: [[580, 46, 1], [602, 36, 0.8], [626, 52, 0.9], [700, 40, 1], [722, 30, 0.7], [742, 48, 0.8], [300, 34, 0.8], [330, 46, 0.9]] },
  decrire: { range: himalaya, etang: potala, bosquet: drapeaux },
  corps: { range: () => collines('#9cc3a8', '#7fb08f', 33, true), etang: leshan, bosquet: wangjiang },
  couleurs: { range: null, etang: hongyadong, bosquet: telepherique },
  transports: { range: null, etang: oieSauvage, bosquet: porteXian },
  loisirs: { range: null, etang: longmen, bosquet: qiyun },
  travail: { range: null, etang: sophia, bosquet: glace },
};

// Le décor prêt à poser dans le rouleau : { range (remplace les montagnes du fond), marks (monuments), glows (lueurs du soir) }
export function decorLayer(id, season, time) {
  const d = DECORS[id];
  if (!d) return null;
  const ctx = { season, time, snow: season === 'hiver', lit: time === 'nuit' || time === 'soir' };
  const place = (fn, x) => { const r = fn(ctx); const [svg, gl] = Array.isArray(r) ? r : [r, []]; return { svg: at(x, B, svg), glows: gl.map(([gx, gy, gr]) => [f(x + gx), f(B + gy), gr]) }; };
  const a = place(d.bosquet, BOSQUET), b = place(d.etang, ETANG);
  return {
    range: d.range ? d.range(season) : null,
    marks: `${(d.ciel || []).map(([x, y, k]) => mouette(x, y, k)).join('')}${a.svg}${b.svg}`,
    glows: [...a.glows, ...b.glows],
  };
}
