// Histoire de la Chine (frise des grandes périodes) et mythologie chinoise, racontées en français.
// Les caractères chinois glissés dans les textes s'affichent en simplifié ou en traditionnel selon le réglage.
// Dans une autre langue, les textes sont remplacés par leur traduction (js/i18n/*-culture.js, voir la fin du fichier).
import { tx, isFr } from './i18n.js';

export const ERAS = { origines: 'Les premiers temps', empire: 'L’Empire', moderne: 'La Chine moderne' };

export const HISTOIRE = [
  {
    id: 'origines', era: 'origines', hz: '远古', py: 'yuan3 gu3', fr: 'Aux origines', dates: 'avant 2000 av. J.-C.',
    line: 'Les premiers villages et les héros légendaires',
    text: [
      'Il y a environ 8 000 ans, des villages de paysans s’installent le long du fleuve Jaune, où l’on cultive le millet, et du Yangzi, où l’on cultive le riz. Les potiers de la culture de Yangshao décorent leurs jarres de spirales et de motifs peints.',
      'La tradition chinoise place à cette époque des souverains légendaires : l’Empereur Jaune (黄帝), considéré comme l’ancêtre des Chinois, puis les sages rois Yao et Shun. Selon la légende, Cangjie, le scribe de l’Empereur Jaune, aurait inventé l’écriture en observant les traces des oiseaux.',
    ],
    retenir: ['Le millet au nord, le riz au sud : deux berceaux de l’agriculture', 'Les jarres peintes de Yangshao', 'L’Empereur Jaune, ancêtre légendaire des Chinois'],
  },
  {
    id: 'xia', era: 'origines', hz: '夏', py: 'Xia4', fr: 'Les Xia', dates: 'vers 2070 – 1600 av. J.-C.',
    line: 'La première dynastie, entre histoire et légende',
    text: [
      'Selon les historiens anciens, la première dynastie fut fondée par Yu le Grand, le héros qui dompta les crues du fleuve Jaune (son histoire est dans la mythologie). Pour la première fois, le pouvoir passe de père en fils : c’est le début des dynasties.',
      'Aucun texte de cette époque n’a été retrouvé, si bien que les historiens débattent encore de son existence. Beaucoup la rapprochent du site d’Erlitou, près de Luoyang, où l’on a découvert des palais et les plus anciens vases rituels en bronze de Chine, comme cette coupe à trois pieds.',
    ],
    retenir: ['Yu le Grand, fondateur légendaire', 'Le pouvoir se transmet désormais en famille', 'Erlitou : palais et premiers bronzes'],
  },
  {
    id: 'shang', era: 'origines', hz: '商', py: 'Shang1', fr: 'Les Shang', dates: 'vers 1600 – 1046 av. J.-C.',
    line: 'Les os qui parlent et le bronze',
    text: [
      'Les rois Shang consultaient leurs ancêtres avant chaque décision : on chauffait une carapace de tortue ou un os de bœuf, puis le devin lisait la réponse dans les fissures. La question et la réponse étaient gravées sur l’os : ce sont les plus anciens écrits chinois connus, les « inscriptions sur os et carapaces » (甲骨文).',
      'Beaucoup de ces caractères ressemblent encore à ceux d’aujourd’hui : 日 (soleil), 人 (personne), 王 (roi)… Les Shang maîtrisent aussi le bronze, coulé en grands vases pour les offrandes aux ancêtres. Leur dernière capitale, Yin, se trouvait près de l’actuelle Anyang.',
    ],
    retenir: ['Les premiers caractères chinois, gravés sur os et carapaces', 'De grands vases de bronze pour honorer les ancêtres', 'La capitale Yin, près d’Anyang'],
  },
  {
    id: 'zhou', era: 'origines', hz: '周', py: 'Zhou1', fr: 'Les Zhou', dates: '1046 – 256 av. J.-C.',
    line: 'Le Mandat du Ciel et le temps des grands penseurs',
    text: [
      'Les Zhou renversent les Shang et expliquent leur victoire par le « Mandat du Ciel » (天命) : le Ciel confie le pouvoir à un souverain juste, et le lui retire s’il gouverne mal. Cette idée servira à justifier les changements de dynastie pendant près de trois mille ans.',
      'Peu à peu, les seigneurs deviennent plus puissants que le roi. C’est l’époque des Printemps et Automnes, puis des Royaumes combattants, où sept royaumes se disputent le pays. Dans ce chaos naissent les grandes pensées chinoises : Confucius enseigne le respect, l’étude et le sens du devoir ; Laozi, la voie (道) de la simplicité ; Sunzi écrit L’Art de la guerre. Les livres s’écrivent alors au pinceau, sur des lattes de bambou.',
    ],
    retenir: ['Le Mandat du Ciel : le pouvoir revient au souverain juste', 'Confucius (551 – 479 av. J.-C.) et Laozi', 'Les Royaumes combattants (475 – 221 av. J.-C.)'],
  },
  {
    id: 'qin', era: 'empire', hz: '秦', py: 'Qin2', fr: 'Les Qin', dates: '221 – 206 av. J.-C.',
    line: 'Le premier empereur unifie la Chine',
    text: [
      'En 221 av. J.-C., le roi de Qin achève la conquête des six autres royaumes et se proclame Qin Shi Huangdi, « premier empereur ». Il unifie l’écriture, la monnaie, les poids et mesures, et même l’écartement des roues des chars, pour que tout le pays fonctionne de la même façon.',
      'Il fait relier d’anciennes murailles au nord : c’est l’ancêtre de la Grande Muraille. Son tombeau, près de Xi’an, est gardé par l’armée de terre cuite, des milliers de soldats grandeur nature, tous différents, découverts par des paysans en 1974. La dynastie s’effondre quatre ans après sa mort, mais le nom « Chine » viendrait de Qin.',
    ],
    retenir: ['Le premier empereur, Qin Shi Huangdi', 'Une seule écriture pour tout l’empire', 'L’armée de terre cuite, près de Xi’an'],
  },
  {
    id: 'han', era: 'empire', hz: '汉', py: 'Han4', fr: 'Les Han', dates: '206 av. J.-C. – 220 apr. J.-C.',
    line: 'L’âge classique et la route de la soie',
    text: [
      'Liu Bang, un homme du peuple, fonde la dynastie Han. Pendant quatre siècles, l’empire prospère : la pensée de Confucius devient la règle de l’État, et l’historien Sima Qian écrit la première grande histoire de la Chine.',
      'L’envoyé Zhang Qian ouvre la voie vers l’Asie centrale : par la route de la soie, la soie chinoise part vers l’ouest, jusqu’à Rome, tandis qu’arrivent chevaux, raisins et, plus tard, le bouddhisme. Le papier est perfectionné à cette époque, vers l’an 105, par Cai Lun.',
      'Cette dynastie a tant marqué la Chine que la langue s’appelle encore 汉语, l’écriture 汉字, et le peuple majoritaire les Han.',
    ],
    retenir: ['La route de la soie relie la Chine à Rome', 'Le papier, perfectionné vers 105', '汉语 et 汉字 : la langue et l’écriture portent le nom des Han'],
  },
  {
    id: 'troisroyaumes', era: 'empire', hz: '三国', py: 'San1 guo2', fr: 'Les Trois Royaumes', dates: '220 – 589',
    line: 'Des héros de roman et un pays divisé',
    text: [
      'À la chute des Han, trois royaumes se disputent la Chine : le Wei au nord, le Shu à l’ouest et le Wu au sud-est. Leurs héros, le rusé Cao Cao, le loyal Guan Yu ou le stratège Zhuge Liang et son éventail de plumes, deviendront les personnages du célèbre Roman des Trois Royaumes, écrit plus de mille ans plus tard.',
      'La réunification sous les Jin ne dure pas : pendant près de trois siècles, des dynasties rivales se partagent le Nord et le Sud. Le bouddhisme, venu d’Inde, se répand partout ; on sculpte des milliers de bouddhas dans les grottes de Yungang et de Longmen.',
    ],
    retenir: ['Wei, Shu et Wu : les trois royaumes (220 – 280)', 'Le Roman des Trois Royaumes, un grand classique', 'L’essor du bouddhisme en Chine'],
  },
  {
    id: 'sui', era: 'empire', hz: '隋', py: 'Sui2', fr: 'Les Sui', dates: '581 – 618',
    line: 'La Chine réunifiée et le Grand Canal',
    text: [
      'En 589, l’empereur Wendi réunit enfin le Nord et le Sud. Son fils fait creuser le Grand Canal, qui relie le fleuve Jaune au Yangzi : grâce à lui, le riz du Sud peut nourrir les villes du Nord. Avec ses prolongements, il reste aujourd’hui le plus long canal du monde.',
      'Les Sui créent aussi les premiers examens impériaux (科举), pour recruter les fonctionnaires selon leur savoir plutôt que selon leur naissance. Mais les grands travaux et les guerres épuisent le peuple, et la dynastie tombe après seulement 37 ans.',
    ],
    retenir: ['La réunification de 589', 'Le Grand Canal, du nord au sud', 'Les premiers examens impériaux'],
  },
  {
    id: 'tang', era: 'empire', hz: '唐', py: 'Tang2', fr: 'Les Tang', dates: '618 – 907',
    line: 'L’âge d’or de la poésie et des échanges',
    text: [
      'La capitale Chang’an, l’actuelle Xi’an, devient l’une des plus grandes villes du monde, avec peut-être un million d’habitants : on y croise des marchands perses, des moines indiens et des étudiants japonais. Les chevaux en céramique « trois couleurs » témoignent de ce monde ouvert. L’imprimerie sur planches de bois se répand : le Sutra du Diamant, imprimé en 868, est le plus ancien livre imprimé daté qui nous soit parvenu.',
      'C’est l’âge d’or de la poésie, avec Li Bai et Du Fu, que les écoliers chinois apprennent encore par cœur. Wu Zetian y devient la seule femme de l’histoire chinoise à régner avec le titre d’empereur, et le moine Xuanzang rapporte d’Inde des textes bouddhiques : son voyage inspirera l’histoire du Roi singe. Aujourd’hui encore, les quartiers chinois du monde s’appellent 唐人街, « la rue des gens des Tang ».',
    ],
    retenir: ['Chang’an, ville ouverte sur le monde', 'Les poètes Li Bai et Du Fu', 'Le plus ancien livre imprimé daté (868)'],
  },
  {
    id: 'song', era: 'empire', hz: '宋', py: 'Song4', fr: 'Les Song', dates: '960 – 1279',
    line: 'Le temps des inventions et des lettrés',
    text: [
      'Après un demi-siècle de divisions, les Song rétablissent l’unité. Le pays est gouverné par des lettrés recrutés sur concours ; les villes et le commerce prospèrent, et l’on utilise le premier papier-monnaie du monde.',
      'Les inventions se multiplient : l’imprimerie à caractères mobiles (Bi Sheng, vers 1040), la boussole pour naviguer, la poudre pour les armes et les feux d’artifice. Les peintres créent de grands paysages à l’encre. Chassés du Nord en 1127, les Song gouvernent depuis Hangzhou jusqu’à la conquête mongole.',
    ],
    retenir: ['Le premier papier-monnaie', 'Caractères mobiles, boussole et poudre', 'Les grands paysages peints à l’encre'],
  },
  {
    id: 'yuan', era: 'empire', hz: '元', py: 'Yuan2', fr: 'Les Yuan', dates: '1271 – 1368',
    line: 'La Chine sous les Mongols',
    text: [
      'Kubilai Khan, petit-fils de Gengis Khan, fonde la dynastie Yuan et achève en 1279 la conquête de la Chine. Pour la première fois, tout le pays est gouverné par un peuple venu des steppes. Sa capitale, Dadu, se trouve à l’emplacement de l’actuelle Pékin.',
      'L’empire mongol, qui s’étend jusqu’aux portes de l’Europe, facilite les voyages : le Vénitien Marco Polo raconte avoir servi Kubilai. Le théâtre chanté se développe et les potiers commencent la célèbre porcelaine bleu et blanc. Les révoltes des Turbans rouges mettent fin à la dynastie.',
    ],
    retenir: ['Kubilai Khan, petit-fils de Gengis Khan', 'Dadu, ancêtre de Pékin', 'Le récit de Marco Polo'],
  },
  {
    id: 'ming', era: 'empire', hz: '明', py: 'Ming2', fr: 'Les Ming', dates: '1368 – 1644',
    line: 'La Cité interdite et les grandes expéditions',
    text: [
      'Zhu Yuanzhang, un ancien moine très pauvre, chasse les Mongols et fonde la dynastie Ming, la « lumineuse ». Son fils, l’empereur Yongle, installe la capitale à Pékin et fait construire la Cité interdite, achevée en 1420 : elle restera le palais des empereurs pendant près de cinq siècles.',
      'L’amiral Zheng He mène sept grandes expéditions maritimes, jusqu’aux côtes de l’Afrique de l’Est. La Grande Muraille que l’on visite aujourd’hui, en briques, date surtout de cette époque. La porcelaine bleu et blanc de Jingdezhen part vers le monde entier, et le roman Voyage vers l’Ouest raconte les aventures du Roi singe.',
    ],
    retenir: ['La Cité interdite (1420)', 'Les sept expéditions de Zheng He', 'La Grande Muraille en briques'],
  },
  {
    id: 'qing', era: 'empire', hz: '清', py: 'Qing1', fr: 'Les Qing', dates: '1644 – 1912',
    line: 'La dernière dynastie',
    text: [
      'Les Mandchous, venus du nord-est, prennent Pékin en 1644. Sous les empereurs Kangxi et Qianlong, l’empire atteint sa plus grande taille et connaît une longue prospérité. Les hommes doivent porter la natte mandchoue ; les hauts fonctionnaires, que les Européens appellent « mandarins », se reconnaissent au bouton de leur chapeau.',
      'Au XIXe siècle, l’empire s’affaiblit : défaites face au Royaume-Uni lors des guerres de l’opium, cession de Hong Kong, révoltes immenses comme celle des Taiping. En 1912, Puyi, le dernier empereur, abdique à six ans : plus de deux mille ans d’empire prennent fin.',
    ],
    retenir: ['Kangxi et Qianlong, deux très longs règnes', 'Les guerres de l’opium (1839 – 1860)', 'Puyi, le dernier empereur (1912)'],
  },
  {
    id: 'republique', era: 'moderne', hz: '中华民国', py: 'Zhong1 hua2 min2 guo2', fr: 'La République', dates: '1912 – 1949',
    line: 'La fin de l’empire et des années troublées',
    text: [
      'La révolution de 1911 renverse les Qing. Sun Yat-sen (孙中山), son inspirateur, devient le premier président provisoire de la République de Chine ; on l’appelle encore « le père de la Chine moderne ». Mais le pays se divise vite entre des chefs militaires rivaux.',
      'En 1919, des étudiants manifestent à Pékin : ce Mouvement du 4 Mai encourage à écrire dans la langue parlée plutôt qu’en chinois classique. Suivent la guerre contre le Japon (1937 – 1945), puis la guerre civile entre les nationalistes de Tchang Kaï-chek et les communistes de Mao Zedong. En 1949, le gouvernement de la République se replie à Taïwan.',
    ],
    retenir: ['La révolution de 1911 et Sun Yat-sen', 'Le Mouvement du 4 Mai (1919)', 'La guerre contre le Japon, puis la guerre civile'],
  },
  {
    id: 'rpc', era: 'moderne', hz: '中华人民共和国', py: 'Zhong1 hua2 ren2 min2 gong4 he2 guo2', fr: 'La République populaire', dates: 'depuis 1949',
    line: 'La Chine d’aujourd’hui',
    text: [
      'Le 1er octobre 1949, Mao Zedong proclame la République populaire de Chine à Pékin. Les premières décennies sont marquées par des campagnes politiques très dures : le Grand Bond en avant (1958 – 1961) provoque une terrible famine, puis la Révolution culturelle (1966 – 1976) bouleverse le pays.',
      'À partir de 1978, Deng Xiaoping lance « la réforme et l’ouverture » : en quelques décennies, la Chine devient la deuxième économie du monde. Pour qui apprend le chinois, c’est aussi l’époque des caractères simplifiés (années 1950 – 1960) et du pinyin (1958), ceux que vous apprenez ici.',
    ],
    retenir: ['Le 1er octobre 1949, aujourd’hui fête nationale', 'La réforme et l’ouverture, à partir de 1978', 'Le pinyin (1958) et les caractères simplifiés'],
  },
];

