import { locale, tx, isFr } from './i18n.js';
// Fêtes chinoises : chaque fête ouvre un événement (missions + récompense exclusive) pendant quelques jours.
// Dates du calendrier lunaire converties en dates grégoriennes (heure de Chine), vérifiées par un calcul astronomique.
// Clé = année lunaire (pour Laba, la fête tombe en janvier de l'année suivante).
// shortcut: dates écrites jusqu'à 2032 (après, plus aucune fête, sans erreur), à prolonger avant fin 2032.
const DATES = {
  nouvelan: { 2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13', 2030: '2030-02-03', 2031: '2031-01-23', 2032: '2032-02-11' },
  lanternes: { 2026: '2026-03-03', 2027: '2027-02-20', 2028: '2028-02-09', 2029: '2029-02-27', 2030: '2030-02-17', 2031: '2031-02-06', 2032: '2032-02-25' },
  qingming: { 2026: '2026-04-05', 2027: '2027-04-05', 2028: '2028-04-04', 2029: '2029-04-04', 2030: '2030-04-05', 2031: '2031-04-05', 2032: '2032-04-04' },
  bateaux: { 2026: '2026-06-19', 2027: '2027-06-09', 2028: '2028-05-28', 2029: '2029-06-16', 2030: '2030-06-05', 2031: '2031-06-24', 2032: '2032-06-12' },
  qixi: { 2026: '2026-08-19', 2027: '2027-08-08', 2028: '2028-08-26', 2029: '2029-08-16', 2030: '2030-08-05', 2031: '2031-08-24', 2032: '2032-08-12' },
  lune: { 2026: '2026-09-25', 2027: '2027-09-15', 2028: '2028-10-03', 2029: '2029-09-22', 2030: '2030-09-12', 2031: '2031-10-01', 2032: '2032-09-19' },
  chongyang: { 2026: '2026-10-18', 2027: '2027-10-08', 2028: '2028-10-26', 2029: '2029-10-16', 2030: '2030-10-05', 2031: '2031-10-24', 2032: '2032-10-12' },
  dongzhi: { 2026: '2026-12-22', 2027: '2027-12-22', 2028: '2028-12-21', 2029: '2029-12-21', 2030: '2030-12-22', 2031: '2031-12-22', 2032: '2032-12-21' },
  laba: { 2025: '2026-01-26', 2026: '2027-01-15', 2027: '2028-01-04', 2028: '2029-01-22', 2029: '2030-01-11', 2030: '2031-01-01', 2031: '2032-01-20', 2032: '2033-01-08' },
};

// words : [caractères, pinyin, français] ; quiz : { q, o: [bonne réponse, …autres], why }
export const FETES = [
  { id: 'nouvelan', e: 'petards', hz: '春节', py: 'Chun1 jie2', fr: 'Nouvel An chinois', avatar: 'petards', before: 3, after: 12, deco: 'lanterne',
    wish: '新年快乐', wishPy: 'xin1 nian2|kuai4 le4', wishFr: 'Bonne année !',
    text: 'La plus grande fête de Chine, aussi appelée fête du Printemps. On colle des sentences rouges sur les portes, on allume des pétards, on partage le repas du réveillon en famille et on offre des enveloppes rouges (红包).',
    legend: 'Selon la légende, le monstre Nian (年) sortait chaque fin d’année pour dévorer les villageois. Il avait peur de la couleur rouge et du bruit : depuis, on décore tout en rouge et on fait éclater des pétards.',
    words: [['春节', 'Chun1 jie2', 'fête du Printemps'], ['红包', 'hong2 bao1', 'enveloppe rouge'], ['饺子', 'jiao3 zi5', 'raviolis'], ['鞭炮', 'bian1 pao4', 'pétards'], ['对联', 'dui4 lian2', 'sentences du Nouvel An'], ['年夜饭', 'nian2 ye4 fan4', 'repas du réveillon']],
    quiz: [
      { q: 'Que trouve-t-on dans un 红包 ?', o: ['De l’argent', 'Des bonbons', 'Une lettre', 'Des feuilles de thé'], why: 'On offre des enveloppes rouges remplies d’argent, surtout aux enfants.' },
      { q: 'Pourquoi tout est-il rouge pendant le Nouvel An ?', o: ['Pour effrayer le monstre Nian', 'C’est la couleur de l’hiver', 'Pour imiter le soleil', 'Par hasard'], why: 'Le rouge et le bruit des pétards faisaient fuir le monstre Nian.' },
      { q: 'Que veut dire 新年快乐 ?', o: ['Bonne année', 'Bon anniversaire', 'Bon appétit', 'Bonne nuit'], why: '新年 = nouvelle année, 快乐 = joyeux.' },
      { q: 'Quel autre nom porte le Nouvel An chinois ?', o: ['La fête du Printemps', 'La fête de la Lune', 'La fête des Lanternes', 'La fête de l’Hiver'], why: '春节 signifie « fête du Printemps » : elle annonce la fin de l’hiver.' },
    ] },
  { id: 'lanternes', e: 'lanterne', hz: '元宵节', py: 'Yuan2 xiao1 jie2', fr: 'Fête des Lanternes', avatar: 'tangyuan', before: 1, after: 2, deco: 'lanterne',
    wish: '元宵节快乐', wishPy: 'Yuan2 xiao1 jie2|kuai4 le4', wishFr: 'Bonne fête des Lanternes !',
    text: 'Quinze jours après le Nouvel An, la première pleine lune de l’année clôt les fêtes. On se promène parmi les lanternes, on devine les énigmes écrites dessus (灯谜) et on mange des 汤圆, boulettes de riz gluant sucrées.',
    legend: 'Les 汤圆 sont rondes comme la pleine lune : elles symbolisent la famille réunie (团圆). Ce soir-là, on assiste aussi à des danses du lion et du dragon.',
    words: [['元宵', 'yuan2 xiao1', 'nuit de la première pleine lune'], ['灯笼', 'deng1 long5', 'lanterne'], ['灯谜', 'deng1 mi2', 'énigme de lanterne'], ['汤圆', 'tang1 yuan2', 'boulettes de riz gluant'], ['舞狮', 'wu3 shi1', 'danse du lion'], ['团圆', 'tuan2 yuan2', 'être réunis']],
    quiz: [
      { q: 'Quand a lieu la fête des Lanternes ?', o: ['15 jours après le Nouvel An', 'Le jour du Nouvel An', 'Au milieu de l’été', 'À la fin de l’année'], why: 'Elle tombe le 15e jour du 1er mois lunaire, à la première pleine lune.' },
      { q: 'Qu’écrit-on sur les lanternes ?', o: ['Des énigmes', 'Des recettes', 'Des noms d’animaux', 'Des numéros de chance'], why: 'Deviner les 灯谜 est un jeu traditionnel de cette soirée.' },
      { q: 'Que sont les 汤圆 ?', o: ['Des boulettes de riz gluant', 'Des nouilles', 'Des gâteaux de lune', 'Des raviolis frits'], why: 'Ce sont des boulettes sucrées, souvent fourrées au sésame noir.' },
      { q: 'Pourquoi les 汤圆 sont-elles rondes ?', o: ['Elles symbolisent la famille réunie', 'Pour rouler plus vite', 'Pour imiter le soleil', 'Pour cuire plus vite'], why: 'Rond (圆) évoque la réunion (团圆) de la famille.' },
    ] },
  { id: 'qingming', e: 'saule', hz: '清明节', py: 'Qing1 ming2 jie2', fr: 'Fête de Qingming', avatar: 'cerfvolant', before: 2, after: 3, deco: 'cerfvolant',
    wish: '清明安康', wishPy: 'Qing1 ming2|an1 kang1', wishFr: 'Paix et santé pour Qingming',
    text: 'La fête de la « clarté pure », au début du printemps. Les familles honorent leurs ancêtres en nettoyant leurs tombes (扫墓), puis se promènent dans la nature qui reverdit (踏青) et font voler des cerfs-volants.',
    legend: 'C’est une fête du souvenir : on ne se souhaite pas « 快乐 » (joyeux), mais « 安康 », paix et santé. Dans le sud, on mange des 青团, boulettes vertes parfumées aux herbes.',
    words: [['清明', 'Qing1 ming2', 'clarté pure'], ['扫墓', 'sao3 mu4', 'entretenir les tombes'], ['祖先', 'zu3 xian1', 'ancêtres'], ['踏青', 'ta4 qing1', 'promenade de printemps'], ['风筝', 'feng1 zheng1', 'cerf-volant'], ['春天', 'chun1 tian1', 'printemps']],
    quiz: [
      { q: 'Que fait-on pour honorer les ancêtres à Qingming ?', o: ['On nettoie leurs tombes', 'On allume des pétards', 'On mange des gâteaux de lune', 'On fait une course de bateaux'], why: '扫墓 : on balaie les tombes et on y dépose des fleurs et des offrandes.' },
      { q: 'Quel jeu est traditionnel à Qingming ?', o: ['Le cerf-volant', 'Le mahjong', 'Les échecs chinois', 'La course de bateaux'], why: 'Le vent du printemps est idéal pour les cerfs-volants (风筝).' },
      { q: 'Que veut dire 踏青 ?', o: ['Se promener dans la nature au printemps', 'Planter du riz', 'Nettoyer la maison', 'Boire du thé vert'], why: 'Littéralement « fouler le vert » : on profite de l’herbe nouvelle.' },
      { q: 'Pourquoi ne dit-on pas « 清明快乐 » ?', o: ['C’est une fête du souvenir des défunts', 'C’est un mot grossier', '快乐 veut dire « hiver »', 'On ne parle pas ce jour-là'], why: 'On préfère souhaiter 安康 : paix et santé.' },
    ] },
  { id: 'bateaux', e: 'bateau', hz: '端午节', py: 'Duan1 wu3 jie2', fr: 'Fête des Bateaux-dragons', avatar: 'bateau', before: 3, after: 4, deco: 'dragon',
    wish: '端午安康', wishPy: 'Duan1 wu3|an1 kang1', wishFr: 'Bonne fête des Bateaux-dragons !',
    text: 'Des courses de longs bateaux à tête de dragon et des 粽子, du riz gluant enveloppé dans des feuilles de bambou. On accroche aussi de petits sachets parfumés (香包) pour éloigner les maladies.',
    legend: 'On honore le poète 屈原 (Qū Yuán), qui se jeta dans une rivière il y a plus de 2 000 ans. Les villageois partirent en bateau pour le sauver et jetèrent du riz dans l’eau pour que les poissons épargnent son corps.',
    words: [['龙舟', 'long2 zhou1', 'bateau-dragon'], ['粽子', 'zong4 zi5', 'riz gluant en feuilles'], ['屈原', 'Qu1 Yuan2', 'Qu Yuan, le poète'], ['诗人', 'shi1 ren2', 'poète'], ['比赛', 'bi3 sai4', 'compétition'], ['香包', 'xiang1 bao1', 'sachet parfumé']],
    quiz: [
      { q: 'En l’honneur de qui célèbre-t-on cette fête ?', o: ['Le poète Qu Yuan', 'Le premier empereur', 'Confucius', 'Le roi des singes'], why: '屈原 était un poète et ministre loyal du royaume de Chu.' },
      { q: 'Que mange-t-on ?', o: ['Des 粽子', 'Des gâteaux de lune', 'Des 汤圆', 'Des raviolis'], why: 'Les 粽子 : riz gluant enveloppé dans des feuilles de bambou.' },
      { q: 'Pourquoi jetait-on du riz dans la rivière ?', o: ['Pour que les poissons épargnent Qu Yuan', 'Pour nourrir les dragons', 'Pour faire de la soupe', 'Pour remercier la pluie'], why: 'Le riz devait nourrir les poissons à la place du poète.' },
      { q: 'Que signifie 龙舟 ?', o: ['Bateau-dragon', 'Dragon volant', 'Grand fleuve', 'Course à pied'], why: '龙 = dragon, 舟 = bateau.' },
    ] },
  { id: 'qixi', e: 'voielactee', hz: '七夕', py: 'Qi1 xi1', fr: 'Qixi, fête des amoureux', avatar: 'voielactee', before: 3, after: 2, deco: 'etincelles',
    wish: '七夕快乐', wishPy: 'Qi1 xi1|kuai4 le4', wishFr: 'Joyeux Qixi !',
    text: 'Le 7e soir du 7e mois lunaire, on célèbre l’amour. On regarde les étoiles Véga et Altaïr, qui représentent deux amoureux séparés par la Voie lactée (银河).',
    legend: 'La tisserande céleste 织女 (Zhīnǚ) et le bouvier 牛郎 (Niúláng) s’aimaient, mais les dieux les séparèrent par un fleuve d’étoiles. Une fois par an, des milliers de pies forment un pont (鹊桥) pour qu’ils se retrouvent.',
    words: [['七夕', 'Qi1 xi1', 'le 7e soir'], ['牛郎', 'Niu2 lang2', 'le bouvier'], ['织女', 'Zhi1 nv3', 'la tisserande'], ['银河', 'yin2 he2', 'Voie lactée'], ['喜鹊', 'xi3 que4', 'pie'], ['鹊桥', 'que4 qiao2', 'pont des pies']],
    quiz: [
      { q: 'Qui se retrouve une fois par an à Qixi ?', o: ['Le bouvier et la tisserande', 'Le dragon et le phénix', 'Le soleil et la lune', 'Deux empereurs'], why: '牛郎 et 织女, les amoureux de la légende.' },
      { q: 'Qu’est-ce qui les sépare ?', o: ['La Voie lactée', 'Une montagne', 'La Grande Muraille', 'Un océan'], why: 'Un fleuve d’étoiles : 银河, littéralement « fleuve d’argent ».' },
      { q: 'Quels oiseaux forment un pont pour les réunir ?', o: ['Des pies', 'Des grues', 'Des canards', 'Des paons'], why: 'Le 鹊桥, pont des pies (喜鹊).' },
      { q: 'À quelle fête occidentale compare-t-on Qixi ?', o: ['La Saint-Valentin', 'Noël', 'Halloween', 'Pâques'], why: 'C’est la fête des amoureux en Chine.' },
    ] },
  { id: 'lune', e: 'gateau', hz: '中秋节', py: 'Zhong1 qiu1 jie2', fr: 'Fête de la Lune', avatar: 'lanternes', before: 3, after: 4, deco: 'lanterne',
    wish: '中秋快乐', wishPy: 'Zhong1 qiu1|kuai4 le4', wishFr: 'Bonne fête de la Lune !',
    text: 'Au milieu de l’automne, les familles se réunissent pour admirer la pleine lune, la plus belle de l’année, en partageant des gâteaux de lune (月饼).',
    legend: 'La belle 嫦娥 (Cháng’é) but un élixir d’immortalité et s’envola jusqu’à la lune, où elle vit depuis avec le lapin de jade (玉兔). Ce soir-là, on lève les yeux vers elle.',
    words: [['中秋', 'Zhong1 qiu1', 'mi-automne'], ['月亮', 'yue4 liang5', 'lune'], ['月饼', 'yue4 bing3', 'gâteau de lune'], ['赏月', 'shang3 yue4', 'admirer la lune'], ['嫦娥', 'Chang2 e2', 'Chang’e'], ['玉兔', 'yu4 tu4', 'lapin de jade']],
    quiz: [
      { q: 'Que mange-t-on pour la fête de la Lune ?', o: ['Des gâteaux de lune', 'Des 粽子', 'Des 汤圆', 'Des raviolis'], why: 'Les 月饼, ronds comme la pleine lune.' },
      { q: 'Qui vit sur la lune selon la légende ?', o: ['Chang’e et le lapin de jade', 'Le roi des singes', 'Un dragon', 'Qu Yuan'], why: '嫦娥 et 玉兔.' },
      { q: 'Que fait la famille ce soir-là ?', o: ['Elle admire la pleine lune', 'Elle nettoie les tombes', 'Elle fait voler des cerfs-volants', 'Elle grimpe sur une montagne'], why: '赏月 : admirer la lune ensemble.' },
      { q: 'Que veut dire 团圆 ?', o: ['Être réunis', 'Être en vacances', 'Être rond', 'Être riche'], why: 'La pleine lune, ronde, symbolise la famille réunie.' },
    ] },
  { id: 'chongyang', e: 'chrysantheme', hz: '重阳节', py: 'Chong2 yang2 jie2', fr: 'Fête du Double Neuf', avatar: 'montagne', before: 3, after: 3, deco: 'chrysantheme',
    wish: '重阳节快乐', wishPy: 'Chong2 yang2 jie2|kuai4 le4', wishFr: 'Bonne fête du Double Neuf !',
    text: 'Le 9e jour du 9e mois lunaire, on grimpe en hauteur (登高), on admire les chrysanthèmes (菊花) et on pense aux personnes âgées : c’est aussi devenu la journée des aînés.',
    legend: 'Le chiffre 九 (jiǔ) se prononce comme 久 (jiǔ), « longtemps ». Le double neuf est donc un vœu de longue vie : on rend visite aux grands-parents.',
    words: [['重阳', 'Chong2 yang2', 'Double Neuf'], ['登高', 'deng1 gao1', 'grimper en hauteur'], ['菊花', 'ju2 hua1', 'chrysanthème'], ['老人', 'lao3 ren2', 'personne âgée'], ['长寿', 'chang2 shou4', 'longue vie'], ['爬山', 'pa2 shan1', 'faire de la montagne']],
    quiz: [
      { q: 'À qui pense-t-on particulièrement ce jour-là ?', o: ['Aux personnes âgées', 'Aux bébés', 'Aux poissons', 'Aux empereurs'], why: 'C’est la journée des aînés : on rend visite aux grands-parents.' },
      { q: 'Que fait-on traditionnellement ?', o: ['On grimpe en hauteur', 'On fait une course de bateaux', 'On allume des pétards', 'On mange des 粽子'], why: '登高 : monter sur une colline ou une montagne.' },
      { q: 'Quelle fleur admire-t-on ?', o: ['Le chrysanthème', 'Le lotus', 'La fleur de prunier', 'La pivoine'], why: 'Le 菊花 fleurit en automne.' },
      { q: 'Pourquoi le chiffre 9 évoque-t-il la longue vie ?', o: ['九 se prononce comme 久, « longtemps »', 'Les tortues ont 9 vies', 'Le 9 est rond', 'L’automne dure 9 jours'], why: 'Les jeux de sons (homophones) sont très importants en chinois.' },
    ] },
  { id: 'dongzhi', e: 'flocon', hz: '冬至', py: 'Dong1 zhi4', fr: 'Solstice d’hiver', avatar: 'bonhomme', before: 2, after: 3, deco: 'flocon',
    wish: '冬至快乐', wishPy: 'Dong1 zhi4|kuai4 le4', wishFr: 'Joyeux solstice d’hiver !',
    text: 'La nuit la plus longue de l’année. Les familles se réunissent : dans le nord, on mange des raviolis (饺子) ; dans le sud, des boulettes de riz (汤圆). Un proverbe dit : 冬至大如年, « le solstice est aussi important que le Nouvel An ».',
    legend: 'Un médecin de l’Antiquité, Zhang Zhongjing, vit des pauvres aux oreilles gelées. Il leur offrit une soupe de raviolis en forme d’oreille : depuis, on dit que manger des 饺子 au solstice protège les oreilles du froid.',
    words: [['冬至', 'Dong1 zhi4', 'solstice d’hiver'], ['冬天', 'dong1 tian1', 'hiver'], ['饺子', 'jiao3 zi5', 'raviolis'], ['汤圆', 'tang1 yuan2', 'boulettes de riz'], ['耳朵', 'er3 duo5', 'oreille'], ['冷', 'leng3', 'froid']],
    quiz: [
      { q: 'Qu’a de particulier le jour du 冬至 ?', o: ['C’est la nuit la plus longue de l’année', 'C’est le jour le plus chaud', 'Il n’y a pas de lune', 'C’est le premier jour de l’année'], why: 'Ensuite, les jours rallongent peu à peu.' },
      { q: 'Que mange-t-on dans le nord de la Chine ?', o: ['Des raviolis', 'Des gâteaux de lune', 'Des 粽子', 'De la glace'], why: 'Des 饺子, chauds et réconfortants.' },
      { q: 'Selon la légende, pourquoi les raviolis ont-ils la forme d’une oreille ?', o: ['Un médecin les offrait pour protéger les oreilles du gel', 'Pour écouter l’hiver', 'Pour ressembler au lapin de jade', 'Pour faire peur au monstre Nian'], why: 'C’est la légende du médecin Zhang Zhongjing.' },
      { q: 'Que veut dire le proverbe 冬至大如年 ?', o: ['Le solstice est aussi important que le Nouvel An', 'L’hiver dure un an', 'Le froid est très grand', 'Il faut beaucoup manger'], why: '大如年 : « grand comme le Nouvel An ».' },
    ] },
  { id: 'laba', e: 'labazhou', hz: '腊八节', py: 'La4 ba1 jie2', fr: 'Fête de Laba', avatar: 'labazhou', before: 2, after: 3, deco: 'bol',
    wish: '腊八节快乐', wishPy: 'La4 ba1 jie2|kuai4 le4', wishFr: 'Bonne fête de Laba !',
    text: 'Le 8e jour du 12e mois lunaire, on prépare le 腊八粥, une bouillie de riz aux céréales, haricots, fruits secs et jujubes. Dans le nord, on met aussi de l’ail dans du vinaigre : il devient vert comme du jade.',
    legend: 'La fête vient de la tradition bouddhiste : ce jour-là, les temples offraient de la bouillie aux pauvres. On dit : « 过了腊八就是年 », après Laba, c’est déjà le Nouvel An !',
    words: [['腊八', 'La4 ba1', 'le 8 du 12e mois'], ['腊月', 'la4 yue4', '12e mois lunaire'], ['粥', 'zhou1', 'bouillie de riz'], ['腊八粥', 'la4 ba1 zhou1', 'bouillie de Laba'], ['红枣', 'hong2 zao3', 'jujube'], ['大蒜', 'da4 suan4', 'ail']],
    quiz: [
      { q: 'Que mange-t-on à Laba ?', o: ['Une bouillie de riz aux mille ingrédients', 'Des gâteaux de lune', 'Des 粽子', 'Du canard laqué'], why: 'Le 腊八粥 mélange céréales, haricots et fruits secs.' },
      { q: 'Que veut dire 八 dans 腊八 ?', o: ['Huit : le 8e jour du 12e mois', 'Bonheur', 'Hiver', 'Soupe'], why: '八 = huit, 腊 = le 12e mois lunaire.' },
      { q: 'Que dit-on après Laba ?', o: ['Le Nouvel An approche', 'L’été arrive', 'Il faut dormir', 'Les vacances sont finies'], why: '过了腊八就是年 : les préparatifs du Nouvel An commencent.' },
      { q: 'Que devient l’ail conservé dans le vinaigre à Laba ?', o: ['Il devient vert', 'Il devient rouge', 'Il disparaît', 'Il devient sucré'], why: 'Le 腊八蒜 prend une jolie couleur de jade.' },
    ] },
];

// Dans une autre langue que le français, les textes sont remplacés par leur traduction (js/i18n/*-culture.js)
if (!isFr) for (const f of FETES) {
  for (const k of ['fr', 'wishFr', 'text', 'legend']) f[k] = tx(f[k]);
  for (const w of f.words) w[2] = tx(w[2]);
  for (const q of f.quiz) { q.q = tx(q.q); q.o = q.o.map(o => tx(o)); q.why = tx(q.why); }
}

export const feteById = id => FETES.find(f => f.id === id) || null;

const DAY = 86400000;
const dayOf = s => Math.floor(Date.parse(s + 'T00:00:00Z') / DAY);
const localDay = now => Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / DAY);
const forcedId = () => { try { return new URLSearchParams(location.search).get('fete'); } catch { return null; } };

