// Le jardin du lettré (文人园林) : un jardin chinois qui grandit avec les progrès,
// change avec l'heure (aube, jour, soir, nuit) et les saisons. Chaque élément se touche pour entendre son nom.
import { esc, hz, sayBtn, pinyinHTML, speak, openSheet, load, save, toast, art, rerender, icon, state, closeSheet, shareImage, glide } from '../core.js';
import { today, goalReached, isLessonDone, dueWords } from '../store.js';
import { startReview } from './mots.js';
import { LESSONS } from '../data.js';
import { currentFete, nouvelAn } from '../fetes.js';
import { unlockFacts, registerFact, earnBadge, earnCoins, coinIcon, onProgress } from '../game.js';
import { sfx, victory } from '../fx.js';
import { meteoVivante } from '../particules.js';
import { W, H, Y0, Y1, baoPromene, cielHaut, premierPlan, branches, carteFond, ZONE_CENTERS, at, DEFS, POND_CLIP, ITEMS, ORDER, drawItem, ombrePortee, passant, oiseauPose, MOINEAU, scintille, visitBubble, VOEUX, voeux, feteDecor, sky, far, hills, ground, voile, glow, particles, meteo, reflets, plante, lumiere, brumeLoin, bao, pontReflet, anchorOf, kindOf, placeOk, depth, FIXES, editGrid, casesSVG, EAUX, repasCarpes, sautCarpe, seposent, ombresNuages, feuillesSol, vapeurs } from '../jardin-dessins.js';
import { incruste } from '../hd.js';
import { DECORS, decorLayer } from '../jardin-decors.js';
import { CITIES, cityThumb } from './carte.js';
import { musicOn, gardenMusicToggle } from '../musique.js';
import { surveille } from '../fluide.js';
import { plongeon, grains } from '../ambiance.js'; // sons d'ambiance du jardin et du village
import { tx, dateText, DAY_LONG } from '../i18n.js';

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
  // Encore plus de trouvailles
  { id: 'hirondelles', hz: '燕子', py: 'yan4 zi5', fr: tx('Hirondelles'), need: ['streak', 4], price: 60 },
  { id: 'camelia', hz: '山茶花', py: 'shan1 cha2 hua1', fr: tx('Camélia'), need: ['words', 25], price: 70 },
  { id: 'guqin', hz: '古琴', py: 'gu3 qin2', fr: tx('Cithare guqin'), need: ['scrolls', 1], price: 120 },
  { id: 'tambour', hz: '战鼓', py: 'zhan4 gu3', fr: tx('Tambour de fête'), need: ['fetes', 1], price: 90 },
  { id: 'ombrelle', hz: '油纸伞', py: 'you2 zhi3 san3', fr: tx('Ombrelle de papier huilé'), need: ['stories', 1], price: 60 },
  { id: 'jarre', hz: '陶罐', py: 'tao2 guan4', fr: tx('Jarre de céramique'), need: ['lessons', 4], price: 70 },
  { id: 'gong', hz: '铜锣', py: 'tong2 luo2', fr: tx('Gong de bronze'), need: ['scenes', 2], price: 100 },
  { id: 'puits', hz: '水井', py: 'shui3 jing3', fr: tx('Puits de pierre'), need: ['lessons', 7], price: 110 },
  { id: 'epouvantail', hz: '稻草人', py: 'dao4 cao3 ren2', fr: tx('Épouvantail'), need: ['games', 2], price: 80 },
  { id: 'cerisier', hz: '樱花树', py: 'ying1 hua1 shu4', fr: tx('Cerisier en fleurs'), need: ['words', 60], price: 150 },
  { id: 'narcisses', hz: '水仙', py: 'shui3 xian1', fr: tx('Narcisses'), need: ['tones', 30], price: 60 },
  { id: 'singe', hz: '猴子', py: 'hou2 zi5', fr: tx('Singe'), need: ['stories', 5], price: 130 },
  { id: 'bocal', hz: '金鱼缸', py: 'jin1 yu2 gang1', fr: tx('Bocal de poissons rouges'), need: ['tones', 60], price: 90 },
  { id: 'crapaud', hz: '金蟾', py: 'jin1 chan2', fr: tx('Crapaud porte-bonheur'), need: ['streak', 12], price: 170 },
  { id: 'cloche', hz: '铜钟', py: 'tong2 zhong1', fr: tx('Cloche de bronze'), need: ['brevets', 2], price: 160 },
  { id: 'buffle', hz: '水牛', py: 'shui3 niu2', fr: tx('Buffle d’eau'), need: ['level', 12], price: 190 },
  { id: 'paifang', hz: '牌坊', py: 'pai2 fang1', fr: tx('Arche porte-bonheur'), need: ['lessons', 14], price: 240 },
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
  games: n => tx('essayez {n} mini-jeux', { n }),
  stories: n => tx('lisez {n} histoires', { n }),
  friends: n => tx('ajoutez {n} ami (Profil › Amis)|ajoutez {n} amis (Profil › Amis)', { n }),
  fetes: n => tx('terminez {n} événement de fête chinoise|terminez {n} événements de fête chinoise', { n }),
  garden: n => tx('plantez {n} éléments dans votre jardin', { n }),
};
export const gardenHint = e => HINTS[e.need[0]](e.need[1]);

const planted = load('garden', {}); // { élément: jour où il est apparu }
// Exemplaires achetés en plus ({ élément: [jour d'achat du 2e, du 3e] }) et exemplaires rangés dans la réserve ('lanterne', 'lanterne~2'…)
const copies = load('gardenCopies', {});
let reserve = load('gardenReserve', []);
export const MAX_EX = 3; // exemplaires au plus d'un même élément
const baseOf = k => k.split('~')[0];
const keysOf = id => (planted[id] ? [id, ...(copies[id] || []).map((_, i) => `${id}~${i + 2}`)] : []);
// Les exemplaires posés dans le jardin (le service à thé suit sa table)
const posees = id => keysOf(id).filter(k => !reserve.includes(k) && !(k === 'the' && reserve.includes('table')));
const posePart = () => GARDEN.flatMap(e => posees(e.id));
export const gardenCopies = id => keysOf(id).length;
export const gardenCopiable = id => !!planted[id] && !FIXES.has(id) && keysOf(id).length < MAX_EX;
export const gardenInReserve = id => reserve.some(k => baseOf(k) === id);
const saveReserve = () => save('gardenReserve', reserve);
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
  if (FIXES.has(id)) fresh.add(id);
  else { reserve.push(id); saveReserve(); }
  checkAccords();
  if (gardenCount() === GARDEN.length) setTimeout(() => earnBadge('jardin'), 1400);
  return true;
}
const has = id => !!planted[id];
// Un exemplaire de plus, rangé dans la réserve
export function buyGardenCopy(id) {
  if (!gardenCopiable(id)) return false;
  (copies[id] ||= []).push(today());
  save('gardenCopies', copies);
  reserve.push(`${id}~${copies[id].length + 1}`);
  saveReserve();
  return true;
}

/* ---------- Heure et saison ---------- */

