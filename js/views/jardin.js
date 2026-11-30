// Le jardin du lettré (文人园林) : un jardin chinois qui grandit avec les progrès,
// change avec l'heure (aube, jour, soir, nuit) et les saisons. Chaque élément se touche pour entendre son nom.
import { esc, hz, sayBtn, pinyinHTML, speak, openSheet, load, save, toast } from '../core.js';
import { today } from '../store.js';
import { unlockFacts } from '../game.js';
import { scenesDone } from './role.js';
import { scrollCount } from './pinceau.js';
import { sfx } from '../fx.js';

// Éléments à faire pousser, dans l'ordre où on les obtient en général
export const GARDEN = [
  { id: 'bambou', hz: '竹子', py: 'zhu2 zi5', fr: 'Bambou', need: ['lessons', 1] },
  { id: 'carpes', hz: '锦鲤', py: 'jin3 li3', fr: 'Carpes koï', need: ['words', 5] },
  { id: 'pont', hz: '小桥', py: 'xiao3 qiao2', fr: 'Petit pont', need: ['lessons', 3] },
  { id: 'lotus', hz: '莲花', py: 'lian2 hua1', fr: 'Lotus', need: ['tones', 20] },
  { id: 'prunier', hz: '梅花', py: 'mei2 hua1', fr: 'Prunier en fleurs', need: ['streak', 3] },
  { id: 'lanterne', hz: '石灯', py: 'shi2 deng1', fr: 'Lanterne de pierre', need: ['traced', 3] },
  { id: 'pavillon', hz: '亭子', py: 'ting2 zi5', fr: 'Pavillon', need: ['level', 5] },
  { id: 'lampions', hz: '灯笼', py: 'deng1 long5', fr: 'Lanternes rouges', need: ['streak', 7] },
  { id: 'pin', hz: '松树', py: 'song1 shu4', fr: 'Pin', need: ['words', 30] },
  { id: 'cerfvolant', hz: '风筝', py: 'feng1 zheng1', fr: 'Cerf-volant', need: ['scenes', 3] },
  { id: 'table', hz: '石桌', py: 'shi2 zhuo1', fr: 'Table du lettré', need: ['scrolls', 1] },
  { id: 'pagode', hz: '宝塔', py: 'bao3 ta3', fr: 'Pagode', need: ['lessons', 8] },
  { id: 'grue', hz: '仙鹤', py: 'xian1 he4', fr: 'Grue', need: ['brevets', 1] },
  { id: 'panda', hz: '熊猫', py: 'xiong2 mao1', fr: 'Panda', need: ['games', 4] },
  { id: 'dragon', hz: '龙', py: 'long2', fr: 'Dragon', need: ['lessons', 16] },
];

const HINTS = {
  lessons: n => `terminez ${n} leçon${n > 1 ? 's' : ''}`,
  words: n => `maîtrisez ${n} mots`,
  tones: n => `reconnaissez ${n} tons à l’oreille`,
  streak: n => `faites une série de ${n} jours`,
  traced: n => `tracez ${n} caractères`,
  level: n => `atteignez le niveau ${n}`,
  scenes: n => `réussissez ${n} scènes du jeu de rôle`,
  scrolls: () => 'encadrez une calligraphie en rouleau',
  brevets: n => `obtenez ${n} brevet${n > 1 ? 's' : ''}`,
  games: n => `essayez les ${n} mini-jeux`,
};

const planted = load('garden', {}); // { élément: jour où il est apparu }
let fresh = new Set();

function facts() {
  return { ...unlockFacts(), scenes: scenesDone(), scrolls: scrollCount() };
}

// Met à jour le jardin : ce qui est obtenu le reste pour toujours
function refresh() {
  const f = facts();
  const added = [];
  for (const el of GARDEN) {
    if (!planted[el.id] && (f[el.need[0]] || 0) >= el.need[1]) { planted[el.id] = today(); added.push(el); }
  }
  if (added.length) {
    save('garden', planted);
    added.forEach(el => fresh.add(el.id));
    setTimeout(() => { toast(`Nouveau dans votre jardin : ${added.map(e => `${e.hz} ${e.fr}`).join(', ')} !`); sfx('chime'); }, 900);
  }
  return f;
}
const has = id => !!planted[id];

