// Réglages, organisés en groupes : profil, son, affichage, apprentissage, données, à propos.
import { $, esc, settings, saveSettings, openSheet, closeSheet, icon, hz, toast, rerender, load, save, state, chineseVoices, currentVoice, setVoice, speak, art } from '../core.js';
import { reportCount } from './report.js';
import { profile, avatarHTML, gradeOf, levelInfo, DIFFICULTIES, setShopTab, openShop } from '../game.js';

const choice = (key, values, fmt = v => v) => `
  <div class="seg compact">${values.map(v =>
    `<button class="${settings[key] === v ? 'on' : ''}" data-act="set" data-key="${key}" data-value="${v}">${fmt(v)}</button>`).join('')}
  </div>`;

const toggle = (key, label) =>
  `<button class="switch ${settings[key] !== false ? 'on' : ''}" data-act="toggle" data-key="${key}" role="switch" aria-checked="${settings[key] !== false}" aria-label="${label}"><i></i></button>`;

const group = (ico, title, rows) => `
  <section class="set-group">
    <h3 class="set-title"><span class="set-ico">${art(ico)}</span>${title}</h3>
    <div class="set-card">${rows}</div>
  </section>`;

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
    ${avatarHTML(p.avatar, { grade: true })}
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

function settingsHTML() {
  const diff = load('diff', 'normal');
  return `
    <div class="settings">
      <h2>${icon('gear')} Réglages <span class="hz-inline">${hz('设置')}</span></h2>

      ${profileRow()}

      ${group('son', 'Son et voix',
        row('Voix humaine', 'Près de 400 mots prononcés par de vrais locuteurs natifs', toggle('human', 'Voix humaine'),
          `<button class="btn small ghost" data-act="say" data-say="谢谢">${icon('sound')} Écouter « 谢谢 »</button>`)
        + row('Sons du jeu', 'Petites mélodies sur les bonnes réponses, gong et pétards pour les réussites', toggle('sfx', 'Sons du jeu'))
        + row('Vibrations', 'Sur Android uniquement : l’iPhone ne permet pas aux sites de vibrer', toggle('haptics', 'Vibrations'))
        + row('Lecture automatique', 'Prononcer le mot en retournant une carte, en ouvrant une fiche ou après une réponse', toggle('autoplay', 'Lecture automatique'))
        + row(`Vitesse <span class="muted small" id="rate-label">${Math.round(settings.rate * 100)} %</span>`, 'Pour la voix de l’iPhone ; « Lentement » ralentit aussi les enregistrements', '',
          `<div class="rate-row"><span class="small muted">Lente</span>
            <input type="range" min="0.4" max="1.1" step="0.05" value="${settings.rate}" data-input="rate" aria-label="Vitesse de la voix">
            <span class="small muted">Normale</span></div>`)
        + row('Voix de l’iPhone', 'Pour les phrases et les mots sans enregistrement', '',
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
          </details>`))}

      ${group('palette', 'Affichage',
        row('Apparence', '', '', choice('theme', ['auto', 'light', 'dark'], v => ({ auto: 'Auto', light: 'Clair', dark: 'Sombre' }[v])))
        + row('Taille du texte', '', '', choice('zoom', [1, 1.1, 1.2], v => ({ 1: 'Normale', 1.1: 'Grande', 1.2: 'Très grande' }[v])))
        + row('Couleurs des tons', `Colore le pinyin et les caractères : <span class="t1">1er</span> · <span class="t2">2e</span> · <span class="t3">3e</span> · <span class="t4">4e</span> · <span class="t5">neutre</span>`, toggle('colors', 'Couleurs des tons'))
        + row('Écriture', 'Simplifiée : Chine continentale (说话) · Traditionnelle : Taïwan, Hong Kong (說話)', '',
          choice('trad', [false, true], v => (v ? 'Traditionnelle' : 'Simplifiée')))
        + row('Couleurs de l’app', 'Débloquez de nouvelles couleurs dans la boutique', `<button class="btn small ghost" data-act="settings-shop">Boutique</button>`))}

      ${group('cible', 'Apprentissage',
        row('Objectif du jour', 'Réponses par jour pour prolonger votre série', '', choice('goal', [10, 20, 30, 50], v => `${v}`))
        + row('Nouveaux mots par jour', 'Ajoutés aux révisions du jour', '', choice('newPerDay', [5, 10, 15, 20], v => `${v}`))
        + row('Difficulté des quiz par défaut', '', '', `<div class="seg compact">${DIFFICULTIES.map(d =>
          `<button class="${diff === d.id ? 'on' : ''}" data-act="set-diff" data-id="${d.id}">${d.name}</button>`).join('')}</div>`))}

      ${group('coffre', 'Mes données',
        row('Sauvegarder ma progression', 'Une copie dans un fichier, à garder en lieu sûr', `<button class="btn small" data-act="backup-export">Sauvegarder</button>`)
        + row('Restaurer une sauvegarde', 'Remplace la progression actuelle', `<label class="btn small ghost file-btn">Restaurer<input type="file" accept="application/json,.json" data-input="import" hidden></label>`)
        + row(`Erreurs signalées <span class="muted small">${reportCount()}</span>`, 'La liste des erreurs que vous avez notées, à partager', `<button class="btn small ghost" data-act="open-reports">Voir</button>`)
        + row('Tout réinitialiser', 'Efface la progression, le profil et les réglages de cet iPhone', `<button class="btn small danger" data-act="reset-all">Réinitialiser</button>`))}

      ${group('ℹ️', 'À propos',
        row('Zhōngwén', 'Apprendre le mandarin depuis le français · 352 mots, 16 leçons, 8 histoires, 4 mini-jeux · version du 30 novembre (carte et fêtes)', '')
        + row('Installer sur l’iPhone', 'Dans Safari : Partager › « Sur l’écran d’accueil »', '')
        + row('Crédits', 'Enregistrements : Yue Tan et Chen Wang, projet libre audio-cmn (CC BY-SA). Tracés des caractères : Hanzi Writer (MIT) et Make Me a Hanzi (licence Arphic).', ''))}
    </div>`;
}

export function openSettings() { openSheet(settingsHTML()); }

// Redessine le panneau sans perdre la position de défilement
function refresh() {
  const y = $('.sheet-panel').scrollTop;
  openSettings();
  $('.sheet-panel').scrollTop = y;
  rerender();
}

function parse(v) {
  if (v === 'true') return true;
  if (v === 'false') return false;
  return Number.isNaN(Number(v)) ? v : Number(v);
}

export const reglagesActions = {
  settings() { openSettings(); },
  'voice-test'() { speak('你好，我是你的中文老师。今天我们一起学习汉语吧！'); },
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
  'settings-shop'() { setShopTab('skins'); openShop(); },
  'settings-register'() {
    closeSheet();
    state.tab = 'profil'; save('tab', 'profil'); state.profSec = 'moi'; save('profSec', 'moi');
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
  saveSettings();
}
