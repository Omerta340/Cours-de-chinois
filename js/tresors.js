// Trésors à collectionner : trésors de la Chine, créatures légendaires et accessoires de Bao.
// Certains récompensent un vrai exploit, d'autres sont des trouvailles très rares (partie sans faute, coffre du jour).
// Images : art/tresors/ (dessins dans js/tresors-encre.js).
// Dans une autre langue, les textes sont remplacés par leur traduction (dictionnaires js/i18n/, voir js/i18n.js).
import { load, save } from './core.js';
import { tx, isFr } from './i18n.js';
import { unlockFacts, registerFact, onProgress, AVATARS, ownsAvatar } from './game.js';
import { fournisseurMascotte } from './art.js';
import { WORDS } from './data.js';

export const RARETES = {
  rare: { fr: 'Rare', hz: '珍' },
  epique: { fr: 'Épique', hz: '宝' },
  legendaire: { fr: 'Légendaire', hz: '圣' },
};
export const FAMILLES = {
  tresor: { fr: 'Trésors de la Chine', hz: '宝' },
  creature: { fr: 'Créatures légendaires', hz: '灵' },
  bao: { fr: 'Accessoires de Bao', hz: '饰' },
  skin: { fr: 'Skins légendaires', hz: '皮肤' },
};

// how : ['exploit', fait, nombre] ou ['trouvaille'] ; couche : où Bao porte l'accessoire
export const TRESORS = [
  { id: 'yuxi', fam: 'tresor', hz: '玉玺', py: 'yu4 xi3', fr: 'Le sceau impérial de jade', rar: 'legendaire', how: ['exploit', 'brevets', 16],
    text: 'Le premier empereur l’aurait fait tailler dans un jade légendaire. Il passa de dynastie en dynastie, comme la preuve du Mandat du Ciel.' },
  { id: 'qinghuaci', fam: 'tresor', hz: '青花瓷', py: 'qing1 hua1 ci2', fr: 'Le vase bleu et blanc', rar: 'epique', how: ['exploit', 'words', 200],
    text: 'La porcelaine de Jingdezhen, peinte au bleu de cobalt, fit sous les Ming la renommée de la Chine dans le monde entier.' },
  { id: 'tongjing', fam: 'tresor', hz: '铜镜', py: 'tong2 jing4', fr: 'Le miroir de bronze', rar: 'rare', how: ['trouvaille'],
    text: 'Avant le verre, on se mirait dans le bronze poli ; le dos des miroirs était orné de motifs porte-bonheur.' },
  { id: 'longzhu', fam: 'tresor', hz: '龙珠', py: 'long2 zhu1', fr: 'La perle du dragon', rar: 'legendaire', how: ['trouvaille'],
    text: 'Les dragons chinois jouent avec une perle de feu, symbole de sagesse et de prospérité. On dit qu’elle exauce les vœux.' },
  { id: 'tuanshan', fam: 'tresor', hz: '团扇', py: 'tuan2 shan4', fr: 'L’éventail de soie', rar: 'rare', how: ['trouvaille'],
    text: 'L’éventail rond en soie peinte, compagnon des lettrés et des poètes, orné de fleurs, d’oiseaux ou de paysages.' },
  { id: 'luopan', fam: 'tresor', hz: '罗盘', py: 'luo2 pan2', fr: 'La boussole du géomancien', rar: 'epique', how: ['exploit', 'scenes', 10],
    text: 'La boussole du fengshui, aux anneaux gravés, sert depuis des siècles à orienter les maisons en harmonie avec la nature.' },
  { id: 'matafeiyan', fam: 'tresor', hz: '马踏飞燕', py: 'ma3 ta4 fei1 yan4', fr: 'Le cheval volant', rar: 'epique', how: ['trouvaille'],
    text: 'Ce bronze des Han, découvert en 1969 dans le Gansu, montre un cheval si rapide qu’il prend appui sur une hirondelle en plein vol.' },
  { id: 'yuanbao', fam: 'tresor', hz: '元宝', py: 'yuan2 bao3', fr: 'Le lingot d’or', rar: 'rare', how: ['exploit', 'chests', 30],
    text: 'Ces lingots en forme de barque servaient de monnaie. Au Nouvel An, on en offre encore des copies pour souhaiter la richesse.' },

  { id: 'qinglong', fam: 'creature', hz: '青龙', py: 'qing1 long2', fr: 'Le dragon d’azur', rar: 'legendaire', how: ['exploit', 'streak', 100],
    text: 'Gardien de l’Est et du printemps, le premier des quatre animaux des points cardinaux.' },
  { id: 'baihu', fam: 'creature', hz: '白虎', py: 'bai2 hu3', fr: 'Le tigre blanc', rar: 'epique', how: ['exploit', 'streak', 30],
    text: 'Gardien de l’Ouest et de l’automne. Les rayures de son front dessinent le caractère 王, « roi ».' },
  { id: 'zhuque', fam: 'creature', hz: '朱雀', py: 'zhu1 que4', fr: 'L’oiseau vermillon', rar: 'epique', how: ['exploit', 'perfect', 50],
    text: 'Gardien du Sud et de l’été, oiseau de feu aux longues plumes rouges.' },
  { id: 'xuanwu', fam: 'creature', hz: '玄武', py: 'xuan2 wu3', fr: 'La tortue noire', rar: 'legendaire', how: ['exploit', 'words', 400],
    text: 'Gardien du Nord et de l’hiver : une tortue enlacée par un serpent, symbole de longévité.' },
  { id: 'qilin', fam: 'creature', hz: '麒麟', py: 'qi2 lin2', fr: 'Le qilin', rar: 'legendaire', how: ['trouvaille'],
    text: 'Animal de bon augure au corps couvert d’écailles. On racontait qu’il apparaissait à la naissance des sages, comme Confucius.' },
  { id: 'pixiu', fam: 'creature', hz: '貔貅', py: 'pi2 xiu1', fr: 'Le pixiu', rar: 'rare', how: ['trouvaille'],
    text: 'Lion ailé gardien des trésors : selon la tradition, il attire la richesse et ne la laisse jamais repartir.' },
  { id: 'jiuweihu', fam: 'creature', hz: '九尾狐', py: 'jiu3 wei3 hu2', fr: 'Le renard à neuf queues', rar: 'epique', how: ['trouvaille'],
    text: 'Créature du Classique des monts et des mers, tantôt porte-bonheur, tantôt esprit malicieux selon les récits.' },
  { id: 'fenghuang', fam: 'creature', hz: '凤凰', py: 'feng4 huang2', fr: 'Le phénix', rar: 'legendaire', how: ['exploit', 'garden', 37],
    text: 'Reine des oiseaux, symbole de paix et de vertu. On l’associe à l’impératrice, comme le dragon à l’empereur.' },

  { id: 'ruyi', fam: 'tresor', hz: '如意', py: 'ru2 yi4', fr: 'Le sceptre ruyi', rar: 'epique', how: ['exploit', 'stories', 20],
    text: 'Le sceptre « comme tu veux » : jade sculpté et soie rouge, offert pour souhaiter que tout se passe selon vos vœux.' },
  { id: 'gongdeng', fam: 'tresor', hz: '宫灯', py: 'gong1 deng1', fr: 'La lanterne de palais', rar: 'rare', how: ['trouvaille'],
    text: 'Les lanternes à six ou huit pans des palais impériaux, en bois précieux et soie peinte.' },
  { id: 'suanpan', fam: 'tresor', hz: '算盘', py: 'suan4 pan2', fr: 'Le boulier', rar: 'rare', how: ['exploit', 'words', 120],
    text: 'Avant les calculatrices, les marchands chinois comptaient à toute vitesse sur le suanpan, dont les boules glissent sur des tiges.' },
  { id: 'yinzhang', fam: 'tresor', hz: '印章', py: 'yin4 zhang1', fr: 'Le sceau de lettré', rar: 'epique', how: ['exploit', 'proverbes', 15],
    text: 'Les lettrés signaient leurs calligraphies d’un sceau rouge : leur nom gravé dans la pierre.' },
  { id: 'bagua', fam: 'tresor', hz: '八卦镜', py: 'ba1 gua4 jing4', fr: 'Le miroir bagua', rar: 'epique', how: ['trouvaille'],
    text: 'Accroché au-dessus d’une porte, il renvoie les mauvaises influences. Les huit trigrammes l’entourent.' },
  { id: 'jingtailan', fam: 'tresor', hz: '景泰蓝', py: 'jing3 tai4 lan2', fr: 'Le vase cloisonné', rar: 'epique', how: ['exploit', 'level', 20],
    text: 'Un émail bleu intense serti de fils d’or : l’art du cloisonné, né à Pékin sous les Ming.' },
  { id: 'wenfang', fam: 'tresor', hz: '文房四宝', py: 'wen2 fang2 si4 bao3', fr: 'Les quatre trésors du lettré', rar: 'legendaire', how: ['exploit', 'garden', 60],
    text: 'Pinceau, bâton d’encre, pierre à encre et papier : les quatre compagnons de l’étude et de la calligraphie.' },
  { id: 'yutu', fam: 'creature', hz: '玉兔', py: 'yu4 tu4', fr: 'Le lapin de jade', rar: 'epique', how: ['exploit', 'streak', 60],
    text: 'Sur la Lune, un lapin de jade pile l’élixir d’immortalité : on le voit dans les taches de la pleine lune.' },
  { id: 'jinchan', fam: 'creature', hz: '金蟾', py: 'jin1 chan2', fr: 'Le crapaud d’or', rar: 'rare', how: ['trouvaille'],
    text: 'Le crapaud à trois pattes tient une pièce dans la gueule : on le place face à la porte pour attirer la fortune.' },
  { id: 'hulu', fam: 'tresor', hz: '葫芦', py: 'hu2 lu5', fr: 'La gourde', rar: 'rare', how: ['exploit', 'chests', 15],
    text: 'La gourde porte-bonheur : son nom sonne comme « bénédiction » et on dit qu’elle protège la maison.' },
  { id: 'lingzhi', fam: 'tresor', hz: '灵芝', py: 'ling2 zhi1', fr: 'Le champignon d’immortalité', rar: 'epique', how: ['exploit', 'words', 500],
    text: 'Dans les légendes, qui mange du lingzhi gagne une très longue vie : c’est le champignon des immortels.' },

  { id: 'hutoumao', fam: 'bao', couche: 'dessus', hz: '虎头帽', py: 'hu3 tou2 mao4', fr: 'Le bonnet de tigre', rar: 'rare', how: ['trouvaille'],
    text: 'On le met aux petits enfants pour les protéger : le tigre chasse les mauvais esprits.' },
  { id: 'toujin', fam: 'bao', couche: 'dessus', hz: '头巾', py: 'tou2 jin1', fr: 'Le bandeau de kung-fu', rar: 'rare', how: ['exploit', 'level', 15],
    text: 'Le bandeau rouge des élèves de kung-fu, pour garder la concentration… et le style.' },
  { id: 'douli', fam: 'bao', couche: 'dessus', hz: '斗笠', py: 'dou3 li4', fr: 'Le chapeau de paille', rar: 'rare', how: ['trouvaille'],
    text: 'Le chapeau conique des paysans et des voyageurs, qui protège du soleil comme de la pluie.' },
  { id: 'meihuaguan', fam: 'bao', couche: 'dessus', hz: '梅花冠', py: 'mei2 hua1 guan1', fr: 'La couronne de prunier', rar: 'epique', how: ['exploit', 'proverbes', 30],
    text: 'Le prunier fleurit en plein hiver : il symbolise le courage et la persévérance.' },
  { id: 'rujin', fam: 'bao', couche: 'dessus', hz: '儒巾', py: 'ru2 jin1', fr: 'Le chapeau de lettré', rar: 'epique', how: ['exploit', 'level', 25],
    text: 'Le chapeau noir des lettrés, qui passaient les examens impériaux.' },
  { id: 'yanjing', fam: 'bao', couche: 'dessus', hz: '眼镜', py: 'yan3 jing4', fr: 'Les lunettes du sage', rar: 'rare', how: ['exploit', 'stories', 16],
    text: 'Pour lire les classiques jusque tard dans la nuit.' },
  { id: 'yun', fam: 'bao', couche: 'dessous', hz: '飞云', py: 'fei1 yun2', fr: 'Le petit nuage volant', rar: 'legendaire', how: ['trouvaille'],
    text: 'Un nuage porte-bonheur sur lequel Bao flotte doucement, comme les immortels des légendes.' },
  { id: 'jinguang', fam: 'bao', couche: 'dessous', hz: '金光', py: 'jin1 guang1', fr: 'L’aura dorée', rar: 'legendaire', how: ['exploit', 'fetes', 9],
    text: 'La lumière de la sagesse, pour celles et ceux qui ont vécu toutes les fêtes de l’année.' },
  { id: 'mianguan', fam: 'bao', couche: 'dessus', hz: '冕旒', py: 'mian3 liu2', fr: 'La couronne impériale', rar: 'epique', how: ['exploit', 'level', 35],
    text: 'Les empereurs portaient une couronne dont les pendentifs de jade leur rappelaient de ne pas tout voir et de ne pas tout croire.' },
  { id: 'wushamao', fam: 'bao', couche: 'dessus', hz: '乌纱帽', py: 'wu1 sha1 mao4', fr: 'Le chapeau de fonctionnaire', rar: 'rare', how: ['trouvaille'],
    text: 'Le chapeau noir aux deux ailes des mandarins : perdre son « chapeau de gaze noire », c’était perdre son poste.' },
  { id: 'guapimao', fam: 'bao', couche: 'dessus', hz: '瓜皮帽', py: 'gua1 pi2 mao4', fr: 'Le bonnet du nouvel an', rar: 'rare', how: ['exploit', 'streak', 7],
    text: 'Le petit bonnet rond « en peau de melon », orné d’un pompon rouge porte-bonheur.' },
  { id: 'zhusun', fam: 'bao', couche: 'dessus', hz: '竹笋', py: 'zhu2 sun3', fr: 'Les pousses de bambou', rar: 'rare', how: ['exploit', 'words', 100],
    text: 'Le repas préféré du panda : le bambou pousse parfois de presque un mètre par jour.' },
  { id: 'weijin', fam: 'bao', couche: 'cou', hz: '围巾', py: 'wei2 jin1', fr: 'L’écharpe rouge', rar: 'rare', how: ['exploit', 'streak', 14],
    text: 'Le rouge est la couleur de la chance : une écharpe pour affronter l’hiver, la série et la neige.' },
  { id: 'changmingsuo', fam: 'bao', couche: 'cou', hz: '长命锁', py: 'chang2 ming4 suo3', fr: 'Le cadenas de longue vie', rar: 'epique', how: ['exploit', 'chests', 20],
    text: 'On l’offre aux bébés pour « verrouiller » leur longue vie et les protéger des mauvais esprits.' },
  { id: 'yupei', fam: 'bao', couche: 'cou', hz: '玉佩', py: 'yu4 pei4', fr: 'Le pendentif de jade', rar: 'epique', how: ['trouvaille'],
    text: 'Le jade symbolise la pureté et la vertu : les lettrés en portaient à la ceinture, et son tintement rythmait leur pas.' },
  { id: 'lingdang', fam: 'bao', couche: 'cou', hz: '铃铛', py: 'ling2 dang1', fr: 'La clochette', rar: 'rare', how: ['exploit', 'perfect', 10],
    text: 'Un petit grelot sur un ruban rouge : on l’entend avant de voir Bao arriver.' },
  { id: 'denglong', fam: 'bao', couche: 'cote', hz: '灯笼', py: 'deng1 long5', fr: 'Les lanternes flottantes', rar: 'rare', how: ['exploit', 'fetes', 5],
    text: 'Pour la fête des Lanternes, on les allume et on les laisse flotter dans la nuit.' },
  { id: 'hudie', fam: 'bao', couche: 'cote', hz: '蝴蝶', py: 'hu2 die2', fr: 'Les papillons', rar: 'rare', how: ['trouvaille'],
    text: 'Un papillon est un symbole d’amour et de liberté, et son nom sonne comme « 80 ans » : longue vie !' },
  { id: 'huaban', fam: 'bao', couche: 'cote', hz: '花瓣', py: 'hua1 ban4', fr: 'La pluie de pétales', rar: 'epique', how: ['exploit', 'garden', 40],
    text: 'Au printemps, les cerisiers perdent leurs pétales comme une neige rose : on s’assoit dessous pour les regarder tomber.' },
  { id: 'tianxue', fam: 'bao', couche: 'cote', hz: '雪花', py: 'xue3 hua1', fr: 'Les flocons de neige', rar: 'epique', how: ['exploit', 'proverbes', 15],
    text: 'Il tombe à peine quelques jours de neige dans le sud, mais au nord, elle recouvre les toits des palais.' },
  { id: 'pijian', fam: 'bao', couche: 'dessous', hz: '披风', py: 'pi1 feng1', fr: 'La cape rouge', rar: 'epique', how: ['exploit', 'words', 300],
    text: 'La cape des généraux et des héros de l’opéra, qui flotte au vent pendant les combats.' },
  { id: 'lianhua', fam: 'bao', couche: 'dessous', hz: '莲花座', py: 'lian2 hua1 zuo4', fr: 'Le trône de lotus', rar: 'legendaire', how: ['exploit', 'garden', 68],
    text: 'Le lotus sort pur de la boue : c’est le siège des sages et des bouddhas.' },
  { id: 'taiji', fam: 'bao', couche: 'dessous', hz: '八卦', py: 'ba1 gua4', fr: 'Le disque des trigrammes', rar: 'legendaire', how: ['exploit', 'words', 1000],
    text: 'Les huit trigrammes du Livre des mutations, trois traits pleins ou brisés, décrivent tout ce qui change.' },
  { id: 'zhulin', fam: 'bao', couche: 'dessous', hz: '竹林', py: 'zhu2 lin2', fr: 'La forêt de bambou', rar: 'epique', how: ['trouvaille'],
    text: 'Les sages aimaient s’y retirer : le bambou plie sous le vent sans jamais se rompre.' },

  { id: 'skin-rat', fam: 'skin', animal: 'rat', hz: '月鼠', py: 'yue4 shu3', fr: 'Le rat de lune', rar: 'legendaire', how: ['exploit', 'proverbes', 40],
    text: 'Dit-on, le rat veille sur la lune. Son manteau d’argent brille comme le croissant que les lettrés admiraient à la fête de la mi-automne.' },
  { id: 'skin-boeuf', fam: 'skin', animal: 'boeuf', hz: '星牛', py: 'xing1 niu2', fr: 'Le bœuf des étoiles', rar: 'legendaire', how: ['exploit', 'traced', 300],
    text: 'Dans la légende de Qixi, le bouvier garde un bœuf fidèle. Ce bœuf a la robe de la nuit et une constellation sur le front.' },
  { id: 'skin-tigre', fam: 'skin', animal: 'tigre', hz: '霜虎', py: 'shuang1 hu3', fr: 'Le tigre de givre', rar: 'legendaire', how: ['exploit', 'streak', 60],
    text: 'Un tigre blanc comme la neige, rayé de bleu de nuit. Le 王 de son front, « roi », est brodé en fil d’or.' },
  { id: 'skin-lapin', fam: 'skin', animal: 'lapin', hz: '玉兔', py: 'yu4 tu4', fr: 'Le lapin de jade', rar: 'legendaire', how: ['exploit', 'tasted', 36],
    text: 'Sur la lune, un lapin de jade broie l’élixir d’immortalité. Il se tient devant l’astre, une feuille de jade sur le front.' },
  { id: 'skin-dragon', fam: 'skin', animal: 'dragon', hz: '御龙', py: 'yu4 long2', fr: 'Le dragon impérial', rar: 'legendaire', how: ['exploit', 'words', 1000],
    text: 'Rouge et or, les couleurs de l’empereur : bois de cerf, moustaches dorées et perle de feu, tel un dragon de la cour.' },
  { id: 'skin-serpent', fam: 'skin', animal: 'serpent', hz: '翠蛇', py: 'cui4 she2', fr: 'Le serpent d’émeraude', rar: 'legendaire', how: ['exploit', 'perfect', 100],
    text: 'Dans la légende du serpent blanc, la sagesse prend la forme d’un serpent. Ses écailles de perle sont ornées d’émeraudes.' },
  { id: 'skin-cheval', fam: 'skin', animal: 'cheval', hz: '天马', py: 'tian1 ma3', fr: 'Le cheval céleste', rar: 'legendaire', how: ['exploit', 'tones', 800],
    text: 'Les empereurs Han rêvaient de chevaux célestes, rapides comme le vent. Celui-ci a des ailes et une crinière de feu doré.' },
  { id: 'skin-chevre', fam: 'skin', animal: 'chevre', hz: '云羊', py: 'yun2 yang2', fr: 'La chèvre des nuages', rar: 'legendaire', how: ['exploit', 'fetes', 9],
    text: 'Une chèvre à la laine de nuage et aux cornes d’or, parmi les fleurs de pêcher : douceur et bon augure.' },
  { id: 'skin-singe', fam: 'skin', animal: 'singe', hz: '美猴王', py: 'mei3 hou2 wang2', fr: 'Le roi des singes', rar: 'legendaire', how: ['exploit', 'perfect', 200],
    text: 'Sun Wukong, héros du Voyage en Occident : couronne aux plumes de faisan, armure dorée et bâton qui grandit à volonté.' },
  { id: 'skin-coq', fam: 'skin', animal: 'coq', hz: '金鸡', py: 'jin1 ji1', fr: 'Le coq d’or', rar: 'legendaire', how: ['exploit', 'level', 45],
    text: 'Le coq annonce l’aube et chasse les mauvais esprits. Sa crête de flammes et sa queue de plumes de phénix éclairent le jour.' },
  { id: 'skin-chien', fam: 'skin', animal: 'chien', hz: '天狗', py: 'tian1 gou3', fr: 'Le chien céleste', rar: 'legendaire', how: ['exploit', 'scenes', 10],
    text: 'Dans les légendes, le chien céleste avale la lune lors des éclipses. Il porte un pelage de nuit et une étoile d’argent.' },
  { id: 'skin-cochon', fam: 'skin', animal: 'cochon', hz: '财猪', py: 'cai2 zhu1', fr: 'Le cochon de fortune', rar: 'legendaire', how: ['exploit', 'chests', 100],
    text: 'Un lingot d’or sur la tête, des pièces tout autour : le cochon rond et content est un porte-bonheur de prospérité.' },
];
if (!isFr) {
  for (const r of Object.values(RARETES)) r.fr = tx(r.fr);
  for (const f of Object.values(FAMILLES)) f.fr = tx(f.fr);
  for (const t of TRESORS) { t.fr = tx(t.fr); t.text = tx(t.text); }
}
export const tresorOf = id => TRESORS.find(t => t.id === id);

