// Mon village (小镇) : une rue de 12 boutiques tenues par des animaux. Chacune se débloque en progressant,
// puis se construit avec des pièces. Dedans : 6 articles dont le marchand dit le nom et le prix en chinois,
// une phrase utile, et la scène du jeu de rôle qui va avec. Le village rapporte quelques pièces par jour.
import { esc, hz, sayBtn, pinyinHTML, speak, speakAll, openSheet, closeSheet, load, save, toast } from '../core.js';
import { today } from '../store.js';
import { earnCoins, spendCoins, coins, coinIcon } from '../game.js';
import { gardenReady, gardenProgress, gardenHint, moment, ensureDefs, initGardenScroll } from './jardin.js';
import { roleActions } from './role.js';
import { SCENES } from '../scenes.js';
import { zhPrice } from './jeux.js';
import { sfx } from '../fx.js';
import { W, H, at, sky, far, hills, overlay, glow } from '../jardin-dessins.js';
import { SLOT, BASE, KEEPER_Y, street, shopArt, shopSize, shopLights, keeper, lot, encensoir } from '../village-dessins.js';
import { tx } from '../i18n.js';

// k : marchand [animal, couleur du tablier, chapeau] ; say : phrase utile [chinois, pinyin, traduction] ;
// items : [chinois, pinyin, traduction, prix en yuans] (des prix dont la voix naturelle existe : 1 à 100, x,5 jusqu'à 20,5, puis de 5 en 5)
export const SHOPS = [
  { id: 'chaguan', hz: '茶馆', py: 'cha2 guan3', fr: tx('Maison de thé'), k: ['chat', '#3f9a5a'], need: ['lessons', 1], price: 60, scene: 'the',
    say: ['我想喝茶。', 'wo3|xiang3|he1|cha2.', tx('Je voudrais boire du thé.')],
    items: [['绿茶', 'lv4 cha2', tx('Thé vert'), 15], ['红茶', 'hong2 cha2', tx('Thé noir'), 15], ['花茶', 'hua1 cha2', tx('Thé au jasmin'), 12], ['乌龙茶', 'wu1 long2 cha2', tx('Thé oolong'), 20], ['茶壶', 'cha2 hu2', tx('Théière'), 80], ['月饼', 'yue4 bing5', tx('Gâteau de lune'), 8]] },
  { id: 'mianguan', hz: '面馆', py: 'mian4 guan3', fr: tx('Restaurant de nouilles'), k: ['chien', '#d33a2c', 'toque'], need: ['words', 10], price: 80, scene: 'restaurant',
    say: ['我要一碗面。', 'wo3|yao4|yi4|wan3|mian4.', tx('Je voudrais un bol de nouilles.')],
    items: [['牛肉面', 'niu2 rou4 mian4', tx('Nouilles au bœuf'), 25], ['面条', 'mian4 tiao2', tx('Nouilles'), 15], ['米饭', 'mi3 fan4', tx('Riz'), 2], ['汤', 'tang1', tx('Soupe'), 8], ['啤酒', 'pi2 jiu3', tx('Bière'), 10], ['可乐', 'ke3 le4', tx('Cola'), 5]] },
  { id: 'shuiguo', hz: '水果店', py: 'shui3 guo3 dian4', fr: tx('Marchand de fruits'), k: ['singe', '#ff9a2e'], need: ['lessons', 3], price: 100, scene: 'marche',
    say: ['你好，苹果多少钱？', 'ni3 hao3,|ping2 guo3|duo1 shao5|qian2?', tx('Bonjour, combien coûtent les pommes ?')],
    items: [['苹果', 'ping2 guo3', tx('Pommes (la livre)'), 6], ['香蕉', 'xiang1 jiao1', tx('Bananes (la livre)'), 5], ['西瓜', 'xi1 gua1', tx('Pastèque (la livre)'), 3], ['葡萄', 'pu2 tao5', tx('Raisin (la livre)'), 12], ['橙子', 'cheng2 zi5', tx('Oranges (la livre)'), 8], ['草莓', 'cao3 mei2', tx('Fraises (la boîte)'), 25]] },
  { id: 'jiaozi', hz: '饺子馆', py: 'jiao3 zi5 guan3', fr: tx('Restaurant de raviolis'), k: ['lapin', '#2f7fc1', 'toque'], need: ['scenes', 1], price: 120, scene: 'restaurant',
    say: ['我想吃饺子。', 'wo3|xiang3|chi1|jiao3 zi5.', tx('Je voudrais manger des raviolis.')],
    items: [['饺子', 'jiao3 zi5', tx('Raviolis (une assiette)'), 20], ['包子', 'bao1 zi5', tx('Brioche farcie'), 3], ['馄饨', 'hun2 tun5', tx('Wontons en soupe'), 15], ['汤圆', 'tang1 yuan2', tx('Boulettes de riz sucrées'), 10], ['粥', 'zhou1', tx('Bouillie de riz'), 6], ['春卷', 'chun1 juan3', tx('Rouleaux de printemps'), 12]] },
  { id: 'naicha', hz: '奶茶店', py: 'nai3 cha2 dian4', fr: tx('Boutique de thé au lait'), k: ['canard', '#ff7ab0'], need: ['streak', 3], price: 120,
    say: ['可以用支付宝吗？', 'ke3 yi3|yong4|Zhi1 fu4 bao3|ma5?', tx('Je peux payer avec Alipay ?')],
    items: [['奶茶', 'nai3 cha2', tx('Thé au lait'), 15], ['珍珠奶茶', 'zhen1 zhu1|nai3 cha2', tx('Thé au lait aux perles'), 18], ['咖啡', 'ka1 fei1', tx('Café'), 25], ['果汁', 'guo3 zhi1', tx('Jus de fruits'), 12], ['冰淇淋', 'bing1 qi2 lin2', tx('Glace'), 10], ['矿泉水', 'kuang4 quan2 shui3', tx('Eau minérale'), 2]] },
  { id: 'shudian', hz: '书店', py: 'shu1 dian4', fr: tx('Librairie'), k: ['hibou', '#6a4aa0'], need: ['stories', 2], price: 150,
    say: ['这个多少钱？', 'zhe4 ge5|duo1 shao5|qian2?', tx('Combien coûte ceci ?')],
    items: [['书', 'shu1', tx('Livre'), 45], ['词典', 'ci2 dian3', tx('Dictionnaire'), 60], ['地图', 'di4 tu2', tx('Plan de la ville'), 15], ['明信片', 'ming2 xin4 pian4', tx('Carte postale'), 5], ['笔', 'bi3', tx('Stylo'), 3], ['本子', 'ben3 zi5', tx('Cahier'), 8]] },
  { id: 'youju', hz: '邮局', py: 'you2 ju2', fr: tx('Bureau de poste'), k: ['pigeon', '#2f9a5a', 'casquette'], need: ['friends', 1], price: 150,
    say: ['我想寄一张明信片。', 'wo3|xiang3|ji4|yi4|zhang1|ming2 xin4 pian4.', tx('Je voudrais envoyer une carte postale.')],
    items: [['邮票', 'you2 piao4', tx('Timbre'), 4.5], ['信封', 'xin4 feng1', tx('Enveloppe'), 1], ['包裹', 'bao1 guo3', tx('Colis'), 30], ['快递', 'kuai4 di4', tx('Envoi express'), 20], ['纸箱', 'zhi3 xiang1', tx('Carton'), 6], ['胶带', 'jiao1 dai4', tx('Ruban adhésif'), 4]] },
  { id: 'yaodian', hz: '药店', py: 'yao4 dian4', fr: tx('Pharmacie'), k: ['chevre', '#2f8a5a'], need: ['words', 40], price: 180,
    say: ['我感冒了', 'wo3|gan3 mao4|le5', tx('J’ai un rhume.')],
    items: [['感冒药', 'gan3 mao4 yao4', tx('Médicament contre le rhume'), 25], ['创可贴', 'chuang1 ke3 tie1', tx('Pansements'), 8], ['口罩', 'kou3 zhao4', tx('Masque'), 2], ['纸巾', 'zhi3 jin1', tx('Mouchoirs'), 3], ['维生素', 'wei2 sheng1 su4', tx('Vitamines'), 45], ['体温计', 'ti3 wen1 ji4', tx('Thermomètre'), 20]] },
  // À la banque, les « articles » sont les monnaies : 1 unité étrangère vaut tant de yuans
  { id: 'yinhang', hz: '银行', py: 'yin2 hang2', fr: tx('Banque'), k: ['cochon', '#c7302a'], need: ['level', 8], price: 220,
    say: ['我要换钱', 'wo3|yao4|huan4 qian2', tx('Je voudrais changer de l’argent.')],
    items: [['欧元', 'ou1 yuan2', tx('1 euro'), 8], ['美元', 'mei3 yuan2', tx('1 dollar américain'), 7], ['英镑', 'ying1 bang4', tx('1 livre sterling'), 9], ['瑞士法郎', 'Rui4 shi4|fa3 lang2', tx('1 franc suisse'), 8], ['加元', 'jia1 yuan2', tx('1 dollar canadien'), 5], ['港币', 'gang3 bi4', tx('1 dollar de Hong Kong'), 1]] },
  { id: 'jiudian', hz: '酒店', py: 'jiu3 dian4', fr: tx('Hôtel'), k: ['ours', '#c7302a', 'groom'], need: ['scenes', 3], price: 250, scene: 'hotel',
    say: ['我有预订', 'wo3|you3|yu4 ding4', tx('J’ai une réservation.')],
    items: [['单人间', 'dan1 ren2 jian1', tx('Chambre simple (la nuit)'), 300], ['双人间', 'shuang1 ren2 jian1', tx('Chambre double (la nuit)'), 450], ['早饭', 'zao3 fan4', tx('Petit-déjeuner'), 50], ['洗衣', 'xi3 yi1', tx('Blanchisserie'), 30], ['充电宝', 'chong1 dian4 bao3', tx('Batterie externe (location)'), 10], ['出租车', 'chu1 zu1 che1', tx('Taxi pour l’aéroport'), 120]] },
  { id: 'huochezhan', hz: '火车站', py: 'huo3 che1 zhan4', fr: tx('Gare'), k: ['tigre', '#24354f', 'casquette'], need: ['lessons', 10], price: 300, scene: 'gare',
    say: ['我要一张去上海的票。', 'wo3|yao4|yi4|zhang1|qu4|Shang4 hai3|de5|piao4.', tx('Je voudrais un billet pour Shanghai.')],
    items: [['北京', 'Bei3 jing1', tx('Billet pour Pékin'), 550], ['上海', 'Shang4 hai3', tx('Billet pour Shanghai'), 135], ['西安', 'Xi1 an1', tx('Billet pour Xi’an'), 515], ['杭州', 'Hang2 zhou1', tx('Billet pour Hangzhou'), 75], ['苏州', 'Su1 zhou1', tx('Billet pour Suzhou'), 40], ['桂林', 'Gui4 lin2', tx('Billet pour Guilin'), 790]] },
  { id: 'simiao', hz: '寺庙', py: 'si4 miao4', fr: tx('Temple'), k: ['tortue', '#f29a3a'], need: ['level', 15], price: 400,
    say: ['祝你好运！', 'zhu4|ni3|hao3 yun4!', tx('Bonne chance !')],
    items: [['门票', 'men2 piao4', tx('Billet d’entrée'), 30], ['香', 'xiang1', tx('Bâtons d’encens'), 10], ['红绳', 'hong2 sheng2', tx('Fil rouge porte-bonheur'), 5], ['福袋', 'fu2 dai4', tx('Sachet porte-bonheur'), 20], ['平安符', 'ping2 an1 fu2', tx('Amulette de protection'), 15], ['素面', 'su4 mian4', tx('Nouilles végétariennes'), 18]] },
];

