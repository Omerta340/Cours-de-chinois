// Onglet Profil : Moi (carte de lettré, statistiques), Trophées, Collection, Amis, Compte.
import { WORDS } from '../data.js';
import { $, esc, icon, hz, toast, save, load, state, settings, pinyinHTML, openSheet, closeSheet, rerender, art } from '../core.js';
import { isMastered, streak, today, dayStats, totals, toneCount, todayCount, lastDays } from '../store.js';
import { weekChart, activityMap, accuracyChart, themeBars, toneMatrix, dataTable } from '../charts.js';
import {
  AVATARS, avatarOf, avatarHTML, ownsAvatar, profile, register, renameProfile, equipAvatar,
  levelInfo, gradeOf, nextGrade, coins, coinIcon, badgeCount, BADGES, brevetCount, sealHTML,
  openShop, xp, FRAMES, ownsFrame, currentFrame, equipFrame, itemCount,
  TITLES, titleOwned, currentTitle, setTitle, unlockHint,
  SKINS, ownsSkin, currentSkin, equipSkin, hasBadge,
  TROPHIES, TIERS, trophyTier, trophyFacts, trophyCount, trophyCup,
} from '../game.js';
import { GARDEN } from './jardin.js';
import { TRESORS, tresorCount, favTresor, tresorOf } from '../tresors.js';
import { vitrineHTML, setVitrineOpener } from './tresors.js';
import { FETES } from '../fetes.js';
import { accountSectionHTML, openLinkSheet } from './compte.js';
import { evenementsActions } from './evenements.js';
import { viewAmis } from './amis.js';

const dayToDate = day => new Date(day * 86400000).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/* ---------- Inscription ---------- */

let regAvatar = 'panda';

export function registerCardHTML() {
  const owned = AVATARS.filter(a => ownsAvatar(a.id));
  return `
    <div class="card register-card">
      <div class="register-head">
        <span class="register-scroll" aria-hidden="true">${art('rouleau')}</span>
        <div><p class="eyebrow">Registre impérial</p><h3>Inscrivez-vous au registre</h3></div>
      </div>
      <p class="small muted">Choisissez un nom de lettré et une image. Tout reste sur votre iPhone.</p>
      <input class="text-input" id="reg-name" type="text" maxlength="24" placeholder="Votre pseudo (ex. Petit Dragon)" autocomplete="nickname">
      <div class="register-avatars">${owned.map(a => `
        <button class="reg-av ${a.id === regAvatar ? 'on' : ''}" data-act="reg-avatar" data-id="${a.id}" aria-label="${a.fr}">${avatarHTML(a.id)}</button>`).join('')}
      </div>
      <button class="btn wide" data-act="register">${icon('check')} S’inscrire</button>
      <p class="center small"><button class="link" data-act="acct-open-link">Déjà un compte sur un autre appareil ? Le retrouver ici</button></p>
    </div>`;
}

/* ---------- Onglet Profil ---------- */

const SECS = [['moi', 'Moi'], ['trophees', 'Trophées'], ['collection', 'Collection'], ['amis', 'Amis'], ['compte', 'Compte']];

export function viewProfil() {
  if (!state.profSec) state.profSec = load('profSec', 'moi');
  if (!SECS.some(([id]) => id === state.profSec)) state.profSec = 'moi';
  const seg = `<div class="subnav"><div class="seg prof-seg">${SECS.map(([id, label]) =>
    `<button class="${state.profSec === id ? 'on' : ''}" data-act="prof-sec" data-id="${id}">${label}</button>`).join('')}</div></div>`;
  const p = profile();
  let body;
  if (state.profSec === 'trophees') body = trophiesHTML();
  else if (state.profSec === 'collection') body = p ? collectionHTML(p) : needRegister('Inscrivez-vous au registre pour porter vos images, vos couleurs et vos titres.');
  else if (state.profSec === 'amis') body = viewAmis({ inline: true });
  else if (state.profSec === 'compte') body = compteHTML();
  else body = moiHTML();
  return seg + body;
}

