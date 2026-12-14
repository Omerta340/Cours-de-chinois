// Effets : sons de jeu (synthétisés), vibrations, confettis et pétards, dragon volant, écran de démarrage.
import { settings, art } from './core.js';
import { playVictory, prepareVictories } from './victoire.js';

/* ---------- Sons ---------- */

let ac = null;
function ctx() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ac = new A();
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
export const audioCtx = ctx;
// iOS n'autorise le son qu'après un geste : on prépare le moteur audio au premier toucher
window.addEventListener('pointerdown', () => { const a = ctx(); if (a && settings.sfx !== false) prepareVictories(a); }, { once: true });

function tone(freq, start, dur, { type = 'sine', gain = 0.18, slide = 0 } = {}) {
  const a = ctx();
  if (!a) return;
  const t = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

// Souffle filtré (frottement, coup de vent) : bruit blanc passé dans un filtre qui glisse de f1 à f2
function swish(start, dur, f1, f2, gain = 0.1) {
  const a = ctx();
  if (!a) return;
  const t = a.currentTime + start;
  const buf = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * dur)), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.Q.value = 1.4;
  f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t);
}

// Gamme pentatonique chinoise (gōng, shāng, jué, zhǐ, yǔ)
const PENTA = [523.25, 587.33, 659.25, 783.99, 880];

