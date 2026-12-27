// Prononciation notée automatiquement, de deux façons :
// - la reconnaissance vocale de l'appareil (elle vérifie le mot entier, avec Internet) ;
// - sinon, l'analyse de la mélodie de la voix (elle vérifie les tons, sans connexion).
import { WORDS } from './data.js';
import { segment, pinyinText, tonesOf } from './pinyin.js';
import { load, save, musiqueBas } from './core.js';
import { canAnalyse, recordVoice, stopVoice, analyseTones } from './tons-voix.js';
import { tx } from './i18n.js';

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

// Pinyin (avec tons) de chaque caractère connu, pour accepter les homophones (他 / 她…). Long à construire : à la première écoute
let charPy = null;
function lectures() {
  const m = {};
  for (const w of WORDS) {
    for (const seg of segment(w.hanzi, w.py)) {
      if ([...seg.hz].length === 1) (m[seg.hz] ||= new Set()).add(seg.py.toLowerCase());
    }
    const chars = [...w.hanzi];
    const sylls = pinyinText(w.py).toLowerCase().replace(/'/g, ' ').split(/\s+/);
    if (chars.length === sylls.length) chars.forEach((c, i) => (m[c] ||= new Set()).add(sylls[i]));
  }
  return m;
}

const clean = s => [...s].filter(c => /\p{Script=Han}/u.test(c)).join('');

function samePronunciation(heard, target, targetPy) {
  const h = [...heard];
  const sylls = pinyinText(targetPy).toLowerCase().replace(/'/g, ' ').split(/\s+/);
  if (h.length !== sylls.length) return false;
  charPy ||= lectures();
  return h.every((c, i) => charPy[c]?.has(sylls[i]));
}

// Écoute l'utilisateur et renvoie { ok, heard } ; brut : tout ce qui a été entendu, chiffres compris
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
      resolve({ ok, heard: alts[0] || '', brut: e.results[0][0].transcript });
    };
    r.onerror = e => { if (done) return; done = true; clearTimeout(timer); reject(new Error(e.error || 'error')); };
    r.onend = () => { if (done) return; done = true; clearTimeout(timer); resolve({ ok: false, heard: '' }); };
    musiqueBas(10000, 0);
    try { r.start(); } catch (err) { done = true; clearTimeout(timer); reject(err); }
  }).finally(() => musiqueBas(0));
}

/* ---------- Écoute et note d'un mot ---------- */

// Renvoie { method, ok, heard?, reason?, sylls?, plot? }. À appeler pendant un appui (iOS n'ouvre le micro qu'à ce moment-là).
// onLevel(0..1) : le volume de la voix pendant l'écoute des tons
// phrase : une phrase entière (chaque mot y est jugé à sa place ; les mots sont séparés par « | » dans le pinyin)
export async function checkWord(w, method = speechMethod(), { onLevel, phrase = false } = {}) {
  if (method === 'auto') return { method, ...(await listen(w.hanzi, w.py)) };
  // Une phrase demande plus de temps qu'un mot (environ 0,45 s par syllabe)
  const { samples, rate } = await recordVoice(Math.max(4000, Math.min(9000, 1500 + 450 * tonesOf(w.py).length)), onLevel);
  gardeVoix(samples, rate, w.hanzi);
  const words = phrase ? w.py.split('|').map(x => tonesOf(x).length).filter(Boolean) : null;
  return { method: 'tons', ...analyseTones(samples, rate, tonesOf(w.py), { words }) };
}

/* ---------- Réécouter sa voix ---------- */

// Le dernier enregistrement (gardé en mémoire seulement, jamais envoyé ni enregistré)
let lastVoice = null;
export const gardeVoix = (samples, rate, word) => { lastVoice = { samples, rate, word }; };
export const hasVoiceOf = hanzi => lastVoice?.word === hanzi;
let voiceCtx = null;
// Le son s'ouvre pendant un appui (iOS)
export function primeMyVoice() {
  const A = window.AudioContext || window.webkitAudioContext;
  voiceCtx ||= new A();
  voiceCtx.resume?.();
  return voiceCtx;
}
export function playMyVoice(onEnd) {
  if (!lastVoice) { onEnd?.(); return null; }
  primeMyVoice();
  const { samples, rate } = lastVoice;
  // On coupe les silences du début et de la fin
  let a = 0, b = samples.length - 1;
  const thr = 0.02;
  while (a < b && Math.abs(samples[a]) < thr) a++;
  while (b > a && Math.abs(samples[b]) < thr) b--;
  a = Math.max(0, a - Math.round(rate * 0.08)); b = Math.min(samples.length - 1, b + Math.round(rate * 0.15));
  const part = samples.subarray(a, b + 1);
  // Volume ramené à un niveau confortable
  let peak = 0;
  for (let i = 0; i < part.length; i++) peak = Math.max(peak, Math.abs(part[i]));
  const buf = voiceCtx.createBuffer(1, part.length, rate);
  const g = peak ? Math.min(6, 0.8 / peak) : 1;
  const ch = buf.getChannelData(0);
  for (let i = 0; i < part.length; i++) ch[i] = part[i] * g;
  const src = voiceCtx.createBufferSource();
  src.buffer = buf;
  src.connect(voiceCtx.destination);
  src.onended = () => onEnd?.();
  musiqueBas(part.length / rate * 1000 + 800);
  src.start();
  return src;
}

export function speakErrorMessage(err) {
  const code = err?.message;
  if (err?.name === 'NotAllowedError' || code === 'not-allowed' || code === 'service-not-allowed') {
    return tx('Micro refusé. Autorisez le micro pour cette app (Réglages de l’iPhone › Confidentialité › Micro), puis réessayez.');
  }
  if (code === 'no-speech') return tx('Je n’ai rien entendu. Réessayez en parlant près du micro.');
  if (err?.name === 'NotFoundError') return tx('Aucun micro trouvé sur cet appareil.');
  return tx('L’écoute a échoué. Réessayez.');
}
