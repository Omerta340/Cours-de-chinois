// Le jeu : expérience, niveaux, grades impériaux, pièces, badges, défis du jour, boutique.
import { WORDS, LESSONS, ROUTE, STORIES } from './data.js';
import { load, save, esc, hz, showHz, pinyinHTML, openSheet, rerender, settings, toast, $, icon, art, hooks } from './core.js';
import { today, streak, isMastered, isLessonDone, todayCount, logActivity, logTone, dayKept, protectDay, goalReached } from './store.js';
import { baoFete, baoCel } from './bao-fin.js';
import { sfx, buzz, confetti, firecrackers, dragonFlight, victory, danseLion, scene } from './fx.js';
import { SITUATIONS } from './voyage.js';
import { SCENES } from './scenes.js';
import { PLATS } from './cuisine.js';
import { asleep, spendEnergy, addEnergy, COSTS, SNACKS } from './energie.js';
import { tx } from './i18n.js';

/* ---------- Données du jeu ---------- */

// Grades des examens impériaux (niveau minimum)
export const GRADES = [
  { lv: 1, hz: '童生', py: 'tong2 sheng1', fr: tx('Candidat'), desc: tx('Vous préparez les examens, pinceau à la main.') },
  { lv: 5, hz: '秀才', py: 'xiu4 cai5', fr: tx('Bachelier'), desc: tx('Reçu à l’examen du district.') },
  { lv: 10, hz: '举人', py: 'ju3 ren2', fr: tx('Licencié'), desc: tx('Reçu à l’examen de la province.') },
  { lv: 15, hz: '贡士', py: 'gong4 shi4', fr: tx('Lauréat'), desc: tx('Reçu à l’examen de la capitale.') },
  { lv: 20, hz: '进士', py: 'jin4 shi4', fr: tx('Docteur'), desc: tx('Reçu à l’examen du palais impérial.') },
  { lv: 25, hz: '探花', py: 'tan4 hua1', fr: tx('Troisième du palais'), desc: tx('Troisième du concours, devant l’empereur.') },
  { lv: 30, hz: '榜眼', py: 'bang3 yan3', fr: tx('Deuxième du palais'), desc: tx('Deuxième de tout l’empire.') },
  { lv: 35, hz: '状元', py: 'zhuang4 yuan5', fr: tx('Premier du palais'), desc: tx('Le premier de tout l’empire !') },
  { lv: 40, hz: '翰林', py: 'han4 lin2', fr: tx('Académicien'), desc: tx('Membre de la prestigieuse Académie Hanlin.') },
  { lv: 50, hz: '大学士', py: 'da4 xue2 shi4', fr: tx('Grand Secrétaire'), desc: tx('Conseiller suprême de l’empereur.') },
];

// Difficultés des quiz
export const DIFFICULTIES = [
  { id: 'facile', name: tx('Facile'), zh: '易', mult: 1, desc: tx('Pinyin, 3 choix bien différents, indices') },
  { id: 'normal', name: tx('Normal'), zh: '中', mult: 1.5, desc: tx('Pinyin, 4 choix, indices') },
  { id: 'difficile', name: tx('Difficile'), zh: '难', mult: 2, desc: tx('Sans pinyin (indice possible)') },
  { id: 'expert', name: tx('Expert'), zh: '龙', mult: 3, desc: tx('Sans pinyin, 10 s, 3 vies') },
];
export const difficultyOf = id => DIFFICULTIES.find(d => d.id === id) || DIFFICULTIES[1];

// Badges : [id, caractère, nom, condition]
export const BADGES = [
  ['first', '始', tx('Premier pas'), tx('Donner une première bonne réponse')],
  ['lesson', '课', tx('Premier cours'), tx('Terminer une unité de la série')],
  ['allLessons', '全', tx('Lettré accompli'), tx('Terminer les 16 unités de la route')],
  ['streak3', '三', tx('Trois jours'), tx('Série de 3 jours')],
  ['streak7', '周', tx('Une semaine'), tx('Série de 7 jours')],
  ['streak30', '月', tx('Un mois'), tx('Série de 30 jours')],
  ['words50', '词', tx('Vocabulaire'), tx('Maîtriser 50 mots')],
  ['words150', '博', tx('Érudit'), tx('Maîtriser 150 mots')],
  ['words300', '圣', tx('Sage'), tx('Maîtriser 300 mots')],
  ['perfect', '完', tx('Sans faute'), tx('Finir une partie ou un entraînement sans erreur')],
  ['expert', '龙', tx('Cœur de dragon'), tx('Finir un entraînement Expert sans erreur')],
  ['ear', '耳', tx('Oreille d’or'), tx('Reconnaître 50 tons à l’oreille')],
  ['brush', '笔', tx('Calligraphe'), tx('Tracer 10 caractères')],
  ['combo', '连', tx('Enchaînement'), tx('Faire un combo de 10')],
  ['voice', '声', tx('Belle voix'), tx('Réussir 20 prononciations')],
  ['shop', '钱', tx('Marchand'), tx('Faire un premier achat')],
  ['grade', '秀', tx('Bachelier'), tx('Atteindre le grade 秀才 (niveau 5)')],
  ['jeux', '戏', tx('Joueur'), tx('Essayer 4 mini-jeux')],
  ['brevet', '证', tx('Diplômé'), tx('Obtenir un premier brevet')],
  ['brevets5', '典', tx('Collectionneur'), tx('Obtenir 5 brevets')],
  ['palais', '殿', tx('Lauréat du palais'), tx('Réussir l’examen du palais')],
  ['centurion', '百', tx('Centurion'), tx('Donner 100 bonnes réponses')],
  ['oreille200', '调', tx('Oreille parfaite'), tx('Reconnaître 200 tons')],
  ['streak14', '半', tx('Deux semaines'), tx('Série de 14 jours')],
  ['conteur', '故', tx('Conteur'), tx('Lire 8 histoires')],
  ['sansfaute5', '满', tx('Cinq sans faute'), tx('Finir 5 séries d’exercices sans aucune erreur')],
  ['voyage', '旅', tx('Grand voyageur'), tx('Terminer 8 étapes du voyage')],
  ['chasseur', '宝', tx('Chasseur de trésors'), tx('Ouvrir 7 coffres du jour')],
  ['festival', '节', tx('Festivalier'), tx('Participer à une fête chinoise')],
  ['acteur', '演', tx('Premier rôle'), tx('Réussir une scène du jeu de rôle')],
  ['journee', '游', tx('Une journée en Chine'), tx('Réussir toutes les scènes du jeu de rôle')],
  ['rouleau', '卷', tx('Premier rouleau'), tx('Encadrer une calligraphie en rouleau')],
  ['shenpin', '神', tx('Œuvre divine'), tx('Obtenir 神品 au pinceau')],
  ['jardin10', '园', tx('Main verte'), tx('Planter 10 éléments dans le jardin')],
  ['jardin', '景', tx('Jardin complet'), tx('Compléter le jardin du lettré')],
  ['ami', '友', tx('Premier ami'), tx('Ajouter un ami')],
  ['amis10', '朋', tx('Cercle d’amis'), tx('Avoir 10 amis')],
  ['fetes3', '庆', tx('Amoureux des fêtes'), tx('Terminer 3 événements de fête')],
  ['fetes9', '岁', tx('Une année de fêtes'), tx('Terminer les 9 fêtes chinoises')],
  ['signe', '肖', tx('Mon signe'), tx('Découvrir son signe chinois')],
  ['niveau10', '举', tx('Licencié'), tx('Atteindre le grade 举人 (niveau 10)')],
  ['niveau20', '进', tx('Docteur'), tx('Atteindre le grade 进士 (niveau 20)')],
  ['gourmet', '食', tx('Fin gourmet'), tx('Goûter tous les plats de la cuisine chinoise')],
];

