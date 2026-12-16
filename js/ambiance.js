// Sons d'ambiance du jardin et du village, synthétisés (aucun fichier à télécharger). Jardin : ruisseau, oiseaux,
// cigales l'été, grenouilles le soir, grillons la nuit, « plouf » des carpes qui sautent. Village : carillons à vent,
// moineaux, claquoir de marchand, sonnettes de vélo. Partout : le souffle des coups de vent (au rythme des animations)
// et la pluie. Très doux ; ils jouent tant que le jardin ou le village est ouvert, et se coupent dans Réglages › Son.
import { settings, sheetHooks } from './core.js';
import { audioCtx } from './fx.js';

let bus = null, fonds = [], minuteur = null, horloge = null, scene = '', bruitBuf = null, joues = new Set();
const r = Math.random;

function bruit(ac) {
  if (bruitBuf) return bruitBuf;
  bruitBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = bruitBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return bruitBuf;
}
// Un bruit filtré qui tourne en boucle (ruisseau, air de la rue, pluie)
function fond(ac, type, freq, q, vol) {
  const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = bruit(ac); s.loop = true;
  fl.type = type; fl.frequency.value = freq; fl.Q.value = q;
  g.gain.value = vol;
  s.connect(fl).connect(g).connect(bus);
  s.start();
  fonds.push(s);
}
// Une note qui glisse et s'éteint (chant d'oiseau, grillon, sonnette, carillon)
function note(ac, f0, f1, t, dur, vol, type = 'sine') {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(bus);
  o.start(t);
  o.stop(t + dur + 0.05);
}
// Un bruit court mis en forme : le filtre passe par les fréquences fs, le volume monte en att puis s'éteint (plouf, souffle, claquoir)
function souffle(ac, t, { fs, q = 1, vol, att, dur }) {
  const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = bruit(ac); s.loop = true;
  fl.type = 'bandpass'; fl.Q.value = q;
  fs.forEach((f, i) => (i ? fl.frequency.exponentialRampToValueAtTime(f, t + (dur * i) / (fs.length - 1)) : fl.frequency.setValueAtTime(f, t)));
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + att);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl).connect(g).connect(bus);
  s.start(t, r());
  s.stop(t + dur + 0.05);
}
const plouf = (ac, t, fort = 1) => { souffle(ac, t, { fs: [1500, 280], q: 1.2, vol: 0.07 * fort, att: 0.01, dur: 0.4 }); note(ac, 560, 130, t + 0.02, 0.18, 0.035 * fort); };
// Le coup de vent : il enfle, souffle, retombe (6,5 s)
const rafale = (ac, t) => souffle(ac, t, { fs: [340, 820, 600, 380], q: 0.7, vol: 0.03, att: 1.9, dur: 6.5 });
// Cigale : un bruit aigu haché très vite, qui enfle puis s'arrête
function cigale(ac, t, dur) {
  const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), am = ac.createGain(), prof = ac.createGain(), lfo = ac.createOscillator(), g = ac.createGain();
  s.buffer = bruit(ac); s.loop = true;
  fl.type = 'bandpass'; fl.frequency.value = 4400 + r() * 900; fl.Q.value = 7;
  lfo.type = 'square'; lfo.frequency.value = 55 + r() * 35;
  am.gain.value = 0.5; prof.gain.value = 0.5;
  lfo.connect(prof).connect(am.gain);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.03, t + 1.8);
  g.gain.setValueAtTime(0.03, t + dur - 1.2);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl).connect(am).connect(g).connect(bus);
  s.start(t, r()); lfo.start(t);
  s.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
}
// Grenouille : quelques coassements graves et rauques
function coasse(ac, t) {
  const n = 2 + Math.floor(r() * 3), f = 120 + r() * 70;
  for (let i = 0; i < n; i++) {
    const o = ac.createOscillator(), fl = ac.createBiquadFilter(), g = ac.createGain(), u = t + i * 0.11;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f, u); o.frequency.linearRampToValueAtTime(f * 0.82, u + 0.07);
    fl.type = 'lowpass'; fl.frequency.value = 650;
    g.gain.setValueAtTime(0, u); g.gain.linearRampToValueAtTime(0.03, u + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, u + 0.08);
    o.connect(fl).connect(g).connect(bus);
    o.start(u); o.stop(u + 0.1);
  }
}
// Carillon à vent (gamme pentatonique) : quelques notes claires qui résonnent longtemps
const GAMME = [1047, 1175, 1319, 1568, 1760, 2093];
function carillon(ac, t, n) {
  for (let i = 0, u = t; i < n; i++, u += 0.16 + r() * 0.3) {
    const f = GAMME[Math.floor(r() * GAMME.length)];
    note(ac, f, f, u, 2.6, 0.011);
    note(ac, f * 2.76, f * 2.76, u, 0.9, 0.003);
  }
}
const moineaux = (ac, t) => { for (let i = 0, n = 2 + Math.floor(r() * 3); i < n; i++) note(ac, 4600 + r() * 600, 5600 + r() * 500, t + i * 0.12, 0.05, 0.012); };
// Claquoir de bois (梆子) du marchand ambulant : deux ou trois coups secs
const claquoir = (ac, t) => [0, 0.17, 0.42].slice(0, 2 + Math.floor(r() * 2)).forEach(d => { souffle(ac, t + d, { fs: [1150, 1000], q: 7, vol: 0.05, att: 0.003, dur: 0.08 }); note(ac, 950, 900, t + d, 0.05, 0.012); });

