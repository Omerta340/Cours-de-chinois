// Une phrase d'exemple pour chaque mot : la plus courte des phrases de l'app (dialogues, grammaire, histoires,
// scènes) qui a une voix et où le mot apparaît, sinon une phrase écrite pour lui (voix dans voix/).
import { DIALOGUES, GRAMMAR, STORIES } from './data.js';
import { SCENES } from './scenes.js';
import { segment } from './pinyin.js';
import { HAS_VOIX, HAS_AUDIO } from './audio-index.js';
import { tx } from './i18n.js';

// [phrase, pinyin, traduction] des mots qu'aucune phrase de l'app ne contient
export const PROPRES = {
  '不客气': ['不客气，再见！', 'bu2|ke4 qi5,|zai4 jian4!', 'De rien, au revoir !'],
  '没关系': ['没关系，我们明天再去。', 'mei2|guan1 xi5,|wo3 men5|ming2 tian1|zai4|qu4.', 'Ce n’est pas grave, on ira demain.'],
  '对': ['你说得对。', 'ni3|shuo1|de5|dui4.', 'Tu as raison.'],
  '喂': ['喂，你好！我是小明。', 'wei4,|ni3 hao3!|wo3|shi4|Xiao3 Ming2.', 'Allô, bonjour ! C’est Xiaoming.'],
  '先生': ['王先生是医生。', 'Wang2|xian1 sheng5|shi4|yi1 sheng1.', 'M. Wang est médecin.'],
  '小姐': ['李小姐，请喝茶。', 'Li3|xiao3 jie3,|qing3|he1|cha2.', 'Mademoiselle Li, prenez du thé.'],
  '同学': ['他是我的同学。', 'ta1|shi4|wo3 de5|tong2 xue2.', 'C’est mon camarade de classe.'],
  '孩子': ['孩子在睡觉。', 'hai2 zi5|zai4|shui4 jiao4.', 'L’enfant dort.'],
  '大家': ['大家好！', 'da4 jia1|hao3!', 'Bonjour tout le monde !'],
  '介绍': ['我来介绍一下。', 'wo3|lai2|jie4 shao4|yi2 xia4.', 'Je vais faire les présentations.'],
  '姓': ['我姓王，你呢？', 'wo3|xing4|Wang2,|ni3|ne5?', 'Mon nom de famille est Wang, et toi ?'],
  '男': ['他家有两个男孩子。', 'ta1|jia1|you3|liang3|ge4|nan2|hai2 zi5.', 'Il y a deux garçons dans sa famille.'],
  '女': ['我的老师是女的。', 'wo3 de5|lao3 shi1|shi4|nv3 de5.', 'Mon professeur est une femme.'],
  '哥哥': ['我哥哥比我高。', 'wo3|ge1 ge5|bi3|wo3|gao1.', 'Mon grand frère est plus grand que moi.'],
  '弟弟': ['弟弟今年六岁。', 'di4 di5|jin1 nian2|liu4|sui4.', 'Mon petit frère a six ans cette année.'],
  '儿子': ['他儿子是学生。', 'ta1|er2 zi5|shi4|xue2 sheng5.', 'Son fils est élève.'],
  '女儿': ['她女儿很漂亮。', 'ta1|nv3 er2|hen3|piao4 liang5.', 'Sa fille est très jolie.'],
  '丈夫': ['她丈夫在医院工作。', 'ta1|zhang4 fu5|zai4|yi1 yuan4|gong1 zuo4.', 'Son mari travaille à l’hôpital.'],
  '妻子': ['我妻子喜欢喝茶。', 'wo3|qi1 zi5|xi3 huan5|he1|cha2.', 'Ma femme aime boire du thé.'],
  '房间': ['我的房间很小。', 'wo3 de5|fang2 jian1|hen3|xiao3.', 'Ma chambre est toute petite.'],
  '门': ['请开门！', 'qing3|kai1|men2!', 'Ouvrez la porte, s’il vous plaît !'],
  '鱼': ['我不吃鱼。', 'wo3|bu4|chi1|yu2.', 'Je ne mange pas de poisson.'],
  '二': ['今天是二月二日。', 'jin1 tian1|shi4|er4|yue4|er4|ri4.', 'Aujourd’hui, c’est le 2 février.'],
  '零': ['这本书一百零八块。', 'zhe4|ben3|shu1|yi4|bai3|ling2|ba1|kuai4.', 'Ce livre coûte 108 yuans.'],
  '些': ['我想买一些水果。', 'wo3|xiang3|mai3|yi4|xie1|shui3 guo3.', 'Je voudrais acheter quelques fruits.'],
  '少': ['今天人很少。', 'jin1 tian1|ren2|hen3|shao3.', 'Il y a peu de monde aujourd’hui.'],
  '千': ['这个手机三千块。', 'zhe4 ge5|shou3 ji1|san1|qian1|kuai4.', 'Ce portable coûte 3 000 yuans.'],
  '第一': ['这是我第一次来中国。', 'zhe4|shi4|wo3|di4 yi1|ci4|lai2|Zhong1 guo2.', 'C’est la première fois que je viens en Chine.'],
  '年': ['我学了一年中文。', 'wo3|xue2|le5|yi4|nian2|Zhong1 wen2.', 'J’ai étudié le chinois pendant un an.'],
  '生日': ['今天是我的生日。', 'jin1 tian1|shi4|wo3 de5|sheng1 ri4.', 'Aujourd’hui, c’est mon anniversaire.'],
  '分钟': ['请等五分钟。', 'qing3|deng3|wu3|fen1 zhong1.', 'Attendez cinq minutes, s’il vous plaît.'],
  '时候': ['你什么时候来？', 'ni3|shen2 me5|shi2 hou5|lai2?', 'Quand est-ce que tu viens ?'],
  '热': ['今天太热了！', 'jin1 tian1|tai4|re4|le5!', 'Il fait trop chaud aujourd’hui !'],
  '时间': ['你有时间吗？', 'ni3|you3|shi2 jian1|ma5?', 'Tu as le temps ?'],
  '去年': ['我去年去了北京。', 'wo3|qu4 nian2|qu4|le5|Bei3 jing1.', 'Je suis allé à Pékin l’an dernier.'],
  '已经': ['我已经吃饭了。', 'wo3|yi3 jing1|chi1 fan4|le5.', 'J’ai déjà mangé.'],
  '晴': ['今天是晴天。', 'jin1 tian1|shi4|qing2|tian1.', 'Aujourd’hui, il fait beau.'],
  '雪': ['外面下雪了。', 'wai4 mian5|xia4|xue3|le5.', 'Il neige dehors.'],
  '日': ['今天是五月一日。', 'jin1 tian1|shi4|wu3|yue4|yi1|ri4.', 'Aujourd’hui, c’est le 1er mai.'],
  '咖啡': ['我想喝一杯咖啡。', 'wo3|xiang3|he1|yi4|bei1|ka1 fei1.', 'Je voudrais boire un café.'],
  '鸡蛋': ['我早上吃两个鸡蛋。', 'wo3|zao3 shang5|chi1|liang3|ge4|ji1 dan4.', 'Le matin, je mange deux œufs.'],
  '牛奶': ['孩子每天喝牛奶。', 'hai2 zi5|mei3 tian1|he1|niu2 nai3.', 'L’enfant boit du lait tous les jours.'],
  '羊肉': ['北京的羊肉很好吃。', 'Bei3 jing1|de5|yang2 rou4|hen3|hao3 chi1.', 'Le mouton de Pékin est délicieux.'],
  '中国': ['我很喜欢中国。', 'wo3|hen3|xi3 huan5|Zhong1 guo2.', 'J’aime beaucoup la Chine.'],
  '上': ['书在桌子上。', 'shu1|zai4|zhuo1 zi5|shang4.', 'Le livre est sur la table.'],
  '里': ['猫在房间里。', 'mao1|zai4|fang2 jian1|li3.', 'Le chat est dans la chambre.'],
  '从': ['我从法国来。', 'wo3|cong2|Fa3 guo2|lai2.', 'Je viens de France.'],
  '外': ['门外有一个人。', 'men2|wai4|you3|yi2|ge4|ren2.', 'Il y a quelqu’un à la porte.'],
  '住': ['你住在哪儿？', 'ni3|zhu4|zai4|nar3?', 'Où habites-tu ?'],
  '打电话': ['我给妈妈打电话。', 'wo3|gei3|ma1 ma5|da3|dian4 hua4.', 'Je téléphone à maman.'],
  '找': ['你找谁？', 'ni3|zhao3|shei2?', 'Qui cherchez-vous ?'],
  '等': ['我在门口等你。', 'wo3|zai4|men2 kou3|deng3|ni3.', 'Je t’attends à l’entrée.'],
  '送': ['我送你一本书。', 'wo3|song4|ni3|yi4|ben3|shu1.', 'Je t’offre un livre.'],
  '进': ['请进！', 'qing3|jin4!', 'Entrez !'],
  '觉得': ['我觉得中文很有意思。', 'wo3|jue2 de5|Zhong1 wen2|hen3|you3 yi4 si5.', 'Je trouve le chinois très intéressant.'],
  '希望': ['我希望明天不下雨。', 'wo3|xi1 wang4|ming2 tian1|bu2|xia4|yu3.', 'J’espère qu’il ne pleuvra pas demain.'],
  '一下': ['我看一下。', 'wo3|kan4|yi2 xia4.', 'Je jette un coup d’œil.'],
  '正在': ['妈妈正在做饭。', 'ma1 ma5|zheng4 zai4|zuo4 fan4.', 'Maman est en train de cuisiner.'],
  '让': ['妈妈不让我看电视。', 'ma1 ma5|bu2|rang4|wo3|kan4|dian4 shi4.', 'Maman ne me laisse pas regarder la télé.'],
  '说话': ['请大家别说话。', 'qing3|da4 jia1|bie2|shuo1 hua4.', 'Silence, tout le monde, s’il vous plaît.'],
  '因为': ['因为下雨，我没去。', 'yin1 wei4|xia4|yu3,|wo3|mei2|qu4.', 'Comme il pleuvait, je n’y suis pas allé.'],
  '所以': ['我病了，所以没去上课。', 'wo3|bing4|le5,|suo3 yi3|mei2|qu4|shang4|ke4.', 'J’étais malade, donc je ne suis pas allé en cours.'],
  '非常': ['这个菜非常好吃。', 'zhe4 ge5|cai4|fei1 chang2|hao3 chi1.', 'Ce plat est extrêmement bon.'],
  '比': ['今天比昨天冷。', 'jin1 tian1|bi3|zuo2 tian1|leng3.', 'Aujourd’hui, il fait plus froid qu’hier.'],
  '别': ['别走！', 'bie2|zou3!', 'Ne pars pas !'],
  '可能': ['明天可能会下雨。', 'ming2 tian1|ke3 neng2|hui4|xia4|yu3.', 'Il va peut-être pleuvoir demain.'],
  '虽然': ['虽然很累，但是我很高兴。', 'sui1 ran2|hen3|lei4,|dan4 shi4|wo3|hen3|gao1 xing4.', 'Bien que fatigué, je suis très content.'],
  '着': ['门开着。', 'men2|kai1|zhe5.', 'La porte est ouverte.'],
  '过': ['你去过中国吗？', 'ni3|qu4|guo5|Zhong1 guo2|ma5?', 'Es-tu déjà allé en Chine ?'],
  '长': ['她的头发很长。', 'ta1 de5|tou2 fa5|hen3|chang2.', 'Ses cheveux sont très longs.'],
  '电视': ['爸爸在看电视。', 'ba4 ba5|zai4|kan4|dian4 shi4.', 'Papa regarde la télé.'],
  '东西': ['我去商店买东西。', 'wo3|qu4|shang1 dian4|mai3|dong1 xi5.', 'Je vais faire des courses au magasin.'],
  '高': ['他很高。', 'ta1|hen3|gao1.', 'Il est très grand.'],
  '手表': ['这块手表很贵。', 'zhe4|kuai4|shou3 biao3|hen3|gui4.', 'Cette montre est très chère.'],
  '桌子': ['桌子上有一杯茶。', 'zhuo1 zi5|shang4|you3|yi4|bei1|cha2.', 'Il y a une tasse de thé sur la table.'],
  '椅子': ['请坐在椅子上。', 'qing3|zuo4|zai4|yi3 zi5|shang4.', 'Asseyez-vous sur la chaise, s’il vous plaît.'],
  '杯子': ['我的杯子在哪儿？', 'wo3 de5|bei1 zi5|zai4|nar3?', 'Où est ma tasse ?'],
  '身体': ['你身体好吗？', 'ni3|shen1 ti3|hao3|ma5?', 'Tu es en bonne santé ?'],
  '眼睛': ['她的眼睛很大。', 'ta1 de5|yan3 jing5|hen3|da4.', 'Elle a de grands yeux.'],
  '运动': ['我每天都运动。', 'wo3|mei3 tian1|dou1|yun4 dong4.', 'Je fais du sport tous les jours.'],
  '颜色': ['你喜欢什么颜色？', 'ni3|xi3 huan5|shen2 me5|yan2 se4?', 'Quelle couleur aimes-tu ?'],
  '黑': ['外面天黑了。', 'wai4 mian5|tian1|hei1|le5.', 'Dehors, il fait nuit.'],
  '穿': ['今天我穿红衣服。', 'jin1 tian1|wo3|chuan1|hong2|yi1 fu5.', 'Aujourd’hui, je porte des vêtements rouges.'],
  '卖': ['这个商店卖水果。', 'zhe4 ge5|shang1 dian4|mai4|shui3 guo3.', 'Ce magasin vend des fruits.'],
  '公共汽车': ['我坐公共汽车去学校。', 'wo3|zuo4|gong1 gong4|qi4 che1|qu4|xue2 xiao4.', 'Je vais à l’école en bus.'],
  '出租车': ['我们坐出租车吧。', 'wo3 men5|zuo4|chu1 zu1 che1|ba5.', 'Prenons un taxi.'],
  '宾馆': ['宾馆离这儿很近。', 'bin1 guan3|li2|zher4|hen3|jin4.', 'L’hôtel est tout près d’ici.'],
  '左边': ['银行在左边。', 'yin2 hang2|zai4|zuo3 bian5.', 'La banque est à gauche.'],
  '右边': ['学校在医院右边。', 'xue2 xiao4|zai4|yi1 yuan4|you4 bian5.', 'L’école est à droite de l’hôpital.'],
  '唱歌': ['她唱歌唱得很好。', 'ta1|chang4|ge1|chang4|de5|hen3|hao3.', 'Elle chante très bien.'],
  '跳舞': ['我们去跳舞吧！', 'wo3 men5|qu4|tiao4|wu3|ba5!', 'Allons danser !'],
  '打篮球': ['下午我们去打篮球。', 'xia4 wu3|wo3 men5|qu4|da3|lan2 qiu2.', 'Cet après-midi, on va jouer au basket.'],
  '玩': ['孩子们在外面玩。', 'hai2 zi5 men5|zai4|wai4 mian5|wan2.', 'Les enfants jouent dehors.'],
  '教室': ['学生们在教室里。', 'xue2 sheng5 men5|zai4|jiao4 shi4|li3.', 'Les élèves sont dans la salle de classe.'],
  '课': ['我们八点上课。', 'wo3 men5|ba1|dian3|shang4|ke4.', 'Les cours commencent à 8 h.'],
  '告诉': ['请告诉我你的名字。', 'qing3|gao4 su5|wo3|ni3 de5|ming2 zi5.', 'Dis-moi ton nom, s’il te plaît.'],
  '帮助': ['谢谢你的帮助！', 'xie4 xie5|ni3 de5|bang1 zhu4!', 'Merci pour ton aide !'],
  '铅笔': ['我有一支铅笔。', 'wo3|you3|yi4|zhi1|qian1 bi3.', 'J’ai un crayon.'],
  '完': ['我做完作业了。', 'wo3|zuo4|wan2|zuo4 ye4|le5.', 'J’ai fini mes devoirs.'],
  '忙': ['你今天忙吗？', 'ni3|jin1 tian1|mang2|ma5?', 'Tu es occupé aujourd’hui ?'],
  '公司': ['我爸爸在公司上班。', 'wo3|ba4 ba5|zai4|gong1 si1|shang4|ban1.', 'Mon père travaille dans une entreprise.'],
  '工作': ['你在哪儿工作？', 'ni3|zai4|nar3|gong1 zuo4?', 'Où travailles-tu ?'],
  '报纸': ['爷爷每天看报纸。', 'ye2 ye5|mei3 tian1|kan4|bao4 zhi3.', 'Grand-père lit le journal tous les jours.'],
  '意思': ['这个字是什么意思？', 'zhe4 ge5|zi4|shi4|shen2 me5|yi4 si5?', 'Que veut dire ce caractère ?'],
  '事情': ['我今天有很多事情。', 'wo3|jin1 tian1|you3|hen3|duo1|shi4 qing5.', 'J’ai beaucoup de choses à faire aujourd’hui.'],
  '错': ['对不起，我错了。', 'dui4 bu5 qi3,|wo3|cuo4|le5.', 'Pardon, j’ai eu tort.'],
  '题': ['这个题很难。', 'zhe4 ge5|ti2|hen3|nan2.', 'Cette question est très difficile.'],
  '阴': ['今天是阴天。', 'jin1 tian1|shi4|yin1|tian1.', 'Aujourd’hui, le ciel est couvert.'],
  '快乐': ['新年快乐！', 'xin1 nian2|kuai4 le4!', 'Bonne année !'],
  '笑': ['她笑了。', 'ta1|xiao4|le5.', 'Elle a souri.'],
  '月': ['我八月去中国。', 'wo3|ba1|yue4|qu4|Zhong1 guo2.', 'En août, je vais en Chine.'],
  '开': ['门开了。', 'men2|kai1|le5.', 'La porte s’est ouverte.'],
  '最': ['我最喜欢吃饺子。', 'wo3|zui4|xi3 huan5|chi1|jiao3 zi5.', 'Ce que je préfère, ce sont les raviolis.'],
  '手机': ['我的手机没电了。', 'wo3 de5|shou3 ji1|mei2|dian4|le5.', 'Mon portable n’a plus de batterie.'],
  '开始': ['电影八点开始。', 'dian4 ying3|ba1|dian3|kai1 shi3.', 'Le film commence à 8 h.'],
};