const built = load('village', {}); // { boutique: jour de sa construction }
const has = id => !!built[id];
const count = () => SHOPS.filter(s => has(s.id)).length;
const shopOf = id => SHOPS.find(s => s.id === id);
let inside = null;   // boutique ouverte (sinon : la rue)
let fresh = null;    // boutique qui vient d'être construite (elle « pousse » dans la rue)

// Loyers : 2 pièces par boutique et par jour (20 au plus), en ouvrant le village
const rentAmount = () => Math.min(20, 2 * count());
function rentOfDay() {
  if (!count() || load('villageRent', 0) === today()) return 0;
  save('villageRent', today());
  const n = rentAmount();
  earnCoins(n, tx('Loyers du village'));
  return n;
}

const fmtPrice = v => `${Math.floor(v)}${v % 1 ? ',5' : ''} ¥`;
const keeperOf = s => keeper(s.k[0], s.k[1], s.k[2] || '');

/* ---------- La rue ---------- */

function streetSVG() {
  ensureDefs();
  const { time, season } = moment();
  const ctx = { season, time, lit: time === 'nuit' || time === 'soir' };
  const parts = SHOPS.map((s, i) => {
    const x = SLOT(i);
    if (has(s.id)) {
      const { w } = shopSize(s.id);
      return `<g class="gd-el ${fresh === s.id ? 'gd-new' : ''}" data-act="village-tap" data-id="${s.id}" role="button" aria-label="${esc(`${s.hz} ${s.fr}`)}">
        ${at(x, BASE, shopArt(s.id, ctx))}${s.id === 'simiao' ? at(x - w / 2 + 6, KEEPER_Y - 4, encensoir()) : ''}${at(x + w / 2 - 12, KEEPER_Y, keeperOf(s))}</g>`;
    }
    return `<g class="gd-el" data-act="village-lot" data-id="${s.id}" role="button" aria-label="${esc(`${s.hz} ${s.fr}`)}">${at(x, BASE + 4, lot(s.hz, gardenReady(s)))}</g>`;
  }).join('');
  // Lueurs des lanternes, posées au-dessus de la teinte du soir et de la nuit
  const lights = ctx.lit ? `<g pointer-events="none">${SHOPS.flatMap((s, i) => has(s.id) ? shopLights(s.id).map(([x, y]) => glow(SLOT(i) + x, BASE + y, 11)) : []).join('')}</g>` : '';
  return `<svg class="garden-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tx('Mon village : {n} boutiques sur {total}', { n: count(), total: SHOPS.length })}">
    ${sky(time)}${far(season)}${hills(season)}${street(season)}${parts}${overlay(time)}${lights}</svg>`;
}

