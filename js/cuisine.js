// Cuisine chinoise (Explorer et carte) : douze cuisines régionales, trois plats typiques chacune,
// avec leur histoire, les ingrédients pour 2 personnes et la recette pas à pas. Vignettes : art/recits/<id>.webp.
import { tx } from './i18n.js';

// villes : unités de la carte (et lieux) où la région apparaît ; carte : sceau [x, y] pour une région sans ville
export const REGIONS = [
  { id: 'sichuan', hz: '川菜', py: 'chuan1 cai4', fr: 'Sichuan', villes: ['corps', 'couleurs'], line: 'Le piment qui pique et le poivre qui engourdit les lèvres' },
  { id: 'canton', hz: '粤菜', py: 'yue4 cai4', fr: 'Canton', villes: ['lieux', 'manger'], line: 'La fraîcheur avant tout, des saveurs douces et délicates' },
  { id: 'shandong', hz: '鲁菜', py: 'lu3 cai4', fr: 'Shandong', villes: [], carte: [89, 37], line: 'La plus ancienne des grandes cuisines, celle de la cour impériale' },
  { id: 'jiangsu', hz: '苏菜', py: 'su1 cai4', fr: 'Jiangsu', villes: ['presenter', 'compter'], line: 'Une cuisine fine et un peu sucrée, aux découpes savantes' },
  { id: 'zhejiang', hz: '浙菜', py: 'zhe4 cai4', fr: 'Zhejiang', villes: ['temps'], line: 'Poissons du lac, thé vert et vin de Shaoxing' },
  { id: 'fujian', hz: '闽菜', py: 'min3 cai4', fr: 'Fujian', villes: [], carte: [79, 74], line: 'Les soupes et les fruits de mer de la côte' },
  { id: 'hunan', hz: '湘菜', py: 'xiang1 cai4', fr: 'Hunan', villes: [], carte: [59, 66], line: 'Le piment frais, acide et fumé' },
  { id: 'anhui', hz: '徽菜', py: 'hui1 cai4', fr: 'Anhui', villes: [], carte: [69, 55], line: 'La cuisine des montagnes : herbes, champignons et longues cuissons' },
  { id: 'pekin', hz: '京菜', py: 'jing1 cai4', fr: 'Pékin', villes: ['tons'], line: 'Les plats de la capitale, entre cour impériale et cuisine du Nord' },
  { id: 'shanghai', hz: '本帮菜', py: 'ben3 bang1 cai4', fr: 'Shanghai', villes: ['famille'], line: 'Sauce soja et sucre : le rouge brillant de Shanghai' },
  { id: 'xinjiang', hz: '新疆菜', py: 'xin1 jiang1 cai4', fr: 'Xinjiang', villes: ['soie'], line: 'Agneau, cumin et pain au four, sur la route de la soie' },
  { id: 'yunnan', hz: '滇菜', py: 'dian1 cai4', fr: 'Yunnan', villes: ['questions'], line: 'Champignons sauvages, fleurs et nouilles de riz' },
];

// Nom chinois des ingrédients principaux (clé : nom français dans les recettes)
const ING = {
  'tofu soyeux ferme': ['嫩豆腐', 'nen4 dou4 fu5'], 'tofu ferme': ['老豆腐', 'lao3 dou4 fu5'], 'bœuf haché': ['牛肉末', 'niu2 rou4 mo4'],
  'pâte de fèves pimentée': ['豆瓣酱', 'dou4 ban4 jiang4'], 'poivre du Sichuan': ['花椒', 'hua1 jiao1'], 'ail': ['蒜', 'suan4'],
  'gingembre': ['姜', 'jiang1'], 'ciboule': ['葱', 'cong1'], 'sauce soja claire': ['生抽', 'sheng1 chou1'], 'sauce soja foncée': ['老抽', 'lao3 chou1'],
  'fécule de maïs': ['淀粉', 'dian4 fen3'], 'bouillon de poulet': ['鸡汤', 'ji1 tang1'], 'huile': ['油', 'you2'],
  'blanc de poulet': ['鸡胸肉', 'ji1 xiong1 rou4'], 'cacahuètes grillées': ['花生', 'hua1 sheng1'], 'piments séchés': ['干辣椒', 'gan1 la4 jiao1'],
  'vinaigre noir': ['香醋', 'xiang1 cu4'], 'vinaigre': ['醋', 'cu4'], 'vinaigre de riz': ['米醋', 'mi3 cu4'], 'sucre': ['糖', 'tang2'],
  'vin de Shaoxing': ['料酒', 'liao4 jiu3'], 'poitrine de porc': ['五花肉', 'wu3 hua1 rou4'], 'jeune poireau': ['蒜苗', 'suan4 miao2'],
  'pâte de soja sucrée': ['甜面酱', 'tian2 mian4 jiang4'], 'échine de porc': ['梅花肉', 'mei2 hua1 rou4'], 'sauce hoisin': ['海鲜酱', 'hai3 xian1 jiang4'],
  'sauce d’huître': ['蚝油', 'hao2 you2'], 'miel': ['蜂蜜', 'feng1 mi4'], 'cinq-épices': ['五香粉', 'wu3 xiang1 fen3'],
  'poulet fermier entier': ['走地鸡', 'zou3 di4 ji1'], 'sel': ['盐', 'yan2'], 'crevettes crues décortiquées': ['虾仁', 'xia1 ren2'],
  'pousses de bambou': ['笋', 'sun3'], 'huile de sésame': ['香油', 'xiang1 you2'], 'amidon de blé': ['澄粉', 'cheng2 fen3'],
  'fécule de pomme de terre': ['生粉', 'sheng1 fen3'], 'saindoux': ['猪油', 'zhu1 you2'], 'carpe ou bar entier': ['鲤鱼', 'li3 yu2'],
  'gigot d’agneau': ['羊肉', 'yang2 rou4'], 'épaule d’agneau': ['羊肉', 'yang2 rou4'], 'œufs': ['鸡蛋', 'ji1 dan4'], 'œuf': ['鸡蛋', 'ji1 dan4'],
  'blanc d’œuf': ['蛋清', 'dan4 qing1'], 'farine': ['面粉', 'mian4 fen3'], 'perche ou bar entier': ['鳜鱼', 'gui4 yu2'],
  'concentré de tomate': ['番茄酱', 'fan1 qie2 jiang4'], 'pignons de pin': ['松子', 'song1 zi3'], 'porc haché': ['猪肉末', 'zhu1 rou4 mo4'],
  'chou chinois': ['白菜', 'bai2 cai4'], 'châtaignes d’eau': ['荸荠', 'bi2 qi5'], 'riz cuit de la veille': ['米饭', 'mi3 fan4'],
  'jambon': ['火腿', 'huo3 tui3'], 'petits pois': ['豌豆', 'wan1 dou4'], 'carpe herbivore ou bar entier': ['草鱼', 'cao3 yu2'],
  'thé vert Longjing': ['龙井茶', 'long2 jing3 cha2'], 'cuisses de poulet': ['鸡腿', 'ji1 tui3'], 'travers de porc': ['排骨', 'pai2 gu3'],
  'champignons shiitake séchés': ['香菇', 'xiang1 gu1'], 'noix de Saint-Jacques séchées': ['干贝', 'gan1 bei4'], 'œufs de caille': ['鹌鹑蛋', 'an1 chun2 dan4'],
  'sucre candi': ['冰糖', 'bing1 tang2'], 'petites huîtres décortiquées': ['海蛎', 'hai3 li4'], 'fécule de patate douce': ['地瓜粉', 'di4 gua1 fen3'],
  'sauce pimentée sucrée': ['甜辣酱', 'tian2 la4 jiang4'], 'tête de carpe ou de saumon': ['鱼头', 'yu2 tou2'], 'piments hachés salés': ['剁椒', 'duo4 jiao1'],
  'nouilles': ['面条', 'mian4 tiao2'], 'piments verts': ['青椒', 'qing1 jiao1'], 'haricots noirs fermentés': ['豆豉', 'dou4 chi3'],
  'légume salé séché': ['梅干菜', 'mei2 gan1 cai4'], 'graines de sésame': ['芝麻', 'zhi1 ma5'], 'canard entier': ['鸭', 'ya1'],
  'crêpes fines': ['薄饼', 'bao2 bing3'], 'concombre': ['黄瓜', 'huang2 gua1'], 'nouilles de blé': ['面条', 'mian4 tiao2'],
  'pâte de soja jaune': ['黄酱', 'huang2 jiang4'], 'pousses de soja': ['豆芽', 'dou4 ya2'], 'filet de porc': ['里脊', 'li3 ji5'],
  'feuilles de tofu': ['豆腐皮', 'dou4 fu5 pi2'], 'gelée de bouillon': ['皮冻', 'pi2 dong4'], 'nouilles de blé fines': ['细面', 'xi4 mian4'],
  'lard salé': ['咸肉', 'xian2 rou4'], 'nœuds de tofu': ['百叶结', 'bai3 ye4 jie2'], 'morceaux de poulet': ['鸡块', 'ji1 kuai4'],
  'pommes de terre': ['土豆', 'tu3 dou4'], 'poivron vert': ['青椒', 'qing1 jiao1'], 'anis étoilé': ['八角', 'ba1 jiao3'],
  'nouilles larges': ['宽面', 'kuan1 mian4'], 'oignon': ['洋葱', 'yang2 cong1'], 'cumin': ['孜然', 'zi1 ran2'],
  'piment en poudre': ['辣椒面', 'la4 jiao1 mian4'], 'riz long': ['大米', 'da4 mi3'], 'carottes': ['胡萝卜', 'hu2 luo2 bo5'],
  'raisins secs': ['葡萄干', 'pu2 tao5 gan1'], 'vermicelles de riz': ['米线', 'mi3 xian4'], 'coriandre': ['香菜', 'xiang1 cai4'],
  'baies de goji': ['枸杞', 'gou3 qi3'], 'confiture de pétales de rose': ['玫瑰酱', 'mei2 gui1 jiang4'],
};

