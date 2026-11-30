// Socle commun : utilitaires, réglages, voix, icônes, affichage des caractères.
import { pinyinHTML, pinyinText, hanziHTML } from './pinyin.js';
import { toTrad } from './trad.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];
export const isHan = ch => /\p{Script=Han}/u.test(ch);

export function load(key, fallback) {
  try { const v = localStorage.getItem('zhongwen_' + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
export function save(key, value) {
  try { localStorage.setItem('zhongwen_' + key, JSON.stringify(value)); } catch { /* stockage indisponible */ }
}

/* ---------- Réglages ---------- */

export const DEFAULT_SETTINGS = { rate: 0.75, colors: true, trad: false, goal: 20, newPerDay: 10 };
export const settings = { ...DEFAULT_SETTINGS, ...load('settings', {}) };
export function saveSettings() { save('settings', settings); applySettings(); }
export function applySettings() {
  document.documentElement.classList.toggle('no-colors', !settings.colors);
}

/* ---------- Rendu (branché par app.js) ---------- */

export const hooks = { render: () => {} };
export const rerender = (keepScroll = true) => hooks.render(keepScroll);

/* ---------- Voix chinoise (synthèse vocale d'iOS) ---------- */

let zhVoice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const voices = speechSynthesis.getVoices();
  zhVoice = voices.find(v => /zh[-_]CN/i.test(v.lang)) || voices.find(v => /^zh/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}

let warnedVoice = false;
export function speak(text, rate = settings.rate) {
  if (!('speechSynthesis' in window)) { toast('La synthèse vocale n’est pas disponible sur cet appareil.'); return; }
  if (!zhVoice) pickVoice();
  if (!zhVoice && !warnedVoice && speechSynthesis.getVoices().length) {
    warnedVoice = true;
    toast('Aucune voix chinoise trouvée. Sur iPhone : Réglages › Accessibilité › Contenu énoncé › Voix › Chinois.');
  }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN';
  if (zhVoice) u.voice = zhVoice;
  u.rate = rate;
  speechSynthesis.speak(u);
}

// Lit un texte puis appelle cb à la fin (avec une sécurité si « onend » ne vient jamais)
export function speakThen(text, cb) {
  let called = false;
  const done = () => { if (!called) { called = true; cb(); } };
  if (!('speechSynthesis' in window)) { done(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN';
  if (zhVoice) u.voice = zhVoice;
  u.rate = settings.rate;
  u.onend = () => setTimeout(done, 250);
  u.onerror = done;
  speechSynthesis.speak(u);
  setTimeout(done, 900 + text.length * 700 / settings.rate);
}

// Lit plusieurs phrases à la suite
export function speakAll(texts, onLine) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  texts.forEach((t, i) => {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'zh-CN';
    if (zhVoice) u.voice = zhVoice;
    u.rate = settings.rate;
    if (onLine) u.onstart = () => onLine(i);
    if (onLine && i === texts.length - 1) u.onend = () => onLine(-1);
    speechSynthesis.speak(u);
  });
}

let toastTimer;
export function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 4200);
}

/* ---------- Fiche (panneau qui monte du bas) ---------- */

export function openSheet(html) {
  $('#sheet-content').innerHTML = html;
  $('#sheet').classList.add('open');
  $('#sheet').setAttribute('aria-hidden', 'false');
  $('.sheet-panel').scrollTop = 0;
}
export function closeSheet() {
  $('#sheet').classList.remove('open');
  $('#sheet').setAttribute('aria-hidden', 'true');
}

/* ---------- Affichage des caractères ---------- */

// Caractères (simplifiés ou traditionnels selon le réglage), colorés par ton si py est fourni
export function hz(hanzi, py) {
  const shown = settings.trad ? toTrad(hanzi) : hanzi;
  return py ? hanziHTML(shown, py) : esc(shown);
}
export const showHz = hanzi => (settings.trad ? toTrad(hanzi) : hanzi);
export { pinyinHTML, pinyinText };

/* ---------- Icônes ---------- */

const ICONS = {
  accueil: '<path d="M2 9.5c4-.6 7.2-2.6 10-5.5 2.8 2.9 6 4.9 10 5.5"/><path d="M5 9v11h14V9"/><path d="M10 20v-5h4v5"/>',
  tons: '<path d="M3 17c3-9 5-9 7-3s4 6 6-2 3-8 5-6" />',
  mots: '<rect x="4" y="3" width="13" height="17" rx="2.5"/><path d="M8 8h5M8 12h5M8 16h3"/><path d="M20 7v13a1 1 0 0 1-1 1H8"/>',
  logique: '<path d="M12 3v18M4 7h16M6 7l-2 6h4zM18 7l-2 6h4z"/><path d="M8 21h8"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
  play: '<path d="M8 5.5v13l10-6.5z" fill="currentColor" stroke="none"/>',
  sound: '<path d="M4 10v4h3l5 4V6L7 10z" fill="currentColor" stroke="none"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" stroke="none"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  redo: '<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  brush: '<path d="M19 3l-9 9"/><path d="M10 12c-3 0-5 2-5 5 0 1.5-1 3-3 3 4 1.5 9 .5 10-3 .5-1.8-.3-3.8-2-5z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
};
export const icon = (name, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

export const sayBtn = (text, label = 'Écouter', extra = '') =>
  `<button class="say ${extra}" data-act="say" data-say="${esc(text)}" aria-label="${label}">${icon('sound')}</button>`;

// Courbe de hauteur d'un ton (échelle de Chao 1-5)
export function contourSVG(contour, tone) {
  const y = l => 54 - (l - 1) * 11;
  const grid = [1, 2, 3, 4, 5].map(l => `<line x1="6" x2="94" y1="${y(l)}" y2="${y(l)}" class="grid"/>`).join('');
  let path, end;
  if (contour.length === 1) {
    path = `<circle cx="50" cy="${y(contour[0])}" r="6" class="dot"/>`;
  } else if (contour.length === 2) {
    const [a, b] = contour;
    const cx = tone === 2 ? 62 : 34;
    path = `<path d="M12,${y(a)} Q${cx},${y(a)} 88,${y(b)}" class="curve"/>`;
    end = [88, y(b)];
  } else {
    const [a, b, c] = contour;
    const cy = (y(b) - 0.25 * y(a) - 0.25 * y(c)) / 0.5;
    path = `<path d="M12,${y(a)} Q46,${cy} 88,${y(c)}" class="curve"/>`;
    end = [88, y(c)];
  }
  const endDot = end ? `<circle cx="${end[0]}" cy="${end[1]}" r="3.6" class="dot"/>` : '';
  return `<svg class="contour t${tone}" viewBox="0 0 100 64" aria-hidden="true">${grid}${path}${endDot}</svg>`;
}

/* ---------- État partagé de l'interface ---------- */

export const state = {
  tab: load('tab', 'accueil'),
  vocabTheme: 'all',
  vocabMode: 'liste',
  cards: null,
  logicSec: 'construction',
  drill: null,
  quiz: { mode: 'hanzi-fr', theme: 'all', session: null },
  lesson: null,
  fiche: null,
};
