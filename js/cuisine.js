// Cuisine chinoise (Découvrir et carte) : douze cuisines régionales, trois plats typiques chacune,
// de quoi les nommer partout dans l'app. Leur histoire et leur recette sont dans js/cuisine-recettes.js, chargé avec la rubrique. Vignettes : art/recits/<id>.webp.
import { tx } from './i18n.js';

// villes : unités de la carte (et lieux) où la région apparaît ; carte : sceau [x, y] en % sur la carte peinte ;
// gout : le goût typique
export const REGIONS = [
  { id: 'sichuan', hz: '川菜', py: 'chuan1 cai4', fr: 'Sichuan', seal: '川', villes: ['corps', 'couleurs'], carte: [32, 57],
    line: 'Le piment qui pique et le poivre qui engourdit les lèvres',
    gout: ['麻辣', 'ma2 la4', 'Ça pique et ça engourdit'] },
  { id: 'canton', hz: '粤菜', py: 'yue4 cai4', fr: 'Canton', seal: '粤', villes: ['lieux'], carte: [60, 83],
    line: 'La fraîcheur avant tout, des saveurs douces et délicates',
    gout: ['鲜', 'xian1', 'Frais et délicat'] },
  { id: 'shandong', hz: '鲁菜', py: 'lu3 cai4', fr: 'Shandong', seal: '鲁', villes: [], carte: [89, 37],
    line: 'La plus ancienne des grandes cuisines, celle de la cour impériale',
    gout: ['咸鲜', 'xian2 xian1', 'Salé et savoureux'] },
  { id: 'jiangsu', hz: '苏菜', py: 'su1 cai4', fr: 'Jiangsu', seal: '苏', villes: ['presenter', 'compter'], carte: [74, 46],
    line: 'Une cuisine fine et un peu sucrée, aux découpes savantes',
    gout: ['甜', 'tian2', 'Un peu sucré'] },
  { id: 'zhejiang', hz: '浙菜', py: 'zhe4 cai4', fr: 'Zhejiang', seal: '浙', villes: ['temps'], carte: [81, 62],
    line: 'Poissons du lac, thé vert et vin de Shaoxing',
    gout: ['鲜嫩', 'xian1 nen4', 'Frais et tendre'] },
  { id: 'fujian', hz: '闽菜', py: 'min3 cai4', fr: 'Fujian', seal: '闽', villes: [], carte: [77, 73],
    line: 'Les soupes et les fruits de mer de la côte',
    gout: ['鲜甜', 'xian1 tian2', 'Frais et doux'] },
  { id: 'hunan', hz: '湘菜', py: 'xiang1 cai4', fr: 'Hunan', seal: '湘', villes: [], carte: [56, 67],
    line: 'Le piment frais, acide et fumé',
    gout: ['香辣', 'xiang1 la4', 'Piquant et parfumé'] },
  { id: 'anhui', hz: '徽菜', py: 'hui1 cai4', fr: 'Anhui', seal: '徽', villes: [], carte: [67, 54],
    line: 'La cuisine des montagnes : herbes, champignons et longues cuissons',
    gout: ['浓', 'nong2', 'Riche et mijoté'] },
  { id: 'pekin', hz: '京菜', py: 'jing1 cai4', fr: 'Pékin', seal: '京', villes: ['tons'], carte: [67, 25],
    line: 'Les plats de la capitale, entre cour impériale et cuisine du Nord',
    gout: ['咸', 'xian2', 'Salé'] },
  { id: 'shanghai', hz: '本帮菜', py: 'ben3 bang1 cai4', fr: 'Shanghai', seal: '沪', villes: ['famille'], carte: [90, 53],
    line: 'Sauce soja et sucre : le rouge brillant de Shanghai',
    gout: ['浓油赤酱', 'nong2 you2 chi4 jiang4', 'Huile riche et sauce rouge'] },
  { id: 'xinjiang', hz: '新疆菜', py: 'xin1 jiang1 cai4', fr: 'Xinjiang', seal: '新', villes: ['soie'], carte: [13, 27],
    line: 'Agneau, cumin et pain au four, sur la route de la soie',
    gout: ['孜然', 'zi1 ran2', 'Le cumin'] },
  { id: 'yunnan', hz: '滇菜', py: 'dian1 cai4', fr: 'Yunnan', seal: '滇', villes: ['questions'], carte: [25, 77],
    line: 'Champignons sauvages, fleurs et nouilles de riz',
    gout: ['酸辣', 'suan1 la4', 'Aigre et piquant'] },
  { id: 'dongbei', hz: '东北菜', py: 'dong1 bei3 cai4', fr: 'Dongbei', seal: '东', villes: ['travail'], carte: [84, 13],
    line: 'Le grand Nord-Est : ragoûts, chou fermenté et grands plats pour l’hiver',
    gout: ['咸香', 'xian2 xiang1', 'Salé et généreux'] },
  { id: 'shaanxi', hz: '陕菜', py: 'shan3 cai4', fr: 'Shaanxi', seal: '陕', villes: ['transports'], carte: [44, 40],
    line: 'Les pains et les nouilles de Xi’an, l’ancienne capitale',
    gout: ['酸辣', 'suan1 la4', 'Aigre et piquant'] },
  { id: 'hongkong', hz: '港式', py: 'gang3 shi4', fr: 'Hong Kong', seal: '港', villes: ['manger'], carte: [70, 90],
    line: 'Thé du matin, pâtisseries et nouilles : la cuisine d’un grand port',
    gout: ['中西合璧', 'zhong1 xi1 he2 bi4', 'L’Orient et l’Occident réunis'] },
  { id: 'taiwan', hz: '台湾菜', py: 'Tai2 wan1 cai4', fr: 'Taïwan', seal: '台', villes: [], carte: [94, 75],
    line: 'Marchés de nuit, nouilles au bœuf et thé aux perles',
    gout: ['咸甜', 'xian2 tian2', 'Salé et sucré'] },
];