// Boutique : couleurs de l'app
// Images de profil (achetées dans la boutique ; les 3 premières sont offertes)
export const AVATARS = [
  { id: 'panda', hz: '熊猫', py: 'xiong2 mao1', fr: tx('Panda'), price: 0, bg: '#e6efe1' },
  { id: 'lanterne', hz: '灯笼', py: 'deng1 long5', fr: tx('Lanterne'), price: 0, bg: '#fbe1d6' },
  { id: 'bambou', hz: '竹子', py: 'zhu2 zi5', fr: tx('Bambou'), price: 0, bg: '#e1efd6' },
  { id: 'the', hz: '茶', py: 'cha2', fr: tx('Thé'), price: 80, bg: '#e9f0d8' },
  { id: 'raviolis', hz: '饺子', py: 'jiao3 zi5', fr: tx('Raviolis'), price: 100, bg: '#f6ecd6' },
  { id: 'gateau', hz: '月饼', py: 'yue4 bing3', fr: tx('Gâteau de lune'), price: 120, bg: '#f4e2c4' },
  { id: 'hongbao', hz: '红包', py: 'hong2 bao1', fr: tx('Enveloppe rouge'), price: 150, bg: '#fbd9d2' },
  { id: 'rat', hz: '鼠', py: 'shu3', fr: tx('Rat'), price: 120, bg: '#e7e4ef', zodiac: true },
  { id: 'boeuf', hz: '牛', py: 'niu2', fr: tx('Bœuf'), price: 120, bg: '#efe4d8', zodiac: true },
  { id: 'tigre', hz: '虎', py: 'hu3', fr: tx('Tigre'), price: 120, bg: '#fbe8cf', zodiac: true },
  { id: 'lapin', hz: '兔', py: 'tu4', fr: tx('Lapin'), price: 120, bg: '#f1e9f2', zodiac: true },
  { id: 'dragon', hz: '龙', py: 'long2', fr: tx('Dragon'), price: 250, bg: '#f9e7b8', zodiac: true },
  { id: 'serpent', hz: '蛇', py: 'she2', fr: tx('Serpent'), price: 120, bg: '#e1efe3', zodiac: true },
  { id: 'cheval', hz: '马', py: 'ma3', fr: tx('Cheval'), price: 120, bg: '#f0e3d6', zodiac: true },
  { id: 'chevre', hz: '羊', py: 'yang2', fr: tx('Chèvre'), price: 120, bg: '#eef0e6', zodiac: true },
  { id: 'singe', hz: '猴', py: 'hou2', fr: tx('Singe'), price: 120, bg: '#f3e6d4', zodiac: true },
  { id: 'coq', hz: '鸡', py: 'ji1', fr: tx('Coq'), price: 120, bg: '#fbe0d6', zodiac: true },
  { id: 'chien', hz: '狗', py: 'gou3', fr: tx('Chien'), price: 120, bg: '#ece6dc', zodiac: true },
  { id: 'cochon', hz: '猪', py: 'zhu1', fr: tx('Cochon'), price: 120, bg: '#f9e0e6', zodiac: true },
  { id: 'palais', hz: '宫殿', py: 'gong1 dian4', fr: tx('Palais impérial'), price: 300, bg: '#f6dcc8' },
  { id: 'chrysantheme', hz: '菊花', py: 'ju2 hua1', fr: tx('Chrysanthème'), price: 90, bg: '#fbefd0' },
  { id: 'flocon', hz: '雪花', py: 'xue3 hua1', fr: tx('Flocon de neige'), price: 90, bg: '#e3eef8' },
  { id: 'saule', hz: '柳树', py: 'liu3 shu4', fr: tx('Saule'), price: 90, bg: '#e3f0dc' },
  { id: 'soleil', hz: '太阳', py: 'tai4 yang2', fr: tx('Soleil'), price: 110, bg: '#fdf0c8' },
  { id: 'lune', hz: '月亮', py: 'yue4 liang5', fr: tx('Lune'), price: 110, bg: '#e4e3f3' },
  { id: 'avion', hz: '飞机', py: 'fei1 ji1', fr: tx('Avion'), price: 140, bg: '#e1ecf6' },
  { id: 'taxi', hz: '出租车', py: 'chu1 zu1 che1', fr: tx('Taxi'), price: 140, bg: '#fdf3cf' },
  { id: 'valise', hz: '行李箱', py: 'xing2 li5 xiang1', fr: tx('Valise'), price: 140, bg: '#fbe1d6' },
  { id: 'mamie', hz: '奶奶', py: 'nai3 nai5', fr: tx('Mamie'), price: 160, bg: '#f6e2ea' },
  { id: 'marchand', hz: '老板', py: 'lao3 ban3', fr: tx('Le marchand'), price: 200, bg: '#e4efd8' },
  // Rares : seulement dans le coffre du jour
  { id: 'tetedragon', hz: '龙头', py: 'long2 tou2', fr: tx('Tête de dragon'), rare: 'coffre', bg: '#f3e3a8' },
  { id: 'prunier', hz: '梅花', py: 'mei2 hua1', fr: tx('Fleur de prunier'), rare: 'coffre', bg: '#fbe3ea' },
  { id: 'eventail', hz: '扇子', py: 'shan4 zi5', fr: tx('Éventail'), rare: 'coffre', bg: '#f2e4f6' },
  // Fêtes : à récupérer pendant les fêtes chinoises
  { id: 'petards', hz: '鞭炮', py: 'bian1 pao4', fr: tx('Pétards du Nouvel An'), rare: 'fete', bg: '#fbd6cf' },
  { id: 'lanternes', hz: '赏月', py: 'shang3 yue4', fr: tx('Contempler la lune'), rare: 'fete', bg: '#e6e4f3' },
  { id: 'bateau', hz: '龙舟', py: 'long2 zhou1', fr: tx('Bateau-dragon'), rare: 'fete', bg: '#dceee8' },
  { id: 'tangyuan', hz: '汤圆', py: 'tang1 yuan2', fr: tx('Boulettes de riz'), rare: 'fete', bg: '#fbe6ee' },
  { id: 'cerfvolant', hz: '风筝', py: 'feng1 zheng1', fr: tx('Cerf-volant'), rare: 'fete', bg: '#e3effa' },
  { id: 'voielactee', hz: '银河', py: 'yin2 he2', fr: tx('Voie lactée'), rare: 'fete', bg: '#e2e0f2' },
  { id: 'montagne', hz: '登高', py: 'deng1 gao1', fr: tx('Grimper en hauteur'), rare: 'fete', bg: '#e8ecdf' },
  { id: 'bonhomme', hz: '雪人', py: 'xue3 ren2', fr: tx('Bonhomme de neige'), rare: 'fete', bg: '#e6f0f6' },
  { id: 'labazhou', hz: '腊八粥', py: 'la4 ba1 zhou1', fr: tx('Bouillie de Laba'), rare: 'fete', bg: '#f3e6d6' },
  // Débloquées par la progression
  { id: 'dragonor', hz: '金龙', py: 'jin1 long2', fr: tx('Dragon d’or'), price: 0, bg: '#f9e7b8', unlock: { type: 'level', need: 20 } },
  { id: 'paon', hz: '孔雀', py: 'kong3 que4', fr: tx('Paon'), price: 0, bg: '#dff0ec', unlock: { type: 'brevets', need: 3 } },
  { id: 'tortue', hz: '龟', py: 'gui1', fr: tx('Tortue sacrée'), price: 0, bg: '#e4efe0', unlock: { type: 'streak', need: 14 } },
  { id: 'carpe', hz: '鱼', py: 'yu2', fr: tx('Poisson porte-bonheur'), price: 0, bg: '#dfeaf3', unlock: { type: 'words', need: 100 } },
  { id: 'lotus', hz: '莲花', py: 'lian2 hua1', fr: tx('Lotus'), price: 0, bg: '#f8e4ee', unlock: { type: 'lessons', need: 8 } },
  { id: 'baguettes', hz: '筷子', py: 'kuai4 zi5', fr: tx('Baguettes'), price: 0, bg: '#f3e8d8', unlock: { type: 'lessons', need: 3 } },
  { id: 'theiere', hz: '茶壶', py: 'cha2 hu2', fr: tx('Théière'), price: 0, bg: '#e6eedd', unlock: { type: 'streak', need: 3 } },
  { id: 'nouilles', hz: '面条', py: 'mian4 tiao2', fr: tx('Nouilles'), price: 0, bg: '#f7ead2', unlock: { type: 'words', need: 30 } },
  { id: 'mahjong', hz: '麻将', py: 'ma2 jiang4', fr: tx('Mahjong'), price: 0, bg: '#e4efe6', unlock: { type: 'games', need: 4 } },
  { id: 'opera', hz: '京剧', py: 'jing1 ju4', fr: tx('Opéra de Pékin'), price: 0, bg: '#f6dede', unlock: { type: 'scenes', need: 3 } },
  { id: 'lion', hz: '舞狮', py: 'wu3 shi1', fr: tx('Danse du lion'), price: 0, bg: '#fbe9cc', unlock: { type: 'friends', need: 3 } },
  { id: 'feuxartifice', hz: '烟花', py: 'yan1 hua1', fr: tx('Feux d’artifice'), price: 0, bg: '#e3e2f0', unlock: { type: 'fetes', need: 3 } },
  { id: 'pinceau', hz: '毛笔', py: 'mao2 bi3', fr: tx('Pinceau'), price: 0, bg: '#ece6dc', unlock: { type: 'scrolls', need: 3 } },
  { id: 'bubbletea', hz: '奶茶', py: 'nai3 cha2', fr: tx('Thé au lait'), price: 0, bg: '#f2e6da', unlock: { type: 'stories', need: 5 } },
  { id: 'boussole', hz: '指南针', py: 'zhi3 nan2 zhen1', fr: tx('Boussole'), price: 0, bg: '#e2ecf2', unlock: { type: 'lessons', need: 12 } },
  { id: 'peche', hz: '寿桃', py: 'shou4 tao2', fr: tx('Pêche de longévité'), price: 0, bg: '#fbe3d8', unlock: { type: 'streak', need: 30 } },
  { id: 'pleinelune', hz: '满月', py: 'man3 yue4', fr: tx('Pleine lune'), price: 0, bg: '#e9e7f3', unlock: { type: 'level', need: 30 } },
];
export const avatarOf = id => AVATARS.find(a => a.id === id) || AVATARS[0];