// Petit tableau d'une boutique (ou de son terrain) pour sa carte
function thumbHTML(s) {
  const { w, h } = shopSize(s.id);
  const body = has(s.id) ? `${shopArt(s.id, { season: 'printemps', time: 'jour', lit: false })}${at(w / 2 - 8, 8, keeperOf(s))}` : lot(s.hz, gardenReady(s));
  const box = has(s.id) ? `${-w / 2 - 22} ${-h - 34} ${w + 44} ${h + 46}` : '-70 -84 140 92';
  return `<svg class="gi-art vg-thumb" viewBox="${box}" aria-hidden="true">${body}</svg>`;
}

function shopCardHTML(s) {
  const names = `<div class="gi-pic">${thumbHTML(s)}</div>
    <div class="gi-zh"><span class="hz">${hz(s.hz, s.py)}</span></div><div class="gi-py">${pinyinHTML(s.py)}</div><b class="gi-fr">${s.fr}</b>`;
  if (has(s.id)) return `<div class="garden-item">${names}<div class="gi-foot">${sayBtn(s.hz)}<button class="btn small" data-act="village-enter" data-id="${s.id}">${tx('Entrer')}</button></div></div>`;
  if (gardenReady(s)) {
    return `<div class="garden-item ready">${names}
      <button class="btn small gi-buy ${coins() < s.price ? 'short' : ''}" data-act="village-build" data-id="${s.id}">${tx('Construire')} · ${coinIcon()} ${s.price}</button></div>`;
  }
  const n = s.need[1], cur = gardenProgress(s);
  return `<div class="garden-item locked">${names}
    <small class="gi-hint">${tx('Pour la débloquer : {cond}', { cond: gardenHint(s) })}</small>
    <div class="gi-prog"><span class="bar"><i style="width:${Math.round((cur / n) * 100)}%"></i></span><small>${cur} / ${n}</small></div>
    <small class="gi-price">${coinIcon()} ${s.price}</small></div>`;
}

