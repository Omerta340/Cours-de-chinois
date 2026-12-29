// Mon village (小镇) : une rue de 13 boutiques tenues par des animaux. Chacune se débloque en progressant,
// puis se construit avec des pièces. Dedans : 6 articles dont le marchand dit le nom et le prix en chinois,
// une phrase utile, et la scène du jeu de rôle qui va avec. Le village rapporte quelques pièces par jour.
// Chaque jour, des missions (servir un client, marchander, faire les courses) ; les boutiques s'embellissent ;
// le marché de nuit (夜市) ouvre quand la rue est complète ; la rue se décore pour les fêtes chinoises.
import { esc, hz, sayBtn, pinyinHTML, speak, speakAll, openSheet, closeSheet, load, save, toast, art } from '../core.js';
import { today } from '../store.js';
import { earnCoins, spendCoins, coins, coinIcon } from '../game.js';
import { gardenReady, gardenProgress, gardenHint, moment, ensureDefs, initGardenScroll, carteBox, montrer } from './jardin.js';
import { roleActions } from './role.js';
import { SCENES } from '../scenes.js';
import { PLATS } from '../cuisine.js';
import { zhPrice } from './jeux.js';
import { sfx } from '../fx.js';
import { currentFete, nouvelAn } from '../fetes.js';
import { piece } from '../hd.js';
import { baoTenue, mascotteChoisie } from '../tresors.js';
import { W, H, Y0, Y1, cielHaut, at, sky, far, hills, voile, glow, feteDecor, lumiere, brumeLoin, meteo, feuillesSol } from '../jardin-dessins.js';
import { SLOT, VW, BASE, KEEPER_Y, street, rueFond, rueVivante, rueAvant, mascotteRue, guirlandeLumieres, QUAI, EAU, rueCarteFond, FLAQUES, shopArt, shopSize, shopLights, keeper, lot, encensoir, DECO_ART, DECO_X, DECO_LIGHT, dragon } from '../village-dessins.js';
import { ouvert, seuilDe } from '../ouvertures.js';
import { tx } from '../i18n.js';

// k : marchand [animal, couleur du tablier, chapeau] ; say : phrase utile [chinois, pinyin, traduction] ;
// items : [chinois, pinyin, traduction, prix en yuans] (des prix dont la voix naturelle existe : 1 à 100, x,5 jusqu'à 20,5, puis de 5 en 5)
// Restaurant des cuisines régionales : un prix par plat (prononçable par la voix naturelle) ;
// la carte change chaque lundi : 12 plats sur 48, les mêmes pour toute la semaine, et tous reviennent en 4 semaines.
const PRIX = { mapo: 22, gongbao: 32, huiguo: 35, chashao: 38, baiqieji: 45, xiajiao: 28, tangcu: 68, congbao: 42, guota: 26, songshu: 88,
  shizitou: 36, yangzhou: 18, cuyu: 58, dongpo: 48, longjing: 78, fotiao: 195, lizhi: 36, haili: 25, duojiao: 75, lajiao: 30, dongan: 46,
  chougui: 85, yipinguo: 65, shaobing: 6, kaoya: 98, zhajiang: 20, jingjiang: 38, xiaolong: 18, congyou: 15, yanduxian: 52, dapanji: 68,
  chuan: 30, zhuafan: 28, guoqiao: 25, qiguo: 58, xianhua: 8, guobaorou: 38, disanxian: 24, dunfentiao: 32, roujiamo: 15, youpomian: 20,
  paomo: 26, boluobao: 8, danta: 8, yuntunmian: 30, luroufan: 16, niuroumian: 35, naicha: 15 };
export const menuWeek = (day = today()) => Math.floor((day + 3) / 7); // semaines du lundi au dimanche (le 1er janvier 1970 était un jeudi)
export function menuOfWeek(day = today()) {
  const w = menuWeek(day) % 4;
  return PLATS.filter((p, i) => i % 4 === w).map(p => [p.hz, p.py, p.fr.replace(/^(Le|La|Les|El|Los|Las) (.)/, (_, a, c) => c.toUpperCase()), PRIX[p.id]]); // sans l'article
}

