// Le karaoké : quatre chansons traditionnelles (domaine public), jouées au guzheng par js/musiques.js.
// Un vers : [caractères, pinyin, français, notes, accords] ; une note par syllabe, « + » quand la syllabe en porte plusieurs (« G4:.5+A4:.5 »).
import { tx } from './i18n.js';

const C = 'C3 G3 C4 E4', F = 'F2 C3 A3 C4', G = 'G2 D3 G3 B3', A = 'A2 E3 A3 C4', D = 'D3 A3 D4 F4', Gm = 'G2 D3 G3 A#3', FA = 'F2 C3 F3 A3';
const COEUR = 'E4:1 E4:.5+G4:.5 A4:.5+C5:.5+C5:.5+A4:.5 | G4:1 G4:.5+A4:.5 G4:1 -:1', JASMIN = ['好一朵茉莉花，', 'hao3|yi4 duo3|mo4 li5 hua1,', tx('Quelle belle fleur de jasmin,'), COEUR, `${C}:4 | ${G}:4`];
const CUEILLIR = ['我有心采一朵戴，', 'wo3|you3 xin1|cai3|yi4 duo3|dai4,', tx('Je voudrais en cueillir une pour la porter,'), 'E4:1 D4:.5+E4:.5 G4:1 E4:.5+D4:.5 | C4:1 C4:.5+D4:.5 C4:2', `${C}:4 | ${A}:4`];
const PARFUM = 'G4:1 G4:1 G4:1 E4:.5+G4:.5 | A4:.5 A4:.5 A4:1 G4:.5 G4:.5 G4:1', JOUES = `${C}:4 | ${A}:2 | ${G}:2`;
const COL = 'A4:.5 C5:.5 D5:.5 D5:.25 C5:.25 | D5:.75+A4:.25 G4:1', NUAGE = 'A4:.5 C5:.5 D5:.5 D5:.25 C5:.25 | D5:.5 A4:1.5', VILLE = 'C5:.5 A4:.5 G4:.25+A4:.25 G4:.25 F4:.25 | G4:.5 D4:1.5';
const LUNE = ['月亮弯弯，', 'yue4 liang5|wan1 wan1,', tx('La lune est toute courbe,'), 'D4:.5 G4:1.5 | C5:.5+A4:1.5 | G4:.25+F4:.25+D4:1.5', `${Gm}:2 | ${FA}:2 | ${D}:2`];
const SOIR = 'G4:1 E4:.5+G4:.5 C5:1.5 B4:.5 | A4:1 C5:1 G4:2 | G4:1 D4:.5+E4:.5 F4:1.5 B3:.5 | C4:3 -:1', RETOUR = `${C}:4 | ${F}:2 | ${C}:2 | ${G}:4 | ${C}:4`;
const TIGRES = [
  ['两只老虎，两只老虎，', 'liang3 zhi1|lao3 hu3,|liang3 zhi1|lao3 hu3,', tx('Deux tigres, deux tigres,'), 'F4:1 G4:1 A4:1 F4:1 | F4:1 G4:1 A4:1 F4:1', `${FA}:4 | ${FA}:4`],
  ['跑得快，跑得快。', 'pao3|de5|kuai4,|pao3|de5|kuai4.', tx('courent vite, courent vite.'), 'A4:1 A#4:1 C5:2 | A4:1 A#4:1 C5:2', `${FA}:4 | ${FA}:4`],
  ['一只没有眼睛，', 'yi4 zhi1|mei2 you3|yan3 jing5,', tx('L’un n’a pas d’yeux,'), 'C5:.5 D5:.5 C5:.5 A#4:.5 A4:1 F4:1', `${FA}:4`],
  ['一只没有尾巴，', 'yi4 zhi1|mei2 you3|wei3 ba5,', tx('l’autre n’a pas de queue,'), 'C5:.5 D5:.5 C5:.5 A#4:.5 A4:1 F4:1', `${FA}:4`],
  ['真奇怪！真奇怪！', 'zhen1|qi2 guai4!|zhen1|qi2 guai4!', tx('comme c’est bizarre ! Comme c’est bizarre !'), 'F4:1 C4:1 F4:2 | F4:1 C4:1 F4:2', 'C3 G3 C4 E4:2 | F2 C3 F3 A3:2 | C3 G3 C4 E4:2 | F2 C3 F3 A3:2'],
];