function streetHTML(rent) {
  const mine = SHOPS.filter(s => has(s.id));
  const ready = SHOPS.filter(s => !has(s.id) && gardenReady(s));
  const locked = SHOPS.filter(s => !has(s.id) && !gardenReady(s));
  return `
    <div class="sheet-list garden-sheet village-sheet">
      <p class="eyebrow">${tx('小镇 · Mon village')}</p>
      <h2>${tx('Mon village')} <span class="muted small">${mine.length} / ${SHOPS.length}</span></h2>
      ${rent ? `<div class="garden-harvest">${coinIcon()}<span><b>${tx('Loyers du jour : +{n} pièces', { n: rent })}</b><br><small>${tx('Chaque boutique vous rapporte 2 pièces par jour (20 au plus), quand vous passez au village.')}</small></span></div>` : ''}
      <p class="small muted">${tx('Chaque boutique se débloque en progressant, puis se construit avec des pièces. Entrez : le marchand vous dit le nom et le prix de chaque article en chinois.')}</p>
      <div class="garden big">
        <div class="garden-scroll" data-garden-scroll="village">${streetSVG()}</div>
        <div class="garden-caption" aria-live="polite">${mine.length ? tx('Touchez une boutique pour entendre son nom') : tx('Touchez un terrain pour voir ce qu’il faut pour bâtir')}</div>
      </div>
      ${ready.length ? `<h3 class="section-title">${tx('À construire')} <span class="muted small">${ready.length}</span></h3>
        <div class="garden-list">${ready.map(shopCardHTML).join('')}</div>` : ''}
      ${mine.length ? `<h3 class="section-title">${tx('Mes boutiques')} <span class="muted small">${mine.length}</span></h3>
        <div class="garden-list">${mine.map(shopCardHTML).join('')}</div>` : ''}
      ${locked.length ? `<details class="coll-more" ${mine.length ? '' : 'open'}><summary>${tx('À débloquer')} <small>${locked.length}</small></summary>
        <div class="garden-list">${locked.map(shopCardHTML).join('')}</div></details>` : ''}
    </div>`;
}

