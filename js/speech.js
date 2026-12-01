// Prononciation notée automatiquement, de deux façons :
// - la reconnaissance vocale de l'appareil (elle vérifie le mot entier, avec Internet) ;
// - sinon, l'analyse de la mélodie de la voix (elle vérifie les tons, sans connexion).
import { WORDS } from './data.js';
import { segment, pinyinText, tonesOf } from './pinyin.js';
import { load, save } from './core.js';
import { canAnalyse, recordVoice, stopVoice, analyseTones } from './tons-voix.js';

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = !!Recognition;
export const canPractiseSpeaking = canListen || canAnalyse;
export { canAnalyse, stopVoice };

// La méthode retenue sur cet appareil : 'auto' (reconnaissance) ou 'tons' (mélodie de la voix)
export const speechMethod = () => (canListen && load('voix', 'auto') !== 'tons' ? 'auto' : 'tons');
export const setSpeechMethod = m => save('voix', m);
// La reconnaissance n'est pas disponible ici (par exemple dans l'app installée sur l'iPhone)
export const recognitionUnavailable = err => ['unsupported', 'service-not-allowed', 'network', 'language-not-supported', 'timeout'].includes(err?.message);

/* ---------- Reconnaissance vocale ---------- */

// Pinyin (avec tons) de chaque caractère connu, pour accepter les homophones (他 / 她…)
const charPy = {};
for (const w of WORDS) {
  for (const seg of segment(w.hanzi, w.py)) {
    if ([...seg.hz].length === 1) (charPy[seg.hz] ||= new Set()).add(seg.py.toLowerCase());
  }
  const chars = [...w.hanzi];
  const sylls = pinyinText(w.py).toLowerCase().replace(/'/g, ' ').split(/\s+/);
  if (chars.length === sylls.length) chars.forEach((c, i) => (charPy[c] ||= new Set()).add(sylls[i]));
}

const clean = s => [...s].filter(c => /\p{Script=Han}/u.test(c)).join('');

function samePronunciation(heard, target, targetPy) {
  const h = [...heard];
  const sylls = pinyinText(targetPy).toLowerCase().replace(/'/g, ' ').split(/\s+/);
  if (h.length !== sylls.length) return false;
  return h.every((c, i) => charPy[c]?.has(sylls[i]));
}

// Écoute l'utilisateur et renvoie { ok, heard }
export function listen(target, targetPy) {
  return new Promise((resolve, reject) => {
    if (!Recognition) { reject(new Error('unsupported')); return; }
    const r = new Recognition();
    r.lang = 'zh-CN';
    r.interimResults = false;
    r.maxAlternatives = 5;
    let done = false;
    // Sans réponse du service au bout de 10 secondes, on abandonne
    const timer = setTimeout(() => { if (done) return; done = true; try { r.abort(); } catch { /* déjà arrêtée */ } reject(new Error('timeout')); }, 10000);
    r.onresult = e => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      const alts = [...e.results[0]].map(a => clean(a.transcript));
      const goal = clean(target);
      const ok = alts.some(a => a === goal || a.includes(goal) || samePronunciation(a, goal, targetPy));
      resolve({ ok, heard: alts[0] || '' });
    };
    r.onerror = e => { if (done) return; done = true; clearTimeout(timer); reject(new Error(e.error || 'error')); };
    r.onend = () => { if (done) return; done = true; clearTimeout(timer); resolve({ ok: false, heard: '' }); };
    try { r.start(); } catch (err) { done = true; clearTimeout(timer); reject(err); }
  });
}

/* ---------- Écoute et note d'un mot ---------- */

// Renvoie { method, ok, heard?, reason?, sylls? }. À appeler pendant un appui (iOS n'ouvre le micro qu'à ce moment-là).
export async function checkWord(w, method = speechMethod()) {
  if (method === 'auto') return { method, ...(await listen(w.hanzi, w.py)) };
  const { samples, rate } = await recordVoice();
  return { method: 'tons', ...analyseTones(samples, rate, tonesOf(w.py)) };
}

export function speakErrorMessage(err) {
  const code = err?.message;
  if (err?.name === 'NotAllowedError' || code === 'not-allowed' || code === 'service-not-allowed') {
    return 'Micro refusé. Autorisez le micro pour cette app (Réglages de l’iPhone › Confidentialité › Micro), puis réessayez.';
  }
  if (code === 'no-speech') return 'Je n’ai rien entendu. Réessayez en parlant près du micro.';
  if (err?.name === 'NotFoundError') return 'Aucun micro trouvé sur cet appareil.';
  return 'L’écoute a échoué. Réessayez.';
}
