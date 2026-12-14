import { toTrad } from './trad.js';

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

export const DEFAULT_SETTINGS = { rate: 0.75, colors: true, trad: false, goal: 20, newPerDay: 10, human: true, voice: '', theme: 'auto', zoom: 1, autoplay: true, sfx: true, haptics: true, lang: 'fr' };
export const settings = { ...DEFAULT_SETTINGS, ...load('settings', {}) };
export function saveSettings() { save('settings', settings); applySettings(); }
export function applySettings() {
  const root = document.documentElement;
  root.classList.toggle('no-colors', !settings.colors);
  if (settings.theme === 'auto') delete root.dataset.theme; else root.dataset.theme = settings.theme;
  root.style.setProperty('--zoom', settings.zoom || 1);
}

/* ---------- Rendu (branché par app.js) ---------- */

export const hooks = { render: () => {} };
export const rerender = (keepScroll = true) => hooks.render(keepScroll);


let toastTimer;
export function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 4200);
}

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

// Caractères simplifiés ou traditionnels selon le réglage
export const showHz = hanzi => (settings.trad ? toTrad(hanzi) : hanzi);
