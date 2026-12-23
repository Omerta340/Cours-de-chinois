// Lire n'importe quel texte chinois : le découpe en mots connus (simplifié ou traditionnel), avec pinyin et sens.
// Mots connus : le dictionnaire de l'app, les plats, les villes et les mots des panneaux et menus ci-dessous.
import { WORDS } from './data.js';
import { PLATS } from './cuisine.js';
import { CITIES } from './views/carte.js';
import { dico } from './traduire.js';
import { toTrad } from './trad.js';
import { tx } from './i18n.js';

// Panneaux, menus et écrans : ce que les listes HSK n'enseignent pas
const PANNEAUX = [
  ['请勿', 'qing3 wu4', tx('prière de ne pas')], ['非请勿入', 'fei1 qing3 wu4 ru4', tx('entrée réservée au personnel')], ['闲人免进', 'xian2 ren2 mian3 jin4', tx('entrée interdite au public')],
  ['禁止入内', 'jin4 zhi3 ru4 nei4', tx('entrée interdite')], ['吸烟', 'xi1 yan1', tx('fumer')], ['禁烟', 'jin4 yan1', tx('interdit de fumer')], ['停车', 'ting2 che1', tx('se garer, stationner')],
  ['停车场', 'ting2 che1 chang3', tx('parking')], ['紧急出口', 'jin3 ji2 chu1 kou3', tx('sortie de secours')], ['安全出口', 'an1 quan2 chu1 kou3', tx('sortie de secours')],
  ['小心地滑', 'xiao3 xin1 di4 hua2', tx('attention, sol glissant')], ['注意安全', 'zhu4 yi4 an1 quan2', tx('soyez prudent')], ['保持安静', 'bao3 chi2 an1 jing4', tx('silence, s’il vous plaît')],
  ['营业时间', 'ying2 ye4 shi2 jian1', tx('heures d’ouverture')], ['暂停营业', 'zan4 ting2 ying2 ye4', tx('fermé temporairement')], ['欢迎光临', 'huan1 ying2 guang1 lin2', tx('bienvenue (dans un magasin)')],
  ['谢谢惠顾', 'xie4 xie5 hui4 gu4', tx('merci de votre visite')], ['收银台', 'shou1 yin2 tai2', tx('caisse')], ['前台', 'qian2 tai2', tx('réception, accueil')], ['问讯处', 'wen4 xun4 chu4', tx('bureau de renseignements')],
  ['售票处', 'shou4 piao4 chu4', tx('guichet')], ['检票口', 'jian3 piao4 kou3', tx('contrôle des billets')], ['候车室', 'hou4 che1 shi4', tx('salle d’attente')], ['站台', 'zhan4 tai2', tx('quai')],
  ['换乘', 'huan4 cheng2', tx('correspondance')], ['登机口', 'deng1 ji1 kou3', tx('porte d’embarquement')], ['安检', 'an1 jian3', tx('contrôle de sécurité')], ['地铁站', 'di4 tie3 zhan4', tx('station de métro')],
  ['公交车', 'gong1 jiao1 che1', tx('bus')], ['公交站', 'gong1 jiao1 zhan4', tx('arrêt de bus')], ['派出所', 'pai4 chu1 suo3', tx('commissariat')], ['游客', 'you2 ke4', tx('touriste')],
  ['门票', 'men2 piao4', tx('billet d’entrée')], ['学生票', 'xue2 sheng1 piao4', tx('tarif étudiant')], ['老人', 'lao3 ren2', tx('personne âgée')], ['垃圾', 'la1 ji1', tx('ordures')],
  ['可回收物', 'ke3 hui2 shou1 wu4', tx('déchets recyclables')], ['厨余垃圾', 'chu2 yu2 la1 ji1', tx('déchets alimentaires')], ['其他垃圾', 'qi2 ta1 la1 ji1', tx('autres déchets')],
  ['微信支付', 'wei1 xin4 zhi1 fu4', tx('paiement WeChat')], ['支付', 'zhi1 fu4', tx('payer')], ['二维码', 'er4 wei2 ma3', tx('code QR')], ['扫码', 'sao3 ma3', tx('scanner le code')], ['刷卡', 'shua1 ka3', tx('payer par carte')],
  ['会员', 'hui4 yuan2', tx('membre (carte de fidélité)')], ['特价', 'te4 jia4', tx('prix spécial')], ['促销', 'cu4 xiao1', tx('promotion')], ['买一送一', 'mai3 yi1 song4 yi1', tx('un acheté, un offert')], ['新品', 'xin1 pin3', tx('nouveauté')],
  ['外卖', 'wai4 mai4', tx('à emporter, livraison')], ['堂食', 'tang2 shi2', tx('sur place')], ['招牌菜', 'zhao1 pai2 cai4', tx('spécialité de la maison')], ['主食', 'zhu3 shi2', tx('riz, nouilles et pains')],
  ['凉菜', 'liang2 cai4', tx('plats froids')], ['热菜', 're4 cai4', tx('plats chauds')], ['素菜', 'su4 cai4', tx('plats végétariens')], ['荤菜', 'hun1 cai4', tx('plats avec viande')], ['甜品', 'tian2 pin3', tx('desserts')],
  ['微辣', 'wei1 la4', tx('peu pimenté')], ['中辣', 'zhong1 la4', tx('moyennement pimenté')], ['特辣', 'te4 la4', tx('très pimenté')], ['不辣', 'bu2 la4', tx('non pimenté')],
  ['番茄', 'fan1 qie2', tx('tomate')], ['茄子', 'qie2 zi5', tx('aubergine')], ['土豆丝', 'tu3 dou4 si1', tx('pommes de terre en fines lamelles')], ['炒蛋', 'chao3 dan4', tx('œufs brouillés')], ['水煮鱼', 'shui3 zhu3 yu2', tx('poisson au piment du Sichuan')],
  ['炒饭', 'chao3 fan4', tx('riz sauté')], ['炒面', 'chao3 mian4', tx('nouilles sautées')], ['火锅', 'huo3 guo1', tx('fondue chinoise')], ['虾', 'xia1', tx('crevette')], ['蟹', 'xie4', tx('crabe')], ['香菜', 'xiang1 cai4', tx('coriandre')], ['味精', 'wei4 jing1', tx('glutamate')],
  ['奶茶', 'nai3 cha2', tx('thé au lait')], ['绿茶', 'lü4 cha2', tx('thé vert')], ['红茶', 'hong2 cha2', tx('thé noir')], ['可乐', 'ke3 le4', tx('cola')], ['白酒', 'bai2 jiu3', tx('alcool blanc')], ['常温', 'chang2 wen1', tx('à température ambiante')],
  ['去冰', 'qu4 bing1', tx('sans glaçons')], ['少冰', 'shao3 bing1', tx('peu de glaçons')], ['半糖', 'ban4 tang2', tx('moitié moins de sucre')], ['冰', 'bing1', tx('glacé')], ['斤', 'jin1', tx('livre (500 g)')],
];

