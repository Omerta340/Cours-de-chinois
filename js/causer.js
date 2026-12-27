// « Discuter avec Bao », sans intelligence artificielle : des sujets préparés, des réponses libres.
// Bao pose une question ; on répond avec ses mots (à la voix ou au clavier, en caractères ou en pinyin).
// S'il reconnaît un des mots attendus, il répond et enchaîne ; sinon il donne un exemple.
import { tx } from './i18n.js';
import { sonsDe } from './decoupe.js';

// lieu : le décor (art/decors/) ; q : la question ; mots : un seul suffit ; ex : une réponse possible ; moi : ce que Bao répond ;
// non : [mots, réponse] quand la réponse est négative (regardé en premier). Les mots sont des expressions régulières.
export const SUJETS = [
  { id: 'connaissance', hsk: 1, lieu: 'hutong', zh: '认识一下', titre: tx('Faire connaissance'), art: 'salut', questions: [
    { q: ['你好！你叫什么名字？', 'ni3 hao3!|ni3|jiao4|shen2 me5|ming2 zi5?', tx('Bonjour ! Comment tu t’appelles ?')], mots: '叫 名字 我是', ex: ['我叫小明。', 'wo3|jiao4|Xiao3 ming2.', tx('Je m’appelle Xiaoming.')], moi: ['我叫宝宝，很高兴认识你！', 'wo3|jiao4|Bao3 bao5,|hen3|gao1 xing4|ren4 shi5|ni3!', tx('Moi, c’est Baobao. Ravi de te connaître !')] },
    { q: ['你是哪国人？', 'ni3|shi4|na3|guo2|ren2?', tx('De quel pays viens-tu ?')], mots: '国人 国 人 来自 从', ex: ['我是法国人。', 'wo3|shi4|Fa3 guo2 ren2.', tx('Je suis français.')], moi: ['我是中国人，我家在成都。', 'wo3|shi4|Zhong1 guo2 ren2,|wo3|jia1|zai4|Cheng2 du1.', tx('Je suis chinois, j’habite à Chengdu.')] },
    { q: ['你今年多大？', 'ni3|jin1 nian2|duo1|da4?', tx('Quel âge as-tu cette année ?')], mots: '岁 十 0', ex: ['我二十五岁。', 'wo3|er4 shi2 wu3|sui4.', tx('J’ai 25 ans.')], moi: ['我三岁，还很小！', 'wo3|san1|sui4,|hai2|hen3|xiao3!', tx('Moi, j’ai trois ans, je suis encore petit !')] },
    { q: ['你做什么工作？', 'ni3|zuo4|shen2 me5|gong1 zuo4?', tx('Quel est ton travail ?')], mots: '工作 老师 学生 医生 护士 公司 退休 司机 厨师 工程师 学习 上学 商店 我是', ex: ['我是老师。', 'wo3|shi4|lao3 shi1.', tx('Je suis professeur.')], moi: ['我没有工作，我每天吃竹子！', 'wo3|mei2 you3|gong1 zuo4,|wo3|mei3 tian1|chi1|zhu2 zi5!', tx('Moi, je n’ai pas de travail : je mange du bambou tous les jours !')] },
    { q: ['你会说中文吗？', 'ni3|hui4|shuo1|Zhong1 wen2|ma5?', tx('Tu sais parler chinois ?')], mots: '会 一点 可以 能 学', ex: ['我会说一点儿中文。', 'wo3|hui4|shuo1|yi4 dianr3|Zhong1 wen2.', tx('Je parle un peu chinois.')], moi: ['你说得很好！', 'ni3|shuo1|de5|hen3|hao3!', tx('Tu parles très bien !')] },
  ] },
  { id: 'manger', hsk: 1, lieu: 'restaurant', zh: '吃和喝', titre: tx('Manger et boire'), art: 'bol', questions: [
    { q: ['你喜欢吃什么？', 'ni3|xi3 huan5|chi1|shen2 me5?', tx('Qu’aimes-tu manger ?')], mots: '吃 饭 面 鱼 肉 菜 水果 面包 饺子 包子 苹果 巧克力 蛋糕 喜欢', ex: ['我喜欢吃面条。', 'wo3|xi3 huan5|chi1|mian4 tiao2.', tx('J’aime manger des nouilles.')], moi: ['我最喜欢吃竹子。', 'wo3|zui4|xi3 huan5|chi1|zhu2 zi5.', tx('Moi, ce que je préfère, c’est le bambou.')] },
    { q: ['你想喝什么？', 'ni3|xiang3|he1|shen2 me5?', tx('Que veux-tu boire ?')], mots: '喝 茶 咖啡 水 果汁 牛奶 酒 可乐', ex: ['我想喝茶。', 'wo3|xiang3|he1|cha2.', tx('Je voudrais boire du thé.')], moi: ['我想喝一杯水。', 'wo3|xiang3|he1|yi4|bei1|shui3.', tx('Moi, je voudrais un verre d’eau.')] },
    { q: ['你会做饭吗？', 'ni3|hui4|zuo4 fan4|ma5?', tx('Tu sais cuisiner ?')], mots: '会 能 做 可以 喜欢', non: ['不会 不能 不喜欢 不做', '没关系，我们去饭馆吧！', 'mei2 guan1 xi5,|wo3 men5|qu4|fan4 guan3|ba5!', tx('Ce n’est pas grave, allons au restaurant !')], ex: ['我会做饭。', 'wo3|hui4|zuo4 fan4.', tx('Je sais cuisiner.')], moi: ['太好了，我要去你家吃饭！', 'tai4|hao3|le5,|wo3|yao4|qu4|ni3|jia1|chi1 fan4!', tx('Super, je viens manger chez toi !')] },
    { q: ['你觉得中国菜好吃吗？', 'ni3|jue2 de5|Zhong1 guo2|cai4|hao3 chi1|ma5?', tx('Tu trouves la cuisine chinoise bonne ?')], mots: '好吃 喜欢 觉得 很好 吃过', ex: ['中国菜很好吃！', 'Zhong1 guo2|cai4|hen3|hao3 chi1!', tx('La cuisine chinoise est délicieuse !')], moi: ['四川菜最好吃！', 'Si4 chuan1|cai4|zui4|hao3 chi1!', tx('La cuisine du Sichuan est la meilleure !')] },
    { q: ['你能吃辣的吗？', 'ni3|neng2|chi1|la4|de5|ma5?', tx('Tu peux manger pimenté ?')], mots: '能 可以 辣 喜欢 会', non: ['不能 不可以 不喜欢 不会 不吃 不太能', '那我们点不辣的菜。', 'na4|wo3 men5|dian3|bu2|la4|de5|cai4.', tx('Alors commandons des plats non pimentés.')], ex: ['我能吃一点儿辣的。', 'wo3|neng2|chi1|yi4 dianr3|la4|de5.', tx('Je peux manger un peu pimenté.')], moi: ['那我们去吃火锅吧！', 'na4|wo3 men5|qu4|chi1|huo3 guo1|ba5!', tx('Alors allons manger une fondue chinoise !')] },
  ] },
  { id: 'famille', hsk: 1, lieu: 'salon', zh: '我的家', titre: tx('La famille'), art: 'gens', questions: [
    { q: ['你家有几口人？', 'ni3|jia1|you3|ji3|kou3|ren2?', tx('Vous êtes combien dans ta famille ?')], mots: '口 人 个 我和', ex: ['我家有四口人。', 'wo3|jia1|you3|si4|kou3|ren2.', tx('Nous sommes quatre dans ma famille.')], moi: ['我家有三口人。', 'wo3|jia1|you3|san1|kou3|ren2.', tx('Chez moi, nous sommes trois.')] },
    { q: ['你有兄弟姐妹吗？', 'ni3|you3|xiong1 di4|jie3 mei4|ma5?', tx('As-tu des frères et sœurs ?')], mots: '有 哥哥 弟弟 姐姐 妹妹', ex: ['我有一个姐姐。', 'wo3|you3|yi2|ge5|jie3 jie5.', tx('J’ai une grande sœur.')], moi: ['我没有兄弟姐妹。', 'wo3|mei2 you3|xiong1 di4|jie3 mei4.', tx('Moi, je n’ai ni frère ni sœur.')] },
    { q: ['你的家人住在哪儿？', 'ni3|de5|jia1 ren2|zhu4|zai4|nar3?', tx('Où habite ta famille ?')], mots: '住 在', ex: ['他们住在巴黎。', 'ta1 men5|zhu4|zai4|Ba1 li2.', tx('Ils habitent à Paris.')], moi: ['我的家人住在山里。', 'wo3|de5|jia1 ren2|zhu4|zai4|shan1|li5.', tx('Ma famille habite dans la montagne.')] },
    { q: ['你家有猫或者狗吗？', 'ni3|jia1|you3|mao1|huo4 zhe3|gou3|ma5?', tx('Avez-vous un chat ou un chien ?')], mots: '有 猫 狗 鱼 鸟 动物', ex: ['我有一只猫。', 'wo3|you3|yi4|zhi1|mao1.', tx('J’ai un chat.')], moi: ['我很喜欢小动物！', 'wo3|hen3|xi3 huan5|xiao3|dong4 wu4!', tx('J’adore les petits animaux !')] },
    { q: ['你常常和家人一起吃饭吗？', 'ni3|chang2 chang2|he2|jia1 ren2|yi4 qi3|chi1 fan4|ma5?', tx('Manges-tu souvent avec ta famille ?')], mots: '常 每天 周末 有时候 一起 吃饭 是 对', ex: ['我们周末一起吃饭。', 'wo3 men5|zhou1 mo4|yi4 qi3|chi1 fan4.', tx('Nous mangeons ensemble le week-end.')], moi: ['和家人一起吃饭真开心！', 'he2|jia1 ren2|yi4 qi3|chi1 fan4|zhen1|kai1 xin1!', tx('Manger en famille, quel bonheur !')] },
  ] },
  { id: 'journee', hsk: 2, lieu: 'cafe', zh: '我的一天', titre: tx('Ma journée'), art: 'soleil', questions: [
    { q: ['你每天几点起床？', 'ni3|mei3 tian1|ji3|dian3|qi3 chuang2?', tx('À quelle heure te lèves-tu chaque jour ?')], mots: '点 0 早上', ex: ['我每天七点起床。', 'wo3|mei3 tian1|qi1|dian3|qi3 chuang2.', tx('Je me lève chaque jour à sept heures.')], moi: ['我十点才起床，我很懒！', 'wo3|shi2|dian3|cai2|qi3 chuang2,|wo3|hen3|lan3!', tx('Moi, je ne me lève qu’à dix heures, je suis paresseux !')] },
    { q: ['早上你吃什么？', 'zao3 shang5|ni3|chi1|shen2 me5?', tx('Que manges-tu le matin ?')], mots: '吃 喝 面包 鸡蛋 牛奶 咖啡 茶 水果 包子', ex: ['我吃面包，喝咖啡。', 'wo3|chi1|mian4 bao1,|he1|ka1 fei1.', tx('Je mange du pain et je bois du café.')], moi: ['早饭很重要，别忘了吃！', 'zao3 fan4|hen3|zhong4 yao4,|bie2|wang4|le5|chi1!', tx('Le petit-déjeuner est important, ne l’oublie pas !')] },
    { q: ['你怎么去上班或者上学？', 'ni3|zen3 me5|qu4|shang4 ban1|huo4 zhe3|shang4 xue2?', tx('Comment vas-tu au travail ou à l’école ?')], mots: '坐 开车 骑 走路 走 地铁 公共汽车 公交 火车 自行车 不上班 退休 在家', ex: ['我坐地铁去上班。', 'wo3|zuo4|di4 tie3|qu4|shang4 ban1.', tx('Je vais au travail en métro.')], moi: ['我喜欢走路，对身体好。', 'wo3|xi3 huan5|zou3 lu4,|dui4|shen1 ti3|hao3.', tx('Moi, j’aime marcher : c’est bon pour la santé.')] },
    { q: ['晚上你喜欢做什么？', 'wan3 shang5|ni3|xi3 huan5|zuo4|shen2 me5?', tx('Qu’aimes-tu faire le soir ?')], mots: '看 听 玩 做 睡觉 读 写 学 吃 喝 和 休息 电视 书', ex: ['我喜欢看电影。', 'wo3|xi3 huan5|kan4|dian4 ying3.', tx('J’aime regarder des films.')], moi: ['我喜欢看书，也喜欢睡觉。', 'wo3|xi3 huan5|kan4 shu1,|ye3|xi3 huan5|shui4 jiao4.', tx('Moi, j’aime lire, et j’aime aussi dormir.')] },
    { q: ['你每天睡几个小时？', 'ni3|mei3 tian1|shui4|ji3|ge5|xiao3 shi2?', tx('Combien d’heures dors-tu par jour ?')], mots: '小时 个 0', ex: ['我睡八个小时。', 'wo3|shui4|ba1|ge5|xiao3 shi2.', tx('Je dors huit heures.')], moi: ['我睡十二个小时！', 'wo3|shui4|shi2 er4|ge5|xiao3 shi2!', tx('Moi, je dors douze heures !')] },
  ] },
  { id: 'loisirs', hsk: 2, lieu: 'parc', zh: '爱好', titre: tx('Les loisirs'), art: 'musique', questions: [
    { q: ['你有什么爱好？', 'ni3|you3|shen2 me5|ai4 hao4?', tx('Quels sont tes loisirs ?')], mots: '喜欢 爱 爱好 音乐 运动 画 看书 电影 旅游 唱歌 跳舞 做饭 游戏 照', ex: ['我喜欢听音乐。', 'wo3|xi3 huan5|ting1|yin1 yue4.', tx('J’aime écouter de la musique.')], moi: ['我的爱好是爬树！', 'wo3|de5|ai4 hao4|shi4|pa2|shu4!', tx('Mon loisir à moi, c’est grimper aux arbres !')] },
    { q: ['你喜欢什么运动？', 'ni3|xi3 huan5|shen2 me5|yun4 dong4?', tx('Quel sport aimes-tu ?')], mots: '跑步 游泳 足球 篮球 网球 乒乓球 羽毛球 球 瑜伽 走路 爬山 骑 滑雪 跳舞 运动 喜欢', ex: ['我喜欢游泳。', 'wo3|xi3 huan5|you2 yong3.', tx('J’aime nager.')], moi: ['我不喜欢跑步，太累了！', 'wo3|bu4|xi3 huan5|pao3 bu4,|tai4|lei4|le5!', tx('Moi, je n’aime pas courir, c’est trop fatigant !')] },
    { q: ['周末你常常做什么？', 'zhou1 mo4|ni3|chang2 chang2|zuo4|shen2 me5?', tx('Que fais-tu souvent le week-end ?')], mots: '看 去 和 在家 休息 玩 做 买 睡觉 见 运动 听 学 吃', ex: ['我常常和朋友见面。', 'wo3|chang2 chang2|he2|peng2 you5|jian4 mian4.', tx('Je vois souvent des amis.')], moi: ['周末我在家休息。', 'zhou1 mo4|wo3|zai4|jia1|xiu1 xi5.', tx('Moi, le week-end, je me repose à la maison.')] },
    { q: ['你喜欢看什么电影？', 'ni3|xi3 huan5|kan4|shen2 me5|dian4 ying3?', tx('Quels films aimes-tu ?')], mots: '电影 片 喜欢 看 爱情 动作 中国', ex: ['我喜欢看中国电影。', 'wo3|xi3 huan5|kan4|Zhong1 guo2|dian4 ying3.', tx('J’aime les films chinois.')], moi: ['我最喜欢看动画片。', 'wo3|zui4|xi3 huan5|kan4|dong4 hua4 pian4.', tx('Moi, je préfère les dessins animés.')] },
    { q: ['你为什么学中文？', 'ni3|wei4 shen2 me5|xue2|Zhong1 wen2?', tx('Pourquoi apprends-tu le chinois ?')], mots: '因为 喜欢 中国 旅游 工作 朋友 想 有意思 文化', ex: ['因为我想去中国旅游。', 'yin1 wei4|wo3|xiang3|qu4|Zhong1 guo2|lü3 you2.', tx('Parce que je veux voyager en Chine.')], moi: ['你真棒，加油！', 'ni3|zhen1|bang4,|jia1 you2!', tx('Tu es formidable, continue !')] },
  ] },
  { id: 'voyage', hsk: 2, lieu: 'gare', zh: '去旅游', titre: tx('Voyager en Chine'), art: 'avion', questions: [
    { q: ['你去过中国吗？', 'ni3|qu4|guo5|Zhong1 guo2|ma5?', tx('Es-tu déjà allé en Chine ?')], mots: '去过 去 有 过', non: ['没(?!关系|问题)', '没关系，以后一定有机会！', 'mei2 guan1 xi5,|yi3 hou4|yi2 ding4|you3|ji1 hui4!', tx('Ce n’est pas grave, tu en auras l’occasion !')], ex: ['我还没去过中国。', 'wo3|hai2|mei2|qu4|guo5|Zhong1 guo2.', tx('Je ne suis pas encore allé en Chine.')], moi: ['真的吗？中国很大，对吧？', 'zhen1|de5|ma5?|Zhong1 guo2|hen3|da4,|dui4|ba5?', tx('C’est vrai ? La Chine est grande, pas vrai ?')] },
    { q: ['你想去哪个城市？', 'ni3|xiang3|qu4|na3|ge5|cheng2 shi4?', tx('Dans quelle ville veux-tu aller ?')], mots: '去 北京 上海 西安 成都 香港 广州 杭州 桂林 苏州 南京', ex: ['我想去北京。', 'wo3|xiang3|qu4|Bei3 jing1.', tx('Je veux aller à Pékin.')], moi: ['也欢迎你来成都看熊猫！', 'ye3|huan1 ying2|ni3|lai2|Cheng2 du1|kan4|xiong2 mao1!', tx('Viens aussi voir les pandas à Chengdu !')] },
    { q: ['你想坐飞机还是坐火车？', 'ni3|xiang3|zuo4|fei1 ji1|hai2 shi5|zuo4|huo3 che1?', tx('Tu veux prendre l’avion ou le train ?')], mots: '飞机 火车 高铁 坐', ex: ['我想坐火车。', 'wo3|xiang3|zuo4|huo3 che1.', tx('Je veux prendre le train.')], moi: ['中国的高铁又快又舒服。', 'Zhong1 guo2|de5|gao1 tie3|you4|kuai4|you4|shu1 fu5.', tx('Les trains rapides chinois sont rapides et confortables.')] },
    { q: ['你想在中国住多长时间？', 'ni3|xiang3|zai4|Zhong1 guo2|zhu4|duo1|chang2|shi2 jian1?', tx('Combien de temps veux-tu rester en Chine ?')], mots: '天 星期 周 月 年', ex: ['我想住两个星期。', 'wo3|xiang3|zhu4|liang3|ge5|xing1 qi1.', tx('Je veux rester deux semaines.')], moi: ['你可以去很多地方！', 'ni3|ke3 yi3|qu4|hen3|duo1|di4 fang5!', tx('Tu pourras aller dans beaucoup d’endroits !')] },
    { q: ['去旅游的时候，你带什么？', 'qu4|lü3 you2|de5|shi2 hou5,|ni3|dai4|shen2 me5?', tx('Qu’emportes-tu en voyage ?')], mots: '带 护照 手机 衣服 相机 照相机 钱 雨伞 伞 书 水 药 行李', ex: ['我带护照和手机。', 'wo3|dai4|hu4 zhao4|he2|shou3 ji1.', tx('J’emporte mon passeport et mon téléphone.')], moi: ['别忘了带雨伞！', 'bie2|wang4|le5|dai4|yu3 san3!', tx('N’oublie pas ton parapluie !')] },
  ] },
  { id: 'achats', hsk: 2, lieu: 'marche', zh: '买东西', titre: tx('Faire des achats'), art: 'panier', questions: [
    { q: ['你常常在哪儿买东西？', 'ni3|chang2 chang2|zai4|nar3|mai3|dong1 xi5?', tx('Où fais-tu souvent tes achats ?')], mots: '超市 商店 网 市场 商场 店 在', ex: ['我常常在超市买东西。', 'wo3|chang2 chang2|zai4|chao1 shi4|mai3|dong1 xi5.', tx('Je fais souvent mes achats au supermarché.')], moi: ['我喜欢在网上买东西。', 'wo3|xi3 huan5|zai4|wang3 shang4|mai3|dong1 xi5.', tx('Moi, j’aime acheter en ligne.')] },
    { q: ['你喜欢什么颜色？', 'ni3|xi3 huan5|shen2 me5|yan2 se4?', tx('Quelle couleur aimes-tu ?')], mots: '红 蓝 绿 黑 白 黄 色 颜色', ex: ['我喜欢蓝色。', 'wo3|xi3 huan5|lan2 se4.', tx('J’aime le bleu.')], moi: ['我喜欢黑色和白色！', 'wo3|xi3 huan5|hei1 se4|he2|bai2 se4!', tx('Moi, j’aime le noir et le blanc !')] },
    { q: ['这件衣服三百块，你觉得贵吗？', 'zhe4|jian4|yi1 fu5|san1 bai3|kuai4,|ni3|jue2 de5|gui4|ma5?', tx('Ce vêtement coûte 300 yuans, tu trouves ça cher ?')], mots: '贵 便宜 觉得', non: ['不(太)?贵 (?<!不|不太)便宜', '那我们买吧！', 'na4|wo3 men5|mai3|ba5!', tx('Alors achetons-le !')], ex: ['有点儿贵。', 'you3 dianr3|gui4.', tx('C’est un peu cher.')], moi: ['我们问问能不能便宜一点儿。', 'wo3 men5|wen4 wen5|neng2|bu4|neng2|pian2 yi5|yi4 dianr3.', tx('Demandons si on peut avoir un meilleur prix.')] },
    { q: ['你常常怎么付钱？', 'ni3|chang2 chang2|zen3 me5|fu4 qian2?', tx('Comment paies-tu d’habitude ?')], mots: '现金 刷卡 手机 微信 支付宝 卡 信用卡 用', ex: ['我用信用卡付钱。', 'wo3|yong4|xin4 yong4 ka3|fu4 qian2.', tx('Je paie par carte.')], moi: ['在中国，大家都用手机付钱。', 'zai4|Zhong1 guo2,|da4 jia1|dou1|yong4|shou3 ji1|fu4 qian2.', tx('En Chine, tout le monde paie avec son téléphone.')] },
    { q: ['你想给朋友买什么礼物？', 'ni3|xiang3|gei3|peng2 you5|mai3|shen2 me5|li3 wu4?', tx('Quel cadeau veux-tu acheter à un ami ?')], mots: '买 书 茶 花 酒 蛋糕 巧克力 衣服 送 给 想', ex: ['我想买一本书。', 'wo3|xiang3|mai3|yi4|ben3|shu1.', tx('Je veux acheter un livre.')], moi: ['你的朋友一定会很高兴！', 'ni3|de5|peng2 you5|yi2 ding4|hui4|hen3|gao1 xing4!', tx('Ton ami sera sûrement très content !')] },
  ] },
  { id: 'meteo', hsk: 2, lieu: 'montagne', zh: '天气和季节', titre: tx('Le temps et les saisons'), art: 'ombrelle', questions: [
    { q: ['今天天气怎么样？', 'jin1 tian1|tian1 qi4|zen3 me5 yang4?', tx('Quel temps fait-il aujourd’hui ?')], mots: '好 冷 热 雨 雪 晴 阴 风 太阳 云 天气', ex: ['今天天气很好。', 'jin1 tian1|tian1 qi4|hen3|hao3.', tx('Il fait très beau aujourd’hui.')], moi: ['今天成都下雨了。', 'jin1 tian1|Cheng2 du1|xia4 yu3|le5.', tx('Aujourd’hui, il pleut à Chengdu.')] },
    { q: ['你最喜欢哪个季节？', 'ni3|zui4|xi3 huan5|na3|ge5|ji4 jie2?', tx('Quelle est ta saison préférée ?')], mots: '春 夏 秋 冬', ex: ['我最喜欢春天。', 'wo3|zui4|xi3 huan5|chun1 tian1.', tx('Je préfère le printemps.')], moi: ['我最喜欢冬天，因为我不怕冷！', 'wo3|zui4|xi3 huan5|dong1 tian1,|yin1 wei4|wo3|bu2|pa4|leng3!', tx('Moi, je préfère l’hiver, car je ne crains pas le froid !')] },
    { q: ['下雨的时候，你做什么？', 'xia4 yu3|de5|shi2 hou5,|ni3|zuo4|shen2 me5?', tx('Que fais-tu quand il pleut ?')], mots: '在家 看 睡 听 喝 书 电影 做 玩 休息 学', ex: ['我在家看书。', 'wo3|zai4|jia1|kan4 shu1.', tx('Je lis à la maison.')], moi: ['下雨的时候，我喜欢睡觉。', 'xia4 yu3|de5|shi2 hou5,|wo3|xi3 huan5|shui4 jiao4.', tx('Moi, quand il pleut, j’aime dormir.')] },
    { q: ['你的城市冬天冷吗？', 'ni3|de5|cheng2 shi4|dong1 tian1|leng3|ma5?', tx('Fait-il froid l’hiver dans ta ville ?')], mots: '冷 热 雪', non: ['不冷 不太冷 不很冷 很热', '真好，那里一定很舒服！', 'zhen1|hao3,|na4 li5|yi2 ding4|hen3|shu1 fu5!', tx('C’est bien, on doit y être à l’aise !')], ex: ['冬天很冷。', 'dong1 tian1|hen3|leng3.', tx('L’hiver, il fait très froid.')], moi: ['多穿衣服，别感冒了！', 'duo1|chuan1|yi1 fu5,|bie2|gan3 mao4|le5!', tx('Couvre-toi bien, n’attrape pas froid !')] },
    { q: ['夏天你想去海边还是去山上？', 'xia4 tian1|ni3|xiang3|qu4|hai3 bian1|hai2 shi5|qu4|shan1|shang5?', tx('L’été, tu préfères aller à la mer ou à la montagne ?')], mots: '海 山 去', ex: ['我想去海边。', 'wo3|xiang3|qu4|hai3 bian1.', tx('Je veux aller à la mer.')], moi: ['山上很凉快，我喜欢！', 'shan1|shang5|hen3|liang2 kuai5,|wo3|xi3 huan5!', tx('Il fait frais à la montagne, j’adore !')] },
  ] },
];
export const FIN = ['今天聊得很开心，下次见！', 'jin1 tian1|liao2|de5|hen3|kai1 xin1,|xia4|ci4|jian4!', tx('C’était un plaisir de discuter, à la prochaine !')];

