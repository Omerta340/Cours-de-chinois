// Préparer son voyage en Chine : phrases de survie par situation, et liste de préparation.
// Pinyin : « | » sépare les mots ; les tons de 一 et 不 s'adaptent tout seuls.
// Les textes sont écrits en français ; dans une autre langue, ils sont remplacés par leur traduction (voir js/i18n.js).
import { tx, isFr } from './i18n.js';

export const SITUATIONS = [
  { id: 'politesse', art: 'salut', title: 'Les essentiels', zh: '基本用语', phrases: [
    ['你好', 'ni3 hao3', 'Bonjour'],
    ['谢谢', 'xie4 xie5', 'Merci'],
    ['不客气', 'bu4 ke4 qi5', 'De rien'],
    ['对不起', 'dui4 bu5 qi3', 'Pardon, désolé(e)'],
    ['不好意思', 'bu4 hao3 yi4 si5', 'Excusez-moi'],
    ['请问', 'qing3 wen4', 'Excusez-moi, une question…'],
    ['我听不懂', 'wo3|ting1 bu5 dong3', 'Je ne comprends pas'],
    ['请说慢一点', 'qing3|shuo1|man4|yi1 dian3', 'Parlez plus lentement, s’il vous plaît'],
    ['我是法国人', 'wo3|shi4|Fa3 guo2 ren2', 'Je suis français(e)'],
    ['你会说英语吗？', 'ni3|hui4|shuo1|Ying1 yu3|ma5', 'Parlez-vous anglais ?'],
  ] },
  { id: 'aeroport', art: 'avion', title: 'À l’aéroport', zh: '机场', phrases: [
    ['护照', 'hu4 zhao4', 'passeport'],
    ['我来旅游', 'wo3|lai2|lv3 you2', 'Je viens en touriste'],
    ['我住在这个酒店', 'wo3|zhu4 zai4|zhe4 ge5|jiu3 dian4', 'Je loge dans cet hôtel'],
    ['行李在哪儿取？', 'xing2 li5|zai4|nar3|qu3', 'Où récupère-t-on les bagages ?'],
    ['出口在哪儿？', 'chu1 kou3|zai4|nar3', 'Où est la sortie ?'],
    ['我要换钱', 'wo3|yao4|huan4 qian2', 'Je voudrais changer de l’argent'],
    ['地铁站在哪儿？', 'di4 tie3 zhan4|zai4|nar3', 'Où est la station de métro ?'],
  ] },
  { id: 'transports', art: 'taxi', title: 'Taxi et transports', zh: '交通', phrases: [
    ['请到这个地址', 'qing3|dao4|zhe4 ge5|di4 zhi3', 'À cette adresse, s’il vous plaît'],
    ['去火车站', 'qu4|huo3 che1 zhan4', 'À la gare'],
    ['多少钱？', 'duo1 shao5|qian2', 'Combien ça coûte ?'],
    ['请打表', 'qing3|da3 biao3', 'Mettez le compteur, s’il vous plaît'],
    ['在这儿停', 'zai4|zher4|ting2', 'Arrêtez-vous ici'],
    ['一张票', 'yi1|zhang1|piao4', 'Un billet'],
    ['高铁', 'gao1 tie3', 'le train à grande vitesse'],
    ['我迷路了', 'wo3|mi2 lu4|le5', 'Je suis perdu(e)'],
  ] },
  { id: 'hotel', art: 'hotel', title: 'À l’hôtel', zh: '酒店', phrases: [
    ['我有预订', 'wo3|you3|yu4 ding4', 'J’ai une réservation'],
    ['房间', 'fang2 jian1', 'la chambre'],
    ['有无线网吗？', 'you3|wu2 xian4 wang3|ma5', 'Il y a le wifi ?'],
    ['无线网密码是多少？', 'wu2 xian4 wang3|mi4 ma3|shi4|duo1 shao5', 'Quel est le mot de passe du wifi ?'],
    ['几点吃早饭？', 'ji3 dian3|chi1|zao3 fan4', 'À quelle heure est le petit-déjeuner ?'],
    ['空调坏了', 'kong1 tiao2|huai4|le5', 'La climatisation est en panne'],
    ['可以寄存行李吗？', 'ke3 yi3|ji4 cun2|xing2 li5|ma5', 'Puis-je laisser mes bagages ?'],
    ['我想退房', 'wo3|xiang3|tui4 fang2', 'Je voudrais libérer la chambre'],
  ] },
  { id: 'restaurant', art: 'nouilles', title: 'Au restaurant', zh: '餐厅', phrases: [
    ['菜单', 'cai4 dan1', 'le menu'],
    ['我要这个', 'wo3|yao4|zhe4 ge5', 'Je voudrais ceci'],
    ['不要辣', 'bu4 yao4|la4', 'Pas épicé, s’il vous plaît'],
    ['我不吃肉', 'wo3|bu4|chi1|rou4', 'Je ne mange pas de viande'],
    ['我对花生过敏', 'wo3|dui4|hua1 sheng1|guo4 min3', 'Je suis allergique aux cacahuètes'],
    ['一瓶水', 'yi1|ping2|shui3', 'Une bouteille d’eau'],
    ['好吃！', 'hao3 chi1', 'C’est délicieux !'],
    ['买单', 'mai3 dan1', 'L’addition, s’il vous plaît'],
  ] },
  { id: 'achats', art: 'panier', title: 'Achats et marchandage', zh: '购物', phrases: [
    ['这个多少钱？', 'zhe4 ge5|duo1 shao5|qian2', 'Combien coûte ceci ?'],
    ['太贵了', 'tai4|gui4|le5', 'C’est trop cher'],
    ['便宜一点吧', 'pian2 yi5|yi1 dian3|ba5', 'Un peu moins cher ?'],
    ['我只是看看', 'wo3|zhi3 shi4|kan4 kan5', 'Je regarde seulement'],
    ['有大一点的吗？', 'you3|da4|yi1 dian3|de5|ma5', 'Vous l’avez en plus grand ?'],
    ['可以用支付宝吗？', 'ke3 yi3|yong4|Zhi1 fu4 bao3|ma5', 'Je peux payer avec Alipay ?'],
    ['现金', 'xian4 jin1', 'les espèces'],
    ['不要，谢谢', 'bu4 yao4|xie4 xie5', 'Non, merci'],
  ] },
  { id: 'orientation', art: 'epingle', title: 'Se repérer', zh: '问路', phrases: [
    ['厕所在哪儿？', 'ce4 suo3|zai4|nar3', 'Où sont les toilettes ?'],
    ['远吗？', 'yuan3|ma5', 'C’est loin ?'],
    ['一直走', 'yi1 zhi2|zou3', 'Tout droit'],
    ['往左拐', 'wang3|zuo3|guai3', 'Tournez à gauche'],
    ['往右拐', 'wang3|you4|guai3', 'Tournez à droite'],
    ['附近有地铁站吗？', 'fu4 jin4|you3|di4 tie3 zhan4|ma5', 'Il y a un métro près d’ici ?'],
    ['能帮我拍照吗？', 'neng2|bang1|wo3|pai1 zhao4|ma5', 'Pouvez-vous me prendre en photo ?'],
  ] },
  { id: 'urgences', art: 'coeur', title: 'Santé et urgences', zh: '紧急', phrases: [
    ['救命！', 'jiu4 ming4', 'Au secours !'],
    ['请叫救护车', 'qing3|jiao4|jiu4 hu4 che1', 'Appelez une ambulance'],
    ['报警！', 'bao4 jing3', 'Appelez la police !'],
    ['我不舒服', 'wo3|bu4|shu1 fu5', 'Je ne me sens pas bien'],
    ['我需要医生', 'wo3|xu1 yao4|yi1 sheng1', 'J’ai besoin d’un médecin'],
    ['我头疼', 'wo3|tou2 teng2', 'J’ai mal à la tête'],
    ['药店在哪儿？', 'yao4 dian4|zai4|nar3', 'Où est la pharmacie ?'],
    ['我的护照丢了', 'wo3 de5|hu4 zhao4|diu1|le5', 'J’ai perdu mon passeport'],
  ] },
];

