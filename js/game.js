// Le jeu : expérience, niveaux, grades impériaux, pièces, badges, défis du jour, boutique.
import { WORDS, LESSONS, STORIES } from './data.js';
import { load, save, esc, hz, showHz, pinyinHTML, openSheet, rerender, settings, toast, $, icon, art, hooks } from './core.js';
import { today, streak, isMastered, isLessonDone, todayCount, logActivity, logTone, dayKept, protectDay } from './store.js';
import { sfx, buzz, confetti, firecrackers, dragonFlight, victory } from './fx.js';
import { SITUATIONS } from './voyage.js';
import { SCENES } from './scenes.js';
import { asleep, spendEnergy, addEnergy, COSTS, SNACKS } from './energie.js';

/* ---------- Données du jeu ---------- */

// Grades des examens impériaux (niveau minimum)
export const GRADES = [
  { lv: 1, hz: '童生', py: 'tong2 sheng1', fr: 'Candidat', desc: 'Vous préparez les examens, pinceau à la main.' },
  { lv: 5, hz: '秀才', py: 'xiu4 cai5', fr: 'Bachelier', desc: 'Reçu à l’examen du district.' },
  { lv: 10, hz: '举人', py: 'ju3 ren2', fr: 'Licencié', desc: 'Reçu à l’examen de la province.' },
  { lv: 15, hz: '贡士', py: 'gong4 shi4', fr: 'Lauréat', desc: 'Reçu à l’examen de la capitale.' },
  { lv: 20, hz: '进士', py: 'jin4 shi4', fr: 'Docteur', desc: 'Reçu à l’examen du palais impérial.' },
  { lv: 25, hz: '探花', py: 'tan4 hua1', fr: 'Troisième du palais', desc: 'Troisième du concours, devant l’empereur.' },
  { lv: 30, hz: '榜眼', py: 'bang3 yan3', fr: 'Deuxième du palais', desc: 'Deuxième de tout l’empire.' },
  { lv: 35, hz: '状元', py: 'zhuang4 yuan5', fr: 'Premier du palais', desc: 'Le premier de tout l’empire !' },
  { lv: 40, hz: '翰林', py: 'han4 lin2', fr: 'Académicien', desc: 'Membre de la prestigieuse Académie Hanlin.' },
  { lv: 50, hz: '大学士', py: 'da4 xue2 shi4', fr: 'Grand Secrétaire', desc: 'Conseiller suprême de l’empereur.' },
];

// Difficultés des quiz
export const DIFFICULTIES = [
  { id: 'facile', name: 'Facile', zh: '易', mult: 1, desc: 'Pinyin, 3 choix bien différents, indices' },
  { id: 'normal', name: 'Normal', zh: '中', mult: 1.5, desc: 'Pinyin, 4 choix, indices' },
  { id: 'difficile', name: 'Difficile', zh: '难', mult: 2, desc: 'Sans pinyin (indice possible)' },
  { id: 'expert', name: 'Expert', zh: '龙', mult: 3, desc: 'Sans pinyin, 10 s, 3 vies' },
];
export const difficultyOf = id => DIFFICULTIES.find(d => d.id === id) || DIFFICULTIES[1];

// Badges : [id, caractère, nom, condition]
export const BADGES = [
  ['first', '始', 'Premier pas', 'Donner une première bonne réponse'],
  ['lesson', '课', 'Premier cours', 'Terminer une unité de la série'],
  ['allLessons', '全', 'Lettré accompli', 'Terminer toutes les unités'],
  ['streak3', '三', 'Trois jours', 'Série de 3 jours'],
  ['streak7', '周', 'Une semaine', 'Série de 7 jours'],
  ['streak30', '月', 'Un mois', 'Série de 30 jours'],
  ['words50', '词', 'Vocabulaire', 'Maîtriser 50 mots'],
  ['words150', '博', 'Érudit', 'Maîtriser 150 mots'],
  ['words300', '圣', 'Sage', 'Maîtriser 300 mots'],
  ['perfect', '完', 'Sans faute', 'Finir une partie ou un entraînement sans erreur'],
  ['expert', '龙', 'Cœur de dragon', 'Finir un entraînement Expert sans erreur'],
  ['ear', '耳', 'Oreille d’or', 'Reconnaître 50 tons à l’oreille'],
  ['brush', '笔', 'Calligraphe', 'Tracer 10 caractères'],
  ['combo', '连', 'Enchaînement', 'Faire un combo de 10'],
  ['voice', '声', 'Belle voix', 'Réussir 20 prononciations'],
  ['shop', '钱', 'Marchand', 'Faire un premier achat'],
  ['grade', '秀', 'Bachelier', 'Atteindre le grade 秀才 (niveau 5)'],
  ['jeux', '戏', 'Joueur', 'Essayer les 4 mini-jeux'],
  ['brevet', '证', 'Diplômé', 'Obtenir un premier brevet'],
  ['brevets5', '典', 'Collectionneur', 'Obtenir 5 brevets'],
  ['palais', '殿', 'Lauréat du palais', 'Réussir l’examen du palais'],
  ['centurion', '百', 'Centurion', 'Donner 100 bonnes réponses'],
  ['oreille200', '调', 'Oreille parfaite', 'Reconnaître 200 tons'],
  ['streak14', '半', 'Deux semaines', 'Série de 14 jours'],
  ['conteur', '故', 'Conteur', 'Lire 8 histoires'],
  ['sansfaute5', '满', 'Cinq sans faute', 'Finir 5 séries d’exercices sans aucune erreur'],
  ['voyage', '旅', 'Grand voyageur', 'Terminer 8 étapes du voyage'],
  ['chasseur', '宝', 'Chasseur de trésors', 'Ouvrir 7 coffres du jour'],
  ['festival', '节', 'Festivalier', 'Participer à une fête chinoise'],
  ['acteur', '演', 'Premier rôle', 'Réussir une scène du jeu de rôle'],
  ['journee', '游', 'Une journée en Chine', 'Réussir les 6 scènes du jeu de rôle'],
  ['rouleau', '卷', 'Premier rouleau', 'Encadrer une calligraphie en rouleau'],
  ['shenpin', '神', 'Œuvre divine', 'Obtenir 神品 au pinceau'],
  ['jardin10', '园', 'Main verte', 'Planter 10 éléments dans le jardin'],
  ['jardin', '景', 'Jardin complet', 'Compléter le jardin du lettré'],
  ['ami', '友', 'Premier ami', 'Ajouter un ami'],
  ['amis10', '朋', 'Cercle d’amis', 'Avoir 10 amis'],
  ['fetes3', '庆', 'Amoureux des fêtes', 'Terminer 3 événements de fête'],
  ['fetes9', '岁', 'Une année de fêtes', 'Terminer les 9 fêtes chinoises'],
  ['signe', '肖', 'Mon signe', 'Découvrir son signe chinois'],
  ['niveau10', '举', 'Licencié', 'Atteindre le grade 举人 (niveau 10)'],
  ['niveau20', '进', 'Docteur', 'Atteindre le grade 进士 (niveau 20)'],
];