export const SHOPS = [
  { id: 'chaguan', hz: '茶馆', py: 'cha2 guan3', fr: tx('Maison de thé'), k: ['chat', '#3f9a5a'], need: ['lessons', 1], price: 60, scene: 'the',
    say: ['我想喝茶。', 'wo3|xiang3|he1|cha2.', tx('Je voudrais boire du thé.')],
    items: [['绿茶', 'lv4 cha2', tx('Thé vert'), 15], ['红茶', 'hong2 cha2', tx('Thé noir'), 15], ['花茶', 'hua1 cha2', tx('Thé au jasmin'), 12], ['乌龙茶', 'wu1 long2 cha2', tx('Thé oolong'), 20], ['茶壶', 'cha2 hu2', tx('Théière'), 80], ['月饼', 'yue4 bing5', tx('Gâteau de lune'), 8]] },
  { id: 'mianguan', hz: '面馆', py: 'mian4 guan3', fr: tx('Restaurant de nouilles'), k: ['chien', '#d33a2c', 'toque'], need: ['words', 10], price: 80, scene: 'restaurant',
    say: ['我要一碗面。', 'wo3|yao4|yi4|wan3|mian4.', tx('Je voudrais un bol de nouilles.')],
    items: [['牛肉面', 'niu2 rou4 mian4', tx('Nouilles au bœuf'), 25], ['面条', 'mian4 tiao2', tx('Nouilles'), 15], ['米饭', 'mi3 fan4', tx('Riz'), 2], ['汤', 'tang1', tx('Soupe'), 8], ['啤酒', 'pi2 jiu3', tx('Bière'), 10], ['可乐', 'ke3 le4', tx('Cola'), 5]] },
  { id: 'shuiguo', hz: '水果店', py: 'shui3 guo3 dian4', fr: tx('Marchand de fruits'), k: ['singe', '#ff9a2e'], need: ['lessons', 3], price: 100, scene: 'marche',
    say: ['你好，苹果多少钱？', 'ni3 hao3,|ping2 guo3|duo1 shao5|qian2?', tx('Bonjour, combien coûtent les pommes ?')],
    items: [['苹果', 'ping2 guo3', tx('Pommes (la livre)'), 6], ['香蕉', 'xiang1 jiao1', tx('Bananes (la livre)'), 5], ['西瓜', 'xi1 gua1', tx('Pastèque (la livre)'), 3], ['葡萄', 'pu2 tao5', tx('Raisin (la livre)'), 12], ['橙子', 'cheng2 zi5', tx('Oranges (la livre)'), 8], ['草莓', 'cao3 mei2', tx('Fraises (la boîte)'), 25]] },
  { id: 'jiaozi', hz: '饺子馆', py: 'jiao3 zi5 guan3', fr: tx('Restaurant de raviolis'), k: ['lapin', '#2f7fc1', 'toque'], need: ['scenes', 1], price: 120, scene: 'restaurant',
    say: ['我想吃饺子。', 'wo3|xiang3|chi1|jiao3 zi5.', tx('Je voudrais manger des raviolis.')],
    items: [['饺子', 'jiao3 zi5', tx('Raviolis (une assiette)'), 20], ['包子', 'bao1 zi5', tx('Brioche farcie'), 3], ['馄饨', 'hun2 tun5', tx('Wontons en soupe'), 15], ['汤圆', 'tang1 yuan2', tx('Boulettes de riz sucrées'), 10], ['粥', 'zhou1', tx('Bouillie de riz'), 6], ['春卷', 'chun1 juan3', tx('Rouleaux de printemps'), 12]] },
  { id: 'naicha', hz: '奶茶店', py: 'nai3 cha2 dian4', fr: tx('Boutique de thé au lait'), k: ['canard', '#ff7ab0'], need: ['streak', 3], price: 120,
    say: ['可以用支付宝吗？', 'ke3 yi3|yong4|Zhi1 fu4 bao3|ma5?', tx('Je peux payer avec Alipay ?')],
    items: [['奶茶', 'nai3 cha2', tx('Thé au lait'), 15], ['珍珠奶茶', 'zhen1 zhu1|nai3 cha2', tx('Thé au lait aux perles'), 18], ['咖啡', 'ka1 fei1', tx('Café'), 25], ['果汁', 'guo3 zhi1', tx('Jus de fruits'), 12], ['冰淇淋', 'bing1 qi2 lin2', tx('Glace'), 10], ['矿泉水', 'kuang4 quan2 shui3', tx('Eau minérale'), 2]] },
  { id: 'shudian', hz: '书店', py: 'shu1 dian4', fr: tx('Librairie'), k: ['hibou', '#6a4aa0'], need: ['stories', 2], price: 150,
    say: ['这个多少钱？', 'zhe4 ge5|duo1 shao5|qian2?', tx('Combien coûte ceci ?')],
    items: [['书', 'shu1', tx('Livre'), 45], ['词典', 'ci2 dian3', tx('Dictionnaire'), 60], ['地图', 'di4 tu2', tx('Plan de la ville'), 15], ['明信片', 'ming2 xin4 pian4', tx('Carte postale'), 5], ['笔', 'bi3', tx('Stylo'), 3], ['本子', 'ben3 zi5', tx('Cahier'), 8]] },
  { id: 'youju', hz: '邮局', py: 'you2 ju2', fr: tx('Bureau de poste'), k: ['pigeon', '#2f9a5a', 'casquette'], need: ['friends', 1], price: 150,
    say: ['我想寄一张明信片。', 'wo3|xiang3|ji4|yi4|zhang1|ming2 xin4 pian4.', tx('Je voudrais envoyer une carte postale.')],
    items: [['邮票', 'you2 piao4', tx('Timbre'), 4.5], ['信封', 'xin4 feng1', tx('Enveloppe'), 1], ['包裹', 'bao1 guo3', tx('Colis'), 30], ['快递', 'kuai4 di4', tx('Envoi express'), 20], ['纸箱', 'zhi3 xiang1', tx('Carton'), 6], ['胶带', 'jiao1 dai4', tx('Ruban adhésif'), 4]] },
  { id: 'yaodian', hz: '药店', py: 'yao4 dian4', fr: tx('Pharmacie'), k: ['chevre', '#2f8a5a'], need: ['words', 40], price: 180,
    say: ['我感冒了', 'wo3|gan3 mao4|le5', tx('J’ai un rhume.')],
    items: [['感冒药', 'gan3 mao4 yao4', tx('Médicament contre le rhume'), 25], ['创可贴', 'chuang1 ke3 tie1', tx('Pansements'), 8], ['口罩', 'kou3 zhao4', tx('Masque'), 2], ['纸巾', 'zhi3 jin1', tx('Mouchoirs'), 3], ['维生素', 'wei2 sheng1 su4', tx('Vitamines'), 45], ['体温计', 'ti3 wen1 ji4', tx('Thermomètre'), 20]] },
  // À la banque, les « articles » sont les monnaies : 1 unité étrangère vaut tant de yuans
  { id: 'yinhang', hz: '银行', py: 'yin2 hang2', fr: tx('Banque'), k: ['cochon', '#c7302a'], need: ['level', 8], price: 220, ask: '我要换',
    say: ['我要换钱', 'wo3|yao4|huan4 qian2', tx('Je voudrais changer de l’argent.')],
    items: [['欧元', 'ou1 yuan2', tx('1 euro'), 8], ['美元', 'mei3 yuan2', tx('1 dollar américain'), 7], ['英镑', 'ying1 bang4', tx('1 livre sterling'), 9], ['瑞士法郎', 'Rui4 shi4|fa3 lang2', tx('1 franc suisse'), 8], ['加元', 'jia1 yuan2', tx('1 dollar canadien'), 5], ['港币', 'gang3 bi4', tx('1 dollar de Hong Kong'), 1]] },
  { id: 'jiudian', hz: '酒店', py: 'jiu3 dian4', fr: tx('Hôtel'), k: ['ours', '#c7302a', 'groom'], need: ['scenes', 3], price: 250, scene: 'hotel',
    say: ['我有预订', 'wo3|you3|yu4 ding4', tx('J’ai une réservation.')],
    items: [['单人间', 'dan1 ren2 jian1', tx('Chambre simple (la nuit)'), 300], ['双人间', 'shuang1 ren2 jian1', tx('Chambre double (la nuit)'), 450], ['早饭', 'zao3 fan4', tx('Petit-déjeuner'), 50], ['洗衣', 'xi3 yi1', tx('Blanchisserie'), 30], ['充电宝', 'chong1 dian4 bao3', tx('Batterie externe (location)'), 10], ['出租车', 'chu1 zu1 che1', tx('Taxi pour l’aéroport'), 120]] },
  { id: 'huochezhan', hz: '火车站', py: 'huo3 che1 zhan4', fr: tx('Gare'), k: ['tigre', '#24354f', 'casquette'], need: ['lessons', 10], price: 300, scene: 'gare', ask: '我要去',
    say: ['我要一张去上海的票。', 'wo3|yao4|yi4|zhang1|qu4|Shang4 hai3|de5|piao4.', tx('Je voudrais un billet pour Shanghai.')],
    items: [['北京', 'Bei3 jing1', tx('Billet pour Pékin'), 550], ['上海', 'Shang4 hai3', tx('Billet pour Shanghai'), 135], ['西安', 'Xi1 an1', tx('Billet pour Xi’an'), 515], ['杭州', 'Hang2 zhou1', tx('Billet pour Hangzhou'), 75], ['苏州', 'Su1 zhou1', tx('Billet pour Suzhou'), 40], ['桂林', 'Gui4 lin2', tx('Billet pour Guilin'), 790]] },
  // Le restaurant des cuisines régionales : ses plats viennent de la rubrique Cuisine chinoise (js/cuisine.js)
  { id: 'jiulou', hz: '酒楼', py: 'jiu3 lou2', fr: tx('Restaurant des cuisines régionales'), k: ['panda', '#c7302a', 'toque'], need: ['scenes', 7], price: 350, scene: 'diner',
    say: ['服务员，点菜！', 'fu2 wu4 yuan2,|dian3 cai4!', tx('Serveur, on voudrait commander !')],
    items: menuOfWeek() },
  { id: 'simiao', hz: '寺庙', py: 'si4 miao4', fr: tx('Temple'), k: ['tortue', '#f29a3a'], need: ['level', 15], price: 400,
    say: ['祝你好运！', 'zhu4|ni3|hao3 yun4!', tx('Bonne chance !')],
    items: [['门票', 'men2 piao4', tx('Billet d’entrée'), 30], ['香', 'xiang1', tx('Bâtons d’encens'), 10], ['红绳', 'hong2 sheng2', tx('Fil rouge porte-bonheur'), 5], ['福袋', 'fu2 dai4', tx('Sachet porte-bonheur'), 20], ['平安符', 'ping2 an1 fu2', tx('Amulette de protection'), 15], ['素面', 'su4 mian4', tx('Nouilles végétariennes'), 18]] },
];