// Liste de préparation : [identifiant, texte, détail]
export const CHECKLIST = [
  { title: 'Formalités', art: 'diplome', items: [
    ['passeport', 'Passeport valide au moins 6 mois après le retour', 'C’est la règle pour entrer en Chine.'],
    ['visa', 'Vérifier les conditions d’entrée (visa ou exemption)', 'Elles changent selon les périodes : consultez France Diplomatie et le site de l’ambassade de Chine.'],
    ['assurance', 'Souscrire une assurance voyage', 'Frais médicaux et rapatriement compris.'],
    ['copie', 'Garder une copie du passeport sur le téléphone', 'Pratique en cas de perte.'],
  ] },
  { title: 'Argent et téléphone', art: 'piece', items: [
    ['paiement', 'Installer Alipay ou WeChat et y relier sa carte bancaire', 'Le paiement par téléphone est partout en Chine.'],
    ['especes', 'Prévoir un peu d’espèces en yuans (元)', 'Pour les petits commerces et les imprévus.'],
    ['internet', 'Prévoir un forfait ou une eSIM pour la Chine', 'Google, WhatsApp ou Instagram sont bloqués sur les réseaux chinois ; avec un forfait international, ils marchent souvent : demandez à votre opérateur.'],
    ['cartes', 'Télécharger une carte et un traducteur hors ligne', 'Par exemple Amap (高德地图) ou Apple Plans pour se repérer.'],
  ] },
  { title: 'Santé et bagages', art: 'coeur', items: [
    ['vaccins', 'Faire le point sur ses vaccins avec un médecin', 'Quelques semaines avant le départ.'],
    ['pharmacie', 'Préparer une petite trousse de pharmacie', 'Et vos médicaments avec leur ordonnance.'],
    ['carte-sante', 'Remplir sa carte « Santé et urgences »', 'Plus haut sur cette page : allergies, groupe sanguin, traitement, affichés en chinois.'],
    ['adaptateur', 'Prendre un adaptateur de prise', 'En Chine : prises de type A et I (et souvent C), en 220 V.'],
  ] },
  { title: 'Sur place', art: 'epingle', items: [
    ['adresse', 'Avoir l’adresse de l’hôtel écrite en chinois', 'Notez-la ci-dessus : elle s’affiche en grand pour le taxi.'],
    ['urgence', 'Retenir les numéros d’urgence : 110, 120, 119', '110 police, 120 ambulance, 119 pompiers.'],
    ['ambassade', 'Noter l’adresse du consulat de France le plus proche', 'Utile en cas de passeport perdu.'],
  ] },
  { title: 'Avec l’app', art: 'livre', items: [
    ['essentiels', 'Connaître les phrases essentielles', 'Section « Phrases de survie » › Les essentiels.', 'politesse'],
    ['nombres', 'Savoir compter et lire les prix', 'Unité « Compter » de la série, puis le jeu « Comprendre les prix ».'],
    ['journee', 'Jouer « Une journée en Chine »', 'Le jeu de rôle : hôtel, marché, restaurant, taxi…'],
    ['horsligne', 'Télécharger les sons pour le hors-ligne', 'Bouton « Tout télécharger » plus haut sur cette page.'],
  ] },
];

if (!isFr) {
  for (const s of SITUATIONS) { s.title = tx(s.title); for (const p of s.phrases) p[2] = tx(p[2]); }
  for (const c of CHECKLIST) { c.title = tx(c.title); for (const i of c.items) { i[1] = tx(i[1]); i[2] = tx(i[2]); } }
}
