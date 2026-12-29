// Mon nom chinois : de vrais noms de famille, choisis d'après la première lettre du prénom, et des prénoms courants.
// NOMS : [nom, pinyin, sens, débuts possibles du prénom, [[prénom, pinyin, f | m | t (pour tous)] × 3]]
import { tx } from './i18n.js';

export const NOMS = [
  ['安', 'An1', tx('paix'), 'A', [['若琳', 'ruo4 lin2', 'f'], ['子轩', 'zi3 xuan1', 'm'], ['然', 'ran2', 't']]],
  ['白', 'Bai2', tx('blanc'), 'B', [['雪晴', 'xue3 qing2', 'f'], ['俊杰', 'jun4 jie2', 'm'], ['羽', 'yu3', 't']]],
  ['陈', 'Chen2', tx('un ancien royaume'), 'CH,C', [['雨桐', 'yu3 tong2', 'f'], ['浩然', 'hao4 ran2', 'm'], ['一诺', 'yi1 nuo4', 't']]],
  ['戴', 'Dai4', tx('porter, honorer'), 'D', [['思琪', 'si1 qi2', 'f'], ['文博', 'wen2 bo2', 'm'], ['安宁', 'an1 ning2', 't']]],
  ['杜', 'Du4', tx('poirier sauvage'), 'D', [['若溪', 'ruo4 xi1', 'f'], ['明远', 'ming2 yuan3', 'm'], ['一鸣', 'yi1 ming2', 't']]],
  ['方', 'Fang1', tx('carré, droit'), 'F,PH,V', [['晓雯', 'xiao3 wen2', 'f'], ['志远', 'zhi4 yuan3', 'm'], ['圆', 'yuan2', 't']]],
  ['高', 'Gao1', tx('haut'), 'G,GU,C,K', [['雅文', 'ya3 wen2', 'f'], ['博', 'bo2', 'm'], ['远', 'yuan3', 't']]],
  ['韩', 'Han2', tx('un ancien royaume'), 'H', [['雪', 'xue3', 'f'], ['宇轩', 'yu3 xuan1', 'm'], ['冬', 'dong1', 't']]],
  ['江', 'Jiang1', tx('fleuve'), 'J,GI,GE', [['雪', 'xue3', 'f'], ['明轩', 'ming2 xuan1', 'm'], ['帆', 'fan1', 't']]],
  ['金', 'Jin1', tx('or'), 'J,GI,GE', [['美玲', 'mei3 ling2', 'f'], ['浩', 'hao4', 'm'], ['秋', 'qiu1', 't']]],
  ['康', 'Kang1', tx('santé'), 'C,K,Q', [['雅婷', 'ya3 ting2', 'f'], ['建明', 'jian4 ming2', 'm'], ['宁', 'ning2', 't']]],
  ['李', 'Li3', tx('prunier'), 'L', [['梦洁', 'meng4 jie2', 'f'], ['思远', 'si1 yuan3', 'm'], ['想', 'xiang3', 't']]],
  ['林', 'Lin2', tx('forêt'), 'L', [['晓月', 'xiao3 yue4', 'f'], ['志明', 'zhi4 ming2', 'm'], ['一帆', 'yi1 fan1', 't']]],
  ['陆', 'Lu4', tx('terre ferme'), 'L', [['雨萱', 'yu3 xuan1', 'f'], ['子昂', 'zi3 ang2', 'm'], ['遥', 'yao2', 't']]],
  ['罗', 'Luo2', tx('filet de soie'), 'R,LO', [['文静', 'wen2 jing4', 'f'], ['浩宇', 'hao4 yu3', 'm'], ['晨', 'chen2', 't']]],
  ['马', 'Ma3', tx('cheval'), 'M', [['晓燕', 'xiao3 yan4', 'f'], ['天佑', 'tian1 you4', 'm'], ['乐', 'le4', 't']]],
  ['梅', 'Mei2', tx('fleur de prunier'), 'M', [['若华', 'ruo4 hua2', 'f'], ['远航', 'yuan3 hang2', 'm'], ['清', 'qing1', 't']]],
  ['孟', 'Meng4', tx('l’aîné'), 'M', [['诗涵', 'shi1 han2', 'f'], ['浩', 'hao4', 'm'], ['晨', 'chen2', 't']]],
  ['倪', 'Ni2', tx('le début'), 'N', [['珊', 'shan1', 'f'], ['俊杰', 'jun4 jie2', 'm'], ['可', 'ke3', 't']]],
  ['欧阳', 'Ou1 yang2', tx('au sud du mont Ou'), 'O,HO,AU', [['雪', 'xue3', 'f'], ['明', 'ming2', 'm'], ['晨', 'chen2', 't']]],
  ['潘', 'Pan1', tx('nom d’une rivière'), 'P', [['玉洁', 'yu4 jie2', 'f'], ['志强', 'zhi4 qiang2', 'm'], ['悦', 'yue4', 't']]],
  ['彭', 'Peng2', tx('le son du tambour'), 'P,B', [['思雨', 'si1 yu3', 'f'], ['宇航', 'yu3 hang2', 'm'], ['程', 'cheng2', 't']]],
  ['秦', 'Qin2', tx('dynastie Qin'), 'Q,K', [['诗雅', 'shi1 ya3', 'f'], ['浩', 'hao4', 'm'], ['朗', 'lang3', 't']]],
  ['任', 'Ren2', tx('nom d’une ancienne ville'), 'R', [['静怡', 'jing4 yi2', 'f'], ['天明', 'tian1 ming2', 'm'], ['远', 'yuan3', 't']]],
  ['苏', 'Su1', tx('renaître'), 'S,CE,CI,Z', [['晓晴', 'xiao3 qing2', 'f'], ['文轩', 'wen2 xuan1', 'm'], ['航', 'hang2', 't']]],
  ['沈', 'Shen3', tx('un ancien pays'), 'S,CH', [['梦瑶', 'meng4 yao2', 'f'], ['一鸣', 'yi1 ming2', 'm'], ['星', 'xing1', 't']]],
  ['唐', 'Tang2', tx('dynastie Tang'), 'T', [['诗雨', 'shi1 yu3', 'f'], ['明杰', 'ming2 jie2', 'm'], ['诗', 'shi1', 't']]],
  ['田', 'Tian2', tx('champ'), 'T', [['甜', 'tian2', 'f'], ['大伟', 'da4 wei3', 'm'], ['雨', 'yu3', 't']]],
  ['王', 'Wang2', tx('roi'), 'W,V,OU', [['雨涵', 'yu3 han2', 'f'], ['宇', 'yu3', 'm'], ['安', 'an1', 't']]],
  ['温', 'Wen1', tx('doux, tiède'), 'V,W,OU', [['馨', 'xin1', 'f'], ['子明', 'zi3 ming2', 'm'], ['雅', 'ya3', 't']]],
  ['夏', 'Xia4', tx('été'), 'S,X,CH', [['荷', 'he2', 'f'], ['志杰', 'zhi4 jie2', 'm'], ['天', 'tian1', 't']]],
  ['谢', 'Xie4', tx('remercier'), 'X,CE,CI,SE', [['婉清', 'wan3 qing1', 'f'], ['宇', 'yu3', 'm'], ['安', 'an1', 't']]],
  ['叶', 'Ye4', tx('feuille'), 'E,I,Y,HE', [['紫萱', 'zi3 xuan1', 'f'], ['文博', 'wen2 bo2', 'm'], ['秋', 'qiu1', 't']]],
  ['杨', 'Yang2', tx('peuplier'), 'Y,I,HY', [['柳', 'liu3', 'f'], ['浩宇', 'hao4 yu3', 'm'], ['帆', 'fan1', 't']]],
  ['于', 'Yu2', tx('un ancien pays'), 'U,E,EU,HU', [['晴', 'qing2', 'f'], ['文杰', 'wen2 jie2', 'm'], ['洋', 'yang2', 't']]],
  ['周', 'Zhou1', tx('cercle, complet'), 'J,Z', [['雅雯', 'ya3 wen2', 'f'], ['明', 'ming2', 'm'], ['游', 'you2', 't']]],
  ['张', 'Zhang1', tx('tendre un arc'), 'Z,J,GE', [['雨晨', 'yu3 chen2', 'f'], ['伟', 'wei3', 'm'], ['乐', 'le4', 't']]],
  ['朱', 'Zhu1', tx('rouge vermillon'), 'JU,Z', [['丽', 'li4', 'f'], ['文浩', 'wen2 hao4', 'm'], ['颜', 'yan2', 't']]],
];

