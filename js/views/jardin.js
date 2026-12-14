// Le jardin du lettré (文人园林) : un jardin chinois qui grandit avec les progrès,
// change avec l'heure (aube, jour, soir, nuit) et les saisons. Chaque élément se touche pour entendre son nom.
import { esc, hz, sayBtn, pinyinHTML, speak, openSheet, load, save, toast, art, rerender, icon } from '../core.js';
import { today, goalReached, isLessonDone } from '../store.js';
import { LESSONS } from '../data.js';
import { currentFete } from '../fetes.js';
import { unlockFacts, registerFact, earnBadge, earnCoins, coinIcon, onProgress } from '../game.js';
import { sfx, victory } from '../fx.js';
import { W, H, ZONE_CENTERS, at, DEFS, POND_CLIP, ITEMS, ORDER, drawItem, visitBubble, VOEUX, voeux, feteDecor, sky, far, hills, ground, overlay, glow, particles, bao, pontReflet } from '../jardin-dessins.js';
import { DECORS, decorLayer } from '../jardin-decors.js';
import { CITIES, cityThumb } from './carte.js';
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
  // Le ruisseau (4e zone) et ses alentours
  { id: 'orchidee', hz: '兰花', py: 'lan2 hua1', fr: tx('Orchidée'), need: ['words', 10], price: 50 },
  { id: 'pecher', hz: '桃花', py: 'tao2 hua1', fr: tx('Pêcher en fleurs'), need: ['streak', 5], price: 80 },
  { id: 'bonsai', hz: '盆景', py: 'pen2 jing3', fr: tx('Bonsaï'), need: ['traced', 10], price: 90 },
  { id: 'ginkgo', hz: '银杏', py: 'yin2 xing4', fr: tx('Ginkgo'), need: ['lessons', 5], price: 100 },
  { id: 'osmanthe', hz: '桂花', py: 'gui4 hua1', fr: tx('Osmanthe'), need: ['tones', 70], price: 110 },
  { id: 'glycine', hz: '紫藤', py: 'zi3 teng2', fr: tx('Glycine'), need: ['stories', 4], price: 120 },
  { id: 'erable', hz: '枫树', py: 'feng1 shu4', fr: tx('Érable'), need: ['words', 50], price: 140 },
  { id: 'encens', hz: '香炉', py: 'xiang1 lu2', fr: tx('Brûle-parfum'), need: ['fetes', 2], price: 150 },
  { id: 'balancoire', hz: '秋千', py: 'qiu1 qian1', fr: tx('Balançoire'), need: ['games', 6], price: 150 },
  { id: 'cage', hz: '鸟笼', py: 'niao3 long2', fr: tx('Cage à oiseaux'), need: ['friends', 2], price: 160 },
  { id: 'zigzag', hz: '九曲桥', py: 'jiu3 qu1 qiao2', fr: tx('Pont en zigzag'), need: ['lessons', 10], price: 180 },
  { id: 'louchuang', hz: '漏窗', py: 'lou4 chuang1', fr: tx('Mur à fenêtres ajourées'), need: ['brevets', 5], price: 200 },
  { id: 'cascade', hz: '瀑布', py: 'pu4 bu4', fr: tx('Cascade'), need: ['level', 18], price: 260 },
  { id: 'shuixie', hz: '水榭', py: 'shui3 xie4', fr: tx('Pavillon sur l’eau'), need: ['level', 22], price: 280 },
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
  checkAccords();
  if (gardenCount() === GARDEN.length) setTimeout(() => earnBadge('jardin'), 1400);
  return true;
}
const has = id => !!planted[id];

/* ---------- Heure et saison ---------- */

export function moment() {
  const q = new URLSearchParams(location.search);
  const h = new Date().getHours();
  const m = new Date().getMonth();
  const time = q.get('jardin') || (h >= 6 && h < 8 ? 'aube' : h >= 8 && h < 17 ? 'jour' : h >= 17 && h < 20 ? 'soir' : 'nuit');
  const season = q.get('saison') || (m >= 2 && m <= 4 ? 'printemps' : m >= 5 && m <= 7 ? 'ete' : m >= 8 && m <= 10 ? 'automne' : 'hiver');
  return { time, season };
}
/* ---------- Visiteurs : un animal de passage, attiré par un élément planté ---------- */