const SOUNDS = {
  ok() { tone(PENTA[2], 0, 0.18, { type: 'triangle' }); tone(PENTA[4], 0.08, 0.28, { type: 'triangle' }); },
  ko() { tone(220, 0, 0.22, { type: 'sawtooth', gain: 0.07, slide: 0.7 }); },
  coin() { tone(1318, 0, 0.08, { type: 'square', gain: 0.05 }); tone(1760, 0.06, 0.18, { type: 'square', gain: 0.05 }); },
  flip() { tone(700, 0, 0.06, { type: 'triangle', gain: 0.08, slide: 1.4 }); },
  // Un trait réussi : un petit « toc » de bois, très discret
  trait() { tone(1180, 0, 0.05, { type: 'sine', gain: 0.07 }); tone(2720, 0, 0.03, { type: 'sine', gain: 0.025 }); },
  chime() { PENTA.forEach((f, i) => tone(f * 2, i * 0.07, 0.5, { type: 'sine', gain: 0.1 })); },
  gong() {
    // Gong : plusieurs harmoniques graves qui résonnent longtemps
    [[110, 0.25], [164.8, 0.12], [220.5, 0.1], [293, 0.06], [415, 0.04]].forEach(([f, g]) =>
      tone(f, 0, 2.6, { type: 'sine', gain: g, slide: 0.985 }));
  },
  // Les poses de Bao : un petit son pour chacune
  'pose-forme'() { tone(PENTA[2], 0, 0.3, { type: 'sine', gain: 0.1 }); tone(PENTA[4], 0.1, 0.4, { type: 'sine', gain: 0.08 }); },
  // « Ni-hao » : deux notes qui montent et glissent
  'pose-salut'() { tone(560, 0, 0.16, { type: 'triangle', gain: 0.13, slide: 1.25 }); tone(760, 0.17, 0.26, { type: 'triangle', gain: 0.13, slide: 0.9 }); },
  'pose-fete'() { PENTA.forEach((f, i) => tone(f * 1.5, i * 0.06, 0.22, { type: 'triangle', gain: 0.09 })); tone(PENTA[4] * 2, 0.34, 0.4, { type: 'sine', gain: 0.07 }); },
  // Page qu'on tourne, puis un petit « toc »
  'pose-etude'() { swish(0, 0.22, 2400, 900, 0.1); tone(900, 0.24, 0.05, { type: 'sine', gain: 0.07 }); },
  // Coup de vent et « hah » grave
  'pose-kungfu'() { swish(0, 0.18, 600, 3200, 0.16); tone(150, 0.14, 0.22, { type: 'sawtooth', gain: 0.1, slide: 0.6 }); },
  // « Hmm ? » : une note qui monte
  'pose-pense'() { tone(330, 0, 0.18, { type: 'sine', gain: 0.1, slide: 0.95 }); tone(420, 0.24, 0.3, { type: 'sine', gain: 0.1, slide: 1.35 }); },
  // Bâillement : une note qui descend, tout en souplesse
  'pose-bailleur'() { tone(520, 0, 0.5, { type: 'sine', gain: 0.1, slide: 0.55 }); },
  'pose-fatigue'() { tone(520, 0, 0.5, { type: 'sine', gain: 0.1, slide: 0.55 }); },
  'pose-somnole'() { tone(392, 0, 0.3, { type: 'sine', gain: 0.08 }); tone(330, 0.28, 0.5, { type: 'sine', gain: 0.07, slide: 0.9 }); },
  // Ronflement : deux souffles graves
  'pose-ronfle'() { swish(0, 0.45, 300, 160, 0.12); swish(0.6, 0.5, 260, 140, 0.12); },
  'pose-dort'() { tone(262, 0, 0.5, { type: 'sine', gain: 0.07 }); tone(196, 0.4, 0.8, { type: 'sine', gain: 0.07 }); },
  'pose-accoude'() { tone(294, 0, 0.5, { type: 'sine', gain: 0.07, slide: 0.92 }); },
  // Épuisé : gros soupir, éventail, âme qui s'envole
  'pose-epuise'() { swish(0, 0.6, 500, 200, 0.12); },
  'pose-affale'() { swish(0, 0.6, 500, 200, 0.12); tone(180, 0.1, 0.5, { type: 'sine', gain: 0.07, slide: 0.7 }); },
  'pose-eventail'() { swish(0, 0.14, 1800, 900, 0.1); swish(0.2, 0.14, 1800, 900, 0.1); swish(0.4, 0.14, 1800, 900, 0.1); },
  // Le cri de chaque mascotte du zodiaque (écran de déblocage, choix de la mascotte)
  'cri-bao'() { tone(440, 0, 0.18, { type: 'triangle', gain: 0.1, slide: 1.2 }); tone(520, 0.2, 0.28, { type: 'triangle', gain: 0.1, slide: 0.8 }); },
  'cri-rat'() { [0, 0.09, 0.18].forEach((t, i) => tone(2200 + i * 200, t, 0.06, { type: 'triangle', gain: 0.07, slide: 1.3 })); },
  'cri-boeuf'() { tone(140, 0, 0.35, { type: 'sawtooth', gain: 0.09, slide: 1.3 }); tone(182, 0.33, 0.55, { type: 'sawtooth', gain: 0.09, slide: 0.75 }); },
  'cri-tigre'() { swish(0, 0.6, 500, 160, 0.14); tone(110, 0, 0.7, { type: 'sawtooth', gain: 0.11, slide: 0.6 }); tone(96, 0.05, 0.6, { type: 'square', gain: 0.05, slide: 0.7 }); },
  'cri-lapin'() { tone(120, 0, 0.07, { gain: 0.16 }); tone(120, 0.13, 0.07, { gain: 0.16 }); tone(1800, 0.24, 0.09, { type: 'triangle', gain: 0.05, slide: 1.2 }); },
  'cri-dragon'() { tone(80, 0, 0.8, { type: 'sawtooth', gain: 0.12, slide: 1.6 }); swish(0, 0.8, 300, 1400, 0.12); tone(PENTA[0] / 2, 0.35, 1.2, { gain: 0.1 }); tone(PENTA[3] / 2, 0.4, 1.1, { gain: 0.06 }); },
  'cri-serpent'() { swish(0, 0.9, 6500, 4200, 0.13); swish(0.05, 0.9, 3000, 2500, 0.06); },
  'cri-cheval'() { tone(700, 0, 0.16, { type: 'sawtooth', gain: 0.08, slide: 1.6 }); tone(1100, 0.15, 0.2, { type: 'sawtooth', gain: 0.08, slide: 0.55 }); tone(650, 0.36, 0.28, { type: 'sawtooth', gain: 0.07, slide: 1.3 }); },
  'cri-chevre'() { for (let i = 0; i < 8; i++) tone(i % 2 ? 480 : 430, i * 0.055, 0.07, { type: 'sawtooth', gain: 0.06 }); tone(450, 0.44, 0.2, { type: 'sawtooth', gain: 0.05, slide: 0.9 }); },
  'cri-singe'() { [500, 640, 780, 920, 700].forEach((f, i) => tone(f, i * 0.075, 0.09, { type: 'triangle', gain: 0.09, slide: 1.2 })); },
  'cri-coq'() { tone(700, 0, 0.13, { type: 'triangle', gain: 0.1, slide: 1.3 }); tone(900, 0.15, 0.13, { type: 'triangle', gain: 0.1, slide: 1.3 }); tone(1100, 0.3, 0.15, { type: 'triangle', gain: 0.1, slide: 1.2 }); tone(950, 0.47, 0.6, { type: 'triangle', gain: 0.1, slide: 0.55 }); },
  'cri-chien'() { [0, 0.24].forEach(t => { tone(320, t, 0.13, { type: 'sawtooth', gain: 0.13, slide: 0.6 }); swish(t, 0.1, 900, 300, 0.1); }); },
  'cri-cochon'() { tone(220, 0, 0.13, { type: 'sawtooth', gain: 0.1, slide: 1.5 }); tone(190, 0.14, 0.22, { type: 'sawtooth', gain: 0.1, slide: 0.65 }); swish(0, 0.3, 500, 900, 0.07); },
  'pose-ame'() { tone(330, 0, 0.9, { type: 'sine', gain: 0.08, slide: 2 }); tone(495, 0.1, 0.8, { type: 'sine', gain: 0.04, slide: 2 }); },
  firecracker() {
    const a = ctx();
    if (!a) return;
    for (let i = 0; i < 9; i++) {
      const t = a.currentTime + i * 0.07 + Math.random() * 0.04;
      const len = 0.05;
      const buf = a.createBuffer(1, a.sampleRate * len, a.sampleRate);
      const d = buf.getChannelData(0);
      for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / d.length, 3);
      const s = a.createBufferSource();
      const g = a.createGain();
      g.gain.value = 0.25;
      s.buffer = buf;
      s.connect(g).connect(a.destination);
      s.start(t);
    }
  },
};

