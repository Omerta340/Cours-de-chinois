// Cuisine chinoise (Découvrir et carte) : douze cuisines régionales, trois plats typiques chacune,
// avec leur histoire, les ingrédients pour 2 personnes et la recette pas à pas. Vignettes : art/recits/<id>.webp.
import { tx, locale } from './i18n.js';

// villes : unités de la carte (et lieux) où la région apparaît ; carte : sceau [x, y] en % sur la carte peinte ;
// gout : le goût typique ; ingr : les ingrédients phares [caractères, pinyin, sens] ; why : pourquoi on mange ainsi
export const REGIONS = [
  { id: 'sichuan', hz: '川菜', py: 'chuan1 cai4', fr: 'Sichuan', seal: '川', villes: ['corps', 'couleurs'], carte: [32, 57],
    line: 'Le piment qui pique et le poivre qui engourdit les lèvres',
    gout: ['麻辣', 'ma2 la4', 'Ça pique et ça engourdit'],
    ingr: [['花椒', 'hua1 jiao1', 'poivre du Sichuan'], ['辣椒', 'la4 jiao1', 'piment'], ['豆瓣酱', 'dou4 ban4 jiang4', 'pâte de fèves pimentée']],
    why: [
      'Le bassin du Sichuan, entouré de montagnes, est chaud et très humide. On dit que le piment et le poivre font transpirer et chassent l’humidité du corps : c’est pour cela qu’on en met partout.',
      'Le poivre du Sichuan pousse ici depuis toujours ; le piment, venu d’Amérique, n’est arrivé qu’au XVIIIe siècle. Leur mariage donne le goût 麻辣, mais la cuisine du Sichuan connaît plus de vingt saveurs, et beaucoup de plats ne piquent pas du tout.',
    ] },
  { id: 'canton', hz: '粤菜', py: 'yue4 cai4', fr: 'Canton', seal: '粤', villes: ['lieux'], carte: [60, 83],
    line: 'La fraîcheur avant tout, des saveurs douces et délicates',
    gout: ['鲜', 'xian1', 'Frais et délicat'],
    ingr: [['海鲜', 'hai3 xian1', 'fruits de mer'], ['蚝油', 'hao2 you2', 'sauce d’huître'], ['姜葱', 'jiang1 cong1', 'gingembre et ciboule']],
    why: [
      'Au sud, au bord de la mer, il fait chaud toute l’année et les marchés débordent de poissons, de fruits de mer et de légumes frais. Les cuisiniers cantonais veulent garder le goût naturel des produits : cuisson courte, vapeur, peu d’épices.',
      'Grand port ouvert au monde depuis des siècles, Canton a inventé le 早茶, le thé du matin avec ses dim sum. Un proverbe dit : 食在广州, « pour bien manger, allez à Canton ».',
    ] },
  { id: 'shandong', hz: '鲁菜', py: 'lu3 cai4', fr: 'Shandong', seal: '鲁', villes: [], carte: [89, 37],
    line: 'La plus ancienne des grandes cuisines, celle de la cour impériale',
    gout: ['咸鲜', 'xian2 xian1', 'Salé et savoureux'],
    ingr: [['葱', 'cong1', 'ciboule'], ['海参', 'hai3 shen1', 'concombre de mer'], ['小麦', 'xiao3 mai4', 'blé']],
    why: [
      'Le Shandong, pays de Confucius, a la plus ancienne des huit grandes cuisines. Ses cuisiniers ont longtemps servi à la cour impériale de Pékin : beaucoup de plats du Nord viennent d’ici.',
      'Entre la mer et les plaines à blé, on y aime les fruits de mer, les pains et les nouilles, la ciboule géante et les bouillons clairs. Les saveurs sont franches : salé, frais, un peu d’ail.',
    ] },
  { id: 'jiangsu', hz: '苏菜', py: 'su1 cai4', fr: 'Jiangsu', seal: '苏', villes: ['presenter', 'compter'], carte: [74, 46],
    line: 'Une cuisine fine et un peu sucrée, aux découpes savantes',
    gout: ['甜', 'tian2', 'Un peu sucré'],
    ingr: [['鳜鱼', 'gui4 yu2', 'perche chinoise'], ['酱油', 'jiang4 you2', 'sauce soja'], ['糖', 'tang2', 'sucre']],
    why: [
      'Le Jiangsu est un pays d’eau : lacs, canaux, le Yangzi et le Grand Canal. Poissons, crevettes et légumes d’eau sont partout dans l’assiette.',
      'Riche et lettrée, la région a développé une cuisine fine, servie aujourd’hui aux banquets officiels de la Chine. Ses cuisiniers sont célèbres pour leurs découpes, si fines qu’un bloc de tofu devient des fils.',
    ] },
  { id: 'zhejiang', hz: '浙菜', py: 'zhe4 cai4', fr: 'Zhejiang', seal: '浙', villes: ['temps'], carte: [81, 62],
    line: 'Poissons du lac, thé vert et vin de Shaoxing',
    gout: ['鲜嫩', 'xian1 nen4', 'Frais et tendre'],
    ingr: [['龙井茶', 'long2 jing3 cha2', 'thé vert Longjing'], ['黄酒', 'huang2 jiu3', 'vin jaune de Shaoxing'], ['笋', 'sun3', 'pousses de bambou']],
    why: [
      'Collines de thé, forêts de bambous, lac de l’Ouest et mer : le Zhejiang a de tout, et sa cuisine reste légère et fraîche.',
      'Hangzhou fut la capitale des Song du Sud : les cuisiniers de la cour s’y sont installés, et les poètes y ont laissé leurs plats préférés, comme le porc de Su Dongpo. Le vin jaune de Shaoxing parfume beaucoup de recettes.',
    ] },
  { id: 'fujian', hz: '闽菜', py: 'min3 cai4', fr: 'Fujian', seal: '闽', villes: [], carte: [77, 73],
    line: 'Les soupes et les fruits de mer de la côte',
    gout: ['鲜甜', 'xian1 tian2', 'Frais et doux'],
    ingr: [['海鲜', 'hai3 xian1', 'fruits de mer'], ['红糟', 'hong2 zao1', 'lie de vin rouge'], ['汤', 'tang1', 'soupe']],
    why: [
      'Montagnes couvertes de forêts et longue côte découpée : le Fujian mêle les champignons et le thé des collines aux fruits de mer.',
      'On dit qu’au Fujian, un repas sans soupe n’est pas un repas : bouillons et soupes y sont rois. Beaucoup de Chinois partis en Asie du Sud-Est venaient d’ici, et leurs plats ont voyagé avec eux.',
    ] },
  { id: 'hunan', hz: '湘菜', py: 'xiang1 cai4', fr: 'Hunan', seal: '湘', villes: [], carte: [56, 67],
    line: 'Le piment frais, acide et fumé',
    gout: ['香辣', 'xiang1 la4', 'Piquant et parfumé'],
    ingr: [['剁椒', 'duo4 jiao1', 'piments hachés salés'], ['腊肉', 'la4 rou4', 'porc fumé'], ['辣椒', 'la4 jiao1', 'piment']],
    why: [
      'Le Hunan, pays de rizières et de collines, est chaud et humide l’été, froid et mouillé l’hiver. Comme au Sichuan, le piment réchauffe et chasse l’humidité, mais ici il est frais, aigre ou fumé, sans le poivre qui engourdit.',
      'On y fume la viande au-dessus du feu de la cuisine pour la conserver : le 腊肉 parfume beaucoup de plats. Un dicton dit que les gens du Hunan ont peur… que ce ne soit pas assez piquant : 怕不辣.',
    ] },
  { id: 'anhui', hz: '徽菜', py: 'hui1 cai4', fr: 'Anhui', seal: '徽', villes: [], carte: [67, 54],
    line: 'La cuisine des montagnes : herbes, champignons et longues cuissons',
    gout: ['浓', 'nong2', 'Riche et mijoté'],
    ingr: [['香菇', 'xiang1 gu1', 'champignons shiitake'], ['笋', 'sun3', 'pousses de bambou'], ['火腿', 'huo3 tui3', 'jambon']],
    why: [
      'Le sud de l’Anhui est un pays de montagnes, autour du célèbre Huangshan. On y cuisine ce que donne la forêt : pousses de bambou, champignons, herbes sauvages.',
      'Les marchands de Huizhou voyageaient dans toute la Chine et emmenaient leurs cuisiniers : leur cuisine, mijotée longtemps et riche en sauce, s’est fait connaître partout.',
    ] },
  { id: 'pekin', hz: '京菜', py: 'jing1 cai4', fr: 'Pékin', seal: '京', villes: ['tons'], carte: [67, 25],
    line: 'Les plats de la capitale, entre cour impériale et cuisine du Nord',
    gout: ['咸', 'xian2', 'Salé'],
    ingr: [['甜面酱', 'tian2 mian4 jiang4', 'pâte de soja sucrée'], ['鸭', 'ya1', 'canard'], ['面', 'mian4', 'farine et nouilles']],
    why: [
      'Capitale depuis plus de sept cents ans, Pékin a reçu les cuisiniers de tout le pays : plats du Shandong, recettes de la cour impériale, cuisine musulmane et mongole.',
      'Au nord, l’hiver est froid et sec, et le blé pousse mieux que le riz : on mange des nouilles, des raviolis, des petits pains, et de l’agneau en fondue quand il gèle.',
    ] },
  { id: 'shanghai', hz: '本帮菜', py: 'ben3 bang1 cai4', fr: 'Shanghai', seal: '沪', villes: ['famille'], carte: [90, 53],
    line: 'Sauce soja et sucre : le rouge brillant de Shanghai',
    gout: ['浓油赤酱', 'nong2 you2 chi4 jiang4', 'Huile riche et sauce rouge'],
    ingr: [['酱油', 'jiang4 you2', 'sauce soja'], ['糖', 'tang2', 'sucre'], ['黄酒', 'huang2 jiu3', 'vin jaune']],
    why: [
      'Shanghai était un bourg de pêcheurs devenu une immense ville en moins d’un siècle. Sa cuisine maison, le 本帮菜, « la cuisine d’ici », mêle celles de ses voisins du Jiangsu et du Zhejiang.',
      'La sauce soja et le sucre mijotés ensemble donnent aux plats leur rouge brillant : on dit 浓油赤酱. Les Shanghaïens aiment aussi leurs petits déjeuners de rue : beignets, galettes et petits pains à la soupe.',
    ] },
  { id: 'xinjiang', hz: '新疆菜', py: 'xin1 jiang1 cai4', fr: 'Xinjiang', seal: '新', villes: ['soie'], carte: [13, 27],
    line: 'Agneau, cumin et pain au four, sur la route de la soie',
    gout: ['孜然', 'zi1 ran2', 'Le cumin'],
    ingr: [['羊肉', 'yang2 rou4', 'agneau'], ['孜然', 'zi1 ran2', 'cumin'], ['馕', 'nang2', 'pain naan']],
    why: [
      'Le Xinjiang, immense région de déserts, de montagnes et d’oasis, était une étape de la route de la soie. Les Ouïghours, peuple musulman de langue turque, y élèvent moutons et chevaux.',
      'Leur cuisine ressemble à celle d’Asie centrale : agneau grillé au cumin, riz pilaf, pain naan cuit dans un four en terre, raisins et melons des oasis.',
    ] },
  { id: 'yunnan', hz: '滇菜', py: 'dian1 cai4', fr: 'Yunnan', seal: '滇', villes: ['questions'], carte: [25, 77],
    line: 'Champignons sauvages, fleurs et nouilles de riz',
    gout: ['酸辣', 'suan1 la4', 'Aigre et piquant'],
    ingr: [['菌子', 'jun4 zi5', 'champignons sauvages'], ['米线', 'mi3 xian4', 'vermicelles de riz'], ['鲜花', 'xian1 hua1', 'fleurs fraîches']],
    why: [
      'Au sud-ouest, le Yunnan est le pays du « printemps éternel ». Plus de vingt peuples y vivent, chacun avec sa cuisine : Bai, Yi, Dai, Naxi…',
      'Forêts et montagnes donnent des centaines de champignons sauvages, et l’on y mange même des fleurs. Le riz se transforme en vermicelles, les 米线, servis à tous les repas.',
    ] },
  { id: 'dongbei', hz: '东北菜', py: 'dong1 bei3 cai4', fr: 'Dongbei', seal: '东', villes: ['travail'], carte: [84, 13],
    line: 'Le grand Nord-Est : ragoûts, chou fermenté et grands plats pour l’hiver',
    gout: ['咸香', 'xian2 xiang1', 'Salé et généreux'],
    ingr: [['酸菜', 'suan1 cai4', 'chou fermenté'], ['土豆', 'tu3 dou4', 'pommes de terre'], ['粉条', 'fen3 tiao2', 'nouilles de patate douce']],
    why: [
      'Le Dongbei, le « Nord-Est », a des hivers très longs : il fait parfois moins trente degrés à Harbin. On y cuisine des plats chauds et copieux, mijotés dans de grandes marmites, et l’on garde le chou fermenté dans de grandes jarres pour l’hiver.',
      'Les gens du Nord-Est sont connus pour leur générosité : les portions sont énormes. La région a aussi reçu des influences russes : pain noir, saucisson et bière de Harbin.',
    ] },
  { id: 'shaanxi', hz: '陕菜', py: 'shan3 cai4', fr: 'Shaanxi', seal: '陕', villes: ['transports'], carte: [44, 40],
    line: 'Les pains et les nouilles de Xi’an, l’ancienne capitale',
    gout: ['酸辣', 'suan1 la4', 'Aigre et piquant'],
    ingr: [['面', 'mian4', 'farine et nouilles'], ['馍', 'mo2', 'pain plat'], ['醋', 'cu4', 'vinaigre']],
    why: [
      'Xi’an, l’ancienne Chang’an, fut la capitale de treize dynasties, dont les Qin et les Tang. Au départ de la route de la soie, elle a reçu des marchands et des cuisiniers venus d’Asie centrale.',
      'Ici, on cultive le blé : les gens du Shaanxi mangent des nouilles presque à chaque repas, larges comme une ceinture, et des pains plats, les 馍. Dans le quartier musulman, on grille l’agneau et le bœuf jusque tard le soir.',
    ] },
  { id: 'hongkong', hz: '港式', py: 'gang3 shi4', fr: 'Hong Kong', seal: '港', villes: ['manger'], carte: [70, 90],
    line: 'Thé du matin, pâtisseries et nouilles : la cuisine d’un grand port',
    gout: ['中西合璧', 'zhong1 xi1 he2 bi4', 'L’Orient et l’Occident réunis'],
    ingr: [['奶茶', 'nai3 cha2', 'thé au lait'], ['黄油', 'huang2 you2', 'beurre'], ['云吞', 'yun2 tun1', 'raviolis wonton']],
    why: [
      'Hong Kong partage la cuisine cantonaise, mais plus d’un siècle et demi de présence britannique y a ajouté le pain, le beurre, le thé au lait et les pâtisseries.',
      'Dans les 茶餐厅, les « restaurants à thé », on mange vite et pas cher : toasts, nouilles et thé au lait servi dans des tasses épaisses. Et le matin, on se retrouve pour le 饮茶 et ses dim sum.',
    ] },
  { id: 'taiwan', hz: '台湾菜', py: 'Tai2 wan1 cai4', fr: 'Taïwan', seal: '台', villes: [], carte: [94, 75],
    line: 'Marchés de nuit, nouilles au bœuf et thé aux perles',
    gout: ['咸甜', 'xian2 tian2', 'Salé et sucré'],
    ingr: [['酱油', 'jiang4 you2', 'sauce soja'], ['五香', 'wu3 xiang1', 'cinq-épices'], ['珍珠', 'zhen1 zhu1', 'perles de tapioca']],
    why: [
      'Sur l’île de Taïwan, la cuisine mêle celle du Fujian, d’où venaient beaucoup d’habitants, à des influences japonaises et aux plats apportés en 1949 par des cuisiniers de toute la Chine.',
      'Les marchés de nuit, les 夜市, sont célèbres : on y goûte des dizaines de petits plats debout, entre deux étals. Et c’est à Taïwan qu’est né, dans les années 1980, le thé aux perles.',
    ] },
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
  'carotte': ['胡萝卜', 'hu2 luo2 bo5'], 'pomme de terre': ['土豆', 'tu3 dou4'], 'aubergine': ['茄子', 'qie2 zi5'],
  'nouilles de patate douce': ['粉条', 'fen3 tiao2'], 'levure sèche': ['酵母', 'jiao4 mu3'], 'bâton de cannelle': ['桂皮', 'gui4 pi2'],
  'pak-choï': ['青菜', 'qing1 cai4'], 'galettes de pain': ['馍', 'mo2'], 'vermicelles de soja': ['粉丝', 'fen3 si1'],
  'ail confit au sucre': ['糖蒜', 'tang2 suan4'], 'sauce pimentée': ['辣酱', 'la4 jiang4'], 'lait': ['牛奶', 'niu2 nai3'],
  'beurre': ['黄油', 'huang2 you2'], 'pâte feuilletée': ['酥皮', 'su1 pi2'], 'lait concentré non sucré': ['淡奶', 'dan4 nai3'],
  'feuilles à wonton': ['云吞皮', 'yun2 tun1 pi2'], 'nouilles aux œufs': ['蛋面', 'dan4 mian4'], 'poivre blanc': ['白胡椒', 'bai2 hu2 jiao1'],
  'échalotes': ['红葱头', 'hong2 cong1 tou2'], 'jarret de bœuf': ['牛腱', 'niu2 jian4'], 'tomate': ['番茄', 'fan1 qie2'],
  'perles de tapioca': ['珍珠', 'zhen1 zhu1'], 'thé noir': ['红茶', 'hong2 cha2'], 'sucre brun': ['红糖', 'hong2 tang2'], 'glaçons': ['冰块', 'bing1 kuai4'],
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
      'Aujourd’hui, on le mange dans toute la Chine et jusqu’au Japon, où il est devenu un plat de famille. À Chengdu, un restaurant qui porte encore le nom de la cuisinière, 陈麻婆豆腐, en sert depuis plus de 150 ans. On le mange avec beaucoup de riz blanc, pour calmer le feu.',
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
      'Pendant la Révolution culturelle, son nom, lié à un titre impérial, fut mal vu : on le rebaptisa un temps « poulet aux piments grillés » (糊辣鸡丁). Il a retrouvé son nom depuis, et c’est l’un des plats chinois les plus connus au monde.',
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
      'On l’appelle souvent « le premier des plats du Sichuan » (川菜之首). On le prépare pour les fêtes comme pour le dîner de tous les jours, et chaque petit restaurant de quartier a sa version. Un bol de riz adoucit le piquant.',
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
      'Dans les rôtisseries de Hong Kong, on choisit sa viande en vitrine et le cuisinier la coupe devant vous, pour la poser sur du riz avec un peu de sauce. Les morceaux un peu brûlés au bord sont les plus recherchés. Au 饮茶 du matin, on le retrouve dans les brioches 叉烧包.',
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
      'Pour les fêtes, les familles cantonaises offrent souvent un poulet entier aux ancêtres avant de le partager : servi avec la tête et les pattes, il représente une famille unie, du début à la fin. On le mange découpé en morceaux, avec la peau, à peine tiède.',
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
      'Avec les 烧卖, les 叉烧包 et les tartelettes aux œufs, il fait partie des « quatre rois » du dim sum (点心). Les cuisiniers s’entraînent longtemps avant de réussir un 虾饺 parfait : c’est un vrai savoir-faire.',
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
      'Au Shandong, un banquet sans poisson n’est pas un vrai banquet. La coutume veut que la tête du poisson soit tournée vers l’invité d’honneur, qui boit un verre avant que tout le monde ne commence. Et 鱼 (yú, poisson) se prononce comme 余, « l’abondance » : on en mange à chaque fête.',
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
      'Dans le nord de la Chine, on le mange surtout l’hiver, avec des petits pains à la vapeur (馒头) ou des galettes plutôt qu’avec du riz. C’est aussi un grand classique des restaurants musulmans Hui, nombreux à Pékin et dans le Nord.',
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
      'On raconte que des cuisiniers du Shandong l’ont fait goûter à la cour des Ming, il y a plus de quatre cents ans. Aujourd’hui, c’est un plat de famille que les enfants adorent pour sa douceur. On cuisine aussi des crevettes ou du poisson de la même façon.',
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
      'À Suzhou, c’est le plat qu’on commande pour impressionner ses invités. Le restaurant 松鹤楼, ouvert, dit-on, au XVIIIᵉ siècle, en a fait sa spécialité. Le poisson arrive entier sur la table, tête et queue relevées, sous la sauce qui crépite encore.',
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
      'À Yangzhou, on les sert souvent pour les fêtes : leur forme ronde évoque la famille réunie (团圆). En automne, saison du crabe, on y mêle de la chair de crabe : c’est la version la plus recherchée. Chaque boulette est grosse comme un poing !',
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
      'Pendant des siècles, le riz sauté a été la façon d’utiliser le riz de la veille, et c’est encore le secret d’un bon 炒饭. Les émigrés chinois l’ont fait connaître dans le monde entier, souvent sous le nom de « riz cantonais ». Dans les banquets, on le sert à la fin, pour que personne ne reparte le ventre vide.',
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
      'Les restaurants au bord du lac gardent les poissons vivants quelques jours dans de l’eau claire, sans les nourrir : leur chair perd ainsi tout goût de vase. On le déguste en admirant le lac, souvent avec un verre de vin de Shaoxing.',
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
      'Aujourd’hui, on le sert dans de petits pots, un cube par personne, ficelé pour qu’il garde sa forme. À Hangzhou, il va de pair avec les crevettes au thé et le poisson au vinaigre : les trois grands classiques de la ville.',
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
      'On le prépare surtout au printemps, juste après la cueillette du thé, autour de la fête de Qingming : les premières feuilles sont les plus tendres et les plus chères. Autour du lac de l’Ouest, on visite les villages de théiers accrochés aux collines.',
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
      'Aujourd’hui, on le commande pour les grandes occasions et le réveillon du Nouvel An, souvent servi dans une jarre en terre fermée. Les grands restaurants de Fuzhou y mettent une vingtaine d’ingrédients rares et le préparent pendant plusieurs jours.',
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
      'C’est un plat de banquet et de fête à Fuzhou, où l’on aime les plats aux jolis noms. Les apprentis cuisiniers s’y entraînent au couteau : il faut quadriller la viande sans la couper en morceaux. Les enfants l’adorent pour son goût sucré.',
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
      'C’est aujourd’hui la star des marchés de nuit de Xiamen et de Taïwan, où on l’appelle « o-a-tsian » dans la langue du Fujian. On le mange brûlant, nappé d’une sauce rouge, sucrée et un peu pimentée.',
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
      'Une légende raconte qu’au XVIIIᵉ siècle, un lettré en fuite fut accueilli par une famille pauvre qui n’avait à lui offrir qu’une tête de poisson et des piments : le plat serait né ce jour-là. On l’appelle aussi 鸿运当头, « la chance au-dessus de la tête », et on le commande volontiers pour les fêtes.',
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
      'On l’appelle aussi 小炒肉, « le petit sauté de porc ». On le trouve dans toutes les cantines du Hunan, à toute heure, avec du riz à volonté. Les Hunanais qui vivent loin de chez eux disent souvent que c’est le plat qui leur manque le plus.',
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
      'On raconte que le général Tang Shengzhi, né à Dong’an, le faisait servir à ses banquets dans les années 1920, ce qui l’aurait rendu célèbre. On le cuisine avec un jeune poulet, tendre et maigre : c’est le 子 de son nom.',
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
      'C’est aujourd’hui l’une des fiertés de la région de la montagne Jaune (黄山), et les voyageurs le goûtent par curiosité. Comme le tofu puant (臭豆腐), il fait partie des plats qui « sentent mauvais mais sont délicieux » (闻着臭，吃着香).',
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
      'Dans les familles de Huizhou, on le prépare pour le réveillon et les grandes fêtes de l’hiver. La marmite est posée au centre de la table et chacun pioche dans l’étage qu’il préfère, pendant qu’elle continue de frémir.',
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
      'Aujourd’hui encore, on les cuit collées contre la paroi d’un four en terre, comme autrefois. Au pied de la montagne Jaune (黄山), on les achète par boîtes pour les offrir au retour du voyage.',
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
      'À Pékin, le chef découpe le canard en un peu plus d’une centaine de tranches, chacune avec un morceau de peau et de chair. Avec la carcasse, on prépare une soupe servie à la fin du repas. Chefs d’État et voyageurs du monde entier viennent le goûter : c’est le plat à ne pas manquer à Pékin.',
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
      'Dans les vieux restaurants pékinois, on apporte les légumes en petites assiettes à part : chacun les verse dans son bol et mélange longuement. L’été, on dit qu’un bol de nouilles aide à supporter les grosses chaleurs.',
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
      'C’est un plat de tous les jours à Pékin, que l’on trouve dans presque tous les restaurants familiaux. Les enfants aiment rouler eux-mêmes leurs feuilles de tofu, comme un petit canard laqué. On peut aussi les remplacer par de fines crêpes.',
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
      'Ils sont aujourd’hui connus dans le monde entier, et certains restaurants exigent exactement 18 plis par petit pain. À Shanghai, le quartier du jardin Yuyuan (豫园) reste le lieu le plus célèbre pour les goûter… après une longue file d’attente.',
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
      'Le matin ou tard le soir, les Shanghaïens le commandent dans les petites échoppes, avec un bol de soupe ou un œuf au plat. Simple et pas cher, c’est le goût de la maison pour ceux qui ont quitté la ville.',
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
      'On le prépare surtout de mars à mai, dans un pot en terre posé sur un petit feu. Quand les premières pousses de bambou arrivent au marché, toutes les familles de Shanghai en font : c’est le vrai goût du printemps.',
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
      'En quelques années, il est devenu le symbole de la cuisine du Xinjiang dans toute la Chine. On le commande à plusieurs, en famille ou entre amis, et le grand plat trône au milieu de la table. Le meilleur moment, c’est la fin : les nouilles larges imbibées de sauce.',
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
      'On les commande par dizaines, le soir en terrasse, avec une bière : c’est le repas de la fête et de l’amitié. Au Xinjiang, certains vendeurs les piquent sur des branches de tamaris, qui parfument la viande.',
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
      'Pour les mariages, on le prépare pour des centaines d’invités dans des marmites géantes. Aujourd’hui, on le mange souvent à la cuillère, avec un thé et une petite salade de tomates et d’oignons.',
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
      'C’est aujourd’hui le repas préféré de Kunming. On le sert dans d’immenses bols, avec une dizaine de petites assiettes à plonger dans le bouillon. Attention : la couche de graisse cache la chaleur, et le bouillon est bien plus chaud qu’il n’en a l’air !',
    ],
    ingr: [['200 g', 'vermicelles de riz'], ['1 l', 'bouillon de poulet'], ['100 g', 'blanc de poulet'], ['100 g', 'filet de porc'], ['2', 'œufs de caille'], ['50 g', 'pousses de soja'], ['2 tiges', 'ciboule'], ['4 tiges', 'coriandre'], ['1 c. à café', 'sel']],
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
      'C’est devenu un plat de fête à Kunming, où certains restaurants le préparent depuis plus de cent ans. Les marmites de Jianshui, en terre sculptée, sont aussi de jolis objets que les voyageurs rapportent en souvenir.',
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
      'Les roses comestibles sont cueillies à l’aube, au printemps, quand leur parfum est le plus fort. Les 鲜花饼 sont aujourd’hui l’un des souvenirs les plus achetés à Kunming et à Dali, vendus encore tièdes dans de jolies boîtes.',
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
  /* ---------- Dongbei ---------- */
  {
    id: 'guobaorou', region: 'dongbei', hz: '锅包肉', py: 'guo1 bao1 rou4', fr: 'Le porc croustillant de Harbin',
    line: 'Grandes tranches de porc croustillantes, nappées d’aigre-doux',
    text: [
      'Né à Harbin au début du XXᵉ siècle, dans la cuisine du haut fonctionnaire qui gouvernait la ville. Son cuisinier, Zheng Xingwen, voulait plaire aux invités russes, qui aimaient le sucré et l’acide : il nappa ses tranches de porc frites d’une sauce aigre-douce.',
      'Son nom viendrait de 锅爆肉, « la viande saisie au wok », que l’on a fini par prononcer 锅包肉. Les grandes tranches fines sont frites deux fois : elles craquent sous la dent, puis fondent dans la sauce.',
      'C’est le plat préféré du Nord-Est : on le commande dans tous les restaurants du Dongbei, pour les fêtes comme entre amis. À Shenyang, on y ajoute même du ketchup, pour une sauce plus rouge et plus sucrée.',
    ],
    ingr: [['250 g', 'filet de porc'], ['80 g', 'fécule de pomme de terre'], ['3 c. à soupe', 'sucre'], ['3 c. à soupe', 'vinaigre de riz'], ['1 c. à café', 'sauce soja claire'], ['1', 'carotte'], ['2 cm', 'gingembre'], ['2 gousses', 'ail'], ['2 tiges', 'ciboule'], ['2 tiges', 'coriandre'], ['1/2 c. à café', 'sel'], ['500 ml', 'huile']],
    steps: [
      'Coupez le porc en grandes tranches de 3 mm et aplatissez-les avec le plat du couteau. Salez-les.',
      'Mélangez la fécule avec un peu d’eau froide jusqu’à obtenir une pâte épaisse et enrobez-en les tranches.',
      'Faites frire les tranches une à une 3 minutes dans l’huile bien chaude, puis sortez-les. Montez le feu et refaites-les frire 1 minute : elles deviennent dorées et très croustillantes.',
      'Préparez la sauce : le sucre, le vinaigre, la sauce soja et 2 c. à soupe d’eau.',
      'Dans le wok avec un peu d’huile, faites revenir l’ail, le gingembre, la ciboule et la carotte en fins bâtonnets. Versez la sauce et laissez-la épaissir.',
      'Jetez la viande dans la sauce, mélangez quelques secondes à feu vif, ajoutez la coriandre et servez tout de suite, tant que c’est croustillant.',
    ],
  },
  {
    id: 'disanxian', region: 'dongbei', hz: '地三鲜', py: 'di4 san1 xian1', fr: 'Les trois trésors de la terre',
    line: 'Pomme de terre, aubergine et poivron sautés à l’ail',
    text: [
      'Son nom veut dire « les trois fraîcheurs de la terre » : la pomme de terre, l’aubergine et le poivron, les trois légumes du potager d’été dans le Nord-Est.',
      'Là-bas, l’été est court : tout se récolte en même temps, et ces trois légumes finissent ensemble dans le wok. Frits d’abord chacun de leur côté, ils sont ensuite enrobés d’une sauce brillante à l’ail et à la sauce soja.',
      'Bon marché et très parfumé, c’est un plat de tous les jours, servi dans toutes les cantines du pays. C’est aussi l’un des plats sans viande les plus aimés de Chine : même les grands mangeurs de viande en redemandent.',
    ],
    ingr: [['1', 'pomme de terre'], ['1', 'aubergine'], ['1', 'poivron vert'], ['3 gousses', 'ail'], ['2 c. à soupe', 'sauce soja claire'], ['1 c. à café', 'sucre'], ['2 c. à café', 'fécule de maïs'], ['2 tiges', 'ciboule'], ['300 ml', 'huile']],
    steps: [
      'Épluchez la pomme de terre et coupez-la en morceaux irréguliers. Coupez l’aubergine en gros morceaux et le poivron en carrés.',
      'Saupoudrez l’aubergine d’une cuillère de fécule : elle boira moins d’huile.',
      'Faites frire la pomme de terre jusqu’à ce qu’elle soit dorée, puis l’aubergine, puis le poivron quelques secondes. Égouttez.',
      'Préparez la sauce : la sauce soja, le sucre, le reste de fécule et 4 c. à soupe d’eau.',
      'Dans le wok avec 1 c. à soupe d’huile, faites revenir l’ail haché et la ciboule. Versez la sauce, puis les légumes, et mélangez jusqu’à ce que tout brille.',
    ],
  },
  {
    id: 'dunfentiao', region: 'dongbei', hz: '猪肉炖粉条', py: 'zhu1 rou4 dun4 fen3 tiao2', fr: 'Le porc mijoté aux nouilles de patate douce',
    line: 'Porc et nouilles de patate douce mijotés pour l’hiver',
    text: [
      'Pendant les longs hivers du Nord-Est, on fait mijoter de grandes marmites. Dans les maisons de campagne, la cuisinière à bois chauffe aussi le 炕, le grand lit de briques où toute la famille se tient quand il gèle dehors.',
      '炖 veut dire « mijoter longtemps à petit feu » : c’est la cuisson préférée du Dongbei. Les nouilles de patate douce, transparentes et élastiques, boivent tout le bouillon de la viande.',
      'On y ajoute souvent du chou fermenté, le 酸菜, préparé à l’automne dans de grandes jarres pour tenir jusqu’au printemps. On pose la marmite au milieu de la table et chacun se sert.',
    ],
    ingr: [['300 g', 'poitrine de porc'], ['100 g', 'nouilles de patate douce'], ['200 g', 'chou chinois'], ['3 cm', 'gingembre'], ['2 tiges', 'ciboule'], ['2', 'anis étoilé'], ['2 c. à soupe', 'sauce soja claire'], ['1 c. à soupe', 'sauce soja foncée'], ['1 c. à café', 'sucre'], ['1 c. à soupe', 'huile'], ['1/2 c. à café', 'sel']],
    steps: [
      'Faites tremper les nouilles de patate douce 30 minutes dans l’eau tiède.',
      'Coupez la poitrine en morceaux de 3 cm. Plongez-les 3 minutes dans l’eau bouillante, puis rincez.',
      'Dans la marmite, faites fondre le sucre dans l’huile jusqu’à ce qu’il caramélise, puis faites dorer la viande.',
      'Ajoutez le gingembre, la ciboule, l’anis, les sauces soja et de l’eau chaude à hauteur. Laissez mijoter 45 minutes à couvert.',
      'Ajoutez le chou en morceaux et les nouilles égouttées. Mijotez encore 10 minutes, jusqu’à ce que les nouilles aient bu le bouillon. Salez et servez dans la marmite.',
    ],
  },
  /* ---------- Shaanxi ---------- */
  {
    id: 'roujiamo', region: 'shaanxi', hz: '肉夹馍', py: 'rou4 jia1 mo2', fr: 'Le pain fourré de Xi’an',
    line: 'Porc braisé haché, glissé dans un petit pain croustillant',
    text: [
      'On l’appelle parfois « le hamburger chinois ». Son nom est un peu étrange : « la viande serre le pain », alors que c’est le pain qui serre la viande ! Ce serait un raccourci d’une vieille tournure, 肉夹于馍, « la viande serrée dans le pain ».',
      'Le porc mijote des heures dans un bouillon aux épices, puis on le hache au couteau et on le glisse, bien juteux, dans un petit pain plat cuit au four, le 白吉馍, croustillant dehors et moelleux dedans.',
      'À Xi’an, certaines boutiques gardent le même bouillon de braisage depuis des générations, en le complétant chaque jour : on dit qu’il en devient meilleur. Dans le quartier musulman, on le prépare au bœuf ou à l’agneau.',
    ],
    ingr: [['400 g', 'poitrine de porc'], ['250 g', 'farine'], ['3 g', 'levure sèche'], ['2 c. à soupe', 'sauce soja claire'], ['1 c. à soupe', 'sauce soja foncée'], ['20 g', 'sucre candi'], ['2', 'anis étoilé'], ['1', 'bâton de cannelle'], ['3 cm', 'gingembre']],
    steps: [
      'Coupez la poitrine en gros morceaux, plongez-les 5 minutes dans l’eau bouillante, puis rincez.',
      'Mettez la viande dans une marmite avec les sauces soja, le sucre candi, l’anis, la cannelle, le gingembre et de l’eau à hauteur. Laissez mijoter 2 heures à petit feu.',
      'Pendant ce temps, mélangez la farine, la levure, une pincée de sel et 130 ml d’eau tiède. Pétrissez, puis laissez lever 30 minutes.',
      'Divisez la pâte en 4, aplatissez chaque boule en galette de 1 cm et faites-les dorer à la poêle sans huile, puis 10 minutes au four à 200 °C.',
      'Hachez la viande au couteau avec un peu de bouillon (et un piment vert, si vous aimez).',
      'Ouvrez les pains sur le côté et remplissez-les de viande bien juteuse. Mangez chaud.',
    ],
  },
  {
    id: 'youpomian', region: 'shaanxi', hz: '油泼面', py: 'you2 po1 mian4', fr: 'Les nouilles à l’huile brûlante',
    line: 'Nouilles larges, piment et ail, arrosés d’huile brûlante',
    text: [
      'Son nom raconte le geste : 油, l’huile, 泼, verser d’un coup, 面, les nouilles. On pose sur les nouilles du piment en poudre, de l’ail et de la ciboule, puis on verse de l’huile fumante : ça grésille, et tout le parfum éclate.',
      'Parmi les « bizarreries du Shaanxi » que les habitants récitent en riant, il y a celle-ci : 面条像裤带, « les nouilles sont comme des ceintures ». Elles sont larges, longues et tirées à la main.',
      'Simple et bon marché, c’est le repas des ouvriers et des étudiants de Xi’an. Le piment du Shaanxi, très parfumé et pas trop fort, donne une huile rouge et brillante.',
    ],
    ingr: [['250 g', 'nouilles larges'], ['2', 'pak-choï'], ['2 c. à soupe', 'piment en poudre'], ['3 gousses', 'ail'], ['2 tiges', 'ciboule'], ['2 c. à soupe', 'sauce soja claire'], ['1 c. à soupe', 'vinaigre noir'], ['1/2 c. à café', 'sel'], ['4 c. à soupe', 'huile']],
    steps: [
      'Faites cuire les nouilles et le pak-choï dans l’eau bouillante. Égouttez-les dans un grand bol.',
      'Versez dessus la sauce soja et le vinaigre noir.',
      'Posez en petit tas l’ail haché, la ciboule ciselée, le piment en poudre et le sel.',
      'Faites chauffer l’huile jusqu’à ce qu’elle fume légèrement.',
      'Versez-la d’un coup sur le tas d’épices, en reculant un peu : ça grésille ! Mélangez bien et mangez tout de suite.',
    ],
  },
  {
    id: 'paomo', region: 'shaanxi', hz: '羊肉泡馍', py: 'yang2 rou4 pao4 mo2', fr: 'La soupe d’agneau au pain émietté',
    line: 'Pain émietté à la main, dans un bouillon d’agneau',
    text: [
      'Le plat le plus célèbre de Xi’an. Au restaurant, on vous donne d’abord un pain plat et dur, le 馍 : c’est à vous de l’émietter à la main, en morceaux pas plus gros qu’un grain de maïs. Cela prend du temps, et l’on bavarde en attendant.',
      'Le cuisinier verse ensuite sur le pain un bouillon d’agneau brûlant, avec la viande et des vermicelles. C’est un plat de la communauté musulmane hui de Xi’an ; on le mange avec de l’ail confit au sucre (糖蒜) et de la sauce pimentée, qu’on croque entre deux bouchées.',
      'Une légende raconte que Zhao Kuangyin, avant de devenir le premier empereur des Song, pauvre et affamé, reçut d’un marchand un bol de bouillon d’agneau pour y tremper son pain sec. Devenu empereur, il n’oublia jamais ce goût.',
    ],
    ingr: [['400 g', 'épaule d’agneau'], ['2', 'galettes de pain'], ['40 g', 'vermicelles de soja'], ['3 cm', 'gingembre'], ['2', 'anis étoilé'], ['2 tiges', 'ciboule'], ['2 tiges', 'coriandre'], ['4 gousses', 'ail confit au sucre'], ['1 c. à soupe', 'sauce pimentée'], ['1 c. à café', 'sel']],
    steps: [
      'Plongez l’agneau 5 minutes dans l’eau bouillante, puis rincez-le.',
      'Mettez-le dans une marmite avec 1,5 l d’eau, le gingembre, l’anis et la ciboule. Laissez mijoter 2 heures à tout petit feu. Salez.',
      'Pendant ce temps, faites tremper les vermicelles dans l’eau tiède. Émiettez les galettes de pain à la main, en tout petits morceaux.',
      'Sortez la viande et coupez-la en tranches fines.',
      'Faites bouillir le pain, la viande et les vermicelles 2 minutes dans le bouillon. Servez avec la coriandre, l’ail confit et la sauce pimentée.',
    ],
  },
  /* ---------- Hong Kong ---------- */
  {
    id: 'boluobao', region: 'hongkong', hz: '菠萝包', py: 'bo1 luo2 bao1', fr: 'Le pain ananas',
    line: 'Pain au lait sous une croûte sucrée et craquelée',
    text: [
      'Il n’y a pas d’ananas dans le pain ananas ! Son nom vient de sa croûte dorée, craquelée en petits carreaux, qui rappelle la peau d’un ananas.',
      'Dessous, un pain au lait moelleux ; dessus, une croûte sucrée au beurre et au sucre. On le trouve dans toutes les boulangeries de Hong Kong et dans tous les 茶餐厅, les « restaurants à thé ».',
      'Les Hongkongais l’aiment chaud, coupé en deux avec une épaisse tranche de beurre froid : c’est le 菠萝油. On le mange au goûter, avec un thé au lait.',
    ],
    ingr: [['330 g', 'farine'], ['130 ml', 'lait'], ['4 g', 'levure sèche'], ['90 g', 'sucre'], ['60 g', 'beurre'], ['1', 'œuf']],
    steps: [
      'Pâte : mélangez 250 g de farine, le lait tiède, la levure et 30 g de sucre. Pétrissez 10 minutes, ajoutez 20 g de beurre mou et pétrissez encore jusqu’à ce que la pâte soit lisse.',
      'Laissez lever 1 heure, puis formez 4 boules. Laissez-les gonfler encore 40 minutes.',
      'Croûte : mélangez le reste du beurre, du sucre et de la farine avec la moitié de l’œuf battu. Formez 4 disques fins.',
      'Posez un disque sur chaque boule, dorez avec le reste de l’œuf et tracez des carreaux avec le dos d’un couteau.',
      'Faites cuire 15 minutes au four à 190 °C, jusqu’à ce que la croûte soit dorée et craquelée.',
    ],
  },
  {
    id: 'danta', region: 'hongkong', hz: '蛋挞', py: 'dan4 ta4', fr: 'Les tartelettes aux œufs',
    line: 'Tartelettes feuilletées à la crème d’œuf',
    text: [
      'Elles seraient nées à Canton dans les années 1920, dans les salons de thé des grands magasins, inspirées des tartes à la crème anglaises. Elles sont ensuite devenues l’un des symboles de Hong Kong.',
      'La crème, simple mélange d’œufs, de sucre et de lait, doit rester lisse comme un miroir et trembler à peine. À Macao, tout près, on mange leurs cousines portugaises, les 葡挞, à la crème caramélisée.',
      'Le dernier gouverneur britannique de Hong Kong les aimait tant qu’on vient encore de loin goûter « ses » tartelettes, dans une vieille boulangerie du centre. On les mange tièdes, au petit déjeuner ou au goûter.',
    ],
    ingr: [['230 g', 'pâte feuilletée'], ['2', 'œufs'], ['40 g', 'sucre'], ['80 ml', 'lait concentré non sucré']],
    steps: [
      'Faites fondre le sucre dans 80 ml d’eau chaude. Laissez tiédir.',
      'Battez les œufs sans faire de mousse, ajoutez le lait concentré et l’eau sucrée. Passez au tamis : la crème sera bien lisse.',
      'Découpez des disques de pâte et garnissez-en des moules à tartelettes.',
      'Remplissez-les de crème aux trois quarts.',
      'Faites cuire 10 minutes à 200 °C, puis 10 minutes à 180 °C, jusqu’à ce que la crème tremble à peine. Mangez tiède.',
    ],
  },
  {
    id: 'yuntunmian', region: 'hongkong', hz: '云吞面', py: 'yun2 tun1 mian4', fr: 'Les nouilles aux wontons',
    line: 'Raviolis aux crevettes et nouilles fines dans un bouillon clair',
    text: [
      '云吞, « nuages avalés » : c’est le nom cantonais des raviolis 馄饨. Dans le bouillon, leurs fines feuilles flottent comme de petits nuages.',
      'À Hong Kong, le bol est petit et tout est réglé : les wontons aux crevettes au fond, les nouilles aux œufs, fines et croquantes, posées dessus pour qu’elles ne trempent pas trop, et un bouillon clair et parfumé.',
      'Les meilleures nouilles, les 竹升面, sont encore pétries à l’ancienne : le cuisinier s’assoit au bout d’un gros bambou et sautille dessus pour écraser la pâte.',
    ],
    ingr: [['150 g', 'crevettes crues décortiquées'], ['100 g', 'porc haché'], ['16', 'feuilles à wonton'], ['150 g', 'nouilles aux œufs'], ['800 ml', 'bouillon de poulet'], ['2 cm', 'gingembre'], ['2 tiges', 'ciboule'], ['1 c. à café', 'sauce soja claire'], ['1 c. à café', 'huile de sésame'], ['1/2 c. à café', 'poivre blanc'], ['1/2 c. à café', 'sel']],
    steps: [
      'Hachez grossièrement les crevettes et mélangez-les au porc avec la sauce soja, l’huile de sésame, le poivre blanc et un peu de gingembre râpé.',
      'Posez une petite cuillère de farce au centre de chaque feuille, mouillez les bords et refermez en petite bourse.',
      'Faites chauffer le bouillon avec le reste du gingembre en tranches. Salez.',
      'Faites cuire les wontons 3 minutes dans l’eau bouillante, puis les nouilles 30 secondes : elles doivent rester fermes.',
      'Mettez les wontons au fond du bol, les nouilles dessus, versez le bouillon brûlant et parsemez de ciboule.',
    ],
  },
  /* ---------- Taïwan ---------- */
  {
    id: 'luroufan', region: 'taiwan', hz: '卤肉饭', py: 'lu3 rou4 fan4', fr: 'Le riz au porc braisé',
    line: 'Riz blanc nappé de porc mijoté à la sauce soja',
    text: [
      'Le plat de tous les jours à Taïwan : un bol de riz blanc nappé de petits morceaux de porc mijotés dans la sauce soja, brillants et fondants.',
      'Le secret, ce sont les échalotes frites, qui parfument la sauce, et le gras du porc, qui fond dans le riz. Chaque ville a sa version ; dans le sud de l’île, on parle souvent de 肉燥饭.',
      'Pas cher et vite servi, on le mange dans les petites échoppes et les marchés de nuit, avec un œuf braisé dans la même sauce. Pour beaucoup de Taïwanais qui vivent loin de chez eux, c’est le goût de la maison.',
    ],
    ingr: [['300 g', 'poitrine de porc'], ['4', 'échalotes'], ['3 gousses', 'ail'], ['2 c. à soupe', 'sauce soja claire'], ['1 c. à soupe', 'sauce soja foncée'], ['1 c. à soupe', 'vin de Shaoxing'], ['15 g', 'sucre candi'], ['1/2 c. à café', 'cinq-épices'], ['2', 'œufs'], ['200 g', 'riz long'], ['2 c. à soupe', 'huile']],
    steps: [
      'Faites cuire les œufs 9 minutes dans l’eau bouillante, puis écalez-les.',
      'Coupez la poitrine en petits dés. Émincez les échalotes et faites-les frire dans l’huile jusqu’à ce qu’elles soient dorées. Réservez-les.',
      'Dans la même huile, faites revenir la viande et l’ail haché jusqu’à ce que le gras devienne transparent.',
      'Ajoutez le vin, les sauces soja, le sucre candi, le cinq-épices, les échalotes frites, les œufs et de l’eau à hauteur. Laissez mijoter 1 heure à petit feu, jusqu’à ce que la sauce soit épaisse et brillante.',
      'Faites cuire le riz. Versez la viande et sa sauce sur les bols de riz chaud, avec un œuf braisé coupé en deux.',
    ],
  },
  {
    id: 'niuroumian', region: 'taiwan', hz: '牛肉面', py: 'niu2 rou4 mian4', fr: 'La soupe de nouilles au bœuf',
    line: 'Bouillon rouge, jarret de bœuf fondant et nouilles',
    text: [
      'Pour beaucoup, c’est le plat national de Taïwan. Il serait né après 1949, dans les villages de soldats venus du continent : des cuisiniers du Sichuan y auraient ajouté leur pâte de fèves pimentée au bœuf braisé.',
      'Le bouillon rouge, au bœuf, à l’anis et à la pâte de fèves, mijote des heures. Le jarret devient si tendre qu’il se coupe avec les baguettes.',
      'Taipei a même son festival de la soupe de nouilles au bœuf, où les restaurants se disputent le titre du meilleur bol. Il existe aussi une version au bouillon clair, sans sauce soja, pour ceux qui préfèrent le goût pur du bœuf.',
    ],
    ingr: [['500 g', 'jarret de bœuf'], ['200 g', 'nouilles de blé'], ['1', 'tomate'], ['2', 'pak-choï'], ['1 c. à soupe', 'pâte de fèves pimentée'], ['2', 'anis étoilé'], ['3 cm', 'gingembre'], ['3 gousses', 'ail'], ['2 tiges', 'ciboule'], ['2 c. à soupe', 'sauce soja claire'], ['1 c. à soupe', 'sauce soja foncée'], ['1 c. à soupe', 'vin de Shaoxing'], ['1 c. à soupe', 'huile']],
    steps: [
      'Coupez le jarret en gros cubes, plongez-les 5 minutes dans l’eau bouillante, puis rincez.',
      'Dans la marmite, faites revenir le gingembre, l’ail et la ciboule dans l’huile, puis la pâte de fèves pimentée, jusqu’à ce que l’huile devienne rouge.',
      'Ajoutez le bœuf, la tomate en morceaux, l’anis, le vin, les sauces soja et 1,2 l d’eau. Laissez mijoter 2 heures à petit feu.',
      'Faites cuire les nouilles et le pak-choï dans une autre casserole d’eau bouillante.',
      'Dans de grands bols, posez les nouilles, versez le bouillon brûlant et la viande, ajoutez le pak-choï et un peu de ciboule.',
    ],
  },
  {
    id: 'naicha', region: 'taiwan', hz: '珍珠奶茶', py: 'zhen1 zhu1 nai3 cha2', fr: 'Le thé aux perles',
    line: 'Thé au lait glacé et perles de tapioca élastiques',
    text: [
      'Né à Taïwan dans les années 1980 : deux salons de thé, l’un à Taichung, l’autre à Tainan, se disputent encore l’invention. L’idée : mettre des perles de tapioca, un dessert taïwanais, dans un thé au lait glacé.',
      'Les perles, faites de fécule de manioc, sont noires et élastiques ; les Taïwanais disent de cette texture qu’elle est « QQ ». On les aspire avec une paille très large.',
      'Il a fait le tour du monde : on en boit aujourd’hui de Paris à New York, au thé vert, aux fruits ou au lait frais. Pour le commander, on choisit aussi la quantité de sucre et de glaçons.',
    ],
    ingr: [['60 g', 'perles de tapioca'], ['2 c. à soupe', 'thé noir'], ['40 g', 'sucre brun'], ['200 ml', 'lait'], ['8', 'glaçons']],
    steps: [
      'Faites infuser le thé noir 5 minutes dans 300 ml d’eau bouillante. Filtrez et laissez refroidir.',
      'Faites cuire les perles dans beaucoup d’eau bouillante, le temps indiqué sur le paquet, puis laissez-les gonfler 10 minutes à couvert.',
      'Égouttez-les et mélangez-les tout de suite au sucre brun avec 2 c. à soupe d’eau : elles deviennent brillantes comme du caramel.',
      'Répartissez les perles dans deux grands verres, ajoutez les glaçons, le thé, puis le lait.',
      'Mélangez avec une paille large et buvez en aspirant les perles.',
    ],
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

// Quantité pour k fois 2 personnes, traduite : « 1,5 c. à soupe », « 1,2 kg »…
export function qty(q, k = 1) {
  const m = q.match(/^(1\/2|\d+(?:,\d+)?) ?(.*)$/);
  let v = (m[1] === '1/2' ? 0.5 : parseFloat(m[1].replace(',', '.'))) * k, u = m[2];
  if (v >= 1000 && (u === 'g' || u === 'ml')) { v /= 1000; u = u === 'g' ? 'kg' : 'l'; }
  const n = v === 0.5 ? '1/2' : (Math.round(v * 10) / 10).toLocaleString(locale);
  return u ? `${n} ${tx(u, { n: v })}` : n;
}

// Saveurs (quiz des saveurs) : seuls les plats au goût bien net y figurent
export const SAVEURS = [
  { hz: '麻辣', py: 'ma2 la4', fr: 'Ça pique et ça engourdit', plats: ['mapo', 'dapanji'] },
  { hz: '辣', py: 'la4', fr: 'Piquant', plats: ['duojiao', 'lajiao', 'chuan', 'huiguo', 'youpomian'] },
  { hz: '酸甜', py: 'suan1 tian2', fr: 'Aigre-doux', plats: ['tangcu', 'songshu', 'lizhi', 'cuyu', 'guobaorou'] },
  { hz: '甜', py: 'tian2', fr: 'Sucré', plats: ['chashao', 'dongpo', 'xianhua', 'jingjiang', 'boluobao', 'danta', 'naicha'] },
  { hz: '鲜', py: 'xian1', fr: 'Frais et délicat', plats: ['baiqieji', 'xiajiao', 'longjing', 'xiaolong', 'yanduxian', 'qiguo', 'guoqiao', 'shizitou', 'yuntunmian'] },
  { hz: '咸', py: 'xian2', fr: 'Salé', plats: ['zhajiang', 'chougui', 'shaobing', 'luroufan', 'roujiamo'] },
];

// Histoire de la cuisine chinoise : [sceau, dates, titre, texte]
export const CUISINE_HIST = [
  ['稻', 'Vers 7000 av. J.-C.', 'Le millet et le riz', 'Les premiers paysans cultivent le millet dans la vallée du fleuve Jaune, au nord, et le riz le long du Yangzi, au sud. Cette frontière existe toujours : le Nord mange des nouilles et des petits pains de blé, le Sud mange du riz.'],
  ['鼎', 'Vers 1000 av. J.-C.', 'Les chaudrons de bronze', 'Sous les Shang et les Zhou, les nobles cuisent la viande et l’offrent aux ancêtres dans de grands chaudrons de bronze, les 鼎. Plus tard, Confucius réclame des aliments bien coupés et bien assaisonnés : la cuisine devient un art.'],
  ['丝', 'Han, 206 av. J.-C. – 220', 'La route de la soie', 'Par la route de la soie arrivent, dit-on, le sésame, le concombre, les noix et le raisin. On apprend à moudre le blé en farine : naissent les nouilles, les raviolis et les petits pains. La tradition attribue aussi l’invention du tofu à un prince Han, Liu An.'],
  ['茶', 'Tang, 618 – 907', 'Le siècle du thé', 'Le thé devient la boisson de tous, des moines aux empereurs. Vers 760, le lettré Lu Yu écrit le 茶经, le premier livre sur le thé. La capitale, Chang’an, ouverte au monde, découvre aussi les pains et les épices d’Asie centrale.'],
  ['炒', 'Song, 960 – 1279', 'Restaurants et wok', 'Kaifeng et Hangzhou comptent des centaines de restaurants, de maisons de thé et d’échoppes ouvertes tard le soir. Le sauté au wok (炒) se répand, et l’on mange désormais assis sur des chaises, autour d’une table. Le poète Su Dongpo invente son porc mijoté.'],
  ['辣', 'Ming, vers 1600', 'Les plantes d’Amérique', 'Les navires portugais et espagnols apportent les plantes du Nouveau Monde : maïs, patate douce, arachide, tomate… et le piment. D’abord cultivé pour ses jolies couleurs, il conquiert le Sichuan et le Hunan au XVIIIᵉ siècle. Sans lui, pas de tofu mapo !'],
  ['宴', 'Qing, 1644 – 1912', 'Les banquets impériaux', 'À la cour, le grand banquet mandchou-han (满汉全席) réunit, dit-on, plus de cent plats servis sur plusieurs jours. Les cuisines régionales prennent leur forme, et l’on parle bientôt des huit grandes cuisines (八大菜系).'],
  ['食', 'Aujourd’hui', 'Le peuple et son ciel', 'Un vieux dicton dit : 民以食为天, « pour le peuple, la nourriture est le ciel ». On se salue encore en demandant 吃了吗？, « tu as mangé ? ». Marchés de nuit, cantines, livraison à toute heure : la cuisine reste au cœur de la vie chinoise.'],
];

// Thé et bonnes manières : [sceau, titre, paragraphes] et phrases utiles [caractères, pinyin, français]
export const TABLE = [
  ['茶', 'Le thé', [
    'La Chine boit du thé depuis plus de deux mille ans. Sous les Tang, vers 760, le lettré Lu Yu écrit le premier livre sur le thé, le 茶经. Depuis, on sert le thé à chaque visite, à chaque repas, à chaque discussion.',
    'On distingue six familles, selon la façon de traiter les feuilles : le thé vert (绿茶), blanc (白茶), jaune (黄茶), le 乌龙茶 (oolong), le 红茶, le « thé rouge » que nous appelons thé noir, et le 黑茶, le « thé sombre », comme le 普洱 du Yunnan.',
    'Le 功夫茶, « le thé fait avec soin », se prépare dans une toute petite théière : on rince les feuilles, puis on sert plusieurs infusions très courtes dans de minuscules tasses. Chaque infusion a un goût un peu différent.',
  ]],
  ['敬', 'Servir et remercier', [
    'On sert les autres avant soi, en commençant par les aînés, et on ne remplit la tasse qu’aux trois quarts : une tasse pleine à ras bord voudrait dire « buvez vite et partez ».',
    'Quand quelqu’un vous sert, tapotez deux ou trois fois la table du bout de l’index et du majeur : c’est un merci silencieux. La légende dit que l’empereur Qianlong, voyageant déguisé, servit un jour le thé à ses serviteurs. Ne pouvant se prosterner sans le trahir, ils plièrent les doigts sur la table en signe de respect.',
  ]],
  ['筷', 'À table', [
    'Les baguettes (筷子) existent depuis plus de trois mille ans. Les plats sont posés au centre et tout le monde les partage ; chacun a son bol de riz. On se sert peu à peu, parfois avec des baguettes de service (公筷), et il est poli d’offrir les meilleurs morceaux à ses voisins.',
    'Ne plantez jamais vos baguettes debout dans le riz : elles rappellent les bâtons d’encens des funérailles. On ne tape pas non plus sur son bol, comme le faisaient les mendiants, et on ne pointe personne avec ses baguettes.',
    'On attend que l’hôte ou la personne la plus âgée commence à manger. Sur la côte, on évite de retourner un poisson dans le plat : chez les pêcheurs, cela rappelle un bateau qui chavire.',
    'Laisser un peu de nourriture dans les plats montre que l’hôte a été généreux : si tout est fini, il croira ne pas avoir commandé assez.',
  ]],
  ['杯', 'Trinquer et payer', [
    '干杯, « verre sec » : on trinque souvent pendant le repas. Par respect, on lève son verre un peu plus bas que celui d’un aîné ou d’un invité d’honneur.',
    'À la fin, les amis se disputent souvent l’addition : chacun veut inviter (我请客). C’est une marque d’amitié ; la prochaine fois, ce sera l’autre qui paiera. Entre jeunes, on partage aussi la note à parts égales : on dit « AA ». On ne laisse généralement pas de pourboire.',
  ]],
];
export const TABLE_PHRASES = [
  ['请喝茶。', 'qing3|he1|cha2.', 'Je vous en prie, buvez du thé.'],
  ['吃了吗？', 'chi1|le5|ma5?', 'Tu as mangé ? (une façon de dire bonjour)'],
  ['慢慢吃。', 'man4 man4|chi1.', 'Mangez tranquillement (bon appétit).'],
  ['多吃点儿！', 'duo1|chi1|dianr3!', 'Mangez encore un peu !'],
  ['干杯！', 'gan1 bei1!', 'Santé ! (cul sec)'],
  ['我吃饱了。', 'wo3|chi1|bao3|le5.', 'J’ai bien mangé, je n’ai plus faim.'],
  ['我请客。', 'wo3|qing3 ke4.', 'C’est moi qui invite.'],
  ['买单！', 'mai3 dan1!', 'L’addition !'],
];

// Les plats des fêtes : fête (id de js/fetes.js), [caractères, pinyin, français], pourquoi
export const FETE_PLATS = [
  { fete: 'nouvelan', w: ['饺子', 'jiao3 zi5', 'Les raviolis'], why: 'Leur forme rappelle les lingots d’or d’autrefois (元宝) : on en mange au réveillon pour attirer la richesse. On cache parfois une pièce dans l’un d’eux : qui la trouve aura de la chance toute l’année.' },
  { fete: 'nouvelan', w: ['鱼', 'yu2', 'Le poisson'], why: 'On sert un poisson entier au réveillon, sans le finir : 鱼 (yú) se prononce comme 余, le surplus. 年年有余 : « qu’il en reste chaque année ».' },
  { fete: 'nouvelan', w: ['年糕', 'nian2 gao1', 'Le gâteau de riz gluant'], why: '年糕 se prononce comme 年高, « chaque année plus haut » : un vœu de progrès pour l’année qui commence.' },
  { fete: 'lanternes', w: ['汤圆', 'tang1 yuan2', 'Les boulettes de riz gluant'], why: 'Fourrées au sésame noir et servies dans leur eau de cuisson, elles sont rondes comme la pleine lune : elles symbolisent la famille réunie (团圆).' },
  { fete: 'qingming', w: ['青团', 'qing1 tuan2', 'Les boulettes vertes'], why: 'Colorées au jus d’armoise et fourrées de pâte de haricots rouges, elles se mangent froides, comme le voulait la vieille fête du « repas froid », juste avant Qingming.' },
  { fete: 'bateaux', w: ['粽子', 'zong4 zi5', 'Le riz gluant en feuilles'], why: 'On raconte que les habitants jetaient du riz dans la rivière pour que les poissons épargnent le corps du poète Qu Yuan. Au nord, on les aime sucrés ; au sud, salés, au porc et au jaune d’œuf.' },
  { fete: 'qixi', w: ['巧果', 'qiao3 guo3', 'Les biscuits de l’adresse'], why: 'De petits biscuits frits en forme de fleurs ou de nœuds. Autrefois, les jeunes filles les préparaient en demandant à la Tisserande (织女) de leur donner de l’adresse (巧).' },
  { fete: 'lune', w: ['月饼', 'yue4 bing3', 'Les gâteaux de lune'], why: 'Ronds comme la pleine lune, fourrés de pâte de graines de lotus, souvent avec un jaune d’œuf salé qui figure la lune. On les offre en coffrets à sa famille, à ses amis et à ses collègues.' },
  { fete: 'chongyang', w: ['重阳糕', 'chong2 yang2 gao1', 'Le gâteau du Double Neuf'], why: 'Un gâteau à étages : 糕 (gāo) se prononce comme 高, « haut ». On le mange le jour où l’on monte en hauteur (登高), pour souhaiter une longue vie.' },
  { fete: 'dongzhi', w: ['饺子', 'jiao3 zi5', 'Les raviolis'], why: 'Au nord, on mange des raviolis en forme d’oreille pour se protéger du froid ; au sud, on préfère les 汤圆, pour la famille réunie.' },
  { fete: 'laba', w: ['腊八粥', 'la4 ba1 zhou1', 'La bouillie de Laba'], why: 'Une bouillie de riz aux huit trésors : haricots, dattes, noix, graines de lotus… On la partage en souvenir du Bouddha, qui aurait atteint l’Éveil ce jour-là après avoir reçu un bol de bouillie.' },
];

// Les verbes de la cuisine : [verbe, pinyin, sens], exemple [caractères, pinyin, sens] et plat lié
export const VERBES = [
  { v: ['切', 'qie1', 'couper'], ex: ['切菜', 'qie1 cai4', 'couper les légumes'] },
  { v: ['剁', 'duo4', 'hacher'], ex: ['剁椒鱼头', 'duo4 jiao1 yu2 tou2', 'la tête de poisson aux piments hachés'], plat: 'duojiao' },
  { v: ['腌', 'yan1', 'saler, faire mariner'], ex: ['腌笃鲜', 'yan1 du3 xian1', 'la soupe au porc salé'], plat: 'yanduxian' },
  { v: ['拌', 'ban4', 'mélanger, assaisonner'], ex: ['葱油拌面', 'cong1 you2 ban4 mian4', 'les nouilles mélangées à l’huile de ciboule'], plat: 'congyou' },
  { v: ['炒', 'chao3', 'sauter au wok'], ex: ['扬州炒饭', 'Yang2 zhou1 chao3 fan4', 'le riz sauté de Yangzhou'], plat: 'yangzhou' },
  { v: ['爆', 'bao4', 'saisir à feu très vif'], ex: ['葱爆羊肉', 'cong1 bao4 yang2 rou4', 'l’agneau saisi à la ciboule'], plat: 'congbao' },
  { v: ['煎', 'jian1', 'dorer à la poêle'], ex: ['海蛎煎', 'hai3 li4 jian1', 'l’omelette aux huîtres'], plat: 'haili' },
  { v: ['炸', 'zha2', 'frire dans l’huile'], ex: ['炸酱面', 'zha2 jiang4 mian4', 'les nouilles à la sauce frite'], plat: 'zhajiang' },
  { v: ['蒸', 'zheng1', 'cuire à la vapeur'], ex: ['蒸饺', 'zheng1 jiao3', 'les raviolis à la vapeur'] },
  { v: ['煮', 'zhu3', 'faire bouillir'], ex: ['煮饺子', 'zhu3 jiao3 zi5', 'faire cuire des raviolis'] },
  { v: ['炖', 'dun4', 'mijoter longtemps'], ex: ['炖鸡汤', 'dun4 ji1 tang1', 'mijoter un bouillon de poulet'] },
  { v: ['烤', 'kao3', 'rôtir, griller'], ex: ['北京烤鸭', 'Bei3 jing1 kao3 ya1', 'le canard laqué de Pékin'], plat: 'kaoya' },
];

// Traduction (les textes sont en français) et noms chinois des ingrédients : [quantité, nom, caractères, pinyin]
for (const s of SAVEURS) s.fr = tx(s.fr);
for (const e of CUISINE_HIST) for (const k of [1, 2, 3]) e[k] = tx(e[k]);
for (const t of TABLE) { t[1] = tx(t[1]); t[2] = t[2].map(s => tx(s)); }
for (const p of TABLE_PHRASES) p[2] = tx(p[2]);
for (const f of FETE_PLATS) { f.w[2] = tx(f.w[2]); f.why = tx(f.why); }
for (const v of VERBES) { v.v[2] = tx(v.v[2]); v.ex[2] = tx(v.ex[2]); }
for (const r of REGIONS) {
  for (const k of ['fr', 'line']) r[k] = tx(r[k]);
  r.gout[2] = tx(r.gout[2]);
  for (const w of r.ingr) w[2] = tx(w[2]);
  r.why = r.why.map(s => tx(s));
}
for (const p of PLATS) {
  for (const k of ['fr', 'line']) p[k] = tx(p[k]);
  p.text = p.text.map(s => tx(s));
  p.steps = p.steps.map(s => tx(s));
  p.ingr = p.ingr.map(([q, n]) => [q, tx(n), ...(ING[n] || [])]); // q reste en français : qty() la calcule et la traduit
}
