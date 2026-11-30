import { $, esc, settings, saveSettings, openSheet, icon, rerender, chineseVoices, currentVoice, setVoice, speak } from '../core.js';

const choice = (key, values, fmt = v => v) => `
  <div class="seg compact">${values.map(v =>
    `<button class="${settings[key] === v ? 'on' : ''}" data-act="set" data-key="${key}" data-value="${v}">${fmt(v)}</button>`).join('')}
  </div>`;

function settingsHTML() {
  return `
    <div class="settings">
      <h2>${icon('gear')} Réglages</h2>

      <div class="setting">
        <div class="setting-head"><b>Voix humaine</b>
          <button class="switch ${settings.human ? 'on' : ''}" data-act="toggle" data-key="human" role="switch" aria-checked="${settings.human}" aria-label="Voix humaine"><i></i></button>
        </div>
        <p class="muted small">Près de 400 mots sont prononcés par de vrais locuteurs natifs. Les phrases et les autres mots utilisent la voix de l’iPhone ci-dessous.</p>
        <button class="btn small ghost" data-act="say" data-say="谢谢">${icon('sound')} Écouter « 谢谢 »</button>
      </div>

      <div class="setting">
        <div class="setting-head"><b>Voix de l’iPhone</b></div>
        ${voicePicker()}
        <button class="btn small ghost" data-act="voice-test">${icon('sound')} Tester une phrase</button>
        <details class="voice-help">
          <summary class="small">La voix est trop robotique ? Installez une voix « Premium » (gratuit)</summary>
          <ol class="small">
            <li>Ouvrez <b>Réglages</b> › <b>Accessibilité</b> › <b>Contenu énoncé</b> › <b>Voix</b>.</li>
            <li>Touchez <b>Chinois (Chine continentale)</b>.</li>
            <li>Choisissez une voix marquée <b>Premium</b> ou <b>Améliorée</b> (par exemple Lilian ou Yu-shu) et touchez le bouton de téléchargement.</li>
            <li>Revenez ici et sélectionnez-la dans la liste ci-dessus.</li>
          </ol>
        </details>
      </div>

      <div class="setting">
        <div class="setting-head"><b>Vitesse de la voix</b><span class="muted small" id="rate-label">${Math.round(settings.rate * 100)} %</span></div>
        <div class="rate-row">
          <span class="small muted">Lente</span>
          <input type="range" min="0.4" max="1.1" step="0.05" value="${settings.rate}" data-input="rate" aria-label="Vitesse de la voix">
          <span class="small muted">Normale</span>
        </div>
        <button class="btn small ghost" data-act="say" data-say="你好，我是你的中文老师。">${icon('sound')} Tester</button>
      </div>

      <div class="setting">
        <div class="setting-head"><b>Couleurs des tons</b>
          <button class="switch ${settings.colors ? 'on' : ''}" data-act="toggle" data-key="colors" role="switch" aria-checked="${settings.colors}" aria-label="Couleurs des tons"><i></i></button>
        </div>
        <p class="muted small">Colore le pinyin et les caractères selon le ton :
          <span class="t1">1er</span> · <span class="t2">2e</span> · <span class="t3">3e</span> · <span class="t4">4e</span> · <span class="t5">neutre</span>.</p>
      </div>

      <div class="setting">
        <div class="setting-head"><b>Écriture</b></div>
        ${choice('trad', [false, true], v => (v ? 'Traditionnelle' : 'Simplifiée'))}
        <p class="muted small">Simplifiée : Chine continentale (说话). Traditionnelle : Taïwan, Hong Kong (說話).</p>
      </div>

      <div class="setting">
        <div class="setting-head"><b>Objectif du jour</b></div>
        ${choice('goal', [10, 20, 30, 50], v => `${v}`)}
        <p class="muted small">Nombre de réponses par jour (cartes, quiz, exercices) pour prolonger votre série.</p>
      </div>

      <div class="setting">
        <div class="setting-head"><b>Nouveaux mots par jour</b></div>
        ${choice('newPerDay', [5, 10, 15, 20], v => `${v}`)}
        <p class="muted small">Ajoutés aux révisions du jour, dans l’ordre des leçons.</p>
      </div>

      <p class="credits small muted">Enregistrements : Yue Tan et Chen Wang, projet libre audio-cmn (licence CC BY-SA). Tracés des caractères : Hanzi Writer (MIT) et Make Me a Hanzi (licence Arphic).</p>
    </div>`;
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
  return Number(v);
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
    settings[el.dataset.key] = !settings[el.dataset.key];
    saveSettings();
    refresh();
  },
};

// Curseur de vitesse (événement « input »)
export function onSettingInput(el) {
  if (el.dataset.input === 'voice') { setVoice(el.value); reglagesActions['voice-test'](); return; }
  if (el.dataset.input !== 'rate') return;
  settings.rate = Number(el.value);
  document.getElementById('rate-label').textContent = `${Math.round(settings.rate * 100)} %`;
  saveSettings();
}