// Boutique : couleurs de l'app
// Images de profil (achetées dans la boutique ; les 3 premières sont offertes)
export const AVATARS = [
  { id: 'panda', hz: '熊猫', py: 'xiong2 mao1', fr: 'Panda', price: 0, bg: '#e6efe1' },
  { id: 'lanterne', hz: '灯笼', py: 'deng1 long5', fr: 'Lanterne', price: 0, bg: '#fbe1d6' },
  { id: 'bambou', hz: '竹子', py: 'zhu2 zi5', fr: 'Bambou', price: 0, bg: '#e1efd6' },
  { id: 'the', hz: '茶', py: 'cha2', fr: 'Thé', price: 80, bg: '#e9f0d8' },
  { id: 'raviolis', hz: '饺子', py: 'jiao3 zi5', fr: 'Raviolis', price: 100, bg: '#f6ecd6' },
  { id: 'gateau', hz: '月饼', py: 'yue4 bing3', fr: 'Gâteau de lune', price: 120, bg: '#f4e2c4' },
  { id: 'hongbao', hz: '红包', py: 'hong2 bao1', fr: 'Enveloppe rouge', price: 150, bg: '#fbd9d2' },
  { id: 'rat', hz: '鼠', py: 'shu3', fr: 'Rat', price: 120, bg: '#e7e4ef', zodiac: true },
  { id: 'boeuf', hz: '牛', py: 'niu2', fr: 'Bœuf', price: 120, bg: '#efe4d8', zodiac: true },
  { id: 'tigre', hz: '虎', py: 'hu3', fr: 'Tigre', price: 120, bg: '#fbe8cf', zodiac: true },
  { id: 'lapin', hz: '兔', py: 'tu4', fr: 'Lapin', price: 120, bg: '#f1e9f2', zodiac: true },
  { id: 'dragon', hz: '龙', py: 'long2', fr: 'Dragon', price: 400, bg: '#f9e7b8', zodiac: true },
  { id: 'serpent', hz: '蛇', py: 'she2', fr: 'Serpent', price: 120, bg: '#e1efe3', zodiac: true },
  { id: 'cheval', hz: '马', py: 'ma3', fr: 'Cheval', price: 120, bg: '#f0e3d6', zodiac: true },
  { id: 'chevre', hz: '羊', py: 'yang2', fr: 'Chèvre', price: 120, bg: '#eef0e6', zodiac: true },
  { id: 'singe', hz: '猴', py: 'hou2', fr: 'Singe', price: 120, bg: '#f3e6d4', zodiac: true },
  { id: 'coq', hz: '鸡', py: 'ji1', fr: 'Coq', price: 120, bg: '#fbe0d6', zodiac: true },
  { id: 'chien', hz: '狗', py: 'gou3', fr: 'Chien', price: 120, bg: '#ece6dc', zodiac: true },
  { id: 'cochon', hz: '猪', py: 'zhu1', fr: 'Cochon', price: 120, bg: '#f9e0e6', zodiac: true },
  { id: 'palais', hz: '宫殿', py: 'gong1 dian4', fr: 'Palais impérial', price: 300, bg: '#f6dcc8' },
  { id: 'chrysantheme', hz: '菊花', py: 'ju2 hua1', fr: 'Chrysanthème', price: 90, bg: '#fbefd0' },
  { id: 'flocon', hz: '雪花', py: 'xue3 hua1', fr: 'Flocon de neige', price: 90, bg: '#e3eef8' },
  { id: 'saule', hz: '柳树', py: 'liu3 shu4', fr: 'Saule', price: 90, bg: '#e3f0dc' },
  { id: 'soleil', hz: '太阳', py: 'tai4 yang2', fr: 'Soleil', price: 110, bg: '#fdf0c8' },
  { id: 'lune', hz: '月亮', py: 'yue4 liang5', fr: 'Lune', price: 110, bg: '#e4e3f3' },
  { id: 'avion', hz: '飞机', py: 'fei1 ji1', fr: 'Avion', price: 140, bg: '#e1ecf6' },
  { id: 'taxi', hz: '出租车', py: 'chu1 zu1 che1', fr: 'Taxi', price: 140, bg: '#fdf3cf' },
  { id: 'valise', hz: '行李箱', py: 'xing2 li5 xiang1', fr: 'Valise', price: 140, bg: '#fbe1d6' },
  { id: 'mamie', hz: '奶奶', py: 'nai3 nai5', fr: 'Mamie', price: 160, bg: '#f6e2ea' },
  { id: 'marchand', hz: '老板', py: 'lao3 ban3', fr: 'Le marchand', price: 200, bg: '#e4efd8' },
  // Rares : seulement dans le coffre du jour
  { id: 'tetedragon', hz: '龙头', py: 'long2 tou2', fr: 'Tête de dragon', rare: 'coffre', bg: '#f3e3a8' },
  { id: 'prunier', hz: '梅花', py: 'mei2 hua1', fr: 'Fleur de prunier', rare: 'coffre', bg: '#fbe3ea' },
  { id: 'eventail', hz: '扇子', py: 'shan4 zi5', fr: 'Éventail', rare: 'coffre', bg: '#f2e4f6' },
  // Fêtes : à récupérer pendant les fêtes chinoises
  { id: 'petards', hz: '鞭炮', py: 'bian1 pao4', fr: 'Pétards du Nouvel An', rare: 'fete', bg: '#fbd6cf' },
  { id: 'lanternes', hz: '赏月', py: 'shang3 yue4', fr: 'Contempler la lune', rare: 'fete', bg: '#e6e4f3' },
  { id: 'bateau', hz: '龙舟', py: 'long2 zhou1', fr: 'Bateau-dragon', rare: 'fete', bg: '#dceee8' },
  { id: 'tangyuan', hz: '汤圆', py: 'tang1 yuan2', fr: 'Boulettes de riz', rare: 'fete', bg: '#fbe6ee' },
  { id: 'cerfvolant', hz: '风筝', py: 'feng1 zheng1', fr: 'Cerf-volant', rare: 'fete', bg: '#e3effa' },
  { id: 'voielactee', hz: '银河', py: 'yin2 he2', fr: 'Voie lactée', rare: 'fete', bg: '#e2e0f2' },
  { id: 'montagne', hz: '登高', py: 'deng1 gao1', fr: 'Grimper en hauteur', rare: 'fete', bg: '#e8ecdf' },
  { id: 'bonhomme', hz: '雪人', py: 'xue3 ren2', fr: 'Bonhomme de neige', rare: 'fete', bg: '#e6f0f6' },
  { id: 'labazhou', hz: '腊八粥', py: 'la4 ba1 zhou1', fr: 'Bouillie de Laba', rare: 'fete', bg: '#f3e6d6' },
  // Débloquées par la progression
  { id: 'dragonor', hz: '金龙', py: 'jin1 long2', fr: 'Dragon d’or', price: 0, bg: '#f9e7b8', unlock: { type: 'level', need: 20 } },
  { id: 'paon', hz: '孔雀', py: 'kong3 que4', fr: 'Paon', price: 0, bg: '#dff0ec', unlock: { type: 'brevets', need: 3 } },
  { id: 'tortue', hz: '龟', py: 'gui1', fr: 'Tortue sacrée', price: 0, bg: '#e4efe0', unlock: { type: 'streak', need: 14 } },
  { id: 'carpe', hz: '鱼', py: 'yu2', fr: 'Poisson porte-bonheur', price: 0, bg: '#dfeaf3', unlock: { type: 'words', need: 100 } },
  { id: 'lotus', hz: '莲花', py: 'lian2 hua1', fr: 'Lotus', price: 0, bg: '#f8e4ee', unlock: { type: 'lessons', need: 8 } },
  { id: 'baguettes', hz: '筷子', py: 'kuai4 zi5', fr: 'Baguettes', price: 0, bg: '#f3e8d8', unlock: { type: 'lessons', need: 3 } },
  { id: 'theiere', hz: '茶壶', py: 'cha2 hu2', fr: 'Théière', price: 0, bg: '#e6eedd', unlock: { type: 'streak', need: 3 } },
  { id: 'nouilles', hz: '面条', py: 'mian4 tiao2', fr: 'Nouilles', price: 0, bg: '#f7ead2', unlock: { type: 'words', need: 30 } },
  { id: 'mahjong', hz: '麻将', py: 'ma2 jiang4', fr: 'Mahjong', price: 0, bg: '#e4efe6', unlock: { type: 'games', need: 4 } },
  { id: 'opera', hz: '京剧', py: 'jing1 ju4', fr: 'Opéra de Pékin', price: 0, bg: '#f6dede', unlock: { type: 'scenes', need: 3 } },
  { id: 'lion', hz: '舞狮', py: 'wu3 shi1', fr: 'Danse du lion', price: 0, bg: '#fbe9cc', unlock: { type: 'friends', need: 3 } },
  { id: 'feuxartifice', hz: '烟花', py: 'yan1 hua1', fr: 'Feux d’artifice', price: 0, bg: '#e3e2f0', unlock: { type: 'fetes', need: 3 } },
  { id: 'pinceau', hz: '毛笔', py: 'mao2 bi3', fr: 'Pinceau', price: 0, bg: '#ece6dc', unlock: { type: 'scrolls', need: 3 } },
  { id: 'bubbletea', hz: '奶茶', py: 'nai3 cha2', fr: 'Thé au lait', price: 0, bg: '#f2e6da', unlock: { type: 'stories', need: 5 } },
  { id: 'boussole', hz: '指南针', py: 'zhi3 nan2 zhen1', fr: 'Boussole', price: 0, bg: '#e2ecf2', unlock: { type: 'lessons', need: 12 } },
  { id: 'peche', hz: '寿桃', py: 'shou4 tao2', fr: 'Pêche de longévité', price: 0, bg: '#fbe3d8', unlock: { type: 'streak', need: 30 } },
  { id: 'pleinelune', hz: '满月', py: 'man3 yue4', fr: 'Pleine lune', price: 0, bg: '#e9e7f3', unlock: { type: 'level', need: 30 } },
];
export const avatarOf = id => AVATARS.find(a => a.id === id) || AVATARS[0];