const nHan = s => [...s].filter(c => /\p{Script=Han}/u.test(c)).length;
let index = null;
// Mot → phrase la plus courte (au moins un caractère de plus que le mot), construit à la première demande
function build() {
  const all = [];
  for (const d of Object.values(DIALOGUES)) for (const l of d.lines) all.push([l[1], l[2], l[3]]);
  for (const g of GRAMMAR) for (const e of g.ex) all.push([e[0], e[1], e[2]]);
  for (const st of STORIES) for (const l of st.lines) all.push(l);
  for (const sc of SCENES) for (const n of Object.values(sc.nodes)) all.push(n.say);
  const m = new Map();
  for (const s of all.filter(s => (HAS_VOIX.has(s[0]) || HAS_AUDIO.has(s[0])) && nHan(s[0]) <= 16).sort((a, b) => nHan(a[0]) - nHan(b[0]))) {
    let toks;
    try { toks = segment(s[0], s[1]); } catch { continue; }
    for (const t of toks) if (!m.has(t.hz) && nHan(s[0]) > nHan(t.hz)) m.set(t.hz, s);
  }
  return m;
}

// { h, py, fr } ou null
export function exampleOf(hanzi) {
  const p = PROPRES[hanzi];
  if (p) return { h: p[0], py: p[1], fr: tx(p[2]) };
  const s = (index ||= build()).get(hanzi);
  return s ? { h: s[0], py: s[1], fr: s[2] } : null;
}