// Marché de nuit (夜市) : 6 étals ouverts quand 12 boutiques sont construites (marchands dessinés avec l'étal)
export const NIGHT = [
  { id: 'kaochuan', hz: '烤串', py: 'kao3 chuan4', fr: tx('Brochettes grillées'),
    say: ['不要辣', 'bu2 yao4|la4', tx('Pas épicé, s’il vous plaît.')],
    items: [['羊肉串', 'yang2 rou4 chuan4', tx('Brochette d’agneau'), 5], ['鸡翅', 'ji1 chi4', tx('Aile de poulet'), 8], ['烤玉米', 'kao3 yu4 mi3', tx('Maïs grillé'), 6], ['烤鱿鱼', 'kao3 you2 yu2', tx('Calamar grillé'), 15]] },
  { id: 'choudoufu', hz: '臭豆腐', py: 'chou4 dou4 fu5', fr: tx('Tofu puant'),
    say: ['好吃！', 'hao3 chi1!', tx('C’est délicieux !')],
    items: [['臭豆腐', 'chou4 dou4 fu5', tx('Tofu puant'), 15], ['炸鸡排', 'zha2 ji1 pai2', tx('Escalope de poulet frite'), 18], ['茶叶蛋', 'cha2 ye4 dan4', tx('Œuf au thé'), 2], ['酸梅汤', 'suan1 mei2 tang1', tx('Jus de prune'), 6]] },
  { id: 'tanghulu', hz: '糖葫芦', py: 'tang2 hu2 lu5', fr: tx('Fruits caramélisés'),
    say: ['我要这个。', 'wo3|yao4|zhe4 ge5.', tx('Je voudrais celui-ci.')],
    items: [['糖葫芦', 'tang2 hu2 lu5', tx('Brochette de fruits caramélisés'), 10], ['棉花糖', 'mian2 hua1 tang2', tx('Barbe à papa'), 8], ['糖画', 'tang2 hua4', tx('Dessin en sucre'), 10], ['冰糖草莓', 'bing1 tang2|cao3 mei2', tx('Fraises caramélisées'), 15]] },
  { id: 'jianbing', hz: '煎饼', py: 'jian1 bing5', fr: tx('Crêpes chinoises'),
    say: ['不要香菜。', 'bu2 yao4|xiang1 cai4.', tx('Sans coriandre, s’il vous plaît.')],
    items: [['煎饼果子', 'jian1 bing5|guo3 zi5', tx('Crêpe garnie'), 8], ['加鸡蛋', 'jia1|ji1 dan4', tx('Un œuf en plus'), 2], ['葱油饼', 'cong1 you2 bing3', tx('Galette à la ciboule'), 6], ['手抓饼', 'shou3 zhua1 bing3', tx('Galette feuilletée'), 7]] },
  { id: 'xiaolongxia', hz: '小龙虾', py: 'xiao3 long2 xia1', fr: tx('Écrevisses épicées'),
    say: ['买单！', 'mai3 dan1!', tx('L’addition, s’il vous plaît !')],
    items: [['小龙虾', 'xiao3 long2 xia1', tx('Écrevisses (la livre)'), 60], ['毛豆', 'mao2 dou4', tx('Fèves de soja'), 10], ['炒饭', 'chao3 fan4', tx('Riz sauté'), 12], ['炒面', 'chao3 mian4', tx('Nouilles sautées'), 12]] },
  { id: 'wanju', hz: '玩具', py: 'wan2 ju4', fr: tx('Jouets'),
    say: ['可以便宜一点吗？', 'ke3 yi3|pian2 yi5|yi4 dian3|ma5?', tx('Vous pouvez faire un petit prix ?')],
    items: [['风筝', 'feng1 zheng5', tx('Cerf-volant'), 25], ['气球', 'qi4 qiu2', tx('Ballon'), 5], ['扇子', 'shan4 zi5', tx('Éventail'), 10], ['面具', 'mian4 ju4', tx('Masque'), 20]] },
];

// Décorations à poser devant une boutique construite
export const DECOS = [
  { id: 'pen', hz: '花盆', py: 'hua1 pen2', fr: tx('Pot de fleurs'), price: 30 },
  { id: 'deng', hz: '灯笼', py: 'deng1 long5', fr: tx('Lanterne sur pied'), price: 40 },
  { id: 'shi', hz: '石狮子', py: 'shi2 shi1 zi5', fr: tx('Lion de pierre'), price: 60 },
];

const built = load('village', {}); // { boutique: jour de sa construction }
const decos = load('villageDeco', {}); // { boutique: [décorations posées] }
const has = id => !!built[id];
const hasDeco = (id, d) => (decos[id] || []).includes(d);
const count = () => SHOPS.filter(s => has(s.id)).length;
const nightOpen = () => count() >= 12; // 12 comme avant l'arrivée du restaurant : personne ne perd son marché de nuit
const isOpen = s => has(s.id) || NIGHT.includes(s);
const shopOf = id => SHOPS.find(s => s.id === id) || NIGHT.find(s => s.id === id);
let inside = null;   // boutique ouverte (sinon : la rue)
let fresh = null;    // boutique qui vient d'être construite (elle « pousse » dans la rue)
let zone = 'rue';    // 'rue' ou 'yeshi' (marché de nuit)
let task = null;     // mission en cours

// Loyers : 2 pièces par boutique et par jour (20 au plus), en ouvrant le village
const rentAmount = () => Math.min(20, 2 * count());
function rentOfDay() {
  if (!count() || load('villageRent', 0) === today()) return 0;
  save('villageRent', today());
  const n = rentAmount();
  earnCoins(n, tx('Loyers du village'));
  return n;
}

const fmtPrice = v => `${Math.floor(v)}${v % 1 ? ',5' : ''} ¥`;
export const keeperOf = s => (s.k ? keeper(s.k[0], s.k[1], s.k[2] || '') : ''); // les étals dessinent leur marchand

/* ---------- La rue ---------- */

