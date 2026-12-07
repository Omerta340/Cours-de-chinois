// Le jardin du lettré (文人园林) : un jardin chinois qui grandit avec les progrès,
// change avec l'heure (aube, jour, soir, nuit) et les saisons. Chaque élément se touche pour entendre son nom.
import { esc, hz, sayBtn, pinyinHTML, speak, openSheet, load, save, toast, art } from '../core.js';
import { today } from '../store.js';
import { unlockFacts, registerFact, earnBadge, earnCoins, coinIcon, onProgress } from '../game.js';
import { sfx } from '../fx.js';
import { SPRITES } from '../jardin-sprites.js';
import { musicOn, gardenMusicToggle } from '../musique.js';
import { tx } from '../i18n.js';

// Éléments du jardin : chacun se débloque par une condition, puis s'achète avec des pièces (bouton « Planter »,
// ou rayon « Jardin » de la boutique). Le prix suit la difficulté de la condition.
export const GARDEN = [
  { id: 'bambou', hz: '竹子', py: 'zhu2 zi5', fr: tx('Bambou'), need: ['lessons', 1], price: 30 },
  { id: 'carpes', hz: '锦鲤', py: 'jin3 li3', fr: tx('Carpes koï'), need: ['words', 5], price: 30 },
  { id: 'pont', hz: '小桥', py: 'xiao3 qiao2', fr: tx('Petit pont'), need: ['lessons', 3], price: 50 },
  { id: 'lotus', hz: '莲花', py: 'lian2 hua1', fr: tx('Lotus'), need: ['tones', 20], price: 50 },
  { id: 'prunier', hz: '梅花', py: 'mei2 hua1', fr: tx('Prunier en fleurs'), need: ['streak', 3], price: 50 },
  { id: 'lanterne', hz: '石灯', py: 'shi2 deng1', fr: tx('Lanterne de pierre'), need: ['traced', 3], price: 60 },
  { id: 'papillons', hz: '蝴蝶', py: 'hu2 die2', fr: tx('Papillons'), need: ['stories', 2], price: 60 },
  { id: 'pavillon', hz: '亭子', py: 'ting2 zi5', fr: tx('Pavillon'), need: ['level', 5], price: 80 },
  { id: 'lampions', hz: '灯笼', py: 'deng1 long5', fr: tx('Lanternes rouges'), need: ['streak', 7], price: 80 },
  { id: 'pin', hz: '松树', py: 'song1 shu4', fr: tx('Pin'), need: ['words', 30], price: 80 },
  { id: 'cerfvolant', hz: '风筝', py: 'feng1 zheng1', fr: tx('Cerf-volant'), need: ['scenes', 3], price: 90 },
  { id: 'table', hz: '石桌', py: 'shi2 zhuo1', fr: tx('Table du lettré'), need: ['scrolls', 1], price: 90 },
  { id: 'canards', hz: '鸳鸯', py: 'yuan1 yang1', fr: tx('Canards mandarins'), need: ['friends', 1], price: 90 },
  { id: 'pagode', hz: '宝塔', py: 'bao3 ta3', fr: tx('Pagode'), need: ['lessons', 8], price: 120 },
  { id: 'grue', hz: '仙鹤', py: 'xian1 he4', fr: tx('Grue'), need: ['brevets', 1], price: 120 },
  { id: 'panda', hz: '熊猫', py: 'xiong2 mao1', fr: tx('Panda'), need: ['games', 4], price: 120 },
  { id: 'kongming', hz: '孔明灯', py: 'kong3 ming2 deng1', fr: tx('Lanternes célestes'), need: ['fetes', 1], price: 120 },
  { id: 'pivoines', hz: '牡丹', py: 'mu3 dan1', fr: tx('Pivoines'), need: ['words', 80], price: 150 },
  { id: 'chrysanthemes', hz: '菊花', py: 'ju2 hua1', fr: tx('Chrysanthèmes'), need: ['tones', 100], price: 150 },
  { id: 'barque', hz: '渔舟', py: 'yu2 zhou1', fr: tx('Barque de pêcheur'), need: ['lessons', 12], price: 180 },
  { id: 'portelune', hz: '月洞门', py: 'yue4 dong4 men2', fr: tx('Porte de lune'), need: ['level', 10], price: 180 },
  { id: 'pierre', hz: '太湖石', py: 'Tai4 hu2 shi2', fr: tx('Pierre de lettré'), need: ['traced', 20], price: 180 },
  { id: 'pies', hz: '喜鹊', py: 'xi3 que4', fr: tx('Pies porte-bonheur'), need: ['streak', 14], price: 200 },
  { id: 'lions', hz: '石狮', py: 'shi2 shi1', fr: tx('Lions gardiens'), need: ['brevets', 3], price: 200 },
  { id: 'paon', hz: '孔雀', py: 'kong3 que4', fr: tx('Paon'), need: ['scenes', 6], price: 220 },
  { id: 'dragon', hz: '龙', py: 'long2', fr: tx('Dragon'), need: ['lessons', 16], price: 300 },
  { id: 'phenix', hz: '凤凰', py: 'feng4 huang2', fr: tx('Phénix'), need: ['level', 25], price: 300 },
  // Nouveaux éléments
  { id: 'palissade', hz: '竹篱', py: 'zhu2 li2', fr: tx('Palissade de bambou'), need: ['lessons', 2], price: 40 },
  { id: 'grenouille', hz: '青蛙', py: 'qing1 wa1', fr: tx('Grenouille'), need: ['words', 15], price: 40 },
  { id: 'libellules', hz: '蜻蜓', py: 'qing1 ting2', fr: tx('Libellules'), need: ['tones', 50], price: 70 },
  { id: 'lapin', hz: '兔子', py: 'tu4 zi5', fr: tx('Lapin'), need: ['stories', 3], price: 70 },
  { id: 'saule', hz: '柳树', py: 'liu3 shu4', fr: tx('Saule pleureur'), need: ['lessons', 6], price: 100 },
  { id: 'the', hz: '茶具', py: 'cha2 ju4', fr: tx('Service à thé'), need: ['scrolls', 2], price: 110 },
  { id: 'lucioles', hz: '萤火虫', py: 'ying2 huo3 chong2', fr: tx('Lucioles'), need: ['streak', 10], price: 140 },
  { id: 'cerf', hz: '鹿', py: 'lu4', fr: tx('Cerf'), need: ['level', 15], price: 200 },
  { id: 'tortue', hz: '乌龟', py: 'wu1 gui1', fr: tx('Tortue'), need: ['streak', 21], price: 220 },
  { id: 'arcenciel', hz: '彩虹', py: 'cai3 hong2', fr: tx('Arc-en-ciel'), need: ['garden', 25], price: 260 },
];