export const CHANSONS = [
  { id: 'tigres', hz: '两只老虎', py: 'liang3 zhi1|lao3 hu3', fr: tx('Les deux tigres'), bpm: 92, intro: `${FA}:4`, fin: `${FA}:6`,
    note: tx('L’air de « Frère Jacques », avec d’autres paroles : la première chanson de presque tous les enfants chinois.'), v: [...TIGRES, ...TIGRES] },
  { id: 'jasmin', hz: '茉莉花', py: 'mo4 li5 hua1', fr: tx('Fleur de jasmin'), bpm: 80, intro: `${C}:4 | ${G}:4`,
    note: tx('Un air du XVIIIᵉ siècle, connu dans le monde entier : Puccini l’a mis dans son opéra Turandot.'),
    v: [JASMIN, JASMIN, ['满园花开香也香不过它。', 'man3 yuan2|hua1 kai1|xiang1|ye3|xiang1|bu5 guo4|ta1.', tx('tout un jardin en fleurs ne sent pas si bon.'), PARFUM, JOUES], CUEILLIR,
      ['又怕看花的人儿骂。', 'you4|pa4|kan4 hua1|de5|ren2 er2|ma4.', tx('mais j’ai peur que le gardien des fleurs me gronde.'), 'E4:.5 D4:.5 C4:.5+E4:.5 D4:1.5 E4:.5 | G4:1 A4:.5+C5:.5 G4:2', `${A}:4 | ${G}:4`],
      JASMIN, JASMIN, ['满园花开比也比不过它。', 'man3 yuan2|hua1 kai1|bi3|ye3|bi3|bu5 guo4|ta1.', tx('aucune fleur du jardin ne peut l’égaler.'), PARFUM, JOUES], CUEILLIR,
      ['又怕来年不发芽。', 'you4|pa4|lai2 nian2|bu4|fa1 ya2.', tx('mais j’ai peur qu’elle ne repousse pas l’an prochain.'), 'E4:.5+D4:.5 C4:.5+E4:.5 D4:1.5 E4:.5 | G4:1 A4:.5+C5:.5 G4:2', `${A}:4 | ${G}:4`]],
    coda: 'D4:1 E4:.5 G4:.5 D4:.5 E4:.5 C4:.5 A3:.5 | G3:6', fin: `${A}:4 | ${G}:6` },
  { id: 'kangding', hz: '康定情歌', py: 'Kang1 ding4|qing2 ge1', fr: tx('Chanson d’amour de Kangding'), bpm: 62, intro: `${FA}:2 | ${D}:2`, fin: `${D}:5`,
    note: tx('Une chanson des montagnes du Sichuan. « 溜溜 » ne veut rien dire : c’est le balancement de la mélodie, comme « tralala ».'),
    v: [['跑马溜溜的山上，', 'pao3 ma3|liu1 liu1|de5|shan1|shang4,', tx('Sur la montagne où courent les chevaux,'), COL, `${FA}:2 | ${Gm}:2`], ['一朵溜溜的云哟。', 'yi4 duo3|liu1 liu1|de5|yun2|yo5.', tx('il y a un beau nuage.'), NUAGE, `${FA}:2 | ${D}:2`],
      ['端端溜溜的照在，', 'duan1 duan1|liu1 liu1|de5|zhao4|zai4,', tx('Il brille tout droit'), COL, `${FA}:2 | ${Gm}:2`], ['康定溜溜的城哟。', 'Kang1 ding4|liu1 liu1|de5|cheng2|yo5.', tx('sur la belle ville de Kangding.'), VILLE, `${FA}:2 | ${D}:2`],
      LUNE, ['康定溜溜的城哟。', 'Kang1 ding4|liu1 liu1|de5|cheng2|yo5.', tx('sur la belle ville de Kangding.'), VILLE, `${FA}:2 | ${D}:2`],
      ['李家溜溜的大姐，', 'Li3 jia1|liu1 liu1|de5|da4 jie3,', tx('La fille aînée des Li'), COL, `${FA}:2 | ${Gm}:2`], ['人才溜溜的好哟。', 'ren2 cai2|liu1 liu1|de5|hao3|yo5.', tx('est belle et douée.'), NUAGE, `${FA}:2 | ${D}:2`],
      ['张家溜溜的大哥，', 'Zhang1 jia1|liu1 liu1|de5|da4 ge1,', tx('Le fils aîné des Zhang'), COL, `${FA}:2 | ${Gm}:2`], ['看上溜溜的她哟。', 'kan4 shang4|liu1 liu1|de5|ta1|yo5.', tx('est tombé amoureux d’elle.'), VILLE, `${FA}:2 | ${D}:2`],
      LUNE, ['看上溜溜的她哟。', 'kan4 shang4|liu1 liu1|de5|ta1|yo5.', tx('est tombé amoureux d’elle.'), VILLE, `${FA}:2 | ${D}:2`]] },
  { id: 'adieu', hz: '送别', py: 'song4 bie2', fr: tx('L’adieu'), bpm: 80, intro: `${C}:4 | ${G}:4`, fin: `${C}:6`,
    note: tx('Li Shutong écrit ces paroles vers 1915, pour un ami qui part. Les écoles chinoises la chantent à la fin des études.'),
    v: [['长亭外，古道边，芳草碧连天。', 'chang2 ting2|wai4,|gu3 dao4|bian1,|fang1 cao3|bi4|lian2|tian1.', tx('Hors du pavillon, au bord du vieux chemin, l’herbe verte rejoint le ciel.'), 'G4:1 E4:.5+G4:.5 C5:2 | A4:1 C5:1 G4:2 | G4:1 C4:.5+D4:.5 E4:1 D4:.5+C4:.5 | D4:3 -:1', `${C}:4 | ${F}:2 | ${C}:2 | ${C}:4 | ${G}:4`],
      ['晚风拂柳笛声残，夕阳山外山。', 'wan3 feng1|fu2|liu3|di2 sheng1|can2,|xi1 yang2|shan1|wai4|shan1.', tx('Le vent du soir frôle les saules, la flûte s’éteint, le soleil se couche derrière les monts.'), SOIR, RETOUR],
      ['天之涯，地之角，知交半零落。', 'tian1|zhi1|ya2,|di4|zhi1|jiao3,|zhi1 jiao1|ban4|ling2 luo4.', tx('Au bout du ciel, au coin de la terre, la moitié de mes amis est dispersée.'), 'A4:1 C5:1 C5:2 | B4:1 A4:.5+B4:.5 C5:2 | A4:.5+B4:.5 C5:.5+A4:.5 A4:.5+G4:.5 E4:.5+C4:.5 | D4:3 -:1', `${F}:4 | ${G}:2 | ${A}:2 | ${F}:2 | ${C}:2 | ${G}:4`],
      ['一壶浊酒尽余欢，今宵别梦寒。', 'yi4 hu2|zhuo2 jiu3|jin4|yu2 huan1,|jin1 xiao1|bie2 meng4|han2.', tx('Un pot de vin trouble pour finir la joie : ce soir, le rêve des adieux sera froid.'), SOIR, RETOUR]] },
];

