// Carte « Santé et urgences » : les phrases à montrer à un médecin ou à un secouriste.
// Chaque choix devient une phrase complète en chinois, avec son pinyin et sa traduction.
// Les textes sont écrits en français ; dans une autre langue, ils sont remplacés par leur traduction (voir js/i18n.js).
import { tx, isFr } from './i18n.js';

export const SANTE_TITRE = ['医疗信息', 'yi1 liao2|xin4 xi1', 'Informations médicales'];
export const SANTE_INTRO = ['我不会说中文，请看这张卡。', 'wo3|bu2 hui4|shuo1|zhong1 wen2,|qing3|kan4|zhe4|zhang1|ka3.', 'Je ne parle pas chinois, merci de lire cette carte.'];

// [identifiant, chinois, pinyin, français]
export const ALLERGIES = [
  ['arachide', '花生', 'hua1 sheng1', 'arachides'],
  ['fruitscoque', '坚果', 'jian1 guo3', 'fruits à coque'],
  ['fruitsmer', '海鲜', 'hai3 xian1', 'fruits de mer'],
  ['poisson', '鱼', 'yu2', 'poisson'],
  ['oeuf', '鸡蛋', 'ji1 dan4', 'œufs'],
  ['lait', '牛奶', 'niu2 nai3', 'lait'],
  ['gluten', '麸质', 'fu1 zhi4', 'gluten'],
  ['soja', '大豆', 'da4 dou4', 'soja'],
  ['sesame', '芝麻', 'zhi1 ma5', 'sésame'],
  ['penicilline', '青霉素', 'qing1 mei2 su4', 'pénicilline'],
  ['aspirine', '阿司匹林', 'a1 si1 pi3 lin2', 'aspirine'],
  ['pollen', '花粉', 'hua1 fen3', 'pollen'],
  ['abeille', '蜂毒', 'feng1 du2', 'venin d’abeille ou de guêpe'],
];
export const MALADIES = [
  ['diabete', '糖尿病', 'tang2 niao4 bing4', 'diabète'],
  ['asthme', '哮喘', 'xiao4 chuan3', 'asthme'],
  ['coeur', '心脏病', 'xin1 zang4 bing4', 'maladie cardiaque'],
  ['tension', '高血压', 'gao1 xue4 ya1', 'hypertension'],
  ['epilepsie', '癫痫', 'dian1 xian2', 'épilepsie'],
  ['coeliaque', '乳糜泻', 'ru3 mi2 xie4', 'maladie cœliaque'],
];
export const TRAITEMENTS = [
  ['insuline', '胰岛素', 'yi2 dao3 su4', 'insuline'],
  ['anticoagulant', '抗凝血药', 'kang4 ning2 xue4 yao4', 'anticoagulants'],
  ['tension', '降压药', 'jiang4 ya1 yao4', 'médicaments contre l’hypertension'],
  ['antidepresseur', '抗抑郁药', 'kang4 yi4 yu4 yao4', 'antidépresseurs'],
  ['pilule', '避孕药', 'bi4 yun4 yao4', 'pilule contraceptive'],
];
export const ENCEINTE = ['我怀孕了。', 'wo3|huai2 yun4|le5.', 'Je suis enceinte.'];
export const GROUPES = ['A', 'B', 'AB', 'O'];

if (!isFr) {
  for (const p of [SANTE_TITRE, SANTE_INTRO, ENCEINTE]) p[2] = tx(p[2]);
  for (const p of [...ALLERGIES, ...MALADIES, ...TRAITEMENTS]) p[3] = tx(p[3]);
}

// Les phrases complètes
export const phraseAllergie = ([, h, py, fr]) => [`我对${h}过敏。`, `wo3|dui4|${py}|guo4 min3.`, tx('Je suis allergique : {x}.', { x: fr })];
export const phraseMaladie = ([, h, py, fr]) => [`我有${h}。`, `wo3|you3|${py}.`, tx('J’ai : {x}.', { x: fr })];
export const phraseTraitement = ([, h, py, fr]) => [`我在服用${h}。`, `wo3|zai4|fu2 yong4|${py}.`, tx('Je prends : {x}.', { x: fr })];
export const phraseSang = (g, rh) => [`我的血型是${g}型${rh === '-' ? '，Rh阴性' : rh === '+' ? '，Rh阳性' : ''}。`,
  `wo3 de5|xue4 xing2|shi4|${g}|xing2${rh === '-' ? ',|Rh|yin1 xing4' : rh === '+' ? ',|Rh|yang2 xing4' : ''}.`,
  tx(rh === '-' ? 'Mon groupe sanguin : {g} négatif.' : rh === '+' ? 'Mon groupe sanguin : {g} positif.' : 'Mon groupe sanguin : {g}.', { g })];