// Le toucher l'inscrit au carnet et fait entendre une petite phrase
const VISITORS = [
  { id: 'aigrette', hz: '白鹭', py: 'bai2 lu4', fr: tx('Aigrette'), need: 'lotus', zh: '白鹭站在水里。', zpy: 'bai2 lu4|zhan4|zai4|shui3 li5', sfr: tx('L’aigrette se tient dans l’eau.') },
  { id: 'martin', hz: '翠鸟', py: 'cui4 niao3', fr: tx('Martin-pêcheur'), need: 'carpes', zh: '翠鸟在看鱼。', zpy: 'cui4 niao3|zai4|kan4|yu2', sfr: tx('Le martin-pêcheur regarde les poissons.') },
  { id: 'ecureuil', hz: '松鼠', py: 'song1 shu3', fr: tx('Écureuil'), need: 'pin', zh: '松鼠喜欢吃松子。', zpy: 'song1 shu3|xi3 huan5|chi1|song1 zi3', sfr: tx('L’écureuil aime manger des pignons.') },
  { id: 'abeilles', hz: '蜜蜂', py: 'mi4 feng1', fr: tx('Abeilles'), need: 'pivoines', when: ['aube', 'jour'], seasons: ['printemps', 'ete'], zh: '蜜蜂在花上。', zpy: 'mi4 feng1|zai4|hua1|shang4', sfr: tx('Les abeilles sont sur les fleurs.') },
  { id: 'herisson', hz: '刺猬', py: 'ci4 wei5', fr: tx('Hérisson'), need: 'chrysanthemes', zh: '刺猬晚上出来。', zpy: 'ci4 wei5|wan3 shang5|chu1 lai2', sfr: tx('Le hérisson sort le soir.') },
  { id: 'chaton', hz: '小猫', py: 'xiao3 mao1', fr: tx('Chaton'), need: 'pavillon', zh: '小猫很可爱。', zpy: 'xiao3 mao1|hen3|ke3 ai4', sfr: tx('Le chaton est très mignon.') },
  { id: 'hibou', hz: '猫头鹰', py: 'mao1 tou2 ying1', fr: tx('Hibou'), need: 'pin', when: ['soir', 'nuit'], zh: '猫头鹰晚上不睡觉。', zpy: 'mao1 tou2 ying1|wan3 shang5|bu4|shui4 jiao4', sfr: tx('Le hibou ne dort pas la nuit.') },
  { id: 'renard', hz: '狐狸', py: 'hu2 li5', fr: tx('Renard'), need: 'portelune', zh: '狐狸很聪明。', zpy: 'hu2 li5|hen3|cong1 ming5', sfr: tx('Le renard est très malin.') },
];
const met = load('gardenVisitors', {}); // { visiteur: jour de la rencontre }
const visitorOk = ({ time, season }) => v => has(v.need) && (!v.when || v.when.includes(time)) && (!v.seasons || v.seasons.includes(season));
// Le visiteur de ce moment (jour + heure) : gardé tel quel jusqu'au moment suivant ; ceux pas encore rencontrés passent d'abord
function visitorNow(m) {
  const key = `${today()}|${m.time}`;
  const ok = VISITORS.filter(visitorOk(m));
  const kept = load('gardenVisit', {});
  if (kept.key === key) return ok.find(v => v.id === kept.id) || null;
  const unmet = ok.filter(v => !met[v.id]);
  const pool = unmet.length ? unmet : ok;
  const v = pool.length ? pool[today() % pool.length] : null;
  save('gardenVisit', { key, id: v?.id });
  return v;
}

/* ---------- Toucher un élément : son nom, puis « un + classificateur + nom » ---------- */

