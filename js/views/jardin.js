// Le jardin du lettré (文人园林) : un jardin chinois qui grandit avec les progrès,
// change avec l'heure (aube, jour, soir, nuit) et les saisons. Chaque élément se touche pour entendre son nom.
import { esc, hz, sayBtn, pinyinHTML, speak, openSheet, load, save, toast, art } from '../core.js';
import { today } from '../store.js';
import { unlockFacts, registerFact, earnBadge, earnCoins, coinIcon, onProgress } from '../game.js';
import { sfx } from '../fx.js';

// Éléments du jardin : chacun se débloque par une condition, puis s'achète avec des pièces (bouton « Planter »,
// ou rayon « Jardin » de la boutique). Le prix suit la difficulté de la condition.
export const GARDEN = [
  { id: 'bambou', hz: '竹子', py: 'zhu2 zi5', fr: 'Bambou', need: ['lessons', 1], price: 30 },
  { id: 'carpes', hz: '锦鲤', py: 'jin3 li3', fr: 'Carpes koï', need: ['words', 5], price: 30 },
  { id: 'pont', hz: '小桥', py: 'xiao3 qiao2', fr: 'Petit pont', need: ['lessons', 3], price: 50 },
  { id: 'lotus', hz: '莲花', py: 'lian2 hua1', fr: 'Lotus', need: ['tones', 20], price: 50 },
  { id: 'prunier', hz: '梅花', py: 'mei2 hua1', fr: 'Prunier en fleurs', need: ['streak', 3], price: 50 },
  { id: 'lanterne', hz: '石灯', py: 'shi2 deng1', fr: 'Lanterne de pierre', need: ['traced', 3], price: 60 },
  { id: 'papillons', hz: '蝴蝶', py: 'hu2 die2', fr: 'Papillons', need: ['stories', 2], price: 60 },
  { id: 'pavillon', hz: '亭子', py: 'ting2 zi5', fr: 'Pavillon', need: ['level', 5], price: 80 },
  { id: 'lampions', hz: '灯笼', py: 'deng1 long5', fr: 'Lanternes rouges', need: ['streak', 7], price: 80 },
  { id: 'pin', hz: '松树', py: 'song1 shu4', fr: 'Pin', need: ['words', 30], price: 80 },
  { id: 'cerfvolant', hz: '风筝', py: 'feng1 zheng1', fr: 'Cerf-volant', need: ['scenes', 3], price: 90 },
  { id: 'table', hz: '石桌', py: 'shi2 zhuo1', fr: 'Table du lettré', need: ['scrolls', 1], price: 90 },
  { id: 'canards', hz: '鸳鸯', py: 'yuan1 yang1', fr: 'Canards mandarins', need: ['friends', 1], price: 90 },
  { id: 'pagode', hz: '宝塔', py: 'bao3 ta3', fr: 'Pagode', need: ['lessons', 8], price: 120 },
  { id: 'grue', hz: '仙鹤', py: 'xian1 he4', fr: 'Grue', need: ['brevets', 1], price: 120 },
  { id: 'panda', hz: '熊猫', py: 'xiong2 mao1', fr: 'Panda', need: ['games', 4], price: 120 },
  { id: 'kongming', hz: '孔明灯', py: 'kong3 ming2 deng1', fr: 'Lanternes célestes', need: ['fetes', 1], price: 120 },
  { id: 'pivoines', hz: '牡丹', py: 'mu3 dan1', fr: 'Pivoines', need: ['words', 80], price: 150 },
  { id: 'chrysanthemes', hz: '菊花', py: 'ju2 hua1', fr: 'Chrysanthèmes', need: ['tones', 100], price: 150 },
  { id: 'barque', hz: '渔舟', py: 'yu2 zhou1', fr: 'Barque de pêcheur', need: ['lessons', 12], price: 180 },
  { id: 'portelune', hz: '月洞门', py: 'yue4 dong4 men2', fr: 'Porte de lune', need: ['level', 10], price: 180 },
  { id: 'pierre', hz: '太湖石', py: 'Tai4 hu2 shi2', fr: 'Pierre de lettré', need: ['traced', 20], price: 180 },
  { id: 'pies', hz: '喜鹊', py: 'xi3 que4', fr: 'Pies porte-bonheur', need: ['streak', 14], price: 200 },
  { id: 'lions', hz: '石狮', py: 'shi2 shi1', fr: 'Lions gardiens', need: ['brevets', 3], price: 200 },
  { id: 'paon', hz: '孔雀', py: 'kong3 que4', fr: 'Paon', need: ['scenes', 6], price: 220 },
  { id: 'dragon', hz: '龙', py: 'long2', fr: 'Dragon', need: ['lessons', 16], price: 300 },
  { id: 'phenix', hz: '凤凰', py: 'feng4 huang2', fr: 'Phénix', need: ['level', 25], price: 300 },
  // Nouveaux éléments
  { id: 'palissade', hz: '竹篱', py: 'zhu2 li2', fr: 'Palissade de bambou', need: ['lessons', 2], price: 40 },
  { id: 'grenouille', hz: '青蛙', py: 'qing1 wa1', fr: 'Grenouille', need: ['words', 15], price: 40 },
  { id: 'libellules', hz: '蜻蜓', py: 'qing1 ting2', fr: 'Libellules', need: ['tones', 50], price: 70 },
  { id: 'lapin', hz: '兔子', py: 'tu4 zi5', fr: 'Lapin', need: ['stories', 3], price: 70 },
  { id: 'saule', hz: '柳树', py: 'liu3 shu4', fr: 'Saule pleureur', need: ['lessons', 6], price: 100 },
  { id: 'the', hz: '茶具', py: 'cha2 ju4', fr: 'Service à thé', need: ['scrolls', 2], price: 110 },
  { id: 'lucioles', hz: '萤火虫', py: 'ying2 huo3 chong2', fr: 'Lucioles', need: ['streak', 10], price: 140 },
  { id: 'cerf', hz: '鹿', py: 'lu4', fr: 'Cerf', need: ['level', 15], price: 200 },
  { id: 'tortue', hz: '乌龟', py: 'wu1 gui1', fr: 'Tortue', need: ['streak', 21], price: 220 },
  { id: 'arcenciel', hz: '彩虹', py: 'cai3 hong2', fr: 'Arc-en-ciel', need: ['garden', 25], price: 260 },
];