export const SKINS = [
  { id: 'vermillon', hz: '朱砂', fr: tx('Vermillon'), price: 0, color: '#c23b22' },
  { id: 'jade', hz: '翡翠', fr: tx('Jade'), price: 150, color: '#1f8a6a' },
  { id: 'porcelaine', hz: '青花', fr: tx('Porcelaine bleue'), price: 200, color: '#2b5aa8' },
  { id: 'encre', hz: '水墨', fr: tx('Encre de Chine'), price: 250, color: '#3a3633' },
  { id: 'pourpre', hz: '紫禁', fr: tx('Pourpre impérial'), price: 300, color: '#7a2e8c' },
  { id: 'or', hz: '黄金', fr: tx('Or impérial'), price: 400, color: '#b07d12' },
  { id: 'vertbambou', hz: '竹青', fr: tx('Vert bambou'), price: 0, color: '#4f7a3a', unlock: { type: 'lessons', need: 4 } },
  { id: 'nuit', hz: '星夜', fr: tx('Nuit étoilée'), price: 0, color: '#2c3e6b', unlock: { type: 'streak', need: 7 } },
  { id: 'lune', hz: '月白', fr: tx('Blanc lunaire'), price: 0, color: '#7d8aa3', unlock: { type: 'words', need: 50 } },
  { id: 'cerisier', hz: '樱粉', fr: tx('Rose cerisier'), price: 0, color: '#c8557a', unlock: { type: 'brevets', need: 1 } },
  { id: 'soie', hz: '丝绸', fr: tx('Rouge soie'), price: 120, color: '#a3172a' },
  { id: 'ocre', hz: '赭石', fr: tx('Ocre'), price: 0, color: '#a0592a', unlock: { type: 'scenes', need: 3 } },
  { id: 'turquoise', hz: '松石', fr: tx('Turquoise'), price: 0, color: '#11717e', unlock: { type: 'friends', need: 3 } },
  { id: 'prune', hz: '绛紫', fr: tx('Prune'), price: 0, color: '#7b3f61', unlock: { type: 'fetes', need: 2 } },
  { id: 'celadon', hz: '青瓷', fr: tx('Céladon'), price: 0, color: '#3a7366', unlock: { type: 'traced', need: 25 } },
  { id: 'brunthe', hz: '茶褐', fr: tx('Brun thé'), price: 0, color: '#7a5636', unlock: { type: 'level', need: 15 } },
  { id: 'olive', hz: '橄榄', fr: tx('Olive'), price: 140, color: '#66721e' },
  { id: 'ardoise', hz: '石青', fr: tx('Bleu ardoise'), price: 160, color: '#4b6070' },
  { id: 'paon', hz: '孔雀', fr: tx('Bleu paon'), price: 180, color: '#0e6d8f' },
  { id: 'indigo', hz: '靛青', fr: tx('Indigo'), price: 220, color: '#3b4a9c' },
  { id: 'pecher', hz: '桃红', fr: tx('Fleur de pêcher'), price: 220, color: '#c2306b' },
];

// Cadres autour de l'image de profil (boutique)
export const FRAMES = [
  { id: 'fil', hz: '红绳', py: 'hong2 sheng2', fr: tx('Fil rouge'), price: 100 },
  { id: 'or', hz: '金边', py: 'jin1 bian1', fr: tx('Bordure d’or'), price: 120 },
  { id: 'jade', hz: '玉环', py: 'yu4 huan2', fr: tx('Anneau de jade'), price: 150 },
  { id: 'nuages', hz: '祥云', py: 'xiang2 yun2', fr: tx('Nuages porte-bonheur'), price: 200 },
  { id: 'dragon', hz: '龙鳞', py: 'long2 lin2', fr: tx('Écailles de dragon'), price: 300 },
  { id: 'prunier', hz: '梅枝', py: 'mei2 zhi1', fr: tx('Branche de prunier'), price: 160 },
  { id: 'bambou', hz: '竹影', py: 'zhu2 ying3', fr: tx('Ombre de bambou'), price: 180 },
  { id: 'lotus', hz: '荷塘', py: 'he2 tang2', fr: tx('Étang de lotus'), price: 220 },
  { id: 'fenetre', hz: '花窗', py: 'hua1 chuang1', fr: tx('Fenêtre ajourée'), price: 260 },
  // Cadres prestigieux : gagnés par un exploit, avec une lueur animée
  { id: 'panlong', hz: '盘龙', py: 'pan2 long2', fr: tx('Dragon enroulé'), price: 0, rare: true, unlock: { type: 'lessons', need: 16 } },
  { id: 'fenghuang', hz: '丹凤', py: 'dan1 feng4', fr: tx('Phénix vermillon'), price: 0, rare: true, unlock: { type: 'streak', need: 60 } },
  { id: 'haishui', hz: '海水江崖', py: 'hai3 shui3|jiang1 ya2', fr: tx('Vagues et montagnes'), price: 0, rare: true, unlock: { type: 'words', need: 250 } },
];
export const frameOf = id => FRAMES.find(f => f.id === id);

// Musiques d'ambiance : le guzheng est offert, quatre s'achètent, quatre se gagnent par un exploit
export const MUSIQUES = [
  { id: 'guzheng', hz: '筝', py: 'zheng1', fr: tx('Le jardin du lettré'), price: 0 },
  { id: 'dizi', hz: '笛', py: 'di2', fr: tx('Brume sur la montagne'), price: 150 },
  { id: 'pluie', hz: '雨', py: 'yu3', fr: tx('Pluie sur les tuiles'), price: 200 },
  { id: 'lanternes', hz: '灯', py: 'deng1', fr: tx('Nuit des lanternes'), price: 250 },
  { id: 'pipa', hz: '琶', py: 'pa5', fr: tx('Pétales au vent'), price: 300 },
  { id: 'guqin', hz: '琴', py: 'qin2', fr: tx('Clair de lune'), price: 0, unlock: { type: 'streak', need: 7 } },
  { id: 'cloches', hz: '钟', py: 'zhong1', fr: tx('Le temple des nuages'), price: 0, unlock: { type: 'level', need: 10 } },
  { id: 'erhu', hz: '胡', py: 'hu2', fr: tx('Le vieux pont'), price: 0, unlock: { type: 'words', need: 150 } },
  { id: 'xun', hz: '埙', py: 'xun1', fr: tx('Vent des dunes'), price: 0, unlock: { type: 'garden', need: 12 } },
  { id: 'xiao', hz: '箫', py: 'xiao1', fr: tx('Forêt de bambous'), price: 350 },
  { id: 'sheng', hz: '笙', py: 'sheng1', fr: tx('Aube sur les rizières'), price: 400 },
  { id: 'yangqin', hz: '扬', py: 'yang2', fr: tx('Marché du matin'), price: 450 },
  { id: 'ruan', hz: '阮', py: 'ruan3', fr: tx('La maison de thé'), price: 500 },
  { id: 'hulusi', hz: '葫', py: 'hu2', fr: tx('Village au bord de l’eau'), price: 0, unlock: { type: 'lessons', need: 10 } },
  { id: 'qing', hz: '磬', py: 'qing4', fr: tx('Méditation au monastère'), price: 0, unlock: { type: 'streak', need: 21 } },
  { id: 'matouqin', hz: '马', py: 'ma3', fr: tx('Les grandes steppes'), price: 0, unlock: { type: 'level', need: 20 } },
  { id: 'xue', hz: '雪', py: 'xue3', fr: tx('Neige sur le lac'), price: 0, unlock: { type: 'words', need: 300 } },
];

// Objets utiles (boutique)
export const OBJETS = [
  { id: 'lanterne', art: 'lanterne', hz: '灯笼', py: 'deng1 long5', fr: tx('Lanterne de série'), price: 50, max: 2,
    desc: tx('Si vous oubliez un jour, elle s’allume à votre place : votre série de jours continue. On peut en garder 2.') },
  { id: 'encens', art: 'encens', hz: '香', py: 'xiang1', fr: tx('Bâton d’encens'), price: 60,
    desc: tx('Il s’allume dès l’achat : toute l’XP gagnée compte double pendant 30 minutes.') },
  { id: 'fudai', art: 'fudai', hz: '福袋', py: 'fu2 dai4', fr: tx('Sac surprise'), price: 100,
    desc: tx('Le sac porte-bonheur : une image, une couleur ou un cadre au hasard, parfois une image rare du coffre.') },
];

// Défis du jour possibles
const CHALLENGES = [
  { id: 'correct', target: 10, label: tx('Donner 10 bonnes réponses') },
  { id: 'tones', target: 8, label: tx('Reconnaître 8 tons à l’oreille') },
  { id: 'cards', target: 15, label: tx('Réviser 15 cartes') },
  { id: 'trace', target: 2, label: tx('Tracer 2 caractères') },
  { id: 'part', target: 2, label: tx('Terminer 2 parties de la série') },
  { id: 'combo', target: 6, label: tx('Faire un combo de 6') },
  { id: 'speak', target: 3, label: tx('Prononcer 3 mots') },
  { id: 'ordre', target: 3, label: tx('Remettre 3 phrases dans l’ordre') },
  { id: 'game', target: 1, label: tx('Jouer 1 mini-jeu') },
  { id: 'gourmet', target: 1, label: tx('Goûter ou cuisiner un plat') },
  { id: 'story', target: 1, label: tx('Lire une histoire') },
];

/* ---------- État ---------- */