// Le classificateur de chaque élément (一棵竹子, 一对鸳鸯…), et ce qu'il compte
const MW = {
  棵: ['ke1', tx('arbres et plantes')], 条: ['tiao2', tx('choses longues et souples : poissons, bateaux, dragons, cascades')], 座: ['zuo4', tx('grandes constructions : ponts, pavillons, pagodes')],
  朵: ['duo3', tx('fleurs et nuages')], 枝: ['zhi1', tx('branches en fleurs')], 盏: ['zhan3', tx('lampes et lanternes')], 只: ['zhi1', tx('la plupart des animaux')],
  张: ['zhang1', tx('choses plates : tables, feuilles, lits')], 对: ['dui4', tx('une paire')], 盆: ['pen2', tx('ce qui pousse en pot')], 道: ['dao4', tx('ce qui forme une ligne ou un arc : portes, clôtures, arcs-en-ciel')],
  块: ['kuai4', tx('blocs et morceaux')], 套: ['tao4', tx('un ensemble, un service')], 架: ['jia4', tx('ce qui tient sur une armature')], 个: ['ge4', tx('le classificateur passe-partout')], 扇: ['shan4', tx('portes et fenêtres')],
};
const MW_OF = {
  bambou: '棵', carpes: '条', pont: '座', lotus: '朵', prunier: '枝', lanterne: '盏', papillons: '只', pavillon: '座', lampions: '盏', pin: '棵',
  cerfvolant: '只', table: '张', canards: '对', pagode: '座', grue: '只', panda: '只', kongming: '盏', pivoines: '朵', chrysanthemes: '盆', barque: '条',
  portelune: '道', pierre: '块', pies: '对', lions: '对', paon: '只', dragon: '条', phenix: '只', palissade: '道', grenouille: '只', libellules: '只',
  lapin: '只', saule: '棵', the: '套', lucioles: '只', cerf: '只', tortue: '只', arcenciel: '道', orchidee: '盆', pecher: '枝', bonsai: '盆',
  ginkgo: '棵', osmanthe: '棵', glycine: '架', erable: '棵', encens: '只', balancoire: '架', cage: '个', zigzag: '座', louchuang: '扇', cascade: '条', shuixie: '座',
};
// 一 se dit yí devant un 4e ton, yì devant les autres
function mwPhrase(e) {
  const m = MW_OF[e.id];
  const [py, what] = MW[m];
  return { zh: `一${m}${e.hz}`, py: `${py.endsWith('4') ? 'yi2' : 'yi4'} ${py}|${e.py}`, m, what };
}
const ANIMALS = new Set(['carpes', 'papillons', 'canards', 'grue', 'panda', 'pies', 'paon', 'dragon', 'phenix', 'grenouille', 'libellules', 'lapin', 'lucioles', 'cerf', 'tortue', 'cage']);

/* ---------- Arbre à vœux : un ruban par jour où l'objectif est atteint ---------- */

function goalDays() {
  let n = 0;
  for (let d = today(), end = today() - 400; d > end; d--) if (goalReached(d)) n++;
  return n;
}

/* ---------- Cherche dans le jardin (找一找) : retrouver 5 éléments d'après leur nom chinois ---------- */

let quest = null; // { ids, i, miss }
function questAsk(box) {
  const e = GARDEN.find(x => x.id === quest.ids[quest.i]);
  speak(`${e.hz}在哪里？`);
  box.innerHTML = `<b>找一找 ${quest.i + 1} / ${quest.ids.length}</b> · <span class="hz">${hz(`${e.hz}在哪里？`, `${e.py}|zai4|na3 li3`)}</span> ${sayBtn(`${e.hz}在哪里？`)}${quest.miss > 1 ? ` · ${e.fr}` : ''}`;
}
function questTap(e, node, box) {
  const want = quest.ids[quest.i];
  if (e.id !== want) {
    quest.miss++;
    sfx('ko');
    questAsk(box);
    box.insertAdjacentHTML('afterbegin', `<span class="ko-text">${tx('Non, ça c’est {nom}.', { nom: `${hz(e.hz)} ${e.fr}` })}</span> `);
    return;
  }
  sfx('ok');
  node.classList.remove('gd-tap'); void node.getBoundingClientRect(); node.classList.add('gd-tap');
  quest.i++; quest.miss = 0;
  if (quest.i < quest.ids.length) { questAsk(box); return; }
  quest = null;
  victory('petite');
  const first = load('gardenQuest', 0) !== today();
  if (first) { save('gardenQuest', today()); earnCoins(5, tx('Cherche dans le jardin')); }
  box.innerHTML = `<b>${tx('Bravo, tout est trouvé !')}</b>${first ? ` +5 ${coinIcon()}` : ''}`;
}

/* ---------- Accords du lettré : des éléments réunis forment une expression ou un poème ---------- */