const HINTS = {
  lessons: n => `terminez ${n} unité${n > 1 ? 's' : ''}`,
  words: n => `maîtrisez ${n} mots`,
  tones: n => `reconnaissez ${n} tons à l’oreille`,
  streak: n => `faites une série de ${n} jours`,
  traced: n => `tracez ${n} caractères`,
  level: n => `atteignez le niveau ${n}`,
  scenes: n => `réussissez ${n} scènes du jeu de rôle`,
  scrolls: () => 'encadrez une calligraphie en rouleau',
  brevets: n => `obtenez ${n} brevet${n > 1 ? 's' : ''}`,
  games: n => `essayez les ${n} mini-jeux`,
  stories: n => `lisez ${n} histoires`,
  friends: n => `ajoutez ${n} ami${n > 1 ? 's' : ''} (Profil › Amis)`,
  fetes: n => `terminez ${n} événement${n > 1 ? 's' : ''} de fête chinoise`,
  garden: n => `plantez ${n} éléments dans votre jardin`,
};
export const gardenHint = e => HINTS[e.need[0]](e.need[1]);

const planted = load('garden', {}); // { élément: jour où il est apparu }
let fresh = new Set();
const gardenCount = () => GARDEN.filter(e => planted[e.id]).length;
registerFact('garden', gardenCount);

const facts = () => unlockFacts();

// Un élément est « disponible » quand sa condition est remplie : on peut alors l'acheter
const announced = new Set(load('gardenAnnounced', []));
export const gardenOwned = id => !!planted[id];
export const gardenReady = (e, f = facts()) => (f[e.need[0]] || 0) >= e.need[1];
export const gardenProgress = (e, f = facts()) => Math.min(f[e.need[0]] || 0, e.need[1]);

// Annonce les éléments qui viennent d'être débloqués (une seule fois chacun)
function refresh() {
  const f = facts();
  const ready = GARDEN.filter(e => !planted[e.id] && !announced.has(e.id) && gardenReady(e, f));
  if (ready.length) {
    ready.forEach(e => announced.add(e.id));
    save('gardenAnnounced', [...announced]);
    setTimeout(() => toast(`À planter dans votre jardin : ${ready.map(e => `${e.hz} ${e.fr}`).join(', ')} !`), 900);
  }
  return f;
}
export const refreshGarden = refresh;
onProgress(refresh);