/* ---------- Comprendre une réponse ---------- */

const NEUTRE = { ü: 'u', v: 'u' };
// « Wǒ xǐhuan hē chá » ou « wo3 xi3 huan5 » → « wo xi huan he cha »
const lettres = t => t.toLowerCase().replace(/[üǖǘǚǜv]/g, c => NEUTRE[c] || 'u').normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z]+/g, ' ').trim();

// La réponse contient-elle un de ces mots, en caractères ou en pinyin ? (0 : n'importe quel nombre)
export function contient(texte, mots) {
  const lat = ` ${lettres(texte)} `;
  return mots.split(' ').some(m => {
    if (m === '0' ? /\d/.test(texte) : new RegExp(m).test(texte)) return true;
    const s = m === '0' ? [] : sonsDe(m.replace(/\(.*?\)\??/g, '')).map(lettres), p = s.join(' ?');
    // Collé à un autre mot (faguoren, lanse) : accepté à partir de trois lettres
    return !!p && new RegExp(s.join('').length < 3 ? ` ${p} ` : ` ${p}|${p} `).test(lat);
  });
}
export const comprend = (texte, q) => contient(texte, q.mots) || (!!q.non && contient(texte, q.non[0]));
export const reponseDe = (texte, q) => (q.non && contient(texte, q.non[0]) ? q.non.slice(1) : q.moi);
// « Je n'ai pas compris », « répète » : Bao redit sa question
export const pasCompris = texte => contient(texte, '不懂 不明白 再说 慢一点 慢点 什么意思');