/* ---------- L'intérieur d'une boutique ---------- */

function insideHTML(s) {
  const { w, h } = shopSize(s.id);
  const sc = s.scene && SCENES.find(x => x.id === s.scene);
  const [zh, py, fr] = s.say;
  return `
    <div class="sheet-list village-sheet">
      <button class="link" data-act="village-back">‹ ${tx('Retour à la rue')}</button>
      <div class="vg-head">
        <svg class="vg-head-art" viewBox="${-w / 2 - 22} ${-h - 34} ${w + 44} ${h + 46}" aria-hidden="true">${shopArt(s.id, { season: moment().season, time: 'jour', lit: false })}${at(w / 2 - 8, 8, keeperOf(s))}</svg>
        <div><h2><span class="hz">${hz(s.hz, s.py)}</span></h2><div class="gi-py">${pinyinHTML(s.py)}</div><b>${s.fr}</b></div>
      </div>
      <p class="small muted">${tx('Touchez un article : le marchand dit son nom, puis son prix.')}</p>
      <div class="garden-list vg-items">${s.items.map(([ih, ipy, ifr, v], i) => { const p = zhPrice(v); return `
        <button class="garden-item vg-item" data-act="village-item" data-id="${s.id}" data-i="${i}">
          <div class="gi-zh"><span class="hz">${hz(ih, ipy)}</span></div><div class="gi-py">${pinyinHTML(ipy)}</div><b class="gi-fr">${ifr}</b>
          <span class="vg-price"><b>${fmtPrice(v)}</b> <span class="hz">${hz(p.hz, p.py)}</span></span>
        </button>`; }).join('')}</div>
      <h3 class="section-title">${tx('La phrase utile')}</h3>
      <div class="card vg-say"><div><span class="hz">${hz(zh, py)}</span><div class="gi-py">${pinyinHTML(py)}</div><small>${fr}</small></div>${sayBtn(zh)}</div>
      ${sc ? `<button class="btn ghost wide" data-act="village-scene" data-id="${sc.id}">${tx('Jouer la scène « {titre} »', { titre: sc.title })}</button>` : ''}
    </div>`;
}

