// Le zodiaque chinois (生肖) : votre animal et votre élément, la légende de la Grande Course.
import { $, esc, hz, showHz, sayBtn, pinyinHTML, openSheet, load, save, toast, art } from '../core.js';
import { openShop, ownsAvatar } from '../game.js';
import { sfx, confetti } from '../fx.js';
import { tx } from '../i18n.js';

// Date du Nouvel An chinois (mois + jour) de 1920 à 2040, calculée avec le calendrier chinois
const CNY_FROM = 1920;
const CNY = '220,208,128,216,205,124,213,202,123,210,130,217,206,126,214,204,124,211,131,219,208,127,215,205,125,213,202,122,210,129,217,206,127,214,203,124,212,131,218,208,128,215,205,125,213,202,121,209,130,217,206,127,215,203,123,211,131,218,207,128,216,205,125,213,202,220,209,129,217,206,127,215,204,123,210,131,219,207,128,216,205,124,212,201,122,209,129,218,207,126,214,203,123,210,131,219,208,128,216,205,125,212,201,122,210,129,217,206,126,213,203,123,211,131,219,208,128,215,204,124,212'.split(',');

// [image de profil, illustration, caractère, pinyin, nom, traits]
export const ANIMALS = [
  ['rat', 'rat', '鼠', 'shu3', tx('Rat'), [tx('malin'), tx('curieux'), tx('débrouillard')]],
  ['boeuf', 'boeuf', '牛', 'niu2', tx('Bœuf'), [tx('patient'), tx('travailleur'), tx('fiable')]],
  ['tigre', 'tigre', '虎', 'hu3', tx('Tigre'), [tx('courageux'), tx('passionné'), tx('indépendant')]],
  ['lapin', 'lapin', '兔', 'tu4', tx('Lapin'), [tx('doux'), tx('élégant'), tx('prudent')]],
  ['dragon', 'dragon', '龙', 'long2', tx('Dragon'), [tx('ambitieux'), tx('généreux'), tx('charismatique')]],
  ['serpent', 'serpent', '蛇', 'she2', tx('Serpent'), [tx('sage'), tx('intuitif'), tx('mystérieux')]],
  ['cheval', 'cheval', '马', 'ma3', tx('Cheval'), [tx('énergique'), tx('libre'), tx('enthousiaste')]],
  ['chevre', 'chevre', '羊', 'yang2', tx('Chèvre'), [tx('créatif'), tx('gentil'), tx('rêveur')]],
  ['singe', 'singe', '猴', 'hou2', tx('Singe'), [tx('espiègle'), tx('inventif'), tx('vif')]],
  ['coq', 'coq', '鸡', 'ji1', tx('Coq'), [tx('franc'), tx('travailleur'), tx('observateur')]],
  ['chien', 'chien', '狗', 'gou3', tx('Chien'), [tx('loyal'), tx('honnête'), tx('protecteur')]],
  ['cochon', 'cochon', '猪', 'zhu1', tx('Cochon'), [tx('généreux'), tx('sincère'), tx('bon vivant')]],
];

// Les cinq éléments, selon le dernier chiffre de l'année
const ELEMENTS = [
  ['金', 'jin1', tx('Métal')], ['金', 'jin1', tx('Métal')], ['水', 'shui3', tx('Eau')], ['水', 'shui3', tx('Eau')],
  ['木', 'mu4', tx('Bois')], ['木', 'mu4', tx('Bois')], ['火', 'huo3', tx('Feu')], ['火', 'huo3', tx('Feu')],
  ['土', 'tu3', tx('Terre')], ['土', 'tu3', tx('Terre')],
];
// Cycle de soixante ans : 10 « troncs célestes » × 12 « rameaux terrestres »
const STEMS = [['甲', 'jia3'], ['乙', 'yi3'], ['丙', 'bing3'], ['丁', 'ding1'], ['戊', 'wu4'], ['己', 'ji3'], ['庚', 'geng1'], ['辛', 'xin1'], ['壬', 'ren2'], ['癸', 'gui3']];
const BRANCHES = [['子', 'zi3'], ['丑', 'chou3'], ['寅', 'yin2'], ['卯', 'mao3'], ['辰', 'chen2'], ['巳', 'si4'], ['午', 'wu3'], ['未', 'wei4'], ['申', 'shen1'], ['酉', 'you3'], ['戌', 'xu1'], ['亥', 'hai4']];
// Les « trois harmonies » : les signes qui s'entendent le mieux
const ALLIES = [[0, 4, 8], [1, 5, 9], [2, 6, 10], [3, 7, 11]];