// Toutes les occurrences d'une fête, avec la période de l'événement
function occurrences(f) {
  return Object.entries(DATES[f.id]).map(([year, date]) => {
    const d = dayOf(date);
    return { year, date, day: d, start: d - f.before, end: d + f.after };
  });
}

// Fête en cours (ou null). « now » permet de tester une date précise ; ?fete=id force une fête.
export function currentFete(now = new Date()) {
  const t = localDay(now);
  const forced = forcedId();
  for (const f of FETES) {
    if (forced === f.id) {
      const o = occurrences(f).find(x => x.end >= t) || occurrences(f).at(-1);
      return { ...f, year: 'test', date: o.date, endsIn: 2 };
    }
    for (const o of occurrences(f)) {
      if (t >= o.start && t <= o.end) return { ...f, year: o.year, date: o.date, endsIn: o.end - t };
    }
  }
  return null;
}

// Prochaine occurrence (ou occurrence en cours) d'une fête donnée
export function nextOf(f, now = new Date()) {
  const t = localDay(now);
  const o = occurrences(f).find(x => x.end >= t);
  if (!o) return null;
  return { ...o, current: t >= o.start, inDays: o.start - t, dayIn: o.day - t, endsIn: o.end - t };
}

// Le grand Nouvel An (js/views/nouvelan.js) : une porte par jour, de sept jours avant le jour de l'An à quatorze jours après, et trois jours pour rattraper.
// j : le jour en cours, compté depuis le jour de l'An ; jour0 : le jour de l'An ; prepare : ce que le village a déjà accroché (0 à 4 guirlandes)
export function nouvelAn(now = new Date()) {
  const t = localDay(now), essai = forcedId() === 'nouvelan';
  const o = Object.entries(DATES.nouvelan).map(([an, d]) => ({ an, jour0: dayOf(d) })).find(x => t <= x.jour0 + 17);
  if (!o) return null;
  const j = essai ? 14 : t - o.jour0;
  return { ...o, j, essai, ouvert: j >= -7, prepare: j < -30 ? 0 : j < -14 ? 1 : j < -7 ? 2 : j < -3 ? 3 : 4 };
}

// Prochaine fête à venir (pour l'annoncer)
export function nextFete(now = new Date()) {
  const t = localDay(now);
  let best = null;
  for (const f of FETES) {
    for (const o of occurrences(f)) {
      if (o.start > t && (!best || o.start < best.start)) best = { ...f, ...o, inDays: o.start - t };
    }
  }
  return best;
}

// « 22 décembre 2026 »
export const frDate = (iso, withYear = true) => new Date(iso + 'T00:00:00Z').toLocaleDateString(locale, { day: 'numeric', month: 'long', ...(withYear ? { year: 'numeric' } : {}), timeZone: 'UTC' });
export const frDay = day => frDate(new Date(day * DAY).toISOString().slice(0, 10), false);
