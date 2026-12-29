// Onglet Profil : Moi (carte de lettré, statistiques), Trophées, Collection, Amis. Le compte est dans les Réglages.
import { WORDS } from '../data.js';
import { $, esc, icon, hz, toast, save, load, state, settings, pinyinHTML, openSheet, closeSheet, rerender, art } from '../core.js';
import { isMastered, streak, today, dayStats, totals, toneCount, todayCount, lastDays } from '../store.js';
import { weekChart, activityMap, accuracyChart, themeBars, hskBars, toneMatrix, dataTable } from '../charts.js';
import {
  AVATARS, avatarOf, avatarHTML, ownsAvatar, profile, register, renameProfile, equipAvatar,
  levelInfo, gradeOf, nextGrade, coins, coinIcon, badgeCount, BADGES, brevetCount, sealHTML,
  openShop, xp, FRAMES, ownsFrame, currentFrame, equipFrame, itemCount,
  TITLES, titleOwned, currentTitle, setTitle, unlockHint,
  SKINS, ownsSkin, currentSkin, equipSkin, hasBadge,
  TROPHIES, TIERS, trophyTier, trophyFacts, trophyCount,
} from '../game.js';
import { GARDEN } from './jardin.js';
import { TRESORS, tresorCount, favTresor, tresorOf } from '../tresors.js';
import { vitrineHTML, setVitrineOpener, baoFigure } from './tresors.js';
import { poseDeBao } from './extras.js';
import { albumHTML, rejouerPhoto } from '../bao-fin.js';
import { stageOf } from '../energie.js';
import { FETES } from '../fetes.js';
import { accountSectionHTML, openLinkSheet } from './compte.js';
import { evenementsActions } from './evenements.js';
import { viewAmis } from './amis.js';
import { tx, dayText, DAY_LONG, DAY_SHORT } from '../i18n.js';
import { lieuHTML, endroit } from './explorer.js';

const dayToDate = day => dayText(day, DAY_LONG);

/* ---------- Inscription ---------- */

let regAvatar = 'panda';

export function registerCardHTML() {
  const owned = AVATARS.filter(a => ownsAvatar(a.id));
  return `
    <div class="card register-card">
      <div class="register-head">
        <span class="register-scroll" aria-hidden="true">${art('rouleau')}</span>
        <div><p class="eyebrow">${tx('Registre impérial')}</p><h3>${tx('Inscrivez-vous au registre')}</h3></div>
      </div>
      <p class="small muted">${tx('Choisissez un nom de lettré et une image. Ils restent sur votre téléphone, sauf si vous utilisez les amis.')}</p>
      <input class="text-input" id="reg-name" type="text" maxlength="24" placeholder="${tx('Votre pseudo (ex. Petit Dragon)')}" autocomplete="nickname">
      <div class="register-avatars">${owned.map(a => `
        <button class="reg-av ${a.id === regAvatar ? 'on' : ''}" data-act="reg-avatar" data-id="${a.id}" aria-label="${a.fr}">${avatarHTML(a.id)}</button>`).join('')}
      </div>
      <button class="btn wide" data-act="register">${icon('check')} ${tx('S’inscrire')}</button>
      <p class="center small"><button class="link" data-act="acct-open-link">${tx('Déjà un compte sur un autre appareil ? Le retrouver ici')}</button></p>
    </div>`;
}

/* ---------- Onglet Profil ---------- */

const SECS = [['moi', tx('Moi')], ['trophees', tx('Trophées')], ['collection', tx('Collection')], ['amis', tx('Amis')]];

export function viewProfil() {
  if (!state.profSec) state.profSec = load('profSec', 'moi');
  if (!SECS.some(([id]) => id === state.profSec)) state.profSec = 'moi';
  const seg = `<div class="subnav"><div class="seg prof-seg">${SECS.map(([id, label]) =>
    `<button class="${state.profSec === id ? 'on' : ''}" data-act="prof-sec" data-id="${id}">${label}</button>`).join('')}</div></div>`;
  const p = profile();
  let body;
  if (state.profSec === 'trophees') body = trophiesHTML();
  else if (state.profSec === 'collection') body = collectionHTML(p);
  else if (state.profSec === 'amis') body = viewAmis({ inline: true });
  else body = moiHTML();
  return seg + body;
}