export function moment() {
  const q = new URLSearchParams(location.search);
  const h = new Date().getHours();
  const m = new Date().getMonth();
  const time = q.get('jardin') || (h >= 6 && h < 8 ? 'aube' : h >= 8 && h < 17 ? 'jour' : h >= 17 && h < 20 ? 'soir' : 'nuit');
  const season = q.get('saison') || (m >= 2 && m <= 4 ? 'printemps' : m >= 5 && m <= 7 ? 'ete' : m >= 8 && m <= 10 ? 'automne' : 'hiver');
  const pluie = ((today() * 9301 + 49297) % 233280) % 6 === 0; // un jour sur six environ, le même toute la journée
  return { time, season, weather: q.get('meteo') || (season !== 'hiver' && pluie ? 'pluie' : 'clair') };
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
const visitorOk = ({ time, season }) => v => posees(v.need).length > 0 && (!v.when || v.when.includes(time)) && (!v.seasons || v.seasons.includes(season));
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

const VOLENT = new Set(['grue', 'pies', 'phenix', 'dragon', 'papillons', 'libellules', 'lucioles']);
const REACTIONS = ['gd-tap', 'gd-hop', 'gd-envol', 'gd-frisson', 'gd-plonge'];
const GERBE = { printemps: ['#ffc2d8', '#ff8fb8'], ete: ['#7cc46a', '#b4e07e'], automne: ['#f0a43a', '#e0502e'], hiver: ['#fff', '#dcebff'] };
// Toucher : l'oiseau s'envole un instant, l'animal sautille, la plante frissonne et perd quelques pétales, l'eau fait des ronds
function reagit(node, id) {
  const anim = id === 'grenouille' ? 'gd-plonge' : VOLENT.has(id) ? 'gd-envol' : ANIMALS.has(id) ? 'gd-hop' : plante(id) ? 'gd-frisson' : 'gd-tap';
  node.classList.remove(...REACTIONS); void node.getBoundingClientRect(); node.classList.add(anim);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const b = node.getBBox(), cx = f2(b.x + b.width / 2);
  let s = '';
  if (anim === 'gd-frisson') for (let i = 0; i < 7; i++) s += `<ellipse class="gd-gerbe" cx="${cx}" cy="${f2(b.y + b.height * 0.35)}" rx="2" ry="1.2" fill="${GERBE[moment().season][i % 2]}" style="--dx:${f2((Math.random() - 0.5) * 50)}px;--dy:${f2(10 + Math.random() * 30)}px"/>`;
  // Ronds là où elle entre dans l'eau, puis là où elle remonte (cachés tant qu'ils n'ont pas commencé)
  if (anim === 'gd-plonge') plongeon();
  if (anim === 'gd-plonge') for (const [dx, t] of [[16, 1.05], [16, 1.4], [0, 2.75]]) s += `<ellipse class="gd-onde" cx="${f2(cx + dx)}" cy="${f2(b.y + b.height * 0.85)}" rx="8" ry="2.4" fill="none" stroke="#eef6ff" stroke-width=".8" opacity="0" style="--delay:${t}s;animation-iteration-count:1;animation-fill-mode:forwards"/>`;
  else if (kindOf(id) === 'eau') for (let i = 0; i < 2; i++) s += `<ellipse class="gd-onde" cx="${cx}" cy="${f2(b.y + b.height * 0.85)}" rx="8" ry="2.4" fill="none" stroke="#eef6ff" stroke-width=".8" style="--delay:${i * 0.35}s;animation-iteration-count:1"/>`;
  if (!s) return;
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('pointer-events', 'none');
  g.innerHTML = s;
  node.appendChild(g);
  setTimeout(() => { g.remove(); if (anim === 'gd-plonge') node.classList.remove(anim); }, anim === 'gd-plonge' ? 5300 : 1400);
}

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
// Où l'on a déplacé les éléments (mode « Aménager ») : { élément: [x, y] du point d'appui }
let pos = load('gardenPos', {});
// Une plante pousse : 80 % de sa taille le jour où on l'achète, adulte au bout d'un mois
const dayOf = k => { const [id, n] = k.split('~'); return n ? copies[id]?.[n - 2] : planted[id]; };
const pousse = k => (plante(baseOf(k)) && dayOf(k) ? Math.min(1, 0.8 + 0.2 * Math.max(0, today() - dayOf(k)) / 30) : 1);
// Ce qui amène un exemplaire en (x, y), à l'échelle de la perspective et de sa pousse
const taille = (k, y, g = pousse(k)) => { const id = baseOf(k); return +((kindOf(id) === 'ciel' ? 1 : depth(y) / depth(anchorOf(id)[1])) * g).toFixed(2); };
const moveT = (k, x, y, g) => { const [ox, oy] = anchorOf(baseOf(k)); return `translate(${f2(x)} ${f2(y)}) scale(${taille(k, y, g)}) translate(${-ox} ${-oy})`; };
// La place d'un exemplaire : sa profondeur (pour l'ordre de dessin) et sa transformation (chez un ami : sans la pousse)
function placed(k, P = pos) {
  const key = k === 'the' ? 'table' : k, [ox, oy] = anchorOf(baseOf(key)), g = P === pos ? pousse(key) : 1;
  const [nx, ny] = P[key] || [ox, oy];
  const t = P[key] || g !== 1 ? moveT(key, nx, ny, g) : '', s = t ? taille(key, ny, g) : 1;
  return { y: ny + (k === 'the' ? 0.1 : 0), t, pt: (x, y) => [nx + (x - ox) * s, ny + (y - oy) * s, s] }; // pt : où tombe un point du dessin
}
const wrapT = (t, body) => (t ? `<g transform="${t}">${body}</g>` : body);

// Des mots à réviser : les carpes font des bulles à la surface de l'étang
// Flaques sur la terre les jours de pluie : [x, y, rx, ry]
const FLAQUES_J = [[300, 230, 26, 3.6], [905, 222, 30, 4], [1250, 230, 24, 3.4]];
let rendus = 0; // chaque dessin a ses propres id (la bande de l'Accueil et la fiche peuvent être là ensemble)
const BULLES = `<g class="gd-bulles" pointer-events="none" fill="none" stroke="#e8f6ff" stroke-width=".8">${[[588, 200, 2.2, 0], [622, 206, 1.6, 1.4], [604, 194, 1.9, 2.6], [640, 212, 1.4, 0.7]].map(([x, y, r, d]) => `<circle class="gd-bulle" cx="${x}" cy="${y}" r="${r}" style="--delay:${d}s"/>`).join('')}</g>`;
// Le rouleau. view : le jardin d'un ami ({ ids, pos, decor }), à regarder seulement
function gardenSVG(band = false, view = null) {
  ensureDefs();
  const { time, season, weather } = moment();
  const lit = time === 'nuit' || time === 'soir';
  const ctx = { season, time, lit };
  const own = !view, uid = ++rendus, idDe = k => `gd-k${uid}-${k.replace('~', '-')}`;
  // Les exemplaires posés dans le jardin (chez un ami : ceux qu'il a posés)
  const keys = own ? posees : id => (view.ids.includes(id) ? [id] : []).concat((view.copies || []).filter(k => baseOf(k) === id));
  const hasIt = id => keys(id).length > 0;
  const P = own ? pos : view.pos;
  // Chaque exemplaire, dans son enveloppe déplaçable (le toucher dit son nom)
  const item = k => {
    const id = baseOf(k);
    const body = `<g class="gd-el ${own && fresh.has(k) ? 'gd-new' : ''}" data-act="garden-tap" data-id="${id}" role="button" aria-label="${esc(label(id))}">${drawItem(id, ctx)}</g>`;
    if (FIXES.has(id) && id !== 'the') return body;
    const { t } = placed(k, P);
    return `<g class="gd-mv" id="${idDe(k)}" data-mv="${k === 'the' ? 'table' : k}"${t ? ` transform="${t}"` : ''}>${body}</g>`;
  };
  // Reflets dans l'eau de ce qui se tient au bord : chaque élément retourné autour de son pied (le pont a le sien)
  const bord = ORDER.filter(id => !FIXES.has(id) && ['terre', 'rive'].includes(kindOf(id))).flatMap(id => keys(id)).map(k => [k, ...(P[k] || anchorOf(baseOf(k)))]);
  const refletsDe = test => bord.filter(([, x, y]) => test(x, y)).map(([k, , y]) => `<use href="#${idDe(k)}" transform="translate(0 ${f2(2 * y)}) scale(1 -1)"/>`).join('');
  const refletsEtang = refletsDe((x, y) => EAUX.some(([cx, cy, rx, ry]) => Math.abs(x - cx) < rx * 0.9 && y > cy - ry - 26 && y < cy + ry * 0.5));
  const flaques = weather !== 'pluie' ? '' : `<g pointer-events="none" aria-hidden="true">${FLAQUES_J.map(([x, y, rx, ry], i) => `<clipPath id="gd-fl${uid}-${i}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/></clipPath>
    <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#bcd2e4" opacity=".8"/><g clip-path="url(#gd-fl${uid}-${i})" opacity=".45">${refletsDe((kx, ky) => Math.abs(kx - x) < rx + 30 && ky > y - 40 && ky < y + 2)}</g>
    ${[-9, 8].map((dx, j) => `<ellipse class="gd-onde" cx="${x + dx}" cy="${y}" rx="4" ry="1.2" fill="none" stroke="#fff" stroke-width=".6" style="--delay:-${f2(i * 0.7 + j * 1.3)}s"/>`).join('')}<ellipse cx="${x - 5}" cy="${y - 1}" rx="${f2(rx * 0.5)}" ry="${f2(ry * 0.35)}" fill="#fff" opacity=".35"/>`).join('')}</g>`;
  const items = id => keys(id).map(item).join('');
  const surCarpes = body => keys('carpes').map(k => wrapT(placed(k, P).t, body)).join('');
  const flying = ORDER.filter(id => ITEMS[id].sky && id !== 'arcenciel' && id !== 'kongming').map(items).join('');
  // Au sol : du fond vers l'avant selon la profondeur ; la cascade d'abord, ce qui vole à la fin
  const fete = currentFete();
  const pret = nouvelAn()?.prepare, deco = (fete && feteDecor(fete.id)) || (pret && feteDecor('nouvelan', pret)); // le Nouvel An se prépare un mois avant
  const v = own ? visitorNow({ time, season }) : null;
  const ground2 = ORDER.filter(id => !ITEMS[id].sky && !ITEMS[id].water && id !== 'lucioles' && id !== 'cascade' && kindOf(id) !== 'air')
    .flatMap(id => keys(id).map(k => [placed(k, P).y, item(k)]));
  // Les ombres portées, sous tout ce qui se tient au sol ; elles suivent l'élément qu'on déplace
  const ombres = ORDER.flatMap(id => keys(id).map(k => { const { t, pt } = placed(k, P), o = ombrePortee(id, pt(...anchorOf(id))[0], time, weather); return o && `<g data-mv="${k}"${t ? ` transform="${t}"` : ''}>${o}</g>`; })).join('');
  if (own) ground2.push([VOEUX.y, `<g class="gd-el" data-act="garden-wish" role="button" aria-label="${tx('Arbre à vœux')}">${at(VOEUX.x, VOEUX.y, voeux(goalDays(), season))}</g>`]);
  if (v) ground2.push([ITEMS[v.id].y + 0.2, `<g class="gd-el" data-act="garden-visit" data-id="${v.id}" role="button" aria-label="${esc(v.fr)}">${drawItem(v.id, ctx)}${met[v.id] ? '' : visitBubble(v.id)}</g>`]);
  // Le jour d'une fête, Bao se promène dans le jardin avec ce qu'il a gagné (au lieu de pêcher)
  const prom = own && time !== 'nuit' ? load('baoPromenade', null) : null;
  ground2.push(prom?.d === today() ? [250, baoPromene(prom.img)] : [222.2, bao(time, view ? view.m || 'bao' : undefined)]);
  // De passage : un animal sauvage (un autre que le visiteur), et deux moineaux le jour
  const sauvages = ['renard', 'herisson', 'ecureuil'].filter(id => id !== v?.id);
  ground2.push([239, passant(sauvages[today() % sauvages.length], ctx)]);
  // Une libellule et un papillon (s'ils sont au jardin) se posent sur le roseau et l'azalée de l'étang
  if (time !== 'nuit' && weather !== 'pluie' && season !== 'hiver') ground2.push([182.1, seposent(hasIt('libellules'), hasIt('papillons'))]);
  if (time !== 'nuit') ground2.push([239.5, oiseauPose(420, 238, MOINEAU, 1.4, 34, -6) + oiseauPose(1180, 238, MOINEAU, 1.4, 41, -27)]);
  const land = ground2.sort((a, b) => a[0] - b[0]).map(([, svg]) => svg).join('');
  const dec = decorLayer(own ? curDecor() : DECORS[view.decor] ? view.decor : 'lettre', season, time);
  // Lueurs des lumières, posées au-dessus de la teinte du soir et de la nuit (elles suivent leur élément)
  const lights = lit ? ORDER.filter(id => ITEMS[id].lights).flatMap(id => keys(id).map(key => { const { x, y, k = 1, lights: pts } = ITEMS[id]; return wrapT(placed(key, P).t, pts.map(([lx, ly, r]) => glow(f2(x + lx * k), f2(y + ly * k), f2(r * k))).join('')); })).join('') : '';
  // Ce que chaque lampe éclaire la nuit : l'air autour d'elle, et le sol à son pied
  const lampes = !lit ? [] : [...ORDER.filter(id => ITEMS[id].lights).flatMap(id => keys(id).flatMap(key => { const { x, y, k = 1, lights: pts } = ITEMS[id], { pt } = placed(key, P), pied = pt(...anchorOf(id)); return pts.flatMap(([lx, ly, r]) => { const [X, Y, s] = pt(x + lx * k, y + ly * k), R = r * k * s; return [[X, Y, R * 4.4, 0.9], [X, pied[1] + 4, R * 5.4, 0.72, 0.34]]; }); })),
    ...[...(dec?.glows || []), ...(deco?.glows || [])].map(([x, y, r]) => [x, y, r * 2, 0.8])];
  return `
  <svg class="garden-svg" data-heure="${time}" data-meteo="${weather}" data-saison="${season}" viewBox="${band ? `0 0 ${W} ${H}` : `0 ${Y0} ${W} ${Y1 - Y0}`}" role="img" aria-label="${tx('Le jardin du lettré, {moment}, en {saison}', { moment: TIME_FR[time], saison: SEASON_FR[season] })}">
    ${band ? '' : cielHaut(time)}${sky(time)}${items('arcenciel')}${far(season, dec)}${brumeLoin(time)}${hills(season)}${brumeLoin(time, 0.45)}${flying}
    ${ground(season)}${band ? '' : premierPlan(season)}
    <g clip-path="url(#gv-bassin)"${own && hasIt('carpes') && season !== 'hiver' ? ' data-act="garden-nourrir"' : ''}>${hasIt('pont') ? pontReflet() : ''}${reflets(time)}<g opacity=".5" pointer-events="none" aria-hidden="true">${refletsEtang}</g>${scintille(time, weather)}${items('carpes')}${own && dueWords().length ? surCarpes(BULLES) : ''}</g>
    ${season !== 'hiver' ? surCarpes(sautCarpe()) : ''}${vapeurs(season, time, weather)}${flaques}
    ${items('cascade')}<g pointer-events="none" aria-hidden="true">${ombres}</g>${land}${ORDER.filter(id => kindOf(id) === 'air').map(items).join('')}${deco ? deco.body : ''}${ombresNuages(time, weather)}${feuillesSol(season, W, 235, band ? 239 : Y1 - 12)}
    ${band ? '' : branches(season)}${band ? lumiere(time) + voile(time, lampes) : lumiere(time, Y0, Y1 - Y0) + voile(time, lampes, W, Y0, Y1 - Y0)}${lights}${dec ? dec.glows.map(([x, y, r]) => glow(x, y, r)).join('') : ''}${deco && lit ? deco.glows.map(([x, y, r]) => glow(x, y, r)).join('') : ''}${items('kongming')}${items('lucioles')}
    ${band ? '' : `<g pointer-events="none">${weather === 'pluie' ? '' : particles(season, time, Y0, Y1 - Y0)}${meteo(time, weather, undefined, Y0, Y1 - Y0)}</g>${own ? editGrid() : ''}`}
  </svg>`;
}

// Le rouleau qu'on fait glisser ; dans la fiche, un bouton par zone
const ZONE_NAMES = [['竹林', tx('Bosquet')], ['池塘', tx('Étang')], ['亭子', tx('Pavillon')], ['小溪', tx('Ruisseau')]];
// La bande de l'Accueil garde son dessin (2 500 nœuds) tant que rien n'a changé : l'Accueil se réaffiche sans le refaire
let bandSvg = null, bandSig = '', nextSig = '';
const bandSignature = () => { const m = moment(), v = visitorNow(m); return JSON.stringify([planted, pos, copies, reserve, m, curDecor(), currentFete()?.id, v?.id, v && met[v.id], goalDays(), [...fresh], today(), dueWords().length > 0]); };
// Le jardin en bandeau (accueil), ou en plein écran (fiche, jardin d'un ami) : titre et légende par-dessus le ciel,
// le rouleau, puis la mini-carte et les outils
function gardenScrollHTML(count, where = 'fiche', haut = '', view = null) {
  const band = where === 'accueil', fiche = where === 'fiche';
  if (band) nextSig = bandSignature();
  const keep = band && bandSvg && nextSig === bandSig;
  const caption = `<div class="garden-caption" aria-live="polite">${!fiche && !band ? `${art('doigt')} ${tx('Touchez un élément pour entendre son nom')}` : newVisitor() ? `${art('doigt')} ${tx('Un visiteur est dans le jardin : touchez-le !')}` : reserve.length && !band ? `${art('doigt')} ${tx('{n} élément vous attend dans la réserve : touchez « Aménager » pour le poser.|{n} éléments vous attendent dans la réserve : touchez « Aménager » pour les poser.', { n: reserve.length })}` : count ? `${art('doigt')} ${tx('Touchez un élément pour entendre son nom')}` : `${art('pousse')} ${tx('Votre jardin attend sa première plante')}`}</div>`;
  const scroll = `<div class="garden-scroll" data-garden-scroll="${where}" ${keep ? 'data-keep="1"' : ''}>${keep ? '' : gardenSVG(band, view)}</div>`;
  if (band) return `<div class="garden band">${scroll}${caption}</div>`;
  return `<div class="garden big plein${view ? ' ami' : ''}">
    <div class="garden-haut">${haut}${caption}</div>
    ${scroll}
    <div class="garden-bas">${carteHTML(view)}
      ${fiche ? `<div class="garden-tools">${count >= 5 ? `<button class="btn small ghost garden-quest-btn" data-act="garden-quest"><span class="hz">找一找</span> ${tx('Cherche dans le jardin')}</button>` : ''}
        ${count ? `<button class="btn small ghost" data-act="garden-edit">${icon('move')} ${tx('Aménager')}</button><button class="btn small ghost" data-act="garden-card"><span class="hz">明信片</span> ${tx('Carte postale')}</button>` : ''}</div>
      <div class="garden-tools garden-edit-bar" hidden><button class="btn small ghost" data-act="garden-reset">${tx('Tout remettre')}</button><button class="btn small" data-act="garden-edit">${icon('check')} ${tx('Terminé')}</button></div>
      <div class="garden-reserve" hidden>${reserveHTML()}</div>` : ''}</div></div>`;
}
// La mini-carte : le jardin en entier, un point par élément posé, le nom des zones, et le cadre de ce qu'on regarde
function carteHTML(view = null) {
  const { time, season } = moment();
  return carteBox(carteFond(season, time), pointsCarte(view), tx('Plan du jardin : glissez pour vous déplacer'), `${ZONE_NAMES.map(([zh, fr], i) => `<span class="gc-zone" aria-hidden="true" style="left:${f2((ZONE_CENTERS[i] / W) * 100)}%"><span class="hz">${zh}</span> ${fr}</span>`).join('')}`);
}
// La mini-carte (jardin ou village) : le fond en à-plats, des points, et le cadre de ce qu'on voit
export const carteBox = (fond, pts, label, zones = '') => `<div class="garden-carte" role="slider" tabindex="0" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">${fond}
    <div class="gc-pts" aria-hidden="true">${pts}</div>${zones}<span class="gc-cadre" aria-hidden="true"></span></div>`;
function pointsCarte(view = null) {
  const P = view ? view.pos : pos;
  const ks = view ? GARDEN.flatMap(e => (view.ids.includes(e.id) ? [e.id] : []).concat((view.copies || []).filter(k => baseOf(k) === e.id))) : posePart();
  return ks.filter(k => k !== 'the').map(k => { const [x, y] = P[k] || anchorOf(baseOf(k)); return `<i style="left:${f2((x / W) * 100)}%;top:${f2(((y - Y0) / (Y1 - Y0)) * 100)}%"></i>`; }).join('');
}
// Toucher ou glisser sur la mini-carte : la vue y va ; le cadre suit le défilement
function initCarte(garden) {
  const carte = garden?.querySelector('.garden-carte'), box = garden?.querySelector('[data-garden-scroll]');
  if (!carte || !box) return;
  const cadre = carte.querySelector('.gc-cadre');
  let raf = 0, tient = false;
  const maj = () => {
    raf = 0;
    const w = box.scrollWidth || 1;
    cadre.style.left = `${(box.scrollLeft / w) * 100}%`;
    cadre.style.width = `${(box.clientWidth / w) * 100}%`;
    carte.setAttribute('aria-valuenow', Math.round((box.scrollLeft / Math.max(1, w - box.clientWidth)) * 100));
  };
  box.addEventListener('scroll', () => { raf ||= requestAnimationFrame(maj); }, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(maj).observe(box);
  const va = e => { const r = carte.getBoundingClientRect(); box.scrollLeft = ((e.clientX - r.left) / r.width) * box.scrollWidth - box.clientWidth / 2; };
  carte.addEventListener('pointerdown', e => { tient = true; carte.setPointerCapture?.(e.pointerId); va(e); });
  carte.addEventListener('pointermove', e => { if (tient) va(e); });
  const fin = () => { tient = false; };
  carte.addEventListener('pointerup', fin);
  carte.addEventListener('pointercancel', fin);
  carte.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); box.scrollBy({ left: d * box.clientWidth * 0.8, behavior: glide() }); } });
  maj();
}
// La réserve : ce qu'on a acheté ou rangé, à poser dans le jardin d'un toucher
function reserveHTML() {
  const ids = GARDEN.filter(e => gardenInReserve(e.id)), { season } = moment();
  if (!ids.length) return `<p class="small muted">${tx('Réserve vide. Touchez un élément du jardin pour pouvoir le ranger.')}</p>`;
  return `<p class="small"><b>${tx('Réserve')}</b> · ${tx('touchez un élément pour le poser dans le jardin')}</p>
    <div class="garden-reserve-list">${ids.map(e => { const n = reserve.filter(k => baseOf(k) === e.id).length; return `<button class="gr-item" data-act="garden-sortir" data-id="${e.id}">${thumbHTML(e, season)}<small>${e.fr}${n > 1 ? ` ×${n}` : ''}</small></button>`; }).join('')}</div>`;
}
// Une place libre et permise pour ce qui sort de la réserve, au plus près du milieu de ce qu'on regarde
function spotFor(id, cx) {
  const ys = { ciel: [60, 40, 85, 10, -30], air: [175, 150, 200], eau: [195, 180, 210] }[kindOf(id)] || [205, 190, 220, 175, 160, 260, 300];
  const pris = posePart().map(k => pos[k === 'the' ? 'table' : k] || anchorOf(baseOf(k)));
  for (const loin of [26, 0]) for (let d = 0; d < W; d += 12) for (const x of [cx + d, cx - d]) for (const y of ys) {
    if (placeOk(id, x, y) && pris.every(([a, b]) => Math.hypot(a - x, (b - y) * 2) >= loin)) return [f2(x), f2(y)];
  }
  return anchorOf(id);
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
function scrollToZone(box, z) {
  if (!box) return;
  const k = box.scrollWidth / W;
  box.scrollLeft = Math.max(0, ZONE_CENTERS[z] * k - box.clientWidth / 2);
}
// Après l'affichage : on retrouve l'endroit où l'on s'était arrêté (l'étang la première fois)
const lastLeft = {};
// Rythmes décalés (arbres et animaux ne bougent plus tous ensemble) et pause hors de l'écran (fluidité, batterie)
const DECALES = '.gd-breathe, .gd-float, .gd-bob, .gd-bob-soft, .gd-sway, .gd-halo, .gd-shimmer, .gd-saut, .gd-tail, .gd-nod, .gd-peck, .gd-perch, .gd-fan, .gd-crawl, .gd-promene';
const enVue = typeof IntersectionObserver === 'function' && new IntersectionObserver(es => es.forEach(({ target: svg, isIntersecting: vu }) => {
  if (!svg.isConnected) { enVue.unobserve(svg); return; }
  svg.classList.toggle('gd-pause', !vu);
  if (vu) svg.unpauseAnimations?.(); else svg.pauseAnimations?.();
}));
// Le coup de vent (12 s, le même pour tout le décor) traverse de gauche à droite en 1,5 s : chacun le reçoit à son tour
const VENT = '.gd-wind, .gd-wind-hang, .gd-herbe, .gd-roseau, .gd-buisson';
function ventEnVague(svg) {
  const box = svg.getBoundingClientRect();
  if (box.width) svg.querySelectorAll(VENT).forEach(el => { const b = el.getBoundingClientRect(); el.style.animationDelay = `-${(1.5 * (1 - (b.left + b.width / 2 - box.left) / box.width)).toFixed(2)}s`; });
}
function vivant(svg) {
  if (!svg) return;
  if (enVue) enVue.observe(svg);
  if (svg.dataset.vivant) return;
  svg.dataset.vivant = '1';
  ventEnVague(svg);
  svg.querySelectorAll(DECALES).forEach(el => { if (!el.style.animationDelay && !el.style.getPropertyValue('--delay')) el.style.animationDelay = `-${(Math.random() * 8).toFixed(2)}s`; });
}

// Ce qui tombe sur la scène : la pluie, sinon selon la saison (rien l'été)
const quelTemps = svg => (svg.dataset.meteo === 'pluie' ? 'pluie' : { hiver: 'neige', printemps: 'petales', automne: 'feuilles' }[svg.dataset.saison]);
export function initGardenScroll(root = document) {
  root.querySelectorAll('[data-garden-scroll]').forEach(box => {
    if (box.dataset.ready) return;
    box.dataset.ready = '1';
    const key = box.dataset.gardenScroll;
    if (key === 'accueil') { if (box.dataset.keep) box.appendChild(bandSvg); else { bandSvg = box.firstElementChild; bandSig = nextSig; } }
    if (lastLeft[key] != null) box.scrollLeft = lastLeft[key]; else if (!key.startsWith('village')) scrollToZone(box, 1); // le village et son marché de nuit partent du début
    box.addEventListener('scroll', () => { lastLeft[key] = box.scrollLeft; }, { passive: true });
    const svg = box.querySelector('.garden-svg');
    if (!key.startsWith('village')) vivant(svg);
    else if (svg) { enVue && [svg, ...svg.querySelectorAll('.vg-gens')].forEach(e => enVue.observe(e)); ventEnVague(svg); } // le village aussi s'arrête hors de l'écran, et chacun de ses habitants
    if (key === 'fiche') initDrag(box);
    if (key !== 'accueil') initCarte(box.closest('.garden'));
    if (key !== 'accueil' && svg) { meteoVivante(box, quelTemps(svg)); surveille(svg); }
  });
}

/* ---------- Aménager : on glisse un élément du doigt, il garde sa place s'il y a droit ---------- */

const RULES = {
  eau: nom => tx('{nom} : seulement dans l’eau (l’étang ou le bassin).', { nom }),
  terre: nom => tx('{nom} : seulement sur la terre ferme, pas dans l’eau.', { nom }),
  ciel: nom => tx('{nom} : seulement dans le ciel.', { nom }),
  air: nom => tx('{nom} : seulement au-dessus du jardin.', { nom }),
  rive: nom => tx('{nom} : sur la terre ou au bord de l’eau.', { nom }),
};
const nameOf = id => { const e = GARDEN.find(x => x.id === id); return `<span class="hz">${hz(e.hz, e.py)}</span> ${e.fr}`; };
// Redessine le rouleau (après un déplacement ou un changement de décor), au même endroit
function redraw(garden) {
  const box = garden?.querySelector('[data-garden-scroll]');
  if (!box) return;
  const left = box.scrollLeft;
  box.innerHTML = gardenSVG();
  box.scrollLeft = left;
  vivant(box.querySelector('.garden-svg'));
  const pts = garden.querySelector('.gc-pts');
  if (pts) pts.innerHTML = pointsCarte();
}
// Un halo derrière l'élément (r : sa place à l'écran), et un rond qui s'élargit à ses pieds, quelques secondes
let voir = { id: '', i: 0 };
function briller(svg, n, r) {
  svg.querySelectorAll('.gd-repere').forEach(x => x.remove());
  const m = svg.getScreenCTM().inverse(), p = new DOMPoint(r.left, r.top).matrixTransform(m), q = new DOMPoint(r.right, r.bottom).matrixTransform(m);
  const cx = f2((p.x + q.x) / 2), cy = f2((p.y + q.y) / 2), rx = f2(Math.max(16, (q.x - p.x) / 2 + 10)), ry = f2(Math.max(16, (q.y - p.y) / 2 + 10)), w = f2(Math.max(10, (q.x - p.x) / 2));
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'gd-repere');
  g.setAttribute('pointer-events', 'none');
  g.innerHTML = `<ellipse class="gd-repere-halo" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#gv-lueur)"/><ellipse class="gd-repere-rond" cx="${cx}" cy="${f2(q.y - 1)}" rx="${w}" ry="${f2(w / 4)}" fill="none" stroke="#fff" stroke-width="1.6"/>`;
  const haut = n.closest('.gd-mv') || n;
  haut.parentNode.insertBefore(g, haut);
  setTimeout(() => g.remove(), 3600);
}
// Depuis une liste : on remonte à la scène, la vue se centre sur l'élément n, et il brille
export function montrer(n) {
  const box = n.closest('[data-garden-scroll]'), r = n.getBoundingClientRect(), b = box.getBoundingClientRect();
  n.closest('.sheet-panel')?.scrollTo({ top: 0, behavior: glide() });
  box.scrollTo({ left: box.scrollLeft + r.left + r.width / 2 - (b.left + b.width / 2), behavior: glide() });
  briller(box.querySelector('svg'), n, r);
}
// Les cases vertes et rouges, sous l'élément qu'on porte
function cases(svg, id) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.innerHTML = casesSVG(id);
  svg.insertBefore(g, svg.querySelector('.gd-drag'));
}
function initDrag(box) {
  let drag = null, pan = null, raf = 0;
  const garden = () => box.closest('.garden');
  const editing = () => !!garden()?.classList.contains('edit');
  const caption = html => { const c = garden()?.querySelector('.garden-caption'); if (c) c.innerHTML = html; };
  const svgPoint = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(box.querySelector('svg').getScreenCTM().inverse()); return [p.x, p.y]; };
  function moveTo() {
    const [px, py] = svgPoint(drag.e);
    drag.x = Math.max(0, Math.min(W, px + drag.dx));
    drag.y = Math.max(Y0, Math.min(Y1, py + drag.dy));
    const id = baseOf(drag.id), ok = placeOk(id, drag.x, drag.y);
    drag.gs.forEach(g => { g.setAttribute('transform', moveT(drag.id, drag.x, drag.y)); g.classList.toggle('gd-bad', !ok); });
    if (ok !== drag.ok) { drag.ok = ok; caption(ok ? nameOf(id) : `<span class="ko-text">${RULES[kindOf(id)](nameOf(id))}</span>`); }
  }
  // Près d'un bord, le rouleau défile tout seul
  function edge() {
    raf = 0;
    if (!drag) return;
    const r = box.getBoundingClientRect(), cx = drag.e.clientX;
    const v = cx < r.left + 36 ? -8 : cx > r.right - 36 ? 8 : 0;
    if (!v) return;
    box.scrollLeft += v;
    moveTo();
    raf = requestAnimationFrame(edge);
  }
  box.addEventListener('pointerdown', e => {
    if (!editing() || !e.isPrimary) return;
    box.setPointerCapture?.(e.pointerId);
    const g = e.target.closest('.gd-mv');
    if (!g) { pan = { x: e.clientX, left: box.scrollLeft }; return; }
    const id = g.dataset.mv, svg = box.querySelector('svg');
    const [px, py] = svgPoint(e), [cx, cy] = pos[id] || anchorOf(baseOf(id));
    drag = { id, e, dx: cx - px, dy: cy - py, x: cx, y: cy, x0: cx, y0: cy, ok: true, gs: [...svg.querySelectorAll(`[data-mv="${id}"]`)] };
    drag.gs.forEach(n => { svg.appendChild(n); n.classList.add('gd-drag'); }); // au-dessus de tout pendant qu'on le porte
    cases(svg, baseOf(id));
    caption(nameOf(baseOf(id)));
  });
  box.addEventListener('pointermove', e => {
    if (pan) { box.scrollLeft = pan.left - (e.clientX - pan.x); return; }
    if (!drag) return;
    drag.e = e;
    moveTo();
    if (!raf) raf = requestAnimationFrame(edge);
  });
  const end = e => {
    pan = null;
    if (!drag) return;
    const { id: k, x, y, x0, y0 } = drag, id = baseOf(k);
    drag = null;
    cancelAnimationFrame(raf); raf = 0;
    // Toucher sans glisser : le nom, et de quoi le ranger dans la réserve
    if (e.type === 'pointercancel' || Math.hypot(x - x0, y - y0) < 2) { redraw(garden()); caption(`${nameOf(id)} · <small class="muted">${tx('glissez pour le déplacer')}</small> <button class="btn small ghost" data-act="garden-ranger" data-k="${k}">${tx('Ranger')}</button>`); return; }
    if (placeOk(id, x, y)) { pos[k] = [f2(x), f2(y)]; save('gardenPos', pos); sfx('ok'); caption(`${nameOf(id)} · ${tx('a trouvé sa nouvelle place')}`); }
    else { sfx('ko'); caption(`<span class="ko-text">${RULES[kindOf(id)](nameOf(id))}</span> ${tx('Retour à sa place.')}`); }
    redraw(garden());
  };
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);
  // Sur iPhone : en aménageant, le doigt ne fait défiler ni la fiche ni la page
  box.addEventListener('touchmove', e => { if (editing()) e.preventDefault(); }, { passive: false });
}