export const SKINS = [
  { id: 'vermillon', hz: '朱砂', fr: 'Vermillon', price: 0, color: '#c23b22' },
  { id: 'jade', hz: '翡翠', fr: 'Jade', price: 150, color: '#1f8a6a' },
  { id: 'porcelaine', hz: '青花', fr: 'Porcelaine bleue', price: 200, color: '#2b5aa8' },
  { id: 'encre', hz: '水墨', fr: 'Encre de Chine', price: 250, color: '#3a3633' },
  { id: 'pourpre', hz: '紫禁', fr: 'Pourpre impérial', price: 300, color: '#7a2e8c' },
  { id: 'or', hz: '黄金', fr: 'Or impérial', price: 400, color: '#b07d12' },
  { id: 'vertbambou', hz: '竹青', fr: 'Vert bambou', price: 0, color: '#4f7a3a', unlock: { type: 'lessons', need: 4 } },
  { id: 'nuit', hz: '星夜', fr: 'Nuit étoilée', price: 0, color: '#2c3e6b', unlock: { type: 'streak', need: 7 } },
  { id: 'lune', hz: '月白', fr: 'Blanc lunaire', price: 0, color: '#7d8aa3', unlock: { type: 'words', need: 50 } },
  { id: 'cerisier', hz: '樱粉', fr: 'Rose cerisier', price: 0, color: '#c8557a', unlock: { type: 'brevets', need: 1 } },
  { id: 'soie', hz: '丝绸', fr: 'Rouge soie', price: 120, color: '#a3172a' },
  { id: 'ocre', hz: '赭石', fr: 'Ocre', price: 0, color: '#a0592a', unlock: { type: 'scenes', need: 3 } },
  { id: 'turquoise', hz: '松石', fr: 'Turquoise', price: 0, color: '#11717e', unlock: { type: 'friends', need: 3 } },
  { id: 'prune', hz: '绛紫', fr: 'Prune', price: 0, color: '#7b3f61', unlock: { type: 'fetes', need: 2 } },
  { id: 'celadon', hz: '青瓷', fr: 'Céladon', price: 0, color: '#3a7366', unlock: { type: 'traced', need: 25 } },
  { id: 'brunthe', hz: '茶褐', fr: 'Brun thé', price: 0, color: '#7a5636', unlock: { type: 'level', need: 15 } },
  { id: 'olive', hz: '橄榄', fr: 'Olive', price: 140, color: '#66721e' },
  { id: 'ardoise', hz: '石青', fr: 'Bleu ardoise', price: 160, color: '#4b6070' },
  { id: 'paon', hz: '孔雀', fr: 'Bleu paon', price: 180, color: '#0e6d8f' },
  { id: 'indigo', hz: '靛青', fr: 'Indigo', price: 220, color: '#3b4a9c' },
  { id: 'pecher', hz: '桃红', fr: 'Fleur de pêcher', price: 220, color: '#c2306b' },
];

