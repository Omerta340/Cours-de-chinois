// Réglages : un sommaire (profil + six catégories), chaque catégorie sur sa propre page.
import { $, esc, settings, saveSettings, openSheet, closeSheet, icon, hz, toast, rerender, load, save, state, chineseVoices, currentVoice, setVoice, speakDevice, art, sayBtn, pinyinHTML } from '../core.js';
import { reportCount } from './report.js';
import { profile, avatarHTML, gradeOf, levelInfo, DIFFICULTIES, openShop, currentFrame } from '../game.js';

const choice = (key, values, fmt = v => v) => `
  <div class="seg compact">${values.map(v =>
    `<button class="${settings[key] === v ? 'on' : ''}" data-act="set" data-key="${key}" data-value="${v}">${fmt(v)}</button>`).join('')}
  </div>`;

// Choix illustrés : chaque bouton montre ce qu'il change (pastille de papier, taille du caractère, écriture)
const picks = (key, values, body, cls = '') => `
  <div class="set-picks ${cls}">${values.map(v =>
    `<button class="set-pick ${settings[key] === v ? 'on' : ''}" data-act="set" data-key="${key}" data-value="${v}" aria-pressed="${settings[key] === v}">${body(v)}</button>`).join('')}
  </div>`;

const toggle = (key, label) =>
  `<button class="switch ${settings[key] !== false ? 'on' : ''}" data-act="toggle" data-key="${key}" role="switch" aria-checked="${settings[key] !== false}" aria-label="${label}"><i></i></button>`;

const row = (title, sub, control = '', extra = '') => `
  <div class="set-row">
    <div class="set-line"><div class="set-text"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div>${control}</div>
    ${extra}
  </div>`;

function profileRow() {
  const p = profile();
  if (!p) {
    return `<button class="set-profile" data-act="settings-register">
      <span class="avatar-medal" style="--abg:#f1e6d0"><span class="avatar-emoji">${art('rouleau')}</span></span>
      <span class="set-text"><b>Pas encore inscrit</b><small>Inscrivez-vous au registre impérial dans l’onglet Profil</small></span>
      ${icon('play')}</button>`;
  }
  const gr = gradeOf(levelInfo().lv);
  return `<button class="set-profile" data-act="open-carte">
    ${avatarHTML(p.avatar, { grade: true, frame: currentFrame() })}
    <span class="set-text"><b>${esc(p.name)}</b><small><span class="hz">${hz(gr.hz)}</span> ${gr.fr} · niveau ${levelInfo().lv}</small></span>
    ${icon('play')}</button>`;
}

function voicePicker() {
  const voices = chineseVoices();
  if (!voices.length) return '<p class="muted small">Aucune voix chinoise trouvée sur cet appareil (ou chargement en cours).</p>';
  const cur = currentVoice();
  const label = v => {
    const q = /premium/i.test(v.name) ? ' ★ Premium' : /enhanced|amélior|optimis/i.test(v.name) ? ' ★ Améliorée' : '';
    return `${v.name.replace(/\s*\((premium|enhanced|améliorée|optimisée)\)/i, '')}${q} · ${v.lang}`;
  };
  return `<select class="voice-select" data-input="voice" aria-label="Voix de l’iPhone">${voices.map(v =>
    `<option value="${esc(v.voiceURI)}" ${cur && cur.voiceURI === v.voiceURI ? 'selected' : ''}>${esc(label(v))}</option>`).join('')}</select>`;
}

// Aperçu en direct : la même phrase suit la taille du texte, l'écriture et les couleurs des tons
function previewHTML() {
  const py = 'wo3 xue2 zhong1 wen2';
  return `
    <div class="set-preview" aria-label="Aperçu de l’affichage">
      <span class="set-preview-tag">Aperçu</span>
      <div class="set-preview-zh"><span class="hz">${hz('我学中文', py)}</span></div>
      <div class="set-preview-py">${pinyinHTML(py)} ${sayBtn('我学中文')}</div>
      <p class="set-preview-fr">« J’apprends le chinois. »</p>
    </div>`;
}