/* ---------- Ce qu'on possède ---------- */

const owned = () => load('tresors', {});
export const ownsTresor = id => !!owned()[id];
export const tresorCount = () => TRESORS.filter(t => ownsTresor(t.id)).length;

// Objet exposé sur la carte de lettré (visible par les amis)
export const favTresor = () => { const f = load('tresorFav', null); return f && ownsTresor(f) ? f : null; };
export const setFavTresor = id => save('tresorFav', id && ownsTresor(id) ? id : null);

// Accessoires portés par Bao : un par couche (derrière, cou, côté, tête)
export const COUCHES = ['dessous', 'cou', 'cote', 'dessus'];
export function baoTenue() {
  const t = load('baoTenue', {});
  return Object.fromEntries(COUCHES.map(c => [c, t[c] && ownsTresor(t[c]) ? t[c] : null]));
}
export function toggleBaoTenue(id) {
  const it = tresorOf(id);
  if (!it || it.fam !== 'bao' || !ownsTresor(id)) return;
  const t = baoTenue();
  t[it.couche] = t[it.couche] === id ? null : id;
  save('baoTenue', t);
}

// Poses de Bao, par état : en forme (ou un peu las), fatigué, endormi. Aucune pose choisie : il prend celle de son message ou de l'heure
export const POSES_GROUPES = {
  forme: [['forme', 'En forme'], ['salut', 'Il salue'], ['fete', 'Fête'], ['etude', 'Lecture'], ['kungfu', 'Kung-fu'], ['pense', 'Réflexion']],
  fatigue: [['fatigue', 'Bâillement'], ['bailleur', 'Étirement'], ['somnole', 'Il somnole']],
  epuise: [['epuise', 'Affaissé'], ['affale', 'Tête baissée'], ['eventail', 'Il s’évente'], ['ame', 'Son âme s’envole']],
  dort: [['dort', 'Méditation'], ['ronfle', 'Il ronfle'], ['accoude', 'Tête sur la main']],
};
export const groupeDePose = id => ({ forme: 'forme', las: 'forme', fatigue: 'fatigue', epuise: 'epuise', dort: 'dort' }[id] || (Object.keys(POSES_GROUPES).find(g => POSES_GROUPES[g].some(([p]) => p === id)) || null));
const CLE_POSE = { forme: 'baoPose', fatigue: 'baoPoseFatigue', epuise: 'baoPoseEpuise', dort: 'baoPoseDort' };
export function baoPoseChoisie(g = 'forme') { const p = load(CLE_POSE[g], null); return POSES_GROUPES[g].some(([id]) => id === p) ? p : null; }
export const setBaoPose = (id, g = 'forme') => save(CLE_POSE[g], POSES_GROUPES[g].some(([p]) => p === id) ? id : null);