// Titres de lettré : affichés sous le pseudo, débloqués par la progression
export const TITLES = [
  { id: 'tons', zh: '声调大师', fr: tx('Maître des tons'), unlock: { type: 'tones', need: 50 } },
  { id: 'calligraphe', zh: '书法家', fr: tx('Calligraphe'), unlock: { type: 'traced', need: 10 } },
  { id: 'assidu', zh: '勤学士', fr: tx('Lettré assidu'), unlock: { type: 'streak', need: 7 } },
  { id: 'erudit', zh: '博学君子', fr: tx('Érudit'), unlock: { type: 'words', need: 150 } },
  { id: 'joueur', zh: '游侠', fr: tx('Joueur'), unlock: { type: 'games', need: 4 } },
  { id: 'conteur', zh: '说书人', fr: tx('Conteur'), unlock: { type: 'stories', need: 8 } },
  { id: 'voyageur', zh: '远行客', fr: tx('Voyageur'), unlock: { type: 'lessons', need: 16 } },
  { id: 'laureat', zh: '文魁', fr: tx('Lauréat des brevets'), unlock: { type: 'brevets', need: 5 } },
  { id: 'vedette', zh: '名角', fr: tx('Vedette de la scène'), unlock: { type: 'scenes', need: 6 } },
  { id: 'moke', zh: '墨客', fr: tx('Lettré de l’encre'), unlock: { type: 'scrolls', need: 3 } },
  { id: 'zhiyin', zh: '知音', fr: tx('Ami fidèle'), unlock: { type: 'friends', need: 5 } },
  { id: 'festif', zh: '节庆达人', fr: tx('Expert des fêtes'), unlock: { type: 'fetes', need: 3 } },
  { id: 'jardinier', zh: '园丁', fr: tx('Jardinier'), unlock: { type: 'garden', need: 15 } },
  { id: 'meishijia', zh: '美食家', fr: tx('Gourmet'), unlock: { type: 'tasted', need: 12 } },
  { id: 'sage', zh: '圣贤', fr: tx('Sage'), unlock: { type: 'words', need: 300 } },
  { id: 'perseverant', zh: '持之以恒', fr: tx('Persévérant'), unlock: { type: 'streak', need: 30 } },
  { id: 'daru', zh: '大儒', fr: tx('Grand lettré'), unlock: { type: 'level', need: 30 } },
  { id: 'xinshou', zh: '新手上路', fr: tx('Nouveau voyageur'), unlock: { type: 'lessons', need: 2 } },
  { id: 'mingyan', zh: '好学生', fr: tx('Élève appliqué'), unlock: { type: 'words', need: 50 } },
  { id: 'tingli', zh: '顺风耳', fr: tx('Oreille de lièvre'), unlock: { type: 'tones', need: 200 } },
  { id: 'shufa2', zh: '笔走龙蛇', fr: tx('Pinceau agile'), unlock: { type: 'traced', need: 50 } },
  { id: 'baiwen', zh: '百战百胜', fr: tx('Champion'), unlock: { type: 'games', need: 6 } },
  { id: 'shuhai', zh: '书海遨游', fr: tx('Rat de bibliothèque'), unlock: { type: 'stories', need: 15 } },
  { id: 'yinshi', zh: '隐士', fr: tx('Sage ermite'), unlock: { type: 'streak', need: 60 } },
  { id: 'tiexin', zh: '铁杆', fr: tx('Fidèle indéfectible'), unlock: { type: 'streak', need: 100 } },
  { id: 'xingzhe', zh: '行者', fr: tx('Marcheur des routes'), unlock: { type: 'lessons', need: 20 } },
  { id: 'jiuyou', zh: '挚友', fr: tx('Cœur d’ami'), unlock: { type: 'friends', need: 10 } },
  { id: 'huajiang', zh: '花匠', fr: tx('Maître des fleurs'), unlock: { type: 'garden', need: 30 } },
  { id: 'yuanlin', zh: '园林大师', fr: tx('Maître des jardins'), unlock: { type: 'garden', need: 50 } },
  { id: 'yuanman', zh: '功德圆满', fr: tx('Jardin accompli'), unlock: { type: 'garden', need: 68 } },
  { id: 'chushi', zh: '大厨', fr: tx('Grand chef'), unlock: { type: 'tasted', need: 30 } },
  { id: 'xiju', zh: '戏骨', fr: tx('Étoile de l’opéra'), unlock: { type: 'scenes', need: 12 } },
  { id: 'shifu', zh: '师傅', fr: tx('Maître de kung-fu'), unlock: { type: 'level', need: 20 } },
  { id: 'zhuangyuan', zh: '状元', fr: tx('Premier au concours'), unlock: { type: 'brevets', need: 10 } },
  { id: 'chuanqi', zh: '传奇', fr: tx('Légende vivante'), unlock: { type: 'level', need: 40 } },
  { id: 'baizi', zh: '学富五车', fr: tx('Cinq charrettes de livres'), unlock: { type: 'words', need: 600 } },
  { id: 'tianxia', zh: '天下第一', fr: tx('Premier sous le ciel'), unlock: { type: 'words', need: 1000 } },
];

const g = {
  xp: 0, coins: 0, badges: {}, skins: ['vermillon'], skin: 'vermillon',
  counts: { correct: 0, tones: 0, traced: 0, spoken: 0, bestCombo: 0, purchases: 0 },
  daily: null, goalDay: null, profile: null, avatars: ['panda', 'lanterne', 'bambou'], brevets: {}, titles: {},
  items: {}, frames: [], frame: null,
  ...load('game', {}),
};
g.counts = { correct: 0, tones: 0, traced: 0, spoken: 0, bestCombo: 0, purchases: 0, ...g.counts };
const persist = () => {
  save('game', g);
  const n = document.getElementById('coins-n');
  if (n) n.textContent = g.coins;
};

/* ---------- Niveaux ---------- */

// XP pour passer du niveau lv au suivant (niveau 50 : environ 40 000 XP) ; k = 40 : l'ancienne courbe, plus raide
const stepXp = (lv, k = 30) => 100 + k * (lv - 1);

export function levelInfo(xp = g.xp, k = 30) {
  let lv = 1, base = 0;
  while (xp >= base + stepXp(lv, k)) { base += stepXp(lv, k); lv++; }
  return { lv, into: xp - base, need: stepXp(lv, k) };
}
export const gradeOf = lv => [...GRADES].reverse().find(gr => lv >= gr.lv);
export const nextGrade = lv => GRADES.find(gr => gr.lv > lv);
export const xp = () => g.xp;
export const coins = () => g.coins;
export const hasBadge = id => !!g.badges[id];
export const badgeCount = () => Object.keys(g.badges).length;

/* ---------- Défis du jour ---------- */

function seeded(n) { let x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); }

export function dailyChallenges() {
  const t = today();
  // (un défi qui n'existe plus, d'une ancienne version, fait retirer les défis du jour)
  if (!g.daily || g.daily.day !== t || g.daily.ids.some(id => !CHALLENGES.some(c => c.id === id))) {
    const pool = [...CHALLENGES];
    const picked = [];
    for (let i = 0; i < 3; i++) picked.push(pool.splice(Math.floor(seeded(t * 7 + i) * pool.length), 1)[0].id);
    g.daily = { day: t, ids: picked, prog: {}, done: {}, bonus: false };
    persist();
  }
  return g.daily.ids.map(id => {
    const c = CHALLENGES.find(x => x.id === id);
    return { ...c, prog: Math.min(g.daily.prog[id] || 0, c.target), done: !!g.daily.done[id] };
  });
}

export function progressChallenge(id, amount = 1, mode = 'add') {
  const list = dailyChallenges();
  const c = list.find(x => x.id === id);
  if (!c || c.done) return;
  const cur = g.daily.prog[id] || 0;
  g.daily.prog[id] = mode === 'max' ? Math.max(cur, amount) : cur + amount;
  if (g.daily.prog[id] >= c.target) {
    g.daily.done[id] = true;
    gain(40, 15, tx('Défi réussi : {defi}', { defi: c.label }));
    if (!g.daily.bonus && g.daily.ids.every(x => g.daily.done[x])) {
      g.daily.bonus = true;
      gain(50, 20, tx('Les 3 défis du jour sont réussis !'));
    }
  }
}

/* ---------- Gains et récompenses ---------- */

const queue = [];
let showing = false;

// Courbe adoucie : les niveaux gagnés d'un coup, sans jouer, sont récompensés une seule fois au lancement
{
  const was = g.lvSeen ?? levelInfo(g.xp, 40).lv, now = levelInfo().lv;
  if (now > was) {
    g.coins += 25 * (now - was);
    queue.push({ type: 'level', lv: now, newGrade: gradeOf(now) !== gradeOf(was) ? gradeOf(now) : null });
    setTimeout(flush, 1500);
  }
  if (g.lvSeen !== now) { g.lvSeen = now; persist(); }
}

// Vrai pendant les gains d'un jeu (mini-jeu, scène, duel) : eux seuls sont divisés par deux quand Bao dort
let playing = false;

function gain(x, c = Math.floor(x / 8), why = '') {
  // Bao dort : les jeux rapportent moitié moins d'XP et de pièces (apprendre n'est jamais freiné)
  if (playing && asleep()) { x /= 2; c = Math.floor(c / 2); why = why ? `${why} (${tx('Bao dort : gains ÷ 2')})` : tx('Bao dort : gains ÷ 2'); }
  // Encens allumé : XP double
  if (boostLeft()) { x *= 2; why = why ? `${why} · ${tx('encens : XP × 2')}` : tx('Encens : XP × 2'); }
  const before = levelInfo().lv;
  g.xp += Math.round(x);
  g.coins += c;
  persist();
  pop(`+${Math.round(x)} XP`, why);
  const after = levelInfo().lv;
  if (after > before) {
    g.coins += 25 * (after - before);
    g.lvSeen = after;
    persist();
    queue.push({ type: 'level', lv: after, newGrade: gradeOf(after) !== gradeOf(before) ? gradeOf(after) : null });
    flush();
  }
}

function unlock(id) {
  if (g.badges[id]) return;
  g.badges[id] = today();
  g.coins += 50;
  persist();
  queue.push({ type: 'badge', id });
  flush();
}