const THEMES = { auto: 'Auto', light: 'Clair', dark: 'Sombre' };
const SIZES = { 1: 'Normale', 1.1: 'Grande', 1.2: 'Très grande' };

/* ---------- Les six catégories : chacune a sa page ---------- */

const CATS = [
  {
    id: 'son', seal: '音', ico: 'son', title: 'Son',
    sum: () => {
      const on = [['human', 'voix humaine'], ['sfx', 'sons du jeu'], ['autoplay', 'lecture auto'], ['haptics', 'vibrations']].filter(([k]) => settings[k] !== false).map(([, l]) => l);
      return on.length ? on.join(' · ').replace(/^./, c => c.toUpperCase()) : 'Tout est coupé';
    },
    rows: () => row('Voix humaine', 'Plus de 500 mots prononcés par de vrais locuteurs natifs', toggle('human', 'Voix humaine'),
        `<button class="btn small ghost" data-act="say" data-say="谢谢">${icon('sound')} Écouter « 谢谢 »</button>`)
      + row('Sons du jeu', 'Petites mélodies sur les bonnes réponses, musiques de victoire chinoises (guzheng, flûte, gong) pour les réussites', toggle('sfx', 'Sons du jeu'))
      + row('Lecture automatique', 'Prononcer le mot en retournant une carte, en ouvrant une fiche ou après une réponse', toggle('autoplay', 'Lecture automatique'))
      + row('Vibrations', 'Sur Android uniquement : l’iPhone ne permet pas aux sites de vibrer', toggle('haptics', 'Vibrations')),
  },
  {
    id: 'voix', seal: '声', ico: 'musique', title: 'Voix et vitesse',
    sum: () => {
      const v = currentVoice();
      return `Vitesse ${Math.round(settings.rate * 100)} % · ${v ? esc(v.name.replace(/\s*\(.*\)/, '')) : 'voix de l’appareil'}`;
    },
    rows: () => row(`Vitesse <span class="set-val" id="rate-label">${Math.round(settings.rate * 100)} %</span>`, 'Pour toutes les voix (75 % = vitesse normale) ; « Lentement » ralentit encore', '',
        `<div class="rate-row"><span class="rate-ic" aria-hidden="true">${art('tortue')}</span>
          <input type="range" min="0.4" max="1.1" step="0.05" value="${settings.rate}" data-input="rate" aria-label="Vitesse de la voix" style="--fill:${Math.round(((settings.rate - 0.4) / 0.7) * 100)}%">
          <span class="rate-ic" aria-hidden="true">${art('cheval')}</span></div>`)
      + row('Voix de l’iPhone', 'En secours, pour les rares textes sans enregistrement', '',
        `${voicePicker()}
        <button class="btn small ghost" data-act="voice-test">${icon('sound')} Tester une phrase</button>
        <details class="voice-help">
          <summary class="small">Voix trop robotique ? Installez une voix « Premium » (gratuit)</summary>
          <ol class="small">
            <li>Ouvrez <b>Réglages</b> › <b>Accessibilité</b> › <b>Contenu énoncé</b> › <b>Voix</b>.</li>
            <li>Touchez <b>Chinois (Chine continentale)</b>.</li>
            <li>Choisissez une voix <b>Premium</b> ou <b>Améliorée</b> (ex. Lilian ou Yu-shu) et téléchargez-la.</li>
            <li>Revenez ici et sélectionnez-la dans la liste.</li>
          </ol>
        </details>`),
  },
  {
    id: 'affichage', seal: '观', ico: 'palette', title: 'Affichage',
    sum: () => `${THEMES[settings.theme] || 'Auto'} · ${{ 1.1: 'grand texte', 1.2: 'très grand texte' }[settings.zoom] || 'texte normal'} · ${settings.trad ? 'traditionnel' : 'simplifié'}`,
    rows: () => `<div class="set-row">${previewHTML()}</div>`
      + row('Apparence', '', '', picks('theme', ['auto', 'light', 'dark'], v => `<span class="sw sw-${v}" aria-hidden="true"><i></i></span><span>${THEMES[v]}</span>`, 'three'))
      + row('Taille du texte', '', '', picks('zoom', [1, 1.1, 1.2], v => `<span class="sz" style="--k:${v}" aria-hidden="true">${hz('字')}</span><span>${SIZES[v]}</span>`, 'three'))
      + row('Couleurs des tons', `Colore le pinyin et les caractères : <span class="t1">1er</span> · <span class="t2">2e</span> · <span class="t3">3e</span> · <span class="t4">4e</span> · <span class="t5">neutre</span>`, toggle('colors', 'Couleurs des tons'))
      + row('Écriture', 'Simplifiée : Chine continentale · Traditionnelle : Taïwan, Hong Kong', '',
        picks('trad', [false, true], v => `<span class="sz script" aria-hidden="true">${v ? '說話' : '说话'}</span><span>${v ? 'Traditionnelle' : 'Simplifiée'}</span>`, 'two'))
      + row('Couleurs de l’app', 'Débloquez de nouvelles couleurs dans la boutique', `<button class="btn small ghost" data-act="settings-shop">Boutique</button>`),
  },
  {
    id: 'apprentissage', seal: '学', ico: 'cible', title: 'Apprentissage',
    sum: () => {
      const d = DIFFICULTIES.find(x => x.id === load('diff', 'normal'));
      return `${settings.goal} réponses par jour · ${settings.newPerDay} mots nouveaux${d ? ` · ${d.name.toLowerCase()}` : ''}`;
    },
    rows: () => {
      const diff = load('diff', 'normal');
      return row('Objectif du jour', 'Réponses par jour pour prolonger votre série', '', choice('goal', [10, 20, 30, 50], v => `${v}`))
        + row('Nouveaux mots par jour', 'Ajoutés aux révisions du jour', '', choice('newPerDay', [5, 10, 15, 20], v => `${v}`))
        + row('Difficulté de l’entraînement', 'Onglet Jouer › Entraînement', '', `<div class="seg compact">${DIFFICULTIES.map(d =>
          `<button class="${diff === d.id ? 'on' : ''}" data-act="set-diff" data-id="${d.id}">${d.name}</button>`).join('')}</div>`);
    },
  },
  {
    id: 'donnees', seal: '存', ico: 'coffre', title: 'Mes données',
    sum: () => `Sauvegarde et compte · erreurs signalées${reportCount() ? ` (${reportCount()})` : ''} · réinitialisation`,
    rows: () => row('Sauvegarde et compte', 'Sauvegarder, restaurer ou retrouver sa progression : Profil › Compte', `<button class="btn small" data-act="open-carte" data-sec="compte">Ouvrir</button>`)
      + row(`Erreurs signalées <span class="set-val">${reportCount()}</span>`, 'La liste des erreurs que vous avez notées, à partager', `<button class="btn small ghost" data-act="open-reports">Voir</button>`)
      + row('Tout réinitialiser', 'Efface la progression, le profil et les réglages de cet iPhone', `<button class="btn small danger" data-act="reset-all">Réinitialiser</button>`),
  },
  {
    id: 'apropos', seal: '关', ico: 'rouleau', title: 'À propos',
    sum: () => 'Version, installation sur l’iPhone, crédits',
    rows: () => `<div class="set-row set-about"><img src="icons/logo.svg" alt="" width="52" height="52"><div class="set-text"><b>Zhōngwén</b><small>Apprendre le mandarin depuis le français · 604 mots, 16 unités, 8 histoires, 7 mini-jeux · version du 2 décembre (voyage hors ligne, carte santé, dictée)</small></div></div>`
      + row('Installer sur l’iPhone', 'Dans Safari : Partager › « Sur l’écran d’accueil »', '')
      + row('Crédits', 'Enregistrements : Yue Tan et Chen Wang, projet libre audio-cmn (CC BY-SA). Voix naturelle des phrases : Kokoro, de hexgrad (Apache 2.0). Tracés des caractères : Hanzi Writer (MIT) et Make Me a Hanzi (licence Arphic).', ''),
  },
];