// Ouvre l'onglet Profil (depuis les réglages, une notification…)
export function openCarte(sec = 'moi') {
  closeSheet();
  state.tab = 'profil';
  state.profSec = sec; save('profSec', sec);
  rerender(false);
  window.scrollTo(0, 0);
}

function needRegister(text) {
  return `
    <div class="card locked-panel">
      <h3>Pas encore inscrit</h3>
      <p class="muted">${text}</p>
      <button class="btn" data-act="prof-sec" data-id="moi">${icon('check')} M’inscrire</button>
    </div>`;
}

/* ---------- Moi : carte de lettré, pseudo, série et statistiques ---------- */

function actionChips() {
  return `
    <div class="profile-actions">
      <button class="chip" data-act="open-badges"><span class="hz">章</span> Badges <small>${badgeCount()}/${BADGES.length}</small></button>
      <button class="chip" data-act="open-shop">${coinIcon()} Boutique <small>${coins()}</small></button>
      <button class="chip" data-act="open-grades"><span class="hz">科</span> Grades</button>
    </div>`;
}

function carteHTML(p) {
  const { lv, into, need } = levelInfo();
  const gr = gradeOf(lv);
  const nx = nextGrade(lv);
  const mastered = WORDS.filter(isMastered).length;
  return `
    <div class="carte">
      <p class="carte-title"><span class="hz">士人名册</span> · Registre des lettrés</p>
      <div class="carte-main">
        ${avatarHTML(p.avatar, { size: 'big', grade: true, frame: currentFrame() })}
        <div>
          <h2 class="carte-name">${esc(p.name)}</h2>
          <p class="carte-grade"><span class="hz">${hz(gr.hz, gr.py)}</span> ${gr.fr} · niveau ${lv}</p>
          ${currentTitle() ? `<p class="carte-sub"><span class="hz">${hz(currentTitle().zh)}</span> ${esc(currentTitle().fr)}</p>` : ''}
          <p class="small muted">${pinyinHTML(gr.py)} — ${gr.desc}</p>
          <p class="small muted">Inscrit le ${dayToDate(p.since)}</p>
        </div>
      </div>
      <div class="carte-xp">
        <div class="xp-bar"><i style="width:${Math.round((into / need) * 100)}%"></i></div>
        <div class="profile-sub small muted"><span>${into} / ${need} XP</span>${nx ? `<span>${nx.fr} au niv. ${nx.lv}</span>` : ''}</div>
      </div>
      <div class="carte-stats">
        <div><b>${mastered}</b><span>mots maîtrisés</span></div>
        <div><b>${trophyCount()}</b><span>trophées</span></div>
        <div><b>${brevetCount()}</b><span>brevets</span></div>
        <div><b>${badgeCount()}</b><span>badges</span></div>
        <div><b>${streak()}</b><span>jours de série</span></div>
      </div>
      ${favRowHTML()}
      <span class="carte-seal" aria-hidden="true">${sealHTML('学士')}</span>
    </div>`;
}