// Mascotte : Bao, ou l'un des 12 animaux du zodiaque, débloqué en achetant l'image de profil du même nom
export const ANIMAUX = AVATARS.filter(a => a.zodiac);
export const mascotteValide = id => ANIMAUX.some(a => a.id === String(id).replace(/-legende$/, ''));
export const mascotteChoisie = () => { const m = load('mascotte', 'bao'); return mascotteValide(m) && ownsAvatar(m) ? m : 'bao'; };
// Le skin légendaire d'un animal : gagné par un exploit (TRESORS, famille « skin »), puis choisi dans la garde-robe
export const skinPossede = a => ownsTresor(`skin-${a}`);
export const skinPorte = a => !!load('skinOn', {})[a] && skinPossede(a);
export const setSkin = (a, on) => save('skinOn', { ...load('skinOn', {}), [a]: !!on && skinPossede(a) });
// L'image utilisée : « tigre », ou « tigre-legende » avec son skin
export const mascotteArt = () => { const m = mascotteChoisie(); return m !== 'bao' && skinPorte(m) ? `${m}-legende` : m; };
export const setMascotte = id => save('mascotte', id !== 'bao' && mascotteValide(id) && ownsAvatar(id) ? id : 'bao');
fournisseurMascotte(mascotteArt);
// Les mascottes débloquées depuis la dernière révélation (la première fois, on note celles qu'on a déjà, sans animation)
export function takeNewMascottes() {
  const has = ANIMAUX.filter(a => ownsAvatar(a.id)), vues = load('mascotteVues', null);
  save('mascotteVues', has.map(a => a.id));
  return vues ? has.filter(a => !vues.includes(a.id)) : [];
}