const ACCORDS = [
  { id: 'sanyou', need: ['pin', 'bambou', 'prunier'], zh: '岁寒三友', py: 'sui4 han2|san1 you3', fr: tx('Les trois amis de l’hiver'), note: tx('Le pin et le bambou restent verts, le prunier fleurit dans la neige : ils disent la fidélité dans l’épreuve.') },
  { id: 'junzi', need: ['prunier', 'orchidee', 'bambou', 'chrysanthemes'], zh: '梅兰竹菊', py: 'mei2|lan2|zhu2|ju2', fr: tx('Les quatre gentilshommes'), note: tx('Prunier, orchidée, bambou et chrysanthème : une plante par saison, et les vertus du lettré. Les peintres s’y exercent depuis des siècles.') },
  { id: 'xishang', need: ['pies', 'prunier'], zh: '喜上眉梢', py: 'xi3|shang4|mei2 shao1', fr: tx('La joie monte aux sourcils'), note: tx('Une pie (喜鹊, l’oiseau de la joie) sur un prunier (梅 méi, comme 眉 « sourcil ») : un jeu de mots pour dire un grand bonheur.') },
  { id: 'longmen', need: ['carpes', 'cascade'], zh: '鱼跃龙门', py: 'yu2|yue4|long2 men2', fr: tx('La carpe saute la porte du dragon'), note: tx('Selon la légende, la carpe qui remonte la cascade devient dragon. On le dit de qui réussit à force d’efforts.') },
  { id: 'longfeng', need: ['dragon', 'phenix'], zh: '龙凤呈祥', py: 'long2|feng4|cheng2 xiang2', fr: tx('Le dragon et le phénix annoncent le bonheur'), note: tx('Le dragon et le phénix réunis : un vœu de bonheur, souvent offert aux jeunes mariés.') },
  { id: 'chunxiao', need: ['pies'], season: 'printemps', t: '春晓', zh: '春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。', py: 'chun1 mian2|bu4|jue2|xiao3|chu4 chu4|wen2|ti2 niao3|ye4 lai2|feng1 yu3|sheng1|hua1|luo4|zhi1|duo1 shao3', fr: tx('« Aube de printemps », poème de Meng Haoran'), note: tx('Au printemps, on dort sans voir venir l’aube ; partout chantent les oiseaux. Cette nuit, le vent et la pluie : combien de fleurs sont tombées ?') },
];
const found = load('gardenAccords', {}); // { accord: jour de la découverte }
// Note les accords réunis (le poème du printemps attend la saison) et les annonce une fois
function checkAccords() {
  const { season } = moment();
  const fresh = ACCORDS.filter(a => !found[a.id] && a.need.every(has) && (!a.season || a.season === season));
  if (!fresh.length) return;
  fresh.forEach(a => { found[a.id] = today(); });
  save('gardenAccords', found);
  setTimeout(() => toast(tx('Accord du lettré découvert : {nom} !', { nom: fresh.map(a => a.t || a.zh).join('、') })), 1600);
}
function accordHTML(a) {
  if (found[a.id]) {
    return `<div class="accord"><div class="accord-zh ${a.t ? 'poem' : ''}"><span class="hz">${hz(a.zh, a.py).replace(/。(?=.)/g, '。<br>')}</span></div><div class="accord-py">${pinyinHTML(a.py)}</div>
      <b>${a.fr}</b><p class="small">${a.note}</p><div class="accord-foot">${sayBtn(a.zh)}<span class="muted small">${a.need.map(id => esc(GARDEN.find(e => e.id === id).hz)).join(' · ')}</span></div></div>`;
  }
  const items = a.need.map(id => `<span class="${has(id) ? 'ok-text' : ''}">${label(id)}</span>`).join(' + ');
  return `<div class="accord locked"><div class="accord-zh"><span class="hz">${'？'.repeat((a.t || a.zh).length)}</span></div><small>${items}${a.season ? ` · ${tx('au printemps')}` : ''}</small></div>`;
}

const TIME_FR = { aube: tx('l’aube'), jour: tx('le jour'), soir: tx('le soir'), nuit: tx('la nuit') };
const SEASON_FR = { printemps: tx('printemps'), ete: tx('été'), automne: tx('automne'), hiver: tx('hiver') };

/* ---------- Dessin : un long rouleau en couleurs vives (voir js/jardin-dessins.js) ---------- */

const el = (id, body, label) => has(id)
  ? `<g class="gd-el ${fresh.has(id) ? 'gd-new' : ''}" data-act="garden-tap" data-id="${id}" role="button" aria-label="${esc(label)}">${body}</g>` : '';