// Mots de tous les jours (messages, rendez-vous), écrits d'un bloc et absents des listes HSK
const COURANTS = [
  ['妈', 'ma1', tx('maman')], ['爸', 'ba4', tx('papa')], ['饭', 'fan4', tx('riz cuit ; repas')], ['肉', 'rou4', tx('viande')], ['面', 'mian4', tx('nouilles ; côté')], ['汤面', 'tang1 mian4', tx('soupe de nouilles')],
  ['回家', 'hui2 jia1', tx('rentrer à la maison')], ['吃饭', 'chi1 fan4', tx('manger, prendre un repas')], ['咖啡馆', 'ka1 fei1 guan3', tx('café (le lieu)')], ['茶馆', 'cha2 guan3', tx('maison de thé')], ['饭馆', 'fan4 guan3', tx('restaurant')], ['餐馆', 'can1 guan3', tx('restaurant')],
  ['书店', 'shu1 dian4', tx('librairie')], ['门口', 'men2 kou3', tx('devant la porte, entrée')], ['前方', 'qian2 fang1', tx('devant, plus loin')], ['前', 'qian2', tx('avant, devant')], ['后', 'hou4', tx('après, derrière')], ['左', 'zuo3', tx('gauche')],
  ['右', 'you4', tx('droite')], ['人民', 'ren2 min2', tx('peuple')], ['线', 'xian4', tx('ligne')], ['加油', 'jia1 you2', tx('courage ! allez !')], ['哈哈', 'ha1 ha1', tx('ha ha')], ['早安', 'zao3 an1', tx('bonjour (le matin)')],
  ['早', 'zao3', tx('tôt ; bonjour (le matin)')], ['好的', 'hao3 de5', tx('d’accord')], ['没事', 'mei2 shi4', tx('ce n’est rien')], ['路上', 'lu4 shang5', tx('en chemin')], ['到了', 'dao4 le5', tx('être arrivé')], ['上车', 'shang4 che1', tx('monter (en voiture, en bus)')],
  ['下车', 'xia4 che1', tx('descendre (de voiture, de bus)')], ['收到', 'shou1 dao4', tx('bien reçu')], ['红包', 'hong2 bao1', tx('enveloppe rouge')], ['朋友圈', 'peng2 you5 quan1', tx('fil d’actualité WeChat')], ['语音', 'yu3 yin1', tx('message vocal')], ['等一下', 'deng3 yi2 xia4', tx('attendre un instant')],
  ['等等', 'deng3 deng5', tx('attendre un peu ; etc.')], ['不用', 'bu2 yong4', tx('pas besoin')], ['不要', 'bu2 yao4', tx('ne pas vouloir ; ne… pas !')], ['不好意思', 'bu4 hao3 yi4 si5', tx('excusez-moi, désolé')], ['这里', 'zhe4 li5', tx('ici')], ['那里', 'na4 li5', tx('là-bas')],
  ['这个', 'zhe4 ge5', tx('celui-ci, ce')], ['那个', 'na4 ge5', tx('celui-là, ce')], ['哪个', 'na3 ge5', tx('lequel ?')], ['什么时候', 'shen2 me5 shi2 hou5', tx('quand ?')], ['块钱', 'kuai4 qian2', tx('yuan (à l’oral)')], ['一点', 'yi4 dian3', tx('un peu ; une heure')],
  ['有点儿', 'you3 dianr3', tx('un peu (trop)')], ['上课', 'shang4 ke4', tx('avoir cours')], ['下课', 'xia4 ke4', tx('finir les cours')], ['下班', 'xia4 ban1', tx('finir le travail')], ['下雪', 'xia4 xue3', tx('neiger')], ['今晚', 'jin1 wan3', tx('ce soir')],
  ['昨晚', 'zuo2 wan3', tx('hier soir')], ['周一', 'zhou1 yi1', tx('lundi')], ['周二', 'zhou1 er4', tx('mardi')], ['周三', 'zhou1 san1', tx('mercredi')], ['周四', 'zhou1 si4', tx('jeudi')], ['周五', 'zhou1 wu3', tx('vendredi')],
  ['周六', 'zhou1 liu4', tx('samedi')], ['周日', 'zhou1 ri4', tx('dimanche')], ['星期一', 'xing1 qi1 yi1', tx('lundi')], ['星期二', 'xing1 qi1 er4', tx('mardi')], ['星期三', 'xing1 qi1 san1', tx('mercredi')], ['星期四', 'xing1 qi1 si4', tx('jeudi')],
  ['星期五', 'xing1 qi1 wu3', tx('vendredi')], ['星期六', 'xing1 qi1 liu4', tx('samedi')], ['星期天', 'xing1 qi1 tian1', tx('dimanche')], ['星期日', 'xing1 qi1 ri4', tx('dimanche')], ['太辣', 'tai4 la4', tx('trop pimenté')], ['飞机场', 'fei1 ji1 chang3', tx('aéroport')],
  ['红绿灯', 'hong2 lü4 deng1', tx('feu tricolore')], ['男朋友', 'nan2 peng2 you5', tx('petit ami')], ['女朋友', 'nü3 peng2 you5', tx('petite amie')], ['老公', 'lao3 gong1', tx('mari')], ['老婆', 'lao3 po2', tx('femme, épouse')], ['英语', 'Ying1 yu3', tx('anglais (langue)')],
  ['看电影', 'kan4 dian4 ying3', tx('voir un film')], ['听音乐', 'ting1 yin1 yue4', tx('écouter de la musique')], ['生日快乐', 'sheng1 ri4 kuai4 le4', tx('joyeux anniversaire')], ['新年快乐', 'xin1 nian2 kuai4 le4', tx('bonne année')], ['中秋节', 'Zhong1 qiu1 jie2', tx('fête de la mi-automne')], ['恭喜发财', 'gong1 xi3 fa1 cai2', tx('bonne fortune (Nouvel An chinois)')],
  ['祝', 'zhu4', tx('souhaiter')], ['身份证', 'shen1 fen4 zheng4', tx('carte d’identité')], ['卡', 'ka3', tx('carte')], ['手机号', 'shou3 ji1 hao4', tx('numéro de portable')], ['房卡', 'fang2 ka3', tx('carte de chambre')], ['热水', 're4 shui3', tx('eau chaude')],
  ['头疼', 'tou2 teng2', tx('avoir mal à la tête')], ['早餐', 'zao3 can1', tx('petit-déjeuner')], ['午餐', 'wu3 can1', tx('déjeuner')], ['晚餐', 'wan3 can1', tx('dîner')], ['双人间', 'shuang1 ren2 jian1', tx('chambre double')], ['单人间', 'dan1 ren2 jian1', tx('chambre simple')],
  ['大床房', 'da4 chuang2 fang2', tx('chambre avec un grand lit')], ['售完', 'shou4 wan2', tx('épuisé, tout vendu')], ['请进', 'qing3 jin4', tx('entrez, je vous prie')], ['请坐', 'qing3 zuo4', tx('asseyez-vous, je vous prie')], ['市', 'shi4', tx('ville')], ['区', 'qu1', tx('quartier, district')],
  ['镇', 'zhen4', tx('bourg')], ['村', 'cun1', tx('village')], ['室', 'shi4', tx('salle')], ['店', 'dian4', tx('magasin')], ['馆', 'guan3', tx('établissement (restaurant, musée…)')], ['院', 'yuan4', tx('cour ; établissement')],
  ['局', 'ju2', tx('bureau, administration')], ['厅', 'ting1', tx('salle, hall')], ['园', 'yuan2', tx('jardin, parc')], ['故宫', 'Gu4 gong1', tx('la Cité interdite')], ['酸辣', 'suan1 la4', tx('aigre et pimenté')],
];