function moiHTML() {
  const p = profile();
  return `
    ${p ? carteHTML(p) : registerCardHTML()}
    ${actionChips()}
    ${p ? `
      <h3 class="section-title">Mon pseudo</h3>
      <div class="carte-edit">
        <input class="text-input" id="profile-name" type="text" maxlength="24" value="${esc(p.name)}" aria-label="Pseudo">
        <button class="btn small" data-act="profile-rename">Renommer</button>
      </div>` : ''}
    ${streakCard()}
    <div class="slim-list">
      <button class="slim-row" data-act="open-stats">${art('cible')}<span><b>Mes statistiques</b> · activité, mots par thème, tons confondus</span>${icon('play')}</button>
      <button class="slim-row" data-act="share-progress">${art('photo')}<span><b>Partager</b> · ma carte de progrès</span>${icon('play')}</button>
    </div>`;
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
          <b class="streak-n">${n} jour${n > 1 ? 's' : ''}</b>
          <span class="muted small">${n ? 'd’affilée, continuez !' : 'Atteignez l’objectif du jour pour lancer votre série.'}</span>
          ${itemCount('lanterne') ? `<span class="small streak-lanterns">${art('lanterne')} ${itemCount('lanterne')} lanterne${itemCount('lanterne') > 1 ? 's' : ''} de série : protégée si vous oubliez un jour</span>` : ''}
        </div>
        <div class="goal-ring" style="--p:${pct}" role="img" aria-label="Objectif du jour : ${Math.min(done, goal)} sur ${goal}">
          <span><b>${Math.min(done, goal)}</b><small>/${goal}</small></span>
        </div>
      </div>
      <div class="goal-line small">${done >= goal ? '✓ Objectif du jour atteint !' : `Objectif du jour : ${goal} réponses (série, cartes, jeux…)`}</div>
      ${weekChart(days, goal)}
      <div class="chart-legend small"><span class="goal-key"></span> objectif ${goal} réponses par jour <i class="sw-reached"></i> objectif atteint</div>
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
    ? `Votre confusion la plus fréquente : entendre le <b class="t${worst.a}">${worst.a}<sup>${worst.a === 1 ? 'er' : 'e'}</sup> ton</b> et répondre le <b class="t${worst.b}">${worst.b}<sup>${worst.b === 1 ? 'er' : 'e'}</sup></b>.`
    : 'Reconnaissez des tons à l’oreille (unité 1 de la série, ou Explorer › Les tons) pour voir lesquels vous confondez.';
  const day = d => new Date(d * 86400000).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const accRows = s14.filter(d => d.n).map(d => [day(d.day), d.n, d.ok, `${Math.round((d.ok / d.n) * 100)} %`]);
  return `
    <section>
      <h3 class="section-title">Mes statistiques</h3>
      <div class="stat-tiles">
        <div class="card tile"><b>${mastered}</b><span>mots maîtrisés<br><small class="muted">sur ${WORDS.length}</small></span></div>
        <div class="card tile"><b>${n ? rate + ' %' : '–'}</b><span>de bonnes réponses<br><small class="muted">${n} au total</small></span></div>
      </div>

      <div class="card chart-card">
        <h4>Activité des 5 dernières semaines</h4>
        <p class="muted small">${activeDays} jour${activeDays > 1 ? 's' : ''} actif${activeDays > 1 ? 's' : ''} sur 35. Plus la case est foncée, plus vous avez travaillé.</p>
        ${activityMap(s35, settings.goal)}
      </div>

      <div class="card chart-card">
        <h4>Bonnes réponses, 14 jours</h4>
        <p class="muted small">Chaque point est un jour de travail. Touchez-le pour le détail.</p>
        ${accuracyChart(s14)}
        ${accRows.length ? dataTable(['Jour', 'Réponses', 'Bonnes', 'Précision'], accRows, 'Voir les valeurs') : ''}
      </div>

      <div class="card chart-card">
        <h4>Mots par thème</h4>
        <p class="muted small">Foncé : maîtrisés. Clair : en cours. Un mot est maîtrisé après 3 bonnes réponses espacées.</p>
        <div class="theme-stats">${themeBars()}</div>
        <div class="chart-legend small"><span class="swatches"><i style="background:var(--accent)"></i><i style="background:color-mix(in srgb, var(--accent) 40%, var(--surface-2))"></i></span> maîtrisé · en cours</div>
      </div>

      <div class="card chart-card">
        <h4>Tons confondus</h4>
        <p class="small">${toneMsg}</p>
        ${toneMatrix(toneCount)}
      </div>
    </section>`;
}

/* ---------- Trophées : bronze, argent, or ---------- */