// Les dégradés du jardin, posés une seule fois dans la page (les vignettes s'en servent aussi)
export function ensureDefs() {
  if (document.getElementById('gv-defs')) return;
  document.body.insertAdjacentHTML('beforeend', `<svg id="gv-defs" width="0" height="0" style="position:absolute" aria-hidden="true">${DEFS}<defs>${POND_CLIP}</defs></svg>`);
}
const label = id => GARDEN.find(e => e.id === id)?.fr || '';

// Décor : le paysage d'une ville finie dans la série (« lettre » = le jardin d'origine)
let decor = load('gardenDecor', 'lettre');
const decorOk = id => id === 'lettre' || (!!DECORS[id] && isLessonDone(id));
const curDecor = () => (decorOk(decor) ? decor : 'lettre');

const f2 = n => +n.toFixed(1);
function gardenSVG(band = false) {
  ensureDefs();
  const { time, season } = moment();
  const lit = time === 'nuit' || time === 'soir';
  const ctx = { season, time, lit };
  const item = id => el(id, drawItem(id, ctx), label(id));
  const flying = ORDER.filter(id => ITEMS[id].sky && id !== 'arcenciel' && id !== 'kongming').map(item).join('');
  const land = ORDER.filter(id => !ITEMS[id].sky && !ITEMS[id].water && id !== 'lucioles').map(item).join('');
  // Lueurs des lumières, posées au-dessus de la teinte du soir et de la nuit
  const fete = currentFete();
  const deco = fete && feteDecor(fete.id);
  const wish = `<g class="gd-el" data-act="garden-wish" role="button" aria-label="${tx('Arbre à vœux')}">${at(VOEUX.x, VOEUX.y, voeux(goalDays(), season))}</g>`;
  const v = visitorNow({ time, season });
  const visitor = v ? `<g class="gd-el" data-act="garden-visit" data-id="${v.id}" role="button" aria-label="${esc(v.fr)}">${drawItem(v.id, ctx)}${met[v.id] ? '' : visitBubble(v.id)}</g>` : '';
  const dec = decorLayer(curDecor(), season, time);
  const lights = lit ? ORDER.filter(id => has(id) && ITEMS[id].lights).flatMap(id => { const { x, y, k = 1, lights: pts } = ITEMS[id]; return pts.map(([lx, ly, r]) => glow(f2(x + lx * k), f2(y + ly * k), f2(r * k))); }).join('') : '';
  return `
  <svg class="garden-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tx('Le jardin du lettré, {moment}, en {saison}', { moment: TIME_FR[time], saison: SEASON_FR[season] })}">
    ${sky(time)}${item('arcenciel')}${far(season, dec)}${hills(season)}${flying}
    ${ground(season)}
    <g clip-path="url(#gv-bassin)">${has('pont') ? pontReflet() : ''}${item('carpes')}</g>
    ${wish}${land}${visitor}${bao(time)}${deco ? deco.body : ''}
    ${overlay(time)}${lights}${dec ? dec.glows.map(([x, y, r]) => glow(x, y, r)).join('') : ''}${deco && lit ? deco.glows.map(([x, y, r]) => glow(x, y, r)).join('') : ''}${item('kongming')}${item('lucioles')}
    ${band ? '' : `<g pointer-events="none">${particles(season, time)}</g>`}
  </svg>`;
}