// ingr : [quantité pour 2, ingrédient]
export const PLATS = [
  /* ---------- Sichuan ---------- */
  {
    id: 'mapo', region: 'sichuan', hz: '麻婆豆腐', py: 'ma2 po2 dou4 fu5', fr: 'Le tofu mapo',
    line: 'Tofu fondant dans une sauce rouge qui pique et engourdit',
  },
  {
    id: 'gongbao', region: 'sichuan', hz: '宫保鸡丁', py: 'gong1 bao3 ji1 ding1', fr: 'Le poulet Gongbao',
    line: 'Dés de poulet, cacahuètes et piments séchés, sucré et acidulé',
  },
  {
    id: 'huiguo', region: 'sichuan', hz: '回锅肉', py: 'hui2 guo1 rou4', fr: 'Le porc deux fois cuit',
    line: 'Poitrine bouillie puis sautée, avec poireau et pâte pimentée',
  },

  /* ---------- Canton ---------- */
  {
    id: 'chashao', region: 'canton', hz: '叉烧', py: 'cha1 shao1', fr: 'Le porc laqué cantonais',
    line: 'Porc rôti et laqué au miel, rouge et brillant',
  },
  {
    id: 'baiqieji', region: 'canton', hz: '白切鸡', py: 'bai2 qie1 ji1', fr: 'Le poulet blanc',
    line: 'Poulet poché, servi tiède avec une sauce gingembre et ciboule',
  },
  {
    id: 'xiajiao', region: 'canton', hz: '虾饺', py: 'xia1 jiao3', fr: 'Les raviolis de crevettes',
    line: 'La reine des dim sum, à la pâte transparente',
  },

  /* ---------- Shandong ---------- */
  {
    id: 'tangcu', region: 'shandong', hz: '糖醋鲤鱼', py: 'tang2 cu4 li3 yu2', fr: 'La carpe aigre-douce',
    line: 'Une carpe entière qui « saute », croustillante et laquée',
  },
  {
    id: 'congbao', region: 'shandong', hz: '葱爆羊肉', py: 'cong1 bao4 yang2 rou4', fr: 'L’agneau sauté à la ciboule',
    line: 'Une minute de wok à feu vif, la ciboule en vedette',
  },
  {
    id: 'guota', region: 'shandong', hz: '锅塌豆腐', py: 'guo1 ta1 dou4 fu5', fr: 'Le tofu doré du Shandong',
    line: 'Tofu enrobé d’œuf, doré puis mijoté jusqu’à boire la sauce',
  },

  /* ---------- Jiangsu ---------- */
  {
    id: 'songshu', region: 'jiangsu', hz: '松鼠鳜鱼', py: 'song1 shu3 gui4 yu2', fr: 'Le poisson écureuil',
    line: 'Un poisson ciselé comme une fourrure, frit et nappé de sauce rouge',
  },
  {
    id: 'shizitou', region: 'jiangsu', hz: '狮子头', py: 'shi1 zi5 tou2', fr: 'La tête de lion',
    line: 'De grosses boulettes de porc, tendres comme du tofu',
  },
  {
    id: 'yangzhou', region: 'jiangsu', hz: '扬州炒饭', py: 'yang2 zhou1 chao3 fan4', fr: 'Le riz sauté de Yangzhou',
    line: 'L’ancêtre du « riz cantonais » des restaurants',
  },

  /* ---------- Zhejiang ---------- */
  {
    id: 'cuyu', region: 'zhejiang', hz: '西湖醋鱼', py: 'xi1 hu2 cu4 yu2', fr: 'Le poisson du lac de l’Ouest',
    line: 'Poisson poché, nappé d’une sauce au vinaigre',
  },
  {
    id: 'dongpo', region: 'zhejiang', hz: '东坡肉', py: 'dong1 po1 rou4', fr: 'Le porc Dongpo',
    line: 'Des cubes de porc fondants, mijotés au vin de Shaoxing',
  },
  {
    id: 'longjing', region: 'zhejiang', hz: '龙井虾仁', py: 'long2 jing3 xia1 ren2', fr: 'Les crevettes au thé Longjing',
    line: 'Des crevettes sautées au thé vert du lac de l’Ouest',
  },

  /* ---------- Fujian ---------- */
  {
    id: 'fotiao', region: 'fujian', hz: '佛跳墙', py: 'fo2 tiao4 qiang2', fr: 'Bouddha saute le mur',
    line: 'Le grand plat de fête de Fuzhou, mijoté pendant des heures',
  },
  {
    id: 'lizhi', region: 'fujian', hz: '荔枝肉', py: 'li4 zhi1 rou4', fr: 'Le porc « litchi »',
    line: 'Du porc frit qui imite des litchis, en sauce aigre-douce',
  },
  {
    id: 'haili', region: 'fujian', hz: '海蛎煎', py: 'hai3 li4 jian1', fr: 'L’omelette aux huîtres',
    line: 'Huîtres, œufs et pâte fondante, la cuisine de rue de Xiamen',
  },

  /* ---------- Hunan ---------- */
  {
    id: 'duojiao', region: 'hunan', hz: '剁椒鱼头', py: 'duo4 jiao1 yu2 tou2', fr: 'La tête de poisson aux piments',
    line: 'Une tête de poisson à la vapeur sous un tapis de piments rouges',
  },
  {
    id: 'lajiao', region: 'hunan', hz: '辣椒炒肉', py: 'la4 jiao1 chao3 rou4', fr: 'Le porc sauté aux piments verts',
    line: 'Le plat de tous les jours au Hunan, avec un grand bol de riz',
  },
  {
    id: 'dongan', region: 'hunan', hz: '东安子鸡', py: 'dong1 an1 zi3 ji1', fr: 'Le poulet de Dong’an',
    line: 'Poulet poché puis sauté au vinaigre, au piment et au gingembre',
  },

  /* ---------- Anhui ---------- */
  {
    id: 'chougui', region: 'anhui', hz: '臭鳜鱼', py: 'chou4 gui4 yu2', fr: 'Le poisson qui sent fort',
    line: 'Un poisson fermenté : l’odeur surprend, le goût séduit',
  },
  {
    id: 'yipinguo', region: 'anhui', hz: '一品锅', py: 'yi1 pin3 guo1', fr: 'La marmite à étages',
    line: 'Légumes, tofu, porc et raviolis d’œuf, empilés en couches',
  },
  {
    id: 'shaobing', region: 'anhui', hz: '黄山烧饼', py: 'huang2 shan1 shao1 bing5', fr: 'Les galettes du Huangshan',
    line: 'Petites galettes feuilletées au légume salé et au porc',
  },

  /* ---------- Pékin ---------- */
  {
    id: 'kaoya', region: 'pekin', hz: '北京烤鸭', py: 'Bei3 jing1 kao3 ya1', fr: 'Le canard laqué de Pékin',
    line: 'Peau croustillante, crêpes fines, ciboule et sauce sucrée',
  },
  {
    id: 'zhajiang', region: 'pekin', hz: '炸酱面', py: 'zha2 jiang4 mian4', fr: 'Les nouilles à la sauce de soja',
    line: 'Nouilles de blé, sauce brune au porc et légumes croquants',
  },
  {
    id: 'jingjiang', region: 'pekin', hz: '京酱肉丝', py: 'jing1 jiang4 rou4 si1', fr: 'Le porc à la sauce de Pékin',
    line: 'Lanières de porc à la sauce sucrée, roulées dans des feuilles de tofu',
  },

  /* ---------- Shanghai ---------- */
  {
    id: 'xiaolong', region: 'shanghai', hz: '小笼包', py: 'xiao3 long2 bao1', fr: 'Les petits pains à la soupe',
    line: 'Une bouchée de soupe chaude enfermée dans une pâte fine',
  },
  {
    id: 'congyou', region: 'shanghai', hz: '葱油拌面', py: 'cong1 you2 ban4 mian4', fr: 'Les nouilles à l’huile de ciboule',
    line: 'Six ingrédients, vingt minutes, un parfum inoubliable',
  },
  {
    id: 'yanduxian', region: 'shanghai', hz: '腌笃鲜', py: 'yan1 du3 xian1', fr: 'La soupe de printemps au bambou',
    line: 'Porc salé, porc frais et jeunes pousses de bambou',
  },

  /* ---------- Xinjiang ---------- */
  {
    id: 'dapanji', region: 'xinjiang', hz: '大盘鸡', py: 'da4 pan2 ji1', fr: 'Le poulet du grand plat',
    line: 'Poulet, pommes de terre et piments, servis sur des nouilles larges',
  },
  {
    id: 'chuan', region: 'xinjiang', hz: '羊肉串', py: 'yang2 rou4 chuan4', fr: 'Les brochettes d’agneau',
    line: 'Agneau grillé au cumin et au piment, le parfum des marchés de nuit',
  },
  {
    id: 'zhuafan', region: 'xinjiang', hz: '手抓饭', py: 'shou3 zhua1 fan4', fr: 'Le riz pilaf ouïghour',
    line: 'Riz à l’agneau, aux carottes et aux raisins secs',
  },

  /* ---------- Yunnan ---------- */
  {
    id: 'guoqiao', region: 'yunnan', hz: '过桥米线', py: 'guo4 qiao2 mi3 xian4', fr: 'Les nouilles qui passent le pont',
    line: 'Un bouillon brûlant où l’on cuit soi-même la viande et les nouilles',
  },
  {
    id: 'qiguo', region: 'yunnan', hz: '汽锅鸡', py: 'qi4 guo1 ji1', fr: 'Le poulet à la marmite à vapeur',
    line: 'Un bouillon pur, né de la seule vapeur',
  },
  {
    id: 'xianhua', region: 'yunnan', hz: '鲜花饼', py: 'xian1 hua1 bing3', fr: 'Les gâteaux aux pétales de rose',
    line: 'Pâte feuilletée et confiture de roses, la douceur du Yunnan',
  },
  /* ---------- Dongbei ---------- */
  {
    id: 'guobaorou', region: 'dongbei', hz: '锅包肉', py: 'guo1 bao1 rou4', fr: 'Le porc croustillant de Harbin',
    line: 'Grandes tranches de porc croustillantes, nappées d’aigre-doux',
  },
  {
    id: 'disanxian', region: 'dongbei', hz: '地三鲜', py: 'di4 san1 xian1', fr: 'Les trois trésors de la terre',
    line: 'Pomme de terre, aubergine et poivron sautés à l’ail',
  },
  {
    id: 'dunfentiao', region: 'dongbei', hz: '猪肉炖粉条', py: 'zhu1 rou4 dun4 fen3 tiao2', fr: 'Le porc mijoté aux nouilles de patate douce',
    line: 'Porc et nouilles de patate douce mijotés pour l’hiver',
  },
  /* ---------- Shaanxi ---------- */
  {
    id: 'roujiamo', region: 'shaanxi', hz: '肉夹馍', py: 'rou4 jia1 mo2', fr: 'Le pain fourré de Xi’an',
    line: 'Porc braisé haché, glissé dans un petit pain croustillant',
  },
  {
    id: 'youpomian', region: 'shaanxi', hz: '油泼面', py: 'you2 po1 mian4', fr: 'Les nouilles à l’huile brûlante',
    line: 'Nouilles larges, piment et ail, arrosés d’huile brûlante',
  },
  {
    id: 'paomo', region: 'shaanxi', hz: '羊肉泡馍', py: 'yang2 rou4 pao4 mo2', fr: 'La soupe d’agneau au pain émietté',
    line: 'Pain émietté à la main, dans un bouillon d’agneau',
  },
  /* ---------- Hong Kong ---------- */
  {
    id: 'boluobao', region: 'hongkong', hz: '菠萝包', py: 'bo1 luo2 bao1', fr: 'Le pain ananas',
    line: 'Pain au lait sous une croûte sucrée et craquelée',
  },
  {
    id: 'danta', region: 'hongkong', hz: '蛋挞', py: 'dan4 ta4', fr: 'Les tartelettes aux œufs',
    line: 'Tartelettes feuilletées à la crème d’œuf',
  },
  {
    id: 'yuntunmian', region: 'hongkong', hz: '云吞面', py: 'yun2 tun1 mian4', fr: 'Les nouilles aux wontons',
    line: 'Raviolis aux crevettes et nouilles fines dans un bouillon clair',
  },
  /* ---------- Taïwan ---------- */
  {
    id: 'luroufan', region: 'taiwan', hz: '卤肉饭', py: 'lu3 rou4 fan4', fr: 'Le riz au porc braisé',
    line: 'Riz blanc nappé de porc mijoté à la sauce soja',
  },
  {
    id: 'niuroumian', region: 'taiwan', hz: '牛肉面', py: 'niu2 rou4 mian4', fr: 'La soupe de nouilles au bœuf',
    line: 'Bouillon rouge, jarret de bœuf fondant et nouilles',
  },
  {
    id: 'naicha', region: 'taiwan', hz: '珍珠奶茶', py: 'zhen1 zhu1 nai3 cha2', fr: 'Le thé aux perles',
    line: 'Thé au lait glacé et perles de tapioca élastiques',
  },
];