// Fêtes au village : lampions (Nouvel An, Lanternes, Lune), danse du dragon (Nouvel An, Lanternes),
// cerfs-volants (Qingming), Voie lactée (Qixi) ; les autres fêtes n'ont que le vœu des marchands
// Le grand Nouvel An : les guirlandes montent un mois avant, puis un étal de fête ouvre les portes
const ETAL = [425, 247, 0.6];
function feteLayer(id) {
  const na = nouvelAn(), lamps = ['nouvelan', 'lanternes', 'lune'].includes(id) ? feteDecor('nouvelan') : ['qingming', 'qixi'].includes(id) ? feteDecor(id) : na?.prepare ? feteDecor('nouvelan', na.prepare) : null;
  const etal = na?.ouvert ? `<g class="gd-el" data-act="na-open" role="button" aria-label="${tx('Le grand Nouvel An')}">${at(ETAL[0], ETAL[1], piece('na-etal'), ETAL[2])}</g>` : '';
  const parade = ['nouvelan', 'lanternes'].includes(id) ? `<g class="vg-parade" pointer-events="none">${at(0, 236, dragon())}</g>` : '';
  return { sky: lamps?.body || '', glows: lamps?.glows || [], front: etal + parade, lampes: etal ? [[ETAL[0] - 30, ETAL[1] - 34], [ETAL[0] + 30, ETAL[1] - 34]] : [] };
}

const decoX = (w, d) => -w / 2 + DECO_X[d]; // place d'une décoration, depuis le milieu de la façade

function streetSVG() {
  ensureDefs();
  const { time, season, weather } = moment();
  const ctx = { season, time, lit: time === 'nuit' || time === 'soir' };
  const fete = currentFete();
  const fx = feteLayer(fete?.id);
  const lights = [...fx.lampes];
  const parts = SHOPS.map((s, i) => {
    const x = SLOT(i);
    if (has(s.id)) {
      const { w } = shopSize(s.id);
      lights.push(...shopLights(s.id).map(([lx, ly]) => [x + lx, BASE + ly]));
      if (hasDeco(s.id, 'deng')) lights.push([x + decoX(w, 'deng') + DECO_LIGHT[0], KEEPER_Y - 2 + DECO_LIGHT[1]]);
      return `<g class="gd-el ${fresh === s.id ? 'gd-new' : ''}" data-act="village-tap" data-id="${s.id}" role="button" aria-label="${esc(`${s.hz} ${s.fr}`)}">
        ${at(x, BASE, shopArt(s.id, ctx))}${s.id === 'simiao' ? at(x, KEEPER_Y - 4, encensoir()) : ''}
        ${DECOS.filter(d => hasDeco(s.id, d.id)).map(d => at(x + decoX(w, d.id), KEEPER_Y - 2, DECO_ART[d.id](ctx.lit))).join('')}${at(x + w / 2 - 12, KEEPER_Y, keeperOf(s))}</g>`;
    }
    return `<g class="gd-el" data-act="village-lot" data-id="${s.id}" role="button" aria-label="${esc(`${s.hz} ${s.fr}`)}">${at(x, BASE + 4, lot(s.hz, gardenReady(s)))}</g>`;
  }).join('');
  const bat = SHOPS.map(s => has(s.id) && s.id), avant = rueAvant(season, VW, ctx.lit, bat);
  const fetes = fx.glows.map(([x, y, r]) => [x * VW / W, y, r]);
  // La nuit, chaque lampe éclaire vraiment : la façade, les pavés devant la porte, et une traînée dans l'eau
  const lampes = ctx.lit ? [...bat.flatMap((id, i) => (id ? eclaire(SLOT(i), BASE, 1) : [])), ...lights.map(([x, y]) => [x, y, 24, 0.8]), ...avant.lumieres.flatMap(([x, y]) => [[x, y, 54, 0.95], [x, QUAI - 4, 62, 0.75, 0.3], [x, EAU + 28, 9, 0.8, 3.6]]), ...guirlandeLumieres(bat).map(([x, y]) => [x, y, 17, 0.8]), ...fetes.map(([x, y, r]) => [x, y, r * 2, 0.8])] : [];
  const glows = ctx.lit ? `<g pointer-events="none">${[...[...lights, ...avant.lumieres].map(([x, y]) => glow(x, y, 11)), ...fetes.map(l => glow(...l))].map(lueur).join('')}</g>` : '';
  const wide = s => `<g transform="scale(${VW / W} 1)">${s}</g>`; // décor du jardin (largeur W) étiré à la rue
  return `<svg class="garden-svg" data-heure="${time}" data-meteo="${weather}" data-saison="${season}" viewBox="0 ${Y0} ${VW} ${Y1 - Y0}" role="img" aria-label="${tx('Mon village : {n} boutiques sur {total}', { n: count(), total: SHOPS.length })}">
    ${wide(cielHaut(time))}<rect width="${VW}" height="${H}" fill="url(#gv-ciel-${time})"/>${sky(time)}${wide(far(season) + brumeLoin(time) + hills(season) + brumeLoin(time, 0.45) + fx.sky)}${street(season)}${avant.eau}${rueFond(bat, ctx.lit)}<g id="vg-boutiques">${parts}</g>${rueVivante(time, weather)}${feuillesSol(season, VW, 226, QUAI - 8)}${fx.front}${mascotteRue(baoTenue(), time, weather === 'pluie', 246)}${avant.body}${wide(lumiere(time, Y0, Y1 - Y0))}${voile(time, lampes, VW, Y0, Y1 - Y0)}${glows}<g pointer-events="none">${wide(meteo(time, weather, [FLAQUES[0][0] * W / VW, FLAQUES[0][1], FLAQUES[0][2] * W / VW, FLAQUES[0][3]], Y0, Y1 - Y0))}</g></svg>`;
}

const lueur = (g, i) => `<g class="gd-glow" style="--delay:-${(i * 0.37).toFixed(2)}s">${g}</g>`; // lueurs qui vacillent, décalées

// Ce qu'éclaire une maison au pied (x, y) : sa façade, le sol devant elle, une traînée dans l'eau
const eclaire = (x, y, k) => [[x, y - 32, 72 * k, 0.92, 0.9], [x, y + 20, 74 * k, 0.8, 0.42], [x, EAU + 34, 20 * k, 0.7, 2]];

// Le marché de nuit : toujours la nuit, des lampions au-dessus des étals
const NSLOT = i => 140 + i * 264, NK = 1.4, NY = BASE + 24; // étals agrandis, posés sur la chaussée
function nightSVG() {
  ensureDefs();
  const { season } = moment();
  const ctx = { season, time: 'nuit', lit: true };
  const lamps = feteDecor('nouvelan');
  const parts = NIGHT.map((s, i) => `<g class="gd-el" data-act="village-tap" data-id="${s.id}" role="button" aria-label="${esc(`${s.hz} ${s.fr}`)}">${at(NSLOT(i), NY, shopArt(s.id, ctx), NK)}</g>`).join('');
  const avant = rueAvant(season, W, true, NIGHT.map(s => s.id), NSLOT);
  const lampes = [...NIGHT.flatMap((_, i) => eclaire(NSLOT(i), NY, 1.7)), ...lamps.glows.map(([x, y, r]) => [x, y, r * 2, 0.8]), ...avant.lumieres.flatMap(([x, y]) => [[x, QUAI - 4, 62, 0.75, 0.3], [x, EAU + 28, 9, 0.8, 3.6]])];
  const glows = [...NIGHT.flatMap((s, i) => shopLights(s.id).map(([x, y]) => glow(NSLOT(i) + x * NK, NY + y * NK, 14))), ...lamps.glows.map(([x, y, r]) => glow(x, y, r)), ...avant.lumieres.map(([x, y]) => glow(x, y, 11))].map(lueur).join('');
  return `<svg class="garden-svg" data-heure="nuit" viewBox="0 ${Y0} ${W} ${Y1 - Y0}" role="img" aria-label="${tx('Le marché de nuit')}">
    ${cielHaut('nuit')}${sky('nuit')}${far(season)}${brumeLoin('nuit')}${hills(season)}${lamps.body}${street(season)}${avant.eau}${voile('nuit', lampes, W, Y0, Y1 - Y0)}${parts}${mascotteRue(baoTenue(), 'nuit', false, NY + 28)}${avant.body}<g pointer-events="none">${glows}</g></svg>`;
}