function trophiesHTML() {
  const f = trophyFacts();
  const got = [1, 2, 3].map(t => TROPHIES.filter(tr => trophyTier(tr.id) === t).length);
  return `
    <p class="muted section-sub">Les grands objectifs de votre apprentissage. Chaque trophée se gagne en bronze, puis en argent, puis en or.</p>
    <div class="troph-sum">${[3, 2, 1].map(t => `
      <div class="troph-sum-item">${trophyCup(t)}<b>${got[t - 1]}</b><small>${TIERS[t].fr}</small></div>`).join('')}
    </div>
    <div class="troph-grid">${TROPHIES.map(tr => {
      const tier = trophyTier(tr.id);
      const value = Math.min(f[tr.fact] || 0, tr.need[2]);
      const next = tr.need[tier];
      const from = tier ? tr.need[tier - 1] : 0;
      const pct = next ? Math.round(((value - from) / (next - from)) * 100) : 100;
      return `
        <div class="troph ${tier ? `t${tier}` : 'none'}">
          <span class="troph-cup">${trophyCup(tier)}<span class="troph-ic">${art(tr.art)}</span></span>
          <b>${esc(tr.fr)}</b>
          <span class="hz troph-zh">${hz(tr.zh)}</span>
          <span class="troph-tiers" aria-label="Niveau ${tier ? TIERS[tier].fr : 'aucun'}">${[1, 2, 3].map(t => `<i class="${tier >= t ? `on t${t}` : ''}"></i>`).join('')}</span>
          ${next
            ? `<div class="bar"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>
               <small>${value} / ${next} ${esc(next > 1 || !tr.one ? tr.unit : tr.one)}<br><span class="muted">${TIERS[tier + 1].fr} : ${esc(tr.desc(next))}</span></small>`
            : `<small class="ok-text">Or obtenu ! ${esc(tr.desc(tr.need[2]))}</small>`}
        </div>`;
    }).join('')}</div>
    <p class="small muted center">Bronze : ${TIERS[1].coins} pièces · argent : ${TIERS[2].coins} · or : ${TIERS[3].coins}</p>`;
}

/* ---------- Ma collection : tout ce qui a été débloqué, pour personnaliser son espace ---------- */

let collTab = 'tresors';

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
  return `<button class="carte-tresor r-${it.rar}" data-act="tresor-open" data-id="${id}"><span class="tr-pic"><img src="art/tresors/${id}.webp" alt=""><i class="tr-glint" aria-hidden="true"></i></span><span><small>Trésor exposé</small><b>${esc(it.fr)}</b></span></button>`;
}

function lockText(item) {
  if (item.unlock) return unlockHint(item.unlock);
  if (item.rare === 'coffre') return `${art('cadeau')} Coffre du jour`;
  if (item.rare === 'fete') return `${art('lanterne')} Pendant une fête`;
  return `${coinIcon()} ${item.price} · en boutique`;
}

// Ce qu'on possède d'abord ; le reste est replié sous « À débloquer »
function ownedFirst(items, owned, ownedHTML, lockedHTML, cls) {
  const have = items.filter(owned);
  const rest = items.filter(x => !owned(x));
  return `${have.length ? `<div class="${cls}">${have.map(ownedHTML).join('')}</div>` : ''}
    ${rest.length ? `<details class="coll-more"><summary>À débloquer <small>${rest.length}</small></summary><div class="${cls}">${rest.map(lockedHTML).join('')}</div></details>` : ''}`;
}