// Fiche pratique : [minutes, difficulté 1-3, piment 0-3, végétarien, mot de mesure pour commander (份 par défaut)]
const META = {
  mapo: [25, 1, 3], gongbao: [30, 1, 2], huiguo: [45, 2, 2], chashao: [60, 2, 0], baiqieji: [50, 2, 0], xiajiao: [60, 3, 0, 0, '笼'],
  tangcu: [40, 3, 0], congbao: [15, 1, 0], guota: [30, 2, 0], songshu: [50, 3, 0], shizitou: [90, 2, 0], yangzhou: [20, 1, 0],
  cuyu: [30, 2, 0], dongpo: [120, 2, 0], longjing: [40, 2, 0], fotiao: [240, 3, 0], lizhi: [40, 2, 0], haili: [20, 1, 1],
  duojiao: [35, 2, 3], lajiao: [20, 1, 3], dongan: [40, 2, 2], chougui: [4320, 3, 1], yipinguo: [90, 2, 0], shaobing: [75, 3, 0, 0, '个'],
  kaoya: [180, 3, 0, 0, '只'], zhajiang: [30, 1, 0, 0, '碗'], jingjiang: [30, 2, 0], xiaolong: [120, 3, 0, 0, '笼'], congyou: [20, 1, 0, 1, '碗'], yanduxian: [120, 1, 0],
  dapanji: [50, 2, 2], chuan: [80, 1, 1], zhuafan: [75, 2, 0], guoqiao: [40, 1, 0, 0, '碗'], qiguo: [200, 1, 0], xianhua: [90, 3, 0, 0, '个'],
  guobaorou: [40, 2, 0], disanxian: [30, 1, 0, 1], dunfentiao: [75, 1, 0], roujiamo: [150, 3, 0, 0, '个'], youpomian: [20, 1, 2, 1, '碗'], paomo: [150, 2, 0, 0, '碗'],
  boluobao: [150, 3, 0, 1, '个'], danta: [45, 2, 0, 1, '个'], yuntunmian: [50, 2, 0, 0, '碗'], luroufan: [90, 1, 0, 0, '碗'], niuroumian: [150, 2, 1, 0, '碗'], naicha: [40, 1, 0, 1, '杯'],
};
for (const p of PLATS) [p.min, p.diff, p.piment, p.vege = 0, p.mw = '份'] = META[p.id];
// Pour commander : 我要一碗…, avec 一 au 2e ton devant un 4e ton
for (const p of PLATS) p.order = [`我要一${p.mw}${p.hz}。`, `wo3|yao4|yi${['份', '个'].includes(p.mw) ? 2 : 4} ${{ 份: 'fen4', 个: 'ge4', 碗: 'wan3', 笼: 'long2', 只: 'zhi1', 杯: 'bei1' }[p.mw]}|${p.py}.`];