const HINTS = {
  lessons: n => tx('terminez {n} unité|terminez {n} unités', { n }),
  words: n => tx('maîtrisez {n} mots', { n }),
  tones: n => tx('reconnaissez {n} tons à l’oreille', { n }),
  streak: n => tx('faites une série de {n} jours', { n }),
  traced: n => tx('tracez {n} caractères', { n }),
  level: n => tx('atteignez le niveau {n}', { n }),
  scenes: n => tx('réussissez {n} scènes du jeu de rôle', { n }),
  scrolls: () => tx('encadrez une calligraphie en rouleau'),
  brevets: n => tx('obtenez {n} brevet|obtenez {n} brevets', { n }),
  games: n => tx('essayez les {n} mini-jeux', { n }),
  stories: n => tx('lisez {n} histoires', { n }),
  friends: n => tx('ajoutez {n} ami (Profil › Amis)|ajoutez {n} amis (Profil › Amis)', { n }),
  fetes: n => tx('terminez {n} événement de fête chinoise|terminez {n} événements de fête chinoise', { n }),
  garden: n => tx('plantez {n} éléments dans votre jardin', { n }),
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
    setTimeout(() => toast(tx('À planter dans votre jardin : {liste} !', { liste: ready.map(e => `${e.hz} ${e.fr}`).join(', ') })), 900);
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
const TIME_FR = { aube: tx('l’aube'), jour: tx('le jour'), soir: tx('le soir'), nuit: tx('la nuit') };
const SEASON_FR = { printemps: tx('printemps'), ete: tx('été'), automne: tx('automne'), hiver: tx('hiver') };

/* ---------- Dessin : le jardin est peint à l'aquarelle (images de art/jardin/, voir js/jardin-encre.js) ---------- */

const el = (id, body, label) => has(id)
  ? `<g class="gd-el ${fresh.has(id) ? 'gd-new' : ''}" data-act="garden-tap" data-id="${id}" role="button" aria-label="${esc(label)}">${body}</g>` : '';

const bloomSeason = season => season === 'printemps' || season === 'ete';
function rnd(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

// Une image du jardin, à sa place ; les grands dessins se touchent sur leur zone peinte, pas sur tout leur cadre
function img(id, attrs = '') {
  const [x, y, w, h, zone] = SPRITES[id];
  const s = `art/jardin/${id}.webp`;
  return `<image href="${s}" xlink:href="${s}" x="${x}" y="${y}" width="${w}" height="${h}" ${zone ? 'pointer-events="none"' : ''} ${attrs}/>${zone ? `<path class="gd-hit" d="${zone}"/>` : ''}`;
}
// L'image d'un élément selon la saison (fleurs, feuillage, neige)
function spriteOf(id, season) {
  return {
    prunier: `prunier-${season}`, lotus: bloomSeason(season) ? 'lotus-fleur' : 'lotus', pin: season === 'hiver' ? 'pin-hiver' : 'pin',
    pivoines: bloomSeason(season) ? 'pivoines-fleurs' : `pivoines-${season}`, saule: season === 'automne' ? 'saule-automne' : season === 'hiver' ? 'saule-hiver' : 'saule',
  }[id] || id;
}
const at = (x, y, body, scale = 1) => `<g transform="translate(${x} ${y})${scale !== 1 ? ` scale(${scale})` : ''}">${body}</g>`;

function koi() {
  return `<g>${img('koi1')}<animateMotion dur="16s" repeatCount="indefinite" rotate="auto" path="M200 197a42 11 0 1 0 84 0a42 11 0 1 0 -84 0"/></g>
    <g>${img('koi2')}<animateMotion dur="21s" repeatCount="indefinite" rotate="auto" path="M286 199a38 9 0 1 1 -76 0a38 9 0 1 1 76 0"/></g>`;
}
function butterflies() {
  const fly = (x, y, id, d) => at(x, y, `<g class="gd-drift" style="--delay:${d}s"><g class="gd-flutter">${img(id)}</g></g>`);
  return fly(182, 128, 'papillon1', 0) + fly(242, 156, 'papillon2', -2.2);
}
function dragonflies() {
  const fly = id => `${img(id)}<g class="gd-flutter">${img('libellule-ailes')}</g>`;
  return `<g>${fly('libellule1')}<animateMotion dur="7s" repeatCount="indefinite" path="M232 182q8-6 14 0t-6 6t-8-6z"/></g>
    <g>${fly('libellule2')}<animateMotion dur="9s" repeatCount="indefinite" path="M150 170q10-4 16 2t-8 4t-8-6z"/></g>`;
}
const kite = () => `<path d="M88 44L44 200" stroke="#6b5b4b" stroke-width=".5" opacity=".6"/>${at(88, 40, `<g class="gd-sway">${img('cerfvolant')}</g>`)}`;
const crane = () => at(150, 72, `<g class="gd-bob">${img('grue')}<g class="gd-wing">${img('grue-aile')}</g></g>`);
const phoenix = () => `<g class="gd-float" style="animation-duration:6.5s">${img('phenix')}<g class="gd-wing">${img('phenix-aile')}</g></g>`;
const boat = () => at(163, 213, `<g class="gd-bob" style="animation-duration:9s">${img('barque')}</g>`);
const ducks = () => `<g class="gd-bob" style="animation-duration:11s">${img('canards')}</g>`;
function skyLanterns(lit) {
  const l = (x, y, k, d) => at(x, y, `<g class="gd-rise" style="--delay:${d}s">${lit ? '<circle cy="-1" r="11" fill="url(#gd-glow)"/>' : ''}${img('kongming')}${lit ? '<circle cy="2.4" r="1.5" fill="#fff3c4"/>' : ''}</g>`, k);
  return l(352, 86, 1, 0) + l(372, 64, 0.8, -2.6) + l(389, 88, 0.62, -5);
}

function fireflies(lit) {
  const r = rnd(42);
  let s = '';
  for (let i = 0; i < 10; i++) {
    const x = (60 + r() * 290).toFixed(1), y = (150 + r() * 70).toFixed(1), d = `--delay:-${(r() * 5).toFixed(1)}s`;
    s += lit
      ? `<circle class="gd-fly" cx="${x}" cy="${y}" r="3.6" fill="url(#gd-glow)" style="${d}"/><circle class="gd-fly" cx="${x}" cy="${y}" r="1.2" fill="#f7ef8a" style="${d}"/>`
      : `<circle class="gd-fly" cx="${x}" cy="${y}" r="1" fill="#c9b64a" style="${d}"/>`;
  }
  return s;
}

// Pétales au printemps, feuilles en automne, neige en hiver, étoiles la nuit
function particles(season, time) {
  const r = rnd(season.length * 31 + time.length);
  let s = '';
  if (time === 'nuit') {
    for (let i = 0; i < 18; i++) s += `<circle class="gd-star" cx="${(r() * 400).toFixed(1)}" cy="${(r() * 90).toFixed(1)}" r="${(0.5 + r() * 0.8).toFixed(2)}" fill="#fff" style="--delay:-${(r() * 4).toFixed(1)}s"/>`;
  }
  if (season === 'ete' && (time === 'nuit' || time === 'soir')) {
    for (let i = 0; i < 9; i++) s += `<circle class="gd-fly" cx="${(40 + r() * 320).toFixed(1)}" cy="${(150 + r() * 70).toFixed(1)}" r="1.4" fill="#f7ef8a" style="--delay:-${(r() * 5).toFixed(1)}s"/>`;
    return s;
  }
  const shape = {
    printemps: () => `<ellipse rx="2.2" ry="1.3" fill="${r() < 0.5 ? '#f4c3cc' : '#e98fa0'}" opacity=".85"/>`,
    automne: () => `<path d="M0-3q3 2 0 6q-3-4 0-6z" fill="${r() < 0.5 ? '#d39a50' : '#c8372d'}" opacity=".85"/>`,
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
  const cloud = (x, y, k) => at(x, y, `<g class="gd-cloud" style="--delay:-${k * 9}s">${img('nuage', `opacity="${time === 'nuit' ? 0.14 : 0.85}"`)}</g>`);
  const overlay = { nuit: '<rect width="400" height="240" fill="#121a3c" opacity=".46" pointer-events="none"/>', soir: '<rect width="400" height="240" fill="#e8743a" opacity=".1" pointer-events="none"/>', aube: '<rect width="400" height="240" fill="#f2a07a" opacity=".08" pointer-events="none"/>' }[time] || '';
  const glows = lit ? `
    ${has('lanterne') ? '<circle cx="96" cy="200" r="16" fill="url(#gd-glow)"/><rect x="93" y="197" width="6" height="6" fill="#ffd27a"/>' : ''}
    ${has('lampions') ? '<circle cx="251" cy="132" r="13" fill="url(#gd-glow)"/><circle cx="273" cy="132" r="13" fill="url(#gd-glow)"/>' : ''}` : '';
  const bg = id => img(id, 'pointer-events="none"');

  return `
  <svg class="garden-svg ${big ? 'big' : ''}" viewBox="0 0 400 240" role="img" aria-label="${tx('Le jardin du lettré, {moment}, en {saison}', { moment: TIME_FR[time], saison: SEASON_FR[season] })}">
    <defs>
      <radialGradient id="gd-glow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".85"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="400" height="240" fill="#f4ede2"/>
    ${bg(`ciel-${time}`)}
    ${el('arcenciel', img('arcenciel', `opacity="${time === 'nuit' ? 0.2 : 0.6}"`), tx('Arc-en-ciel'))}
    ${cloud(60, 24, 0)}${cloud(185, 16, 1)}${cloud(300, 64, 2)}
    ${el('dragon', `<g class="gd-float">${img('dragon')}</g>`, tx('Dragon'))}
    ${el('phenix', phoenix(), tx('Phénix'))}
    ${el('cerfvolant', kite(), tx('Cerf-volant'))}
    ${el('grue', crane(), tx('Grue'))}
    ${el('cerf', img('cerf'), tx('Cerf'))}
    ${el('pagode', img('pagode'), tx('Pagode'))}
    ${bg(`sol-${season}`)}
    ${el('portelune', img('portelune'), tx('Porte de lune'))}
    ${el('lions', img('lions'), tx('Lions gardiens'))}
    ${el('saule', img(spriteOf('saule', season)), tx('Saule pleureur'))}
    ${el('prunier', img(spriteOf('prunier', season)), tx('Prunier en fleurs'))}
    ${el('pies', img('pies'), tx('Pies porte-bonheur'))}
    ${el('pavillon', img('pavillon'), tx('Pavillon'))}
    ${el('chrysanthemes', img('chrysanthemes'), tx('Chrysanthèmes'))}
    ${el('lampions', img('lampions'), tx('Lanternes rouges'))}
    ${el('the', img('the'), tx('Service à thé'))}
    ${el('pierre', img('pierre'), tx('Pierre de lettré'))}
    ${el('carpes', koi(), tx('Carpes koï'))}
    ${el('lotus', img(spriteOf('lotus', season)), tx('Lotus'))}
    ${el('canards', ducks(), tx('Canards mandarins'))}
    ${el('tortue', img('tortue'), tx('Tortue'))}
    ${el('grenouille', img('grenouille'), tx('Grenouille'))}
    ${el('barque', boat(), tx('Barque de pêcheur'))}
    ${el('pont', img('pont'), tx('Petit pont'))}
    ${el('lanterne', img('lanterne'), tx('Lanterne de pierre'))}
    ${el('table', img('table'), tx('Table du lettré'))}
    ${el('palissade', img('palissade'), tx('Palissade de bambou'))}
    ${el('lapin', img('lapin'), tx('Lapin'))}
    ${el('bambou', img('bambou'), tx('Bambou'))}
    ${el('panda', img('panda'), tx('Panda'))}
    ${el('pin', img(spriteOf('pin', season)), tx('Pin'))}
    ${el('pivoines', img(spriteOf('pivoines', season)), tx('Pivoines'))}
    ${el('paon', img('paon'), tx('Paon'))}
    ${el('papillons', butterflies(), tx('Papillons'))}
    ${el('libellules', dragonflies(), tx('Libellules'))}
    ${overlay}${glows}
    ${el('kongming', skyLanterns(lit), tx('Lanternes célestes'))}
    ${el('lucioles', fireflies(lit), tx('Lucioles'))}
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
        <div><p class="eyebrow">${tx('园 · Mon jardin')}</p><b>${tx('Le jardin du lettré')}</b></div>
        <button class="chip" data-act="garden-open">${count} / ${GARDEN.length} ›</button>
      </div>
      <div class="garden">${gardenSVG()}<div class="garden-caption" aria-live="polite">${count ? `${art('doigt')} ${tx('Touchez un élément pour entendre son nom')}` : `${art('pousse')} ${tx('Votre jardin attend sa première plante')}`}</div></div>
      ${next ? `<div class="garden-next small">
        <span>${tx('Prochain :')} <b><span class="hz">${hz(next.el.hz)}</span> ${next.el.fr}</b> — ${next.hint}</span>
        <span class="bar"><i style="width:${Math.round((next.cur / next.n) * 100)}%"></i></span></div>`
        : `<p class="small ok-text">${tx('Votre jardin est complet. Magnifique !')}</p>`}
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
  earnCoins(coins, tx('Récolte du jardin'));
  return coins;
}

// Petit tableau d'un élément pour sa cellule : ses images peintes, cadrées au plus près
const THUMBS = {
  carpes: [['koi1'], ['koi2', 8, 9]], papillons: [['papillon1'], ['papillon2', 16, 7]], grue: [['grue'], ['grue-aile']], phenix: [['phenix'], ['phenix-aile']],
  libellules: [['libellule1'], ['libellule-ailes'], ['libellule2', 6, 11], ['libellule-ailes', 6, 11]], kongming: [['kongming'], ['kongming', 13, -7]],
};
function thumbHTML(e, season) {
  if (e.id === 'lucioles') {
    const dots = [[8, 14], [20, 8], [30, 18], [14, 24], [34, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="url(#gi-glow)"/><circle cx="${x}" cy="${y}" r="1.4" fill="#f2d24a"/>`).join('');
    return `<svg class="gi-art" viewBox="0 0 42 30" aria-hidden="true"><defs><radialGradient id="gi-glow"><stop offset="0" stop-color="#f2d24a" stop-opacity=".7"/><stop offset="1" stop-color="#f2d24a" stop-opacity="0"/></radialGradient></defs>${dots}</svg>`;
  }
  const parts = THUMBS[e.id] || [[spriteOf(e.id, season)]];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const imgs = parts.map(([id, dx = 0, dy = 0]) => {
    const [x, y, w, h] = SPRITES[id];
    x0 = Math.min(x0, x + dx); y0 = Math.min(y0, y + dy); x1 = Math.max(x1, x + dx + w); y1 = Math.max(y1, y + dy + h);
    const src = `art/jardin/${id}.webp`;
    return `<image href="${src}" xlink:href="${src}" x="${x + dx}" y="${y + dy}" width="${w}" height="${h}"/>`;
  }).join('');
  return `<svg class="gi-art" viewBox="${(x0 - 1).toFixed(1)} ${(y0 - 1).toFixed(1)} ${(x1 - x0 + 2).toFixed(1)} ${(y1 - y0 + 2).toFixed(1)}" aria-hidden="true">${imgs}</svg>`;
}

// Une cellule : l'élément peint, son nom (chinois, pinyin, français), puis le prix, le son ou ce qu'il reste à faire
function itemHTML(e, f, season) {
  const names = `<div class="gi-pic">${thumbHTML(e, season)}</div>
    <div class="gi-zh"><span class="hz">${hz(e.hz, e.py)}</span></div>
    <div class="gi-py">${pinyinHTML(e.py)}</div>
    <b class="gi-fr">${e.fr}</b>`;
  if (has(e.id)) return `<div class="garden-item">${names}<div class="gi-foot">${sayBtn(e.hz)}<span class="tag own">${tx('Planté')}</span></div></div>`;
  if (gardenReady(e, f)) {
    return `<div class="garden-item ready">${names}
      <button class="btn small gi-buy" data-act="shop-item" data-kind="garden" data-id="${e.id}">${tx('Planter')} · ${coinIcon()} ${e.price}</button></div>`;
  }
  const [type, n] = e.need;
  const cur = Math.min(f[type] || 0, n);
  return `<div class="garden-item locked">${names}
    <small class="gi-hint">${tx('Pour le débloquer : {cond}', { cond: HINTS[type](n) })}</small>
    <div class="gi-prog"><span class="bar"><i style="width:${Math.round((cur / n) * 100)}%"></i></span><small>${cur} / ${n}</small></div>
    <small class="gi-price">${coinIcon()} ${e.price}</small></div>`;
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
      <p class="eyebrow">${tx('文人园林 · Le jardin du lettré')}</p>
      <div class="garden-title"><h2>${tx('Mon jardin')} <span class="muted small">${mine.length} / ${GARDEN.length}</span></h2>
        <button class="music-btn ${musicOn() ? 'on' : ''}" data-act="garden-music" aria-pressed="${musicOn()}" aria-label="${tx('Musique du jardin')}">${musicIcon()}<span>${musicOn() ? tx('Musique') : tx('Sans musique')}</span></button></div>
      ${harvest ? `<div class="garden-harvest">${art('panier')}<span><b>${tx('Récolte du jour : +{n} pièces', { n: harvest })}</b><br><small>${tx('Votre jardin vous rapporte 2 pièces, plus 1 par élément planté, chaque jour où vous le visitez.')}</small></span></div>` : ''}
      <p class="small muted">${tx('Chaque élément se débloque en progressant, puis se plante avec des pièces. Le jardin vit avec l’heure et les saisons. En ce moment : {moment}, {saison}.', { moment: TIME_FR[time], saison: SEASON_FR[season] })}</p>
      <div class="garden big">${gardenSVG(true)}<div class="garden-caption" aria-live="polite">${mine.length ? `${art('doigt')} ${tx('Touchez un élément pour entendre son nom')}` : `${art('pousse')} ${tx('Votre jardin attend sa première plante')}`}</div></div>
      ${ready.length ? `<h3 class="section-title">${tx('À planter')} <span class="muted small">${ready.length}</span></h3>
        <div class="garden-list">${ready.map(e => itemHTML(e, f, season)).join('')}</div>` : ''}
      ${mine.length ? `<h3 class="section-title">${tx('Dans mon jardin')} <span class="muted small">${mine.length}</span></h3>
        <div class="garden-list">${mine.map(e => itemHTML(e, f, season)).join('')}</div>` : ''}
      ${locked.length ? `<details class="coll-more"><summary>${tx('À débloquer')} <small>${locked.length}</small></summary>
        <div class="garden-list">${locked.map(e => itemHTML(e, f, season)).join('')}</div></details>` : ''}
      <button class="btn small ghost" data-act="shop-open" data-rayon="jardin">${coinIcon()} ${tx('Rayon jardin de la boutique')}</button>
    </div>`);
  fresh = new Set();
}

// Note de musique (barrée quand la musique est coupée)
const musicIcon = () => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="17" cy="16" r="3" fill="currentColor"/>${musicOn() ? '' : '<path d="M3 3l18 18"/>'}</svg>`;

export const jardinActions = {
  'garden-open'() { openGarden(); },
  'garden-music'(el) {
    const on = gardenMusicToggle();
    el.classList.toggle('on', on);
    el.setAttribute('aria-pressed', on);
    el.innerHTML = `${musicIcon()}<span>${on ? tx('Musique') : tx('Sans musique')}</span>`;
  },
  'garden-tap'(node) {
    const e = GARDEN.find(x => x.id === node.dataset.id);
    if (!e) return;
    speak(e.hz);
    const box = node.closest('.garden')?.querySelector('.garden-caption');
    if (box) box.innerHTML = `<span class="hz">${hz(e.hz, e.py)}</span> ${pinyinHTML(e.py)} · <b>${e.fr}</b>`;
    node.classList.remove('gd-tap'); void node.getBoundingClientRect(); node.classList.add('gd-tap');
  },
};