let current = null; // catégorie ouverte (null : le sommaire)

// Le sommaire : le profil, puis une tuile par catégorie avec un résumé des choix actuels
function summaryHTML() {
  return `
    <header class="set-hero">
      <span class="set-hero-sun" aria-hidden="true"></span>
      <span class="set-hero-seal" aria-hidden="true">${hz('设置')}</span>
      <h2>Réglages</h2>
      <p>Le son, l’affichage et votre rythme, à votre goût.</p>
    </header>
    ${profileRow()}
    <nav class="set-menu" aria-label="Catégories de réglages">${CATS.map(c => `
      <button class="set-entry" data-act="set-open" data-cat="${c.id}">
        <span class="set-seal" aria-hidden="true">${hz(c.seal)}</span>
        <span class="set-text"><b>${c.title}</b><small>${c.sum()}</small></span>
        <span class="set-entry-art" aria-hidden="true">${art(c.ico)}</span>
        ${icon('play')}
      </button>`).join('')}
    </nav>`;
}

// La page d'une catégorie, avec un retour au sommaire
function pageHTML(c) {
  return `
    <header class="set-page-head">
      <button class="ghost-x" data-act="set-back" aria-label="Retour aux réglages">${icon('back')}</button>
      <span class="set-seal" aria-hidden="true">${hz(c.seal)}</span>
      <div><small class="muted">Réglages</small><h2>${c.title}</h2></div>
    </header>
    <div class="set-card">${c.rows()}</div>`;
}