function checkBadges() {
  const c = g.counts;
  if (c.correct >= 1) unlock('first');
  if (LESSONS.some(l => isLessonDone(l.id))) unlock('lesson');
  if (ROUTE.every(l => isLessonDone(l.id))) unlock('allLessons');
  const s = streak();
  if (s >= 3) unlock('streak3');
  if (s >= 7) unlock('streak7');
  if (s >= 30) unlock('streak30');
  const m = WORDS.filter(isMastered).length;
  feteMots(m);
  if (m >= 50) unlock('words50');
  if (m >= 150) unlock('words150');
  if (m >= 300) unlock('words300');
  if (c.tones >= 50) unlock('ear');
  if (c.traced >= 10) unlock('brush');
  if (c.bestCombo >= 10) unlock('combo');
  if (c.spoken >= 20) unlock('voice');
  if (c.purchases >= 1) unlock('shop');
  if (levelInfo().lv >= 5) unlock('grade');
  if (Object.keys(c.games || {}).length >= 4) unlock('jeux');
  const nb = Object.keys(g.brevets).filter(k => !k.startsWith('exam-')).length;
  if (nb >= 1) unlock('brevet');
  if (nb >= 5) unlock('brevets5');
  if (g.brevets['exam-palais']) unlock('palais');
  if (c.correct >= 100) unlock('centurion');
  if (c.tones >= 200) unlock('oreille200');
  if (s >= 14) unlock('streak14');
  if (unlockFacts().stories >= 8) unlock('conteur');
  if ((c.perfect || 0) >= 5) unlock('sansfaute5');
  if (unlockFacts().lessons >= 8) unlock('voyage');
  if ((c.chests || 0) >= 7) unlock('chasseur');
  if (Object.keys(g.festivals || {}).length >= 1) unlock('festival');
  const f = unlockFacts();
  if (f.scenes >= 1) unlock('acteur');
  if (f.scenes >= SCENES.length) unlock('journee');
  if (f.scrolls >= 1) unlock('rouleau');
  if (f.garden >= 10) unlock('jardin10');
  if (f.friends >= 1) unlock('ami');
  if (f.friends >= 10) unlock('amis10');
  if (f.fetes >= 3) unlock('fetes3');
  if (new Set(Object.keys(g.festivals || {}).map(k => k.split('-')[0])).size >= 9) unlock('fetes9');
  if (load('zodiac', null)) unlock('signe');
  if (f.level >= 10) unlock('niveau10');
  if (f.level >= 20) unlock('niveau20');
  if (load('gourmet', []).length >= PLATS.length) unlock('gourmet');
  progressUnlocks();
  checkTrophies();
  checks.forEach(fn => fn());
}

function checkGoal() {
  if (g.goalDay !== today() && todayCount() >= settings.goal) {
    g.goalDay = today();
    persist();
    gain(50, 10, tx('Objectif du jour atteint !'));
    feteSerie();
  }
}

// Bao fête la série du jour : le jour où l'ancien record (3 jours ou plus) tombe, sinon les paliers
const PALIERS_SERIE = [3, 7, 14, 30, 50, 100, 150, 200, 365, 500, 1000];
function feteSerie() {
  const s = streak();
  let debut = today(), best = 0, n = 0;
  while (dayKept(debut - 1)) debut--;
  for (let d = debut - 1000; d < debut; d++) { n = dayKept(d) ? n + (goalReached(d) ? 1 : 0) : 0; best = Math.max(best, n); }
  if (best >= 3 && s === best + 1) baoFete('新纪录！', 'xin1 ji4 lu4', tx('Nouveau record : {n} jours d’affilée !', { n: s }), 'serie');
  else if (PALIERS_SERIE.includes(s)) baoFete('坚持就是胜利！', 'jian1 chi2 jiu4 shi4 sheng4 li4', tx('{n} jours d’affilée !', { n: s }), 'serie');
  // Les grandes séries (30, 100, 365 jours…) : Bao danse sous le costume du lion
  if (s >= 30 && PALIERS_SERIE.includes(s)) danseLion();
}
// … et chaque palier de mots maîtrisés (ceux déjà passés avant cette fête ne comptent pas)
const PALIERS_MOTS = [10, 25, 50, 100, 150, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 5000];
function feteMots(m) {
  const p = PALIERS_MOTS.filter(x => x <= m).pop() || 0;
  if (g.motsPalier != null && p > g.motsPalier) {
    // Bao calligraphie un caractère déjà appris
    const chars = [...WORDS.filter(isMastered).map(w => w.hanzi).join('')].filter(c => /\p{Script=Han}/u.test(c));
    baoFete('了不起！', 'liao3 bu qi3', tx('{n} mots appris !', { n: p }), 'mots', chars[Math.floor(Math.random() * chars.length)] || '学');
  }
  if (g.motsPalier !== p && (g.motsPalier == null || p > g.motsPalier)) { g.motsPalier = p; persist(); }
}

// Pièces gagnées sans XP (récolte du jardin…)
export function earnCoins(n, why = '') {
  g.coins += n;
  persist();
  pop(tx('+{n} pièces', { n }), why);
}
// Dépense de pièces (jardin) ; renvoie false s'il n'y en a pas assez
export function spendCoins(n) {
  if (g.coins < n) return false;
  g.coins -= n;
  g.counts.purchases++;
  persist();
  checkBadges();
  return true;
}

// Une réponse donnée hors des quiz (mini-jeux, jeu de rôle, histoires) : elle compte pour l'objectif du jour
export function countAnswer(ok, { tone = null } = {}) {
  if (tone !== null) logTone(tone.actual, tone.picked); else logActivity(ok);
  if (tone !== null && ok) { g.counts.tones++; progressChallenge('tones'); }
  persist();
  checkGoal();
}

/* Événements envoyés par les écrans.
   ctx : { mult (difficulté), combo } */
export function reward(event, ctx = {}) {
  // Retour sonore immédiat
  if (/-ok$/.test(event)) { sfx('ok'); buzz(10); } else if (/-ko$/.test(event)) { sfx('ko'); buzz([30, 40, 30]); }
  else if (event === 'lesson' || event === 'brevet' || event === 'exam' || event === 'hsk') firecrackers('grande');
  else if (event === 'game' || event === 'story' || event === 'scene') { victory('moyenne'); confetti({ count: 45 }); }
  else if (event === 'trace') { victory('petite'); confetti({ count: 45 }); }
  else if (event === 'fete-mission') victory('petite');
  // Fin d'un entraînement ou d'une partie : une musique si c'est réussi (au moins 60 %), plus belle sans faute
  else if (event === 'quiz-end' && !ctx.over && (ctx.perfect || ctx.ratio >= 0.6)) victory(ctx.perfect ? 'moyenne' : 'petite');
  const mult = ctx.mult || 1;
  const comboBonus = 1 + Math.min(ctx.combo || 0, 10) * 0.05;
  playing = event === 'game' || event === 'scene' || !!ctx.duel;
  switch (event) {
    case 'quiz-ok':
      g.counts.correct++;
      gain(10 * mult * comboBonus);
      progressChallenge('correct');
      break;
    // Une mauvaise réponse ne rapporte pas d'XP (le mot reste dans les révisions)
    case 'card-ok': gain(4); progressChallenge('cards'); break;
    case 'card-ko': progressChallenge('cards'); break;
    // Les tons : aussi bien payés qu'une question de quiz
    case 'tone-ok': g.counts.tones++; gain(10 * mult); progressChallenge('tones'); break;
    case 'ordre-ok': g.counts.correct++; gain(15 * mult * comboBonus); progressChallenge('ordre'); progressChallenge('correct'); break;
    case 'speak-ok': g.counts.spoken++; gain(12 * mult); progressChallenge('speak'); break;
    // Tracé (20 à 40 s par caractère) : 20 XP sans faute, 12 sinon ; de mémoire (sans modèle) : 30 ou 18. Les indices réduisent l'XP.
    case 'trace': g.counts.traced++; logActivity(true); gain((ctx.memory ? (ctx.perfect ? 30 : 18) : (ctx.perfect ? 20 : 12)) * (ctx.factor ?? 1)); progressChallenge('trace'); if (ctx.shenpin) unlock('shenpin'); break;
    case 'fete-mission': gain(30, 10, tx('Mission de fête réussie !')); break;
    case 'part': gain(30, 8, tx('Partie terminée !')); progressChallenge('part'); tire('serie'); break;
    case 'lesson': gain(100, 30, tx('Unité terminée !')); break;
    case 'brevet': gain(150, 60, tx('Brevet obtenu !')); break;
    case 'story': gain(40, 15, tx('Histoire comprise !')); break;
    case 'game': {
      g.counts.games = { ...(g.counts.games || {}), [ctx.id]: true };
      g.counts.played = (g.counts.played || 0) + 1;
      // Le même mini-jeu rejoué le même jour rapporte moins : 100 %, puis 50 %, puis 25 %
      if (!g.replays || g.replays.day !== today()) g.replays = { day: today(), n: {} };
      const n = g.replays.n[ctx.id] || 0;
      g.replays.n[ctx.id] = n + 1;
      const f = [1, 0.5, 0.25][Math.min(n, 2)];
      const x = Math.min(ctx.xp || 10, 150);
      gain(x * f, Math.round(((ctx.xp || 10) * f) / 6), f < 1 ? tx('Partie terminée ! (déjà jouée aujourd’hui : gains à {p} %)', { p: f * 100 }) : tx('Partie terminée !'));
      tire('jeu');
      progressChallenge('game');
      break;
    }
    case 'exam': gain(300, 150, tx('Examen impérial réussi !')); break;
    case 'hsk': gain(200, 80, tx('Examen HSK réussi !')); break;
    case 'scene': gain(ctx.xp || 40, Math.round((ctx.xp || 40) / 5), tx('Scène réussie !')); tire('scene'); break;
    case 'quiz-end':
      if (ctx.perfect) gain(50 * mult, 20, tx('Sans faute !'));
      if (ctx.perfect) { g.counts.perfect = (g.counts.perfect || 0) + 1; unlock('perfect'); }
      if (ctx.perfect && ctx.expert) unlock('expert');
      break;
  }
  playing = false;
  if (ctx.combo) {
    g.counts.bestCombo = Math.max(g.counts.bestCombo, ctx.combo);
    progressChallenge('combo', ctx.combo, 'max');
  }
  persist();
  checkGoal();
  checkBadges();
}

/* ---------- Boutique ---------- */

export function applySkin() {
  document.documentElement.dataset.skin = g.skin;
}
export const ownsSkin = id => g.skins.includes(id);
export const currentSkin = () => g.skin;

export function equipSkin(id) {
  if (!ownsSkin(id)) return;
  g.skin = id;
  persist();
  applySkin();
}

/* ---------- Affichage : gains, montée de niveau, badges ---------- */