// Ouvre l'onglet Profil (depuis les réglages, une notification…)
export function openCarte(sec = 'moi') {
  closeSheet();
  state.tab = 'profil'; collTab = '';
  state.profSec = sec; save('profSec', sec);
  if (sec === 'moi' && !profile()) { showRegister(); return; } // pas encore inscrit : droit au formulaire
  rerender(false);
  window.scrollTo(0, 0);
}

function needRegister() {
  return `
    <div class="card locked-panel">
      <h3>${tx('Pas encore inscrit')}</h3>
      <p class="muted">${tx('Inscrivez-vous au registre pour porter vos images, vos couleurs et vos titres.')}</p>
      <button class="btn" data-act="prof-sec" data-id="moi">${icon('check')} ${tx('M’inscrire')}</button>
    </div>`;
}

/* ---------- Moi : carte de lettré, pseudo, série et statistiques ---------- */

// La maison de Bao : badges, boutique et grades au mur, puis le jardin, le village et le signe chinois
const maisonHTML = () => lieuHTML('maison', 'monde', endroit('badges', 'data-act="open-badges"', tx('Badges'), `${badgeCount()}/${BADGES.length}`)
  + endroit('shop', 'data-act="open-shop"', tx('Boutique'), `${coinIcon()} ${coins()}`) + endroit('grades', 'data-act="open-grades"', tx('Grades')));

function carteHTML(p) {
  const { lv, into, need } = levelInfo();
  const gr = gradeOf(lv);
  const nx = nextGrade(lv);
  const mastered = WORDS.filter(isMastered).length, nc = load('nomChinois', null);
  return `
    <div class="carte">
      <p class="carte-title"><span class="hz">士人名册</span> · ${tx('Registre des lettrés')}</p>
      <div class="carte-main">
        ${avatarHTML(p.avatar, { size: 'big', grade: true, frame: currentFrame() })}
        <div>
          <h2 class="carte-name">${esc(p.name)}</h2>
          ${nc ? `<p class="carte-nom"><b class="hz">${hz(nc.hz)}</b> ${pinyinHTML(nc.py)}</p>` : ''}
          <p class="carte-grade"><span class="hz">${hz(gr.hz, gr.py)}</span> ${gr.fr} · ${tx('niveau {n}', { n: lv })}</p>
          ${currentTitle() ? `<p class="carte-sub"><span class="hz">${hz(currentTitle().zh)}</span> ${esc(currentTitle().fr)}</p>` : ''}
          <p class="small muted">${pinyinHTML(gr.py)} — ${gr.desc}</p>
          <p class="small muted">${tx('Inscrit le {date}', { date: dayToDate(p.since) })}</p>
        </div>
        <span class="carte-bao" aria-hidden="true">${(po => baoFigure(po))(poseDeBao(stageOf()))}</span>
      </div>
      <div class="carte-xp">
        <div class="xp-bar"><i style="width:${Math.round((into / need) * 100)}%"></i></div>
        <div class="profile-sub small muted"><span>${into} / ${need} XP</span>${nx ? `<span>${tx('{grade} au niv. {n}', { grade: nx.fr, n: nx.lv })}</span>` : ''}</div>
      </div>
      <div class="carte-stats">
        <div><b>${mastered}</b><span>${tx('mots maîtrisés')}</span></div>
        <div><b>${trophyCount()}</b><span>${tx('trophées')}</span></div>
        <div><b>${brevetCount()}</b><span>${tx('brevets')}</span></div>
        <div><b>${badgeCount()}</b><span>${tx('badges')}</span></div>
        <div><b>${streak()}</b><span>${tx('jours de série')}</span></div>
      </div>
      ${favRowHTML()}
      <span class="carte-seal" aria-hidden="true">${nc ? `<img src="${nc.img}" alt="" width="104" height="104">` : sealHTML('学士')}</span>
    </div>`;
}