// Petit tableau d'une boutique (ou de son terrain) pour sa carte
function thumbHTML(s) {
  const { w, h } = shopSize(s.id);
  const body = isOpen(s) ? `${shopArt(s.id, { season: 'printemps', time: 'jour', lit: false })}${at(w / 2 - 8, 8, keeperOf(s))}` : lot(s.hz, gardenReady(s));
  const box = isOpen(s) ? `${-w / 2 - 22} ${-h - 34} ${w + 44} ${h + 46}` : '-70 -84 140 92';
  return `<svg class="gi-art vg-thumb" viewBox="${box}" aria-hidden="true">${body}</svg>`;
}

// Toucher la carte (hors de ses boutons) : la vue va à la boutique dans la scène
const voirAttr = s => `data-act="village-voir" data-id="${s.id}" role="button" tabindex="0" aria-label="${esc(tx('Voir dans le village : {nom}', { nom: s.fr }))}"`;
function shopCardHTML(s) {
  const names = `<div class="gi-pic">${thumbHTML(s)}</div>
    <div class="gi-zh"><span class="hz">${hz(s.hz, s.py)}</span></div><div class="gi-py">${pinyinHTML(s.py)}</div><b class="gi-fr">${s.fr}</b>`;
  if (isOpen(s)) return `<div class="garden-item gi-voir" ${voirAttr(s)}>${names}<div class="gi-foot">${sayBtn(s.hz)}<button class="btn small" data-act="village-enter" data-id="${s.id}">${tx('Entrer')}</button></div></div>`;
  if (gardenReady(s)) {
    return `<div class="garden-item ready gi-voir" ${voirAttr(s)}>${names}
      <button class="btn small gi-buy ${coins() < s.price ? 'short' : ''}" data-act="village-build" data-id="${s.id}">${tx('Construire')} · ${coinIcon()} ${s.price}</button></div>`;
  }
  const n = s.need[1], cur = gardenProgress(s);
  return `<div class="garden-item locked gi-voir" ${voirAttr(s)}>${names}
    <small class="gi-hint">${tx('Pour la débloquer : {cond}', { cond: gardenHint(s) })}</small>
    <div class="gi-prog"><span class="bar"><i style="width:${Math.round((cur / n) * 100)}%"></i></span><small>${cur} / ${n}</small></div>
    <small class="gi-price">${coinIcon()} ${s.price}</small></div>`;
}

function streetHTML(rent) {
  const mine = SHOPS.filter(s => has(s.id));
  const ready = SHOPS.filter(s => !has(s.id) && gardenReady(s));
  const locked = SHOPS.filter(s => !has(s.id) && !gardenReady(s));
  const night = zone === 'yeshi' && nightOpen();
  const fete = currentFete();
  return `
    <div class="sheet-list garden-sheet village-sheet plein">
      <div class="garden big plein">
        <div class="garden-haut"><div class="garden-title"><h2>${tx('Mon village')} <span class="muted small">${mine.length} / ${SHOPS.length}</span></h2></div>
          <div class="garden-caption" aria-live="polite">${night ? tx('Touchez un étal pour entendre son nom') : mine.length ? tx('Touchez une boutique pour entendre son nom') : tx('Touchez un terrain pour voir ce qu’il faut pour bâtir')}</div></div>
        <div class="garden-scroll" data-garden-scroll="${night ? 'village-yeshi' : 'village'}">${night ? nightSVG() : streetSVG()}</div>
        <div class="garden-bas">${carteVillage(night)}
          ${nightOpen() ? `<div class="vg-zones">${[['rue', `小镇 · ${tx('La rue')}`], ['yeshi', `夜市 · ${tx('Le marché de nuit')}`]].map(([z, label]) => `<button class="btn small ${zone === z ? '' : 'ghost'}" data-act="village-zone" data-z="${z}">${label}</button>`).join('')}</div>` : ''}</div>
      </div>
      ${rent ? `<div class="garden-harvest">${coinIcon()}<span><b>${tx('Loyers du jour : +{n} pièces', { n: rent })}</b><br><small>${tx('Chaque boutique vous rapporte 2 pièces par jour (20 au plus), quand vous passez au village.')}</small></span></div>` : ''}
      ${fete ? `<p class="small">${art(fete.e)} ${tx('Le village est décoré pour la fête : {fete}.', { fete: `${hz(fete.hz)} ${esc(fete.fr)}` })}</p>` : ''}
      <details class="coll-more garden-how"><summary>${tx('Comment ça marche ?')}</summary><p class="small muted">${tx('Chaque boutique se débloque en progressant, puis se construit avec des pièces. Entrez : le marchand vous dit le nom et le prix de chaque article en chinois.')}</p></details>
      <p class="small muted">${night ? tx('Touchez un étal pour le voir dans le marché.') : tx('Touchez une boutique pour la voir dans la rue.')}</p>
      ${night ? `<h3 class="section-title">${tx('Les étals')} <span class="muted small">${NIGHT.length}</span></h3>
        <div class="garden-list">${NIGHT.map(shopCardHTML).join('')}</div>` : `${mine.length ? missionsHTML() : ''}
      ${nightOpen() ? '' : `<p class="small muted vg-teaser">夜市 · ${tx('Le marché de nuit ouvre quand 12 boutiques sont construites ({n} / 12).', { n: mine.length })}</p>`}
      ${ready.length ? `<h3 class="section-title">${tx('À construire')} <span class="muted small">${ready.length}</span></h3>
        <div class="garden-list">${ready.map(shopCardHTML).join('')}</div>` : ''}
      ${mine.length ? `<h3 class="section-title">${tx('Mes boutiques')} <span class="muted small">${mine.length}</span></h3>
        <div class="garden-list">${mine.map(shopCardHTML).join('')}</div>` : ''}
      ${locked.length ? `<details class="coll-more" ${mine.length ? '' : 'open'}><summary>${tx('À débloquer')} <small>${locked.length}</small></summary>
        <div class="garden-list">${locked.map(shopCardHTML).join('')}</div></details>` : ''}`}
    </div>`;
}

const pt = (x, w, y, vide) => `<i${vide ? ' class="vide"' : ''} style="left:${((x / w) * 100).toFixed(2)}%;top:${(((y - Y0) / (Y1 - Y0)) * 100).toFixed(2)}%"></i>`;
function carteVillage(night) {
  const { time, season } = moment();
  return carteBox(night ? rueCarteFond(season, 'nuit', W) : rueCarteFond(season, time, VW),
    night ? NIGHT.map((s, i) => pt(NSLOT(i), W, NY - 30)).join('') : SHOPS.map((s, i) => pt(SLOT(i), VW, BASE - 28, !has(s.id))).join(''),
    tx('Plan du village : glissez pour vous déplacer'));
}