// Cadres autour de l'image de profil (boutique)
export const FRAMES = [
  { id: 'fil', hz: '红绳', py: 'hong2 sheng2', fr: 'Fil rouge', price: 100 },
  { id: 'or', hz: '金边', py: 'jin1 bian1', fr: 'Bordure d’or', price: 120 },
  { id: 'jade', hz: '玉环', py: 'yu4 huan2', fr: 'Anneau de jade', price: 150 },
  { id: 'nuages', hz: '祥云', py: 'xiang2 yun2', fr: 'Nuages porte-bonheur', price: 200 },
  { id: 'dragon', hz: '龙鳞', py: 'long2 lin2', fr: 'Écailles de dragon', price: 300 },
  { id: 'prunier', hz: '梅枝', py: 'mei2 zhi1', fr: 'Branche de prunier', price: 160 },
  { id: 'bambou', hz: '竹影', py: 'zhu2 ying3', fr: 'Ombre de bambou', price: 180 },
  { id: 'lotus', hz: '荷塘', py: 'he2 tang2', fr: 'Étang de lotus', price: 220 },
  { id: 'fenetre', hz: '花窗', py: 'hua1 chuang1', fr: 'Fenêtre ajourée', price: 260 },
  // Cadres prestigieux : gagnés par un exploit, avec une lueur animée
  { id: 'panlong', hz: '盘龙', py: 'pan2 long2', fr: 'Dragon enroulé', price: 0, rare: true, unlock: { type: 'lessons', need: 16 } },
  { id: 'fenghuang', hz: '丹凤', py: 'dan1 feng4', fr: 'Phénix vermillon', price: 0, rare: true, unlock: { type: 'streak', need: 60 } },
  { id: 'haishui', hz: '海水江崖', py: 'hai3 shui3|jiang1 ya2', fr: 'Vagues et montagnes', price: 0, rare: true, unlock: { type: 'words', need: 250 } },
];
export const frameOf = id => FRAMES.find(f => f.id === id);