export const coinIcon = (cls = 'coin') => `<svg class="${cls}" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5"/><rect x="7.6" y="7.6" width="4.8" height="4.8" rx=".6"/></svg>`;

let popTimer;
function pop(text, why) {
  const el = $('#xp-pop');
  if (!el) return;
  el.innerHTML = `<b>${text}</b>${why ? `<span>${esc(why)}</span>` : ''}`;
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
  clearTimeout(popTimer);
  popTimer = setTimeout(() => el.classList.remove('show'), why ? 2600 : 1300);
}

// Sceau : les caractères s'écrivent de haut en bas, comme sur un vrai sceau
export function sealHTML(text, cls = '') {
  const chars = [...showHz(text)];
  return `<span class="grade-seal ${cls} n${chars.length}"><span class="seal-chars hz">${chars.map(c => `<span>${c}</span>`).join('')}</span></span>`;
}

function flush() {
  if (showing || !queue.length) return;
  // Un trésor est déjà à l'écran : on attend qu'il soit fermé
  if (document.querySelector('.tr-reveal')) { setTimeout(flush, 400); return; }
  showing = true;
  const item = queue.shift();
  const box = $('#reward');
  let html;
  if (item.type === 'level') {
    const gr = item.newGrade;
    html = `
      <div class="reward-card">
        <div class="sparkles" aria-hidden="true">${'<i></i>'.repeat(14)}</div>
        <p class="eyebrow">${tx('Niveau supérieur')}</p>
        <div class="reward-stage"><div class="reward-bao" aria-hidden="true"></div><div class="reward-level">${item.lv}</div></div>
        ${gr ? `
          <p class="small muted">${tx('Nouveau grade impérial')}</p>
          ${sealHTML(gr.hz, 'big')}
          <h3>${gr.fr}</h3>
          <p class="small">${pinyinHTML(gr.py)} — ${gr.desc}</p>` : `<h3>${tx('Bravo, continuez !')}</h3>`}
        <p class="reward-coins">${coinIcon()} ${tx('+25 pièces')}</p>
        <button class="btn wide" data-act="reward-close">${tx('Continuer')}</button>
      </div>`;
  } else if (item.type === 'trophy') {
    const tr = TROPHIES.find(x => x.id === item.id);
    let won = 0;
    for (let t = item.from + 1; t <= item.tier; t++) won += TIERS[t].coins;
    html = `
      <div class="reward-card">
        <div class="sparkles" aria-hidden="true">${'<i></i>'.repeat(12)}</div>
        <p class="eyebrow">${[null, tx('Trophée bronze'), tx('Trophée argent'), tx('Trophée or')][item.tier]}</p>
        <div class="reward-stage"><div class="reward-bao" aria-hidden="true"></div><div class="reward-cup"><span class="troph-cup">${trophyCup(item.tier)}<span class="troph-ic">${art(tr.art)}</span></span></div></div>
        <h3>${esc(tr.fr)} <span class="hz-inline">${hz(tr.zh)}</span></h3>
        <p class="small muted">${esc(cap(tr.desc(tr.need[item.tier - 1])))}</p>
        <p class="reward-coins">${coinIcon()} ${tx('+{n} pièces', { n: won })}</p>
        <button class="btn wide" data-act="reward-close">${tx('Magnifique !')}</button>
      </div>`;
  } else {
    const b = BADGES.find(x => x[0] === item.id);
    html = `
      <div class="reward-card">
        <div class="sparkles" aria-hidden="true">${'<i></i>'.repeat(10)}</div>
        <p class="eyebrow">${tx('Badge débloqué')}</p>
        <div class="reward-stage tampon"><div class="reward-bao" aria-hidden="true"></div><span class="cel-sceau">${sealHTML(b[1], 'big round')}</span></div>
        <h3>${b[2]}</h3>
        <p class="small muted">${b[3]}</p>
        <p class="reward-coins">${coinIcon()} ${tx('+50 pièces')}</p>
        <button class="btn wide" data-act="reward-close">${tx('Super !')}</button>
      </div>`;
  }
  box.innerHTML = html;
  box.classList.add('open');
  // Bao fête la récompense à sa façon (niveau : il salue ; trophée : il brandit la coupe ; badge : il frappe le sceau)
  baoCel(box.querySelector('.reward-bao'), { level: 'niveau', trophy: 'trophee' }[item.type] || 'badge', { bulle: true });
  // Célébration : lanternes qui montent (et dragon pour un nouveau grade), pétales de prunier pour l'or, tache d'encre du sceau (css)
  if (item.type === 'level') { victory('grande'); scene('lanternes'); if (item.newGrade) dragonFlight(); }
  else if (item.type === 'trophy' && item.tier === 3) { victory('grande'); scene('petales'); }
  else { victory('petite'); if (item.type === 'trophy') confetti({ count: 50 }); }
  buzz([20, 60, 40]);
}

export function closeReward() {
  $('#reward').classList.remove('open');
  showing = false;
  if (queue.length) setTimeout(flush, 250);
  else rerender();
}

/* ---------- Fiches : grades, badges ---------- */

export function openGrades() {
  const { lv } = levelInfo();
  openSheet(`
    <div class="sheet-list">
      <h2>${tx('Les examens impériaux')}</h2>
      <p class="muted small">${tx('Pendant plus de 1 300 ans, la Chine a recruté ses fonctionnaires par des examens. Gagnez de l’expérience pour gravir les grades !')}</p>
      <ol class="grade-ladder">${GRADES.map(gr => `
        <li class="${lv >= gr.lv ? 'got' : ''} ${gradeOf(lv) === gr ? 'current' : ''}">
          ${sealHTML(gr.hz)}
          <div><b>${gr.fr}</b> <span class="muted small">· ${tx('niveau {n}', { n: gr.lv })}</span><br><span class="small">${pinyinHTML(gr.py)}</span><br><span class="small muted">${gr.desc}</span></div>
        </li>`).join('')}</ol>
    </div>`);
}

export function openBadges() {
  openSheet(`
    <div class="sheet-list">
      <h2>${tx('Badges')} <span class="muted small">${badgeCount()} / ${BADGES.length}</span></h2>
      <div class="badge-grid">${BADGES.map(([id, ch, name, cond]) => `
        <div class="badge ${hasBadge(id) ? 'got' : ''}">
          ${sealHTML(ch, 'round')}
          <b>${name}</b><small>${cond}</small>
        </div>`).join('')}</div>
    </div>`);
}

/* ---------- Boutique : achats, sac surprise, marchandage, promo, envie ---------- */

export const ownsFrame = id => (g.frames || []).includes(id);
export const currentFrame = () => (g.frame && ownsFrame(g.frame) ? g.frame : '');
export function equipFrame(id) { g.frame = id && ownsFrame(id) ? id : null; persist(); }
export const ownsMusique = id => id === 'guzheng' || (g.musiques || []).includes(id);
export const currentMusique = () => (g.musique && ownsMusique(g.musique) ? g.musique : 'guzheng');
export function equipMusique(id) { g.musique = ownsMusique(id) ? id : null; persist(); }
export const itemCount = id => (g.items || {})[id] || 0;
export const boostLeft = () => Math.max(0, (g.boostUntil || 0) - Date.now());
const ownsOf = { avatar: id => ownsAvatar(id), skin: id => ownsSkin(id), frame: id => ownsFrame(id), musique: id => ownsMusique(id) };
export const owns = (kind, id) => !!ownsOf[kind]?.(id);

// Achat d'un article au prix donné (promo ou marchandage compris) ; renvoie false si impossible
export function purchase(kind, id, price) {
  if (g.coins < price) return false;
  if (kind === 'avatar') { if (ownsAvatar(id)) return false; g.avatars.push(id); if (g.profile) g.profile.avatar = id; }
  else if (kind === 'skin') { if (ownsSkin(id)) return false; g.skins.push(id); g.skin = id; }
  else if (kind === 'frame') { if (ownsFrame(id)) return false; g.frames = [...(g.frames || []), id]; g.frame = id; }
  else if (kind === 'musique') { if (ownsMusique(id) || MUSIQUES.find(m => m.id === id)?.unlock) return false; g.musiques = [...(g.musiques || []), id]; g.musique = id; }
  else if (kind === 'objet' && id === 'lanterne') { if (itemCount('lanterne') >= 2) return false; g.items = { ...g.items, lanterne: itemCount('lanterne') + 1 }; }
  else if (kind === 'objet' && id === 'encens') g.boostUntil = Math.min(Math.max(Date.now(), g.boostUntil || 0) + 30 * 60000, Date.now() + 2 * 3600000);
  else return false;
  g.coins -= price;
  g.counts.purchases++;
  if (g.wish?.kind === kind && g.wish?.id === id) g.wish = null;
  persist();
  if (kind === 'skin') applySkin();
  checkBadges();
  return true;
}

// Sac surprise (福袋) : une image, une couleur ou un cadre pas encore possédé ; parfois une image rare du coffre
export function buyFudai(price) {
  if (g.coins < price) return null;
  const pool = [
    ...AVATARS.filter(a => a.price && !a.rare && !a.unlock && !ownsAvatar(a.id)).map(item => ({ kind: 'avatar', item })),
    ...SKINS.filter(sk => sk.price && !sk.unlock && !ownsSkin(sk.id)).map(item => ({ kind: 'skin', item })),
    ...FRAMES.filter(f => !f.unlock && !ownsFrame(f.id)).map(item => ({ kind: 'frame', item })),
  ];
  const rares = AVATARS.filter(a => a.rare === 'coffre' && !ownsAvatar(a.id)).map(item => ({ kind: 'avatar', item, rare: true }));
  const pickOne = arr => arr[Math.floor(Math.random() * arr.length)];
  const prize = rares.length && (Math.random() < 0.15 || !pool.length) ? pickOne(rares) : pool.length ? pickOne(pool) : { kind: 'coins', coins: 150 };
  g.coins -= price;
  g.counts.purchases++;
  if (prize.kind === 'avatar') g.avatars.push(prize.item.id);
  else if (prize.kind === 'skin') g.skins.push(prize.item.id);
  else if (prize.kind === 'frame') g.frames = [...(g.frames || []), prize.item.id];
  else g.coins += prize.coins;
  persist();
  checkBadges();
  return prize;
}

