// Réglages : un sommaire (profil + une tuile par catégorie), chaque catégorie sur sa propre page.
import { $, esc, settings, saveSettings, openSheet, closeSheet, icon, hz, toast, rerender, load, save, state, chineseVoices, currentVoice, setVoice, speakDevice, art, sayBtn, pinyinHTML } from '../core.js';
import { WORDS, LESSONS, STORIES, FEUILLETON } from '../data.js';
import { reportCount } from './report.js';
import { profile, avatarHTML, gradeOf, levelInfo, DIFFICULTIES, openShop, currentFrame } from '../game.js';
import { tx, LANGS, lang, lower, locale } from '../i18n.js';
import { compteHTML } from './profil.js';
import { aidePage } from './aide.js';
import { confidentialitePage } from './confidentialite.js';
import { installButton } from './tons.js';
import { cloudActive } from './compte.js';
import { rappelPossible, rappelHeure, rappelJours, rappelActiver, rappelCouper, rappelEssai } from '../rappel.js';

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
      <span class="set-text"><b>${tx('Pas encore inscrit')}</b><small>${tx('Inscrivez-vous au registre impérial dans l’onglet Profil')}</small></span>
      ${icon('play')}</button>`;
  }
  const gr = gradeOf(levelInfo().lv);
  return `<button class="set-profile" data-act="open-carte">
    ${avatarHTML(p.avatar, { grade: true, frame: currentFrame() })}
    <span class="set-text"><b>${esc(p.name)}</b><small><span class="hz">${hz(gr.hz)}</span> ${gr.fr} · ${tx('niveau {n}', { n: levelInfo().lv })}</small></span>
    ${icon('play')}</button>`;
}

// La langue de l'app : sa propre page, nommée dans les quatre langues pour qu'on la trouve toujours.
// Chaque langue est présentée dans sa propre langue, avec son nom en chinois.
const LANG_CARDS = {
  fr: ['法', '法语', 'fǎyǔ', 'Apprendre le chinois en français'],
  en: ['英', '英语', 'yīngyǔ', 'Learn Chinese in English'],
  es: ['西', '西班牙语', 'xībānyáyǔ', 'Aprende chino en español'],
  de: ['德', '德语', 'déyǔ', 'Chinesisch auf Deutsch lernen'],
};
function langPage() {
  return `
    <nav class="set-menu" aria-label="Langue · Language · Idioma · Sprache">${LANGS.map(l => {
      const [seal, zh, py, line] = LANG_CARDS[l.id], on = l.id === lang;
      return `
      <button class="set-entry ${on ? 'on' : ''}" data-act="set-lang" data-lang="${l.id}" lang="${l.id}" aria-pressed="${on}">
        <span class="set-seal" aria-hidden="true">${hz(seal)}</span>
        <span class="set-text"><b>${l.name}</b><small><span class="hz" lang="zh">${hz(zh)}</span> ${py} · ${line}</small></span>
        ${icon(on ? 'check' : 'play')}
      </button>`;
    }).join('')}
    </nav>
    <p class="muted small set-note">${tx('L’app redémarre dans la langue choisie. Votre progression est gardée.')}</p>`;
}

function voicePicker() {
  const voices = chineseVoices();
  if (!voices.length) return `<p class="muted small">${tx('Aucune voix chinoise trouvée sur cet appareil (ou chargement en cours).')}</p>`;
  const cur = currentVoice();
  const label = v => {
    const q = /premium/i.test(v.name) ? ' ★ Premium' : /enhanced|amélior|optimis/i.test(v.name) ? tx(' ★ Améliorée') : '';
    return `${v.name.replace(/\s*\((premium|enhanced|améliorée|optimisée)\)/i, '')}${q} · ${v.lang}`;
  };
  return `<select class="voice-select" data-input="voice" aria-label="${tx('Voix de l’iPhone')}">${voices.map(v =>
    `<option value="${esc(v.voiceURI)}" ${cur && cur.voiceURI === v.voiceURI ? 'selected' : ''}>${esc(label(v))}</option>`).join('')}</select>`;
}

// Aperçu en direct : la même phrase suit la taille du texte, l'écriture et les couleurs des tons
function previewHTML() {
  const py = 'wo3 xue2 zhong1 wen2';
  return `
    <div class="set-preview" aria-label="${tx('Aperçu de l’affichage')}">
      <span class="set-preview-tag">${tx('Aperçu')}</span>
      <div class="set-preview-zh"><span class="hz">${hz('我学中文', py)}</span></div>
      <div class="set-preview-py">${pinyinHTML(py)} ${sayBtn('我学中文')}</div>
      <p class="set-preview-fr">${tx('« J’apprends le chinois. »')}</p>
    </div>`;
}

const THEMES = { auto: tx('Auto'), light: tx('Clair'), dark: tx('Sombre') };
const SIZES = { auto: tx('Comme l’iPhone'), 1: tx('Normale'), 1.1: tx('Grande'), 1.2: tx('Très grande') };

/* ---------- Les catégories : chacune a sa page ---------- */

const CATS = [
  {
    id: 'langue', seal: '语', ico: 'salut', title: 'Langue · Language · Idioma · Sprache',
    sum: () => LANGS.find(l => l.id === lang).name,
    page: langPage,
  },
  {
    id: 'son', seal: '音', ico: 'son', title: tx('Son'),
    sum: () => {
      const on = [['human', tx('voix humaine')], ['sfx', tx('sons du jeu')], ['autoplay', tx('lecture auto')], ['musique', tx('musique')], ['ambiance', tx('ambiance')], ['haptics', tx('vibrations')]].filter(([k]) => settings[k] !== false).map(([, l]) => l);
      return on.length ? on.join(' · ').replace(/^./, c => c.toUpperCase()) : tx('Tout est coupé');
    },
    rows: () => row(tx('Voix humaine'), tx('Plus de 500 mots prononcés par de vrais locuteurs natifs'), toggle('human', tx('Voix humaine')),
        `<button class="btn small ghost" data-act="say" data-say="谢谢">${icon('sound')} ${tx('Écouter « 谢谢 »')}</button>`)
      + row(tx('Sons du jeu'), tx('Petites mélodies sur les bonnes réponses, musiques de victoire chinoises (guzheng, flûte, gong) pour les réussites'), toggle('sfx', tx('Sons du jeu')))
      + row(tx('Lecture automatique'), tx('Prononcer le mot en retournant une carte, en ouvrant une fiche ou après une réponse'), toggle('autoplay', tx('Lecture automatique')))
      + row(tx('Musique d’ambiance'), tx('Une musique douce, très bas pendant les leçons, plus présente au jardin et au village'), toggle('musique', tx('Musique d’ambiance')),
        `<button class="btn small ghost" data-act="shop-open" data-rayon="musiques">${art('musique')} ${tx('Choisir la musique')}</button>`)
      + row(tx('Sons d’ambiance'), tx('Au jardin et au village : oiseaux, ruisseau, grillons la nuit, bruits de la rue, pluie'), toggle('ambiance', tx('Sons d’ambiance')))
      + row(tx('Vibrations'), tx('Sur Android uniquement : l’iPhone ne permet pas aux sites de vibrer'), toggle('haptics', tx('Vibrations'))),
  },
  {
    id: 'voix', seal: '声', ico: 'musique', title: tx('Voix et vitesse'),
    sum: () => {
      const v = currentVoice();
      return `${tx('Vitesse {n} %', { n: Math.round(settings.rate * 100) })} · ${v ? esc(v.name.replace(/\s*\(.*\)/, '')) : tx('voix de l’appareil')}`;
    },
    rows: () => row(`${tx('Vitesse')} <span class="set-val" id="rate-label">${Math.round(settings.rate * 100)} %</span>`, tx('Pour toutes les voix (75 % = vitesse normale) ; « Lentement » ralentit encore'), '',
        `<div class="rate-row"><span class="rate-ic" aria-hidden="true">${art('tortue')}</span>
          <input type="range" min="0.4" max="1.1" step="0.05" value="${settings.rate}" data-input="rate" aria-label="${tx('Vitesse de la voix')}" style="--fill:${Math.round(((settings.rate - 0.4) / 0.7) * 100)}%">
          <span class="rate-ic" aria-hidden="true">${art('cheval')}</span></div>`)
      + row(tx('Voix de l’iPhone'), tx('En secours, pour les rares textes sans enregistrement'), '',
        `${voicePicker()}
        <button class="btn small ghost" data-act="voice-test">${icon('sound')} ${tx('Tester une phrase')}</button>
        <details class="voice-help">
          <summary class="small">${tx('Voix trop robotique ? Installez une voix « Premium » (gratuit)')}</summary>
          <ol class="small">
            <li>${tx('Ouvrez <b>Réglages</b> › <b>Accessibilité</b> › <b>Contenu énoncé</b> › <b>Voix</b>.')}</li>
            <li>${tx('Touchez <b>Chinois (Chine continentale)</b>.')}</li>
            <li>${tx('Choisissez une voix <b>Premium</b> ou <b>Améliorée</b> (ex. Lilian ou Yu-shu) et téléchargez-la.')}</li>
            <li>${tx('Revenez ici et sélectionnez-la dans la liste.')}</li>
          </ol>
        </details>`),
  },
  {
    id: 'affichage', seal: '观', ico: 'palette', title: tx('Affichage'),
    sum: () => `${THEMES[settings.theme] || tx('Auto')} · ${{ auto: tx('texte comme l’iPhone'), 1.1: tx('grand texte'), 1.2: tx('très grand texte') }[settings.zoom] || tx('texte normal')} · ${settings.trad ? tx('traditionnel') : tx('simplifié')}`,
    rows: () => `<div class="set-row">${previewHTML()}</div>`
      + row(tx('Apparence'), '', '', picks('theme', ['auto', 'light', 'dark'], v => `<span class="sw sw-${v}" aria-hidden="true"><i></i></span><span>${THEMES[v]}</span>`, 'three'))
      + row(tx('Taille du texte'), tx('« Comme l’iPhone » suit la taille choisie dans Réglages › Luminosité et affichage › Taille du texte'), '', picks('zoom', ['auto', 1, 1.1, 1.2], v => `<span class="sz" style="--k:${v === 'auto' ? 1 : v}" aria-hidden="true">${hz('字')}</span><span>${SIZES[v]}</span>`, 'two'))
      + row(tx('Taille des caractères chinois'), tx('Seulement les caractères, sans tout agrandir'), '', picks('hzScale', [1, 1.15, 1.3], v => `<span class="sz" style="--k:${v}" aria-hidden="true">${hz('汉')}</span><span>${SIZES[v === 1 ? 1 : v === 1.15 ? 1.1 : 1.2]}</span>`, 'three'))
      + row(tx('Couleurs des tons'), `${tx('Colore le pinyin et les caractères :')} <span class="t1">${tx('1er')}</span> · <span class="t2">${tx('2e')}</span> · <span class="t3">${tx('3e')}</span> · <span class="t4">${tx('4e')}</span> · <span class="t5">${tx('neutre')}</span>`, toggle('colors', tx('Couleurs des tons')))
      + row(tx('Écriture'), tx('Simplifiée : Chine continentale · Traditionnelle : Taïwan, Hong Kong'), '',
        picks('trad', [false, true], v => `<span class="sz script" aria-hidden="true">${v ? '說話' : '说话'}</span><span>${v ? tx('Traditionnelle') : tx('Simplifiée')}</span>`, 'two'))
      + row(tx('Animations du jardin et du village'), tx('Coupées : un décor calme, sans passants ni oiseaux de passage, et moins de batterie'), toggle('anims', tx('Animations du jardin et du village')))
      + row(tx('Couleurs de l’app'), tx('Débloquez de nouvelles couleurs dans la boutique'), `<button class="btn small ghost" data-act="settings-shop">${tx('Boutique')}</button>`),
  },
  {
    id: 'apprentissage', seal: '学', ico: 'cible', title: tx('Apprentissage'),
    sum: () => {
      const d = DIFFICULTIES.find(x => x.id === load('diff', 'normal'));
      return `${tx('{n} réponses par jour', { n: settings.goal })} · ${tx('{n} mots nouveaux', { n: settings.newPerDay })}${d ? ` · ${lower(d.name)}` : ''}`;
    },
    rows: () => {
      const diff = load('diff', 'normal');
      return row(tx('Objectif du jour'), tx('Réponses par jour pour prolonger votre série'), '', choice('goal', [10, 20, 30, 50], v => `${v}`))
        + row(tx('Nouveaux mots par jour'), tx('Ajoutés aux révisions du jour'), '', choice('newPerDay', [5, 10, 15, 20], v => `${v}`))
        + rappelRow()
        + row(tx('Difficulté de l’entraînement'), tx('Onglet S’exercer › Entraînement'), '', `<div class="seg compact">${DIFFICULTIES.map(d =>
          `<button class="${diff === d.id ? 'on' : ''}" data-act="set-diff" data-id="${d.id}">${d.name}</button>`).join('')}</div>`);
    },
  },
  {
    // Le compte (sauvegarde en ligne, autre appareil) et la sauvegarde en fichier
    id: 'compte', seal: '账', ico: 'envoyer', title: tx('Compte'),
    sum: () => (cloudActive() ? tx('Sauvegarde en ligne active · autre appareil · fichier de sauvegarde') : tx('Sauvegarde en ligne, autre appareil, fichier de sauvegarde')),
    page: () => `<div class="set-compte">${compteHTML()}</div>`,
  },
  {
    id: 'donnees', seal: '存', ico: 'coffre', title: tx('Mes données'),
    sum: () => `${tx('erreurs et pannes')}${reportCount() ? ` (${reportCount()})` : ''} · ${tx('réinitialisation')}`,
    rows: () => row(`${tx('Erreurs et pannes')} <span class="set-val">${reportCount()}</span>`, tx('Ce que vous avez signalé et les pannes notées par l’app, à envoyer'), `<button class="btn small ghost" data-act="open-reports">${tx('Voir')}</button>`)
      + row(tx('Tout réinitialiser'), tx('Efface la progression, le profil et les réglages de cet iPhone. Pour ce qui est en ligne, passez d’abord par Confidentialité.'), `<button class="btn small danger" data-act="reset-all">${tx('Réinitialiser')}</button>`),
  },
  {
    id: 'confidentialite', seal: '私', ico: 'lettre', title: tx('Confidentialité'),
    sum: () => tx('Ce que l’app garde, où, et comment l’effacer'),
    page: confidentialitePage,
  },
  {
    id: 'aide', seal: '助', ico: 'question', title: tx('Aide'),
    sum: () => tx('Un problème ? Son, micro, compte, rappel, lenteur…'),
    page: aidePage,
  },
  {
    id: 'apropos', seal: '关', ico: 'rouleau', title: tx('À propos'),
    sum: () => tx('Installation, crédits'),
    rows: () => `<div class="set-row set-about"><img src="icons/logo.svg" alt="" width="52" height="52"><div class="set-text"><b>${tx('Zhōngwén')}</b><small>${tx('Apprendre le mandarin · {m} mots, {u} unités, {h} histoires', { m: WORDS.length.toLocaleString(locale), u: LESSONS.length, h: STORIES.length + FEUILLETON.length })}</small></div></div>`
      + (window.installation ? row(tx('Installer l’app'), tx('Une icône sur votre écran d’accueil, et l’app en plein écran.'), installButton())
        : /Android/.test(navigator.userAgent) ? row(tx('Installer l’app'), tx('Dans le menu ⋮ du navigateur : « Installer l’application » ou « Ajouter à l’écran d’accueil »'), '')
        : row(tx('Installer sur l’iPhone'), tx('Dans Safari : Partager › « Sur l’écran d’accueil »'), ''))
      + row(tx('Crédits'), tx('Enregistrements : Yue Tan et Chen Wang, projet libre audio-cmn (CC BY-SA). Voix naturelle des phrases : Kokoro, de hexgrad (Apache 2.0). Tracés des caractères : Hanzi Writer (MIT) et Make Me a Hanzi (licence Arphic).') + ' ' + tx('Musique, notes retouchées : guzheng de Pufermufin (CC0), erhu de Zehao Wang et Jingru Li (CC BY 4.0), dizi de Hsien Han Ng, Yi Xian Tan, Teck Seng Ng et Jer-Ming Chen (CC BY 4.0) ; autres instruments : Fluid R3, © 2000-2008 Frank Wen (MIT).'), ''),
  },
];

let current = null; // catégorie ouverte (null : le sommaire)

// Le sommaire : le profil, puis une tuile par catégorie avec un résumé des choix actuels
function summaryHTML() {
  return `
    <header class="set-hero">
      <span class="set-hero-sun" aria-hidden="true"></span>
      <span class="set-hero-seal" aria-hidden="true">${hz('设置')}</span>
      <h2>${tx('Réglages')}</h2>
      <p>${tx('Le son, l’affichage et votre rythme, à votre goût.')}</p>
    </header>
    ${profileRow()}
    <nav class="set-menu" aria-label="${tx('Catégories de réglages')}">${CATS.map(c => `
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
      <button class="ghost-x" data-act="set-back" aria-label="${tx('Retour aux réglages')}">${icon('back')}</button>
      <span class="set-seal" aria-hidden="true">${hz(c.seal)}</span>
      <div><small class="muted">${tx('Réglages')}</small><h2>${c.title}</h2></div>
    </header>
    ${c.page ? c.page() : `<div class="set-card">${c.rows()}</div>`}`;
}

function settingsHTML() {
  const c = CATS.find(x => x.id === current);
  return `<div class="settings ${c ? 'set-page' : ''}">${c ? pageHTML(c) : summaryHTML()}</div>`;
}

// Ouvre les réglages sur le sommaire, ou directement sur une catégorie
export function openSettings(cat = null) { current = cat; openSheet(settingsHTML()); }

// Rappel quotidien : une notification à l'heure choisie, les jours où l'app n'a pas été ouverte
function rappelRow() {
  if (!rappelPossible()) return row(tx('Rappel quotidien'), /iPhone|iPad/.test(navigator.userAgent) ? tx('Sur iPhone : ajoutez l’app à l’écran d’accueil (Partager › Sur l’écran d’accueil), puis ouvrez-la depuis son icône.') : tx('Pas disponible sur ce navigateur.'));
  const h = rappelHeure(), j = rappelJours();
  // Le lundi d'abord ; 7 janvier 2024 = un dimanche
  const day = (d, weekday) => new Intl.DateTimeFormat(locale, { weekday }).format(new Date(2024, 0, 7 + d));
  return row(tx('Rappel quotidien'), tx('Une notification avec un mot à revoir, si l’objectif du jour n’est pas encore atteint'), '',
    `<select class="voice-select rappel-h" data-input="rappel-h" aria-label="${tx('Heure du rappel')}">${[null, ...Array.from({ length: 24 }, (_, i) => i)].map(v =>
      `<option value="${v ?? ''}" ${h === v ? 'selected' : ''}>${v === null ? tx('Non') : tx('{h} h', { h: v })}</option>`).join('')}</select>`
    + (h === null ? '' : `<div class="seg compact rappel-jours" role="group" aria-label="${tx('Jours du rappel')}">${[1, 2, 3, 4, 5, 6, 0].map(d =>
      `<button class="${j >> d & 1 ? 'on' : ''}" data-act="rappel-jour" data-d="${d}" aria-pressed="${!!(j >> d & 1)}" aria-label="${day(d, 'long')}">${day(d, 'narrow')}</button>`).join('')}</div>
      <button class="link rappel-essai" data-act="rappel-essai">${tx('Essayer : recevoir le rappel maintenant')}</button>`));
}

// Vrai si c'est fait ; le résultat s'affiche dans tous les cas
async function reglerRappel(h, j = rappelJours()) {
  try {
    if (h === null) { await rappelCouper(); save('rappelNon', true); } else await rappelActiver(h, j);
    toast(h === null ? tx('Rappel désactivé.') : j === 127 ? tx('Rappel chaque jour à {h} h.', { h }) : tx('Rappel à {h} h les jours choisis.', { h }));
    return true;
  } catch (e) {
    toast(e?.message === 'refus' ? tx('Notifications refusées : autorisez-les dans les réglages du téléphone.') : tx('Pas de connexion : réessayez dans un moment.'));
    return false;
  }
}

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
  async 'set-lang'(el) {
    if (el.dataset.lang === lang) return;
    // Sans connexion, la nouvelle langue n'est peut-être pas sur le téléphone : on la charge avant de relancer
    if (el.dataset.lang !== 'fr') {
      try { await Promise.all(['', '-contenu', '-culture', '-cours', '-exemples'].map(s => import(`../i18n/${el.dataset.lang}${s}.js`))); } catch { toast(tx('Connectez-vous pour changer de langue.')); return; }
    }
    settings.lang = el.dataset.lang;
    saveSettings();
    location.reload(); // l'app redémarre dans la nouvelle langue
  },
  async 'rappel-essai'() {
    try { await rappelEssai(); toast(tx('Envoyé : la notification arrive dans quelques secondes.')); } catch (e) {
      toast(e?.message === 'attendre' ? tx('Attendez une minute entre deux essais.') : e?.message === 'envoi' ? tx('Le téléphone a refusé la notification : choisissez de nouveau une heure.') : tx('Pas de connexion : réessayez dans un moment.'));
    }
  },
  async 'set-rappel'(el) {
    await reglerRappel(el.dataset.h === '' ? null : Number(el.dataset.h), el.dataset.j ? Number(el.dataset.j) : rappelJours());
    refresh();
  },
  // Carte de fin de séance (views/serie.js) : une heure, ou « Non merci »
  async 'rappel-offre'(el) {
    if (el.dataset.h === '') save('rappelNon', true);
    else if (!(await reglerRappel(Number(el.dataset.h)))) return;
    el.closest('.rappel-offre').remove();
  },
  // Un jour de plus ou de moins (il en reste toujours au moins un)
  'rappel-jour'(el) {
    const j = rappelJours() ^ (1 << Number(el.dataset.d));
    if (!j) return;
    const b = document.createElement('button');
    b.dataset.h = rappelHeure(); b.dataset.j = j;
    reglagesActions['set-rappel'](b);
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
    if (!confirm(tx('Tout effacer ? Votre progression, votre profil et vos réglages seront supprimés de cet iPhone.'))) return;
    if (!confirm(tx('Vraiment ? Cette action est définitive (sauf si vous avez une sauvegarde).'))) return;
    Object.keys(localStorage).filter(k => k.includes('zhongwen')).forEach(k => localStorage.removeItem(k));
    toast(tx('Tout a été réinitialisé.'));
    setTimeout(() => location.reload(), 600);
  },
};

// Curseur de vitesse et choix de la voix
export function onSettingInput(el) {
  if (el.dataset.input === 'voice') { setVoice(el.value); reglagesActions['voice-test'](); return; }
  if (el.dataset.input === 'rappel-h') { const b = document.createElement('button'); b.dataset.h = el.value; reglagesActions['set-rappel'](b); return; }
  if (el.dataset.input !== 'rate') return;
  settings.rate = Number(el.value);
  document.getElementById('rate-label').textContent = `${Math.round(settings.rate * 100)} %`;
  el.style.setProperty('--fill', `${Math.round(((settings.rate - 0.4) / 0.7) * 100)}%`);
  saveSettings();
}