function settingsHTML() {
  const c = CATS.find(x => x.id === current);
  return `<div class="settings ${c ? 'set-page' : ''}">${c ? pageHTML(c) : summaryHTML()}</div>`;
}

// Ouvre les réglages sur le sommaire, ou directement sur une catégorie
export function openSettings(cat = null) { current = cat; openSheet(settingsHTML()); }

// Redessine le panneau sans perdre la position de défilement
function refresh() {
  const y = $('.sheet-panel').scrollTop;
  openSheet(settingsHTML());
  $('.sheet-panel').scrollTop = y;
  rerender();
}

function parse(v) {
  if (v === 'true') return true;
  if (v === 'false') return false;
  return Number.isNaN(Number(v)) ? v : Number(v);
}

export const reglagesActions = {
  settings(el) { openSettings(el?.dataset?.cat || null); },
  'set-open'(el) { current = el.dataset.cat; openSheet(settingsHTML()); $('.sheet-panel').scrollTop = 0; },
  'set-back'() { current = null; openSheet(settingsHTML()); $('.sheet-panel').scrollTop = 0; },
  'voice-test'() { speakDevice('你好，我是你的中文老师。今天我们一起学习汉语吧！'); },
  set(el) {
    settings[el.dataset.key] = parse(el.dataset.value);
    saveSettings();
    refresh();
  },
  toggle(el) {
    settings[el.dataset.key] = settings[el.dataset.key] === false;
    saveSettings();
    refresh();
  },
  'set-diff'(el) { save('diff', el.dataset.id); state.quiz.diff = el.dataset.id; refresh(); },
  'settings-shop'() { openShop('couleurs'); },
  'settings-register'() {
    closeSheet();
    state.tab = 'profil'; state.profSec = 'moi'; save('profSec', 'moi');
    rerender(false);
    setTimeout(() => $('#reg-name')?.focus(), 300);
  },
  'reset-all'() {
    if (!confirm('Tout effacer ? Votre progression, votre profil et vos réglages seront supprimés de cet iPhone.')) return;
    if (!confirm('Vraiment ? Cette action est définitive (sauf si vous avez une sauvegarde).')) return;
    Object.keys(localStorage).filter(k => k.startsWith('zhongwen_')).forEach(k => localStorage.removeItem(k));
    toast('Tout a été réinitialisé.');
    setTimeout(() => location.reload(), 600);
  },
};

// Curseur de vitesse et choix de la voix
export function onSettingInput(el) {
  if (el.dataset.input === 'voice') { setVoice(el.value); reglagesActions['voice-test'](); return; }
  if (el.dataset.input !== 'rate') return;
  settings.rate = Number(el.value);
  document.getElementById('rate-label').textContent = `${Math.round(settings.rate * 100)} %`;
  el.style.setProperty('--fill', `${Math.round(((settings.rate - 0.4) / 0.7) * 100)}%`);
  saveSettings();
}