// Planter un élément acheté
export function plantGarden(id) {
  const e = GARDEN.find(x => x.id === id);
  if (!e || planted[id]) return false;
  planted[id] = today();
  announced.add(id);
  save('garden', planted);
  save('gardenAnnounced', [...announced]);
  fresh.add(id);
  if (gardenCount() === GARDEN.length) setTimeout(() => earnBadge('jardin'), 1400);
  return true;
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

function butterflies() {
  const fly = (x, y, c, d) => `<g transform="translate(${x} ${y})"><g class="gd-drift" style="--delay:${d}s"><g class="gd-flutter">
    <path d="M0 0q-6-7-8.5-1q1 5 8.5 1zM0 0q6-7 8.5-1q-1 5-8.5 1z" fill="${c}"/>
    <path d="M0 0q-4 5-6 3.5q0-3 6-3.5zM0 0q4 5 6 3.5q0-3-6-3.5z" fill="${c}" opacity=".75"/>
    <circle cx="-4.5" cy="-2.6" r=".9" fill="#fff" opacity=".8"/><circle cx="4.5" cy="-2.6" r=".9" fill="#fff" opacity=".8"/></g>
    <path d="M0-2.5v5.5" stroke="#3a2a1a" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M0-2.5q-1-2.5-2.5-3M0-2.5q1-2.5 2.5-3" stroke="#3a2a1a" stroke-width=".4" fill="none"/></g></g>`;
  return fly(182, 128, '#f2a33a', 0) + fly(242, 156, '#7aa7e0', -2.2);
}

function moonGate() {
  return `
    <path d="M102 122H172V161H102ZM152 141a15 15 0 1 0 -30 0a15 15 0 1 0 30 0Z" fill="#f3eee2" fill-rule="evenodd"/>
    <circle cx="137" cy="141" r="15" fill="none" stroke="#b9ad98" stroke-width="1.6"/>
    <path d="M102 158H172" stroke="#000" stroke-opacity=".08" stroke-width="3"/>
    <path d="M97 124L102 116H172L177 124Z" fill="#3f5a4c"/><path d="M100 118H174" stroke="#2f463a" stroke-width="1.2"/>
    <rect x="128" y="117" width="18" height="5" rx="1" fill="#7a2a1c" opacity=".85"/>`;
}

function lions() {
  const lion = (x, flip) => `<g transform="translate(${x} 167)${flip ? ' scale(-1 1)' : ''}">
    <rect x="-6" y="-3" width="12" height="3" rx=".5" fill="#8f8a80"/>
    <path d="M-5-3v-7q0-4 4-5q5 0 5 4v8z" fill="#a29d92"/>
    <path d="M-2-3v-4M1.5-3v-4" stroke="#8f8a80" stroke-width="1"/>
    <circle cx="1.5" cy="-15" r="5" fill="#b3ada2"/>
    <path d="M-3-17q-1-4 3-5M-3.5-13q-2-1-1-4" stroke="#8f8a80" stroke-width="1" fill="none"/>
    <circle cx="3.4" cy="-16" r=".9" fill="#4a443b"/><path d="M4.5-13h2" stroke="#4a443b" stroke-width=".8"/>
    <circle cx="5.5" cy="-6" r="2.2" fill="#b3ada2"/></g>`;
  return lion(109, false) + lion(165, true);
}

function taihuRock() {
  return `<g transform="translate(186 171)">
    <path d="M-8 0q-3-8 1-13q-4-6 1-12q2-6 7-4q6-2 6 5q4 5 0 10q4 6 1 14z" fill="#b5b0a6"/>
    <path d="M-7-13q3 1 5-1M2-22q3 0 4 3M3-3q2-2 4-1" stroke="#8f8a80" stroke-width=".8" fill="none"/>
    <ellipse cx="1" cy="-18" rx="2" ry="2.6" fill="#6f6a60"/><ellipse cx="-2.5" cy="-7.5" rx="1.6" ry="2.1" fill="#6f6a60"/>
    <ellipse cx="4.5" cy="-9.5" rx="1.2" ry="1.6" fill="#6f6a60"/></g>`;
}

function magpies() {
  const bird = (x, y, flip) => `<g transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}">
    <path d="M-4 0l-8.5 3" stroke="#1d3a5a" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M-4.5 0q2-5 7.5-4q3 1 3 4q-3 3-10.5 0z" fill="#1d2230"/>
    <ellipse cx="1" cy="-1" rx="3" ry="1.5" fill="#fff"/>
    <path d="M-2-2.6q2-1 4 0" stroke="#3f6ea8" stroke-width="1.1" fill="none"/>
    <circle cx="5.5" cy="-5" r="2.1" fill="#1d2230"/><circle cx="6.3" cy="-5.5" r=".5" fill="#fff"/>
    <path d="M7.4-5.2l2.6.6l-2.6.6z" fill="#333"/>
    <path d="M0 0.5v2.5M2 0.5v2.5" stroke="#333" stroke-width=".6"/></g>`;
  return bird(190, 97, false) + bird(221, 105, true);
}

function chrysanthemums() {
  const pot = x => {
    const blooms = [[-3, -9, '#f2b632'], [3, -10, '#f6c94e'], [0, -14, '#e89a2c']].map(([bx, by, c]) =>
      `<circle cx="${bx}" cy="${by}" r="2.9" fill="${c}"/><circle cx="${bx}" cy="${by}" r="2.9" fill="none" stroke="#c97d1a" stroke-width=".6" stroke-dasharray=".8 .9"/><circle cx="${bx}" cy="${by}" r=".9" fill="#a8641a"/>`).join('');
    return `<g transform="translate(${x} ${x > 310 ? 159 : 157})">
      <path d="M-4-1q-3-4 0-7M4-1q3-4 0-8M0-1v-11" stroke="#4f8a3c" stroke-width="1" fill="none"/>
      <ellipse cx="-4" cy="-4" rx="2.6" ry="1.3" fill="#4f8a3c"/><ellipse cx="4.5" cy="-5" rx="2.6" ry="1.3" fill="#4f8a3c"/>
      ${blooms}
      <path d="M-5.5 0h11l-1.6 6.5h-7.8z" fill="#3d6ea8"/><path d="M-4 3h8" stroke="#fff" stroke-width=".7" opacity=".7"/></g>`;
  };
  return pot(294) + pot(322);
}

function skyLanterns(lit) {
  const l = (x, y, k, d) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="gd-rise" style="--delay:${d}s">
    ${lit ? '<circle cy="-1" r="10" fill="url(#gd-glow)"/>' : ''}
    <path d="M-3.6-5h7.2l1.6 9h-10.4z" fill="${lit ? '#ffb547' : '#ee8a3a'}"/>
    <path d="M-1.8-5l-.6 9M1.8-5l.6 9" stroke="#c9642a" stroke-width=".4"/>
    <ellipse cx="0" cy="4" rx="5.2" ry="1" fill="#c9642a"/>
    ${lit ? '<circle cy="2.6" r="1.4" fill="#fff3c4"/>' : ''}</g></g>`;
  return l(352, 86, 1, 0) + l(372, 64, 0.8, -2.6) + l(389, 88, 0.62, -5);
}

function mandarinDucks() {
  const duck = (x, y, male, flip) => `<g transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}">
    <ellipse cx="0" cy="0" rx="6.2" ry="3" fill="${male ? '#c8642c' : '#8c7a66'}"/>
    ${male ? '<path d="M-1.5-2q2-5.5 5-2z" fill="#e8913a"/><path d="M-6 0q3 1 6 0" stroke="#f4ede0" stroke-width=".8" fill="none"/>' : '<path d="M-5-.5q3 1 6 0" stroke="#a89884" stroke-width=".8" fill="none"/>'}
    <circle cx="5" cy="-4" r="2.6" fill="${male ? '#3f5a7a' : '#8c7a66'}"/>
    ${male ? '<path d="M3.6-5.6q2.2-.8 4.4.4" stroke="#fff" stroke-width="1" fill="none"/><path d="M3-2.6q1.6 1 3.2 0" stroke="#e8913a" stroke-width="1" fill="none"/>' : '<path d="M5.2-5l2 .4" stroke="#eee" stroke-width=".7"/>'}
    <path d="M7.4-3.8l2.6.6l-2.6.7z" fill="${male ? '#d9302a' : '#555'}"/>
    <path d="M-7 3.4h13" stroke="#fff" stroke-opacity=".55" stroke-width=".8" stroke-linecap="round"/></g>`;
  return `<g class="gd-bob" style="animation-duration:11s">${duck(208, 214, true, false)}${duck(225, 216, false, false)}</g>`;
}

function boat() {
  return `<g transform="translate(163 213)"><g class="gd-bob" style="animation-duration:9s">
    <path d="M-16-3h32q-4 7-14 7h-6q-9 0-12-7z" fill="#7a5232"/>
    <path d="M-16-3h32" stroke="#5a3a20" stroke-width="1"/>
    <path d="M-10-3q0-8 8-8q8 0 8 8z" fill="#c9a36a"/><path d="M-8-6h12M-6-9h8" stroke="#a8844c" stroke-width=".6"/>
    <path d="M10-3v-5" stroke="#3a3a46" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M6.5-8.5l3.5-4.5l3.5 4.5z" fill="#d9c27a"/>
    <path d="M11-6.5l10-10" stroke="#6b4a32" stroke-width=".8"/><path d="M21-16.5q1.5 8 0 17" stroke="#777" stroke-width=".35" fill="none"/>
    <path d="M-18 6h36" stroke="#fff" stroke-opacity=".45" stroke-width=".8" stroke-linecap="round"/></g></g>`;
}

function peonies(season) {
  const leaves = [[168, 235, -20], [180, 237, 10], [193, 235, 25], [174, 230, -40], [188, 230, 30], [200, 236, -10]]
    .map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.3" fill="${season === 'automne' ? '#8a8a3c' : '#4f8a3c'}" transform="rotate(${a} ${x} ${y})"/>`).join('');
  const bloom = (x, y, c, c2) => `<g transform="translate(${x} ${y})"><circle r="4.8" fill="${c}"/><path d="M-3.4-1.6q3.4-3 6.8 0M-3-0.2q3-2.4 6 0" stroke="${c2}" stroke-width=".9" fill="none"/><circle r="1.3" cy="1" fill="#f6d55c"/></g>`;
  const flowers = season === 'printemps' || season === 'ete'
    ? bloom(172, 228, '#e0567a', '#f6a7bd') + bloom(186, 225, '#f08aa8', '#fbd0dc') + bloom(199, 229, '#c93a5e', '#ef7f9b') : '';
  const snow = season === 'hiver' ? '<path d="M166 232q8-4 16-1q9-3 18 1" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>' : '';
  return leaves + flowers + snow;
}

