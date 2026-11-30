// Reconnaissance vocale : vérifie si un mot chinois a été bien prononcé.
import { WORDS } from './data.js';
import { segment, pinyinText } from './pinyin.js';

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = !!Recognition;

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
    r.onresult = e => {
      done = true;
      const alts = [...e.results[0]].map(a => clean(a.transcript));
      const goal = clean(target);
      const ok = alts.some(a => a === goal || a.includes(goal) || samePronunciation(a, goal, targetPy));
      resolve({ ok, heard: alts[0] || '' });
    };
    r.onerror = e => { done = true; reject(new Error(e.error || 'error')); };
    r.onend = () => { if (!done) resolve({ ok: false, heard: '' }); };
    try { r.start(); } catch (err) { reject(err); }
  });
}

export function listenErrorMessage(err) {
  const code = err?.message;
  if (code === 'unsupported') return 'La reconnaissance vocale n’est pas disponible ici. Essayez dans Safari plutôt que depuis l’icône de l’écran d’accueil.';
  if (code === 'not-allowed' || code === 'service-not-allowed') return 'Micro refusé. Autorisez le micro et la dictée (Réglages › Général › Clavier › Dictée).';
  if (code === 'no-speech') return 'Je n’ai rien entendu. Réessayez en parlant près du micro.';
  return 'La reconnaissance vocale a échoué. Vérifiez votre connexion et réessayez.';
}
