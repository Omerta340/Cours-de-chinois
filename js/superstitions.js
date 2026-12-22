// Superstitions chinoises (Jouer › Culture › Histoire et légendes) : porte-bonheur et tabous, souvent nés d'un jeu de sons.
// kind : 'j' = porte-bonheur (吉), 't' = à éviter (忌), 'jt' = les deux.
// sons : deux mots qui se prononcent presque pareil [caractère, pinyin, sens] ; conseil : ce qu'il faut savoir sur place.
// Les caractères chinois glissés dans les textes s'affichent en simplifié ou en traditionnel selon le réglage.
// Dans une autre langue, les textes sont remplacés par leur traduction (js/i18n/*-culture.js, voir la fin du fichier).
import { tx, isFr } from './i18n.js';

export const SUP_GROUPS = [
  { id: 'nombres', hz: '数字', fr: 'Les nombres' },
  { id: 'couleurs', hz: '颜色', fr: 'Les couleurs' },
  { id: 'cadeaux', hz: '送礼', fr: 'Les cadeaux' },
  { id: 'table', hz: '饭桌', fr: 'À table' },
  { id: 'fete', hz: '春节', fr: 'Le Nouvel An et le zodiaque' },
  { id: 'signes', hz: '兆头', fr: 'Présages et esprits' },
];