function peacock() {
  let fan = '';
  for (let a = -168; a <= -12; a += 13) {
    const r = Math.PI / 180 * a;
    const x = (Math.cos(r) * 15).toFixed(1), y = (Math.sin(r) * 15 - 4).toFixed(1);
    fan += `<path d="M0-4L${x} ${y}" stroke="#2f7d6d" stroke-width=".7"/><circle cx="${x}" cy="${y}" r="2.1" fill="#2c5fa0"/><circle cx="${x}" cy="${y}" r=".9" fill="#f2c14e"/>`;
  }
  return `<g transform="translate(232 236)">
    <path d="M-17-4A17 17 0 0 1 17-4Z" fill="#3f9a7f" opacity=".9"/>${fan}
    <path d="M-3.5 0q-1-6 2-9q3.5-1 3.5 3q0 4-2 6z" fill="#1f5fa8"/>
    <path d="M0.5-8q0-5 2-8" stroke="#1f5fa8" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <circle cx="2.6" cy="-16.5" r="2" fill="#1f5fa8"/><circle cx="3.2" cy="-17" r=".5" fill="#fff"/>
    <path d="M4.4-16.4l2.2.5l-2.2.5z" fill="#8a7a5a"/>
    <path d="M2-18.5l-1-3M3-18.6l.4-3.2M4-18.4l1.4-2.8" stroke="#1f5fa8" stroke-width=".5"/>
    <circle cx="1" cy="-21.6" r=".6" fill="#2f7d6d"/><circle cx="3.4" cy="-21.9" r=".6" fill="#2f7d6d"/><circle cx="5.4" cy="-21.2" r=".6" fill="#2f7d6d"/>
    <path d="M-1 0v3M1 0v3" stroke="#8a7a5a" stroke-width=".7"/></g>`;
}