/* ---------- Heure et saison ---------- */

function moment() {
  const q = new URLSearchParams(location.search);
  const h = new Date().getHours();
  const m = new Date().getMonth();
  const time = q.get('jardin') || (h >= 6 && h < 8 ? 'aube' : h >= 8 && h < 17 ? 'jour' : h >= 17 && h < 20 ? 'soir' : 'nuit');
  const season = q.get('saison') || (m >= 2 && m <= 4 ? 'printemps' : m >= 5 && m <= 7 ? 'ete' : m >= 8 && m <= 10 ? 'automne' : 'hiver');
  return { time, season };
}
const TIME_FR = { aube: 'l’aube', jour: 'le jour', soir: 'le soir', nuit: 'la nuit' };
const SEASON_FR = { printemps: 'printemps', ete: 'été', automne: 'automne', hiver: 'hiver' };

const SKY = { aube: ['#f2c3a4', '#fbe8cf'], jour: ['#a6d2ea', '#e8f3ee'], soir: ['#e8895b', '#f8d39b'], nuit: ['#10182f', '#323e68'] };
const HILLS = { aube: ['#c7a7a3', '#a88e8c'], jour: ['#a9c2ba', '#84a59a'], soir: ['#b4727b', '#8a5967'], nuit: ['#26304f', '#1b2442'] };
const GROUND = { printemps: '#a7cd8b', ete: '#8dbd71', automne: '#c9b46d', hiver: '#e8eef2' };

/* ---------- Dessin ---------- */

const el = (id, body, label) => has(id)
  ? `<g class="gd-el ${fresh.has(id) ? 'gd-new' : ''}" data-act="garden-tap" data-id="${id}" role="button" aria-label="${esc(label)}">${body}</g>` : '';