// Marchandage : une tentative par article et par jour (prix obtenu, ou 0 si raté)
function haggleDay() {
  if (!g.haggle || g.haggle.day !== today()) g.haggle = { day: today(), res: {} };
  return g.haggle.res;
}
export const haggleOf = key => haggleDay()[key];
export function setHaggle(key, price) { haggleDay()[key] = price; persist(); }

// Promo du jour : un article pas encore possédé, choisi une fois pour toute la journée
export function promoOfDay() {
  if (g.promo?.day === today()) return g.promo.kind ? g.promo : null;
  const cands = [
    ...AVATARS.filter(a => a.price && !a.rare && !a.unlock && !ownsAvatar(a.id)).map(a => ({ kind: 'avatar', id: a.id })),
    ...SKINS.filter(sk => sk.price && !sk.unlock && !ownsSkin(sk.id)).map(sk => ({ kind: 'skin', id: sk.id })),
    ...FRAMES.filter(f => !f.unlock && !ownsFrame(f.id)).map(f => ({ kind: 'frame', id: f.id })),
  ];
  const c = cands.length ? cands[Math.floor(seeded(today() * 13 + 5) * cands.length)] : null;
  g.promo = { day: today(), ...(c || {}) };
  persist();
  return c ? g.promo : null;
}

// Mon envie : l'article que l'on vise
export const wish = () => g.wish || null;
export function setWish(w) { g.wish = w; persist(); }

// Lanternes de série : protègent les jours oubliés depuis la dernière fois (au plus 2)
export function useStreakLanterns() {
  const t = today();
  const missed = [];
  let d = t - 1;
  while (!dayKept(d) && missed.length <= 2) { missed.push(d); d--; }
  if (!missed.length || missed.length > itemCount('lanterne') || !dayKept(d)) return 0;
  missed.forEach(protectDay);
  g.items = { ...g.items, lanterne: itemCount('lanterne') - missed.length };
  persist();
  return missed.length;
}

export function openShop(rayon, item) { hooks.openShop?.(rayon, item); }


/* ---------- Profil (registre impérial) ---------- */

export const profile = () => g.profile;
export const ownsAvatar = id => g.avatars.includes(id);

export function register(name, avatar) {
  g.profile = { name: name.trim().slice(0, 24), avatar: ownsAvatar(avatar) ? avatar : 'panda', since: today() };
  persist();
}
export function renameProfile(name) { if (g.profile) { g.profile.name = name.trim().slice(0, 24); persist(); } }

export function equipAvatar(id) {
  if (!ownsAvatar(id)) return;
  if (g.profile) g.profile.avatar = id;
  else g.pendingAvatar = id;
  persist();
}

// Médaillon d'avatar, avec le sceau du grade en option
export function avatarHTML(id, { size = '', grade = false, frame = '' } = {}) {
  const a = avatarOf(id);
  const gr = grade ? gradeOf(levelInfo().lv) : null;
  // Cadre illustré (art/cadres/) posé autour du médaillon ; les cadres prestigieux brillent
  const fr = frame ? frameOf(frame) : null;
  const src = fr ? `art/cadres/${fr.id}.webp` : '';
  return `<span class="avatar-medal ${size} ${fr ? `framed frame-${fr.id}${fr.rare ? ' frame-rare' : ''}` : ''}" style="--abg:${a.bg}${fr?.rare ? `;--fmask:url('${new URL(src, document.baseURI).href}')` : ''}"><span class="avatar-emoji" role="img" aria-label="${a.fr}">${art(a.id)}</span>${fr ? `<img class="frame-art" src="${src}" alt="" aria-hidden="true" decoding="async">${fr.rare ? '<i class="frame-glint" aria-hidden="true"></i>' : ''}` : ''}${gr ? `<span class="avatar-grade">${sealHTML(gr.hz)}</span>` : ''}</span>`;
}

/* ---------- Brevets et examens ---------- */

export const brevetOf = id => g.brevets[id] || null;
export const brevetCount = () => Object.keys(g.brevets).filter(k => !k.startsWith('exam-')).length;

// Enregistre une réussite ; renvoie true si c'est la première fois
export function saveBrevet(id, score, total) {
  const prev = g.brevets[id];
  const isNew = !prev;
  if (!prev || score > prev.score) g.brevets[id] = { score, total, day: prev?.day || today() };
  persist();
  return isNew;
}

/* ---------- Coffre du jour ---------- */

export const chestReady = () => g.chestDay !== today();

// Ouvre le coffre : des pièces, et parfois une image rare
export function openChest() {
  if (!chestReady()) return null;
  g.chestDay = today();
  const rares = AVATARS.filter(a => a.rare === 'coffre' && !ownsAvatar(a.id));
  let prize;
  if (rares.length && Math.random() < 0.15) {
    const a = rares[Math.floor(Math.random() * rares.length)];
    g.avatars.push(a.id);
    prize = { avatar: a, coins: 10 };
  } else {
    prize = { coins: 10 + Math.floor(Math.random() * 7) * 5 };
  }
  g.coins += prize.coins;
  g.counts.chests = (g.counts.chests || 0) + 1;
  persist();
  checkBadges();
  return prize;
}

/* ---------- Récompense de fête ---------- */

export function claimFestival(fete) {
  const key = `${fete.id}-${fete.year}`;
  g.festivals = g.festivals || {};
  if (g.festivals[key]) return null;
  g.festivals[key] = true;
  const already = ownsAvatar(fete.avatar);
  if (!already) g.avatars.push(fete.avatar);
  g.coins += 100;
  persist();
  gain(60, 0, tx('Événement de fête terminé !'));
  checkBadges();
  return { avatar: avatarOf(fete.avatar), coins: 100, already };
}
export const festivalClaimed = fete => !!(g.festivals || {})[`${fete.id}-${fete.year}`];

/* ---------- Déblocages progressifs (images, couleurs, titres) ---------- */

const UNLOCK_TEXT = {
  level: n => tx('niveau {n}', { n }),
  lessons: n => tx('{n} unités', { n }),
  streak: n => tx('série de {n} jours', { n }),
  words: n => tx('{n} mots maîtrisés', { n }),
  brevets: n => tx('{n} brevet|{n} brevets', { n }),
  stories: n => tx('{n} histoires lues', { n }),
  games: n => tx('{n} mini-jeux essayés', { n }),
  tones: n => tx('{n} tons reconnus', { n }),
  traced: n => tx('{n} caractères tracés', { n }),
  scenes: n => tx('{n} scènes du jeu de rôle', { n }),
  scrolls: n => tx('{n} rouleau de calligraphie|{n} rouleaux de calligraphie', { n }),
  friends: n => tx('{n} ami|{n} amis', { n }),
  fetes: n => tx('{n} fête chinoise|{n} fêtes chinoises', { n }),
  garden: n => tx('{n} éléments du jardin', { n }),
  tasted: n => tx('{n} plats goûtés', { n }),
};
export const unlockHint = u => (u ? `${icon('lock', 'art lock-ic')} ${UNLOCK_TEXT[u.type](u.need)}` : '');

// Chiffres fournis par d'autres écrans (jeu de rôle, pinceau, jardin, amis)
const FACTS = {};
export const registerFact = (key, fn) => { FACTS[key] = fn; };
// Les phrases de voyage sues, lues dans la sauvegarde : la rubrique ne se charge qu'à sa première visite
registerFact('phrases', () => { const su = load('voyage', {}).known || {}; return SITUATIONS.reduce((n, s) => n + s.phrases.filter((_, i) => su[`${s.id}-${i}`]).length, 0); });
// Débloque un badge depuis un autre écran
export const earnBadge = id => unlock(id);

export function unlockFacts() {
  const c = g.counts;
  const extra = Object.fromEntries(Object.entries(FACTS).map(([k, fn]) => [k, fn() || 0]));
  return {
    scenes: 0, scrolls: 0, friends: 0, garden: 0,
    ...extra,
    fetes: Object.keys(g.festivals || {}).length,
    level: levelInfo().lv,
    lessons: LESSONS.filter(l => isLessonDone(l.id)).length,
    streak: streak(),
    words: WORDS.filter(isMastered).length,
    brevets: Object.keys(g.brevets).filter(k => !k.startsWith('exam-')).length,
    // Les histoires seules, sans les chapitres du feuilleton
    stories: Object.keys(load('stories', {})).filter(id => !id.startsWith('f-')).length,
    tasted: load('gourmet', []).length,
    games: Object.keys(c.games || {}).length,
    tones: c.tones || 0,
    traced: c.traced || 0,
    chests: c.chests || 0,
    perfect: c.perfect || 0,
  };
}

const metUnlock = (u, f) => !!u && f[u.type] >= u.need;

