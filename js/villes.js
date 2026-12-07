// L'histoire sur la carte de la série : chaque ville et sa région, les grands lieux d'histoire,
// et les capitales de chaque époque (pour le « Voyage dans le temps »).
// Les liens renvoient à la frise (histoire) ou aux mythes : [rubrique, identifiant].
// Dans une autre langue, les textes sont remplacés par leur traduction (js/i18n/*-culture.js, voir la fin du fichier).
import { tx, isFr } from './i18n.js';

export const VILLES = {
  tons: {
    region: 'Pékin, la capitale',
    text: [
      'Il y a 3 000 ans, une ville appelée Ji s’élevait déjà ici. Pékin devient une grande capitale avec les Mongols : Kubilai Khan y bâtit Dadu en 1267. L’empereur Yongle, des Ming, s’y installe à son tour et fait construire la Cité interdite, achevée en 1420. La ville reste la capitale des Qing, puis de la République populaire depuis 1949.',
      'Ses ruelles traditionnelles, les 胡同 (hútòng), et ses maisons à cour carrée racontent la vie d’autrefois, à deux pas des grandes avenues. En 2008 puis en 2022, Pékin accueille les Jeux olympiques d’été puis d’hiver : c’est la première ville au monde à recevoir les deux.',
    ],
    dates: [['1267', 'Kubilai Khan fonde Dadu, la « grande capitale »'], ['1420', 'La Cité interdite est achevée'], ['1949', 'La République populaire est proclamée place Tian’anmen'], ['2008', 'Jeux olympiques d’été (et d’hiver en 2022)']],
    voir: ['La Cité interdite', 'Le temple du Ciel', 'La Grande Muraille à Mutianyu'],
    liens: [['histoire', 'yuan'], ['histoire', 'ming'], ['histoire', 'qing'], ['histoire', 'rpc']],
  },
  saluer: {
    region: 'Tianjin, le port de Pékin',
    text: [
      'Son nom, « le gué du Fils du Ciel », lui vient de l’empereur Yongle, qui y avait traversé le fleuve : en 1404, il y fait bâtir un fort. Port de Pékin, sur le Grand Canal et au bord de la mer, la ville devient un grand marché du riz et du sel.',
      'Après les guerres de l’opium, Tianjin est ouverte aux étrangers en 1860 : neuf pays y créent des « concessions ». Leurs villas européennes forment aujourd’hui le quartier des Cinq Avenues, l’un des plus agréables à parcourir à pied.',
    ],
    dates: [['1404', 'L’empereur Yongle fait bâtir le fort de Tianjin'], ['1860', 'La ville est ouverte au commerce étranger'], ['1900', 'Combats de la révolte des Boxers']],
    voir: ['Les Cinq Avenues et leurs villas', 'La rue de la Culture ancienne', 'L’« Œil de Tianjin », une grande roue posée sur un pont'],
    liens: [['histoire', 'ming'], ['histoire', 'qing']],
  },
  presenter: {
    region: 'Nankin, la « capitale du Sud »',
    text: [
      'Capitale du royaume de Wu à l’époque des Trois Royaumes, puis de plusieurs dynasties du Sud, Nankin devient la première capitale des Ming en 1368. L’empereur Hongwu y fait bâtir l’une des plus longues enceintes urbaines du monde, dont il reste encore plus de 20 km.',
      'En 1842, le traité de Nankin met fin à la première guerre de l’opium et cède Hong Kong au Royaume-Uni. Capitale de la République de 1927 à 1949, la ville a vécu en 1937 un terrible massacre commis par l’armée japonaise, dont un mémorial garde le souvenir.',
    ],
    dates: [['229', 'Capitale du royaume de Wu'], ['1368', 'Première capitale des Ming'], ['1842', 'Traité de Nankin'], ['1927', 'Capitale de la République de Chine']],
    voir: ['Les remparts des Ming', 'Le mausolée de Sun Yat-sen', 'Le temple de Confucius, au bord de la rivière Qinhuai'],
    liens: [['histoire', 'troisroyaumes'], ['histoire', 'ming'], ['histoire', 'republique']],
  },
  compter: {
    region: 'Suzhou, la ville des jardins',
    text: [
      'Fondée vers 514 av. J.-C. par le roi Helü, du royaume de Wu, Suzhou est l’une des plus vieilles villes du Yangzi. Grâce au Grand Canal, elle devient sous les Ming l’une des villes les plus riches de Chine, capitale de la soie.',
      'Les lettrés à la retraite y créent des jardins où chaque rocher, chaque fenêtre ajourée compose un tableau. Neuf de ces jardins sont inscrits au patrimoine mondial ; le plus grand, le jardin de l’Humble Administrateur, a été commencé vers 1509.',
    ],
    dates: [['514 av. J.-C.', 'Le roi Helü fonde la ville'], ['vers 1509', 'Création du jardin de l’Humble Administrateur'], ['1997', 'Les jardins entrent au patrimoine mondial']],
    voir: ['Le jardin de l’Humble Administrateur', 'La colline du Tigre et sa pagode penchée', 'Les canaux du quartier de Pingjiang'],
    liens: [['histoire', 'zhou'], ['histoire', 'sui'], ['histoire', 'ming']],
  },
  famille: {
    region: 'Shanghai, la ville « sur la mer »',
    text: [
      'Simple bourg de pêcheurs et de tisserands de coton, Shanghai s’entoure de remparts en 1553 pour se protéger des pirates. Après le traité de Nankin, son port est ouvert aux étrangers en 1843 : dans les années 1920 et 1930, c’est la ville la plus cosmopolite d’Asie.',
      'Le Bund et ses banques de style européen font face aux tours de Pudong, un quartier de rizières encore au début des années 1990, devenu le symbole de la Chine moderne. Son port est aujourd’hui le premier port à conteneurs du monde.',
    ],
    dates: [['1553', 'La ville s’entoure de remparts'], ['1843', 'Le port est ouvert aux étrangers'], ['1990', 'Lancement du nouveau quartier de Pudong'], ['2010', 'Exposition universelle']],
    voir: ['Le Bund, au bord de la rivière Huangpu', 'Le jardin Yu et sa maison de thé', 'La tour de Shanghai (632 m)'],
    liens: [['histoire', 'qing'], ['histoire', 'republique'], ['histoire', 'rpc']],
  },
  temps: {
    region: 'Hangzhou et le lac de l’Ouest',
    text: [
      'Le Grand Canal s’achève ici depuis les Sui. Sous le nom de Lin’an, Hangzhou devient la capitale des Song du Sud de 1138 à 1276 : c’était alors l’une des plus grandes villes du monde, et Marco Polo la décrira comme la plus belle qu’il ait vue.',
      'Poètes et peintres ont célébré le lac de l’Ouest, inscrit au patrimoine mondial en 2011. Les collines alentour produisent le thé vert 龙井, et c’est sur le Pont brisé que commence la légende du Serpent blanc.',
    ],
    dates: [['610', 'Le Grand Canal atteint Hangzhou'], ['1138', 'Capitale des Song du Sud'], ['2011', 'Le lac de l’Ouest entre au patrimoine mondial']],
    voir: ['Le lac de l’Ouest et ses digues', 'La pagode Leifeng', 'Les plantations de thé de Longjing'],
    liens: [['histoire', 'sui'], ['histoire', 'song'], ['mythes', 'serpentblanc']],
  },
  manger: {
    region: 'Hong Kong, le « port parfumé »',
    text: [
      'Petite île de pêcheurs, Hong Kong est cédée au Royaume-Uni en 1842, à la fin de la première guerre de l’opium. La presqu’île de Kowloon, puis les Nouveaux Territoires, loués pour 99 ans en 1898, s’y ajoutent.',
      'Devenue un grand port et une place financière mondiale, elle revient à la Chine le 1er juillet 1997. C’est une « région administrative spéciale », avec ses propres lois et sa monnaie, le dollar de Hong Kong ; on y parle surtout cantonais et anglais.',
    ],
    dates: [['1842', 'L’île est cédée au Royaume-Uni'], ['1898', 'Les Nouveaux Territoires sont loués pour 99 ans'], ['1997', 'Retour à la Chine']],
    voir: ['Le pic Victoria', 'La traversée du port en Star Ferry', 'Le temple de Man Mo'],
    liens: [['histoire', 'qing'], ['histoire', 'rpc']],
  },
  lieux: {
    region: 'Canton, la porte du Sud',
    text: [
      'Fondée il y a plus de 2 200 ans, à l’époque des Qin, Canton est l’un des plus anciens ports de Chine : marchands arabes et persans y commercent dès les Tang, et l’on y trouve l’une des plus anciennes mosquées du pays.',
      'De 1757 à 1842, Canton est le seul port de Chine ouvert aux marchands européens. Dans les années 1920, Sun Yat-sen y installe son gouvernement. Depuis 1957, la grande foire de Canton y réunit chaque année acheteurs et vendeurs du monde entier.',
    ],
    dates: [['214 av. J.-C.', 'Fondation de la ville, sous les Qin'], ['1757', 'Seul port ouvert aux Européens'], ['1957', 'Première foire de Canton']],
    voir: ['Un 早茶 (zǎochá), le thé du matin avec des dim sum', 'L’île de Shamian et ses maisons coloniales', 'La tour de Canton, au bord de la rivière des Perles'],
    liens: [['histoire', 'qin'], ['histoire', 'tang'], ['histoire', 'republique']],
  },
  verbes: {
    region: 'Guilin, la « forêt d’osmanthes »',
    text: [
      'Son nom vient des osmanthes, des arbres aux fleurs très parfumées. Sous les Qin, vers 214 av. J.-C., on y creuse le canal Lingqu, l’un des plus anciens du monde, qui relie le bassin du Yangzi à celui de la rivière des Perles pour ravitailler les armées.',
      'Poètes et peintres ont chanté ses pics de calcaire. Un vers de 1201 dit que « les paysages de Guilin sont les plus beaux sous le Ciel » (桂林山水甲天下). Pendant la guerre contre le Japon, ses grottes ont servi d’abris.',
    ],
    dates: [['214 av. J.-C.', 'Creusement du canal Lingqu'], ['1201', 'Le vers célèbre sur les paysages de Guilin'], ['1938', 'Les grottes servent d’abris contre les bombardements']],
    voir: ['La rivière Li jusqu’à Yangshuo', 'La grotte de la Flûte de roseau', 'La colline en Trompe d’éléphant'],
    liens: [['histoire', 'qin'], ['histoire', 'song']],
  },
  questions: {
    region: 'Kunming et le Yunnan',
    text: [
      'Capitale de la province du Yunnan, Kunming est au carrefour de la Chine, du Tibet et de l’Asie du Sud-Est : de nombreux peuples y vivent, comme les Yi, les Bai, les Naxi ou les Dai. Au XIIIe siècle, les Mongols en font le centre de la province.',
      'Pendant la guerre contre le Japon, les grandes universités de Pékin et de Tianjin s’y replient pour former l’université associée du Sud-Ouest, de 1938 à 1946, et les pilotes américains des « Tigres volants » y sont basés.',
    ],
    dates: [['1276', 'Capitale de la nouvelle province du Yunnan'], ['1938', 'Naissance de l’université associée du Sud-Ouest'], ['1999', 'Exposition horticole mondiale']],
    voir: ['La Forêt de pierre de Shilin', 'Le lac Dian', 'Les collines de l’Ouest'],
    liens: [['histoire', 'yuan'], ['histoire', 'republique']],
  },
  decrire: {
    region: 'Lhassa et le plateau tibétain',
    text: [
      'Son nom tibétain veut dire « lieu des dieux ». Au VIIe siècle, le roi Songtsen Gampo unifie le Tibet et fait de Lhassa sa capitale ; son mariage avec la princesse chinoise Wencheng, en 641, sous les Tang, est resté célèbre.',
      'Le temple du Jokhang, cœur du bouddhisme tibétain, et le palais du Potala, résidence des dalaï-lamas reconstruite au XVIIe siècle, dominent la ville, à plus de 3 600 m d’altitude. Depuis 2006, un train la relie au reste de la Chine.',
    ],
    dates: [['641', 'Mariage du roi Songtsen Gampo et de la princesse Wencheng'], ['1645', 'Début de la reconstruction du Potala'], ['2006', 'Arrivée du train Qinghai-Tibet']],
    voir: ['Le palais du Potala', 'Le temple du Jokhang', 'La rue circulaire du Barkhor'],
    liens: [['histoire', 'tang'], ['histoire', 'qing']],
  },
  corps: {
    region: 'Chengdu et le Sichuan',
    text: [
      'Habitée depuis plus de 3 000 ans : tout près, le site de Sanxingdui a livré d’étonnants masques de bronze. Vers 256 av. J.-C., le système d’irrigation de Dujiangyan transforme la plaine en grenier à riz ; il fonctionne encore. À l’époque des Trois Royaumes, Chengdu est la capitale du Shu, avec Liu Bei et le stratège Zhuge Liang.',
      'Le poète Du Fu y vécut dans une chaumière, et les premiers billets de banque officiels du monde, les 交子, y sont émis sous les Song. Aujourd’hui, la ville est célèbre pour ses maisons de thé, sa cuisine pimentée et ses pandas géants.',
    ],
    dates: [['256 av. J.-C.', 'Construction de Dujiangyan'], ['221', 'Capitale du royaume de Shu'], ['1024', 'Premiers billets de banque officiels']],
    voir: ['La base de recherche des pandas géants', 'Le temple du Marquis Wu, dédié à Zhuge Liang', 'La chaumière de Du Fu'],
    liens: [['histoire', 'troisroyaumes'], ['histoire', 'tang'], ['histoire', 'song']],
  },
  couleurs: {
    region: 'Chongqing, la ville des montagnes',
    text: [
      'Son nom, « double fête », date de 1189 : un prince des Song y reçut un titre puis devint empereur, deux joies coup sur coup. Bâtie sur des collines au confluent du Yangzi et de la Jialing, la ville est faite d’escaliers et de ponts.',
      'De 1937 à 1946, pendant la guerre contre le Japon, le gouvernement chinois s’y replie : Chongqing devient la capitale de guerre et subit de lourds bombardements. En aval, le barrage des Trois-Gorges, achevé en 2006, a transformé le fleuve en un grand lac navigable.',
    ],
    dates: [['1189', 'La ville prend le nom de Chongqing'], ['1937', 'Le gouvernement s’y replie pendant la guerre'], ['2006', 'Achèvement du barrage des Trois-Gorges']],
    voir: ['Le quartier de Hongyadong illuminé', 'Les sculptures bouddhiques de Dazu', 'Une croisière dans les Trois-Gorges'],
    liens: [['histoire', 'song'], ['histoire', 'republique']],
  },
  transports: {
    region: 'Xi’an, l’ancienne Chang’an',
    text: [
      'Sous le nom de Chang’an, la « paix éternelle », elle fut la capitale de treize dynasties, dont les Zhou de l’Ouest, les Qin, les Han, les Sui et les Tang. Sous les Tang, avec peut-être un million d’habitants, c’était l’une des plus grandes villes du monde, et le point de départ de la route de la soie.',
      'Près d’ici dort l’armée de terre cuite du premier empereur, découverte par des paysans en 1974. Les remparts des Ming entourent toujours le centre, et le quartier musulman rappelle les marchands venus par la route de la soie.',
    ],
    dates: [['202 av. J.-C.', 'Chang’an devient la capitale des Han'], ['652', 'Construction de la Grande Pagode de l’oie sauvage'], ['1974', 'Découverte de l’armée de terre cuite']],
    voir: ['L’armée de terre cuite', 'Les remparts, à parcourir à vélo', 'La Grande Pagode de l’oie sauvage'],
    liens: [['histoire', 'zhou'], ['histoire', 'qin'], ['histoire', 'han'], ['histoire', 'tang']],
  },
  loisirs: {
    region: 'Luoyang, au nord de la rivière Luo',
    text: [
      'C’est l’une des plus anciennes capitales de Chine : les Zhou de l’Est s’y installent en 770 av. J.-C., puis les Han de l’Est et les Wei du Nord. Tout près, le site d’Erlitou est souvent rattaché aux Xia, la première dynastie.',
      'En 68, on y fonde le temple du Cheval blanc, le premier temple bouddhiste de Chine. Les grottes de Longmen, creusées à partir de 493, abritent plus de 100 000 statues de Bouddha sculptées dans la falaise.',
    ],
    dates: [['770 av. J.-C.', 'Capitale des Zhou de l’Est'], ['68', 'Fondation du temple du Cheval blanc'], ['493', 'Début des grottes de Longmen']],
    voir: ['Les grottes de Longmen', 'Le temple du Cheval blanc', 'La fête des pivoines, en avril'],
    liens: [['histoire', 'xia'], ['histoire', 'zhou'], ['histoire', 'han']],
  },
  travail: {
    region: 'Harbin et le grand Nord-Est',
    text: [
      'Simple village de pêcheurs sur la rivière Songhua, Harbin naît vraiment en 1898, avec la construction par la Russie du chemin de fer de l’Est chinois. Des milliers de Russes s’y installent, dont beaucoup fuient la révolution de 1917.',
      'La cathédrale Sainte-Sophie et la rue Centrale gardent ce style européen. Chaque hiver, par des températures qui descendent à −30 °C, le festival de glace et de neige, lancé en 1985, sculpte de vrais palais de glace illuminés.',
    ],
    dates: [['1898', 'Début du chemin de fer de l’Est chinois'], ['1907', 'Première église Sainte-Sophie'], ['1985', 'Premier festival de glace et de neige']],
    voir: ['Le monde de glace et de neige', 'La cathédrale Sainte-Sophie', 'La rue Centrale'],
    liens: [['histoire', 'qing']],
  },
};

