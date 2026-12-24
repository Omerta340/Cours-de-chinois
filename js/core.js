// Socle commun : utilitaires, réglages, voix, icônes, affichage des caractères.
import { pinyinHTML, pinyinText, hanziHTML } from './pinyin.js';
import { toTrad } from './trad.js';
import { HAS_AUDIO, HAS_VOIX } from './audio-index.js';
import { tx } from './i18n.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];
export const isHan = ch => /\p{Script=Han}/u.test(ch);

export function load(key, fallback) {
  try { const v = localStorage.getItem('zhongwen_' + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
// Prévenus à chaque enregistrement (la sauvegarde en ligne sait ainsi que la progression a changé)
const saveListeners = [];
export const onSave = fn => saveListeners.push(fn);
export function save(key, value) {
  try { localStorage.setItem('zhongwen_' + key, JSON.stringify(value)); } catch { /* stockage indisponible */ }
  saveListeners.forEach(fn => fn(key));
}

/* ---------- Réglages ---------- */

export const DEFAULT_SETTINGS = { rate: 0.75, colors: true, trad: false, goal: 20, newPerDay: 10, human: true, voice: '', theme: 'auto', zoom: 'auto', autoplay: true, sfx: true, haptics: true, lang: 'fr' };
export const settings = { ...DEFAULT_SETTINGS, ...load('settings', {}) };
export function saveSettings() { save('settings', settings); applySettings(); }
// Taille « Auto » : suit la taille du texte choisie dans les réglages de l'iPhone (17 px de base),
// sans que l'écran devienne plus étroit que 320 px (la plus petite largeur prévue)
function autoZoom() {
  if (!CSS.supports('font', '-apple-system-body')) return 1;
  const s = document.createElement('span');
  s.style.font = '-apple-system-body';
  document.documentElement.append(s);
  const px = parseFloat(getComputedStyle(s).fontSize);
  s.remove();
  return Math.round(Math.min(Math.max(px / 17, 0.9), 1.3, Math.max(1, innerWidth / 320)) * 100) / 100;
}
// Au retour dans l'app : la taille du texte de l'iPhone a pu changer entre-temps
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && settings.zoom === 'auto') applySettings(); });
// Défilement doux, sauf si l'iPhone demande moins d'animations
export const glide = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
export function applySettings() {
  const root = document.documentElement;
  root.classList.toggle('no-colors', !settings.colors);
  root.classList.toggle('calme', settings.anims === false); // jardin et village sans animations
  if (settings.theme === 'auto') delete root.dataset.theme; else root.dataset.theme = settings.theme;
  root.style.setProperty('--zoom', settings.zoom === 'auto' ? autoZoom() : settings.zoom || 1);
  root.style.setProperty('--hz-scale', settings.hzScale || 1);
}

/* ---------- Rendu (branché par app.js) ---------- */

export const hooks = { render: () => {} };
export const rerender = (keepScroll = true) => hooks.render(keepScroll);

/* ---------- Voix ---------- */
/* 1) Enregistrements de locuteurs natifs (dossier audio/) quand ils existent.
   2) Sinon, la voix naturelle préparée à l'avance pour les phrases et les autres mots (dossier voix/).
   3) En secours (textes composés à la volée), la meilleure voix chinoise de l'appareil. */

const player = new Audio();
player.preload = 'auto';
let chain = 0; // numéro de la lecture en cours de plusieurs phrases (speakAll)

// iOS n'autorise le son qu'après un premier geste : on « débloque » le lecteur au premier toucher
function unlock() {
  player.muted = true;
  player.src = 'audio/' + encodeURIComponent('一') + '.mp3';
  player.play().then(() => { if (player.muted) { player.pause(); player.muted = false; } }).catch(() => { player.muted = false; });
  window.removeEventListener('pointerdown', unlock);
}
window.addEventListener('pointerdown', unlock, { once: true });

// Le fichier à lire pour ce texte : locuteur natif d'abord, puis voix naturelle
function recordingOf(text) {
  const t = text.trim();
  if (settings.human !== false && HAS_AUDIO.has(t)) return 'audio/' + encodeURIComponent(t) + '.mp3';
  if (HAS_VOIX.has(t)) return 'voix/' + encodeURIComponent(t) + '.mp3';
  return null;
}
export const hasRecording = text => !!recordingOf(text);

// La musique d'ambiance baisse (niveau) pendant ms ; elle écoute cet évènement (js/musique.js)
export const musiqueBas = (ms, niveau = 0.3) => document.dispatchEvent(new CustomEvent('zw-voix', { detail: { ms, niveau } }));