function phoenix() {
  return `<g class="gd-float" style="animation-duration:6.5s">
    <path d="M134 34C122 40 113 36 104 44" stroke="#e6b23a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M134 35C124 46 115 46 109 54" stroke="#d6402a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M134 33C125 32 117 26 109 29" stroke="#2f9a8a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <circle cx="104" cy="44" r="2.4" fill="#e6b23a"/><circle cx="104" cy="44" r="1" fill="#2f9a8a"/>
    <circle cx="109" cy="54" r="2.1" fill="#d6402a"/><circle cx="109" cy="54" r=".9" fill="#e6b23a"/>
    <circle cx="109" cy="29" r="1.8" fill="#2f9a8a"/><circle cx="109" cy="29" r=".8" fill="#e6b23a"/>
    <path d="M132 34q6-6 14-5q4 1 6-3q1 4-2 7q-6 6-18 1z" fill="#d6402a"/>
    <g class="gd-wing"><path d="M138 30q2-12 14-16q-3 8-6 12q6-4 10-4q-6 6-14 8z" fill="#e6b23a"/></g>
    <circle cx="153" cy="25.5" r="2.5" fill="#d6402a"/><circle cx="153.9" cy="25" r=".6" fill="#2b1b10"/>
    <path d="M155.4 25.3l3 .8l-3 .8z" fill="#e6b23a"/>
    <path d="M152 23.5q-1-4 2-6M153.5 23.3q1-3 4-4" stroke="#e6b23a" stroke-width=".9" fill="none" stroke-linecap="round"/></g>`;
}

/* ---------- Nouveaux éléments ---------- */

function fence() {
  let s = '';
  for (let x = 110; x <= 158; x += 6) s += `<path d="M${x} 241V${x % 12 ? 229 : 228}l1.6-2.2l1.6 2.2V241z" fill="#c9b27a" stroke="#9c834c" stroke-width=".5"/>`;
  return `${s}<rect x="107" y="230" width="56" height="1.8" rx=".9" fill="#8c7440"/><rect x="107" y="236" width="56" height="1.8" rx=".9" fill="#8c7440"/>`;
}

function frog() {
  return `<g transform="translate(118 206)">
    <path d="M-5 2l-2.5 1.6M5 2l2.5 1.6" stroke="#4b8a32" stroke-width="1.2" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="5.5" ry="3.6" fill="#5aa03c"/>
    <circle cx="-2.6" cy="-3" r="1.8" fill="#5aa03c"/><circle cx="2.6" cy="-3" r="1.8" fill="#5aa03c"/>
    <circle cx="-2.6" cy="-3.2" r=".8" fill="#1d2a14"/><circle cx="2.6" cy="-3.2" r=".8" fill="#1d2a14"/>
    <path d="M-2 1q2 1.4 4 0" stroke="#2f5d20" stroke-width=".6" fill="none"/></g>`;
}

function dragonflies() {
  const fly = c => `<path d="M0 0h-9" stroke="${c}" stroke-width="1.3" stroke-linecap="round"/><circle cx="1" cy="0" r="1.3" fill="${c}"/>
    <g class="gd-flutter"><ellipse cx="-2" cy="-2.2" rx="3.2" ry="1.1" fill="#dff3ff" opacity=".9"/><ellipse cx="-2" cy="2.2" rx="3.2" ry="1.1" fill="#dff3ff" opacity=".9"/></g>`;
  return `<g>${fly('#2f7fb8')}<animateMotion dur="7s" repeatCount="indefinite" path="M232 182q8-6 14 0t-6 6t-8-6z"/></g>
    <g>${fly('#c0392b')}<animateMotion dur="9s" repeatCount="indefinite" path="M150 170q10-4 16 2t-8 4t-8-6z"/></g>`;
}