// Les grands lieux d'histoire dessinés sur la carte
export const LIEUX = [
  {
    id: 'muraille', seal: '城', hz: '长城', py: 'Chang2 cheng2', fr: 'La Grande Muraille', x: 45, y: 13.4, img: 'muraille',
    text: [
      'Dès le VIIe siècle av. J.-C., les royaumes chinois élèvent des murs pour se protéger les uns des autres et des peuples des steppes. Le premier empereur, Qin Shi Huang, relie ceux du nord ; les Han la prolongent jusqu’au désert de Gobi.',
      'La muraille que l’on visite aujourd’hui, en briques et en pierres, date surtout des Ming : elle va de Jiayuguan, à l’ouest, jusqu’à la mer, à Shanhaiguan. Toutes époques confondues, ses tronçons mesurent plus de 21 000 km. Contrairement à une idée reçue, on ne la voit pas à l’œil nu depuis l’espace.',
    ],
    liens: [['histoire', 'qin'], ['histoire', 'han'], ['histoire', 'ming']],
  },
  {
    id: 'soie', seal: '丝', hz: '丝绸之路', py: 'Si1 chou2 zhi1 lu4', fr: 'La route de la soie', x: 21, y: 34.6, img: 'han',
    text: [
      'Vers 138 av. J.-C., l’empereur Wudi, des Han, envoie Zhang Qian vers l’Asie centrale. Ses voyages ouvrent des routes de caravanes qui partent de Chang’an (Xi’an), longent le corridor du Gansu jusqu’à Dunhuang, puis contournent le désert du Taklamakan.',
      'Pendant plus de mille ans, la soie, le papier, le thé et la porcelaine partent vers l’ouest ; chevaux, épices, verre et nouvelles religions, comme le bouddhisme, arrivent en Chine. Le nom « route de la soie » n’a été inventé qu’en 1877, par le géographe allemand Ferdinand von Richthofen.',
    ],
    liens: [['histoire', 'han'], ['histoire', 'tang'], ['histoire', 'yuan']],
  },
  {
    id: 'canal', seal: '河', hz: '大运河', py: 'Da4 yun4 he2', fr: 'Le Grand Canal', x: 78.6, y: 37,
    img: 'sui',
    text: [
      'Les premiers tronçons datent du Ve siècle av. J.-C. Les Sui les relient en un immense réseau, de 605 à 610, pour amener le riz du Yangzi vers le nord ; les Yuan le prolongent ensuite jusqu’à Pékin.',
      'Long d’environ 1 800 km entre Pékin et Hangzhou, c’est le plus long canal du monde et l’un des plus anciens. Il est inscrit au patrimoine mondial depuis 2014, et des bateaux y circulent encore au sud.',
    ],
    liens: [['histoire', 'sui'], ['histoire', 'yuan'], ['histoire', 'ming']],
  },
];