export const SUPERSTITIONS = [
  /* ---------- Les nombres ---------- */
  {
    id: 'quatre', group: 'nombres', kind: 't', hz: '四', py: 'si4', fr: 'Le 4, chiffre de la mort',
    line: 'Il se prononce presque comme « mourir »',
    sons: [['四', 'si4', 'quatre'], ['死', 'si3', 'mourir']],
    text: [
      'En chinois, 四 (quatre) et 死 (mourir) ne diffèrent que par le ton. Ce simple jeu de sons suffit à faire du 4 le chiffre le plus redouté de Chine, comme le 13 chez nous, en beaucoup plus répandu.',
      'Dans les immeubles, le 4e étage disparaît souvent : on passe directement du 3 au 5, ou l’on affiche « 3A ». Le 14 (« sûrement mourir ») et le 24 sont parfois évités eux aussi. Les numéros de téléphone et les plaques d’immatriculation pleins de 4 se vendent moins cher, et les hôpitaux évitent les chambres qui en portent.',
    ],
    conseil: 'Ne faites pas de cadeau par lots de quatre, et ne vous étonnez pas si l’ascenseur saute le 4e étage.',
  },
  {
    id: 'huit', group: 'nombres', kind: 'j', hz: '八', py: 'ba1', fr: 'Le 8, chiffre de la fortune',
    line: 'Il rappelle « faire fortune »',
    sons: [['八', 'ba1', 'huit'], ['发', 'fa1', 'prospérer']],
    text: [
      'Le 8 se dit bā, qui rappelle fā, le début de 发财 (fācái, « faire fortune »). L’association vient du cantonais, où les deux mots sont encore plus proches, puis s’est répandue dans tout le pays.',
      'C’est le chiffre porte-bonheur par excellence : les Jeux olympiques de Pékin se sont ouverts le 8/8/2008 à 8 h 08 du soir. Les numéros de téléphone et les plaques pleins de 8 se vendent très cher, et beaucoup de prix finissent par 8, comme 88 ou 168 (一路发, « prospérer tout au long de la route »).',
    ],
    conseil: 'Un prix en 8, une adresse avec des 8 : c’est fait exprès, et c’est bon signe.',
  },
  {
    id: 'neuf', group: 'nombres', kind: 'j', hz: '六六大顺', py: 'liu4 liu4 da4 shun4', fr: 'Le 6, le 9 et le 520',
    line: 'Les nombres qui portent chance et amour',
    sons: [['九', 'jiu3', 'neuf'], ['久', 'jiu3', 'longtemps']],
    text: [
      'Le 6 évoque ce qui s’écoule sans obstacle : 六六大顺 souhaite que « tout aille bien ». Sur Internet, « 666 » veut même dire « trop fort ». Le 9 se prononce comme 久, « longtemps » : c’est le chiffre de l’éternité et des empereurs. Les amoureux offrent 9, 99 ou 999 roses pour un amour qui dure toujours.',
      'Les jeunes Chinois jouent aussi avec les chiffres : 520 (wǔ èr líng) sonne comme « je t’aime » (wǒ ài nǐ), si bien que le 20 mai est devenu une fête des amoureux. Et 1314 (yī sān yī sì) rappelle « toute la vie » (yì shēng yí shì).',
    ],
    conseil: 'Un message « 520 » d’un ami chinois ? C’est une déclaration… ou une blague affectueuse.',
  },

  /* ---------- Les couleurs ---------- */
  {
    id: 'rouge', group: 'couleurs', kind: 'j', hz: '红色', py: 'hong2 se4', fr: 'Le rouge porte-bonheur',
    line: 'La couleur de la joie et de la chance',
    text: [
      'Le rouge est la couleur de la fête, de la joie et de la chance. On le trouve partout au Nouvel An : lanternes, papiers découpés, inscriptions sur les portes, et les enveloppes rouges (红包) remplies d’argent que l’on offre aux enfants. Selon la légende, le monstre Nian (年) avait peur du rouge et du bruit.',
      'Pour son mariage, la mariée chinoise porte traditionnellement du rouge, et non du blanc. Le rouge sert aussi de protection : l’année de son signe du zodiaque, on porte une ceinture, des chaussettes ou un bracelet rouges.',
    ],
    conseil: 'Pour un cadeau, un emballage rouge ou doré fait toujours plaisir ; évitez le blanc et le noir.',
  },
  {
    id: 'blanc', group: 'couleurs', kind: 't', hz: '白色', py: 'bai2 se4', fr: 'Le blanc du deuil et l’encre rouge',
    line: 'La couleur des funérailles',
    text: [
      'En Chine, le blanc est traditionnellement la couleur du deuil : aux funérailles, la famille portait des vêtements de chanvre blanc. Les fleurs blanches, et surtout les chrysanthèmes, sont réservées aux tombes, comme en France.',
      'Autre tabou : écrire le nom de quelqu’un à l’encre rouge. Autrefois, les noms des condamnés à mort étaient écrits en rouge, et l’on dit aussi qu’on écrivait ainsi le nom des défunts. Écrire un nom en rouge revient donc à souhaiter la mort ou à rompre avec la personne.',
    ],
    conseil: 'Écrivez les noms (sur une carte, un cadeau, un tableau) au stylo noir ou bleu, jamais en rouge.',
  },

  /* ---------- Les cadeaux ---------- */
  {
    id: 'horloge', group: 'cadeaux', kind: 't', hz: '送钟', py: 'song4 zhong1', fr: 'Jamais d’horloge en cadeau',
    line: '« Offrir une horloge », c’est accompagner un mourant',
    sons: [['送钟', 'song4 zhong1', 'offrir une horloge'], ['送终', 'song4 zhong1', 'veiller un mourant']],
    text: [
      '送钟 (offrir une horloge) se prononce exactement comme 送终, « accompagner quelqu’un jusqu’à sa mort ». Offrir une pendule ou un réveil revient donc à compter les jours qui restent à vivre : c’est l’un des pires cadeaux possibles, surtout pour une personne âgée.',
      'Une montre (手表) pose en général moins de problème, car on n’utilise pas le mot 钟. Mais par prudence, beaucoup de Chinois l’évitent aussi.',
    ],
    conseil: 'Si l’on vous offre une horloge, la tradition veut qu’on la « paie » d’une petite pièce : ce n’est plus un cadeau.',
  },
  {
    id: 'poire', group: 'cadeaux', kind: 't', hz: '分梨', py: 'fen1 li2', fr: 'La poire et le parapluie',
    line: 'Deux cadeaux qui annoncent une séparation',
    sons: [['梨', 'li2', 'poire'], ['离', 'li2', 'se séparer']],
    text: [
      'La poire (梨) se prononce comme 离, « se séparer ». Partager une poire avec quelqu’un, 分梨, sonne comme 分离, « la séparation » : entre amoureux ou en famille, on évite donc de la couper en deux.',
      'Même logique pour le parapluie : 伞 (sǎn) rappelle 散 (sàn), « se disperser, rompre ». Un parapluie en cadeau à un couple ou à un ami peut ainsi passer pour un souhait de rupture.',
    ],
    conseil: 'Offrez plutôt des fruits ronds et dorés, comme des mandarines (桔, qui rappelle 吉, la chance), et par paires.',
  },
  {
    id: 'chapeauvert', group: 'cadeaux', kind: 't', hz: '绿帽子', py: 'lü4 mao4 zi5', fr: 'Le chapeau vert',
    line: 'Le porter, c’est être trompé',
    text: [
      'En Chine, 戴绿帽子, « porter un chapeau vert », veut dire que sa compagne ou sa femme le trompe. L’expression viendrait des dynasties Yuan et Ming, où les hommes des familles de musiciennes et de courtisanes devaient porter un bonnet vert.',
      'Résultat : un homme ne portera presque jamais de chapeau ou de casquette verts, et en offrir un est une maladresse garantie, même si l’intention est innocente.',
    ],
    conseil: 'Pas de chapeau vert dans vos cadeaux ni dans votre valise : vous éviterez bien des sourires en coin.',
  },

  /* ---------- À table ---------- */
  {
    id: 'baguettesriz', group: 'table', kind: 't', hz: '筷子', py: 'kuai4 zi5', fr: 'Les baguettes plantées dans le riz',
    line: 'Le geste qui rappelle les offrandes aux morts',
    text: [
      'Planter ses baguettes debout dans un bol de riz est un vrai tabou : elles ressemblent alors aux bâtonnets d’encens que l’on plante dans le riz ou la cendre pour les défunts. C’est comme offrir son repas aux morts.',
      'D’autres gestes sont mal vus : taper sur son bol avec les baguettes (comme les mendiants autrefois), pointer quelqu’un avec, ou fouiller dans le plat commun pour choisir son morceau.',
    ],
    conseil: 'Entre deux bouchées, posez vos baguettes à plat sur le bol ou sur leur petit support.',
  },
  {
    id: 'poisson', group: 'table', kind: 'j', hz: '年年有余', py: 'nian2 nian2 you3 yu2', fr: 'Le poisson du Nouvel An',
    line: 'Pour avoir « du surplus chaque année »',
    sons: [['鱼', 'yu2', 'poisson'], ['余', 'yu2', 'surplus']],
    text: [
      'Le poisson (鱼) se prononce comme 余, « le surplus ». Au repas du réveillon, on sert donc un poisson entier en souhaitant 年年有余 : « que chaque année laisse du surplus ». On en garde souvent un morceau pour le lendemain, pour que l’abondance continue.',
      'Dans les régions de pêcheurs, on évite de retourner le poisson dans l’assiette pour atteindre l’autre côté : le geste évoque un bateau qui chavire. On retire plutôt l’arête centrale.',
    ],
    conseil: 'Si on vous sert la tête du poisson, c’est un honneur : vous êtes l’invité principal.',
  },
  {
    id: 'nouilleslongues', group: 'table', kind: 'j', hz: '长寿面', py: 'chang2 shou4 mian4', fr: 'Les nouilles de longue vie',
    line: 'Plus elles sont longues, plus la vie est longue',
    text: [
      'Le jour de son anniversaire, on mange un bol de « nouilles de longue vie » (长寿面). Leur longueur représente une longue vie : il ne faut surtout pas les couper, et l’idéal est de les aspirer sans les rompre.',
      'Pour les anniversaires des aînés, on offre aussi des pêches de longévité, de petits pains en forme de pêche, symbole des immortels.',
    ],
    conseil: 'Ne coupez jamais des nouilles avec vos baguettes ou un couteau, surtout lors d’un anniversaire.',
  },

  /* ---------- Le Nouvel An et le zodiaque ---------- */
  {
    id: 'fuenvers', group: 'fete', kind: 'j', hz: '福到了', py: 'fu2 dao4 le5', fr: 'Le 福 à l’envers',
    line: '« Le bonheur est renversé », donc « le bonheur est arrivé »',
    sons: [['倒', 'dao4', 'renversé'], ['到', 'dao4', 'arrivé']],
    text: [
      'Au Nouvel An, on colle sur les portes le caractère 福, « bonheur », souvent à l’envers. Pourquoi ? Parce que 福倒了 (« le bonheur est à l’envers ») se prononce comme 福到了, « le bonheur est arrivé ».',
      'Selon une légende, un domestique qui ne savait pas lire aurait collé un 福 à l’envers sur la porte d’un prince ; un serviteur habile sauva la situation en criant « le bonheur est arrivé ! ». Sur la porte d’entrée, on le colle souvent à l’endroit ; à l’envers, il va plutôt sur les portes intérieures, les coffres et les jarres.',
    ],
    conseil: 'Un 福 à l’envers n’est pas une erreur : vous pouvez dire en souriant 福到了 !',
  },
  {
    id: 'nouvelan', group: 'fete', kind: 't', hz: '岁岁平安', py: 'sui4 sui4 ping2 an1', fr: 'Les tabous du Nouvel An',
    line: 'Ne pas balayer la chance dehors',
    sons: [['碎', 'sui4', 'se briser'], ['岁', 'sui4', 'année']],
    text: [
      'Le premier jour de l’année, on ne balaie pas et on ne sort pas les poubelles : ce serait jeter la chance dehors. On évite aussi de se laver les cheveux : « cheveux » (fà) sonne presque comme « prospérer » (fā), et l’on laverait sa fortune. On ne prête pas d’argent, on ne prononce pas de mots de malheur et l’on évite les ciseaux.',
      'Si un bol se casse, on dit aussitôt 碎碎平安 : « brisé, brisé, paix ! », qui sonne comme 岁岁平安, « la paix année après année ». Un dicton plaisant affirme même que se couper les cheveux pendant le premier mois porte malheur… à son oncle maternel !',
    ],
    conseil: 'Si vous cassez quelque chose pendant les fêtes, dites 碎碎平安 : tout le monde sera rassuré.',
  },
  {
    id: 'benming', group: 'fete', kind: 't', hz: '本命年', py: 'ben3 ming4 nian2', fr: 'L’année de son signe',
    line: 'Tous les douze ans, une année à surveiller',
    text: [
      'Revenir à l’année de son signe du zodiaque, à 12, 24, 36 ou 48 ans, devrait être une fête. Pourtant, on dit que cette année, le 本命年, porte malheur : on y « offense Tai Sui », le dieu qui gouverne l’année.',
      'Pour se protéger, on porte du rouge pendant toute l’année : ceinture, chaussettes, sous-vêtements ou fil rouge au poignet, de préférence offerts par un proche.',
    ],
    conseil: 'Si un ami chinois vous offre des chaussettes rouges pour votre année, c’est une vraie marque d’affection.',
  },

  /* ---------- Présages et esprits ---------- */
  {
    id: 'miroir', group: 'signes', kind: 'jt', hz: '风水', py: 'feng1 shui3', fr: 'Le miroir et le fengshui',
    line: 'Bien placer les choses pour faire circuler la chance',
    text: [
      'Le fengshui (风水, « le vent et l’eau ») est l’art de placer une maison, un tombeau ou un meuble pour que l’énergie vitale, le qi, circule bien. On aime une maison adossée à une colline et tournée vers le sud et l’eau.',
      'Les miroirs y jouent un grand rôle : un miroir face au lit troublerait le sommeil et l’âme, et un miroir face à la porte d’entrée renverrait la chance dehors. À l’inverse, un petit miroir octogonal (八卦镜) accroché au-dessus de la porte repousse les mauvaises influences.',
    ],
    conseil: 'Dans un hôtel, un miroir couvert d’un tissu face au lit n’est pas un oubli : c’est le fengshui.',
  },
  {
    id: 'fantomes', group: 'signes', kind: 't', hz: '鬼月', py: 'gui3 yue4', fr: 'Le mois des fantômes',
    line: 'Le 7e mois lunaire, les portes des enfers s’ouvrent',
    text: [
      'Pendant le 7e mois du calendrier lunaire (en août ou septembre), on dit que les portes des enfers s’ouvrent et que les esprits errent parmi les vivants. Le 15e jour, la fête des fantômes (中元节), on brûle de faux billets et l’on dépose des offrandes pour les nourrir.',
      'Pendant ce mois, on évite de nager (les esprits de l’eau chercheraient un remplaçant), de sortir tard le soir, de siffler la nuit ou de se retourner quand on entend son nom. On ne se marie pas, et l’on déménage rarement.',
    ],
    conseil: 'Ne marchez pas sur les petits tas de cendres et d’offrandes au bord des trottoirs : ils sont destinés aux esprits.',
  },
  {
    id: 'pie', group: 'signes', kind: 'jt', hz: '喜鹊', py: 'xi3 que4', fr: 'La pie et le corbeau',
    line: 'L’oiseau de la joie et l’oiseau du malheur',
    text: [
      'La pie s’appelle 喜鹊, « l’oiseau de la joie ». L’entendre chanter devant sa maison annonce une bonne nouvelle ou la visite d’un invité. Ce sont aussi des pies qui forment chaque année un pont pour réunir le Bouvier et la Tisserande, les amoureux de la fête de Qixi.',
      'Le corbeau (乌鸦), lui, annonce le malheur. On traite de 乌鸦嘴, « bec de corbeau », quelqu’un qui prédit une catastrophe… surtout quand elle arrive vraiment.',
    ],
    conseil: 'Si vous dites « et s’il pleuvait ? » juste avant l’averse, on vous traitera gentiment de 乌鸦嘴.',
  },
  {
    id: 'paupiere', group: 'signes', kind: 'jt', hz: '眼皮跳', py: 'yan3 pi2 tiao4', fr: 'L’œil qui saute',
    line: 'À gauche la richesse, à droite les ennuis',
    text: [
      'Quand une paupière tressaute, les Chinois disent : 左眼跳财，右眼跳灾, « l’œil gauche qui saute annonce de l’argent, l’œil droit un malheur ». Dans certaines régions, c’est l’inverse pour les femmes !',
      'Pour conjurer le mauvais sort, on colle parfois un petit morceau de papier blanc sur la paupière qui tressaute.',
    ],
    conseil: 'Une petite phrase amusante à placer avec des amis : 左眼跳财 !',
  },
];

if (!isFr) {
  for (const g of SUP_GROUPS) g.fr = tx(g.fr);
  for (const s of SUPERSTITIONS) {
    for (const k of ['fr', 'line', 'conseil']) s[k] = tx(s[k]);
    s.text = s.text.map(p => tx(p));
    if (s.sons) for (const w of s.sons) w[2] = tx(w[2]);
  }
}