/* ---------- Exploits ---------- */

// Chiffres en plus de ceux du jeu
registerFact('proverbes', () => load('proverbes', []).length);

const target = how => (how[2] === 'tous' ? WORDS.length : how[2]);
export const exploitProgress = (it, f = unlockFacts()) => [Math.min(f[it.how[1]] || 0, target(it.how)), target(it.how)];
const EXPLOIT_FR = {
  brevets: n => tx('obtenez les {n} brevets', { n }),
  words: n => tx('maîtrisez {n} mots', { n }),
  scenes: n => tx('réussissez les {n} scènes du jeu de rôle', { n }),
  chests: n => tx('ouvrez {n} coffres du jour', { n }),
  streak: n => tx('faites une série de {n} jours', { n }),
  perfect: n => tx('terminez {n} parties sans faute', { n }),
  garden: n => tx('plantez les {n} éléments du jardin', { n }),
  level: n => tx('atteignez le niveau {n}', { n }),
  proverbes: n => tx('rassemblez {n} proverbes dans votre recueil', { n }),
  stories: n => tx('lisez les {n} histoires', { n }),
  fetes: n => tx('vivez les {n} fêtes chinoises', { n }),
  traced: n => tx('tracez {n} caractères', { n }),
  tones: n => tx('réussissez {n} exercices de tons', { n }),
  tasted: n => tx('goûtez {n} plats chinois', { n }),
};
export const howText = it => (it.how[0] === 'exploit'
  ? tx('Exploit : {quoi}', { quoi: EXPLOIT_FR[it.how[1]](target(it.how)) })
  : tx('Trouvaille très rare : on la découvre par chance après une partie sans faute ou dans le coffre du jour'));