// ingr : [quantité pour 2, ingrédient]
export const PLATS = [
  /* ---------- Sichuan ---------- */
  {
    id: 'mapo', region: 'sichuan', hz: '麻婆豆腐', py: 'ma2 po2 dou4 fu5', fr: 'Le tofu mapo',
    line: 'Tofu fondant dans une sauce rouge qui pique et engourdit',
    text: [
      'Né à Chengdu vers 1860, dans la petite gargote d’une cuisinière au visage marqué par la variole : on l’appelait 麻婆, « la vieille grêlée ». Son tofu au bœuf est devenu le plat le plus célèbre du Sichuan.',
      'C’est le goût 麻辣 : le piment pique (辣) et le poivre du Sichuan engourdit les lèvres (麻). Le tofu reste doux et tremblant sous une sauce brillante et parfumée.',
    ],
    ingr: [['400 g', 'tofu soyeux ferme'], ['100 g', 'bœuf haché'], ['2 c. à soupe', 'pâte de fèves pimentée'], ['1 c. à café', 'poivre du Sichuan'], ['2 gousses', 'ail'], ['2 cm', 'gingembre'], ['2 tiges', 'ciboule'], ['1 c. à soupe', 'sauce soja claire'], ['1 c. à café', 'fécule de maïs'], ['150 ml', 'bouillon de poulet'], ['2 c. à soupe', 'huile']],
    steps: [
      'Coupez le tofu en cubes de 2 cm et plongez-les 2 minutes dans de l’eau bouillante salée : ils se tiendront mieux. Égouttez.',
      'Faites griller le poivre du Sichuan à sec dans le wok, puis écrasez-le en poudre.',
      'Faites chauffer l’huile et faites dorer le bœuf haché jusqu’à ce qu’il soit croustillant.',
      'Ajoutez la pâte de fèves pimentée, l’ail et le gingembre hachés. Remuez 1 minute, jusqu’à ce que l’huile devienne rouge.',
      'Versez le bouillon et la sauce soja, puis glissez le tofu. Laissez mijoter 5 minutes sans remuer : poussez doucement avec le dos de la spatule.',
      'Liez avec la fécule délayée dans un peu d’eau froide, en deux fois. Parsemez de ciboule et de poivre du Sichuan. Servez avec du riz blanc.',
    ],
  },
  {
    id: 'gongbao', region: 'sichuan', hz: '宫保鸡丁', py: 'gong1 bao3 ji1 ding1', fr: 'Le poulet Gongbao',
    line: 'Dés de poulet, cacahuètes et piments séchés, sucré et acidulé',
    text: [
      'Il porte le titre de Ding Baozhen, gouverneur du Sichuan au XIXᵉ siècle, qu’on appelait 宫保, « gardien du palais ». Il adorait ce poulet sauté aux cacahuètes, que son cuisinier préparait pour ses invités.',
      'On parle d’un goût « litchi » (荔枝味) : à la fois sucré, acide et salé, réveillé par le piment grillé et le poivre du Sichuan. Les cacahuètes apportent le croquant.',
    ],
    ingr: [['300 g', 'blanc de poulet'], ['50 g', 'cacahuètes grillées'], ['8', 'piments séchés'], ['1 c. à café', 'poivre du Sichuan'], ['2 gousses', 'ail'], ['2 cm', 'gingembre'], ['3 tiges', 'ciboule'], ['2 c. à soupe', 'sauce soja claire'], ['1 c. à soupe', 'vinaigre noir'], ['1 c. à soupe', 'sucre'], ['2 c. à café', 'fécule de maïs'], ['1 c. à soupe', 'vin de Shaoxing'], ['2 c. à soupe', 'huile']],
    steps: [
      'Coupez le poulet en dés de 1,5 cm. Mélangez-le avec 1 c. à soupe de sauce soja, le vin de Shaoxing et 1 c. à café de fécule. Laissez reposer 10 minutes.',
      'Préparez la sauce : le reste de sauce soja, le vinaigre, le sucre, le reste de fécule et 3 c. à soupe d’eau.',
      'Coupez les piments en tronçons et retirez les graines. Coupez la ciboule en tronçons de 1 cm.',
      'Dans l’huile tiède, faites revenir les piments et le poivre du Sichuan jusqu’à ce qu’ils foncent, sans les brûler.',
      'Ajoutez le poulet à feu vif et faites-le sauter 2 minutes, puis l’ail, le gingembre et la ciboule.',
      'Versez la sauce et remuez jusqu’à ce qu’elle nappe le poulet. Ajoutez les cacahuètes et servez aussitôt.',
    ],
  },
  {
    id: 'huiguo', region: 'sichuan', hz: '回锅肉', py: 'hui2 guo1 rou4', fr: 'Le porc deux fois cuit',
    line: 'Poitrine bouillie puis sautée, avec poireau et pâte pimentée',
    text: [
      'Son nom veut dire « la viande qui retourne dans la marmite ». Autrefois, au Sichuan, on offrait aux ancêtres un morceau de porc bouilli ; le lendemain, la famille le coupait en tranches et le sautait au wok.',
      'En grillant, les tranches se recourbent en petites coupelles. Le gras devient fondant et croustillant, et la pâte de fèves donne un goût salé, pimenté et profond.',
    ],
    ingr: [['300 g', 'poitrine de porc'], ['1', 'jeune poireau'], ['1 c. à soupe', 'pâte de fèves pimentée'], ['1 c. à café', 'pâte de soja sucrée'], ['1 c. à café', 'sauce soja claire'], ['1 c. à café', 'sucre'], ['2 cm', 'gingembre'], ['1 c. à soupe', 'huile']],
    steps: [
      'Plongez la poitrine entière dans l’eau froide avec le gingembre. Portez à ébullition et laissez cuire 20 minutes : une baguette doit entrer sans forcer.',
      'Laissez refroidir, puis coupez la viande en tranches très fines, de la taille d’une carte à jouer.',
      'Coupez le poireau en biseau.',
      'Dans le wok chaud avec un peu d’huile, faites griller les tranches à feu moyen jusqu’à ce qu’elles se recourbent et rendent leur gras.',
      'Poussez la viande sur le côté. Faites revenir la pâte de fèves pimentée puis la pâte de soja sucrée, jusqu’à ce que l’huile devienne rouge.',
      'Mélangez, ajoutez la sauce soja, le sucre et le poireau. Sautez 1 minute : le poireau doit rester croquant.',
    ],
  },

  /* ---------- Canton ---------- */
  {
    id: 'chashao', region: 'canton', hz: '叉烧', py: 'cha1 shao1', fr: 'Le porc laqué cantonais',
    line: 'Porc rôti et laqué au miel, rouge et brillant',
    text: [
      '叉烧 veut dire « rôti à la fourche » : autrefois, on faisait griller la viande piquée sur une longue fourche au-dessus du feu. Dans les restaurants de Canton et de Hong Kong, les pièces luisantes pendent en vitrine.',
      'Sucré et salé à la fois, parfumé au cinq-épices, avec des bords caramélisés. On le mange avec du riz, dans des brioches à la vapeur (叉烧包) ou dans une soupe de nouilles.',
    ],
    ingr: [['400 g', 'échine de porc'], ['2 c. à soupe', 'sauce hoisin'], ['2 c. à soupe', 'sauce soja claire'], ['1 c. à soupe', 'sauce d’huître'], ['1 c. à soupe', 'sucre'], ['1/2 c. à café', 'cinq-épices'], ['1 c. à soupe', 'vin de Shaoxing'], ['2 gousses', 'ail'], ['2 c. à soupe', 'miel']],
    steps: [
      'Coupez l’échine en longues bandes de 4 cm d’épaisseur.',
      'Mélangez la sauce hoisin, la sauce soja, la sauce d’huître, le sucre, le cinq-épices, le vin et l’ail écrasé. Enrobez la viande et laissez mariner une nuit au réfrigérateur.',
      'Préchauffez le four à 200 °C. Posez la viande sur une grille, au-dessus d’un plat contenant un peu d’eau.',
      'Faites rôtir 20 minutes, retournez, badigeonnez de marinade et remettez 15 minutes.',
      'Mélangez le miel avec 1 c. à soupe d’eau chaude. Badigeonnez la viande et passez-la 3 minutes sous le gril pour la laquer.',
      'Laissez reposer 5 minutes, puis coupez en tranches.',
    ],
  },
  {
    id: 'baiqieji', region: 'canton', hz: '白切鸡', py: 'bai2 qie1 ji1', fr: 'Le poulet blanc',
    line: 'Poulet poché, servi tiède avec une sauce gingembre et ciboule',
    text: [
      'À Canton, on dit 无鸡不成宴 : « pas de banquet sans poulet ». Le 白切鸡, « poulet blanc coupé », est le plus simple et le plus apprécié de tous.',
      'Tout le goût vient de la qualité de la volaille : chair tendre et juteuse, peau fine et lisse. La sauce au gingembre et à la ciboule, arrosée d’huile chaude, lui donne son parfum.',
    ],
    ingr: [['1,2 kg', 'poulet fermier entier'], ['5 cm', 'gingembre'], ['4 tiges', 'ciboule'], ['1 c. à café', 'sel'], ['3 c. à soupe', 'huile'], ['1 c. à soupe', 'sauce soja claire']],
    steps: [
      'Portez à frémissement une grande marmite d’eau avec 3 tranches de gingembre et 2 tiges de ciboule.',
      'Tenez le poulet par le cou, plongez-le 3 secondes puis ressortez-le, trois fois : l’intérieur se réchauffe et la peau ne se déchire pas.',
      'Plongez-le entièrement, couvrez et laissez pocher 25 minutes à tout petit frémissement.',
      'Sortez-le et plongez-le aussitôt 10 minutes dans de l’eau glacée : la peau devient ferme et lisse.',
      'Hachez finement le reste du gingembre et de la ciboule avec le sel. Arrosez d’huile fumante.',
      'Coupez le poulet en morceaux avec les os, à la façon cantonaise. Servez avec la sauce et la sauce soja.',
    ],
  },
  {
    id: 'xiajiao', region: 'canton', hz: '虾饺', py: 'xia1 jiao3', fr: 'Les raviolis de crevettes',
    line: 'La reine des dim sum, à la pâte transparente',
    text: [
      'C’est la star du 饮茶, le « thé du matin » cantonais où l’on partage des petits paniers de bouchées à la vapeur. Il serait né dans les années 1920, dans un village au bord de la rivière, près de Canton.',
      'Sa pâte à l’amidon de blé devient translucide à la cuisson : on voit les crevettes roses à travers. Un bon 虾饺 a au moins sept plis, et sa farce est croquante et juteuse.',
    ],
    ingr: [['200 g', 'crevettes crues décortiquées'], ['30 g', 'pousses de bambou'], ['1/2 c. à café', 'sel'], ['1 c. à café', 'sucre'], ['1 c. à café', 'huile de sésame'], ['100 g', 'amidon de blé'], ['30 g', 'fécule de pomme de terre'], ['130 ml', 'eau bouillante'], ['1 c. à soupe', 'saindoux']],
    steps: [
      'Coupez la moitié des crevettes en morceaux et écrasez l’autre moitié avec le plat du couteau. Mélangez avec le bambou haché, le sel, le sucre et l’huile de sésame. Gardez au frais.',
      'Mélangez l’amidon de blé et la fécule. Versez l’eau bouillante d’un coup, remuez, couvrez 5 minutes, puis pétrissez avec le saindoux jusqu’à obtenir une pâte lisse.',
      'Faites des boules de 12 g. Aplatissez-les en disques très fins avec le plat d’un couteau huilé.',
      'Posez une cuillère de farce au centre et pliez en demi-lune, en pinçant de petits plis sur un seul côté.',
      'Faites cuire 6 minutes à la vapeur, sur du papier cuisson, dans un panier en bambou.',
      'Servez aussitôt, avec du thé : la pâte durcit en refroidissant.',
    ],
  },

  /* ---------- Shandong ---------- */
  {
    id: 'tangcu', region: 'shandong', hz: '糖醋鲤鱼', py: 'tang2 cu4 li3 yu2', fr: 'La carpe aigre-douce',
    line: 'Une carpe entière qui « saute », croustillante et laquée',
    text: [
      'C’est le plat emblématique de Jinan, la capitale du Shandong. La carpe du fleuve Jaune qui « saute la porte du dragon » (鲤鱼跳龙门) est un symbole de réussite : on la sert tête et queue relevées pour souhaiter le succès.',
      'Le poisson est frit jusqu’à devenir croustillant, puis nappé d’une sauce brillante, sucrée et acidulée. La chair reste moelleuse à l’intérieur.',
    ],
    ingr: [['800 g', 'carpe ou bar entier'], ['4 c. à soupe', 'fécule de maïs'], ['3 c. à soupe', 'sucre'], ['3 c. à soupe', 'vinaigre'], ['1 c. à soupe', 'sauce soja claire'], ['1 c. à soupe', 'vin de Shaoxing'], ['2 gousses', 'ail'], ['2 cm', 'gingembre'], ['2 tiges', 'ciboule'], ['500 ml', 'huile']],
    steps: [
      'Incisez le poisson en profondeur des deux côtés, tous les 2 cm, jusqu’à l’arête : il s’ouvrira comme une fleur.',
      'Frottez-le de sel et de vin de Shaoxing, puis enrobez-le de fécule délayée dans un peu d’eau, en insistant dans les entailles.',
      'Chauffez l’huile à 180 °C. Tenez le poisson par la queue et arrosez d’huile chaude à la louche pour qu’il se fige, courbé. Faites-le frire 6 à 8 minutes, jusqu’à ce qu’il soit doré et croustillant.',
      'Dans une petite casserole, faites revenir l’ail, le gingembre et la ciboule hachés. Ajoutez le sucre, le vinaigre, la sauce soja et 100 ml d’eau.',
      'Liez avec 1 c. à café de fécule délayée et ajoutez 1 c. à soupe d’huile chaude : la sauce devient brillante.',
      'Posez le poisson sur un plat, tête relevée, et nappez de sauce bouillante : elle doit grésiller.',
    ],
  },
  {
    id: 'congbao', region: 'shandong', hz: '葱爆羊肉', py: 'cong1 bao4 yang2 rou4', fr: 'L’agneau sauté à la ciboule',
    line: 'Une minute de wok à feu vif, la ciboule en vedette',
    text: [
      'Le Shandong est le pays de la ciboule géante de Zhangqiu, qui peut dépasser 1,5 m de haut. Le 葱爆, « éclater à la ciboule », est une technique typique de la région : tout se joue en une minute, à feu très vif.',
      'La ciboule devient douce et un peu caramélisée, l’agneau reste tendre. Le vinaigre et l’huile de sésame ajoutés à la fin adoucissent le goût fort de l’agneau.',
    ],
    ingr: [['250 g', 'gigot d’agneau'], ['6 tiges', 'ciboule'], ['1 c. à soupe', 'sauce soja claire'], ['1 c. à café', 'vin de Shaoxing'], ['1 c. à café', 'fécule de maïs'], ['1 c. à café', 'vinaigre'], ['1 c. à café', 'huile de sésame'], ['2 c. à soupe', 'huile']],
    steps: [
      'Coupez l’agneau en tranches très fines (c’est plus facile s’il est un peu congelé). Mélangez-le avec la sauce soja, le vin et la fécule.',
      'Coupez la ciboule en biseau, en longs tronçons.',
      'Chauffez le wok jusqu’à ce qu’il fume, ajoutez l’huile puis l’agneau. Sautez 30 secondes, jusqu’à ce qu’il change de couleur.',
      'Ajoutez la ciboule et sautez encore 30 secondes à feu vif.',
      'Versez le vinaigre le long du bord du wok, il doit grésiller, puis l’huile de sésame. Servez immédiatement.',
    ],
  },
  {
    id: 'guota', region: 'shandong', hz: '锅塌豆腐', py: 'guo1 ta1 dou4 fu5', fr: 'Le tofu doré du Shandong',
    line: 'Tofu enrobé d’œuf, doré puis mijoté jusqu’à boire la sauce',
    text: [
      'Le 锅塌 est une technique propre au Shandong : on fait dorer un aliment enrobé d’œuf, puis on le laisse absorber un peu de bouillon jusqu’à ce qu’il n’en reste plus.',
      'Le tofu est doré dehors, fondant dedans, et gorgé d’un bouillon parfumé à la ciboule et au gingembre. Un plat simple, familial et très doux.',
    ],
    ingr: [['300 g', 'tofu ferme'], ['2', 'œufs'], ['2 c. à soupe', 'farine'], ['150 ml', 'bouillon de poulet'], ['1 c. à soupe', 'sauce soja claire'], ['2 tiges', 'ciboule'], ['2 cm', 'gingembre'], ['1/2 c. à café', 'sel'], ['3 c. à soupe', 'huile']],
    steps: [
      'Coupez le tofu en tranches de 1 cm et salez-les légèrement.',
      'Passez chaque tranche dans la farine, puis dans les œufs battus.',
      'Faites-les dorer dans l’huile, à feu moyen, 2 minutes de chaque côté. Réservez.',
      'Dans la même poêle, faites revenir la ciboule et le gingembre hachés.',
      'Remettez le tofu, versez le bouillon et la sauce soja. Laissez mijoter à feu doux jusqu’à ce que le tofu ait bu presque tout le liquide.',
    ],
  },

  /* ---------- Jiangsu ---------- */
  {
    id: 'songshu', region: 'jiangsu', hz: '松鼠鳜鱼', py: 'song1 shu3 gui4 yu2', fr: 'Le poisson écureuil',
    line: 'Un poisson ciselé comme une fourrure, frit et nappé de sauce rouge',
    text: [
      'Un grand classique de Suzhou. La légende raconte que l’empereur Qianlong, en voyage incognito, l’aurait goûté dans un restaurant de la ville. Le poisson est découpé si finement qu’une fois frit, il ressemble à un écureuil à la queue relevée.',
      'Il est croustillant, doré, nappé d’une sauce aigre-douce rouge et parsemé de pignons. Quand on verse la sauce chaude, il crépite : on dit qu’on entend l’écureuil couiner.',
    ],
    ingr: [['700 g', 'perche ou bar entier'], ['4 c. à soupe', 'fécule de maïs'], ['3 c. à soupe', 'concentré de tomate'], ['3 c. à soupe', 'sucre'], ['2 c. à soupe', 'vinaigre'], ['1 c. à soupe', 'vin de Shaoxing'], ['1 c. à soupe', 'pignons de pin'], ['500 ml', 'huile']],
    steps: [
      'Coupez la tête. Ouvrez le poisson en deux filets restés attachés à la queue et retirez l’arête centrale.',
      'Côté chair, quadrillez profondément en losanges, sans couper la peau.',
      'Frottez de sel et de vin, puis enrobez généreusement de fécule, en ouvrant bien les entailles.',
      'Faites frire la tête et le poisson à 180 °C, queue relevée, jusqu’à ce que les petits cubes se dressent comme une fourrure. Refaites-le frire 1 minute pour qu’il soit bien croustillant.',
      'Faites chauffer le concentré de tomate, le sucre, le vinaigre et 100 ml d’eau. Liez avec un peu de fécule et une cuillère d’huile chaude.',
      'Disposez le poisson avec sa tête, nappez de sauce bouillante et parsemez de pignons grillés.',
    ],
  },
  {
    id: 'shizitou', region: 'jiangsu', hz: '狮子头', py: 'shi1 zi5 tou2', fr: 'La tête de lion',
    line: 'De grosses boulettes de porc, tendres comme du tofu',
    text: [
      'Ces grosses boulettes viennent de Yangzhou. Leur surface irrégulière rappelle la crinière d’un lion : c’est ainsi, dit-on, qu’un invité les aurait baptisées lors d’un banquet de la dynastie des Tang.',
      'Cuites longtemps à petit feu dans un bouillon, avec du chou chinois, elles deviennent si tendres qu’on les mange à la cuillère. Le goût est doux, délicat, à peine salé.',
    ],
    ingr: [['400 g', 'porc haché'], ['1', 'œuf'], ['50 g', 'châtaignes d’eau'], ['1 c. à soupe', 'fécule de maïs'], ['1 c. à soupe', 'vin de Shaoxing'], ['1 c. à soupe', 'sauce soja claire'], ['2 cm', 'gingembre'], ['2 tiges', 'ciboule'], ['300 g', 'chou chinois'], ['500 ml', 'bouillon de poulet']],
    steps: [
      'Faites tremper le gingembre et la ciboule écrasés dans 3 c. à soupe d’eau : cette eau parfumée rendra les boulettes moelleuses.',
      'Mélangez le porc, l’œuf, les châtaignes d’eau hachées, le vin, la sauce soja, la fécule et l’eau parfumée. Battez la farce dans un seul sens pendant 5 minutes, jusqu’à ce qu’elle colle.',
      'Formez 4 grosses boulettes en les lançant d’une main à l’autre pour chasser l’air.',
      'Tapissez une cocotte de feuilles de chou, posez les boulettes, versez le bouillon chaud et recouvrez de feuilles de chou.',
      'Laissez mijoter 1 h 30 à feu très doux, sans bouillir. Servez dans un bol avec le bouillon.',
    ],
  },
  {
    id: 'yangzhou', region: 'jiangsu', hz: '扬州炒饭', py: 'yang2 zhou1 chao3 fan4', fr: 'Le riz sauté de Yangzhou',
    line: 'L’ancêtre du « riz cantonais » des restaurants',
    text: [
      'Ce que les restaurants appellent souvent « riz cantonais » vient en réalité de Yangzhou, une ville du Jiangsu au bord du Grand Canal. On y prépare le riz sauté à l’œuf depuis plus de mille ans.',
      'Chaque grain doit être séparé, doré et enrobé d’œuf, « comme de l’or qui enveloppe l’argent » (金包银). Crevettes, jambon et petits pois apportent les couleurs.',
    ],
    ingr: [['400 g', 'riz cuit de la veille'], ['3', 'œufs'], ['100 g', 'crevettes crues décortiquées'], ['80 g', 'jambon'], ['50 g', 'petits pois'], ['2 tiges', 'ciboule'], ['1/2 c. à café', 'sel'], ['3 c. à soupe', 'huile']],
    steps: [
      'Égrenez le riz froid avec les doigts : un riz de la veille, un peu sec, ne colle pas.',
      'Coupez le jambon en petits dés et faites blanchir les petits pois 1 minute.',
      'Faites sauter les crevettes 1 minute dans un peu d’huile, puis réservez.',
      'Battez les œufs. Dans le wok bien chaud, versez l’huile puis les œufs, et ajoutez aussitôt le riz : remuez vite pour que l’œuf enrobe chaque grain.',
      'Ajoutez le jambon, les petits pois et les crevettes, salez et sautez 2 minutes à feu vif. Finissez avec la ciboule.',
    ],
  },

  /* ---------- Zhejiang ---------- */
  {
    id: 'cuyu', region: 'zhejiang', hz: '西湖醋鱼', py: 'xi1 hu2 cu4 yu2', fr: 'Le poisson du lac de l’Ouest',
    line: 'Poisson poché, nappé d’une sauce au vinaigre',
    text: [
      'Le plat le plus célèbre de Hangzhou, servi au bord du lac de l’Ouest. La légende parle d’une femme qui l’aurait cuisiné pour son beau-frère avant son départ : son goût aigre-doux devait lui rappeler les épreuves de la vie.',
      'Le poisson, à peine poché, garde une chair blanche et tendre que l’on compare à celle du crabe. Il est nappé d’une sauce brune et brillante, un peu sucrée et acidulée.',
    ],
    ingr: [['700 g', 'carpe herbivore ou bar entier'], ['3 c. à soupe', 'vinaigre noir'], ['2 c. à soupe', 'sucre'], ['2 c. à soupe', 'sauce soja claire'], ['1 c. à soupe', 'vin de Shaoxing'], ['3 cm', 'gingembre'], ['1 c. à soupe', 'fécule de maïs']],
    steps: [
      'Ouvrez le poisson en deux par le dos, en laissant les moitiés attachées par le ventre.',
      'Plongez-le dans une grande casserole d’eau bouillante avec quelques tranches de gingembre. Couvrez, éteignez le feu et laissez pocher 3 minutes : la chair doit tout juste blanchir.',
      'Sortez délicatement le poisson et posez-le sur un plat, peau dessus.',
      'Gardez 200 ml d’eau de cuisson. Ajoutez la sauce soja, le vin, le sucre et le vinaigre, et portez à ébullition.',
      'Liez avec la fécule délayée : la sauce doit être brillante et nappante. Versez-la sur le poisson et parsemez de gingembre en fins bâtonnets.',
    ],
  },
  {
    id: 'dongpo', region: 'zhejiang', hz: '东坡肉', py: 'dong1 po1 rou4', fr: 'Le porc Dongpo',
    line: 'Des cubes de porc fondants, mijotés au vin de Shaoxing',
    text: [
      'Il porte le nom du poète Su Dongpo, gouverneur de Hangzhou vers 1090. Il fit curer le lac de l’Ouest ; pour le remercier, les habitants lui offrirent du porc, qu’il fit mijoter au vin et partagea avec les ouvriers.',
      'Le porc cuit très lentement, presque sans eau : le gras fond dans la bouche et la sauce est rouge, sucrée et brillante. Le poète a même écrit un poème sur sa recette : « peu d’eau, petit feu, et le temps fait le reste ».',
    ],
    ingr: [['500 g', 'poitrine de porc'], ['250 ml', 'vin de Shaoxing'], ['3 c. à soupe', 'sauce soja claire'], ['1 c. à soupe', 'sauce soja foncée'], ['30 g', 'sucre candi'], ['4 cm', 'gingembre'], ['4 tiges', 'ciboule']],
    steps: [
      'Plongez la poitrine 5 minutes dans l’eau bouillante, rincez-la, puis coupez-la en 4 gros cubes. Ficelez chaque cube.',
      'Tapissez le fond d’une cocotte de ciboule et de tranches de gingembre. Posez les cubes, couenne en dessous.',
      'Ajoutez le vin, les sauces soja et le sucre candi. Portez à ébullition, puis couvrez et laissez cuire 1 h 30 à feu très doux.',
      'Retournez les cubes, couenne au-dessus, et laissez cuire encore 30 minutes.',
      'Retirez la viande et faites réduire la sauce jusqu’à ce qu’elle soit sirupeuse. Nappez-en la viande.',
    ],
  },
  {
    id: 'longjing', region: 'zhejiang', hz: '龙井虾仁', py: 'long2 jing3 xia1 ren2', fr: 'Les crevettes au thé Longjing',
    line: 'Des crevettes sautées au thé vert du lac de l’Ouest',
    text: [
      'Hangzhou est la patrie du thé vert 龙井, le « puits du dragon ». La légende raconte que l’empereur Qianlong cachait des feuilles de thé dans sa manche : elles seraient tombées par hasard dans un plat de crevettes.',
      'Un plat très délicat : les crevettes, blanches et tendres, à peine salées, sont parfumées par les feuilles de thé vert, fraîches et légèrement amères.',
    ],
    ingr: [['300 g', 'crevettes crues décortiquées'], ['1 c. à café', 'thé vert Longjing'], ['1', 'blanc d’œuf'], ['1 c. à café', 'fécule de maïs'], ['1 c. à café', 'vin de Shaoxing'], ['1/2 c. à café', 'sel'], ['3 c. à soupe', 'huile']],
    steps: [
      'Rincez les crevettes et séchez-les bien. Mélangez-les avec le sel, le blanc d’œuf et la fécule, puis laissez reposer 20 minutes au frais.',
      'Faites infuser le thé 1 minute dans 80 ml d’eau à 80 °C. Gardez les feuilles et un peu d’infusion.',
      'Faites cuire les crevettes 30 secondes dans l’huile tiède : elles doivent juste blanchir. Égouttez.',
      'Remettez les crevettes dans le wok avec les feuilles de thé, le vin et 2 c. à soupe d’infusion. Sautez quelques secondes et servez.',
    ],
  },

  /* ---------- Fujian ---------- */
  {
    id: 'fotiao', region: 'fujian', hz: '佛跳墙', py: 'fo2 tiao4 qiang2', fr: 'Bouddha saute le mur',
    line: 'Le grand plat de fête de Fuzhou, mijoté pendant des heures',
    text: [
      'Le plat le plus célèbre du Fujian, né à Fuzhou au XIXᵉ siècle. Son parfum serait si irrésistible qu’un moine bouddhiste, pourtant végétarien, aurait sauté le mur du temple pour le goûter.',
      'C’est une soupe très riche où mijotent ensemble de nombreux trésors : volaille, porc, champignons, coquillages séchés, œufs de caille… Le bouillon est profond, doux et parfumé au vin. Voici une version simple, faisable à la maison.',
    ],
    ingr: [['2', 'cuisses de poulet'], ['200 g', 'travers de porc'], ['6', 'champignons shiitake séchés'], ['6', 'noix de Saint-Jacques séchées'], ['6', 'œufs de caille'], ['100 g', 'pousses de bambou'], ['200 ml', 'vin de Shaoxing'], ['1 c. à soupe', 'sauce soja claire'], ['10 g', 'sucre candi'], ['3 cm', 'gingembre']],
    steps: [
      'La veille, faites tremper les champignons et les Saint-Jacques séchées dans de l’eau froide. Gardez l’eau de trempage.',
      'Faites blanchir le poulet et les travers 3 minutes dans l’eau bouillante, puis rincez-les. Faites cuire les œufs de caille 4 minutes et écalez-les.',
      'Faites dorer le gingembre, le poulet et les travers dans un peu d’huile. Ajoutez la sauce soja et le sucre candi.',
      'Mettez tout dans une cocotte : viandes, champignons, Saint-Jacques, bambou et œufs. Versez le vin, l’eau de trempage, puis de l’eau à hauteur.',
      'Fermez bien le couvercle (autrefois, on scellait le pot avec une feuille de lotus) et laissez cuire 3 heures à tout petit feu.',
      'Ouvrez la cocotte devant vos invités : c’est le moment du parfum.',
    ],
  },
  {
    id: 'lizhi', region: 'fujian', hz: '荔枝肉', py: 'li4 zhi1 rou4', fr: 'Le porc « litchi »',
    line: 'Du porc frit qui imite des litchis, en sauce aigre-douce',
    text: [
      'Ce plat de Fuzhou, vieux de plusieurs siècles, ne contient pas de litchis ! Le porc est quadrillé au couteau puis frit : les morceaux se recourbent en petites boules bosselées, comme des litchis.',
      'Croustillant dehors, tendre dedans, il est nappé d’une sauce rouge sucrée et acidulée, avec des châtaignes d’eau croquantes. La forme et la couleur comptent autant que le goût.',
    ],
    ingr: [['300 g', 'échine de porc'], ['80 g', 'châtaignes d’eau'], ['3 c. à soupe', 'fécule de maïs'], ['2 c. à soupe', 'concentré de tomate'], ['2 c. à soupe', 'sucre'], ['2 c. à soupe', 'vinaigre'], ['1 c. à soupe', 'sauce soja claire'], ['2 gousses', 'ail'], ['400 ml', 'huile']],
    steps: [
      'Coupez le porc en tranches de 1 cm. Quadrillez chaque tranche en profondeur, puis coupez-la en carrés de 3 cm.',
      'Mélangez la viande avec la sauce soja, puis enrobez-la de fécule.',
      'Faites-la frire à 170 °C : les morceaux se recourbent en boules. Ajoutez les châtaignes d’eau pour la dernière minute.',
      'Faites revenir l’ail, ajoutez le concentré de tomate, le sucre, le vinaigre et 80 ml d’eau. Liez avec 1 c. à café de fécule.',
      'Jetez-y la viande et les châtaignes, remuez pour bien les enrober et servez.',
    ],
  },
  {
    id: 'haili', region: 'fujian', hz: '海蛎煎', py: 'hai3 li4 jian1', fr: 'L’omelette aux huîtres',
    line: 'Huîtres, œufs et pâte fondante, la cuisine de rue de Xiamen',
    text: [
      'Sur les marchés de Xiamen et de Quanzhou, on la fait sauter devant vous sur de grandes plaques. Ce plat de pêcheurs est parti du Fujian vers Taïwan et l’Asie du Sud-Est.',
      'Les petites huîtres fraîches et iodées sont prises dans une pâte à la fécule de patate douce, fondante et un peu élastique, et dans des œufs bien dorés. Croustillante au bord, moelleuse au centre.',
    ],
    ingr: [['200 g', 'petites huîtres décortiquées'], ['3 c. à soupe', 'fécule de patate douce'], ['3', 'œufs'], ['3 tiges', 'ciboule'], ['1/2 c. à café', 'sel'], ['3 c. à soupe', 'huile'], ['2 c. à soupe', 'sauce pimentée sucrée']],
    steps: [
      'Rincez délicatement les huîtres à l’eau salée et égouttez-les.',
      'Mélangez la fécule avec 5 c. à soupe d’eau, le sel et la ciboule hachée. Ajoutez les huîtres.',
      'Faites chauffer l’huile dans une grande poêle, versez le mélange et étalez-le. Laissez cuire 2 minutes, jusqu’à ce que la pâte devienne transparente.',
      'Versez les œufs battus par-dessus. Quand le dessous est doré, retournez et faites dorer l’autre face.',
      'Servez avec la sauce pimentée sucrée.',
    ],
  },

  /* ---------- Hunan ---------- */
  {
    id: 'duojiao', region: 'hunan', hz: '剁椒鱼头', py: 'duo4 jiao1 yu2 tou2', fr: 'La tête de poisson aux piments',
    line: 'Une tête de poisson à la vapeur sous un tapis de piments rouges',
    text: [
      'Le plat phare du Hunan, l’une des provinces qui mangent le plus de piment en Chine. On le sert dans un grand plat, rouge vif, au centre de la table.',
      'La tête d’une grosse carpe cuit à la vapeur sous des piments rouges hachés et salés (剁椒). La chair des joues est fondante, le goût piquant, salé et un peu acide. À la fin, on mélange des nouilles au jus.',
    ],
    ingr: [['800 g', 'tête de carpe ou de saumon'], ['4 c. à soupe', 'piments hachés salés'], ['4 gousses', 'ail'], ['3 cm', 'gingembre'], ['2 tiges', 'ciboule'], ['1 c. à soupe', 'vin de Shaoxing'], ['1 c. à soupe', 'sauce soja claire'], ['2 c. à soupe', 'huile'], ['100 g', 'nouilles']],
    steps: [
      'Si vous n’avez pas de piments hachés salés, hachez 150 g de piments rouges frais avec 1 c. à café de sel et laissez reposer un jour au réfrigérateur.',
      'Fendez la tête de poisson en deux sans séparer les moitiés. Frottez-la de vin et de gingembre, puis posez-la ouverte sur un plat.',
      'Couvrez-la de piments hachés, d’ail et de gingembre hachés.',
      'Faites cuire 12 minutes à la vapeur, à feu vif.',
      'Parsemez de ciboule, arrosez d’huile fumante et de sauce soja.',
      'Faites cuire les nouilles et mélangez-les au jus pimenté du plat.',
    ],
  },
  {
    id: 'lajiao', region: 'hunan', hz: '辣椒炒肉', py: 'la4 jiao1 chao3 rou4', fr: 'Le porc sauté aux piments verts',
    line: 'Le plat de tous les jours au Hunan, avec un grand bol de riz',
    text: [
      'C’est le plat familial le plus populaire du Hunan : chaque restaurant, chaque maison a sa version. On dit qu’on reconnaît un bon cuisinier hunanais à son 辣椒炒肉.',
      'Les piments verts sont grillés à sec jusqu’à se tacher de brun : ils deviennent parfumés, presque fumés. Le porc tendre est enrobé d’une sauce salée qui donne envie de manger trois bols de riz.',
    ],
    ingr: [['250 g', 'échine de porc'], ['6', 'piments verts'], ['3 gousses', 'ail'], ['1 c. à soupe', 'sauce soja claire'], ['1 c. à café', 'sauce soja foncée'], ['1 c. à café', 'haricots noirs fermentés'], ['1/2 c. à café', 'sel'], ['2 c. à soupe', 'huile']],
    steps: [
      'Coupez le porc en tranches fines et mélangez-le avec la sauce soja foncée.',
      'Coupez les piments en biseau. Faites-les griller dans le wok sec, en les écrasant avec la spatule, jusqu’à ce qu’ils se tachent de brun. Salez et réservez.',
      'Faites chauffer l’huile et faites revenir le porc jusqu’à ce qu’il rende son gras et dore légèrement.',
      'Ajoutez l’ail émincé et les haricots noirs fermentés, puis les piments.',
      'Versez la sauce soja claire, sautez 1 minute à feu vif et servez avec du riz.',
    ],
  },
  {
    id: 'dongan', region: 'hunan', hz: '东安子鸡', py: 'dong1 an1 zi3 ji1', fr: 'Le poulet de Dong’an',
    line: 'Poulet poché puis sauté au vinaigre, au piment et au gingembre',
    text: [
      'Ce plat vient du district de Dong’an, dans le sud du Hunan. C’est l’un des grands classiques de la cuisine hunanaise, servi dans les banquets.',
      'Le poulet est d’abord poché, puis sauté en lanières avec beaucoup de gingembre, du piment et du vinaigre : un goût acidulé, piquant et très frais, typique du Hunan.',
    ],
    ingr: [['2', 'cuisses de poulet'], ['5 cm', 'gingembre'], ['4', 'piments séchés'], ['1 c. à café', 'poivre du Sichuan'], ['3 c. à soupe', 'vinaigre de riz'], ['1 c. à soupe', 'vin de Shaoxing'], ['2 tiges', 'ciboule'], ['1/2 c. à café', 'sel'], ['1 c. à café', 'fécule de maïs'], ['2 c. à soupe', 'huile']],
    steps: [
      'Pochez les cuisses de poulet 15 minutes dans l’eau frémissante. Laissez refroidir et gardez 100 ml de bouillon.',
      'Désossez le poulet et coupez-le en lanières. Taillez le gingembre en fins bâtonnets.',
      'Faites revenir le gingembre, les piments et le poivre du Sichuan dans l’huile.',
      'Ajoutez le poulet, le vinaigre, le vin, le sel et le bouillon. Sautez 2 minutes.',
      'Liez avec la fécule délayée, ajoutez la ciboule et servez.',
    ],
  },

  /* ---------- Anhui ---------- */
  {
    id: 'chougui', region: 'anhui', hz: '臭鳜鱼', py: 'chou4 gui4 yu2', fr: 'Le poisson qui sent fort',
    line: 'Un poisson fermenté : l’odeur surprend, le goût séduit',
    text: [
      'Il y a deux cents ans, des marchands portaient des poissons du Yangzi jusqu’aux montagnes de Huizhou. Pour les conserver pendant le voyage, ils les salaient en couches dans des tonneaux. À l’arrivée, les poissons sentaient fort… mais ils étaient délicieux.',
      'Comme un fromage puissant, il sent plus fort qu’il n’a de goût : sa chair devient ferme et se détache en gros morceaux, avec un goût salé et profond. On le braise avec du porc, du bambou et du piment.',
    ],
    ingr: [['700 g', 'perche ou bar entier'], ['1 c. à soupe', 'sel'], ['50 g', 'poitrine de porc'], ['50 g', 'pousses de bambou'], ['2', 'piments séchés'], ['1 c. à soupe', 'sauce soja claire'], ['1 c. à soupe', 'vin de Shaoxing'], ['3 cm', 'gingembre'], ['3 gousses', 'ail'], ['3 c. à soupe', 'huile']],
    steps: [
      'Frottez le poisson vidé de sel, dedans et dehors. Mettez-le dans une boîte fermée, avec un poids léger dessus, et laissez-le 3 jours au réfrigérateur : il fermente doucement.',
      'Rincez-le, séchez-le et incisez-le de chaque côté.',
      'Faites-le dorer dans l’huile chaude, 2 minutes de chaque côté. Réservez.',
      'Faites revenir le porc en dés, le bambou, l’ail, le gingembre et les piments.',
      'Remettez le poisson, ajoutez le vin, la sauce soja et 200 ml d’eau. Laissez mijoter 15 minutes en arrosant, jusqu’à ce que la sauce réduise.',
    ],
  },
  {
    id: 'yipinguo', region: 'anhui', hz: '一品锅', py: 'yi1 pin3 guo1', fr: 'La marmite à étages',
    line: 'Légumes, tofu, porc et raviolis d’œuf, empilés en couches',
    text: [
      'Le plat de fête des montagnes de Huizhou. Le philosophe Hu Shi, né dans la région, l’aimait tant qu’il le servait à ses invités : on l’appelle aussi 胡适一品锅, « la marmite de Hu Shi ».',
      'Les ingrédients sont empilés en couches dans une grande marmite et mijotent longtemps : chaque étage parfume celui du dessous. Le goût est doux, riche et réconfortant, parfait en hiver.',
    ],
    ingr: [['300 g', 'chou chinois'], ['100 g', 'pousses de bambou'], ['200 g', 'tofu ferme'], ['250 g', 'poitrine de porc'], ['100 g', 'porc haché'], ['2', 'œufs'], ['2 c. à soupe', 'sauce soja claire'], ['1 c. à soupe', 'vin de Shaoxing'], ['1 c. à café', 'sucre'], ['3 cm', 'gingembre']],
    steps: [
      'Coupez la poitrine en tranches et faites-la revenir avec le gingembre, la sauce soja, le vin et le sucre.',
      'Faites dorer le tofu en tranches. Préparez des raviolis d’œuf : versez une cuillère d’œuf battu dans une petite poêle, posez un peu de porc haché au centre et repliez.',
      'Dans une cocotte, empilez le chou en bas, puis le bambou, le tofu, la poitrine, et les raviolis d’œuf au sommet.',
      'Versez la sauce de la viande, puis de l’eau jusqu’à mi-hauteur.',
      'Couvrez et laissez mijoter 1 heure à feu doux. Servez dans la marmite, au milieu de la table.',
    ],
  },
  {
    id: 'shaobing', region: 'anhui', hz: '黄山烧饼', py: 'huang2 shan1 shao1 bing5', fr: 'Les galettes du Huangshan',
    line: 'Petites galettes feuilletées au légume salé et au porc',
    text: [
      'On les appelle aussi « galettes carapace de crabe » (蟹壳黄), car elles sont rondes et dorées comme un crabe cuit. Les marchands de Huizhou les emportaient en voyage : elles se gardent plusieurs jours.',
      'La pâte, très feuilletée, croustille sous la dent. À l’intérieur, le 梅干菜, un légume salé et séché typique de la région, mêlé de porc : un goût salé, sucré et un peu fumé.',
    ],
    ingr: [['200 g', 'farine'], ['110 ml', 'eau tiède'], ['3 c. à soupe', 'huile'], ['40 g', 'légume salé séché'], ['100 g', 'poitrine de porc'], ['1 c. à café', 'sucre'], ['1 c. à soupe', 'sauce soja claire'], ['1', 'œuf'], ['1 c. à soupe', 'graines de sésame']],
    steps: [
      'Faites tremper le légume séché 30 minutes, rincez-le, pressez-le et hachez-le. Mélangez-le avec le porc haché finement, le sucre et la sauce soja.',
      'Mélangez 150 g de farine avec l’eau et 1 c. à soupe d’huile : c’est la pâte à l’eau. Mélangez le reste de farine avec 2 c. à soupe d’huile : c’est la pâte à l’huile.',
      'Divisez chaque pâte en 8. Enveloppez chaque boule de pâte à l’huile dans la pâte à l’eau, étalez en long, roulez, étalez encore et roulez : voilà les couches.',
      'Aplatissez chaque boule, garnissez de farce, refermez et aplatissez en galette.',
      'Dorez à l’œuf battu, parsemez de sésame et faites cuire 20 minutes au four à 200 °C.',
    ],
  },

  /* ---------- Pékin ---------- */
  {
    id: 'kaoya', region: 'pekin', hz: '北京烤鸭', py: 'Bei3 jing1 kao3 ya1', fr: 'Le canard laqué de Pékin',
    line: 'Peau croustillante, crêpes fines, ciboule et sauce sucrée',
    text: [
      'Le plat impérial par excellence. Les cuisiniers de la dynastie Ming l’auraient apporté de Nankin à Pékin. Le restaurant 全聚德, ouvert en 1864, le fait encore rôtir au feu de bois d’arbres fruitiers.',
      'Le chef découpe la peau croustillante et laquée devant les convives. On l’enroule dans une crêpe très fine avec de la ciboule, du concombre et une sauce sucrée au soja. Voici une version au four, plus simple.',
    ],
    ingr: [['1', 'canard entier'], ['3 c. à soupe', 'miel'], ['1 c. à soupe', 'vinaigre de riz'], ['1 c. à café', 'cinq-épices'], ['1 c. à café', 'sel'], ['12', 'crêpes fines'], ['4 tiges', 'ciboule'], ['1', 'concombre'], ['4 c. à soupe', 'pâte de soja sucrée']],
    steps: [
      'La veille, versez de l’eau bouillante sur tout le canard : la peau se tend. Séchez-le et frottez l’intérieur de sel et de cinq-épices.',
      'Badigeonnez la peau de miel mélangé au vinaigre et à 2 c. à soupe d’eau chaude. Laissez sécher une nuit au réfrigérateur, sans couvrir : c’est le secret d’une peau croustillante.',
      'Faites rôtir 1 h 30 au four à 180 °C, sur une grille au-dessus d’un plat d’eau, puis 10 minutes à 220 °C.',
      'Coupez la ciboule et le concombre en fins bâtonnets. Réchauffez les crêpes à la vapeur.',
      'Découpez la peau et la viande en fines tranches. Sur chaque crêpe : un peu de sauce, du canard, de la ciboule et du concombre. Roulez et mangez avec les doigts.',
    ],
  },
  {
    id: 'zhajiang', region: 'pekin', hz: '炸酱面', py: 'zha2 jiang4 mian4', fr: 'Les nouilles à la sauce de soja',
    line: 'Nouilles de blé, sauce brune au porc et légumes croquants',
    text: [
      'Le plat préféré des Pékinois, servi dans les maisons à cour carrée (四合院) comme dans les restaurants. Chaque famille a sa recette, et on le mange en toute saison.',
      'La sauce brune, salée et un peu sucrée, est faite de pâte de soja longuement frite avec du porc. On la mélange aux nouilles chaudes avec des légumes crus en julienne : concombre, pousses de soja, radis.',
    ],
    ingr: [['250 g', 'nouilles de blé'], ['150 g', 'poitrine de porc'], ['3 c. à soupe', 'pâte de soja jaune'], ['2 c. à soupe', 'pâte de soja sucrée'], ['1', 'concombre'], ['50 g', 'pousses de soja'], ['2 cm', 'gingembre'], ['2 tiges', 'ciboule'], ['2 c. à soupe', 'huile']],
    steps: [
      'Délayez les deux pâtes de soja avec 100 ml d’eau.',
      'Coupez la poitrine en petits dés. Faites-la revenir dans l’huile jusqu’à ce qu’elle rende son gras, avec le gingembre et la moitié de la ciboule hachés.',
      'Versez les pâtes de soja et laissez frire 10 minutes à feu doux, en remuant souvent : la sauce épaissit et brille.',
      'Coupez le concombre en julienne et faites blanchir les pousses de soja 30 secondes.',
      'Faites cuire les nouilles et égouttez-les. Servez-les avec la sauce et les légumes en couronne : chacun mélange dans son bol.',
    ],
  },
  {
    id: 'jingjiang', region: 'pekin', hz: '京酱肉丝', py: 'jing1 jiang4 rou4 si1', fr: 'Le porc à la sauce de Pékin',
    line: 'Lanières de porc à la sauce sucrée, roulées dans des feuilles de tofu',
    text: [
      'Un plat familial pékinois. On raconte qu’un grand-père, trop pauvre pour offrir du canard laqué à son petit-fils, l’aurait inventé pour en retrouver le goût.',
      'Les lanières de porc sont nappées de sauce sucrée au soja, comme le canard laqué, et posées sur de la ciboule crue. On les roule dans des feuilles de tofu, comme des crêpes.',
    ],
    ingr: [['250 g', 'filet de porc'], ['3 c. à soupe', 'pâte de soja sucrée'], ['1 c. à soupe', 'sucre'], ['1 c. à café', 'vin de Shaoxing'], ['1 c. à café', 'fécule de maïs'], ['4 tiges', 'ciboule'], ['6', 'feuilles de tofu'], ['2 c. à soupe', 'huile']],
    steps: [
      'Coupez le porc en fines lanières. Mélangez-les avec le vin et la fécule, puis laissez reposer 10 minutes.',
      'Coupez le blanc de la ciboule en fins filaments et disposez-les au fond du plat.',
      'Faites blanchir les feuilles de tofu 30 secondes et coupez-les en carrés.',
      'Faites sauter le porc dans l’huile jusqu’à ce qu’il blanchisse, puis réservez.',
      'Faites revenir la pâte de soja sucrée avec le sucre et 2 c. à soupe d’eau, jusqu’à ce qu’elle brille. Remettez le porc et enrobez-le bien.',
      'Posez le porc sur la ciboule. Chacun roule la viande et la ciboule dans un carré de tofu.',
    ],
  },

  /* ---------- Shanghai ---------- */
  {
    id: 'xiaolong', region: 'shanghai', hz: '小笼包', py: 'xiao3 long2 bao1', fr: 'Les petits pains à la soupe',
    line: 'Une bouchée de soupe chaude enfermée dans une pâte fine',
    text: [
      'Ils sont nés au XIXᵉ siècle à Nanxiang, une petite ville qui fait aujourd’hui partie de Shanghai. On les cuit dans de petits paniers de bambou (小笼), d’où leur nom.',
      'La pâte est fine, plissée avec soin. Le secret : une gelée de bouillon mélangée à la farce, qui fond à la cuisson. On mord un petit trou, on aspire la soupe, puis on trempe dans le vinaigre au gingembre.',
    ],
    ingr: [['200 g', 'farine'], ['100 ml', 'eau'], ['200 g', 'porc haché'], ['150 g', 'gelée de bouillon'], ['1 c. à soupe', 'sauce soja claire'], ['1 c. à café', 'sucre'], ['1 c. à café', 'huile de sésame'], ['3 cm', 'gingembre'], ['3 c. à soupe', 'vinaigre noir']],
    steps: [
      'La veille, préparez la gelée : faites chauffer 300 ml de bouillon de poulet avec 6 g de gélatine et laissez prendre au réfrigérateur.',
      'Pétrissez la farine et l’eau 10 minutes, jusqu’à obtenir une pâte lisse. Laissez reposer 30 minutes.',
      'Mélangez le porc avec la sauce soja, le sucre, l’huile de sésame et la moitié du gingembre râpé. Ajoutez la gelée coupée en petits dés.',
      'Divisez la pâte en 20 boules et étalez des disques de 8 cm, plus fins sur les bords.',
      'Posez une cuillère de farce au centre, plissez le bord tout autour en tournant, et fermez au sommet.',
      'Faites cuire 8 minutes à la vapeur. Servez avec le vinaigre et le reste du gingembre en fins bâtonnets.',
    ],
  },
  {
    id: 'congyou', region: 'shanghai', hz: '葱油拌面', py: 'cong1 you2 ban4 mian4', fr: 'Les nouilles à l’huile de ciboule',
    line: 'Six ingrédients, vingt minutes, un parfum inoubliable',
    text: [
      'Le repas rapide préféré des Shanghaïens, servi dans les petites échoppes de nouilles. Très simple, il demande pourtant de la patience : la ciboule doit frire lentement, jusqu’à devenir brune et croustillante.',
      'L’huile prend un parfum grillé et sucré. Mélangée à la sauce soja et au sucre, elle enrobe les nouilles fines : salé, sucré et parfumé, c’est le goût typique de Shanghai.',
    ],
    ingr: [['200 g', 'nouilles de blé fines'], ['8 tiges', 'ciboule'], ['5 c. à soupe', 'huile'], ['2 c. à soupe', 'sauce soja claire'], ['1 c. à soupe', 'sauce soja foncée'], ['1 c. à soupe', 'sucre']],
    steps: [
      'Coupez la ciboule en tronçons de 5 cm, en séparant le blanc et le vert. Séchez-la bien.',
      'Mettez l’huile et le blanc de ciboule dans le wok froid. Faites frire 5 minutes à feu doux, puis ajoutez le vert.',
      'Continuez à feu doux jusqu’à ce que la ciboule soit brun foncé et croustillante, environ 10 minutes. Retirez-la.',
      'Versez les sauces soja et le sucre dans l’huile chaude : ça mousse. Laissez bouillonner 30 secondes.',
      'Faites cuire les nouilles et égouttez-les. Arrosez de sauce, mélangez et posez la ciboule frite par-dessus.',
    ],
  },
  {
    id: 'yanduxian', region: 'shanghai', hz: '腌笃鲜', py: 'yan1 du3 xian1', fr: 'La soupe de printemps au bambou',
    line: 'Porc salé, porc frais et jeunes pousses de bambou',
    text: [
      'C’est le plat du printemps à Shanghai, quand sortent les jeunes pousses de bambou. Son nom décrit la recette : 腌, le salé ; 鲜, le frais ; et 笃, le petit bruit du pot qui mijote doucement.',
      'Le porc salé donne la profondeur, le porc frais la douceur et le bambou un croquant un peu sucré. Le bouillon devient blanc et laiteux à force de mijoter.',
    ],
    ingr: [['150 g', 'lard salé'], ['250 g', 'travers de porc'], ['200 g', 'pousses de bambou'], ['100 g', 'nœuds de tofu'], ['3 cm', 'gingembre'], ['2 tiges', 'ciboule'], ['1 c. à soupe', 'vin de Shaoxing']],
    steps: [
      'Faites tremper le lard salé 30 minutes, puis coupez-le en morceaux.',
      'Faites blanchir les travers et le lard 3 minutes, puis rincez-les.',
      'Mettez-les dans une cocotte avec le gingembre, la ciboule, le vin et 1,5 litre d’eau. Portez à ébullition, puis laissez mijoter 1 heure à feu doux, couvercle entrouvert.',
      'Coupez les pousses de bambou en morceaux et faites-les blanchir 5 minutes pour ôter leur amertume.',
      'Ajoutez le bambou et les nœuds de tofu, et laissez mijoter encore 30 minutes. Goûtez avant de saler : le lard l’est déjà.',
    ],
  },

  /* ---------- Xinjiang ---------- */
  {
    id: 'dapanji', region: 'xinjiang', hz: '大盘鸡', py: 'da4 pan2 ji1', fr: 'Le poulet du grand plat',
    line: 'Poulet, pommes de terre et piments, servis sur des nouilles larges',
    text: [
      'Né dans les années 1980 dans un restaurant routier du nord du Xinjiang, pour nourrir les chauffeurs de camion affamés. On le sert dans un plat si grand qu’on le partage à plusieurs.',
      'C’est un ragoût épicé de poulet et de pommes de terre, parfumé au poivre du Sichuan, à l’anis et au piment, avec du poivron. À la fin, on pose des nouilles larges dans la sauce.',
    ],
    ingr: [['600 g', 'morceaux de poulet'], ['2', 'pommes de terre'], ['1', 'poivron vert'], ['6', 'piments séchés'], ['1 c. à café', 'poivre du Sichuan'], ['2', 'anis étoilé'], ['1 c. à soupe', 'pâte de fèves pimentée'], ['2 c. à soupe', 'sauce soja claire'], ['1 c. à soupe', 'sucre'], ['3 cm', 'gingembre'], ['4 gousses', 'ail'], ['200 g', 'nouilles larges'], ['3 c. à soupe', 'huile']],
    steps: [
      'Faites fondre le sucre dans l’huile jusqu’à ce qu’il caramélise, puis ajoutez le poulet et faites-le dorer.',
      'Ajoutez le gingembre, l’ail, les piments, le poivre du Sichuan, l’anis et la pâte de fèves pimentée. Remuez 2 minutes.',
      'Versez la sauce soja et de l’eau à hauteur. Laissez mijoter 15 minutes.',
      'Ajoutez les pommes de terre en gros morceaux et laissez cuire 15 minutes, puis le poivron pendant 2 minutes.',
      'Faites cuire les nouilles, posez-les au fond d’un grand plat et versez le poulet et sa sauce par-dessus.',
    ],
  },
  {
    id: 'chuan', region: 'xinjiang', hz: '羊肉串', py: 'yang2 rou4 chuan4', fr: 'Les brochettes d’agneau',
    line: 'Agneau grillé au cumin et au piment, le parfum des marchés de nuit',
    text: [
      'Dans les rues du Xinjiang, les vendeurs ouïghours grillent ces brochettes sur de longs barbecues à charbon, en chantant pour attirer les clients. Elles sont devenues l’en-cas préféré des marchés de nuit de toute la Chine.',
      'L’agneau, avec un petit morceau de gras entre les cubes, est saupoudré de cumin, de piment et de sel. Le gras fond et parfume la viande : c’est fumé, épicé et juteux.',
    ],
    ingr: [['400 g', 'épaule d’agneau'], ['1', 'oignon'], ['2 c. à soupe', 'cumin'], ['1 c. à café', 'piment en poudre'], ['1 c. à café', 'sel'], ['1 c. à soupe', 'huile']],
    steps: [
      'Coupez l’agneau en cubes de 2 cm, en gardant à part les morceaux de gras.',
      'Mélangez la viande avec l’oignon râpé et l’huile. Laissez mariner 1 heure.',
      'Enfilez la viande sur des brochettes, en glissant un morceau de gras tous les 3 cubes.',
      'Faites griller sur un barbecue ou sous le gril du four, en tournant souvent.',
      'Quand la viande commence à dorer, saupoudrez généreusement de cumin, de piment et de sel. Grillez encore 1 minute et servez chaud.',
    ],
  },
  {
    id: 'zhuafan', region: 'xinjiang', hz: '手抓饭', py: 'shou3 zhua1 fan4', fr: 'Le riz pilaf ouïghour',
    line: 'Riz à l’agneau, aux carottes et aux raisins secs',
    text: [
      'C’est le plat de fête des Ouïghours : 手抓 veut dire « prendre avec la main », car on le mangeait autrefois avec les doigts. On le sert aux mariages et aux grandes occasions.',
      'Le riz cuit dans le jus de l’agneau et des carottes, qui le rendent brillant, doux et parfumé. Les raisins secs apportent des notes sucrées. Simple, mais très savoureux.',
    ],
    ingr: [['300 g', 'épaule d’agneau'], ['200 g', 'riz long'], ['2', 'carottes'], ['1', 'oignon'], ['30 g', 'raisins secs'], ['1 c. à café', 'cumin'], ['1 c. à café', 'sel'], ['3 c. à soupe', 'huile']],
    steps: [
      'Rincez le riz et laissez-le tremper 30 minutes.',
      'Dans une cocotte, faites dorer l’agneau en morceaux dans l’huile, puis l’oignon émincé.',
      'Ajoutez les carottes en gros bâtonnets, le cumin et le sel. Remuez 3 minutes.',
      'Étalez le riz égoutté par-dessus sans mélanger, ajoutez les raisins et de l’eau jusqu’à 1 cm au-dessus du riz.',
      'Couvrez et laissez cuire 30 minutes à feu très doux. Mélangez juste avant de servir.',
    ],
  },

  /* ---------- Yunnan ---------- */
  {
    id: 'guoqiao', region: 'yunnan', hz: '过桥米线', py: 'guo4 qiao2 mi3 xian4', fr: 'Les nouilles qui passent le pont',
    line: 'Un bouillon brûlant où l’on cuit soi-même la viande et les nouilles',
    text: [
      'Une légende du sud du Yunnan : un lettré étudiait sur une île, au milieu d’un lac. Sa femme lui apportait son repas en passant un pont, mais la soupe refroidissait. Un jour, elle remarqua que la couche de graisse de poulet gardait le bouillon brûlant… et inventa ce plat.',
      'On apporte un grand bol de bouillon de poulet très chaud et, à côté, des tranches de viande crue, des légumes, un œuf et des nouilles de riz. Chacun les plonge dans le bouillon, qui les cuit en quelques secondes.',
    ],
    ingr: [['200 g', 'vermicelles de riz'], ['1 l', 'bouillon de poulet'], ['100 g', 'blanc de poulet'], ['100 g', 'filet de porc'], ['2', 'œufs de caille'], ['50 g', 'pousses de soja'], ['2 tiges', 'ciboule'], ['1 bouquet', 'coriandre'], ['1 c. à café', 'sel']],
    steps: [
      'Faites cuire les vermicelles de riz comme indiqué sur le paquet, puis rincez-les à l’eau froide.',
      'Coupez le poulet et le porc en tranches aussi fines que du papier (c’est plus facile s’ils sont un peu congelés).',
      'Portez le bouillon à ébullition et salez. Versez-le dans de grands bols réchauffés à l’eau bouillante.',
      'À table, plongez d’abord la viande crue dans le bouillon brûlant et remuez, puis cassez les œufs de caille.',
      'Ajoutez les pousses de soja, les vermicelles, la ciboule et la coriandre. Attendez une minute et dégustez.',
    ],
  },
  {
    id: 'qiguo', region: 'yunnan', hz: '汽锅鸡', py: 'qi4 guo1 ji1', fr: 'Le poulet à la marmite à vapeur',
    line: 'Un bouillon pur, né de la seule vapeur',
    text: [
      'Le 汽锅 est une marmite en terre cuite de Jianshui, au Yunnan, avec une cheminée au centre. La vapeur monte par la cheminée, se condense sous le couvercle et retombe goutte à goutte : le bouillon se forme sans ajouter d’eau.',
      'Le bouillon est clair, très pur et parfumé : tout le goût du poulet. Au Yunnan, on y ajoute parfois des champignons sauvages ou des plantes médicinales.',
    ],
    ingr: [['600 g', 'morceaux de poulet'], ['4', 'champignons shiitake séchés'], ['3 cm', 'gingembre'], ['2 tiges', 'ciboule'], ['1 c. à café', 'sel'], ['10', 'baies de goji']],
    steps: [
      'Faites tremper les champignons 30 minutes.',
      'Faites blanchir le poulet 2 minutes et rincez-le.',
      'Mettez le poulet, les champignons, le gingembre et la ciboule dans la marmite, sans eau. Sans 汽锅, prenez un bol qui va au feu, couvert d’une assiette, dans un grand cuit-vapeur.',
      'Posez la marmite sur une casserole d’eau bouillante et laissez cuire 3 heures, en rajoutant de l’eau dans la casserole si besoin.',
      'Ajoutez les baies de goji pour les 10 dernières minutes. Salez au moment de servir.',
    ],
  },
  {
    id: 'xianhua', region: 'yunnan', hz: '鲜花饼', py: 'xian1 hua1 bing3', fr: 'Les gâteaux aux pétales de rose',
    line: 'Pâte feuilletée et confiture de roses, la douceur du Yunnan',
    text: [
      'Au Yunnan, on mange les fleurs ! Ces petits gâteaux existent depuis plus de 300 ans. Ils sont garnis de pétales de rose comestibles, cultivés dans la région.',
      'La pâte feuilletée s’effrite en fines couches et la garniture de roses est sucrée, florale et très parfumée. On les offre souvent en souvenir de voyage.',
    ],
    ingr: [['230 g', 'farine'], ['60 g', 'saindoux'], ['70 ml', 'eau'], ['150 g', 'confiture de pétales de rose'], ['30 g', 'sucre']],
    steps: [
      'Pâte à l’eau : mélangez 120 g de farine, 20 g de saindoux et l’eau. Pâte à l’huile : mélangez 80 g de farine et 40 g de saindoux. Laissez reposer 20 minutes.',
      'Faites griller 30 g de farine à sec dans une poêle jusqu’à ce qu’elle blondisse. Mélangez-la avec la confiture de roses et le sucre : c’est la farce.',
      'Divisez chaque pâte en 8. Enveloppez la pâte à l’huile dans la pâte à l’eau, étalez en long, roulez, puis recommencez une fois.',
      'Aplatissez chaque boule, garnissez de farce, refermez et aplatissez en petit disque.',
      'Faites cuire 20 minutes au four à 180 °C : les gâteaux doivent rester pâles. Laissez refroidir avant de croquer.',
    ],
  },
];

// Traduction (les textes sont en français) et noms chinois des ingrédients : [quantité, nom, caractères, pinyin]
for (const r of REGIONS) { r.fr = tx(r.fr); r.line = tx(r.line); }
for (const p of PLATS) {
  for (const k of ['fr', 'line']) p[k] = tx(p[k]);
  p.text = p.text.map(s => tx(s));
  p.steps = p.steps.map(s => tx(s));
  p.ingr = p.ingr.map(([q, n]) => [tx(q), tx(n), ...(ING[n] || [])]);
}