// Le rouleau qu'on fait glisser ; dans la fiche, un bouton par zone
const ZONE_NAMES = [['竹林', tx('Bosquet')], ['池塘', tx('Étang')], ['亭子', tx('Pavillon')], ['小溪', tx('Ruisseau')]];
// La bande de l'Accueil garde son dessin (2 500 nœuds) tant que rien n'a changé : l'Accueil se réaffiche sans le refaire
let bandSvg = null, bandSig = '', nextSig = '';
const bandSignature = () => { const m = moment(), v = visitorNow(m); return JSON.stringify([planted, m, curDecor(), currentFete()?.id, v?.id, v && met[v.id], goalDays(), [...fresh], today()]); };
function gardenScrollHTML(count, where = 'fiche') {
  const band = where !== 'fiche';
  if (band) nextSig = bandSignature();
  const keep = band && bandSvg && nextSig === bandSig;
  return `<div class="garden ${band ? 'band' : 'big'}">
    <div class="garden-scroll" data-garden-scroll="${where}" ${keep ? 'data-keep="1"' : ''}>${keep ? '' : gardenSVG(band)}</div>
    ${where === 'fiche' ? `<div class="garden-zones">${ZONE_NAMES.map(([zh, fr], i) => `<button class="chip" data-act="garden-zone" data-z="${i}"><span class="hz">${zh}</span> ${fr}</button>`).join('')}</div>
      ${count >= 5 ? `<button class="btn small ghost garden-quest-btn" data-act="garden-quest"><span class="hz">找一找</span> ${tx('Cherche dans le jardin')}</button>` : ''}` : ''}
    <div class="garden-caption" aria-live="polite">${newVisitor() ? `${art('doigt')} ${tx('Un visiteur est dans le jardin : touchez-le !')}` : count ? `${art('doigt')} ${tx('Touchez un élément pour entendre son nom')}` : `${art('pousse')} ${tx('Votre jardin attend sa première plante')}`}</div></div>`;
}
const newVisitor = () => { const v = visitorNow(moment()); return v && !met[v.id]; };
// Choix du décor : le jardin d'origine, puis une ville par unité finie (cadenas sur les autres)
function decorPickerHTML() {
  const cur = curDecor();
  const n = CITIES.filter(c => decorOk(c[0])).length;
  const chips = [['lettre', '园', tx('Le lettré')], ...CITIES.map(c => [c[0], c[1], c[3]])].map(([id, zh, name]) => {
    const ok = decorOk(id);
    return `<button class="decor-chip ${id === cur ? 'on' : ''} ${ok ? '' : 'locked'}" data-act="garden-decor" data-id="${id}" aria-pressed="${id === cur}">
      <span class="decor-img" ${id === 'lettre' ? '' : `style="${cityThumb(id)}"`}>${id === 'lettre' ? art('jardin') : ''}${ok ? '' : icon('lock')}</span><span class="hz">${zh}</span><small>${name}</small></button>`;
  }).join('');
  return `<h3 class="section-title">${tx('Décor du jardin')} <span class="muted small">${n + 1} / ${CITIES.length + 1}</span></h3>
    <p class="small muted">${tx('Chaque ville finie dans la série offre son paysage au fond du jardin.')}</p>
    <div class="decor-row">${chips}</div>`;
}

// Fait glisser le rouleau jusqu'à une zone (0 bosquet, 1 étang, 2 pavillon), centrée
function scrollToZone(box, z, smooth = false) {
  if (!box) return;
  const k = box.scrollWidth / W;
  box.scrollTo({ left: Math.max(0, ZONE_CENTERS[z] * k - box.clientWidth / 2), behavior: smooth ? 'smooth' : 'auto' });
}
// Après l'affichage : on retrouve l'endroit où l'on s'était arrêté (l'étang la première fois)
const lastLeft = {};
export function initGardenScroll(root = document) {
  root.querySelectorAll('[data-garden-scroll]').forEach(box => {
    if (box.dataset.ready) return;
    box.dataset.ready = '1';
    const key = box.dataset.gardenScroll;
    if (key === 'accueil') { if (box.dataset.keep) box.appendChild(bandSvg); else { bandSvg = box.firstElementChild; bandSig = nextSig; } }
    if (lastLeft[key] != null) box.scrollLeft = lastLeft[key]; else if (!key.startsWith('village')) scrollToZone(box, 1); // le village et son marché de nuit partent du début
    box.addEventListener('scroll', () => { lastLeft[key] = box.scrollLeft; }, { passive: true });
  });
}

/* ---------- Bande de l'Accueil et fiche complète ---------- */

// Récolte du jour : 2 pièces + 1 par élément planté (40 au plus), une fois par jour
const harvestAmount = () => Math.min(40, 2 + gardenCount());
const harvestReady = () => gardenCount() > 0 && load('gardenHarvest', 0) !== today();
export function harvestOfDay() {
  if (!harvestReady()) return 0;
  save('gardenHarvest', today());
  const coins = harvestAmount();
  earnCoins(coins, tx('Récolte du jardin'));
  return coins;
}