const duree = s => (s.match(/:[\d.]+/g) || []).reduce((t, x) => t + +x.slice(1), 0), temps = s => (s.match(/\S+/g) || []).filter(x => x !== '|');
// Quand chaque syllabe commence et finit, en secondes : [[[début, fin] par caractère] par vers]
export function moments(c) {
  const b = 60 / c.bpm; let t = duree(c.intro) * b;
  return c.v.map(v => temps(v[3]).flatMap(x => { const d = duree(x) * b, m = [t, t + d]; t += d; return x[0] === '-' ? [] : [m]; }));
}
// La partition, au format de js/musiques.js : le guzheng chante, une flûte grave le soutient, la harpe accompagne
export function partition(c) {
  const vide = duree(c.fin) - duree(c.coda || ''), notes = [`-:${duree(c.intro)}`, ...c.v.map(v => v[3].replaceAll('+', ' ')), c.coda || '', vide ? `-:${vide}` : ''].join(' ');
  return { bpm: c.bpm, nappe: 0.22, basse: 0.36, accords: [c.intro, ...c.v.map(v => v[4]), c.fin].join(' | '), jeu: { son: 'harpe', dessin: '0 1 2 3 4 3 2 1', pas: 0.5, gain: 0.24, pan: -0.3 },
    voix: [{ son: 'zheng', gain: 1, pan: 0.1, notes }, { son: 'xiao', gain: 0.3, pan: 0.3, notes }] };
}