function progressUnlocks() {
  const f = unlockFacts();
  g.titles = g.titles || {};
  AVATARS.forEach(a => {
    if (metUnlock(a.unlock, f) && !g.avatars.includes(a.id)) { g.avatars.push(a.id); toast(tx('Image débloquée : {nom}', { nom: a.fr })); }
  });
  SKINS.forEach(sk => {
    if (metUnlock(sk.unlock, f) && !g.skins.includes(sk.id)) { g.skins.push(sk.id); toast(tx('Couleur débloquée : {nom}', { nom: sk.fr })); }
  });
  TITLES.forEach(t => {
    if (metUnlock(t.unlock, f) && !g.titles[t.id]) { g.titles[t.id] = today(); toast(tx('Titre obtenu : {nom}', { nom: t.fr })); }
  });
  FRAMES.forEach(fr => {
    if (metUnlock(fr.unlock, f) && !ownsFrame(fr.id)) { g.frames = [...(g.frames || []), fr.id]; toast(tx('Cadre prestigieux débloqué : {nom}', { nom: fr.fr })); }
  });
  MUSIQUES.forEach(m => {
    if (metUnlock(m.unlock, f) && !ownsMusique(m.id)) { g.musiques = [...(g.musiques || []), m.id]; toast(tx('Musique débloquée : {nom}', { nom: m.fr })); }
  });
  persist();
}

export const titleOwned = id => !!(g.titles && g.titles[id]);
export const titleOf = id => TITLES.find(t => t.id === id) || null;
export const currentTitle = () => titleOf(g.profile?.title);
export function setTitle(id) {
  if (!g.profile) return;
  g.profile.title = id && titleOwned(id) ? id : null;
  persist();
}
// Vérifie tout au lancement (pour les joueurs qui remplissent déjà une condition)
export const refreshUnlocks = () => checkBadges();
// Autres vérifications après chaque progrès (ex. : éléments du jardin qui deviennent disponibles)
const checks = [];
export const onProgress = fn => checks.push(fn);

/* ---------- Énergie de Bao ---------- */

const TIRED_MSG = {
  las: tx('Bao commence à fatiguer.'),
  fatigue: tx('Bao est fatigué : une petite pause, ou une tasse de thé ?'),
  epuise: tx('Bao est épuisé… Encore un peu et il va s’endormir.'),
  dort: tx('Bao s’est endormi : les mini-jeux, les scènes et les duels rapportent moitié moins tant qu’il se repose. Apprendre n’est pas touché.'),
};
// Un jeu terminé fatigue Bao (voir COSTS dans energie.js)
export function tire(kind) {
  const changed = spendEnergy(COSTS[kind]?.n || 0);
  if (changed && TIRED_MSG[changed.id]) setTimeout(() => toast(TIRED_MSG[changed.id]), 900);
}
// Thé ou bambou, contre des pièces
export function feedBao(id, price) {
  const snack = SNACKS.find(x => x.id === id);
  if (!snack) return false;
  price = price ?? snack.price;
  if (g.coins < price) return false;
  g.coins -= price;
  persist();
  addEnergy(snack.gain);
  return true;
}

/* ---------- Trophées : bronze, argent, or ---------- */

export const TIERS = [null, { id: 'bronze', fr: tx('Bronze'), coins: 20 }, { id: 'argent', fr: tx('Argent'), coins: 50 }, { id: 'or', fr: tx('Or'), coins: 100 }];
const PHRASES = SITUATIONS.reduce((n, s) => n + s.phrases.length, 0);
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const GARDEN_SIZE = 68; // éléments du jardin (js/views/jardin.js)

export const TROPHIES = [
  { id: 'mots', fr: tx('Vocabulaire'), zh: '词汇', art: 'livre', fact: 'words', need: [25, 100, 250], unit: tx('mots maîtrisés'), desc: n => tx('{n} mots maîtrisés', { n }) },
  { id: 'serie', fr: tx('Assiduité'), zh: '坚持', art: 'flamme', fact: 'streak', need: [7, 30, 100], unit: tx('jours de suite'), desc: n => tx('une série de {n} jours', { n }) },
  { id: 'lecons', fr: tx('Série#cours'), zh: '课程', art: 'carte', fact: 'lessons', need: [4, 10, ROUTE.length], unit: tx('unités'), desc: n => tx('{n} unités terminées', { n }) },
  { id: 'reponses', fr: tx('Bonnes réponses'), zh: '答对', art: 'cible', fact: 'correct', need: [100, 500, 2000], unit: tx('bonnes réponses'), desc: n => tx('{n} bonnes réponses', { n }) },
  { id: 'tons', fr: tx('Oreille musicale'), zh: '声调', art: 'tons', fact: 'tones', need: [50, 300, 1000], unit: tx('tons reconnus'), desc: n => tx('{n} tons reconnus', { n }) },
  { id: 'pinceau', fr: tx('Calligraphe'), zh: '书法', art: 'pinceau', fact: 'traced', need: [10, 50, 200], unit: tx('caractères tracés'), desc: n => tx('{n} caractères tracés', { n }) },
  { id: 'brevets', fr: tx('Diplômé'), zh: '证书', art: 'diplome', fact: 'brevets', need: [3, 8, 17], unit: tx('brevets'), desc: n => tx('{n} brevets obtenus', { n }) },
  { id: 'examens', fr: tx('Examens impériaux'), zh: '科举', art: 'rouleau', fact: 'exams', need: [1, 2, 4], unit: tx('examens'), one: tx('examen'), desc: n => (n === 4 ? tx('les 4 examens impériaux') : tx('{n} examen impérial réussi|{n} examens impériaux réussis', { n })) },
  { id: 'jeux', fr: tx('Joueur'), zh: '游戏', art: 'mahjong', fact: 'played', need: [10, 50, 200], unit: tx('parties'), desc: n => tx('{n} parties de mini-jeux', { n }) },
  { id: 'scenes', fr: tx('Comédien'), zh: '演员', art: 'opera', fact: 'scenes', need: [2, 4, SCENES.length], unit: tx('scènes'), desc: n => (n === SCENES.length ? tx('toute « Une journée en Chine »') : tx('{n} scènes du jeu de rôle', { n })) },
  { id: 'histoires', fr: tx('Lecteur'), zh: '读者', art: 'histoires', fact: 'stories', need: [2, 5, STORIES.length], unit: tx('histoires'), desc: n => (n === STORIES.length ? tx('toutes les histoires') : tx('{n} histoires lues', { n })) },
  { id: 'voyage', fr: tx('Prêt à partir'), zh: '旅行', art: 'valise', fact: 'phrases', need: [10, 30, PHRASES], unit: tx('phrases de survie'), desc: n => (n === PHRASES ? tx('toutes les phrases de survie') : tx('{n} phrases de survie sues', { n })) },
  { id: 'fetes', fr: tx('Fêtes chinoises'), zh: '节日', art: 'lanterne', fact: 'fetes', need: [1, 4, 9], unit: tx('fêtes'), one: tx('fête'), desc: n => tx('{n} fête célébrée|{n} fêtes célébrées', { n }) },
  { id: 'jardin', fr: tx('Jardinier'), zh: '园丁', art: 'jardin', fact: 'garden', need: [5, 20, GARDEN_SIZE], unit: tx('éléments du jardin'), desc: n => (n === GARDEN_SIZE ? tx('le jardin complet') : tx('{n} éléments du jardin', { n })) },
  { id: 'amis', fr: tx('Amitié'), zh: '友谊', art: 'amis', fact: 'friends', need: [1, 5, 15], unit: tx('amis'), one: tx('ami'), desc: n => tx('{n} ami|{n} amis', { n }) },
  { id: 'niveau', fr: tx('Grand lettré'), zh: '学者', art: 'etoile', fact: 'level', need: [5, 15, 30], unit: tx('niveaux'), desc: n => tx('niveau {n}', { n }) },
];

export function trophyFacts() {
  return {
    phrases: 0,
    ...unlockFacts(),
    correct: g.counts.correct || 0,
    exams: Object.keys(g.brevets).filter(k => k.startsWith('exam-')).length,
    played: g.counts.played || 0,
  };
}
export const trophyTier = id => (g.trophies || {})[id] || 0;
export const trophyCount = () => TROPHIES.filter(t => trophyTier(t.id)).length;

function checkTrophies() {
  const first = !g.trophies; // première fois : on range sans fanfare les trophées déjà mérités
  g.trophies = g.trophies || {};
  const f = trophyFacts();
  let silent = 0;
  TROPHIES.forEach(tr => {
    const from = g.trophies[tr.id] || 0;
    let tier = from;
    while (tier < 3 && (f[tr.fact] || 0) >= tr.need[tier]) tier++;
    if (tier === from) return;
    for (let t = from + 1; t <= tier; t++) g.coins += TIERS[t].coins;
    g.trophies[tr.id] = tier;
    if (first) silent += tier - from;
    else queue.push({ type: 'trophy', id: tr.id, tier, from });
  });
  persist();
  if (silent) setTimeout(() => toast(tx('{n} trophée déjà mérité : à voir dans Profil › Trophées|{n} trophées déjà mérités : à voir dans Profil › Trophées', { n: silent })), 1500);
  flush();
}

// Coupe : grise (pas encore gagnée), bronze, argent ou or
const CUP = [['#ddd6c9', '#b7af9f'], ['#d08c52', '#975628'], ['#d3dae1', '#8a96a3'], ['#f4c24f', '#c4861a']];
export function trophyCup(tier = 0) {
  const [m, d] = CUP[tier] || CUP[0];
  return `<svg class="art cup" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M14.5 11.5H8.5c0 6.5 3.2 10 7.6 10.6M33.5 11.5h6c0 6.5-3.2 10-7.6 10.6" fill="none" stroke="${d}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M13 6.5h22v8.5c0 8-4.9 13.6-11 13.6S13 23 13 15z" fill="${m}" stroke="${d}" stroke-width="1.4"/>
    <path d="M17.4 10v5c0 4 1.4 7 3.6 8.8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>
    <path d="M21.5 28.4h5l1 6.6h-7z" fill="${d}"/>
    <path d="M15.5 35h17l1.6 5.6H13.9z" fill="${m}" stroke="${d}" stroke-width="1.4" stroke-linejoin="round"/>
    <rect x="12" y="40.2" width="24" height="3.8" rx="1.5" fill="${d}"/>
  </svg>`;
}