/* ---------- L'intérieur d'une boutique ---------- */

function insideHTML(s) {
  const { w, h } = shopSize(s.id);
  const sc = s.scene && SCENES.find(x => x.id === s.scene);
  const [zh, py, fr] = s.say;
  return `
    <div class="sheet-list village-sheet">
      <button class="link vg-back" data-act="village-back">‹ ${tx('Retour à la rue')}</button>
      <div class="vg-head">
        <svg class="vg-head-art" viewBox="${-w / 2 - 22} ${-h - 34} ${w + 44} ${h + 46}" aria-hidden="true">${shopArt(s.id, { season: moment().season, time: 'jour', lit: false })}${at(w / 2 - 8, 8, keeperOf(s))}</svg>
        <div><h2><span class="hz">${hz(s.hz, s.py)}</span></h2><div class="gi-py">${pinyinHTML(s.py)}</div><b>${s.fr}</b></div>
      </div>
      <p class="small muted">${tx('Touchez un article : le marchand dit son nom, puis son prix.')}${s.id === 'jiulou' ? ` ${tx('La carte change chaque lundi.')}` : ''}</p>
      <div class="garden-list vg-items">${s.items.map(([ih, ipy, ifr, v], i) => { const p = zhPrice(v); return `
        <button class="garden-item vg-item" data-act="village-item" data-id="${s.id}" data-i="${i}">
          <div class="gi-zh"><span class="hz">${hz(ih, ipy)}</span></div><div class="gi-py">${pinyinHTML(ipy)}</div><b class="gi-fr">${ifr}</b>
          <span class="vg-price"><b>${fmtPrice(v)}</b> <span class="hz">${hz(p.hz, p.py)}</span></span>
        </button>`; }).join('')}</div>
      <h3 class="section-title">${tx('La phrase utile')}</h3>
      <div class="card vg-say"><div><span class="hz">${hz(zh, py)}</span><div class="gi-py">${pinyinHTML(py)}</div><small>${fr}</small></div>${sayBtn(zh)}</div>
      ${sc ? `<button class="btn ghost wide" data-act="village-scene" data-id="${sc.id}">${tx('Jouer la scène « {titre} »', { titre: sc.title })}</button>` : ''}
      ${has(s.id) ? decoHTML(s) : ''}
    </div>`;
}

function decoHTML(s) {
  return `<h3 class="section-title">${tx('Embellir la boutique')}</h3>
    <div class="garden-list">${DECOS.map(d => `<div class="garden-item">
      <div class="gi-pic"><svg class="gi-art" viewBox="-16 -40 32 44" aria-hidden="true">${DECO_ART[d.id](false)}</svg></div>
      <div class="gi-zh"><span class="hz">${hz(d.hz, d.py)}</span></div><div class="gi-py">${pinyinHTML(d.py)}</div><b class="gi-fr">${d.fr}</b>
      ${hasDeco(s.id, d.id) ? `<small class="muted">${tx('Posé devant la boutique')}</small>`
        : `<button class="btn small gi-buy ${coins() < d.price ? 'short' : ''}" data-act="village-deco" data-id="${s.id}" data-d="${d.id}">${tx('Poser')} · ${coinIcon()} ${d.price}</button>`}</div>`).join('')}</div>`;
}

/* ---------- Missions du jour : servir un client, marchander, faire les courses ---------- */
// Une mission = des étapes : on écoute (say), on choisit (choices, ok), puis le marchand répond (after).
// Pièces gagnées les premières fois du jour (moitié après une erreur) ; ensuite, entraînement libre.