// Année chinoise d'une date (avant le Nouvel An chinois, on appartient encore à l'année précédente)
export function chineseYear(y, m, d) {
  const cny = CNY[y - CNY_FROM];
  if (!cny) return m <= 1 || (m === 2 && d < 5) ? y - 1 : y;
  const cm = Math.floor(Number(cny) / 100), cd = Number(cny) % 100;
  return m < cm || (m === cm && d < cd) ? y - 1 : y;
}

const mod = (a, n) => ((a % n) + n) % n;
export const animalOfYear = y => ANIMALS[mod(y - 4, 12)];

function signOf(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const cy = chineseYear(y, m, d);
  const idx = mod(cy - 4, 12);
  const stem = STEMS[mod(cy - 4, 10)];
  const branch = BRANCHES[idx];
  const el = ELEMENTS[mod(cy, 10)];
  return { cy, idx, a: ANIMALS[idx], el, yang: cy % 2 === 0, ganzhi: stem[0] + branch[0], ganzhiPy: `${stem[1]} ${branch[1]}`, shifted: cy !== y };
}

/* ---------- Affichage ---------- */

const wheelHTML = () => `
  <div class="zo-wheel-wrap" aria-hidden="true">
    <span class="zo-pointer">▼</span>
    <div class="zo-wheel">${ANIMALS.map((a, i) => `<span style="--i:${i}">${art(a[1])}</span>`).join('')}</div>
    <b class="zo-hub">${showHz('生肖')}</b>
  </div>`;

function formHTML(value = '') {
  return `
    <div class="sheet-body zodiac">
      <p class="eyebrow">${tx('生肖 · Zodiaque chinois')}</p>
      <h2>${tx('Quel est votre signe ?')}</h2>
      ${wheelHTML()}
      <p class="small">${tx('Douze animaux se relaient, une année chacun. Entrez votre date de naissance pour découvrir le vôtre et votre élément.')}</p>
      <label class="zo-date"><span class="small muted">${tx('Date de naissance')}</span>
        <input class="text-input" id="zo-date" type="date" min="1920-01-01" max="${new Date().toISOString().slice(0, 10)}" value="${esc(value)}"></label>
      <button class="btn wide" data-act="zo-reveal">${art('etincelles')} ${tx('Révéler mon signe')}</button>
      <p class="small muted">${tx('La date reste sur votre iPhone. L’année chinoise commence au Nouvel An chinois (entre le 21 janvier et le 20 février).')}</p>
    </div>`;
}