// La série et les chiffres d'abord ; le pseudo à changer, ou l'inscription repliée, en dessous
function moiHTML() {
  const p = profile();
  const sec = title => `<h3 class="ac-sec">${title}</h3>`;
  // La carte, la maison de Bao, puis la série et les chiffres, puis le compte
  return `
    ${p ? carteHTML(p) : ''}
    ${maisonHTML()}
    ${sec(tx('Mes progrès'))}
    ${streakCard()}
    <div class="slim-list">
      <button class="slim-row" data-act="open-stats">${art('cible')}<span>${tx('<b>Mes statistiques</b> · activité, mots par thème, tons confondus')}</span>${icon('play')}</button>
      <button class="slim-row" data-act="share-progress">${art('photo')}<span>${tx('<b>Partager</b> · ma carte de progrès')}</span>${icon('play')}</button>
      <button class="slim-row" data-act="nom-open">${art('pinceau')}<span>${tx('<b>Mon nom chinois</b> · un vrai nom, gravé sur votre sceau')}</span>${icon('play')}</button>
      <button class="slim-row" data-act="explore" data-to="epingles">${art('epingle')}<span>${tx('<b>Mes épingles</b> · mots, plats et villes gardés')}</span>${icon('play')}</button>
      <button class="slim-row" data-act="explore" data-to="passeport">${art('carte')}<span>${tx('<b>Mon passeport</b> · un tampon par ville atteinte')}</span>${icon('play')}</button>
    </div>
    ${p || state.regOpen ? '' : `${sec(tx('Mon compte'))}<div class="slim-list"><button class="slim-row" data-act="reg-open">${art('rouleau')}<span>${tx('<b>Créez votre carte de lettré</b> · un pseudo et une image')}</span>${icon('play')}</button></div>`}
    ${p ? `
      ${sec(tx('Mon compte'))}
      <div class="carte-edit">
        <input class="text-input" id="profile-name" type="text" maxlength="24" value="${esc(p.name)}" aria-label="${tx('Pseudo')}">
        <button class="btn small" data-act="profile-rename">${tx('Renommer')}</button>
      </div>` : state.regOpen ? registerCardHTML() : ''}`;
}

// Ouvre l'inscription (en bas de Profil › Moi) et y amène le regard
function showRegister() {
  state.regOpen = true;
  rerender(false);
  setTimeout(() => { const i = $('#reg-name'); i?.scrollIntoView({ block: 'center' }); i?.focus(); }, 300);
}

/* ---------- Série et objectif du jour ---------- */

function streakCard() {
  const n = streak();
  const done = todayCount();
  const goal = settings.goal;
  const pct = Math.min(100, Math.round((done / goal) * 100));
  const days = lastDays(7);
  const max = Math.max(goal, ...days.map(d => d.n));

  return `
    <div class="card streak-card">
      <div class="streak-top">
        <div class="lantern ${n ? 'lit' : ''}" aria-hidden="true">${art('lanterne')}</div>
        <div class="streak-info">
          <b class="streak-n">${tx('{n} jour|{n} jours', { n })}</b>
          <span class="muted small">${n ? tx('d’affilée, continuez !') : tx('Atteignez l’objectif du jour pour lancer votre série.')}</span>
          ${itemCount('lanterne') ? `<span class="small streak-lanterns">${art('lanterne')} ${tx('{n} lanterne de série : protégée si vous oubliez un jour|{n} lanternes de série : protégée si vous oubliez un jour', { n: itemCount('lanterne') })}</span>` : ''}
        </div>
        <div class="goal-ring" style="--p:${pct}" role="img" aria-label="${tx('Objectif du jour : {k} sur {n}', { k: Math.min(done, goal), n: goal })}">
          <span><b>${Math.min(done, goal)}</b><small>/${goal}</small></span>
        </div>
      </div>
      <div class="goal-line small">${done >= goal ? tx('✓ Objectif du jour atteint !') : tx('Objectif du jour : {n} réponses (série, cartes, jeux…)', { n: goal })}</div>
      ${weekChart(days, goal)}
      <div class="chart-legend small"><span class="goal-key"></span> ${tx('objectif {n} réponses par jour', { n: goal })} <i class="sw-reached"></i> ${tx('objectif atteint')}</div>
    </div>`;
}