// Le jardin sur l'Accueil : une bande à faire glisser, la récolte du jour et ce qui attend d'être planté
export function gardenBandHTML() {
  const f = refresh();
  const count = gardenCount();
  const ready = GARDEN.filter(e => !has(e.id) && gardenReady(e, f)).length;
  const action = harvestReady()
    ? `<button class="btn small garden-harvest-btn" data-act="garden-harvest">${tx('Récolter')} +${harvestAmount()} ${coinIcon()}</button>`
    : ready ? `<button class="chip garden-alert" data-act="garden-open"><i class="dot"></i>${tx('{n} à planter', { n: ready })}</button>`
    : `<button class="chip" data-act="garden-open">${tx('Ouvrir')} ›</button>`;
  const html = `
    <div class="card garden-card">
      <div class="garden-head">
        <button class="garden-name" data-act="garden-open"><b><span class="hz">园</span> ${tx('Mon jardin')}</b> <small class="muted">${count} / ${GARDEN.length}</small></button>
        ${action}
      </div>
      ${gardenScrollHTML(count, 'accueil')}
    </div>`;
  fresh = new Set();
  return html;
}

// Petit tableau d'un élément pour sa cellule : son dessin, cadré au plus près
function thumbHTML(e, season) {
  ensureDefs();
  const [x, y, w, h] = ITEMS[e.id].box;
  return `<svg class="gi-art" viewBox="${x} ${y} ${w} ${h}" aria-hidden="true">${drawItem(e.id, { season, time: 'jour', lit: false, thumb: true })}</svg>`;
}