// Le sens de chaque caractère des prénoms
export const SENS = {
  若: tx('comme'), 琳: tx('beau jade'), 子: tx('enfant, sage'), 轩: tx('haut, élégant'), 然: tx('ainsi, naturel'), 雪: tx('neige'), 晴: tx('ciel clair'), 俊: tx('beau, brillant'), 杰: tx('héros'), 羽: tx('plume'),
  雨: tx('pluie'), 桐: tx('paulownia'), 浩: tx('vaste'), 一: tx('un'), 诺: tx('promesse'), 思: tx('penser'), 琪: tx('jade précieux'), 文: tx('culture'), 博: tx('savant, vaste'), 安: tx('paix'), 宁: tx('calme'),
  溪: tx('ruisseau'), 明: tx('lumière'), 远: tx('loin'), 鸣: tx('chant d’oiseau'), 晓: tx('aube'), 雯: tx('nuage coloré'), 志: tx('volonté'), 圆: tx('rond, complet'), 雅: tx('élégance'), 宇: tx('univers'), 冬: tx('hiver'),
  帆: tx('voile'), 美: tx('beauté'), 玲: tx('son du jade'), 秋: tx('automne'), 婷: tx('gracieuse'), 建: tx('bâtir'), 梦: tx('rêve'), 洁: tx('pureté'), 想: tx('songer, idéal'), 月: tx('lune'), 萱: tx('lis d’un jour'), 昂: tx('lever la tête'),
  遥: tx('lointain'), 静: tx('silence'), 晨: tx('matin'), 燕: tx('hirondelle'), 天: tx('ciel'), 佑: tx('protéger'), 乐: tx('joie'), 华: tx('splendeur'), 航: tx('naviguer'), 清: tx('clair, pur'), 诗: tx('poésie'), 涵: tx('profondeur'),
  珊: tx('corail'), 可: tx('pouvoir, aimable'), 玉: tx('jade'), 强: tx('force'), 悦: tx('bonheur'), 程: tx('chemin'), 朗: tx('clair et sonore'), 怡: tx('joie paisible'), 瑶: tx('jade blanc'), 星: tx('étoile'), 甜: tx('douceur'), 大: tx('grand'),
  伟: tx('grandeur'), 馨: tx('parfum'), 荷: tx('lotus'), 婉: tx('douce, délicate'), 紫: tx('violet'), 柳: tx('saule'), 洋: tx('océan'), 游: tx('voyager'), 丽: tx('belle'), 颜: tx('visage, couleur'),
};

// Les lettres comparées sans accent ni majuscule ; les débuts longs (« CH », « PH ») passent avant les courts
const net = s => s.normalize('NFD').replace(/[^\p{Script=Latin}]/gu, '').toUpperCase();
// Un nom par famille, pour ce genre : d'abord celles qui sonnent comme le prénom (proche), puis les autres
export function nomsPour(prenom, genre) {
  const p = net(prenom), note = ([, , , debuts]) => Math.max(0, ...debuts.split(',').map(d => (p.startsWith(d) ? d.length : 0)));
  return [...NOMS].sort((a, b) => note(b) - note(a)).map(n => {
    const [g, gpy] = n[4].find(x => x[2] === genre);
    return { hz: n[0] + g, py: `${n[1]}|${gpy}`, nom: n[0], sens: n[2], prenom: g, proche: note(n) > 0 };
  });
}
// Les quatre caractères du sceau, en colonnes de droite à gauche : 李梦洁印, 李想之印
export const texteSceau = hz => (hz.length === 2 ? `${hz}之印` : `${hz}印`);