function rabbit() {
  return `<g transform="translate(280 234)">
    <ellipse cx="-2" cy="4" rx="7" ry="1.2" fill="#000" opacity=".08"/>
    <ellipse cx="0" cy="0" rx="7" ry="4.6" fill="#f4f1ea"/><circle cx="-6.6" cy="-.6" r="1.8" fill="#fff"/>
    <circle cx="6" cy="-3.4" r="3.4" fill="#f4f1ea"/>
    <ellipse cx="5" cy="-9" rx="1.2" ry="3.6" fill="#f4f1ea" transform="rotate(-12 5 -9)"/><ellipse cx="7.6" cy="-9.2" rx="1.2" ry="3.6" fill="#f4f1ea" transform="rotate(10 7.6 -9.2)"/>
    <ellipse cx="5" cy="-9" rx=".5" ry="2.4" fill="#f2b6c2" transform="rotate(-12 5 -9)"/>
    <circle cx="7.4" cy="-3.8" r=".7" fill="#2b2118"/><circle cx="9.2" cy="-2.6" r=".6" fill="#e58a9a"/></g>`;
}

function willow(season) {
  const c = season === 'automne' ? '#c9b24a' : season === 'hiver' ? '#a9b59a' : '#8cc063';
  let s = `<path d="M227 147c-1-8 1-16-1-26" stroke="#6b5136" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M226 124c-4-3-8-3-11-1M227 122c4-3 8-4 12-2" stroke="#6b5136" stroke-width="1.2" fill="none"/>
    <ellipse cx="227" cy="118" rx="16" ry="5" fill="${c}" opacity=".75"/>`;
  for (let i = 0; i < 9; i++) {
    const x = 213 + i * 3.2;
    s += `<path d="M${x.toFixed(1)} ${118 + (i % 2)}q${i < 4 ? -1.5 : 1.5} 12 ${i < 4 ? -1 : 1} ${20 + (i % 3) * 3}" stroke="${c}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  }
  return `<g opacity=".95">${s}</g>`;
}

function teaSet() {
  return `<g transform="translate(316 178)">
    <ellipse cx="0" cy="4" rx="13" ry="3.2" fill="#b8301c" opacity=".85"/>
    <path d="M5 0q4-1 5-4" stroke="#5b8fb0" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <path d="M-7 -1q-3 0-3 2.5q0 2 3 2" stroke="#5b8fb0" stroke-width="1.2" fill="none"/>
    <path d="M-7 3q0-7 6-7q6 0 6 7z" fill="#5b8fb0"/><rect x="-2.5" y="-6" width="3" height="2" rx="1" fill="#3f6f8f"/>
    <path d="M-5 -1q2-2 4-2" stroke="#fff" stroke-width=".7" opacity=".55" fill="none"/>
    <path d="M8 2.6h3.4l-.5 2.4h-2.4z" fill="#f4f1ea"/><path d="M-12 2.6h3.4l-.5 2.4h-2.4z" fill="#f4f1ea"/>
    <path d="M-10.3 1q.6-1.8 0-3.4M9.7 1q.6-1.8 0-3.4" stroke="#fff" stroke-width=".6" opacity=".75" fill="none"/></g>`;
}

function fireflies(lit) {
  const r = rnd(42);
  let s = '';
  for (let i = 0; i < 10; i++) {
    const x = (60 + r() * 290).toFixed(1), y = (150 + r() * 70).toFixed(1), d = `--delay:-${(r() * 5).toFixed(1)}s`;
    s += lit
      ? `<circle class="gd-fly" cx="${x}" cy="${y}" r="3.4" fill="url(#gd-glow)" style="${d}"/><circle class="gd-fly" cx="${x}" cy="${y}" r="1.2" fill="#f7ef8a" style="${d}"/>`
      : `<circle class="gd-fly" cx="${x}" cy="${y}" r="1" fill="#d2c45a" style="${d}"/>`;
  }
  return s;
}

function deer() {
  return `<g transform="translate(270 102)" opacity=".92">
    <path d="M-5 -4v6M-3 -4v6M3 -4v6M5 -4v6" stroke="#8a5a2c" stroke-width="1.2" stroke-linecap="round"/>
    <ellipse cx="0" cy="-6" rx="7" ry="3.4" fill="#b4793e"/>
    <path d="M5 -7l3-6" stroke="#b4793e" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="9.5" cy="-13.5" rx="2.6" ry="1.7" fill="#b4793e"/>
    <path d="M8 -15l-1-4m0 0l-1.6-1.2m1.6 1.2l1.4-1.4M10 -15l1-4m0 0l-1-1.4m1 1.4l1.8-1" stroke="#7a5230" stroke-width=".8" fill="none" stroke-linecap="round"/>
    <circle cx="-2" cy="-7" r=".7" fill="#f4e6cf"/><circle cx="1.5" cy="-5.5" r=".7" fill="#f4e6cf"/><circle cx="-4" cy="-5" r=".6" fill="#f4e6cf"/>
    <circle cx="10.4" cy="-13.8" r=".5" fill="#2b2118"/></g>`;
}

function turtle() {
  return `<g transform="translate(297 209)">
    <path d="M-4 3l-1 1.4M4 3l1 1.4M-6.5 .5l-1.5.4" stroke="#7c9a52" stroke-width="1.3" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="6" ry="3.6" fill="#5f7d3a"/><path d="M-4-1h8M-2-3l-1.5 4M2-3l1.5 4" stroke="#3f5a26" stroke-width=".6"/>
    <circle cx="7" cy=".4" r="1.9" fill="#7c9a52"/><circle cx="7.6" cy="0" r=".45" fill="#1f2a14"/></g>`;
}

function rainbow(time) {
  const cols = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'];
  return `<g opacity="${time === 'nuit' ? 0.12 : 0.34}" fill="none" stroke-width="4">${cols.map((c, i) =>
    `<path d="M${50 + i * 4} 140A${160 - i * 4} ${118 - i * 4} 0 0 1 ${370 - i * 4} 140" stroke="${c}"/>`).join('')}</g>`;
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
    ${el('arcenciel', rainbow(time), 'Arc-en-ciel')}
    ${cloud(60, 24, 0)}${cloud(185, 16, 1)}${cloud(300, 64, 2)}
    ${el('dragon', dragon(), 'Dragon')}
    ${el('phenix', phoenix(), 'Phénix')}
    ${el('cerfvolant', kite(), 'Cerf-volant')}
    ${el('grue', crane(), 'Grue')}
    <path d="M0 118Q20 96 40 104T80 82T120 100T160 86T200 106T245 78T290 104T335 86T400 96V150H0Z" fill="${h1}" opacity=".75"/>
    <path d="M0 132Q40 110 85 124T170 118T260 126T340 112T400 122V160H0Z" fill="${h2}"/>
    ${el('cerf', deer(), 'Cerf')}
    ${el('pagode', pagoda(), 'Pagode')}
    <path d="M0 140Q100 128 200 138T400 134V240H0Z" fill="${GROUND[season]}"/>
    <path d="M0 140Q100 128 200 138T400 134" fill="none" stroke="#000" stroke-opacity=".06" stroke-width="2"/>
    ${el('portelune', moonGate(), 'Porte de lune')}
    ${el('lions', lions(), 'Lions gardiens')}
    ${el('saule', willow(season), 'Saule pleureur')}
    ${el('prunier', plum(season), 'Prunier en fleurs')}
    ${el('pies', magpies(), 'Pies porte-bonheur')}
    ${el('pavillon', pavilion(), 'Pavillon')}
    ${el('chrysanthemes', chrysanthemums(), 'Chrysanthèmes')}
    ${el('lampions', lampions(lit), 'Lanternes rouges')}
    <ellipse cx="205" cy="198" rx="104" ry="27" fill="${pond[0]}"/>
    <ellipse cx="212" cy="194" rx="78" ry="15" fill="${pond[1]}" opacity=".55"/>
    <g fill="#9d978c">${[[103, 196, 6], [118, 211, 7], [150, 222, 6], [258, 223, 7], [296, 214, 6], [306, 199, 5], [106, 184, 4]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.55}"/>`).join('')}</g>
    <path d="M312 222q-4-14 6-22q-2-8 7-10q8 4 4 14q6 8-1 18z" fill="#aaa497"/><path d="M318 203q3 4 1 8M323 196q2 3 0 6" stroke="#8a847a" stroke-width="1" fill="none"/>
    ${el('the', teaSet(), 'Service à thé')}
    ${el('pierre', taihuRock(), 'Pierre de lettré')}
    ${el('carpes', koi(), 'Carpes koï')}
    ${el('lotus', lotus(season), 'Lotus')}
    ${el('canards', mandarinDucks(), 'Canards mandarins')}
    ${el('tortue', turtle(), 'Tortue')}
    ${el('grenouille', frog(), 'Grenouille')}
    ${el('barque', boat(), 'Barque de pêcheur')}
    ${el('pont', bridge(), 'Petit pont')}
    ${el('lanterne', stoneLantern(lit), 'Lanterne de pierre')}
    ${el('table', table(), 'Table du lettré')}
    ${el('palissade', fence(), 'Palissade de bambou')}
    ${el('lapin', rabbit(), 'Lapin')}
    ${el('bambou', bamboo(), 'Bambou')}
    ${el('panda', panda(), 'Panda')}
    ${el('pin', pine(season), 'Pin')}
    ${el('pivoines', peonies(season), 'Pivoines')}
    ${el('paon', peacock(), 'Paon')}
    ${el('papillons', butterflies(), 'Papillons')}
    ${el('libellules', dragonflies(), 'Libellules')}
    <g stroke="#5f8f45" stroke-width="1" stroke-linecap="round" opacity="${season === 'hiver' ? 0 : 0.7}">
      <path d="M150 236l-2-6M152 236l1-7M154 236l3-5M246 238l-2-6M248 238l1-6M250 238l3-5M92 236l-1-6M94 236l2-5"/></g>
    ${overlay}${glows}
    ${el('kongming', skyLanterns(lit), 'Lanternes célestes')}
    ${el('lucioles', fireflies(lit), 'Lucioles')}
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
      <div class="garden">${gardenSVG()}<div class="garden-caption" aria-live="polite">${count ? `${art('doigt')} Touchez un élément pour entendre son nom` : `${art('pousse')} Votre jardin attend sa première plante`}</div></div>
      ${next ? `<div class="garden-next small">
        <span>Prochain : <b><span class="hz">${hz(next.el.hz)}</span> ${next.el.fr}</b> — ${next.hint}</span>
        <span class="bar"><i style="width:${Math.round((next.cur / next.n) * 100)}%"></i></span></div>`
        : '<p class="small ok-text">Votre jardin est complet. Magnifique !</p>'}
    </div>`;
  fresh = new Set();
  return html;
}

// Récolte du jour : 2 pièces + 1 par élément planté (40 au plus), une fois par jour à la visite
export function harvestOfDay() {
  const n = gardenCount();
  if (!n || load('gardenHarvest', 0) === today()) return 0;
  save('gardenHarvest', today());
  const coins = Math.min(40, 2 + n);
  earnCoins(coins, 'Récolte du jardin');
  return coins;
}

function itemHTML(e, f) {
  const sound = `<span class="hz">${hz(e.hz, e.py)}</span>`;
  if (has(e.id)) return `<div class="garden-item">${sound}<span>${pinyinHTML(e.py)}<br><b>${e.fr}</b></span>${sayBtn(e.hz)}</div>`;
  const [type, n] = e.need;
  if (gardenReady(e, f)) {
    return `<div class="garden-item ready">${sound}<span>${pinyinHTML(e.py)}<br><b>${e.fr}</b></span>
      <button class="btn small" data-act="shop-item" data-kind="garden" data-id="${e.id}">${coinIcon()} ${e.price}</button></div>`;
  }
  const cur = Math.min(f[type] || 0, n);
  return `<div class="garden-item locked"><span class="garden-q">?</span><span><b>${e.fr}</b><br><small class="muted">${HINTS[type](n)} (${cur}/${n}) · ${coinIcon()} ${e.price}</small></span></div>`;
}

export function openGarden() {
  const f = refresh();
  const harvest = harvestOfDay();
  const { time, season } = moment();
  const ready = GARDEN.filter(e => !has(e.id) && gardenReady(e, f)).sort((a, b) => a.price - b.price);
  const mine = GARDEN.filter(e => has(e.id));
  const locked = GARDEN.filter(e => !has(e.id) && !gardenReady(e, f));
  openSheet(`
    <div class="sheet-list garden-sheet">
      <p class="eyebrow">文人园林 · Le jardin du lettré</p>
      <h2>Mon jardin <span class="muted small">${mine.length} / ${GARDEN.length}</span></h2>
      ${harvest ? `<div class="garden-harvest">${art('panier')}<span><b>Récolte du jour : +${harvest} pièces</b><br><small>Votre jardin vous rapporte 2 pièces, plus 1 par élément planté, chaque jour où vous le visitez.</small></span></div>` : ''}
      <p class="small muted">Chaque élément se débloque en progressant, puis se plante avec des pièces. Le jardin vit avec l’heure et les saisons. En ce moment : ${TIME_FR[time]}, ${SEASON_FR[season]}.</p>
      <div class="garden big">${gardenSVG(true)}<div class="garden-caption" aria-live="polite">${mine.length ? `${art('doigt')} Touchez un élément pour entendre son nom` : `${art('pousse')} Votre jardin attend sa première plante`}</div></div>
      ${ready.length ? `<h3 class="section-title">À planter <span class="muted small">${ready.length}</span></h3>
        <div class="garden-list">${ready.map(e => itemHTML(e, f)).join('')}</div>` : ''}
      ${mine.length ? `<h3 class="section-title">Dans mon jardin <span class="muted small">${mine.length}</span></h3>
        <div class="garden-list">${mine.map(e => itemHTML(e, f)).join('')}</div>` : ''}
      ${locked.length ? `<details class="coll-more"><summary>À débloquer <small>${locked.length}</small></summary>
        <div class="garden-list">${locked.map(e => itemHTML(e, f)).join('')}</div></details>` : ''}
      <button class="btn small ghost" data-act="shop-open" data-rayon="jardin">${coinIcon()} Rayon jardin de la boutique</button>
    </div>`);
  fresh = new Set();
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