/* ---------- Statistiques ---------- */

function statsHTML() {
  const mastered = WORDS.filter(isMastered).length;
  const { n, ok } = totals();
  const rate = n ? Math.round((ok / n) * 100) : 0;
  const s14 = dayStats(14);
  const s35 = dayStats(35);
  const activeDays = s35.filter(d => d.n).length;
  const worst = (() => {
    let w = null;
    for (let a = 1; a <= 4; a++) for (let b = 1; b <= 4; b++) {
      if (a === b) continue;
      const c = toneCount(a, b);
      if (c && (!w || c > w.c)) w = { a, b, c };
    }
    return w;
  })();
  const toneMsg = worst
    ? tx('Votre confusion la plus fréquente : entendre le {a} et répondre le {b}.', { a: `<b class="t${worst.a}">${tx('{n}<sup>er</sup> ton|{n}<sup>e</sup> ton', { n: worst.a })}</b>`, b: `<b class="t${worst.b}">${tx('{n}<sup>er</sup>|{n}<sup>e</sup>', { n: worst.b })}</b>` })
    : tx('Reconnaissez des tons à l’oreille (unité 1 de la série, ou Apprendre › Mots et règles › Les tons) pour voir lesquels vous confondez.');
  const day = d => dayText(d, DAY_SHORT);
  const accRows = s14.filter(d => d.n).map(d => [day(d.day), d.n, d.ok, `${Math.round((d.ok / d.n) * 100)} %`]);
  return `
    <section>
      <h3 class="section-title">${tx('Mes statistiques')}</h3>
      <div class="stat-tiles">
        <div class="card tile"><b>${mastered}</b><span>${tx('mots maîtrisés')}<br><small class="muted">${tx('sur {n}', { n: WORDS.length })}</small></span></div>
        <div class="card tile"><b>${n ? rate + ' %' : '–'}</b><span>${tx('de bonnes réponses')}<br><small class="muted">${tx('{n} au total', { n })}</small></span></div>
      </div>

      <div class="card chart-card">
        <h4>${tx('Activité des 5 dernières semaines')}</h4>
        <p class="muted small">${tx('{n} jour actif sur 35. Plus la case est foncée, plus vous avez travaillé.|{n} jours actifs sur 35. Plus la case est foncée, plus vous avez travaillé.', { n: activeDays })}</p>
        ${activityMap(s35, settings.goal)}
      </div>

      <div class="card chart-card">
        <h4>${tx('Bonnes réponses, 14 jours')}</h4>
        <p class="muted small">${tx('Chaque point est un jour de travail. Touchez-le pour le détail.')}</p>
        ${accuracyChart(s14)}
        ${accRows.length ? dataTable([tx('Jour'), tx('Réponses'), tx('Bonnes'), tx('Précision')], accRows, tx('Voir les valeurs')) : ''}
      </div>

      <div class="card chart-card">
        <h4>${tx('Mots par thème')}</h4>
        <p class="muted small">${tx('Foncé : maîtrisés. Clair : en cours. Un mot est maîtrisé après 3 bonnes réponses espacées.')}</p>
        <div class="theme-stats">${themeBars()}</div>
        <div class="chart-legend small"><span class="swatches"><i style="background:var(--accent)"></i><i style="background:color-mix(in srgb, var(--accent) 40%, var(--surface-2))"></i></span> ${tx('maîtrisé · en cours')}</div>
      </div>

      <div class="card chart-card">
        <h4>${tx('Niveaux HSK')}</h4>
        <p class="muted small">${tx('Le HSK est l’examen officiel de chinois. Voici où vous en êtes, niveau par niveau.')}</p>
        <div class="theme-stats">${hskBars()}</div>
      </div>

      <div class="card chart-card">
        <h4>${tx('Tons confondus')}</h4>
        <p class="small">${toneMsg}</p>
        ${toneMatrix(toneCount)}
      </div>
    </section>`;
}

/* ---------- Trophées : bronze, argent, or ---------- */

