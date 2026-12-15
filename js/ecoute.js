// Écoute seule : une liste de mots ou de phrases lue à la suite, la ligne lue mise en avant.
// Mode voiture : une pause après chaque phrase pour la répéter, et la lecture en boucle.
import { icon, speakAll, settings, saveSettings } from './core.js';
import { tx } from './i18n.js';

// Chaque écran déclare ce qu'il fait écouter : { texts, row: index de la ligne affichée pour chaque texte, rows: sélecteur des lignes }
// data-id="genre:valeur" : la valeur (ex. l'unité ou la situation) est passée à la source
const SOURCES = {};
export const listenSource = (id, fn) => { SOURCES[id] = fn; };

export const listenHTML = (id, label) => `
  <div class="listen-bar">
    <button class="btn ghost wide listen-all" data-act="listen" data-id="${id}" data-label="${label}">${icon('sound')}<span>${label}</span></button>
    <div class="listen-opts">
      <button class="chip ${settings.listenPause ? 'on' : ''}" data-act="listen-opt" data-k="listenPause" aria-pressed="${!!settings.listenPause}">${tx('Pause pour répéter')}</button>
      <button class="chip ${settings.listenLoop ? 'on' : ''}" data-act="listen-opt" data-k="listenLoop" aria-pressed="${!!settings.listenLoop}">${tx('En boucle')}</button>
    </div>
  </div>`;

// Le temps de répéter : environ ce qu'a duré la phrase, plus une marge
export const repeatGap = text => 1200 + [...text].length * 450 / (settings.rate || 0.75);

let playing = null; // bouton de la lecture en cours
function stop() {
  if (!playing) return;
  const el = playing; playing = null;
  el.classList.remove('on'); el.querySelector('span').textContent = el.dataset.label;
  document.querySelectorAll('.speaking').forEach(r => r.classList.remove('speaking'));
}

export const ecouteActions = {
  listen(el) {
    if (playing === el) { speakAll([]); stop(); return; }
    stop();
    const [kind, arg] = el.dataset.id.split(':');
    const src = SOURCES[kind]?.(arg);
    if (!src?.texts.length) return;
    const rows = src.rows ? document.querySelectorAll(src.rows) : [];
    playing = el; el.classList.add('on'); el.querySelector('span').textContent = tx('Arrêter l’écoute');
    speakAll(src.texts, i => {
      if (i < 0) return playing === el && stop();
      rows.forEach((r, k) => r.classList.toggle('speaking', k === src.row?.[i]));
      rows[src.row?.[i]]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, { gap: settings.listenPause ? repeatGap : null, loop: !!settings.listenLoop });
  },
  'listen-opt'(el) {
    settings[el.dataset.k] = !settings[el.dataset.k]; saveSettings();
    el.classList.toggle('on', settings[el.dataset.k]); el.setAttribute('aria-pressed', settings[el.dataset.k]);
    // La lecture en cours repart avec la nouvelle option
    const cur = playing;
    if (cur) { speakAll([]); stop(); ecouteActions.listen(cur); }
  },
};