function collectionHTML(p) {
  const planted = load('garden', {});
  const festivals = Object.keys((load('game', {}).festivals) || {}).length;
  const ownedFetes = FETES.filter(f => ownsAvatar(f.avatar)).length;
  const tabs = [
    ['tresors', 'Trésors', tresorCount(), TRESORS.length],
    ['images', 'Images', AVATARS.filter(a => ownsAvatar(a.id)).length, AVATARS.length],
    ['couleurs', 'Couleurs', SKINS.filter(s => ownsSkin(s.id)).length, SKINS.length],
    ['titres', 'Titres', TITLES.filter(t => titleOwned(t.id)).length, TITLES.length],
    ['badges', 'Badges', badgeCount(), BADGES.length],
    ['jardin', 'Jardin', GARDEN.filter(e => planted[e.id]).length, GARDEN.length],
    ['fetes', 'Fêtes', ownedFetes, FETES.length],
    ['cadres', 'Cadres', FRAMES.filter(f => ownsFrame(f.id)).length, FRAMES.length],
  ];
  let body = '';
  if (collTab === 'tresors') {
    body = vitrineHTML();
  } else if (collTab === 'images') {
    body = `<p class="small muted">Touchez une image pour la porter.</p>
      ${ownedFirst(AVATARS, a => ownsAvatar(a.id),
        a => `<button class="coll-item ${a.id === p.avatar ? 'on' : ''}" data-act="profile-avatar" data-id="${a.id}">${avatarHTML(a.id)}<small>${esc(a.fr)}</small></button>`,
        a => `<div class="coll-item locked">${avatarHTML(a.id)}<small>${esc(a.fr)}</small><em>${lockText(a)}</em></div>`, 'coll-grid')}
      <button class="btn small ghost" data-act="open-shop" data-rayon="images">${coinIcon()} Images en boutique</button>`;
  } else if (collTab === 'couleurs') {
    body = `<p class="small muted">La couleur de toute l’app.</p>
      ${ownedFirst(SKINS, s => ownsSkin(s.id),
        s => `<button class="coll-item ${currentSkin() === s.id ? 'on' : ''}" data-act="coll-skin" data-id="${s.id}"><span class="swatch" style="background:${s.color}"><span class="hz">${hz(s.hz[0])}</span></span><small>${esc(s.fr)}</small></button>`,
        s => `<div class="coll-item locked"><span class="swatch" style="background:${s.color}"><span class="hz">${hz(s.hz[0])}</span></span><small>${esc(s.fr)}</small><em>${lockText(s)}</em></div>`, 'coll-grid colors')}
      <button class="btn small ghost" data-act="open-shop" data-rayon="couleurs">${coinIcon()} Couleurs en boutique</button>`;
  } else if (collTab === 'cadres') {
    body = `<p class="small muted">Un cadre autour de votre image de profil.</p>
      ${ownedFirst(FRAMES, f => ownsFrame(f.id),
        f => `<button class="coll-item ${currentFrame() === f.id ? 'on' : ''}" data-act="coll-frame" data-id="${f.id}">${avatarHTML(p.avatar, { frame: f.id })}<small>${esc(f.fr)}</small></button>`,
        f => `<div class="coll-item locked">${avatarHTML(p.avatar, { frame: f.id })}<small>${esc(f.fr)}</small><em>${lockText(f)}</em></div>`, 'coll-grid')}
      ${currentFrame() ? '<p class="link-row"><button class="link" data-act="coll-frame" data-id="">Ne porter aucun cadre</button></p>' : ''}
      <button class="btn small ghost" data-act="open-shop" data-rayon="cadres">${coinIcon()} Cadres en boutique</button>`;
  } else if (collTab === 'titres') {
    body = `<p class="small muted">Touchez un titre pour le porter sous votre nom.</p>
      ${ownedFirst(TITLES, t => titleOwned(t.id),
        t => `<button class="title-chip ${p.title === t.id ? 'on' : ''}" data-act="title-set" data-id="${t.id}"><span class="hz">${hz(t.zh)}</span> ${esc(t.fr)}</button>`,
        t => `<span class="title-chip locked">${esc(t.fr)} <small>${unlockHint(t.unlock)}</small></span>`, 'title-list')}
      ${p.title ? '<p class="link-row"><button class="link" data-act="title-set" data-id="">Ne porter aucun titre</button></p>' : ''}`;
  } else if (collTab === 'badges') {
    const badge = ([id, ch, name, cond]) => `<div class="badge ${hasBadge(id) ? 'got' : ''}">${sealHTML(ch, 'round')}<b>${name}</b><small>${cond}</small></div>`;
    body = ownedFirst(BADGES, ([id]) => hasBadge(id), badge, badge, 'badge-grid');
  } else if (collTab === 'jardin') {
    body = `${ownedFirst(GARDEN, e => planted[e.id],
      e => `<div class="coll-row"><span class="hz">${hz(e.hz, e.py)}</span><span><b>${esc(e.fr)}</b><br><small>${pinyinHTML(e.py)}</small></span></div>`,
      e => `<div class="coll-row locked"><span class="garden-q">?</span><span><b>${esc(e.fr)}</b></span></div>`, 'coll-list')}
      <button class="btn small" data-act="garden-open">Voir mon jardin</button>`;
  } else {
    body = `<p class="small muted">${festivals} événement${festivals > 1 ? 's' : ''} de fête terminé${festivals > 1 ? 's' : ''}.</p>
      ${ownedFirst(FETES, f => ownsAvatar(f.avatar),
        f => `<div class="coll-item">${avatarHTML(f.avatar)}<small>${esc(f.fr)}</small></div>`,
        f => `<div class="coll-item locked">${avatarHTML(f.avatar)}<small>${esc(f.fr)}</small><em>Pendant la fête</em></div>`, 'coll-grid')}
      <button class="btn small" data-act="coll-fetes">${art('lanterne')} Calendrier des fêtes</button>`;
  }
  return `
    <div class="coll" id="collection">
      <div class="coll-tabs" role="tablist">${tabs.map(([id, label, n, total]) => `
        <button class="${collTab === id ? 'on' : ''}" role="tab" aria-selected="${collTab === id}" data-act="coll-tab" data-id="${id}">${label}<small>${n}/${total}</small></button>`).join('')}</div>
      <div class="coll-body">${body}</div>
    </div>`;
}