// Les fautes les plus courantes : [ce qu'on repère, correction, explication]
const N = '一两三四五六七八九十几';
const FAUTES = [
  [/(?<![不真可])是(很|非常|太)(?!.*的)/, '$1', tx('Avec 很 + adjectif, on ne met pas 是.')],
  [/不有/g, '没有', tx('Le contraire de 有 est 没有, jamais 不有.')],
  [/(?<![一二三四五六七八九十百千零第周期])二(?=[个口杯本只瓶碗件张天位次点块])/g, '两', tx('Devant un mot de mesure, « deux » se dit 两, pas 二.')],
  [/我(中国|法国|西班牙|德国|英国|美国|比利时|瑞士|加拿大|意大利)人/, '我是$1人', tx('Pour dire « je suis » + un nom, il faut 是.')],
  [/(见面|结婚|聊天)(你|他|她|朋友)(?=[。！!]?$)/, '跟$2$1', tx('Avec 见面, 结婚 et 聊天, la personne se place avant : 跟朋友见面.')],
  [/帮忙(你|他|她|我)/, '帮$1', tx('帮忙 ne prend pas de complément : on dit 帮你.')],
  [new RegExp(`有([${N}])(姐姐|妹妹|哥哥|弟弟|朋友|孩子|儿子|女儿|老师)`), '有$1个$2', tx('Entre un nombre et un nom, il faut un mot de mesure : 一个姐姐.')],
  [new RegExp(`有([${N}])(猫|狗)`), '有$1只$2', tx('Entre un nombre et un animal, il faut 只 : 一只猫.')],
];
// La première faute repérée : { zh, note }, ou null
export function corrige(texte) {
  for (const [re, bon, note] of FAUTES) { const zh = texte.replace(re, bon); if (zh !== texte) return { zh, note }; }
  return null;
}
