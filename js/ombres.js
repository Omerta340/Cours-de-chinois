// Le théâtre d'ombres (皮影戏) : la troupe, les décors, les phrases, et la scène qui les anime. Dessins : tools/hd/ombres.js → art/ombres/
import { tx } from './i18n.js';

// Une marionnette de cuir : ses pièces peintes, articulées au cou, à l'épaule et au coude
export const TROUPE = [
  { id: 'lettre', hz: '书生', py: 'shu1 sheng1', fr: tx('Le lettré') },
  { id: 'demoiselle', hz: '小姐', py: 'xiao3 jie5', fr: tx('La demoiselle') },
  { id: 'general', hz: '将军', py: 'jiang1 jun1', fr: tx('Le général') },
  { id: 'vieux', hz: '老爷爷', py: 'lao3 ye2 ye5', fr: tx('Le grand-père') },
  { id: 'singe', hz: '猴王', py: 'hou2 wang2', fr: tx('Le roi des singes') },
  { id: 'demon', hz: '妖怪', py: 'yao1 guai5', fr: tx('Le démon') },
];
export const DECORS = [['pont', tx('Le pont sous la lune')], ['the', tx('La maison de thé')], ['palais', tx('Le palais')], ['montagne', tx('La montagne')]];

// Phrases courtes du cours : [caractères, pinyin, français, geste]
export const PHRASES = [
  [tx('Se rencontrer'), [['你好！', 'ni3 hao3!', tx('Bonjour !'), 'salue'], ['好久不见！', 'hao3 jiu3|bu2 jian4!', tx('Ça fait longtemps !'), 'salue'], ['你是谁？', 'ni3|shi4|shei2?', tx('Qui es-tu ?'), 'montre'], ['你叫什么名字？', 'ni3|jiao4|shen2 me5|ming2 zi5?', tx('Comment t’appelles-tu ?'), 'montre'],
    ['你从哪里来？', 'ni3|cong2|na3 li3|lai2?', tx('D’où viens-tu ?'), 'montre'], ['你要去哪里？', 'ni3|yao4|qu4|na3 li3?', tx('Où vas-tu ?'), 'montre'], ['请坐，喝茶。', 'qing3 zuo4,|he1 cha2.', tx('Assieds-toi, prends du thé.'), 'salue']]],
  [tx('Ce que je ressens'), [['我很高兴！', 'wo3|hen3|gao1 xing4!', tx('Je suis content !'), 'saute'], ['我爱你。', 'wo3|ai4|ni3.', tx('Je t’aime.'), 'coeur'], ['我很想你。', 'wo3|hen3|xiang3|ni3.', tx('Tu m’as manqué.'), 'coeur'], ['我生气了！', 'wo3|sheng1 qi4|le5!', tx('Je suis fâché !'), 'colere'],
    ['我不怕你！', 'wo3|bu2 pa4|ni3!', tx('Je n’ai pas peur de toi !'), 'colere'], ['我饿了。', 'wo3|e4|le5.', tx('J’ai faim.'), 'coeur'], ['别哭！', 'bie2|ku1!', tx('Ne pleure pas !'), 'coeur']]],
  [tx('L’aventure'), [['救命！', 'jiu4 ming4!', tx('Au secours !'), 'saute'], ['你快跑！', 'ni3|kuai4|pao3!', tx('Cours vite !'), 'saute'], ['小心！', 'xiao3 xin1!', tx('Attention !'), 'saute'], ['等一等！', 'deng3|yi5|deng3!', tx('Attends un peu !'), 'montre'], ['跟我走！', 'gen1|wo3|zou3!', tx('Suis-moi !'), 'montre'],
    ['你能帮我吗？', 'ni3|neng2|bang1|wo3|ma5?', tx('Peux-tu m’aider ?'), 'salue'], ['我赢了！', 'wo3|ying2|le5!', tx('J’ai gagné !'), 'saute'], ['你输了！', 'ni3|shu1|le5!', tx('Tu as perdu !'), 'colere']]],
  [tx('Répondre'), [['好的！', 'hao3 de5!', tx('D’accord !'), 'salue'], ['没问题！', 'mei2|wen4 ti2!', tx('Pas de problème !'), 'saute'], ['当然！', 'dang1 ran2!', tx('Bien sûr !'), 'saute'], ['不行！', 'bu4 xing2!', tx('Pas question !'), 'colere'], ['真的吗？', 'zhen1 de5|ma5?', tx('C’est vrai ?'), 'saute'], ['为什么？', 'wei4 shen2 me5?', tx('Pourquoi ?'), 'montre'],
    ['我不知道。', 'wo3|bu4|zhi1 dao4.', tx('Je ne sais pas.'), 'coeur'], ['对不起。', 'dui4 bu5 qi3.', tx('Pardon.'), 'salue'], ['没关系。', 'mei2 guan1 xi5.', tx('Ce n’est rien.'), 'salue'], ['谢谢你！', 'xie4 xie5|ni3!', tx('Merci à toi !'), 'salue']]],
  [tx('Finir la pièce'), [['月亮真美！', 'yue4 liang5|zhen1|mei3!', tx('Que la lune est belle !'), 'montre'], ['下雨了。', 'xia4 yu3|le5.', tx('Il pleut.'), 'montre'], ['来，吃饭！', 'lai2,|chi1 fan4!', tx('Viens, à table !'), 'montre'], ['我们回家吧。', 'wo3 men5|hui2 jia1|ba5.', tx('Rentrons à la maison.'), 'montre'], ['祝你好运！', 'zhu4|ni3|hao3 yun4!', tx('Bonne chance !'), 'salue'],
    ['明天见！', 'ming2 tian1|jian4!', tx('À demain !'), 'salue'], ['再见！', 'zai4 jian4!', tx('Au revoir !'), 'salue']]],
];
export const phrase = h => PHRASES.flatMap(p => p[1]).find(p => p[0] === h);
// Deux pièces toutes prêtes : [titre, décor, gauche, droite, répliques (g : à gauche, d : à droite)]
export const EXEMPLES = [
  { titre: tx('Le rendez-vous'), decor: 'pont', g: 'lettre', d: 'demoiselle', l: [['g', '好久不见！'], ['d', '我很想你。'], ['g', '真的吗？'], ['d', '当然！'], ['g', '月亮真美！'], ['d', '我爱你。'], ['g', '我们回家吧。']] },
  { titre: tx('Le singe et le démon'), decor: 'montagne', g: 'singe', d: 'demon', l: [['d', '你是谁？'], ['g', '我不怕你！'], ['d', '小心！'], ['g', '你输了！'], ['d', '对不起。'], ['g', '没关系。'], ['d', '我饿了。'], ['g', '来，吃饭！']] },
];