// Noms de famille et prénoms courants : caractères absents des mots de l'app, ou lus autrement dans un nom (曾 zēng, 任 rén)
const NOMS = '李li3 唐tang2 曾zeng1 肖xiao1 任ren2 刘liu2 杨yang2 赵zhao4 吴wu2 徐xu2 朱zhu1 郭guo1 罗luo2 宋song4 韩han2 邓deng4 冯feng2 曹cao2 彭peng2 潘pan1 袁yuan2 蔡cai4 蒋jiang3 魏wei4 吕lü3 卢lu2 姚yao2 沈shen3 姜jiang1 崔cui1 谭tan2 汪wang1 廖liao4 贾jia3 邹zou1 孟meng4 秦qin2 邱qiu1 侯hou2 尹yin3 薛xue1 闫yan2 郝hao3 龚gong1 邵shao4 覃qin2 '
  + '宁ning2 芳fang1 娜na4 磊lei3 娟juan1 婷ting2 怡yi2 浩hao4 轩xuan1 梅mei2 玲ling2 兰lan2 琳lin2 倩qian4 莉li4 燕yan4 鑫xin1 萍ping2 斌bin1 鹏peng2 瑞rui4 婉wan3 萱xuan1';

const HAN = /\p{Script=Han}/u;
const MAX = 8;
let index = null, sons = null;