function playRecording(text, slow, onEnd) {
  musiqueBas(1500 + 350 * [...String(text)].length);
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  player.pause();
  player.muted = false;
  player.src = recordingOf(text);
  // Le curseur de vitesse agit aussi sur les enregistrements (75 % = vitesse normale) ; « Lentement » ralentit encore
  const pace = Math.min(1.35, Math.max(0.55, settings.rate / 0.75));
  player.playbackRate = slow === 'vite' ? 1.4 : slow ? Math.min(0.7, pace) : pace;
  player.preservesPitch = true;
  player.onended = onEnd || null;
  player.play().catch(() => { if (onEnd) onEnd(); });
}

// Classe les voix chinoises : les plus naturelles d'abord
export function chineseVoices() {
  if (!('speechSynthesis' in window)) return [];
  const score = v => (/premium/i.test(v.name) ? 100 : 0)
    + (/enhanced|amélior|optimis|neural|natural|siri/i.test(v.name) ? 60 : 0)
    + (/zh[-_]CN/i.test(v.lang) ? 20 : 0)
    + (/lili|lilian|yu-?shu|tian|li-?mu|meijia|ting/i.test(v.name) ? 5 : 0);
  return speechSynthesis.getVoices()
    .filter(v => /^zh/i.test(v.lang) && !/HK|yue/i.test(v.lang))
    .sort((a, b) => score(b) - score(a));
}

let zhVoice = null;
function pickVoice() {
  const list = chineseVoices();
  zhVoice = list.find(v => v.voiceURI === settings.voice) || list[0] || null;
}
if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}
export const currentVoice = () => { if (!zhVoice) pickVoice(); return zhVoice; };
export function setVoice(uri) { settings.voice = uri; saveSettings(); pickVoice(); }

let derniere = null;
function utter(text, rate) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN';
  if (zhVoice) u.voice = zhVoice;
  u.rate = rate;
  // La musique baisse jusqu'à la fin de la phrase, et une seconde après (pas de va-et-vient entre deux phrases) ;
  // la durée estimée sert de sécurité si la fin n'est jamais signalée
  derniere = u;
  musiqueBas(2000 + 800 * [...text].length / rate);
  const fin = () => { if (derniere === u) musiqueBas(1000); };
  u.addEventListener('end', fin);
  u.addEventListener('error', fin);
  return u;
}

let warnedVoice = false;
function speakTTS(text, rate) {
  text = text.replace(/^\w+@/, ''); // la voix d'un personnage (js/theatre.js) : l'iPhone ne lit que la phrase
  if (!('speechSynthesis' in window)) { toast(tx('La synthèse vocale n’est pas disponible sur cet appareil.')); return; }
  if (!zhVoice) pickVoice();
  if (!zhVoice && !warnedVoice && speechSynthesis.getVoices().length) {
    warnedVoice = true;
    toast(tx('Aucune voix chinoise trouvée. Sur iPhone : Réglages › Accessibilité › Contenu énoncé › Voix › Chinois.'));
  }
  player.pause();
  speechSynthesis.cancel();
  speechSynthesis.speak(utter(text, rate));
}

// La voix de l'appareil seule (pour l'essayer dans les réglages)
export function speakDevice(text) { chain++; speakTTS(text, settings.rate); }

// Lecture automatique (désactivable dans les réglages)
export function autoSpeak(text) { if (settings.autoplay !== false) speak(text); }

export function speak(text, rate = settings.rate) {
  chain++; // arrête une lecture en cours de plusieurs phrases
  if (hasRecording(text)) { playRecording(text, rate > 1.1 ? 'vite' : rate < 0.6); return; }
  speakTTS(text, rate);
}

// Lit un texte puis appelle cb à la fin (avec une sécurité si la fin n'est jamais signalée)
export function speakThen(text, cb) {
  chain++;
  let called = false;
  const done = () => { if (!called) { called = true; cb(); } };
  setTimeout(done, 1500 + text.split('@').pop().length * 700 / settings.rate); // « perso@phrase »
  if (hasRecording(text)) { playRecording(text, false, () => setTimeout(done, 200)); return; }
  if (!('speechSynthesis' in window)) { done(); return; }
  player.pause();
  speechSynthesis.cancel();
  const u = utter(text, settings.rate);
  u.onend = () => setTimeout(done, 250);
  u.onerror = done;
  speechSynthesis.speak(u);
}