/* ---------- Ouverture et actions ---------- */

export function openVillage() {
  const rent = inside ? 0 : rentOfDay();
  const s = inside && shopOf(inside);
  openSheet(s ? insideHTML(s) : streetHTML(rent));
  if (!s) initGardenScroll();
  if (rent) sfx('coin');
  fresh = null;
}

function caption(node, html) {
  const box = node.closest('.garden')?.querySelector('.garden-caption');
  if (box) box.innerHTML = html;
  return box;
}

export const villageActions = {
  'village-open'() { inside = null; openVillage(); },
  'village-back'() { inside = null; openVillage(); },
  'village-enter'(el) {
    inside = el.dataset.id;
    openVillage();
    speak('欢迎光临！');
  },
  // 1er toucher : le nom de la boutique ; toucher encore : on entre
  'village-tap'(node) {
    const s = shopOf(node.dataset.id);
    if (!s) return;
    const box = node.closest('.garden')?.querySelector('.garden-caption');
    if (box?.dataset.last === s.id) { villageActions['village-enter'](node); return; }
    speak(s.hz);
    const b = caption(node, `<span class="hz">${hz(s.hz, s.py)}</span> ${pinyinHTML(s.py)} · <b>${s.fr}</b> <button class="link" data-act="village-enter" data-id="${s.id}">${tx('Entrer')} ›</button>`);
    if (b) b.dataset.last = s.id;
    node.classList.remove('gd-tap'); void node.getBBox(); node.classList.add('gd-tap');
  },
  'village-lot'(node) {
    const s = shopOf(node.dataset.id);
    if (!s) return;
    speak(s.hz);
    const box = caption(node, gardenReady(s)
      ? `<span class="hz">${hz(s.hz, s.py)}</span> <b>${s.fr}</b> <button class="btn small" data-act="village-build" data-id="${s.id}">${tx('Construire')} · ${coinIcon()} ${s.price}</button>`
      : `<span class="hz">${hz(s.hz, s.py)}</span> <b>${s.fr}</b> · ${tx('Pour la débloquer : {cond}', { cond: gardenHint(s) })} (${gardenProgress(s)} / ${s.need[1]})`);
    if (box) box.dataset.last = '';
  },
  'village-build'(el) {
    const s = shopOf(el.dataset.id);
    if (!s || has(s.id) || !gardenReady(s)) return;
    if (!spendCoins(s.price)) { sfx('ko'); toast(tx('Il vous manque {n} pièces pour construire cette boutique.', { n: s.price - coins() })); return; }
    built[s.id] = today();
    save('village', built);
    fresh = s.id;
    sfx('chime');
    toast(tx('Nouvelle boutique : {nom} ! Son marchand vous attend.', { nom: `${s.hz} ${s.fr}` }));
    inside = null;
    openVillage();
    speak(s.hz);
  },
  'village-item'(el) {
    const s = shopOf(el.dataset.id);
    const it = s?.items[+el.dataset.i];
    if (!it) return;
    speakAll([it[0], zhPrice(it[3]).hz]);
  },
  'village-scene'(el) {
    closeSheet();
    roleActions['rp-open']();
    roleActions['rp-start'](el);
  },
};