// Le meuble aux antiquités (peint par tools/hd/lieux.js) : un vase ou un bronze par trophée, dans la matière du rang obtenu ; son ombre tant qu'il n'est pas gagné
const vaseImg = (id, rang, cl = '') => `<img class="${cl}" src="art/trophees/${id}-${rang}.webp" alt="">`;
// Où en est un trophée : son rang, le but suivant (rien si l'or est obtenu), la part du chemin parcourue
const etapeDe = (tr, f = trophyFacts()) => {
  const rang = trophyTier(tr.id), but = tr.need[rang], de = rang ? tr.need[rang - 1] : 0, v = Math.min(f[tr.fact] || 0, tr.need[2]);
  return { rang, but, v, part: but ? Math.max(0, Math.min(1, (v - de) / (but - de))) : 0 };
};
function trophiesHTML() {
  const f = trophyFacts(), etapes = TROPHIES.map(tr => ({ tr, ...etapeDe(tr, f) }));
  const proche = etapes.reduce((a, b) => (b.part > a.part ? b : a)); // le plus près du rang suivant brille
  return `<div class="lieu lieu-etageres">${[etapes.at(-1), ...etapes.slice(0, -1)].map(e => `
    <button class="${e === proche && e.part ? 'proche' : ''}" data-act="trophee" data-id="${e.tr.id}">${vaseImg(e.tr.id, e.rang || 1, `vie v-vase ${e.rang ? '' : 'v-absent'}`)}${e.rang === 3 ? '<i class="v-eclat"></i>'.repeat(2) : ''}
      <span class="lieu-nom"><b>${esc(e.tr.fr)}</b><small>${e.but ? `${e.v} / ${e.but}` : `${icon('check')} ${TIERS[3].fr}`}</small></span></button>`).join('')}</div>`;
}
const trophyHTML = tr => {
  const e = etapeDe(tr);
  return `
    <div class="sheet-body">
      <h2>${esc(tr.fr)} <span class="hz-inline">${hz(tr.zh)}</span></h2>
      <div class="troph-rangs">${[1, 2, 3].map(t => `
        <div class="${e.rang >= t ? 'gagne' : ''}">${vaseImg(tr.id, t, e.rang >= t ? '' : 'v-absent')}<b>${e.rang >= t ? icon('check') : ''} ${TIERS[t].fr}</b><small>${esc(tr.desc(tr.need[t - 1]))}</small><small>+${TIERS[t].coins} ${coinIcon()}</small></div>`).join('')}</div>
      ${e.but ? `<div class="bar"><i style="width:${Math.round(e.part * 100)}%"></i></div><p class="muted">${e.v} / ${e.but} ${esc(e.but > 1 || !tr.one ? tr.unit : tr.one)}</p>` : `<p class="ok-text">${tx('Or obtenu !')}</p>`}
    </div>`;
};

/* ---------- Ma collection : tout ce qui a été débloqué, pour personnaliser son espace ---------- */

let collTab = ''; // '' : la salle aux trésors, sinon la rubrique ouverte

// « Voir ma vitrine » depuis la révélation d'un trésor
setVitrineOpener(() => {
  closeSheet();
  state.tab = 'profil'; state.profSec = 'collection'; save('profSec', 'collection');
  collTab = 'tresors';
  rerender(false);
  window.scrollTo(0, 0);
});

// Le trésor exposé sur la carte de lettré
function favRowHTML() {
  const id = favTresor();
  if (!id) return '';
  const it = tresorOf(id);
  return `<button class="carte-tresor r-${it.rar}" data-act="tresor-open" data-id="${id}"><span class="tr-pic"><img src="art/tresors/${id}.webp" alt=""><i class="tr-glint" aria-hidden="true"></i></span><span><small>${tx('Trésor exposé')}</small><b>${esc(it.fr)}</b></span></button>`;
}

function lockText(item) {
  if (item.unlock) return unlockHint(item.unlock);
  if (item.rare === 'coffre') return `${art('cadeau')} ${tx('Coffre du jour')}`;
  if (item.rare === 'fete') return `${art('lanterne')} ${tx('Pendant une fête')}`;
  return `${coinIcon()} ${item.price} · ${tx('en boutique')}`;
}

