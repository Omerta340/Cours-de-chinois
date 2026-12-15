// Sons d'ambiance du jardin et du village, synthétisés (aucun fichier à télécharger) : ruisseau et oiseaux au jardin,
// grillons la nuit, rumeur et sonnettes de vélo dans la rue, pluie les jours de pluie. Très doux ;
// ils jouent tant que le jardin ou le village est ouvert, et se coupent dans Réglages › Son.
import { settings, sheetHooks } from './core.js';
import { audioCtx } from './fx.js';

let bus = null, fonds = [], minuteur = null, scene = '', bruitBuf = null;

function bruit(ac) {
  if (bruitBuf) return bruitBuf;
  bruitBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = bruitBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return bruitBuf;
}
// Un bruit filtré qui tourne en boucle (ruisseau, rumeur de la rue, pluie)
function fond(ac, type, freq, q, vol) {
  const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = bruit(ac); s.loop = true;
  fl.type = type; fl.frequency.value = freq; fl.Q.value = q;
  g.gain.value = vol;
  s.connect(fl).connect(g).connect(bus);
  s.start();
  fonds.push(s);
}
// Une note qui glisse et s'éteint (chant d'oiseau, grillon, sonnette)
function note(ac, f0, f1, t, dur, vol) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(bus);
  o.start(t);
  o.stop(t + dur + 0.05);
}
// Un petit événement au hasard ; renvoie l'attente avant le suivant (ms)
function evenement(ac, { village, heure, pluie }) {
  const t = ac.currentTime + 0.05, r = Math.random, nuit = heure === 'nuit';
  if (nuit && !village) {
    for (let i = 0; i < 3; i++) note(ac, 4400, 4300, t + i * 0.07, 0.04, 0.012);
    return 900 + r() * 1400;
  }
  if (!nuit && !pluie && r() < (village ? 0.45 : 0.85)) {
    const n = 2 + Math.floor(r() * 4), base = 2600 + r() * 1400;
    for (let i = 0; i < n; i++) note(ac, base * (1 + r() * 0.2), base * (1.3 + r() * 0.3), t + i * 0.13, 0.09, 0.02);
  }
  if (village && !nuit && r() < 0.18) for (const d of [0, 0.22]) { note(ac, 2350, 2340, t + d, 0.9, 0.025); note(ac, 3150, 3140, t + d, 0.6, 0.012); }
  return 2500 + r() * 5000;
}

function lance(ac, ctx) {
  bus = ac.createGain();
  bus.gain.setValueAtTime(0, ac.currentTime);
  bus.gain.linearRampToValueAtTime(1, ac.currentTime + 2);
  bus.connect(ac.destination);
  if (ctx.village) fond(ac, 'lowpass', 380, 0.5, 0.05); else fond(ac, 'bandpass', 1400, 0.6, 0.02);
  if (ctx.pluie) fond(ac, 'highpass', 1200, 0.3, 0.035);
  const boucle = () => { minuteur = setTimeout(boucle, evenement(ac, ctx)); };
  minuteur = setTimeout(boucle, 1500);
}

function arrete() {
  clearTimeout(minuteur);
  minuteur = null; scene = '';
  if (!bus) return;
  const ac = audioCtx(), b = bus, f = fonds;
  bus = null; fonds = [];
  b.gain.cancelScheduledValues(ac.currentTime);
  b.gain.setValueAtTime(b.gain.value, ac.currentTime);
  b.gain.linearRampToValueAtTime(0, ac.currentTime + 0.8);
  setTimeout(() => { f.forEach(s => { try { s.stop(); } catch { /* déjà arrêté */ } }); b.disconnect(); }, 900);
}

// À chaque ouverture ou fermeture de fiche, et quand l'app passe en arrière-plan
export function ambianceCheck() {
  const svg = document.querySelector('#sheet.open .garden-sheet .garden-svg');
  const ac = svg && !document.hidden && settings.ambiance !== false ? audioCtx() : null;
  if (!ac) { arrete(); return; }
  const ctx = { village: !!svg.closest('.village-sheet'), heure: svg.dataset.heure, pluie: svg.dataset.meteo === 'pluie' };
  const cle = JSON.stringify(ctx);
  if (cle === scene) return;
  arrete();
  scene = cle;
  lance(ac, ctx);
}
document.addEventListener('visibilitychange', ambianceCheck);
sheetHooks.push(ambianceCheck);