// Objets utiles (boutique)
export const OBJETS = [
  { id: 'lanterne', art: 'lanterne', hz: '灯笼', py: 'deng1 long5', fr: 'Lanterne de série', price: 50, max: 2,
    desc: 'Si vous oubliez un jour, elle s’allume à votre place : votre série de jours continue. On peut en garder 2.' },
  { id: 'encens', art: 'encens', hz: '香', py: 'xiang1', fr: 'Bâton d’encens', price: 60,
    desc: 'Il s’allume dès l’achat : toute l’XP gagnée compte double pendant 30 minutes.' },
  { id: 'fudai', art: 'fudai', hz: '福袋', py: 'fu2 dai4', fr: 'Sac surprise', price: 100,
    desc: 'Le sac porte-bonheur : une image, une couleur ou un cadre au hasard, parfois une image rare du coffre.' },
];

// Défis du jour possibles
const CHALLENGES = [
  { id: 'correct', target: 10, label: 'Donner 10 bonnes réponses' },
  { id: 'tones', target: 8, label: 'Reconnaître 8 tons à l’oreille' },
  { id: 'cards', target: 15, label: 'Réviser 15 cartes' },
  { id: 'trace', target: 2, label: 'Tracer 2 caractères' },
  { id: 'part', target: 2, label: 'Terminer 2 parties de la série' },
  { id: 'combo', target: 6, label: 'Faire un combo de 6' },
  { id: 'speak', target: 3, label: 'Prononcer 3 mots' },
  { id: 'ordre', target: 3, label: 'Remettre 3 phrases dans l’ordre' },
];

/* ---------- État ---------- */