// Ce qu'on possède d'abord ; le reste est replié sous « À débloquer »
function ownedFirst(items, owned, ownedHTML, lockedHTML, cls) {
  const have = items.filter(owned);
  const rest = items.filter(x => !owned(x));
  return `${have.length ? `<div class="${cls}">${have.map(ownedHTML).join('')}</div>` : ''}
    ${rest.length ? `<details class="coll-more"><summary>${tx('À débloquer')} <small>${rest.length}</small></summary><div class="${cls}">${rest.map(lockedHTML).join('')}</div></details>` : ''}`;
}

function collectionHTML(profil) {
  const p = profil || { avatar: 'panda' }, porter = act => (profil ? act : 'amis-register'); // pas encore inscrit : porter une image mène au registre
  const planted = load('garden', {});
  const festivals = Object.keys((load('game', {}).festivals) || {}).length;
  const ownedFetes = FETES.filter(f => ownsAvatar(f.avatar)).length;
  const tabs = [
    ['tresors', tx('Trésors'), '宝物', tresorCount(), TRESORS.length],
    ['images', tx('Images'), '头像', AVATARS.filter(a => ownsAvatar(a.id)).length, AVATARS.length],
    ['couleurs', tx('Couleurs'), '颜色', SKINS.filter(s => ownsSkin(s.id)).length, SKINS.length],
    ['titres', tx('Titres'), '称号', TITLES.filter(t => titleOwned(t.id)).length, TITLES.length],
    ['badges', tx('Badges'), '徽章', badgeCount(), BADGES.length],
    ['jardin', tx('Jardin'), '花园', GARDEN.filter(e => planted[e.id]).length, GARDEN.length],
    ['fetes', tx('Fêtes'), '节日', ownedFetes, FETES.length],
    ['cadres', tx('Cadres'), '相框', FRAMES.filter(f => ownsFrame(f.id)).length, FRAMES.length],
    ['album', tx('Album de Bao'), '相册', load('baoAlbum', []).length, 0],
  ].map(([id, nom, zh, n, total]) => ({ id, nom, zh, compte: total ? `${n}/${total}` : n }));
  const ici = tabs.find(t => t.id === collTab);
  if (!ici) return `<div class="lieu lieu-tresors">${tabs.map(t => endroit(`c-${t.id}`, `data-act="coll-tab" data-id="${t.id}" data-to="c-${t.id}"`, t.nom, t.compte)).join('')}</div>${profil ? '' : needRegister()}`;
  let body = '';
  if (collTab === 'tresors') {
    body = vitrineHTML();
  } else if (collTab === 'images') {
    body = `<p class="small muted">${tx('Touchez une image pour la porter.')}</p>
      ${ownedFirst(AVATARS, a => ownsAvatar(a.id),
        a => `<button class="coll-item ${a.id === p.avatar ? 'on' : ''}" data-act="${porter('profile-avatar')}" data-id="${a.id}">${avatarHTML(a.id)}<small>${esc(a.fr)}</small></button>`,
        a => `<div class="coll-item locked">${avatarHTML(a.id)}<small>${esc(a.fr)}</small><em>${lockText(a)}</em></div>`, 'coll-grid')}
      <button class="btn small ghost" data-act="open-shop" data-rayon="images">${coinIcon()} ${tx('Images en boutique')}</button>`;
  } else if (collTab === 'couleurs') {
    body = `<p class="small muted">${tx('La couleur de toute l’app.')}</p>
      ${ownedFirst(SKINS, s => ownsSkin(s.id),
        s => `<button class="coll-item ${currentSkin() === s.id ? 'on' : ''}" data-act="coll-skin" data-id="${s.id}"><span class="swatch" style="background:${s.color}"><span class="hz">${hz(s.hz[0])}</span></span><small>${esc(s.fr)}</small></button>`,
        s => `<div class="coll-item locked"><span class="swatch" style="background:${s.color}"><span class="hz">${hz(s.hz[0])}</span></span><small>${esc(s.fr)}</small><em>${lockText(s)}</em></div>`, 'coll-grid colors')}
      <button class="btn small ghost" data-act="open-shop" data-rayon="couleurs">${coinIcon()} ${tx('Couleurs en boutique')}</button>`;
  } else if (collTab === 'cadres') {
    body = `<p class="small muted">${tx('Un cadre autour de votre image de profil.')}</p>
      ${ownedFirst(FRAMES, f => ownsFrame(f.id),
        f => `<button class="coll-item ${currentFrame() === f.id ? 'on' : ''}" data-act="coll-frame" data-id="${f.id}">${avatarHTML(p.avatar, { frame: f.id })}<small>${esc(f.fr)}</small></button>`,
        f => `<div class="coll-item locked">${avatarHTML(p.avatar, { frame: f.id })}<small>${esc(f.fr)}</small><em>${lockText(f)}</em></div>`, 'coll-grid')}
      ${currentFrame() ? `<p class="link-row"><button class="link" data-act="coll-frame" data-id="">${tx('Ne porter aucun cadre')}</button></p>` : ''}
      <button class="btn small ghost" data-act="open-shop" data-rayon="cadres">${coinIcon()} ${tx('Cadres en boutique')}</button>`;
  } else if (collTab === 'titres') {
    body = `<p class="small muted">${tx('Touchez un titre pour le porter sous votre nom.')}</p>
      ${ownedFirst(TITLES, t => titleOwned(t.id),
        t => `<button class="title-chip ${p.title === t.id ? 'on' : ''}" data-act="${porter('title-set')}" data-id="${t.id}"><span class="hz">${hz(t.zh)}</span> ${esc(t.fr)}</button>`,
        t => `<span class="title-chip locked">${esc(t.fr)} <small>${unlockHint(t.unlock)}</small></span>`, 'title-list')}
      ${p.title ? `<p class="link-row"><button class="link" data-act="title-set" data-id="">${tx('Ne porter aucun titre')}</button></p>` : ''}`;
  } else if (collTab === 'badges') {
    const badge = ([id, ch, name, cond]) => `<div class="badge ${hasBadge(id) ? 'got' : ''}">${sealHTML(ch, 'round')}<b>${name}</b><small>${cond}</small></div>`;
    body = ownedFirst(BADGES, ([id]) => hasBadge(id), badge, badge, 'badge-grid');
  } else if (collTab === 'album') {
    body = albumHTML(baoFigure, dayToDate);
  } else if (collTab === 'jardin') {
    body = `${ownedFirst(GARDEN, e => planted[e.id],
      e => `<div class="coll-row"><span class="hz">${hz(e.hz, e.py)}</span><span><b>${esc(e.fr)}</b><br><small>${pinyinHTML(e.py)}</small></span></div>`,
      e => `<div class="coll-row locked"><span class="garden-q">?</span><span><b>${esc(e.fr)}</b></span></div>`, 'coll-list')}
      <button class="btn small" data-act="garden-open">${tx('Voir mon jardin')}</button>`;
  } else {
    body = `<p class="small muted">${tx('{n} événement de fête terminé.|{n} événements de fête terminés.', { n: festivals })}</p>
      ${ownedFirst(FETES, f => ownsAvatar(f.avatar),
        f => `<div class="coll-item">${avatarHTML(f.avatar)}<small>${esc(f.fr)}</small></div>`,
        f => `<div class="coll-item locked">${avatarHTML(f.avatar)}<small>${esc(f.fr)}</small><em>${tx('Pendant la fête')}</em></div>`, 'coll-grid')}
      <button class="btn small" data-act="coll-fetes">${art('lanterne')} ${tx('Calendrier des fêtes')}</button>`;
  }
  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="coll-tab" aria-label="${tx('Retour')}">${icon('back')}</button>
      <div><h2>${ici.nom} <span class="hz-inline">${hz(ici.zh)}</span></h2><p class="muted small">${ici.compte}</p></div>
    </div>
    <div class="coll-body">${body}</div>`;
}

/* ---------- Compte et sauvegarde (page Compte des Réglages) ---------- */

export function compteHTML() {
  return `
    <h3 class="section-title">${tx('Mon compte')}</h3>
    ${accountSectionHTML()}

    <h3 class="section-title">${tx('Sauvegarde')}</h3>
    <p class="small muted">${tx('Votre progression est enregistrée sur cet iPhone. Gardez-en une copie pour la retrouver si vous changez de téléphone ou effacez Safari.')}</p>
    <div class="row-center">
      <button class="btn small" data-act="backup-export">${tx('Sauvegarder ma progression')}</button>
      <label class="btn small ghost file-btn">${tx('Restaurer une sauvegarde')}<input type="file" accept="application/json,.json" data-input="import" hidden></label>
    </div>`;
}

/* ---------- Sauvegarde / restauration ---------- */

async function exportBackup() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith('zhongwen_')) data[k] = localStorage.getItem(k);
  }
  save('lastBackup', today());
  const json = JSON.stringify({ app: 'zhongwen', version: 1, date: new Date().toISOString(), data });
  const name = `zhongwen-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([json], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: tx('Sauvegarde Zhōngwén') });
      return;
    }
  } catch (err) { if (err?.name === 'AbortError') return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast(tx('Sauvegarde téléchargée.'));
}