function grant(id, why) {
  const o = owned();
  if (o[id]) return false;
  o[id] = Date.now();
  save('tresors', o);
  const q = load('tresorsNew', []);
  q.push([id, why]);
  save('tresorsNew', q);
  return true;
}

// Les exploits sont vérifiés à chaque progrès
function checkExploits() {
  const f = unlockFacts();
  TRESORS.forEach(it => {
    if (it.how[0] === 'exploit' && !ownsTresor(it.id) && (f[it.how[1]] || 0) >= target(it.how)) grant(it.id, 'exploit');
  });
}
onProgress(checkExploits);
export { checkExploits };

/* ---------- Trouvailles ---------- */

const CHANCE = { parfait: 0.05, coffre: 0.06 };
const POIDS = { rare: 6, epique: 3, legendaire: 1 };

// Après une partie sans faute ou en ouvrant le coffre : une petite chance de trouvaille
export function rollTrouvaille(source) {
  const pool = TRESORS.filter(t => t.how[0] === 'trouvaille' && !ownsTresor(t.id));
  if (!pool.length || Math.random() >= (CHANCE[source] || 0)) return null;
  let r = Math.random() * pool.reduce((s, t) => s + POIDS[t.rar], 0);
  const it = pool.find(t => (r -= POIDS[t.rar]) < 0) || pool[0];
  grant(it.id, 'trouvaille');
  return it;
}

// Les nouvelles découvertes à montrer (révélation animée)
export function takeNewTresors() {
  const q = load('tresorsNew', []);
  save('tresorsNew', []);
  return q.map(([id, why]) => [tresorOf(id), why]).filter(([it]) => it);
}