function rnd(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

function bamboo() {
  let s = '';
  for (const [x, top] of [[6, 96], [18, 118], [30, 84], [42, 130]]) {
    s += `<rect x="${x}" y="${top}" width="5" height="${246 - top}" rx="2" fill="#6ea64a"/>`;
    for (let y = top + 16; y < 240; y += 18) s += `<rect x="${x - 0.5}" y="${y}" width="6" height="1.6" rx="0.8" fill="#4b7d31"/>`;
  }
  for (const [x, y, a] of [[11, 100, -20], [11, 120, 12], [23, 124, -30], [35, 88, 15], [35, 106, -12], [47, 136, -25], [47, 152, 8], [6, 112, 200], [30, 98, 192], [42, 142, 196], [18, 130, 186]]) {
    s += `<path d="M0 0q10-5 22-1q-11 4-22 1z" fill="#4f8f3a" transform="translate(${x} ${y}) rotate(${a})"/>`;
  }
  return s;
}

function koi() {
  const fish = (color, spot) => `<path d="M-7 0q6-5 13 0q-7 5-13 0z" fill="${color}"/><path d="M-7 0l-5-3.5v7z" fill="${color}"/><circle cx="1" cy="-0.6" r="1.6" fill="${spot}"/>`;
  return `
    <g>${fish('#ee7a2c', '#fff')}<animateMotion dur="16s" repeatCount="indefinite" rotate="auto" path="M200 197a42 11 0 1 0 84 0a42 11 0 1 0 -84 0"/></g>
    <g>${fish('#f4f1ea', '#e0412b')}<animateMotion dur="21s" repeatCount="indefinite" rotate="auto" path="M286 199a38 9 0 1 1 -76 0a38 9 0 1 1 76 0"/></g>`;
}

function lotus(season) {
  const pads = [[268, 207, 9], [283, 200, 7], [255, 212, 7]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.38}" fill="#4f9a52"/><path d="M${x} ${y}l${r * 0.7} -${r * 0.2}" stroke="#3b7a3f" stroke-width="0.8"/>`).join('');
  const flower = season === 'printemps' || season === 'ete'
    ? `<g transform="translate(282 196)"><path d="M0 0q-6-3-5-9q4 2 5 9zM0 0q6-3 5-9q-4 2-5 9zM0 0q-2-7 0-11q2 4 0 11z" fill="#f29ab4"/><circle cx="0" cy="-3" r="1.4" fill="#f6d55c"/></g>` : '';
  return pads + flower;
}

function bridge() {
  const posts = [];
  for (let t = 0.12; t < 0.95; t += 0.16) {
    const x = (1 - t) ** 2 * 118 + 2 * (1 - t) * t * 162 + t * t * 207;
    const yd = (1 - t) ** 2 * 200 + 2 * (1 - t) * t * 166 + t * t * 200;
    posts.push(`<line x1="${x.toFixed(1)}" y1="${yd.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(yd - 9).toFixed(1)}" stroke="#a52a18" stroke-width="1.4"/>`);
  }
  return `
    <path d="M118 200Q162 232 207 200" fill="none" stroke="#b8301c" stroke-width="3" opacity=".18"/>
    <path d="M118 200Q162 166 207 200" fill="none" stroke="#b8301c" stroke-width="5" stroke-linecap="round"/>
    ${posts.join('')}
    <path d="M118 191Q162 157 207 191" fill="none" stroke="#c9472d" stroke-width="2" stroke-linecap="round"/>`;
}

function plum(season) {
  const branches = `<g fill="none" stroke="#5a3d2b" stroke-linecap="round">
    <path d="M205 146C203 132 210 124 204 112C200 104 206 98 202 90" stroke-width="4"/>
    <path d="M204 116C214 110 222 108 230 100" stroke-width="2.4"/>
    <path d="M203 105C194 100 186 100 178 94" stroke-width="2.2"/>
    <path d="M202 96C208 90 214 88 218 82" stroke-width="1.6"/>
    <path d="M180 95c-4-4-6-8-6-12M229 101c4-3 6-7 6-11M216 84c-3-4-3-8-1-12" stroke-width="1.2"/></g>`;
  const pts = [[178, 92], [174, 84], [186, 98], [192, 101], [230, 99], [235, 90], [224, 104], [218, 82], [215, 73], [210, 88], [202, 89], [196, 98], [212, 111], [221, 108], [174, 90], [233, 95], [207, 99], [190, 97]];
  const r = rnd(7);
  let dots = '';
  if (season === 'printemps' || season === 'hiver') {
    const c = season === 'hiver' ? '#d94a5c' : '#f4a7b9';
    dots = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${2.2 + r() * 1.2}" fill="${c}"/><circle cx="${x}" cy="${y}" r=".7" fill="#fff1a8"/>`).join('');
  } else {
    const cols = season === 'ete' ? ['#6aa84f', '#5a9a43', '#7bb85e'] : ['#d9772b', '#c4462a', '#e2a23a'];
    dots = pts.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${2.6 + r()}" ry="1.8" fill="${cols[i % 3]}" transform="rotate(${Math.round(r() * 80 - 40)} ${x} ${y})"/>`).join('');
  }
  const snow = season === 'hiver' ? '<path d="M200 110q4-2 8 0M181 95q4-2 7 0M222 105q4-2 8-1" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/>' : '';
  return branches + dots + snow;
}

function stoneLantern(lit) {
  return `<g transform="translate(96 228)">
    <rect x="-8" y="-4" width="16" height="4" rx="1" fill="#8f8a80"/>
    <rect x="-3" y="-20" width="6" height="16" fill="#a29d92"/>
    <rect x="-7" y="-23" width="14" height="3" fill="#8f8a80"/>
    <rect x="-5.5" y="-33" width="11" height="10" fill="#a29d92"/>
    <rect x="-3" y="-31" width="6" height="6" fill="${lit ? '#ffd27a' : '#4a443b'}"/>
    <path d="M-11-33Q0-43 11-33Z" fill="#8f8a80"/><circle cx="0" cy="-41" r="2" fill="#8f8a80"/></g>`;
}

function pavilion() {
  return `
    <rect x="304" y="140" width="52" height="7" rx="1" fill="#a39581"/>
    ${[310, 322, 338, 350].map(x => `<rect x="${x - 1.5}" y="116" width="3" height="24" fill="#b8301c"/>`).join('')}
    <rect x="308" y="131" width="44" height="2" fill="#7a2a1c"/>
    <rect x="308" y="113" width="44" height="4" fill="#9c2a17"/>
    <path d="M296 119Q305 117 312 110L330 96L348 110Q355 117 364 119Q347 114 330 114Q313 114 296 119Z" fill="#3f5a4c"/>
    <path d="M312 110L330 96L348 110" fill="none" stroke="#2f463a" stroke-width="1"/>
    <circle cx="330" cy="94" r="2" fill="#d9a520"/>`;
}

function lampions(lit) {
  const lantern = x => `
    <line x1="${x}" y1="120" x2="${x}" y2="124" stroke="#5a3d2b" stroke-width=".8"/>
    ${lit ? `<circle cx="${x}" cy="132" r="15" fill="url(#gd-glow)"/>` : ''}
    <rect x="${x - 3}" y="123.5" width="6" height="2" rx=".6" fill="#d9a520"/>
    <ellipse cx="${x}" cy="132" rx="6" ry="7.5" fill="${lit ? '#f0512f' : '#d23a22'}"/>
    <path d="M${x - 3} 126v12M${x + 3} 126v12M${x} 124.6v15" stroke="#a82a17" stroke-width=".5"/>
    <rect x="${x - 3}" y="138.5" width="6" height="2" rx=".6" fill="#d9a520"/>
    <path d="M${x} 140.5v6" stroke="#d9a520" stroke-width="1"/>`;
  return `<path d="M262 174V118M247 120H277" stroke="#5a3d2b" stroke-width="2.4" stroke-linecap="round"/>${lantern(251)}${lantern(273)}`;
}

function pine(season) {
  const pads = [[364, 120, 20, 6], [350, 146, 22, 6.5], [384, 140, 16, 6], [360, 170, 18, 5.5], [392, 104, 14, 5]];
  return `
    <path d="M392 248C386 212 394 190 380 160C372 140 378 128 372 118" fill="none" stroke="#6b4a32" stroke-width="7" stroke-linecap="round"/>
    <path d="M381 150L356 146M378 166L362 170M384 138L384 140M380 124L366 121M375 118L392 106" stroke="#6b4a32" stroke-width="2.4" stroke-linecap="round"/>
    ${pads.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2f5e3c"/><ellipse cx="${x - 2}" cy="${y - 2}" rx="${rx * 0.8}" ry="${ry * 0.5}" fill="#3f7a4d"/>${season === 'hiver' ? `<ellipse cx="${x - 1}" cy="${y - ry + 1}" rx="${rx * 0.75}" ry="${ry * 0.4}" fill="#fff"/>` : ''}`).join('')}`;
}

function kite() {
  return `<line x1="88" y1="44" x2="44" y2="200" stroke="#6b5b4b" stroke-width=".5" opacity=".7"/>
    <g transform="translate(88 40)"><g class="gd-sway">
      <path d="M0-12L9 0L0 14L-9 0Z" fill="#d23a22"/><path d="M0-12V14M-9 0H9" stroke="#f0b429" stroke-width="1"/>
      <circle cx="-3" cy="-3" r="1.3" fill="#f0b429"/><circle cx="3" cy="-3" r="1.3" fill="#f0b429"/>
      <path d="M0 14q-4 7 2 13q6 6 0 13" fill="none" stroke="#f0b429" stroke-width="1.6"/></g></g>`;
}

function table() {
  return `<g transform="translate(345 232)">
    <ellipse cx="-22" cy="-7" rx="5.5" ry="2" fill="#b3ada2"/><rect x="-26" y="-7" width="8" height="6" fill="#9c968b"/>
    <ellipse cx="22" cy="-7" rx="5.5" ry="2" fill="#b3ada2"/><rect x="18" y="-7" width="8" height="6" fill="#9c968b"/>
    <rect x="-4" y="-17" width="8" height="15" fill="#9c968b"/><ellipse cx="0" cy="-2" rx="7" ry="2" fill="#8f8a80"/>
    <ellipse cx="0" cy="-17" rx="17" ry="4.6" fill="#b9b3a8"/>
    <path d="M-10-18l9-2l3 3l-9 2z" fill="#fbf6ea"/><path d="M-6-18.4q2-1 4 0" stroke="#1b1612" stroke-width="1.1" fill="none"/>
    <path d="M5-17l9-5" stroke="#7a5232" stroke-width="1.4" stroke-linecap="round"/><path d="M5-17l-2 1.2" stroke="#1b1612" stroke-width="1.8" stroke-linecap="round"/></g>`;
}

function pagoda() {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const w = 26 - i * 4, yb = 136 - i * 15, l = 70 - w / 2, r = 70 + w / 2, y = yb - 10;
    s += `<rect x="${l}" y="${y}" width="${w}" height="10" fill="#efe2c6"/><rect x="68" y="${y + 3}" width="4" height="6" rx="2" fill="#5b3b30"/>`;
    const L = l - 6, R = r + 6;
    s += `<path d="M${L} ${y + 1}Q${L + 3} ${y - 1} ${L + 7} ${y - 5}L${R - 7} ${y - 5}Q${R - 3} ${y - 1} ${R} ${y + 1}Z" fill="#5b3b30"/>`;
  }
  return s + '<path d="M70 61V48" stroke="#5b3b30" stroke-width="1.6"/><circle cx="70" cy="56" r="1.6" fill="#d9a520"/><circle cx="70" cy="51" r="1.2" fill="#d9a520"/>';
}

function crane() {
  return `<g transform="translate(150 72)"><g class="gd-bob">
    <ellipse cx="0" cy="0" rx="9" ry="3" fill="#fbfbf7"/>
    <path d="M-8-1q-6-2-12 0" stroke="#fbfbf7" stroke-width="2" fill="none"/>
    <circle cx="-20" cy="-1" r="2.2" fill="#fbfbf7"/><circle cx="-20.5" cy="-2.6" r="1" fill="#d9302a"/>
    <path d="M-22-1l-7 1" stroke="#c9a85a" stroke-width="1"/>
    <path d="M8 1l13 3M8 1l13 1" stroke="#333" stroke-width=".8"/>
    <g class="gd-wing"><path d="M-3-2Q3-17 17-15Q8-9 4-1Z" fill="#fbfbf7"/><path d="M10-15.5Q14-16 17-15L13-12Z" fill="#222"/></g></g></g>`;
}

function panda() {
  return `<g transform="translate(60 228)">
    <ellipse cx="0" cy="-3" rx="11" ry="10" fill="#fdfcf7"/>
    <ellipse cx="-7" cy="5" rx="5" ry="3.5" fill="#222"/><ellipse cx="7" cy="5" rx="5" ry="3.5" fill="#222"/>
    <path d="M-9-9q-4 6 0 10" stroke="#222" stroke-width="4.5" stroke-linecap="round" fill="none"/>
    <circle cx="0" cy="-16" r="8" fill="#fdfcf7"/>
    <circle cx="-6" cy="-22" r="3" fill="#222"/><circle cx="6" cy="-22" r="3" fill="#222"/>
    <ellipse cx="-3" cy="-16.5" rx="2" ry="2.6" fill="#222"/><ellipse cx="3" cy="-16.5" rx="2" ry="2.6" fill="#222"/>
    <circle cx="-2.8" cy="-17" r=".7" fill="#fff"/><circle cx="3.2" cy="-17" r=".7" fill="#fff"/>
    <circle cx="0" cy="-12.5" r="1.2" fill="#222"/>
    <path d="M7-10l11-15" stroke="#6ea64a" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M15-23q5-1 7 2" stroke="#4f8f3a" stroke-width="1.6" fill="none"/>
    <path d="M8-6q3-3 6-4" stroke="#222" stroke-width="4.5" stroke-linecap="round" fill="none"/></g>`;
}

function dragon() {
  return `<g class="gd-float">
    <g fill="#fff" opacity=".75"><ellipse cx="232" cy="52" rx="12" ry="3.5"/><ellipse cx="300" cy="22" rx="10" ry="3"/><ellipse cx="322" cy="50" rx="9" ry="3"/></g>
    <path d="M214 38C232 18 250 56 270 34S310 14 332 40" fill="none" stroke="#d4a017" stroke-width="7" stroke-linecap="round"/>
    <path d="M214 38C232 18 250 56 270 34S310 14 332 40" fill="none" stroke="#a87a0c" stroke-width="7" stroke-dasharray="1.5 4" opacity=".55"/>
    <path d="M236 31l-3 8M262 41l2 7M292 26l-2 7M318 30l3 7" stroke="#a87a0c" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M332 40l8-6l-2 8l6 2l-9 2z" fill="#d93a22"/>
    <path d="M214 38q-7-9-16-5q-5 4 0 9q7 5 16-1z" fill="#d4a017"/>
    <circle cx="203" cy="35.5" r="1.3" fill="#2b1b10"/>
    <path d="M200 40q-9 4-14 1M201 37q-8-4-13-1" stroke="#a87a0c" stroke-width=".8" fill="none"/>
    <path d="M208 31l-2-7M211 32l1-7" stroke="#d93a22" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M222 28q4-8 10-6" stroke="#d93a22" stroke-width="1.4" fill="none"/></g>`;
}