function prepare() {
  index = new Map(dico());
  sons = new Map();
  const ajoute = (hanzi, py, fr) => { for (const h of [hanzi, toTrad(hanzi)]) if (!index.has(h)) index.set(h, { hanzi, py, fr }); };
  [...PANNEAUX, ...COURANTS].forEach(p => ajoute(...p));
  PLATS.forEach(p => ajoute(p.hz, p.py, p.fr));
  CITIES.forEach(c => ajoute(c[1], c[2], c[3]));
  // La lecture d'un caractère hors dictionnaire (un nom propre…) : la plus fréquente dans les mots de l'app
  const vus = {};
  for (const w of [...WORDS, ...[...PANNEAUX, ...COURANTS].map(([hanzi, py]) => ({ hanzi, py }))]) {
    const c = [...w.hanzi].filter(x => HAN.test(x)), s = w.py.replace(/[^a-zü0-9 ]/gi, ' ').trim().split(/\s+/);
    if (c.length === s.length) c.forEach((x, i) => { const v = (vus[x] ||= {}), y = s[i].toLowerCase(); v[y] = (v[y] || 0) + 1; });
  }
  for (const n of NOMS.split(' ')) { const [c, ...p] = n; sons.set(c, p.join('')); sons.set(toTrad(c), p.join('')); }
  for (const [c, v] of Object.entries(vus)) {
    if (sons.has(c)) continue;
    const py = Object.keys(v).sort((a, b) => a.endsWith('5') - b.endsWith('5') || v[b] - v[a])[0]; // le ton neutre (行李) en dernier
    sons.set(c, py); if (!sons.has(toTrad(c))) sons.set(toTrad(c), py);
  }
}