/* ---------- Carte postale : le morceau de jardin qu'on regarde, sur papier, avec un sceau ---------- */

async function postcard(garden) {
  const box = garden?.querySelector('[data-garden-scroll]'), svg = box?.querySelector('svg');
  if (!svg) return;
  const k = box.scrollWidth / W, ch = Y1 - Y0, cw = ch * 1.5;
  const x0 = Math.max(0, Math.min(W - cw, (box.scrollLeft + box.clientWidth / 2) / k - cw / 2));
  const PW = 1800, PH = 1340, IW = 1680, IH = 1120;
  const c = svg.cloneNode(true);
  c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  c.setAttribute('viewBox', `${f2(x0)} ${Y0} ${cw} ${ch}`);
  c.setAttribute('width', IW); c.setAttribute('height', IH);
  // L'image n'a ni la feuille de style ni les dégradés de la page : on les y met
  c.insertAdjacentHTML('afterbegin', `${DEFS}<defs>${POND_CLIP}</defs><style>.gd-hit{fill-opacity:0}.gd-grid,.gd-ask{display:none}</style>`);
  await incruste(c);
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(c))}`;
  try { await img.decode(); } catch { toast(tx('Impossible de créer l’image.')); return; }
  const cv = document.createElement('canvas');
  cv.width = PW; cv.height = PH;
  const g = cv.getContext('2d');
  g.fillStyle = '#f6efe0'; g.fillRect(0, 0, PW, PH);
  g.drawImage(img, 60, 60, IW, IH);
  g.strokeStyle = 'rgba(80,60,30,.25)'; g.lineWidth = 3; g.strokeRect(60, 60, IW, IH);
  const kai = '"WenKai", "Kaiti SC", "STKaiti", serif';
  g.fillStyle = '#2a2620'; g.textBaseline = 'middle';
  g.font = `400 64px ${kai}`; g.fillText('我的花园', 70, 1260);
  await document.fonts?.load('44px "Hoshiko Satsuki"').catch(() => {});
  g.font = '44px "Hoshiko Satsuki", Inter, sans-serif'; g.fillStyle = '#5a5246';
  g.fillText(`· ${tx('Mon jardin')} · ${dateText(Date.now(), DAY_LONG)}`, 350, 1262);
  // Le sceau du joueur (son nom chinois), sinon le sceau rouge 园
  const sceau = new Image(); sceau.src = load('nomChinois', {}).img || '';
  if (await sceau.decode().then(() => true, () => false)) g.drawImage(sceau, PW - 196, 1189, 142, 142);
  else {
    g.fillStyle = '#c23a2c'; g.beginPath(); g.roundRect?.(PW - 190, 1195, 130, 130, 14); g.fill();
    g.fillStyle = '#fff'; g.font = `400 96px ${kai}`; g.textAlign = 'center'; g.fillText('园', PW - 125, 1262);
  }
  shareImage(await new Promise(r => cv.toBlob(r, 'image/png')), `jardin-${today()}.png`);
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
  if (has(e.id)) { const n = keysOf(e.id).length; return `<div class="garden-item gi-voir" data-act="garden-voir" data-id="${e.id}" role="button" tabindex="0" aria-label="${esc(tx('Voir dans le jardin : {nom}', { nom: e.fr }))}">${names}<div class="gi-foot">${sayBtn(e.hz)}<span class="tag own">${posees(e.id).length ? tx('Planté') : tx('En réserve')}${n > 1 ? ` ×${n}` : ''}</span></div></div>`; }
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

// Sections repliables : celles qu'on a ouvertes le restent quand le jardin se redessine
const openSecs = new Set();
export function openGarden(edit = false) {
  quest = null;
  const f = refresh();
  checkAccords();
  const harvest = harvestOfDay();
  const { time, season } = moment();
  const ready = GARDEN.filter(e => !has(e.id) && gardenReady(e, f)).sort((a, b) => a.price - b.price);
  const mine = GARDEN.filter(e => has(e.id));
  const locked = GARDEN.filter(e => !has(e.id) && !gardenReady(e, f));
  openSheet(`
    <div class="sheet-list garden-sheet plein">
      ${gardenScrollHTML(mine.length, 'fiche', `<div class="garden-title"><h2>${tx('Mon jardin')} <span class="muted small">${mine.length} / ${GARDEN.length}</span></h2>
        <button class="music-btn ${musicOn() ? 'on' : ''}" data-act="garden-music" aria-pressed="${musicOn()}" aria-label="${tx('Musique du jardin')}">${musicIcon()}<span>${musicOn() ? tx('Musique') : tx('Sans musique')}</span></button></div>`)}
      <p class="eyebrow">${tx('文人园林 · Le jardin du lettré')}</p>
      ${harvest ? `<div class="garden-harvest">${art('panier')}<span><b>${tx('Récolte du jour : +{n} pièces', { n: harvest })}</b><br><small>${tx('Votre jardin vous rapporte 2 pièces, plus 1 par élément planté, chaque jour où vous le visitez.')}</small></span></div>` : ''}
      <details class="coll-more garden-how" ${openSecs.has('how') ? 'open' : ''}><summary data-act="garden-sec" data-id="how">${tx('Comment ça marche ?')}</summary><p class="small muted">${tx('Chaque élément se débloque en progressant, puis se plante avec des pièces. Le jardin vit avec l’heure et les saisons. En ce moment : {moment}, {saison}.', { moment: TIME_FR[time], saison: SEASON_FR[season] })}</p></details>
      ${currentFete() ? `<p class="small">${art(currentFete().e)} ${tx('Le jardin est décoré pour la fête : {fete}.', { fete: `${hz(currentFete().hz)} ${esc(currentFete().fr)}` })}</p>` : ''}
      ${decorPickerHTML()}
      ${ready.length ? `<h3 class="section-title">${tx('À planter')} <span class="muted small">${ready.length}</span></h3>
        <div class="garden-list">${ready.map(e => itemHTML(e, f, season)).join('')}</div>` : ''}
      ${mine.length ? `<h3 class="section-title">${tx('Dans mon jardin')} <span class="muted small">${mine.length}</span></h3>
        <p class="small muted">${tx('Touchez un élément pour le voir dans le jardin.')}</p>
        <div class="garden-list">${mine.map(e => itemHTML(e, f, season)).join('')}</div>` : ''}
      <details class="coll-more garden-sec" ${openSecs.has('carnet') ? 'open' : ''}><summary data-act="garden-sec" data-id="carnet">${tx('Carnet des visiteurs')} <small>${VISITORS.filter(v => met[v.id]).length} / ${VISITORS.length}</small></summary>
      <p class="small muted">${tx('Chaque jour, un animal passe dans le jardin, attiré par ce que vous avez planté. Touchez-le pour l’inscrire au carnet.')}</p>
      <div class="garden-list">${VISITORS.map(v => visitorCardHTML(v, season)).join('')}</div></details>
      <details class="coll-more garden-sec" ${openSecs.has('accords') ? 'open' : ''}><summary data-act="garden-sec" data-id="accords">${tx('Accords du lettré')} <small>${ACCORDS.filter(a => found[a.id]).length} / ${ACCORDS.length}</small></summary>
      <p class="small muted">${tx('Réunies dans le jardin, certaines plantes et certains animaux forment une expression ou un poème célèbres.')}</p>
      <div class="accords">${ACCORDS.map(accordHTML).join('')}</div></details>
      ${locked.length ? `<details class="coll-more"><summary>${tx('À débloquer')} <small>${locked.length}</small></summary>
        <div class="garden-list">${locked.map(e => itemHTML(e, f, season)).join('')}</div></details>` : ''}
      <button class="btn small ghost" data-act="shop-open" data-rayon="jardin">${coinIcon()} ${tx('Rayon jardin de la boutique')}</button>
    </div>`);
  initGardenScroll();
  const b = edit && document.querySelector('#sheet .garden.big [data-act="garden-edit"]');
  if (b) jardinActions['garden-edit'](b);
  fresh = new Set();
}

/* ---------- Le jardin d'un ami (reçu avec sa carte d'ami) ---------- */

// Ce qu'on envoie : éléments plantés, décor, places (arrondies pour rester petit)
export const gardenShare = () => { const ks = posePart(); return { i: ks.filter(k => k === baseOf(k)), c: ks.filter(k => k !== baseOf(k)), d: curDecor(), p: Object.fromEntries(ks.filter(k => pos[k]).map(k => [k, pos[k].map(Math.round)])) }; };
// Une clé d'exemplaire reçue : un élément connu, puis rien ou ~2 à ~MAX_EX
const cleOk = k => { const [id, n, x] = k.split('~'); return x === undefined && Object.hasOwn(ITEMS, id) && (n === undefined || (/^\d$/.test(n) && n >= 2 && n <= MAX_EX)); };
// Ce qu'on reçoit vient d'une autre personne : seulement des éléments connus, à des places permises
export function cleanGardenView(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.i)) return null;
  const pos2 = {};
  for (const [id, v] of Object.entries(o.p && typeof o.p === 'object' ? o.p : {})) {
    if (cleOk(id) && Array.isArray(v) && v.length === 2 && v.every(Number.isFinite) && placeOk(baseOf(id), v[0], v[1])) pos2[id] = [v[0], v[1]];
  }
  const ids = GARDEN.map(e => e.id).filter(id => o.i.includes(id));
  const extra = Array.isArray(o.c) ? o.c.filter(k => typeof k === 'string' && k !== baseOf(k) && cleOk(k) && pos2[k] && GARDEN.some(e => e.id === baseOf(k))).slice(0, 90) : [];
  return { ids, copies: extra, decor: Object.hasOwn(DECORS, o.d) ? o.d : 'lettre', pos: pos2 };
}
export function openFriendGarden(c) {
  if (!c?.jd) return;
  quest = null;
  openSheet(`
    <div class="sheet-list garden-sheet plein">
      ${gardenScrollHTML(c.jd.ids.length, 'ami', `<div class="garden-title"><h2>${tx('Le jardin de {nom}', { nom: esc(c.n) })} <span class="muted small">${c.jd.ids.length} / ${GARDEN.length}</span></h2></div>`, { ...c.jd, m: c.m })}
    </div>`);
  initGardenScroll();
}

// Note de musique (barrée quand la musique est coupée)
const musicIcon = () => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="17" cy="16" r="3" fill="currentColor"/>${musicOn() ? '' : '<path d="M3 3l18 18"/>'}</svg>`;