// Deux anciennes capitales qui ne sont pas des étapes de la série
export const LIEUX_CAPITALES = { anyang: ['安阳', 'Anyang', 62, 33], kaifeng: ['开封', 'Kaifeng', 64, 41.4] };

// Voyage dans le temps : les capitales de chaque époque (identifiants des villes de la carte)
export const TEMPS = [
  { id: 'xia', court: '夏', caps: [['loisirs', 'Erlitou, près de Luoyang (selon les archéologues)']] },
  { id: 'shang', court: '商', caps: [['anyang', 'Yin, près d’Anyang']] },
  { id: 'zhou', court: '周', caps: [['transports', 'Hao, près de Xi’an'], ['loisirs', 'Luoyang, pour les Zhou de l’Est']] },
  { id: 'qin', court: '秦', caps: [['transports', 'Xianyang, près de Xi’an']] },
  { id: 'han', court: '汉', caps: [['transports', 'Chang’an (Xi’an)'], ['loisirs', 'Luoyang, pour les Han de l’Est']] },
  { id: 'troisroyaumes', court: '三国', caps: [['loisirs', 'Luoyang (royaume de Wei)'], ['corps', 'Chengdu (royaume de Shu)'], ['presenter', 'Jianye, l’actuelle Nankin (royaume de Wu)']] },
  { id: 'sui', court: '隋', caps: [['transports', 'Daxing (Xi’an)'], ['loisirs', 'Luoyang']] },
  { id: 'tang', court: '唐', caps: [['transports', 'Chang’an (Xi’an)']] },
  { id: 'song', court: '宋', caps: [['kaifeng', 'Kaifeng, pour les Song du Nord'], ['temps', 'Lin’an, l’actuelle Hangzhou, pour les Song du Sud']] },
  { id: 'yuan', court: '元', caps: [['tons', 'Dadu, l’actuelle Pékin']] },
  { id: 'ming', court: '明', caps: [['presenter', 'Nankin, jusqu’en 1421'], ['tons', 'Pékin, ensuite']] },
  { id: 'qing', court: '清', caps: [['tons', 'Pékin']] },
  { id: 'republique', court: '民国', caps: [['tons', 'Pékin, jusqu’en 1928'], ['presenter', 'Nankin'], ['couleurs', 'Chongqing, pendant la guerre']] },
  { id: 'rpc', court: '今', caps: [['tons', 'Pékin']] },
];

if (!isFr) {
  for (const v of Object.values(VILLES)) {
    v.region = tx(v.region);
    v.text = v.text.map(p => tx(p));
    for (const d of v.dates) { d[0] = tx(d[0]); d[1] = tx(d[1]); }
    v.voir = v.voir.map(t => tx(t));
  }
  for (const l of LIEUX) { l.fr = tx(l.fr); l.text = l.text.map(p => tx(p)); }
  for (const t of TEMPS) for (const c of t.caps) c[1] = tx(c[1]);
}