// Un silence joué comme un son : écran verrouillé, l'iPhone endort l'app dès que plus rien ne joue
const silences = {};
function silence(ms, cb) {
  const n = Math.ceil(ms / 250) * 2000; // 8 000 échantillons d'un octet par seconde, par pas de 250 ms
  silences[n] ||= URL.createObjectURL(new Blob([new Uint32Array([0x46464952, n + 36, 0x45564157, 0x20746d66, 16, 0x10001, 8000, 8000, 0x80001, 0x61746164, n]), new Uint8Array(n).fill(128)], { type: 'audio/wav' }));
  player.pause();
  player.src = silences[n];
  player.playbackRate = 1;
  player.onended = cb;
  player.play().catch(() => setTimeout(cb, ms));
}

// Depuis l'écran verrouillé : pause, reprise, phrase suivante ou précédente
let enCours = null;
export const lecteur = {
  pause() { player.pause(); if ('speechSynthesis' in window) speechSynthesis.pause(); },
  reprend() { if (!player.ended) player.play().catch(() => {}); if ('speechSynthesis' in window) speechSynthesis.resume(); },
  saute(d) { enCours?.(d); },
};

// Lit plusieurs phrases à la suite (enregistrement s'il existe, sinon voix de l'appareil)
// gap(texte) : silence après chaque phrase (pour la répéter) ; loop : recommence au début ; fond : continue écran verrouillé
export function speakAll(texts, onLine, { gap = null, loop = false, fond = false } = {}) {
  const id = ++chain;
  if (!texts.length) { player.pause(); if ('speechSynthesis' in window) speechSynthesis.cancel(); } // liste vide : arrête net la lecture en cours
  const attends = fond ? silence : (ms, cb) => setTimeout(cb, ms);
  let ici = 0, pas = 0;
  enCours = d => next(Math.max(0, ici + d));
  const next = i => {
    if (id !== chain) return;
    if (i >= texts.length && loop && texts.length) i = 0;
    if (i >= texts.length) { if (onLine) onLine(-1); return; }
    ici = i;
    const n = ++pas, encore = () => id === chain && n === pas; // faux dès qu'on saute à une autre phrase
    const after = base => { if (encore()) attends(gap ? Math.max(base, gap(texts[i])) : base, () => { if (encore()) next(i + 1); }); };
    if (onLine) onLine(i);
    if (hasRecording(texts[i])) { playRecording(texts[i], false, () => after(250)); return; }
    if (fond && document.hidden) { after(500); return; } // la voix de l'appareil se tait écran verrouillé
    if (!('speechSynthesis' in window)) { if (loop) { if (onLine) onLine(-1); return; } next(i + 1); return; } // sans voix : pas de boucle sans fin
    player.pause(); player.onended = null;
    speechSynthesis.cancel();
    const u = utter(texts[i], settings.rate);
    u.onend = () => after(150);
    u.onerror = () => { if (encore()) chain++; };
    speechSynthesis.speak(u);
  };
  next(0);
}

let toastTimer;
export function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 4200);
}

// Partage une image (fond d'écran, carte postale) ; sinon, la télécharge
export async function shareImage(blob, name) {
  if (!blob) { toast(tx('Impossible de créer l’image.')); return; }
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } // refusé (geste trop ancien) : on télécharge
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* ---------- Fiche (panneau qui monte du bas) ---------- */

// Fonctions appelées à chaque ouverture ou fermeture de fiche (ex. : la musique du jardin)
export const sheetHooks = [];

export function openSheet(html) {
  $('#sheet-content').innerHTML = html;
  // La page derrière la fiche ne défile plus
  document.documentElement.classList.add('sheet-open');
  $('#sheet').classList.add('open');
  $('#sheet').setAttribute('aria-hidden', 'false');
  $('.sheet-panel').scrollTop = 0;
  sheetHooks.forEach(f => f());
}
export function closeSheet() {
  document.documentElement.classList.remove('sheet-open');
  $('#sheet').classList.remove('open');
  $('#sheet').setAttribute('aria-hidden', 'true');
  sheetHooks.forEach(f => f());
}

/* ---------- Affichage des caractères ---------- */

// Caractères (simplifiés ou traditionnels selon le réglage), colorés par ton si py est fourni
export function hz(hanzi, py) {
  const shown = settings.trad ? toTrad(hanzi) : hanzi;
  return py ? hanziHTML(shown, py) : esc(shown);
}
export const showHz = hanzi => (settings.trad ? toTrad(hanzi) : hanzi);
export { pinyinHTML, pinyinText };
export { art, artURL } from './art.js';

/* ---------- Sceaux des thèmes ---------- */

