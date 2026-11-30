// Mode « S'enregistrer » : on s'écoute après le modèle et on juge soi-même.
import { $, icon, speakThen, toast, rerender } from '../core.js';
import { startRecording, stopRecording, playRecording, recordErrorMessage } from '../speech.js';

// État de l'enregistrement en cours (fiche d'un mot ou question de quiz)
export const rec = { word: null, scope: null, recording: false, url: null };

export function resetRec(word, scope) {
  if (rec.word !== word || rec.scope !== scope) Object.assign(rec, { word, scope, recording: false, url: null });
}

export function recordPanelHTML({ selfEval = false, answered = null } = {}) {
  const btn = `<button class="mic-btn ${rec.recording ? 'on' : ''}" data-act="rec-toggle" aria-label="${rec.recording ? 'Arrêter' : 'S’enregistrer'}">${icon(rec.recording ? 'stop' : 'mic')}</button>`;
  let help;
  if (rec.recording) help = 'J’enregistre… prononcez le mot (touchez pour arrêter).';
  else if (!rec.url) help = 'Écoutez le modèle, puis touchez le micro et prononcez le mot.';
  else help = 'Comparez : le modèle, puis votre voix.';
  return `
    <div class="record-panel">
      ${btn}
      <p class="center muted small">${help}</p>
      ${rec.url && !rec.recording ? `
        <div class="row-center">
          <button class="btn small" data-act="rec-compare">${icon('play')} Comparer</button>
          <button class="btn small ghost" data-act="rec-mine">Ma voix seule</button>
        </div>
        ${selfEval ? `
          <p class="center small"><b>Alors, c’était comment ?</b></p>
          <div class="row-center">
            <button class="btn small know ${answered === true ? 'picked' : ''}" data-act="rec-good">${icon('check')} Bien prononcé</button>
            <button class="btn small again ${answered === false ? 'picked' : ''}" data-act="rec-bad">À retravailler</button>
          </div>` : ''}` : ''}
    </div>`;
}

function refresh() {
  if (rec.scope === 'sheet') {
    const zone = $('#speak-zone');
    if (zone) zone.innerHTML = recordPanelHTML();
  } else rerender();
}

export const recordActions = {
  async 'rec-toggle'() {
    if (rec.recording) { stopRecording(); return; }
    try {
      rec.recording = true;
      refresh();
      await startRecording(url => {
        rec.recording = false;
        rec.url = url;
        refresh();
      });
    } catch {
      rec.recording = false;
      refresh();
      toast(recordErrorMessage());
    }
  },
  'rec-compare'() {
    if (!rec.word || !rec.url) return;
    speakThen(rec.word.hanzi, () => playRecording(rec.url));
  },
  'rec-mine'() { if (rec.url) playRecording(rec.url); },
};