export function sfx(name) {
  if (settings.sfx === false) return;
  try { SOUNDS[name]?.(); } catch { /* audio indisponible */ }
}

// Petite musique de victoire : 'petite', 'moyenne' ou 'grande' (voir victoire.js)
export function victory(level = 'petite') {
  if (settings.sfx === false) return;
  try { const a = ctx(); if (a) playVictory(a, level); } catch { /* audio indisponible */ }
}

/* ---------- Vibrations (Android ; l'iPhone ne les permet pas aux sites web) ---------- */

export function buzz(pattern = 12) {
  if (settings.haptics === false) return;
  try { navigator.vibrate?.(pattern); } catch { /* non pris en charge */ }
}

/* ---------- Confettis et pétards ---------- */

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function confetti({ count = 70, y = 0.35 } = {}) {
  if (reduced()) return;
  const layer = document.createElement('div');
  layer.className = 'fx-layer';
  const colors = ['#c23b22', '#e5b04a', '#f6d88c', '#d13b2f', '#ffffff'];
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    const angle = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 260;
    p.style.cssText = `--x:${Math.cos(angle) * dist}px; --y:${Math.sin(angle) * dist - 120}px; --r:${Math.random() * 720 - 360}deg;
      top:${y * 100}%; background:${colors[i % colors.length]}; animation-delay:${Math.random() * 0.15}s;
      width:${5 + Math.random() * 6}px; height:${8 + Math.random() * 8}px;`;
    layer.appendChild(p);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 2200);
}

// Guirlande de pétards rouges qui explose, avec la grande musique de victoire
export function firecrackers(level = 'grande') {
  victory(level);
  buzz([20, 40, 20, 40, 20]);
  confetti({ count: 90, y: 0.3 });
}

/* ---------- Dragon qui traverse l'écran ---------- */

export function dragonFlight() {
  if (reduced()) return;
  const d = document.createElement('div');
  d.className = 'fx-dragon';
  d.innerHTML = `<img src="icons/logo.svg" alt=""><span>${art('dragon')}</span>`;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 2600);
}

/* ---------- Écran de démarrage ---------- */

export function splash() {
  const el = document.getElementById('splash');
  if (!el) return;
  setTimeout(() => el.classList.add('hide'), reduced() ? 100 : 900);
  setTimeout(() => el.remove(), 1500);
}