export const THEME_SEALS = {
  all: '全', difficiles: '难', mesmots: '我', salut: '礼', gens: '人', famille: '家', nombres: '数', temps: '时', manger: '食', lieux: '地', verbes: '动',
  mots: '问', objets: '物', corps: '身', couleurs: '色', transports: '行', loisirs: '乐', travail: '学',
  achats: '买', ville: '城', nature: '天', emotions: '心', cuisine: '菜',
  'h3-vie': '居', 'h3-ecole': '校', 'h3-voyage': '季', 'h3-gens': '友', 'h3-temps': '序', 'h3-liens': '连',
  hsk1: '一', hsk2: '二', hsk3: '三', hsk4: '四', hsk5: '五', hsk6: '六',
};
// HSK 4 à 6 : un sceau par catégorie (h4-coeur-2 → coeur)
const CAT_SEALS = { vie: '活', gens: '人', coeur: '情', corps: '体', travail: '钱', ecole: '文', societe: '社', nature: '自', lieux: '路', temps: '量', agir: '做', penser: '想', decrire: '形', liens: '连', expr: '成' };
export const sealOf = id => THEME_SEALS[id] || (id.startsWith('liste-') && '单') || (id === 'perso' && '己') || CAT_SEALS[id.split('-')[1]] || '字';
export const themeSeal = (id, cls = '') => `<span class="theme-seal ${cls}" aria-hidden="true">${showHz(sealOf(id))}</span>`;

/* ---------- Icônes ---------- */

const ICONS = {
  accueil: '<path d="M2 9.5c4-.6 7.2-2.6 10-5.5 2.8 2.9 6 4.9 10 5.5"/><path d="M5 9v11h14V9"/><path d="M10 20v-5h4v5"/>',
  tons: '<path d="M3 17c3-9 5-9 7-3s4 6 6-2 3-8 5-6" />',
  mots: '<rect x="4" y="3" width="13" height="17" rx="2.5"/><path d="M8 8h5M8 12h5M8 16h3"/><path d="M20 7v13a1 1 0 0 1-1 1H8"/>',
  logique: '<path d="M12 3v18M4 7h16M6 7l-2 6h4zM18 7l-2 6h4z"/><path d="M8 21h8"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
  apprendre: '<path d="M3 5.5c3.2-1.2 6.2-.9 9 1.2v13c-2.8-2-5.8-2.4-9-1.2z"/><path d="M21 5.5c-3.2-1.2-6.2-.9-9 1.2v13c2.8-2 5.8-2.4 9-1.2z"/>',
  jouer: '<path d="M7.2 8h9.6a4.2 4.2 0 0 1 4.1 4.9l-.5 3a2.6 2.6 0 0 1-4.6 1.2L14.4 15H9.6l-1.4 2.1a2.6 2.6 0 0 1-4.6-1.2l-.5-3A4.2 4.2 0 0 1 7.2 8z"/><path d="M8 10.6v3M6.5 12.1h3"/><circle cx="15.4" cy="11.2" r=".8" fill="currentColor"/><circle cx="17.4" cy="13.2" r=".8" fill="currentColor"/>',
  explorer: '<circle cx="12" cy="12" r="9"/><path d="M15.8 8.2l-2.3 5.3-5.3 2.3 2.3-5.3z"/>',
  profil: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21c.9-4.3 3.9-6.8 7.5-6.8s6.6 2.5 7.5 6.8"/>',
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
  flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',
  lock: '<path d="M7.5 11.5V8.2a4.5 4.5 0 0 1 9 0v3.3" stroke="#e5b04a" stroke-width="2"/><rect x="3.8" y="10.5" width="16.4" height="12" rx="2.6" fill="#c8372d" stroke="#e5b04a" stroke-width="1"/><circle cx="12" cy="16.5" r="3" fill="#e5b04a" stroke="none"/><rect x="10.5" y="15" width="3" height="3" fill="#8f1f1a" stroke="none"/>',
  pin: '<path d="M9 3h6l-1 6 3 3H7l3-3z"/><path d="M12 12v9"/>',
  move: '<path d="M12 3v18M3 12h18"/><path d="M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
};
export const icon = (name, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

export const sayBtn = (text, label = tx('Écouter'), extra = '') =>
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
  tab: 'accueil', // l'app s'ouvre toujours sur l'accueil
  vocabTheme: 'salut',
  vocabMode: load('vocabMode', 'liste'),
  cards: null,
  logicSec: load('logicSec', 'construction'),
  drill: null,
  quiz: { mode: 'hanzi-fr', theme: 'all', session: null },
  fiche: null,
  game: null,
};