// Saveurs (quiz des saveurs) : seuls les plats au goût bien net y figurent
export const SAVEURS = [
  { hz: '麻辣', py: 'ma2 la4', fr: 'Ça pique et ça engourdit', plats: ['mapo', 'dapanji'] },
  { hz: '辣', py: 'la4', fr: 'Piquant', plats: ['duojiao', 'lajiao', 'chuan', 'huiguo', 'youpomian'] },
  { hz: '酸甜', py: 'suan1 tian2', fr: 'Aigre-doux', plats: ['tangcu', 'songshu', 'lizhi', 'cuyu', 'guobaorou'] },
  { hz: '甜', py: 'tian2', fr: 'Sucré', plats: ['chashao', 'dongpo', 'xianhua', 'jingjiang', 'boluobao', 'danta', 'naicha'] },
  { hz: '鲜', py: 'xian1', fr: 'Frais et délicat', plats: ['baiqieji', 'xiajiao', 'longjing', 'xiaolong', 'yanduxian', 'qiguo', 'guoqiao', 'shizitou', 'yuntunmian'] },
  { hz: '咸', py: 'xian2', fr: 'Salé', plats: ['zhajiang', 'chougui', 'shaobing', 'luroufan', 'roujiamo'] },
];

// Traduction (les textes sont en français)
for (const s of SAVEURS) s.fr = tx(s.fr);
for (const r of REGIONS) {
  for (const k of ['fr', 'line']) r[k] = tx(r[k]);
  r.gout[2] = tx(r.gout[2]);
}
for (const p of PLATS) {
  for (const k of ['fr', 'line']) p[k] = tx(p[k]);
}
