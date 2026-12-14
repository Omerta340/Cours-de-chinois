// Voix de l'appareil (synthèse vocale du navigateur) : choix d'une voix chinoise et lecture d'un texte.
// shortcut: enregistrements de locuteurs natifs et synthèse de l'appareil ; la voix naturelle (voix/) vient à la tâche 3.3.
import { settings, saveSettings, toast } from './core.js';
import { tx } from './i18n.js';
import { HAS_AUDIO } from './audio-index.js';

/* ---------- Enregistrements de locuteurs natifs (dossier audio/) ---------- */

const player = new Audio();
player.preload = 'auto';

// iOS n'autorise le son qu'après un premier geste : on « débloque » le lecteur au premier toucher
function unlock() {
  player.muted = true;
  player.src = 'audio/' + encodeURIComponent('一') + '.mp3';
  player.play().then(() => { player.pause(); player.muted = false; }).catch(() => { player.muted = false; });
  window.removeEventListener('pointerdown', unlock);
}
window.addEventListener('pointerdown', unlock, { once: true });

// Le fichier à lire pour ce texte (réglage « voix humaine » désactivable), ou null
function recordingOf(text) {
  const t = text.trim();
  return settings.human !== false && HAS_AUDIO.has(t) ? 'audio/' + encodeURIComponent(t) + '.mp3' : null;
}
export const hasRecording = text => !!recordingOf(text);

function playRecording(text, slow) {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  player.pause();
  player.muted = false;
  player.src = recordingOf(text);
  // Le curseur de vitesse agit aussi sur les enregistrements (75 % = vitesse normale) ; « Lentement » ralentit encore
  const pace = Math.min(1.35, Math.max(0.55, settings.rate / 0.75));
  player.playbackRate = slow ? Math.min(0.7, pace) : pace;
  player.preservesPitch = true;
  player.play().catch(() => {});
}

// Lit un texte : l'enregistrement d'un locuteur natif s'il existe, sinon la voix de l'appareil
export function speak(text, rate = settings.rate) {
  if (hasRecording(text)) { playRecording(text, rate < 0.6); return; }
  speakDevice(text, rate);
}

/* ---------- Voix de l'appareil ---------- */

// Classe les voix chinoises : les plus naturelles d'abord (cantonais exclu)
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

// La voix choisie dans les réglages si elle existe, sinon la meilleure voix chinoise
let zhVoice = null;
function pickVoice() {
  const list = chineseVoices();
  zhVoice = list.find(v => v.voiceURI === settings.voice) || list[0] || null;
}
if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice); // les voix arrivent souvent après le chargement
}
export const currentVoice = () => { if (!zhVoice) pickVoice(); return zhVoice; };
export function setVoice(uri) { settings.voice = uri; saveSettings(); pickVoice(); }

function utter(text, rate) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN';
  if (zhVoice) u.voice = zhVoice;
  u.rate = rate;
  return u;
}

let warnedVoice = false;
export function speakDevice(text, rate = settings.rate) {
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