export function importBackup(input) {
  const f = input.files?.[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const obj = JSON.parse(reader.result);
      if (obj.app !== 'zhongwen' || !obj.data) throw new Error('format');
      if (!confirm(tx('Remplacer la progression actuelle par cette sauvegarde ?'))) return;
      Object.keys(localStorage).filter(k => k.startsWith('zhongwen_')).forEach(k => localStorage.removeItem(k));
      Object.entries(obj.data).forEach(([k, v]) => { if (k.startsWith('zhongwen_')) localStorage.setItem(k, v); });
      location.reload();
    } catch {
      toast(tx('Ce fichier n’est pas une sauvegarde valide de l’app.'));
    }
  };
  reader.readAsText(f);
}

/* ---------- Actions ---------- */

export const profilActions = {
  trophee(el) { openSheet(trophyHTML(TROPHIES.find(t => t.id === el.dataset.id))); },
  'reg-avatar'(el) {
    regAvatar = el.dataset.id;
    document.querySelectorAll('.register-card .reg-av').forEach(b => b.classList.toggle('on', b === el));
  },
  register() {
    const name = $('#reg-name')?.value.trim();
    if (!name) { toast(tx('Choisissez un pseudo.')); $('#reg-name')?.focus(); return; }
    register(name, regAvatar);
    rerender();
    toast(tx('Bienvenue au registre impérial, {nom} !', { nom: name }));
  },
  'open-carte'(el) { openCarte(el?.dataset?.sec || 'moi'); },
  'reg-open'() { showRegister(); },
  'open-stats'() { openSheet(`<div class="sheet-list stats-sheet">${statsHTML()}</div>`); },
  // La série et l'objectif du jour, depuis le compteur en haut de l'écran
  'streak-open'() { openSheet(`<div class="sheet-list streak-sheet">${streakCard()}<button class="btn ghost wide" data-act="share-progress">${art('photo')} ${tx('Partager ma carte de progrès')}</button></div>`); },
  'prof-sec'(el) { collTab = ''; state.profSec = el.dataset.id; save('profSec', state.profSec); rerender(false); },
  'title-set'(el) { setTitle(el.dataset.id || null); rerender(); },
  'coll-tab'(el) { collTab = el.dataset.id || ''; rerender(false); window.scrollTo(0, 0); },
  'album-rejouer'(el) { rejouerPhoto(el); },
  'coll-skin'(el) { equipSkin(el.dataset.id); rerender(); },
  'coll-fetes'() { evenementsActions['ev-open']({ dataset: {} }); },
  'acct-open-link'() { openLinkSheet(); },
  'profile-rename'() {
    const name = $('#profile-name')?.value.trim();
    if (!name) return;
    renameProfile(name);
    rerender();
    toast(tx('Pseudo modifié.'));
  },
  'profile-avatar'(el) { equipAvatar(el.dataset.id); rerender(); },
  'coll-frame'(el) { equipFrame(el.dataset.id); rerender(); },
  'backup-export'() { exportBackup(); },
};