export const jardinActions = {
  'garden-sec'(el) { const d = el.parentElement, id = el.dataset.id; if (d.open) openSecs.delete(id); else openSecs.add(id); },
  'garden-open'(el) { openGarden(el?.dataset?.edit === '1'); },
  'garden-nourrir'(node, e) {
    if (!e || node.closest('.garden.edit') || node.querySelector('.gd-repas')) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(node.getScreenCTM().inverse());
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'gd-repas');
    g.setAttribute('pointer-events', 'none');
    g.innerHTML = repasCarpes(p.x, p.y);
    node.appendChild(g);
    grains();
    setTimeout(() => g.remove(), 6500);
    const box = node.closest('.garden')?.querySelector('.garden-caption');
    if (box) box.innerHTML = `<span class="hz">${hz('喂鱼', 'wei4 yu2')}</span> ${pinyinHTML('wei4 yu2')} · ${tx('nourrir les poissons')}`;
    speak('喂鱼');
  },
  'garden-pose'(node) {
    // Posé seulement (de 0 à t du cycle de d secondes) : il s'envole, et revient au cours de son prochain tour
    const svg = node.ownerSVGElement, d = +node.dataset.d, t = +node.dataset.t;
    if (!svg?.getCurrentTime || node.classList.contains('gd-fuit')) return;
    const p = svg.getCurrentTime() % d;
    if (p >= t * d) return;
    node.classList.add('gd-fuit');
    setTimeout(() => node.classList.remove('gd-fuit'), (t * d + ((1 - t) * d) / 2 - p) * 1000);
    const e = GARDEN.find(x => x.id === node.dataset.id), box = node.closest('.garden')?.querySelector('.garden-caption');
    if (!e) return;
    speak(e.hz);
    if (box) box.innerHTML = `<span class="hz">${hz(e.hz, e.py)}</span> ${pinyinHTML(e.py)} · <b>${e.fr}</b>`;
  },
  'garden-sortir'(btn) {
    const g = btn.closest('.garden'), id = btn.dataset.id, k = reserve.find(x => baseOf(x) === id);
    const box = g?.querySelector('[data-garden-scroll]');
    if (!box || !k) return;
    const u = box.querySelector('svg').getBoundingClientRect().width / W;
    reserve = reserve.filter(x => x !== k);
    saveReserve();
    if (!FIXES.has(id)) { pos[k] = spotFor(id, (box.scrollLeft + box.clientWidth / 2) / u); save('gardenPos', pos); }
    fresh.add(k);
    sfx('ok');
    redraw(g);
    g.querySelector('.garden-reserve').innerHTML = reserveHTML();
    box.scrollTo({ left: (pos[k] || anchorOf(id))[0] * u - box.clientWidth / 2, behavior: glide() });
    g.querySelector('.garden-caption').innerHTML = `${nameOf(id)} · ${tx('glissez-le où vous voulez')}`;
  },
  'garden-ranger'(btn) {
    const k = btn.dataset.k, g = btn.closest('.garden');
    if (!g || !planted[baseOf(k)] || FIXES.has(baseOf(k)) || reserve.includes(k)) return;
    reserve.push(k);
    saveReserve();
    sfx('ok');
    redraw(g);
    g.querySelector('.garden-reserve').innerHTML = reserveHTML();
    g.querySelector('.garden-caption').innerHTML = `${nameOf(baseOf(k))} · ${tx('rangé dans la réserve')}`;
  },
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
    redraw(btn.closest('.sheet-list')?.querySelector('.garden.big'));
    btn.parentElement.querySelectorAll('.decor-chip').forEach(b => { b.classList.toggle('on', b === btn); b.setAttribute('aria-pressed', b === btn); });
  },
  'garden-edit'(btn) {
    const g = btn.closest('.garden');
    if (!g) return;
    quest = null;
    const sc = g.querySelector('[data-garden-scroll]'), milieu = (sc.scrollLeft + sc.clientWidth / 2) / sc.scrollWidth;
    const on = g.classList.toggle('edit');
    g.querySelector('.garden-edit-bar').hidden = !on;
    g.querySelector('.garden-reserve').hidden = !on;
    g.querySelector('.garden-tools').hidden = on;
    sc.scrollLeft = milieu * sc.scrollWidth - sc.clientWidth / 2; // la réserve prend de la place : on garde le même milieu
    const box = g.querySelector('.garden-caption');
    box.dataset.last = '';
    box.innerHTML = on ? tx('Glissez un élément pour le déplacer : plus il descend, plus il est proche et grand. Glissez le fond pour faire défiler.') : `${art('doigt')} ${tx('Touchez un élément pour entendre son nom')}`;
  },
  'garden-reset'(btn) {
    // Les exemplaires en plus n'ont pas de place d'origine : ils retournent dans la réserve
    reserve.push(...posePart().filter(k => k !== baseOf(k)));
    saveReserve();
    pos = {};
    save('gardenPos', pos);
    const g = btn.closest('.garden');
    redraw(g);
    g.querySelector('.garden-reserve').innerHTML = reserveHTML();
    g.querySelector('.garden-caption').innerHTML = tx('Chaque élément est revenu à sa place d’origine.');
  },
  'garden-visit'(node) {
    if (node.closest('.garden.edit')) return;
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
    if (node.closest('.garden.edit')) return;
    const e = GARDEN.find(x => x.id === node.dataset.id);
    if (!e) return;
    const box = node.closest('.garden')?.querySelector('.garden-caption');
    if (quest && box && node.closest('.garden.big')) { questTap(e, node, box); return; }
    // 1er toucher : le nom ; toucher encore : « un + classificateur + nom »
    const again = box?.dataset.last === e.id;
    if (box) box.dataset.last = again ? '' : e.id;
    const due = e.id === 'carpes' && !again && box && !node.closest('.garden.ami') ? dueWords() : [];
    if (due.length) {
      const w = due[Math.floor(Math.random() * due.length)];
      speak(w.hanzi);
      box.innerHTML = `${tx('Les carpes rapportent un mot :')} <span class="hz">${hz(w.hanzi, w.py)}</span> ${pinyinHTML(w.py)} · <b>${esc(w.fr)}</b> <button class="btn small" data-act="garden-review">${tx('Réviser ({n})', { n: due.length })}</button>`;
    } else if (again) {
      const p = mwPhrase(e);
      speak(p.zh);
      box.innerHTML = `<span class="hz">${hz(p.zh, p.py)}</span> ${pinyinHTML(p.py)} · <span class="hz">${hz(p.m)}</span> : ${p.what}`;
    } else {
      speak(e.hz);
      if (box) box.innerHTML = `<span class="hz">${hz(e.hz, e.py)}</span> ${pinyinHTML(e.py)} · <b>${e.fr}</b> <small class="muted">· ${tx('touchez encore')}</small>`;
    }
    reagit(node, e.id);
  },
  'garden-card'(node) { postcard(node.closest('.garden')); },
  'garden-review'() { closeSheet(); state.tab = 'accueil'; startReview(); rerender(false); window.scrollTo(0, 0); },
  'garden-wish'(node) {
    if (node.closest('.garden.edit')) return;
    const n = goalDays();
    speak('许愿树');
    const box = node.closest('.garden')?.querySelector('.garden-caption');
    if (box) box.innerHTML = `<span class="hz">${hz('许愿树', 'xu3 yuan4 shu4')}</span> ${pinyinHTML('xu3 yuan4 shu4')} · <b>${tx('Arbre à vœux')}</b> : ${tx('un ruban rouge par jour où vous atteignez votre objectif ({n} pour l’instant).', { n })}`;
    node.classList.remove('gd-tap'); void node.getBoundingClientRect(); node.classList.add('gd-tap');
  },
  // Depuis la liste : on remonte au jardin, la vue va sur l'élément et il brille (à chaque toucher, l'exemplaire suivant)
  'garden-voir'(el) {
    const id = el.dataset.id, g = el.closest('.garden-sheet')?.querySelector('.garden.big'), box = g?.querySelector('[data-garden-scroll]'), svg = box?.querySelector('svg');
    const e = GARDEN.find(x => x.id === id);
    if (!svg || !e) return;
    const cap = g.querySelector('.garden-caption'), els = [...svg.querySelectorAll(`.gd-el[data-id="${id}"]`)];
    if (cap) cap.dataset.last = '';
    if (!els.length) { el.closest('.sheet-panel')?.scrollTo({ top: 0, behavior: glide() }); if (cap) cap.innerHTML = `${nameOf(id)} · ${tx('En réserve')}`; return; }
    voir = { id, i: voir.id === id ? (voir.i + 1) % els.length : 0 };
    montrer(els[voir.i]);
    if (cap) cap.innerHTML = `${art('doigt')} ${nameOf(id)}${els.length > 1 ? ` · ${voir.i + 1} / ${els.length}` : ''}`;
    speak(e.hz);
  },
  'garden-quest'(btn) {
    const mine = GARDEN.filter(e => posees(e.id).length).map(e => e.id);
    const ids = [];
    while (ids.length < 5 && ids.length < mine.length) { const id = mine[Math.floor(Math.random() * mine.length)]; if (!ids.includes(id)) ids.push(id); }
    quest = { ids, i: 0, miss: 0 };
    const box = btn.closest('.garden')?.querySelector('.garden-caption');
    if (box) { questAsk(box); box.scrollIntoView({ block: 'nearest', behavior: glide() }); }
  },
};