// Titres de lettré : affichés sous le pseudo, débloqués par la progression
export const TITLES = [
  { id: 'tons', zh: '声调大师', fr: 'Maître des tons', unlock: { type: 'tones', need: 50 } },
  { id: 'calligraphe', zh: '书法家', fr: 'Calligraphe', unlock: { type: 'traced', need: 10 } },
  { id: 'assidu', zh: '勤学士', fr: 'Lettré assidu', unlock: { type: 'streak', need: 7 } },
  { id: 'erudit', zh: '博学君子', fr: 'Érudit', unlock: { type: 'words', need: 150 } },
  { id: 'joueur', zh: '游侠', fr: 'Joueur', unlock: { type: 'games', need: 4 } },
  { id: 'conteur', zh: '说书人', fr: 'Conteur', unlock: { type: 'stories', need: 8 } },
  { id: 'voyageur', zh: '远行客', fr: 'Voyageur', unlock: { type: 'lessons', need: 16 } },
  { id: 'laureat', zh: '文魁', fr: 'Lauréat des brevets', unlock: { type: 'brevets', need: 5 } },
  { id: 'vedette', zh: '名角', fr: 'Vedette de la scène', unlock: { type: 'scenes', need: 6 } },
  { id: 'moke', zh: '墨客', fr: 'Lettré de l’encre', unlock: { type: 'scrolls', need: 3 } },
  { id: 'zhiyin', zh: '知音', fr: 'Ami fidèle', unlock: { type: 'friends', need: 5 } },
  { id: 'festif', zh: '节庆达人', fr: 'Expert des fêtes', unlock: { type: 'fetes', need: 3 } },
  { id: 'jardinier', zh: '园丁', fr: 'Jardinier', unlock: { type: 'garden', need: 15 } },
  { id: 'sage', zh: '圣贤', fr: 'Sage', unlock: { type: 'words', need: 300 } },
  { id: 'perseverant', zh: '持之以恒', fr: 'Persévérant', unlock: { type: 'streak', need: 30 } },
  { id: 'daru', zh: '大儒', fr: 'Grand lettré', unlock: { type: 'level', need: 30 } },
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

const stepXp = lv => 100 + 40 * (lv - 1); // XP pour passer du niveau lv au suivant

export function levelInfo(xp = g.xp) {
  let lv = 1, base = 0;
  while (xp >= base + stepXp(lv)) { base += stepXp(lv); lv++; }
  return { lv, into: xp - base, need: stepXp(lv) };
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

function progressChallenge(id, amount = 1, mode = 'add') {
  const list = dailyChallenges();
  const c = list.find(x => x.id === id);
  if (!c || c.done) return;
  const cur = g.daily.prog[id] || 0;
  g.daily.prog[id] = mode === 'max' ? Math.max(cur, amount) : cur + amount;
  if (g.daily.prog[id] >= c.target) {
    g.daily.done[id] = true;
    gain(40, 15, `Défi réussi : ${c.label}`);
    if (!g.daily.bonus && g.daily.ids.every(x => g.daily.done[x])) {
      g.daily.bonus = true;
      gain(50, 20, 'Les 3 défis du jour sont réussis !');
    }
  }
}

/* ---------- Gains et récompenses ---------- */

const queue = [];
let showing = false;

// Vrai pendant les gains d'un jeu (mini-jeu, scène, duel) : eux seuls sont divisés par deux quand Bao dort
let playing = false;

function gain(x, c = Math.floor(x / 8), why = '') {
  // Bao dort : les jeux rapportent moitié moins d'XP et de pièces (apprendre n'est jamais freiné)
  if (playing && asleep()) { x /= 2; c = Math.floor(c / 2); why = why ? `${why} (Bao dort : gains ÷ 2)` : 'Bao dort : gains ÷ 2'; }
  // Encens allumé : XP double
  if (boostLeft()) { x *= 2; why = why ? `${why} · encens : XP × 2` : 'Encens : XP × 2'; }
  const before = levelInfo().lv;
  g.xp += Math.round(x);
  g.coins += c;
  persist();
  pop(`+${Math.round(x)} XP`, why);
  const after = levelInfo().lv;
  if (after > before) {
    g.coins += 25 * (after - before);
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
  if (LESSONS.every(l => isLessonDone(l.id))) unlock('allLessons');
  const s = streak();
  if (s >= 3) unlock('streak3');
  if (s >= 7) unlock('streak7');
  if (s >= 30) unlock('streak30');
  const m = WORDS.filter(isMastered).length;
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
  if (f.scenes >= 6) unlock('journee');
  if (f.scrolls >= 1) unlock('rouleau');
  if (f.garden >= 10) unlock('jardin10');
  if (f.friends >= 1) unlock('ami');
  if (f.friends >= 10) unlock('amis10');
  if (f.fetes >= 3) unlock('fetes3');
  if (new Set(Object.keys(g.festivals || {}).map(k => k.split('-')[0])).size >= 9) unlock('fetes9');
  if (load('zodiac', null)) unlock('signe');
  if (f.level >= 10) unlock('niveau10');
  if (f.level >= 20) unlock('niveau20');
  progressUnlocks();
  checkTrophies();
  checks.forEach(fn => fn());
}

function checkGoal() {
  if (g.goalDay !== today() && todayCount() >= settings.goal) {
    g.goalDay = today();
    persist();
    gain(50, 10, 'Objectif du jour atteint !');
  }
}

// Pièces gagnées sans XP (récolte du jardin…)
export function earnCoins(n, why = '') {
  g.coins += n;
  persist();
  pop(`+${n} pièces`, why);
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
  else if (event === 'lesson' || event === 'brevet' || event === 'exam') firecrackers('grande');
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
    // Tracé : 15 XP sans faute, 8 sinon ; de mémoire (sans modèle) : 20 ou 10. Les indices réduisent l'XP.
    case 'trace': g.counts.traced++; logActivity(true); gain((ctx.memory ? (ctx.perfect ? 20 : 10) : (ctx.perfect ? 15 : 8)) * (ctx.factor ?? 1)); progressChallenge('trace'); if (ctx.shenpin) unlock('shenpin'); break;
    case 'fete-mission': gain(30, 10, 'Mission de fête réussie !'); break;
    case 'part': gain(30, 8, 'Partie terminée !'); progressChallenge('part'); break;
    case 'lesson': gain(100, 30, 'Unité terminée !'); break;
    case 'brevet': gain(150, 60, 'Brevet obtenu !'); break;
    case 'story': gain(40, 15, 'Histoire comprise !'); break;
    case 'game':
      g.counts.games = { ...(g.counts.games || {}), [ctx.id]: true };
      g.counts.played = (g.counts.played || 0) + 1;
      gain(Math.min(ctx.xp || 10, 150), Math.round((ctx.xp || 10) / 6), 'Partie terminée !');
      tire('jeu');
      break;
    case 'exam': gain(300, 150, 'Examen impérial réussi !'); break;
    case 'scene': gain(ctx.xp || 40, Math.round((ctx.xp || 40) / 5), 'Scène réussie !'); tire('scene'); break;
    case 'quiz-end':
      if (ctx.perfect) gain(50 * mult, 20, 'Sans faute !');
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
  showing = true;
  const item = queue.shift();
  const box = $('#reward');
  let html;
  if (item.type === 'level') {
    const gr = item.newGrade;
    html = `
      <div class="reward-card">
        <div class="sparkles" aria-hidden="true">${'<i></i>'.repeat(14)}</div>
        <p class="eyebrow">Niveau supérieur</p>
        <div class="reward-level">${item.lv}</div>
        ${gr ? `
          <p class="small muted">Nouveau grade impérial</p>
          ${sealHTML(gr.hz, 'big')}
          <h3>${gr.fr}</h3>
          <p class="small">${pinyinHTML(gr.py)} — ${gr.desc}</p>` : `<h3>Bravo, continuez !</h3>`}
        <p class="reward-coins">${coinIcon()} +25 pièces</p>
        <button class="btn wide" data-act="reward-close">Continuer</button>
      </div>`;
  } else if (item.type === 'trophy') {
    const tr = TROPHIES.find(x => x.id === item.id);
    let won = 0;
    for (let t = item.from + 1; t <= item.tier; t++) won += TIERS[t].coins;
    html = `
      <div class="reward-card">
        <div class="sparkles" aria-hidden="true">${'<i></i>'.repeat(12)}</div>
        <p class="eyebrow">Trophée ${TIERS[item.tier].fr.toLowerCase()}</p>
        <div class="reward-cup"><span class="troph-cup">${trophyCup(item.tier)}<span class="troph-ic">${art(tr.art)}</span></span></div>
        <h3>${esc(tr.fr)} <span class="hz-inline">${hz(tr.zh)}</span></h3>
        <p class="small muted">${esc(cap(tr.desc(tr.need[item.tier - 1])))}</p>
        <p class="reward-coins">${coinIcon()} +${won} pièces</p>
        <button class="btn wide" data-act="reward-close">Magnifique !</button>
      </div>`;
  } else {
    const b = BADGES.find(x => x[0] === item.id);
    html = `
      <div class="reward-card">
        <div class="sparkles" aria-hidden="true">${'<i></i>'.repeat(10)}</div>
        <p class="eyebrow">Badge débloqué</p>
        ${sealHTML(b[1], 'big round')}
        <h3>${b[2]}</h3>
        <p class="small muted">${b[3]}</p>
        <p class="reward-coins">${coinIcon()} +50 pièces</p>
        <button class="btn wide" data-act="reward-close">Super !</button>
      </div>`;
  }
  box.innerHTML = html;
  box.classList.add('open');
  // Célébration : gong + dragon pour un nouveau grade, carillon pour un badge
  if (item.type === 'level') { victory('grande'); confetti({ count: 80 }); if (item.newGrade) dragonFlight(); }
  else if (item.type === 'trophy' && item.tier === 3) { victory('grande'); confetti({ count: 80 }); }
  else { victory('petite'); confetti({ count: 50 }); }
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
      <h2>Les examens impériaux</h2>
      <p class="muted small">Pendant plus de 1 300 ans, la Chine a recruté ses fonctionnaires par des examens. Gagnez de l’expérience pour gravir les grades !</p>
      <ol class="grade-ladder">${GRADES.map(gr => `
        <li class="${lv >= gr.lv ? 'got' : ''} ${gradeOf(lv) === gr ? 'current' : ''}">
          ${sealHTML(gr.hz)}
          <div><b>${gr.fr}</b> <span class="muted small">· niveau ${gr.lv}</span><br><span class="small">${pinyinHTML(gr.py)}</span><br><span class="small muted">${gr.desc}</span></div>
        </li>`).join('')}</ol>
    </div>`);
}

export function openBadges() {
  openSheet(`
    <div class="sheet-list">
      <h2>Badges <span class="muted small">${badgeCount()} / ${BADGES.length}</span></h2>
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
export const itemCount = id => (g.items || {})[id] || 0;
export const boostLeft = () => Math.max(0, (g.boostUntil || 0) - Date.now());
const ownsOf = { avatar: id => ownsAvatar(id), skin: id => ownsSkin(id), frame: id => ownsFrame(id) };
export const owns = (kind, id) => !!ownsOf[kind]?.(id);

// Achat d'un article au prix donné (promo ou marchandage compris) ; renvoie false si impossible
export function purchase(kind, id, price) {
  if (g.coins < price) return false;
  if (kind === 'avatar') { if (ownsAvatar(id)) return false; g.avatars.push(id); if (g.profile) g.profile.avatar = id; }
  else if (kind === 'skin') { if (ownsSkin(id)) return false; g.skins.push(id); g.skin = id; }
  else if (kind === 'frame') { if (ownsFrame(id)) return false; g.frames = [...(g.frames || []), id]; g.frame = id; }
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
  gain(60, 0, 'Événement de fête terminé !');
  checkBadges();
  return { avatar: avatarOf(fete.avatar), coins: 100, already };
}
export const festivalClaimed = fete => !!(g.festivals || {})[`${fete.id}-${fete.year}`];

/* ---------- Déblocages progressifs (images, couleurs, titres) ---------- */

const UNLOCK_TEXT = {
  level: n => `niveau ${n}`,
  lessons: n => `${n} unités`,
  streak: n => `série de ${n} jours`,
  words: n => `${n} mots maîtrisés`,
  brevets: n => `${n} brevet${n > 1 ? 's' : ''}`,
  stories: n => `${n} histoires lues`,
  games: n => `${n} mini-jeux essayés`,
  tones: n => `${n} tons reconnus`,
  traced: n => `${n} caractères tracés`,
  scenes: n => `${n} scènes du jeu de rôle`,
  scrolls: n => `${n} rouleau${n > 1 ? 'x' : ''} de calligraphie`,
  friends: n => `${n} ami${n > 1 ? 's' : ''}`,
  fetes: n => `${n} fête${n > 1 ? 's' : ''} chinoise${n > 1 ? 's' : ''}`,
  garden: n => `${n} éléments du jardin`,
};
export const unlockHint = u => (u ? `<svg class="art lock-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg> ${UNLOCK_TEXT[u.type](u.need)}` : '');

// Chiffres fournis par d'autres écrans (jeu de rôle, pinceau, jardin, amis)
const FACTS = {};
export const registerFact = (key, fn) => { FACTS[key] = fn; };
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
    stories: Object.keys(load('stories', {})).length,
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
    if (metUnlock(a.unlock, f) && !g.avatars.includes(a.id)) { g.avatars.push(a.id); toast(`Image débloquée : ${a.fr}`); }
  });
  SKINS.forEach(sk => {
    if (metUnlock(sk.unlock, f) && !g.skins.includes(sk.id)) { g.skins.push(sk.id); toast(`Couleur débloquée : ${sk.fr}`); }
  });
  TITLES.forEach(t => {
    if (metUnlock(t.unlock, f) && !g.titles[t.id]) { g.titles[t.id] = today(); toast(`Titre obtenu : ${t.fr}`); }
  });
  FRAMES.forEach(fr => {
    if (metUnlock(fr.unlock, f) && !ownsFrame(fr.id)) { g.frames = [...(g.frames || []), fr.id]; toast(`Cadre prestigieux débloqué : ${fr.fr}`); }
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
  las: 'Bao commence à fatiguer.',
  fatigue: 'Bao est fatigué : une petite pause, ou une tasse de thé ?',
  epuise: 'Bao est épuisé… Encore un peu et il va s’endormir.',
  dort: 'Bao s’est endormi : les mini-jeux, les scènes et les duels rapportent moitié moins tant qu’il se repose. Apprendre n’est pas touché.',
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

export const TIERS = [null, { id: 'bronze', fr: 'Bronze', coins: 20 }, { id: 'argent', fr: 'Argent', coins: 50 }, { id: 'or', fr: 'Or', coins: 100 }];
const PHRASES = SITUATIONS.reduce((n, s) => n + s.phrases.length, 0);
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
const GARDEN_SIZE = 37; // éléments du jardin (js/views/jardin.js)

export const TROPHIES = [
  { id: 'mots', fr: 'Vocabulaire', zh: '词汇', art: 'livre', fact: 'words', need: [25, 100, 250], unit: 'mots maîtrisés', desc: n => `${n} mots maîtrisés` },
  { id: 'serie', fr: 'Assiduité', zh: '坚持', art: 'flamme', fact: 'streak', need: [7, 30, 100], unit: 'jours de suite', desc: n => `une série de ${n} jours` },
  { id: 'lecons', fr: 'Série', zh: '课程', art: 'carte', fact: 'lessons', need: [4, 10, LESSONS.length], unit: 'unités', desc: n => (n === LESSONS.length ? 'toutes les unités' : `${n} unités terminées`) },
  { id: 'reponses', fr: 'Bonnes réponses', zh: '答对', art: 'cible', fact: 'correct', need: [100, 500, 2000], unit: 'bonnes réponses', desc: n => `${n} bonnes réponses` },
  { id: 'tons', fr: 'Oreille musicale', zh: '声调', art: 'tons', fact: 'tones', need: [50, 300, 1000], unit: 'tons reconnus', desc: n => `${n} tons reconnus` },
  { id: 'pinceau', fr: 'Calligraphe', zh: '书法', art: 'pinceau', fact: 'traced', need: [10, 50, 200], unit: 'caractères tracés', desc: n => `${n} caractères tracés` },
  { id: 'brevets', fr: 'Diplômé', zh: '证书', art: 'diplome', fact: 'brevets', need: [3, 8, 17], unit: 'brevets', desc: n => (n === 17 ? 'tous les brevets' : `${n} brevets obtenus`) },
  { id: 'examens', fr: 'Examens impériaux', zh: '科举', art: 'rouleau', fact: 'exams', need: [1, 2, 4], unit: 'examens', one: 'examen', desc: n => (n === 4 ? 'les 4 examens impériaux' : plural(n, 'examen impérial réussi', 'examens impériaux réussis')) },
  { id: 'jeux', fr: 'Joueur', zh: '游戏', art: 'mahjong', fact: 'played', need: [10, 50, 200], unit: 'parties', desc: n => `${n} parties de mini-jeux` },
  { id: 'scenes', fr: 'Comédien', zh: '演员', art: 'opera', fact: 'scenes', need: [2, 4, SCENES.length], unit: 'scènes', desc: n => (n === SCENES.length ? 'toute « Une journée en Chine »' : `${n} scènes du jeu de rôle`) },
  { id: 'histoires', fr: 'Lecteur', zh: '读者', art: 'histoires', fact: 'stories', need: [2, 5, STORIES.length], unit: 'histoires', desc: n => (n === STORIES.length ? 'toutes les histoires' : `${n} histoires lues`) },
  { id: 'voyage', fr: 'Prêt à partir', zh: '旅行', art: 'valise', fact: 'phrases', need: [10, 30, PHRASES], unit: 'phrases de survie', desc: n => (n === PHRASES ? 'toutes les phrases de survie' : `${n} phrases de survie sues`) },
  { id: 'fetes', fr: 'Fêtes chinoises', zh: '节日', art: 'lanterne', fact: 'fetes', need: [1, 4, 9], unit: 'fêtes', one: 'fête', desc: n => plural(n, 'fête célébrée', 'fêtes célébrées') },
  { id: 'jardin', fr: 'Jardinier', zh: '园丁', art: 'jardin', fact: 'garden', need: [5, 20, GARDEN_SIZE], unit: 'éléments du jardin', desc: n => (n === GARDEN_SIZE ? 'le jardin complet' : `${n} éléments du jardin`) },
  { id: 'amis', fr: 'Amitié', zh: '友谊', art: 'amis', fact: 'friends', need: [1, 5, 15], unit: 'amis', one: 'ami', desc: n => plural(n, 'ami', 'amis') },
  { id: 'niveau', fr: 'Grand lettré', zh: '学者', art: 'etoile', fact: 'level', need: [5, 15, 30], unit: 'niveaux', desc: n => `niveau ${n}` },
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
  if (silent) setTimeout(() => toast(`${silent} trophée${silent > 1 ? 's' : ''} déjà mérité${silent > 1 ? 's' : ''} : à voir dans Profil › Trophées`), 1500);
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