function particles(season, time) {
  const r = rnd(season.length * 31 + time.length);
  let s = '';
  if (time === 'nuit') {
    for (let i = 0; i < 18; i++) s += `<circle class="gd-star" cx="${(r() * 400).toFixed(1)}" cy="${(r() * 100).toFixed(1)}" r="${(0.5 + r() * 0.8).toFixed(2)}" fill="#fff" style="--delay:-${(r() * 4).toFixed(1)}s"/>`;
  }
  if (season === 'ete' && (time === 'nuit' || time === 'soir')) {
    for (let i = 0; i < 9; i++) s += `<circle class="gd-fly" cx="${(40 + r() * 320).toFixed(1)}" cy="${(150 + r() * 70).toFixed(1)}" r="1.4" fill="#f7ef8a" style="--delay:-${(r() * 5).toFixed(1)}s"/>`;
    return s;
  }
  const shape = {
    printemps: () => '<ellipse rx="2" ry="1.2" fill="#f6b3c4"/>',
    automne: () => `<path d="M0-3q3 2 0 6q-3-4 0-6z" fill="${r() < 0.5 ? '#d9772b' : '#c4462a'}"/>`,
    hiver: () => `<circle r="${(1 + r() * 1.2).toFixed(2)}" fill="#fff"/>`,
  }[season];
  if (!shape) return s;
  const n = season === 'hiver' ? 26 : 12;
  for (let i = 0; i < n; i++) {
    s += `<g transform="translate(${(r() * 400).toFixed(1)} 0)"><g class="gd-p" style="--d:${(7 + r() * 7).toFixed(1)}s;--delay:-${(r() * 12).toFixed(1)}s;--dx:${(r() * 60 - 20).toFixed(0)}px">${shape()}</g></g>`;
  }
  return s;
}