// Une page du carnet : le visiteur rencontré (nom, phrase, son), ou son ombre et ce qui l'attire
function visitorCardHTML(v, season) {
  const pic = `<div class="gi-pic">${thumbHTML(v, season)}</div>`;
  if (met[v.id]) {
    return `<div class="garden-item">${pic}<div class="gi-zh"><span class="hz">${hz(v.hz, v.py)}</span></div><div class="gi-py">${pinyinHTML(v.py)}</div><b class="gi-fr">${v.fr}</b>
      <small class="gi-hint"><span class="hz">${hz(v.zh, v.zpy)}</span><br>${v.sfr}</small><div class="gi-foot">${sayBtn(v.zh)}</div></div>`;
  }
  const when = v.seasons ? tx('le jour, au printemps et en été') : v.when ? tx('le soir et la nuit') : '';
  return `<div class="garden-item locked visitor-unknown">${pic}<div class="gi-zh"><span class="hz">？</span></div>
    <small class="gi-hint">${tx('Attiré par : {el}', { el: label(v.need) })}${when ? ` · ${when}` : ''}</small></div>`;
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
  quest = null;
  const f = refresh();
  checkAccords();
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
      ${currentFete() ? `<p class="small">${art(currentFete().e)} ${tx('Le jardin est décoré pour la fête : {fete}.', { fete: `${hz(currentFete().hz)} ${esc(currentFete().fr)}` })}</p>` : ''}
      ${gardenScrollHTML(mine.length)}
      ${decorPickerHTML()}
      ${ready.length ? `<h3 class="section-title">${tx('À planter')} <span class="muted small">${ready.length}</span></h3>
        <div class="garden-list">${ready.map(e => itemHTML(e, f, season)).join('')}</div>` : ''}
      ${mine.length ? `<h3 class="section-title">${tx('Dans mon jardin')} <span class="muted small">${mine.length}</span></h3>
        <div class="garden-list">${mine.map(e => itemHTML(e, f, season)).join('')}</div>` : ''}
      <h3 class="section-title">${tx('Carnet des visiteurs')} <span class="muted small">${VISITORS.filter(v => met[v.id]).length} / ${VISITORS.length}</span></h3>
      <p class="small muted">${tx('Chaque jour, un animal passe dans le jardin, attiré par ce que vous avez planté. Touchez-le pour l’inscrire au carnet.')}</p>
      <div class="garden-list">${VISITORS.map(v => visitorCardHTML(v, season)).join('')}</div>
      <h3 class="section-title">${tx('Accords du lettré')} <span class="muted small">${ACCORDS.filter(a => found[a.id]).length} / ${ACCORDS.length}</span></h3>
      <p class="small muted">${tx('Réunies dans le jardin, certaines plantes et certains animaux forment une expression ou un poème célèbres.')}</p>
      <div class="accords">${ACCORDS.map(accordHTML).join('')}</div>
      ${locked.length ? `<details class="coll-more"><summary>${tx('À débloquer')} <small>${locked.length}</small></summary>
        <div class="garden-list">${locked.map(e => itemHTML(e, f, season)).join('')}</div></details>` : ''}
      <button class="btn small ghost" data-act="shop-open" data-rayon="jardin">${coinIcon()} ${tx('Rayon jardin de la boutique')}</button>
    </div>`);
  initGardenScroll();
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
  'garden-harvest'() {
    const n = harvestOfDay();
    if (n) { sfx('coin'); toast(tx('Récolte du jardin : +{n} pièces', { n })); }
    rerender();
  },
  'garden-decor'(btn) {
    const id = btn.dataset.id;
    if (!decorOk(id)) { toast(tx('Finissez l’unité {n} de la série pour débloquer ce décor.', { n: LESSONS.findIndex(l => l.id === id) + 1 })); return; }
    decor = id;
    save('gardenDecor', id);
    const box = btn.closest('.sheet-list')?.querySelector('[data-garden-scroll="fiche"]');
    if (box) { const left = box.scrollLeft; box.innerHTML = gardenSVG(); box.scrollLeft = left; }
    btn.parentElement.querySelectorAll('.decor-chip').forEach(b => { b.classList.toggle('on', b === btn); b.setAttribute('aria-pressed', b === btn); });
  },
  'garden-zone'(btn) { scrollToZone(btn.closest('.garden')?.querySelector('[data-garden-scroll]'), +btn.dataset.z, true); },
  'garden-visit'(node) {
    const v = VISITORS.find(x => x.id === node.dataset.id);
    if (!v) return;
    speak(v.zh);
    if (!met[v.id]) {
      met[v.id] = today();
      save('gardenVisitors', met);
      node.querySelector('.gd-ask')?.remove();
      sfx('chime');
      toast(tx('Nouveau dans le carnet des visiteurs : {nom}', { nom: `${v.hz} ${v.fr}` }));
    }
    const box = node.closest('.garden')?.querySelector('.garden-caption');
    if (box) box.innerHTML = `<span class="hz">${hz(v.hz, v.py)}</span> <b>${v.fr}</b> · <span class="hz">${hz(v.zh, v.zpy)}</span> ${v.sfr}`;
    node.classList.remove('gd-tap'); void node.getBoundingClientRect(); node.classList.add('gd-tap');
  },
  'garden-tap'(node) {
    const e = GARDEN.find(x => x.id === node.dataset.id);
    if (!e) return;
    const box = node.closest('.garden')?.querySelector('.garden-caption');
    if (quest && box && node.closest('.garden.big')) { questTap(e, node, box); return; }
    // 1er toucher : le nom ; toucher encore : « un + classificateur + nom »
    const again = box?.dataset.last === e.id;
    if (box) box.dataset.last = again ? '' : e.id;
    if (again) {
      const p = mwPhrase(e);
      speak(p.zh);
      box.innerHTML = `<span class="hz">${hz(p.zh, p.py)}</span> ${pinyinHTML(p.py)} · <span class="hz">${hz(p.m)}</span> : ${p.what}`;
    } else {
      speak(e.hz);
      if (box) box.innerHTML = `<span class="hz">${hz(e.hz, e.py)}</span> ${pinyinHTML(e.py)} · <b>${e.fr}</b> <small class="muted">· ${tx('touchez encore')}</small>`;
    }
    const anim = ANIMALS.has(e.id) ? 'gd-hop' : 'gd-tap';
    node.classList.remove('gd-tap', 'gd-hop'); void node.getBoundingClientRect(); node.classList.add(anim);
  },
  'garden-wish'(node) {
    const n = goalDays();
    speak('许愿树');
    const box = node.closest('.garden')?.querySelector('.garden-caption');
    if (box) box.innerHTML = `<span class="hz">${hz('许愿树', 'xu3 yuan4 shu4')}</span> ${pinyinHTML('xu3 yuan4 shu4')} · <b>${tx('Arbre à vœux')}</b> : ${tx('un ruban rouge par jour où vous atteignez votre objectif ({n} pour l’instant).', { n })}`;
    node.classList.remove('gd-tap'); void node.getBoundingClientRect(); node.classList.add('gd-tap');
  },
  'garden-quest'(btn) {
    const mine = GARDEN.filter(e => has(e.id)).map(e => e.id);
    const ids = [];
    while (ids.length < 5 && ids.length < mine.length) { const id = mine[Math.floor(Math.random() * mine.length)]; if (!ids.includes(id)) ids.push(id); }
    quest = { ids, i: 0, miss: 0 };
    const box = btn.closest('.garden')?.querySelector('.garden-caption');
    if (box) { questAsk(box); box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  },
};
