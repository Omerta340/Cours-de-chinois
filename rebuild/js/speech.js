// Voix de l'appareil (synthèse vocale du navigateur) : choix d'une voix chinoise et lecture d'un texte.
// shortcut: seulement la synthèse de l'appareil ; les enregistrements et les voix naturelles arrivent aux tâches 3.2 à 3.4.
import { settings, saveSettings, toast } from './core.js';
import { tx } from './i18n.js';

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
  speechSynthesis.cancel();
  speechSynthesis.speak(utter(text, rate));
}