function resultHTML(dateStr) {
  const s = signOf(dateStr);
  const [id, e, h, py, fr, traits] = s.a;
  const allies = ALLIES.find(g => g.includes(s.idx)).filter(i => i !== s.idx).map(i => ANIMALS[i]);
  const now = new Date();
  const curCY = chineseYear(now.getFullYear(), now.getMonth() + 1, now.getDate());
  let next = s.cy;
  while (next <= curCY) next += 12;
  const cur = animalOfYear(curCY);
  const curEl = ELEMENTS[mod(curCY, 10)];
  return `
    <div class="sheet-body zodiac zo-result">
      <p class="eyebrow">${tx('生肖 · Votre signe chinois')}</p>
      <div class="zo-medal" aria-hidden="true">${art(e)}</div>
      <div class="hz giant">${hz(h, py)}</div>
      <div class="py-big">${pinyinHTML(py)} ${sayBtn(h)}</div>
      <h2>${tx('{animal} de {element}', { animal: fr, element: s.el[2] })}</h2>
      <p class="small">${tx('Élément')} <span class="hz">${hz(s.el[0], s.el[1])}</span> ${pinyinHTML(s.el[1])} · ${s.yang ? 'yáng <span class="hz">阳</span>' : 'yīn <span class="hz">阴</span>'}</p>
      <p class="small muted">${tx('Année')} <span class="hz">${hz(s.ganzhi, s.ganzhiPy)}</span> ${pinyinHTML(s.ganzhiPy)} (${s.cy})${s.shifted ? ` · ${tx('né(e) avant le Nouvel An chinois, vous appartenez à l’année précédente')}` : ''}</p>
      <div class="zo-traits">${traits.map(t => `<span class="chip">${t}</span>`).join('')}</div>

      <div class="card zo-card">
        <h4>${tx('Vos meilleurs alliés')}</h4>
        <div class="zo-allies">${allies.map(a => `<button class="zo-ally" data-act="say" data-say="${a[2]}"><span>${art(a[1])}</span><b class="hz">${hz(a[2], a[3])}</b><small>${a[4]}</small></button>`).join('')}</div>
        <p class="small muted">${tx('Selon la tradition, les signes d’une même « harmonie » (三合) s’entendent à merveille.')}</p>
      </div>

      <div class="card zo-card">
        <h4><span class="hz">${hz('本命年', 'ben3 ming4 nian2')}</span> ${tx('Votre année')}</h4>
        <p class="small">${tx('Tous les douze ans revient l’année de votre animal, le 本命年. On dit qu’elle demande un peu de prudence… et qu’il faut alors porter du <b>rouge</b> pour se protéger !')}</p>
        <p class="small"><b>${tx('Votre prochaine : {annee}.', { annee: next })}</b> ${cur[0] === 'chevre' ? tx('Cette année, c’est l’année de la {animal} de {element}', { animal: cur[4], element: curEl[2] }) : tx('Cette année, c’est l’année du {animal} de {element}', { animal: cur[4], element: curEl[2] })} ${art(cur[1])}.</p>
      </div>

      <details class="card zo-card zo-legend">
        <summary><b>${tx('La légende de la Grande Course')}</b></summary>
        <p class="small">${tx('Il y a très longtemps, l’Empereur de Jade (')}<span class="hz">${hz('玉帝')}</span>${tx(') organisa une grande course pour choisir les douze animaux du calendrier. Il fallait traverser un large fleuve.')}</p>
        <p class="small">${tx('Le <b>Rat</b>, petit mais malin, se fit porter par le <b>Bœuf</b>. Juste avant l’arrivée, il sauta de son dos et passa la ligne le premier ! Le Bœuf, patient, arriva deuxième.')}</p>
        <p class="small">${tx('Le <b>Tigre</b> lutta contre le courant et finit troisième. Le <b>Lapin</b> sauta de pierre en pierre, puis sur un tronc flottant : quatrième. Le <b>Dragon</b> aurait pu gagner en volant, mais il s’arrêta pour faire tomber la pluie sur un village assoiffé : cinquième.')}</p>
        <p class="small">${tx('Le <b>Cheval</b> allait arriver quand le <b>Serpent</b>, caché dans ses sabots, surgit et le fit sursauter : sixième le Serpent, septième le Cheval. La <b>Chèvre</b>, le <b>Singe</b> et le <b>Coq</b> traversèrent ensemble sur un radeau. Le <b>Chien</b>, trop occupé à se baigner, fut onzième, et le <b>Cochon</b>, qui avait fait la sieste après un bon repas, arriva bon dernier.')}</p>
        <p class="small">${tx('Et le Chat ? Le Rat avait « oublié » de le réveiller… C’est pour cela, dit-on, que les chats chassent les rats !')}</p>
      </details>

      <h4 class="zo-order-title">${tx('Les douze animaux, dans l’ordre de la course')}</h4>
      <div class="zo-grid">${ANIMALS.map((a, i) => `
        <button class="zo-cell ${i === s.idx ? 'me' : ''}" data-act="say" data-say="${a[2]}">
          <span class="zo-n">${i + 1}</span><span class="zo-e">${art(a[1])}</span>
          <b class="hz">${hz(a[2], a[3])}</b><small>${pinyinHTML(a[3])}</small><small class="muted">${a[4]}</small>
        </button>`).join('')}</div>

      <div class="row-center">
        <button class="btn ghost small" data-act="zo-shop" data-id="${id}">${e} ${tx('Mon animal en image de profil')}</button>
        <button class="btn ghost small" data-act="zo-change">${tx('Changer la date')}</button>
      </div>
    </div>`;
}

export function openZodiac() {
  const z = load('zodiac', null);
  openSheet(z?.date ? resultHTML(z.date) : formHTML());
}

export const zodiacActions = {
  'zo-open'() { openZodiac(); },
  'zo-change'() { openSheet(formHTML(load('zodiac', null)?.date || '')); },
  'zo-shop'(el) { const id = el.dataset.id; openShop('images', ownsAvatar(id) ? null : { kind: 'avatar', id }); },
  'zo-reveal'() {
    const v = $('#zo-date')?.value;
    if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number(v.slice(0, 4)) < 1920) { toast(tx('Choisissez votre date de naissance.')); $('#zo-date')?.focus(); return; }
    save('zodiac', { date: v });
    const s = signOf(v);
    const wheel = $('.zo-wheel');
    if (!wheel || matchMedia('(prefers-reduced-motion: reduce)').matches) { openSheet(resultHTML(v)); confetti({ count: 60 }); sfx('chime'); return; }
    sfx('coin');
    wheel.classList.add('spinning');
    wheel.style.transform = `rotate(${360 * 5 - s.idx * 30}deg)`;
    setTimeout(() => {
      if (!$('.zo-wheel.spinning') || !$('#sheet').classList.contains('open')) return;
      openSheet(resultHTML(v));
      confetti({ count: 70 });
      sfx('chime');
    }, 3400);
  },
};