// Une suite de caractères chinois → le moins de morceaux possible, sans laisser de caractère inconnu si on peut l'éviter
function mots(suite) {
  const c = [...suite], cout = Array(c.length + 1).fill(Infinity), long = [];
  cout[c.length] = 0;
  for (let i = c.length - 1; i >= 0; i--) {
    for (let n = Math.min(MAX, c.length - i); n >= 1; n--) {
      const connu = index.has(c.slice(i, i + n).join(''));
      if (!connu && n > 1) continue;
      const v = cout[i + n] + (connu ? (n === 1 ? 1.1 : 1) : 3);
      if (v < cout[i]) { cout[i] = v; long[i] = n; }
    }
  }
  const out = [];
  for (let i = 0; i < c.length; i += long[i]) {
    const t = c.slice(i, i + long[i]).join(''), w = index.get(t);
    out.push({ t, w: w || { hanzi: t, py: sons.get(t) || '', fr: '' } });
  }
  // 不 et 一 changent de ton selon le mot qui suit : bú shì, yí ge, yì běn
  out.forEach((m, i) => {
    const ton = out[i + 1]?.w.py.match(/[1-5]/)?.[0], un = m.t === '一';
    if (!ton || !(un || m.t === '不')) return;
    const n = ton === '4' || (un && /^[个個]/.test(out[i + 1].t)) ? 2 : 4;
    m.w = { ...m.w, py: (un ? 'yi' : 'bu') + n };
  });
  return out;
}

// Les syllabes d'un mot : 喜欢 → ['xi3', 'huan5']
export const sonsDe = m => decoupe(m).flat().flatMap(x => (x.w ? x.w.py.split(' ') : []));

// Le texte → des lignes (une par phrase) de morceaux : { t, w: { id?, hanzi, py, fr } } pour un mot, { t } pour le reste
export function decoupe(texte) {
  if (!index) prepare();
  return texte.split(/\n|(?<=[。！？；!?][”』」]?)(?![”』」。！？!?])/u).map(l => l.trim()).filter(Boolean)
    .map(l => (l.match(/\p{Script=Han}+|\P{Script=Han}+/gu)).flatMap(s => (HAN.test(s) ? mots(s) : [{ t: s }])));
}