export function gardenSVG(big = false) {
  const { time, season } = moment();
  const lit = time === 'nuit' || time === 'soir';
  const [s1, s2] = SKY[time];
  const [h1, h2] = HILLS[time];
  const celestial = time === 'nuit'
    ? '<circle cx="30" cy="30" r="22" fill="url(#gd-glow-moon)"/><circle cx="30" cy="30" r="12" fill="#f6f0d8"/><circle cx="26" cy="27" r="2.2" fill="#e4dcc0"/><circle cx="34" cy="33" r="1.6" fill="#e4dcc0"/>'
    : time === 'jour'
      ? '<circle cx="30" cy="30" r="26" fill="#fff6d6" opacity=".45"/><circle cx="30" cy="30" r="15" fill="#fff4cf"/>'
      : `<circle cx="30" cy="${time === 'aube' ? 80 : 74}" r="17" fill="${time === 'aube' ? '#ffc58e' : '#ff9e5e'}"/>`;
  const cloudFill = time === 'nuit' ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.8)';
  const cloud = (x, y, k) => `<g transform="translate(${x} ${y})"><g class="gd-cloud" style="--delay:-${k * 9}s" fill="${cloudFill}"><ellipse rx="18" ry="5.5"/><ellipse cx="-11" cy="2" rx="11" ry="4.5"/><ellipse cx="12" cy="2.5" rx="13" ry="4.5"/></g></g>`;
  const pond = season === 'hiver' ? ['#cfe2ea', '#e6f1f5'] : time === 'nuit' ? ['#2c4a62', '#3d6380'] : ['#7fbccc', '#a8d6df'];
  const overlay = { nuit: '<rect width="400" height="240" fill="#0a1030" opacity=".42" pointer-events="none"/>', soir: '<rect width="400" height="240" fill="#ff8a4a" opacity=".1" pointer-events="none"/>', aube: '<rect width="400" height="240" fill="#ffb08a" opacity=".08" pointer-events="none"/>' }[time] || '';
  const glows = lit ? `
    ${has('lanterne') ? '<circle cx="96" cy="200" r="16" fill="url(#gd-glow)"/><rect x="93" y="197" width="6" height="6" fill="#ffd27a"/>' : ''}
    ${has('lampions') ? '<circle cx="251" cy="132" r="12" fill="url(#gd-glow)"/><circle cx="273" cy="132" r="12" fill="url(#gd-glow)"/>' : ''}` : '';

  return `
  <svg class="garden-svg ${big ? 'big' : ''}" viewBox="0 0 400 240" role="img" aria-label="Le jardin du lettré, ${TIME_FR[time]}, en ${SEASON_FR[season]}">
    <defs>
      <linearGradient id="gd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient>
      <radialGradient id="gd-glow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".85"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
      <radialGradient id="gd-glow-moon"><stop offset="0" stop-color="#f6f0d8" stop-opacity=".5"/><stop offset="1" stop-color="#f6f0d8" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="400" height="240" fill="url(#gd-sky)"/>
    ${celestial}
    ${cloud(60, 24, 0)}${cloud(185, 16, 1)}${cloud(300, 64, 2)}
    ${el('dragon', dragon(), 'Dragon')}
    ${el('cerfvolant', kite(), 'Cerf-volant')}
    ${el('grue', crane(), 'Grue')}
    <path d="M0 118Q20 96 40 104T80 82T120 100T160 86T200 106T245 78T290 104T335 86T400 96V150H0Z" fill="${h1}" opacity=".75"/>
    <path d="M0 132Q40 110 85 124T170 118T260 126T340 112T400 122V160H0Z" fill="${h2}"/>
    ${el('pagode', pagoda(), 'Pagode')}
    <path d="M0 140Q100 128 200 138T400 134V240H0Z" fill="${GROUND[season]}"/>
    <path d="M0 140Q100 128 200 138T400 134" fill="none" stroke="#000" stroke-opacity=".06" stroke-width="2"/>
    ${el('prunier', plum(season), 'Prunier en fleurs')}
    ${el('pavillon', pavilion(), 'Pavillon')}
    ${el('lampions', lampions(lit), 'Lanternes rouges')}
    <ellipse cx="205" cy="198" rx="104" ry="27" fill="${pond[0]}"/>
    <ellipse cx="212" cy="194" rx="78" ry="15" fill="${pond[1]}" opacity=".55"/>
    <g fill="#9d978c">${[[103, 196, 6], [118, 211, 7], [150, 222, 6], [258, 223, 7], [296, 214, 6], [306, 199, 5], [106, 184, 4]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.55}"/>`).join('')}</g>
    <path d="M312 222q-4-14 6-22q-2-8 7-10q8 4 4 14q6 8-1 18z" fill="#aaa497"/><path d="M318 203q3 4 1 8M323 196q2 3 0 6" stroke="#8a847a" stroke-width="1" fill="none"/>
    ${el('carpes', koi(), 'Carpes koï')}
    ${el('lotus', lotus(season), 'Lotus')}
    ${el('pont', bridge(), 'Petit pont')}
    ${el('lanterne', stoneLantern(lit), 'Lanterne de pierre')}
    ${el('table', table(), 'Table du lettré')}
    ${el('bambou', bamboo(), 'Bambou')}
    ${el('panda', panda(), 'Panda')}
    ${el('pin', pine(season), 'Pin')}
    <g stroke="#5f8f45" stroke-width="1" stroke-linecap="round" opacity="${season === 'hiver' ? 0 : 0.7}">
      <path d="M150 236l-2-6M152 236l1-7M154 236l3-5M246 238l-2-6M248 238l1-6M250 238l3-5M92 236l-1-6M94 236l2-5"/></g>
    ${overlay}${glows}
    <g pointer-events="none">${particles(season, time)}</g>
  </svg>`;
}

/* ---------- Carte de l'accueil et fiche complète ---------- */

function nextGoal(f) {
  const el = GARDEN.find(e => !has(e.id));
  if (!el) return null;
  const [type, n] = el.need;
  return { el, hint: HINTS[type](n), cur: Math.min(f[type] || 0, n), n };
}

export function gardenCardHTML() {
  const f = refresh();
  const count = GARDEN.filter(e => has(e.id)).length;
  const next = nextGoal(f);
  const html = `
    <div class="card garden-card">
      <div class="garden-head">
        <div><p class="eyebrow">园 · Mon jardin</p><b>Le jardin du lettré</b></div>
        <button class="chip" data-act="garden-open">${count} / ${GARDEN.length} ›</button>
      </div>
      <div class="garden">${gardenSVG()}<div class="garden-caption" aria-live="polite">${count ? '👆 Touchez un élément pour entendre son nom' : '🌱 Votre jardin attend sa première plante'}</div></div>
      ${next ? `<div class="garden-next small">
        <span>Prochain : <b><span class="hz">${hz(next.el.hz)}</span> ${next.el.fr}</b> — ${next.hint}</span>
        <span class="bar"><i style="width:${Math.round((next.cur / next.n) * 100)}%"></i></span></div>`
        : '<p class="small ok-text">Votre jardin est complet. Magnifique !</p>'}
    </div>`;
  fresh = new Set();
  return html;
}

export function openGarden() {
  const f = refresh();
  const { time, season } = moment();
  openSheet(`
    <div class="sheet-list garden-sheet">
      <p class="eyebrow">文人园林 · Le jardin du lettré</p>
      <h2>Mon jardin</h2>
      <p class="small muted">Chaque progrès fait pousser quelque chose. Le jardin vit avec l’heure et les saisons : revenez le soir pour voir les lanternes s’allumer ! En ce moment : ${TIME_FR[time]}, ${SEASON_FR[season]}.</p>
      <div class="garden big">${gardenSVG(true)}<div class="garden-caption" aria-live="polite">👆 Touchez un élément pour entendre son nom</div></div>
      <div class="garden-list">${GARDEN.map(e => {
        const [type, n] = e.need;
        if (has(e.id)) {
          return `<div class="garden-item"><span class="hz">${hz(e.hz, e.py)}</span><span>${pinyinHTML(e.py)}<br><b>${e.fr}</b></span>${sayBtn(e.hz)}</div>`;
        }
        const cur = Math.min(f[type] || 0, n);
        return `<div class="garden-item locked"><span class="garden-q">?</span><span><b>${e.fr}</b><br><small class="muted">${HINTS[type](n)} (${cur}/${n})</small></span></div>`;
      }).join('')}</div>
    </div>`);
}

export const jardinActions = {
  'garden-open'() { openGarden(); },
  'garden-tap'(node) {
    const e = GARDEN.find(x => x.id === node.dataset.id);
    if (!e) return;
    speak(e.hz);
    const box = node.closest('.garden')?.querySelector('.garden-caption');
    if (box) box.innerHTML = `<span class="hz">${hz(e.hz, e.py)}</span> ${pinyinHTML(e.py)} · <b>${e.fr}</b>`;
    node.classList.remove('gd-tap'); void node.getBoundingClientRect(); node.classList.add('gd-tap');
  },
};