const MISSIONS = { client: { max: 3, coins: 5 }, haggle: { max: 1, coins: 10 }, courses: { max: 1, coins: 15 } };
const NO_HAGGLE = new Set(['yinhang', 'huochezhan', 'yaodian', 'youju', 'simiao']); // on n'y marchande pas
const ANIMALS = ['chat', 'chien', 'singe', 'lapin', 'canard', 'hibou', 'pigeon', 'chevre', 'cochon', 'ours', 'tigre', 'tortue'];
const missionDay = () => { const d = load('villageDay', {}); return d.d === today() ? d : { d: today() }; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
// Prix dont la voix naturelle existe : entiers jusqu'à 100, puis de 5 en 5 jusqu'à 995
const voiced = v => Number.isInteger(v) && v >= 1 && (v <= 100 || (v <= 995 && v % 5 === 0));
// Le bon prix et deux prix voisins (dont l'inverse : 15 / 50), tous prononçables
export function priceChoices(v) {
  const swap = v >= 10 && v < 100 ? +String(v).split('').reverse().join('') : 0;
  const near = [...new Set(shuffle([swap, v + 1, v - 1, v + 2, v - 2, v + 10, v - 10, v + 5, v - 5].filter(x => x !== v && voiced(x))))];
  return shuffle([v, ...near.slice(0, 2)]);
}
const priceStep = (q, say, v, extra = {}) => { const c = priceChoices(v); return { q, say, choices: c.map(x => ({ price: x })), ok: c.indexOf(v), ...extra }; };

export const MAKE = {
  client() {
    const s = pick(SHOPS.filter(x => has(x.id)));
    const i = Math.floor(Math.random() * s.items.length), it = s.items[i];
    // 6 choix au plus (le restaurant a 12 plats)
    const idx = s.items.length > 6 ? shuffle([i, ...shuffle([...s.items.keys()].filter(j => j !== i)).slice(0, 5)]) : [...s.items.keys()];
    return { shop: s, steps: [{ q: tx('Un client entre. Écoutez sa commande : que veut-il ?'), say: [s.ask || '我要', it[0]],
      choices: idx.map(j => ({ hz: s.items[j][0], py: s.items[j][1] })), ok: idx.indexOf(i), after: [it[0], zhPrice(it[3]).hz], note: `${it[0]} · ${it[2]} · ${fmtPrice(it[3])}` }] };
  },
  haggle() {
    const pool = SHOPS.filter(x => has(x.id) && !NO_HAGGLE.has(x.id)).flatMap(x => x.items.filter(it => voiced(it[3]) && it[3] >= 10).map(it => [x, it]));
    if (!pool.length) return null;
    const [s, it] = pick(pool), p = it[3];
    const low = p > 100 ? Math.round((p * 0.8) / 5) * 5 : Math.round(p * 0.8);
    const lines = shuffle([['太贵了！便宜一点吧。', 'tai4|gui4|le5!|pian2 yi5|yi4 dian3|ba5.'], ['好的，我要了。', 'hao3 de5,|wo3|yao4|le5.'], ['谢谢，再见。', 'xie4 xie5,|zai4 jian4.']]);
    return { shop: s, steps: [
      { q: tx('Le marchand annonce son prix. Que répondez-vous pour marchander ?'), item: it, say: [it[0], zhPrice(p).hz],
        choices: lines.map(([h, py]) => ({ hz: h, py })), ok: lines.findIndex(l => l[0].startsWith('太贵')), after: ['太贵了！便宜一点吧。'], note: tx('« C’est trop cher ! Faites-moi un petit prix. »') },
      priceStep(tx('Le marchand baisse son prix. Combien demande-t-il maintenant ?'), ['好吧', zhPrice(low).hz], low, { note: tx('Vous économisez {n} ¥ !', { n: p - low }) }),
    ] };
  },
  courses() {
    const pool = SHOPS.filter(x => has(x.id) && x.id !== 'yinhang').flatMap(x => x.items.filter(it => voiced(it[3]) && it[3] <= 30));
    if (pool.length < 3) return null;
    const list = shuffle(pool).slice(0, 3), total = list.reduce((n, it) => n + it[3], 0);
    return { list, steps: [
      ...list.map((it, k) => priceStep(tx('Article {n} sur 3 : écoutez son prix.', { n: k + 1 }), [it[0], zhPrice(it[3]).hz], it[3], { item: it })),
      priceStep(tx('Le marchand dit le total. Vous payez avec un billet de 100 ¥ : combien vous rend-il ?'), ['一共', zhPrice(total).hz], 100 - total,
        { after: ['找你', zhPrice(100 - total).hz], note: tx('Total : {total} ¥ · monnaie : {rendu} ¥', { total, rendu: 100 - total }) }),
    ] };
  },
};

function missionsHTML() {
  const day = missionDay();
  const row = (kind, title, sub) => { const m = MISSIONS[kind], n = Math.min(day[kind] || 0, m.max); return `
    <button class="vg-task ${n >= m.max ? 'done' : ''}" data-act="village-task" data-kind="${kind}"><b>${title}</b><small>${sub}</small>
      <span class="vg-task-n">${n} / ${m.max} · ${coinIcon()} +${m.coins}</span></button>`; };
  return `<h3 class="section-title">${tx('Aujourd’hui au village')}</h3>
    <div class="vg-tasks">${row('client', tx('Servir un client'), tx('Écoutez sa commande'))}${row('haggle', tx('Marchander'), tx('Faites baisser un prix'))}${row('courses', tx('Faire les courses'), tx('3 prix, puis la monnaie'))}</div>`;
}

const TASK_TITLE = () => ({ client: tx('Servir un client'), haggle: tx('Marchander'), courses: tx('Faire les courses') });
function taskHTML() {
  const t = task, st = t.steps[t.i];
  const who = at(0, 0, keeper(t.who[0], t.who[1]));
  const head = `<button class="link" data-act="village-back">‹ ${tx('Retour à la rue')}</button>
    <p class="eyebrow">${TASK_TITLE()[t.kind]}${t.steps.length > 1 ? ` · ${Math.min(t.i + 1, t.steps.length)} / ${t.steps.length}` : ''}</p>
    <div class="vg-head"><svg class="vg-task-art" viewBox="-22 -47 44 50" aria-hidden="true">${who}</svg>
      <div>${t.shop ? `<span class="hz">${hz(t.shop.hz, t.shop.py)}</span> <b>${t.shop.fr}</b>` : ''}${t.list ? t.list.map(it => `<div><span class="hz">${hz(it[0], it[1])}</span> <small>${it[2]}</small></div>`).join('') : ''}</div></div>`;
  if (t.end != null) {
    return `<div class="sheet-list village-sheet">${head}
      <div class="garden-harvest">${coinIcon()}<span><b>${t.end ? tx('Mission réussie : +{n} pièces', { n: t.end }) : tx('Mission réussie !')}</b><br>
        <small>${t.end ? tx('Bravo, le marchand est ravi.') : tx('Les pièces de cette mission sont déjà gagnées aujourd’hui : entraînement libre.')}</small></span></div>
      <button class="btn wide" data-act="village-task" data-kind="${t.kind}">${tx('Encore une fois')}</button>
      <button class="btn ghost wide" data-act="village-back">${tx('Retour à la rue')}</button></div>`;
  }
  const label = c => (c.price != null ? `<b>${fmtPrice(c.price)}</b>` : `<span class="hz">${hz(c.hz, c.py)}</span><span class="opt-fr">${pinyinHTML(c.py)}</span>`);
  return `<div class="sheet-list village-sheet">${head}
    ${st.item ? `<div class="card vg-say"><div><span class="hz">${hz(st.item[0], st.item[1])}</span><div class="gi-py">${pinyinHTML(st.item[1])}</div><small>${st.item[2]}</small></div></div>` : ''}
    <p><b>${st.q}</b></p>
    <button class="btn ghost" data-act="village-listen">${tx('Réécouter')}</button>
    <div class="opts text vg-opts">${st.choices.map((c, i) => `<button class="opt ${t.solved && i === st.ok ? 'right' : ''} ${t.wrong.includes(i) ? 'wrong' : ''}" data-act="village-answer" data-i="${i}" ${t.solved || t.wrong.includes(i) ? 'disabled' : ''}>${label(c)}</button>`).join('')}</div>
    ${t.solved ? `${st.note ? `<p class="small">${st.note}</p>` : ''}<button class="btn wide" data-act="village-next">${t.i + 1 < t.steps.length ? tx('Suivant') : tx('Terminer')}</button>` : ''}
  </div>`;
}

function finishTask() {
  const d = missionDay(), m = MISSIONS[task.kind], n = d[task.kind] || 0;
  task.end = n < m.max ? (task.misses ? Math.ceil(m.coins / 2) : m.coins) : 0;
  d[task.kind] = n + 1;
  save('villageDay', d);
  if (task.end) { earnCoins(task.end, tx('Missions du village')); sfx('coin'); }
}

/* ---------- Ouverture et actions ---------- */

export function openVillage() {
  if (!ouvert('village')) { toast(tx('Mon village s’ouvre après l’unité {n}.', { n: seuilDe('village') })); return; }
  const rent = inside || task ? 0 : rentOfDay();
  const s = inside && shopOf(inside);
  openSheet(task ? taskHTML() : s ? insideHTML(s) : streetHTML(rent));
  if (!s && !task) initGardenScroll();
  if (rent) sfx('coin');
  fresh = null;
}

// Redessiner la fiche sans revenir en haut
function keepScroll(fn) {
  const p = document.querySelector('.sheet-panel'), y = p?.scrollTop;
  fn();
  if (p) p.scrollTop = y;
}

// Ce que disent les passants de la rue, dans l'ordre des PASSAGES (village-dessins.js) ; toucher un passant le fait parler
const PASSANTS = pluie => [
  pluie ? ['下雨了！', 'xia4 yu3 le5', tx('Il pleut !')] : ['你好！', 'ni3 hao3', tx('Bonjour !')],
  ['我去买菜。', 'wo3 qu4 mai3 cai4', tx('Je vais faire les courses.')],
  ['借过一下！', 'jie4 guo4 yi2 xia4', tx('Pardon, je passe !')],
  ['吃饭了吗？', 'chi1 fan4 le5 ma5', tx('Tu as mangé ? (une façon de dire bonjour)')],
  ['要坐车吗？', 'yao4 zuo4 che1 ma5', tx('Vous voulez monter ?')],
  ['小心车！', 'xiao3 xin1 che1', tx('Attention, vélo !')],
  ['喵～', 'miao1', tx('Miaou !')],
];

// Ce que dit la mascotte en promenade : une phrase différente à chaque toucher
let dit = 0;
const MASCOTTE_DIT = () => [
  ...(moment().weather === 'pluie' && zone === 'rue' ? [['我们一起打伞吧！', 'wo3 men5 yi4 qi3 da3 san3 ba5', tx('Partageons mon parapluie !')]] : []),
  ...(moment().time === 'nuit' || zone === 'yeshi' ? [['晚上的灯笼真漂亮！', 'wan3 shang5 de5 deng1 long5 zhen1 piao4 liang5', tx('Comme les lanternes sont belles le soir !')]] : []),
  ['我们去逛街吧！', 'wo3 men5 qu4 guang4 jie1 ba5', tx('Allons faire les boutiques !')],
  ['好香啊！我饿了。', 'hao3 xiang1 a5!|wo3 e4 le5.', tx('Que ça sent bon ! J’ai faim.')],
  ['这条街真热闹！', 'zhe4 tiao2 jie1 zhen1 re4 nao5', tx('Cette rue est vraiment animée !')],
  ['你想买什么？', 'ni3 xiang3 mai3 shen2 me5', tx('Qu’est-ce que tu veux acheter ?')],
  ['我最喜欢这里！', 'wo3 zui4 xi3 huan5 zhe4 li3', tx('C’est ici que je préfère être !')],
];

function caption(node, html) {
  const box = node.closest('.garden')?.querySelector('.garden-caption');
  if (box) box.innerHTML = html;
  return box;
}

function phrase(node, [h, py, fr]) {
  const b = caption(node, `<span class="hz">${hz(h, py)}</span> ${pinyinHTML(py)} · <b>${fr}</b>`);
  if (b) b.dataset.last = '';
}

export const villageActions = {
  'village-open'() { inside = null; task = null; openVillage(); },
  'village-back'() { inside = null; task = null; openVillage(); },
  'village-zone'(el) { zone = el.dataset.z; openVillage(); },
  'village-enter'(el) {
    inside = el.dataset.id;
    openVillage();
    speak(currentFete()?.wish || '欢迎光临！'); // en période de fête, le marchand souhaite la fête
  },
  // Depuis la liste : la vue va à la boutique (ou au terrain), elle brille et dit son nom
  'village-voir'(el) {
    const n = el.closest('.garden-sheet')?.querySelector(`.garden.big .gd-el[data-id="${el.dataset.id}"]`);
    if (!n) return;
    const cap = n.closest('.garden')?.querySelector('.garden-caption');
    if (cap) cap.dataset.last = '';
    montrer(n);
    villageActions[n.dataset.act](n);
  },
  // 1er toucher : le nom de la boutique ; toucher encore : on entre
  'village-tap'(node) {
    const s = shopOf(node.dataset.id);
    if (!s) return;
    const box = node.closest('.garden')?.querySelector('.garden-caption');
    if (box?.dataset.last === s.id) { villageActions['village-enter'](node); return; }
    speak(s.hz);
    const b = caption(node, `<span class="hz">${hz(s.hz, s.py)}</span> ${pinyinHTML(s.py)} · <b>${s.fr}</b> <button class="link" data-act="village-enter" data-id="${s.id}">${tx('Entrer')} ›</button>`);
    if (b) b.dataset.last = s.id;
    node.classList.remove('gd-tap'); void node.getBBox(); node.classList.add('gd-tap');
  },
  'village-passant'(node) {
    const p = PASSANTS(moment().weather === 'pluie')[+node.dataset.p];
    if (!p) return;
    speak(p[0]);
    phrase(node, p);
  },
  // La mascotte : son cri, un petit saut, puis sa phrase
  'village-mascotte'(node) {
    const L = MASCOTTE_DIT(), p = L[dit++ % L.length];
    sfx(`cri-${mascotteChoisie()}`);
    setTimeout(() => speak(p[0]), 700);
    phrase(node, p);
    node.classList.remove('saute'); void node.getBBox(); node.classList.add('saute');
  },
  'village-lot'(node) {
    const s = shopOf(node.dataset.id);
    if (!s) return;
    speak(s.hz);
    const box = caption(node, gardenReady(s)
      ? `<span class="hz">${hz(s.hz, s.py)}</span> <b>${s.fr}</b> <button class="btn small" data-act="village-build" data-id="${s.id}">${tx('Construire')} · ${coinIcon()} ${s.price}</button>`
      : `<span class="hz">${hz(s.hz, s.py)}</span> <b>${s.fr}</b> · ${tx('Pour la débloquer : {cond}', { cond: gardenHint(s) })} (${gardenProgress(s)} / ${s.need[1]})`);
    if (box) box.dataset.last = '';
  },
  'village-build'(el) {
    const s = shopOf(el.dataset.id);
    if (!s || has(s.id) || !gardenReady(s)) return;
    if (!spendCoins(s.price)) { sfx('ko'); toast(tx('Il vous manque {n} pièces pour construire cette boutique.', { n: s.price - coins() })); return; }
    built[s.id] = today();
    save('village', built);
    fresh = s.id;
    sfx('chime');
    toast(tx('Nouvelle boutique : {nom} ! Son marchand vous attend.', { nom: `${s.hz} ${s.fr}` }));
    inside = null;
    openVillage();
    speak(s.hz);
  },
  'village-item'(el) {
    const s = shopOf(el.dataset.id);
    const it = s?.items[+el.dataset.i];
    if (!it) return;
    speakAll([it[0], zhPrice(it[3]).hz]);
  },
  'village-deco'(el) {
    const s = shopOf(el.dataset.id), d = DECOS.find(x => x.id === el.dataset.d);
    if (!s || !d || !has(s.id) || hasDeco(s.id, d.id)) return;
    if (!spendCoins(d.price)) { sfx('ko'); toast(tx('Il vous manque {n} pièces.', { n: d.price - coins() })); return; }
    (decos[s.id] ||= []).push(d.id);
    save('villageDeco', decos);
    sfx('chime');
    speak(d.hz);
    el.outerHTML = `<small class="muted">${tx('Posé devant la boutique')}</small>`;
  },
  'village-task'(el) {
    const kind = el.dataset.kind, t = MAKE[kind]?.();
    if (!t) { toast(tx('Il faut d’autres boutiques pour cette mission : construisez-en une de plus.')); return; }
    const who = pick(ANIMALS.filter(a => a !== t.shop?.k[0]));
    task = { ...t, kind, who: [who, pick(['#2f7fc1', '#e8913a', '#3f9a5a', '#6a4aa0', '#e0407a'])], i: 0, misses: 0, wrong: [], solved: false };
    inside = null;
    openVillage();
    speakAll(task.steps[0].say);
  },
  'village-listen'() { if (task?.steps[task.i]) speakAll(task.steps[task.i].say); },
  'village-answer'(el) {
    const st = task?.steps[task.i], i = +el.dataset.i;
    if (!st || task.solved || task.wrong.includes(i)) return;
    if (i === st.ok) { task.solved = true; sfx('ok'); if (st.after) speakAll(st.after); } else { task.wrong.push(i); task.misses++; sfx('ko'); }
    keepScroll(openVillage);
  },
  'village-next'() {
    if (!task?.solved) return;
    task.i++; task.solved = false; task.wrong = [];
    if (task.i >= task.steps.length) finishTask();
    openVillage();
    if (task.end == null) speakAll(task.steps[task.i].say);
  },
  'village-scene'(el) {
    closeSheet();
    roleActions['rp-open']();
    roleActions['rp-start'](el);
  },
};