export const MYTHES = [
  {
    id: 'pangu', hz: '盘古开天', py: 'Pan2 gu3 kai1 tian1', fr: 'Pangu sépare le ciel et la terre',
    line: 'La naissance du monde',
    text: [
      'Au commencement, le monde n’était qu’un grand œuf sombre où tout était mêlé. À l’intérieur dormait un géant, Pangu. Après dix-huit mille ans de sommeil, il s’éveilla et, d’un coup de hache, brisa la coquille.',
      'Ce qui était léger et clair monta pour former le ciel ; ce qui était lourd et trouble descendit pour former la terre. Craignant qu’ils ne se mêlent à nouveau, Pangu se plaça entre eux, poussant le ciel de ses mains et la terre de ses pieds. Chaque jour, il grandissait d’un zhang, environ trois mètres, et cela dura dix-huit mille ans.',
      'Épuisé, il finit par s’allonger et mourut. Son souffle devint le vent et les nuages, sa voix le tonnerre, son œil gauche le soleil et son œil droit la lune. Son sang forma les fleuves, ses cheveux les étoiles, et son corps les montagnes.',
    ],
    today: 'Le récit de Pangu oppose le léger et le lourd, le clair et l’obscur : on y reconnaît le yin et le yang. L’expression 开天辟地, « ouvrir le ciel et fendre la terre », désigne encore un événement sans précédent.',
  },
  {
    id: 'nuwa', hz: '女娲补天', py: 'Nü3 wa1 bu3 tian1', fr: 'Nüwa répare le ciel',
    line: 'La déesse qui façonna les humains',
    text: [
      'Après la création, la déesse Nüwa, mi-femme mi-serpent, parcourait la terre. Tout était beau, mais elle se sentait seule. Au bord du fleuve Jaune, elle prit de l’argile et façonna de petites figures à son image : en touchant le sol, elles prirent vie. Ce furent les premiers humains.',
      'Un jour, Gonggong, le dieu des eaux, furieux d’avoir perdu un combat, se jeta contre le mont Buzhou, l’un des piliers du ciel. Le ciel se fendit, et le feu et les eaux se répandirent sur la terre.',
      'Nüwa fit fondre des pierres de cinq couleurs pour colmater la brèche, puis coupa les pattes d’une tortue géante pour en faire quatre nouveaux piliers. Le ciel tint bon, mais resta un peu penché vers le nord-ouest : c’est pourquoi, dit-on, les étoiles glissent dans cette direction et les fleuves de Chine coulent vers l’est.',
    ],
    today: 'Nüwa est honorée comme la mère de l’humanité. L’expression 女娲补天 évoque encore un effort héroïque pour réparer une situation désespérée.',
  },
  {
    id: 'houyi', hz: '后羿射日', py: 'Hou4 yi4 she4 ri4', fr: 'Houyi et les dix soleils',
    line: 'L’archer qui sauva la terre',
    text: [
      'Autrefois, le ciel comptait dix soleils, enfants de l’Empereur céleste. Chaque jour, un seul d’entre eux traversait le ciel, pendant que les autres se reposaient dans les branches d’un immense mûrier, à l’est du monde.',
      'Un jour, par jeu, les dix soleils sortirent ensemble. La terre se mit à brûler : les récoltes séchèrent, les rivières tarirent et les hommes mouraient de chaleur. On fit alors appel au grand archer Houyi.',
      'Il banda son arc et tira : l’un après l’autre, neuf soleils tombèrent, et l’on retrouva à leur place des corbeaux d’or à trois pattes. Houyi garda le dernier, car il fallait bien un soleil pour éclairer et réchauffer le monde.',
    ],
    today: 'Le corbeau à trois pattes est resté un symbole du soleil. Et l’histoire de Houyi se poursuit avec celle de sa femme, Chang’e.',
  },
  {
    id: 'change', hz: '嫦娥奔月', py: 'Chang2 e2 ben1 yue4', fr: 'Chang’e s’envole vers la lune',
    line: 'La légende de la fête de la Mi-Automne',
    text: [
      'Pour le remercier, la Reine Mère de l’Ouest offrit à Houyi un élixir d’immortalité. Ne voulant pas vivre éternellement sans sa femme Chang’e, il le confia à sa garde.',
      'Un jour où Houyi était absent, l’un de ses disciples, Fengmeng, voulut voler l’élixir. Pour l’en empêcher, Chang’e le but d’un trait. Aussitôt, elle devint légère et s’éleva dans les airs, jusqu’à la lune.',
      'Elle y vit depuis, dans le palais du Grand Froid, en compagnie d’un lapin de jade qui pile des herbes d’immortalité. Le cœur brisé, Houyi déposa des gâteaux et des fruits sous la pleine lune, en pensant à elle.',
    ],
    today: 'C’est l’origine de la fête de la Mi-Automne : on admire la pleine lune en mangeant des gâteaux de lune (月饼). Le programme d’exploration lunaire chinois porte le nom de Chang’e, et ses robots celui du lapin de jade, 玉兔.',
  },
  {
    id: 'yu', hz: '大禹治水', py: 'Da4 yu3 zhi4 shui3', fr: 'Yu le Grand dompte les eaux',
    line: 'Treize ans de travaux contre le déluge',
    text: [
      'Au temps du roi Yao, d’immenses crues noyèrent les plaines pendant des années. Gun fut chargé d’arrêter les eaux : il construisit des digues toujours plus hautes, mais l’eau finissait toujours par les emporter. Après neuf ans, il avait échoué.',
      'Son fils Yu reprit la tâche avec une autre idée : au lieu de bloquer l’eau, il fallait la guider. Pendant treize ans, il creusa des canaux et ouvrit des passages dans les montagnes pour mener les eaux jusqu’à la mer. Il passa trois fois devant sa propre maison sans prendre le temps d’entrer.',
      'Les eaux se retirèrent enfin, et les paysans purent cultiver la terre. En remerciement, le peuple fit de Yu son roi : il fonda les Xia, la première dynastie de l’histoire chinoise.',
    ],
    today: 'L’expression 三过家门而不入, « passer trois fois devant sa porte sans entrer », désigne encore quelqu’un de totalement dévoué à sa tâche.',
  },
  {
    id: 'jingwei', hz: '精卫填海', py: 'Jing1 wei4 tian2 hai3', fr: 'Jingwei veut combler la mer',
    line: 'Le petit oiseau qui ne renonce jamais',
    text: [
      'La plus jeune fille de l’empereur Yan aimait la mer. Un jour, elle partit en barque sur la mer de l’Est ; une vague immense la renversa, et elle se noya.',
      'Son esprit devint un petit oiseau à la tête tachetée, au bec blanc et aux pattes rouges. Il criait sans cesse « jīngwèi, jīngwèi », et c’est devenu son nom.',
      'Pour que la mer ne fasse plus jamais de victime, Jingwei décida de la combler. Chaque jour, il ramassait dans les montagnes de l’Ouest une brindille ou un caillou, et allait le jeter dans les flots. La mer se moquait de lui ; l’oiseau, lui, ne s’arrêta jamais.',
    ],
    today: '精卫填海 est devenu une expression : elle salue une volonté inébranlable face à une tâche qui semble impossible.',
  },
  {
    id: 'kuafu', hz: '夸父逐日', py: 'Kua1 fu4 zhu2 ri4', fr: 'Kuafu poursuit le soleil',
    line: 'Le géant qui voulait attraper le soleil',
    text: [
      'Kuafu était un géant du Nord, si grand que deux serpents jaunes pendaient à ses oreilles. Un jour, il décida d’attraper le soleil.',
      'Il courut à grandes enjambées, de l’est vers l’ouest, et finit par rattraper l’astre au moment où il plongeait à l’horizon. Mais la chaleur était terrible : assoiffé, Kuafu but toute l’eau du fleuve Jaune et de la rivière Wei, sans parvenir à se désaltérer.',
      'Il repartit vers un grand lac du Nord, mais mourut de soif en chemin. Le bâton qu’il tenait tomba au sol et devint une immense forêt de pêchers, qui offrit fraîcheur et fruits aux voyageurs.',
    ],
    today: 'On cite 夸父逐日 pour parler d’une ambition démesurée, ou au contraire pour saluer une détermination sans limites.',
  },
  {
    id: 'qixi', hz: '牛郎织女', py: 'Niu2 lang2 zhi1 nü3', fr: 'Le Bouvier et la Tisserande',
    line: 'Deux amoureux séparés par la Voie lactée',
    text: [
      'La Tisserande, fille du Ciel, tissait les nuages aux couleurs du couchant. Un jour, descendue se baigner sur terre, elle rencontra le Bouvier, un jeune homme pauvre et honnête. Ils tombèrent amoureux, se marièrent et eurent deux enfants.',
      'Mais la Reine Mère du Ciel n’accepta pas que la jeune femme vive parmi les humains, et la ramena au ciel. Le Bouvier la suivit, ses enfants dans deux paniers ; alors la Reine Mère traça d’un coup d’épingle à cheveux une rivière d’étoiles entre eux : la Voie lactée.',
      'Émues par leurs larmes, toutes les pies du monde s’envolent une fois par an, le septième jour du septième mois lunaire, pour former un pont au-dessus de la rivière céleste. Ce soir-là, les deux amoureux peuvent enfin se retrouver.',
    ],
    today: 'Leurs étoiles brillent de part et d’autre de la Voie lactée : la Tisserande est Véga, le Bouvier Altaïr. Leur rencontre se fête lors du Qixi (七夕), la Saint-Valentin chinoise.',
  },
  {
    id: 'wukong', hz: '孙悟空', py: 'Sun1 wu4 kong1', fr: 'Le Roi singe',
    line: 'Le héros farceur du Voyage vers l’Ouest',
    text: [
      'Sur la montagne des Fleurs et des Fruits, un singe naquit d’une pierre. Courageux et malin, il devint le roi des singes, puis partit apprendre la magie : il sut se transformer de soixante-douze façons et franchir cent huit mille li d’un seul saut de nuage. Son arme : un bâton magique qui grandit ou rapetisse à volonté.',
      'Trop orgueilleux, il sema la pagaille au palais céleste, mangea les pêches d’immortalité et se proclama « Grand Sage égal du Ciel ». Le Bouddha l’emprisonna alors sous une montagne pendant cinq cents ans.',
      'Il fut libéré à une condition : protéger le moine Tang Sanzang dans son long voyage vers l’Inde, à la recherche des textes sacrés du bouddhisme. Avec Zhu Bajie, le cochon gourmand, et Sha Wujing, le moine des sables, il surmonta quatre-vingt-une épreuves et affronta des démons sans nombre.',
    ],
    today: 'Ces aventures sont racontées dans Voyage vers l’Ouest (西游记), un roman du XVIe siècle inspiré du vrai voyage du moine Xuanzang sous les Tang. Le Roi singe est aujourd’hui un héros de l’opéra, des dessins animés et des jeux vidéo.',
  },
  {
    id: 'serpentblanc', hz: '白蛇传', py: 'Bai2 she2 zhuan4', fr: 'La légende du Serpent blanc',
    line: 'Un amour au bord du lac de l’Ouest',
    text: [
      'Après mille ans d’efforts, un serpent blanc devint immortel et prit l’apparence d’une jeune femme, Bai Suzhen. Avec Xiaoqing, un serpent vert devenu jeune femme lui aussi, elle se promenait au bord du lac de l’Ouest, à Hangzhou, quand une averse éclata.',
      'Sur le Pont brisé, un jeune homme, Xu Xian, leur prêta son parapluie. Ils tombèrent amoureux, se marièrent et ouvrirent une pharmacie où Bai Suzhen soignait les pauvres.',
      'Mais le moine Fahai, persuadé qu’un esprit-serpent ne pouvait vivre parmi les hommes, révéla à Xu Xian la vraie nature de sa femme et le retint dans son temple. Pour le délivrer, Bai Suzhen fit monter les eaux jusqu’au temple, avant d’être emprisonnée sous la pagode Leifeng. Selon certaines versions, son fils la délivrera des années plus tard.',
    ],
    today: 'C’est l’un des grands récits d’amour chinois, joué à l’opéra et au cinéma. À Hangzhou, on visite toujours le Pont brisé et la pagode Leifeng.',
  },
  {
    id: 'nian', hz: '年兽', py: 'Nian2 shou4', fr: 'Nian, le monstre du Nouvel An',
    line: 'Pourquoi le Nouvel An est rouge et bruyant',
    text: [
      'Il y a très longtemps, un monstre à cornes appelé Nian vivait au fond de la mer. Chaque année, la veille du Nouvel An, il sortait pour dévorer les récoltes, le bétail et même les villageois. Tous fuyaient alors dans les montagnes.',
      'Une année, un vieux mendiant refusa de partir. Il colla des papiers rouges sur les portes, alluma des bougies et, quand Nian approcha, fit éclater des bambous dans le feu. Effrayé par le rouge, la lumière et le vacarme, le monstre s’enfuit.',
      'Au matin, les villageois retrouvèrent leur village intact. Ils avaient compris la leçon : depuis, à chaque Nouvel An, on décore les maisons de rouge, on allume des lanternes et on fait éclater des pétards.',
    ],
    today: 'On dit 过年, « passer l’année », pour fêter le Nouvel An : selon la légende, c’était à l’origine « passer le cap de Nian ».',
  },
  {
    id: 'baxian', hz: '八仙过海', py: 'Ba1 xian1 guo4 hai3', fr: 'Les Huit Immortels traversent la mer',
    line: 'À chacun son talent',
    text: [
      'Les Huit Immortels sont des sages devenus immortels. Chacun a son objet magique : le mendiant boiteux Li Tieguai et sa gourde, Zhongli Quan et son éventail, Lü Dongbin et son épée, He Xiangu, la seule femme du groupe, et sa fleur de lotus, Han Xiangzi et sa flûte, Lan Caihe et son panier de fleurs, Cao Guojiu et ses castagnettes, et le vieux Zhang Guolao, assis à l’envers sur son âne.',
      'Un jour, en revenant d’un banquet chez la Reine Mère de l’Ouest, ils arrivèrent au bord de la mer de l’Est. Plutôt que de monter sur un nuage, comme le font d’habitude les immortels, ils décidèrent que chacun traverserait à sa façon, grâce à son objet magique.',
      'Li Tieguai vogua sur sa gourde, Zhongli Quan sur son éventail, Han Xiangzi sur sa flûte… Tous atteignirent l’autre rive, chacun à sa manière, sous les yeux ébahis du Roi Dragon de la mer.',
    ],
    today: 'Le proverbe 八仙过海，各显神通, « les Huit Immortels traversent la mer, chacun montre ses pouvoirs », signifie que chacun peut réussir avec ses propres talents.',
  },
];

if (!isFr) {
  for (const k of Object.keys(ERAS)) ERAS[k] = tx(ERAS[k]);
  for (const e of HISTOIRE) {
    // Le nom de l'époque au milieu d'une phrase de la carte : « Lire la fiche des Tang », « Capitale sous les Tang »
    e.nomDe = tx(`${e.fr}#de`); e.nomSous = tx(`${e.fr}#sous`);
    for (const k of ['fr', 'line', 'dates']) e[k] = tx(e[k]);
    e.text = e.text.map(p => tx(p)); e.retenir = e.retenir.map(r => tx(r));
  }
  for (const m of MYTHES) {
    for (const k of ['fr', 'line', 'today']) m[k] = tx(m[k]);
    m.text = m.text.map(p => tx(p));
  }
}