/* ---------- Compte et sauvegarde ---------- */

function compteHTML() {
  return `
    <h3 class="section-title">Mon compte</h3>
    ${accountSectionHTML()}

    <h3 class="section-title">Sauvegarde</h3>
    <p class="small muted">Votre progression est enregistrée sur cet iPhone. Gardez-en une copie pour la retrouver si vous changez de téléphone ou effacez Safari.</p>
    <div class="row-center">
      <button class="btn small" data-act="backup-export">Sauvegarder ma progression</button>
      <label class="btn small ghost file-btn">Restaurer une sauvegarde<input type="file" accept="application/json,.json" data-input="import" hidden></label>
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
      await navigator.share({ files: [file], title: 'Sauvegarde Zhōngwén' });
      return;
    }
  } catch (err) { if (err?.name === 'AbortError') return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast('Sauvegarde téléchargée.');
}

export function importBackup(input) {
  const f = input.files?.[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const obj = JSON.parse(reader.result);
      if (obj.app !== 'zhongwen' || !obj.data) throw new Error('format');
      if (!confirm('Remplacer la progression actuelle par cette sauvegarde ?')) return;
      Object.keys(localStorage).filter(k => k.startsWith('zhongwen_')).forEach(k => localStorage.removeItem(k));
      Object.entries(obj.data).forEach(([k, v]) => { if (k.startsWith('zhongwen_')) localStorage.setItem(k, v); });
      location.reload();
    } catch {
      toast('Ce fichier n’est pas une sauvegarde valide de l’app.');
    }
  };
  reader.readAsText(f);
}

/* ---------- Actions ---------- */

export const profilActions = {
  'reg-avatar'(el) {
    regAvatar = el.dataset.id;
    document.querySelectorAll('.register-card .reg-av').forEach(b => b.classList.toggle('on', b === el));
  },
  register() {
    const name = $('#reg-name')?.value.trim();
    if (!name) { toast('Choisissez un pseudo.'); $('#reg-name')?.focus(); return; }
    register(name, regAvatar);
    rerender();
    toast(`Bienvenue au registre impérial, ${name} !`);
  },
  'open-carte'(el) { openCarte(el?.dataset?.sec || 'moi'); },
  'open-stats'() { openSheet(`<div class="sheet-list stats-sheet">${statsHTML()}</div>`); },
  'prof-sec'(el) { state.profSec = el.dataset.id; save('profSec', state.profSec); rerender(false); },
  'title-set'(el) { setTitle(el.dataset.id || null); rerender(); },
  'coll-tab'(el) { collTab = el.dataset.id; rerender(); },
  'coll-skin'(el) { equipSkin(el.dataset.id); rerender(); },
  'coll-fetes'() { evenementsActions['ev-open']({ dataset: {} }); },
  'acct-open-link'() { openLinkSheet(); },
  'profile-rename'() {
    const name = $('#profile-name')?.value.trim();
    if (!name) return;
    renameProfile(name);
    rerender();
    toast('Pseudo modifié.');
  },
  'profile-avatar'(el) { equipAvatar(el.dataset.id); rerender(); },
  'coll-frame'(el) { equipFrame(el.dataset.id); rerender(); },
  'backup-export'() { exportBackup(); },
};