// Un petit événement au hasard ; renvoie l'attente avant le suivant (ms)
function evenement(ac, { village, heure, pluie, saison }) {
  const t = ac.currentTime + 0.05, nuit = heure === 'nuit', jour = !nuit && !pluie;
  if (village) {
    if (r() < 0.3) carillon(ac, t, 2 + Math.floor(r() * 3));
    if (jour && r() < 0.4) moineaux(ac, t + 0.4);
    if (!nuit && r() < 0.1) claquoir(ac, t + 0.8);
    if (jour && r() < 0.08) for (const d of [0, 0.22]) { note(ac, 2350, 2340, t + 1.2 + d, 0.9, 0.012); note(ac, 3150, 3140, t + 1.2 + d, 0.6, 0.006); }
    if (nuit && r() < 0.4) for (let i = 0; i < 3; i++) note(ac, 4400, 4300, t + i * 0.07, 0.04, 0.008);
    return 2500 + r() * 4500;
  }
  if (saison !== 'hiver' && !pluie && (heure === 'soir' || nuit) && r() < 0.45) coasse(ac, t + 0.3);
  if (nuit) {
    for (let i = 0; i < 3; i++) note(ac, 4400, 4300, t + i * 0.07, 0.04, 0.012);
    return 900 + r() * 1400;
  }
  if (jour && saison === 'ete' && heure === 'jour' && r() < 0.3) cigale(ac, t, 5 + r() * 5);
  if (jour && r() < 0.85) {
    const n = 2 + Math.floor(r() * 4), base = 2600 + r() * 1400;
    for (let i = 0; i < n; i++) note(ac, base * (1 + r() * 0.2), base * (1.3 + r() * 0.3), t + i * 0.13, 0.09, 0.02);
  }
  return 2500 + r() * 5000;
}

// Ce qui suit les animations du décor (horloge de son dessin) : le coup de vent toutes les 12 s, le saut de la carpe toutes les 14 s
const svgOuvert = () => document.querySelector('#sheet.open .garden-sheet .garden-svg');
const immobile = () => document.documentElement.classList.contains('calme') || matchMedia('(prefers-reduced-motion: reduce)').matches;
function rythme(ac) {
  const svg = svgOuvert();
  if (!bus || !svg?.getCurrentTime || svg.classList.contains('gd-pause') || immobile()) return;
  const now = svg.getCurrentTime(), evts = [[12, 2.4, t => rafale(ac, t)]];
  if (svg.querySelector('.gd-saut-carpe')) evts.push([14, 11.48, t => plouf(ac, t, 0.35)], [14, 12.25, t => plouf(ac, t)]);
  for (const [p, at, joue] of evts) {
    const n = Math.ceil((now - at) / p) * p + at, cle = `${p}-${at}-${n}`;
    if (n - now < 0.35 && !joues.has(cle)) { joues.add(cle); joue(ac.currentTime + Math.max(0, n - now)); }
  }
  if (joues.size > 40) joues = new Set([...joues].slice(-8));
}

// La grenouille qu'on a touchée plonge (au bout d'une seconde), puis remonte
export function plongeon() {
  if (!bus) return;
  const ac = audioCtx();
  plouf(ac, ac.currentTime + 1, 0.8);
  plouf(ac, ac.currentTime + 2.7, 0.25);
}
// Les grains tombent dans l'étang, puis les carpes les gobent
export function grains() {
  if (!bus) return;
  const ac = audioCtx(), t = ac.currentTime;
  for (let i = 0; i < 5; i++) note(ac, 1800 + r() * 900, 900, t + 0.25 + i * 0.07 + r() * 0.05, 0.05, 0.012);
  for (let i = 0; i < 4; i++) note(ac, 420 + r() * 120, 160, t + 1.6 + i * 0.35 + r() * 0.2, 0.12, 0.025);
}

function lance(ac, ctx) {
  bus = ac.createGain();
  bus.gain.setValueAtTime(0, ac.currentTime);
  bus.gain.linearRampToValueAtTime(1, ac.currentTime + 2);
  bus.connect(ac.destination);
  if (ctx.village) fond(ac, 'bandpass', 900, 0.4, 0.006); else fond(ac, 'bandpass', 1400, 0.6, 0.02);
  if (ctx.pluie) fond(ac, 'highpass', 1200, 0.3, 0.035);
  const boucle = () => { minuteur = setTimeout(boucle, evenement(ac, ctx)); };
  minuteur = setTimeout(boucle, 1500);
  horloge = setInterval(() => rythme(ac), 250);
}

function arrete() {
  clearTimeout(minuteur); clearInterval(horloge);
  minuteur = horloge = null; scene = '';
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
  const svg = svgOuvert();
  const ac = svg && !document.hidden && settings.ambiance !== false ? audioCtx() : null;
  if (!ac) { arrete(); return; }
  const ctx = { village: !!svg.closest('.village-sheet'), heure: svg.dataset.heure, pluie: svg.dataset.meteo === 'pluie', saison: svg.dataset.saison };
  const cle = JSON.stringify(ctx);
  if (cle === scene) return;
  arrete();
  scene = cle;
  lance(ac, ctx);
}
document.addEventListener('visibilitychange', ambianceCheck);
sheetHooks.push(ambianceCheck);
