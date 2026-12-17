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
  // « interrupted » : sur iPhone, après le micro ou un appel
  if (ac.state === 'suspended' || ac.state === 'interrupted') ac.resume();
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

// Souffle filtré (frottement, coup de vent) : bruit blanc passé dans un filtre qui glisse de f1 à f2 ;
// pan [de, à] : le son traverse de gauche (−1) à droite (1)
function swish(start, dur, f1, f2, gain = 0.1, pan = null) {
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
  let out = src.connect(f).connect(g);
  if (pan && a.createStereoPanner) {
    const p = a.createStereoPanner();
    p.pan.setValueAtTime(pan[0], t); p.pan.linearRampToValueAtTime(pan[1], t + dur);
    out = out.connect(p);
  }
  out.connect(a.destination);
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
  // Les fêtes de Bao (js/bao-fin.js) : tambour de la danse du lion, cymbale, sceau, clochette, pinceau…
  tambour() { tone(92, 0, 0.34, { gain: 0.34, slide: 0.55 }); swish(0, 0.07, 500, 160, 0.16); },
  cymbale() { swish(0, 0.9, 7500, 4200, 0.09); swish(0, 0.25, 3200, 6000, 0.06); },
  tampon() { tone(130, 0, 0.14, { gain: 0.26, slide: 0.6 }); swish(0, 0.06, 900, 260, 0.14); },
  clochette() { [[1568, 0.08], [3763, 0.025], [2093, 0.05]].forEach(([f, g], i) => tone(f, i * 0.12, 1.3, { gain: g })); },
  pinceau() { swish(0, 0.3, 2600, 1100, 0.07); },
  hop() { tone(380, 0, 0.16, { type: 'triangle', gain: 0.1, slide: 2.2 }); },
  wa() { tone(330, 0, 0.34, { type: 'triangle', gain: 0.12, slide: 1.9 }); tone(660, 0.02, 0.3, { gain: 0.04, slide: 1.9 }); },
  pop() { tone(880, 0, 0.07, { gain: 0.14, slide: 0.45 }); tone(1480, 0.05, 0.14, { type: 'triangle', gain: 0.06 }); },
  magie() { PENTA.concat(PENTA.map(f => f * 2)).forEach((f, i) => tone(f, i * 0.045, 0.3, { type: 'triangle', gain: 0.05 })); swish(0, 0.5, 1500, 6000, 0.05); },
  // Bao vivant à l'Accueil : il éternue au printemps, grelotte en hiver
  rafale() { swish(0, 1.9, 260, 1300, 0.13, [-1, 1]); swish(0.25, 1.5, 2600, 900, 0.05, [-0.9, 1]); },
  envol() { swish(0, 2.3, 300, 900, 0.1, [-1, 1]); swish(0.6, 1.4, 1800, 700, 0.05, [-0.5, 1]); },
  atchoum() { swish(0, 0.25, 800, 1600, 0.06); swish(0.32, 0.18, 3000, 900, 0.16); },
  brr() { for (let i = 0; i < 6; i++) tone(170 + (i % 2) * 14, i * 0.06, 0.07, { type: 'triangle', gain: 0.06 }); },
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

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  sfx('envol');
  setTimeout(() => d.remove(), 2600);
}

/* ---------- Danse du lion (舞狮) : Bao traverse l'écran sous le costume, au son du tambour ---------- */

// Le corps du lion : un dos rouge à écailles d'or et franges, quatre pattes de panda en pantalon orange
const PATTE = (x, cls) => `<g class="${cls}"><rect x="${x}" y="60" width="13" height="16" rx="3" fill="#f08a24"/><rect x="${x + 1}" y="74" width="11" height="16" rx="4" fill="#2b2624"/><ellipse cx="${x + 6.5}" cy="90" rx="8" ry="4" fill="#2b2624"/></g>`;
const LION_CORPS = `<svg viewBox="0 0 190 100" aria-hidden="true">${PATTE(22, 'pas-a')}${PATTE(46, 'pas-b')}${PATTE(116, 'pas-b')}${PATTE(140, 'pas-a')}
  <path d="M6 66Q4 30 50 24Q100 14 150 24Q186 32 188 62L190 70Q98 80 4 72Z" fill="#d8262c"/>
  <path d="M14 46q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0M10 60q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0q8-10 16 0" fill="none" stroke="#f6c84c" stroke-width="2.4" opacity=".9"/>
  <path d="M20 30Q95 6 176 34" fill="none" stroke="#fff6e0" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 5"/>
  <path d="M4 72Q98 80 190 70" fill="none" stroke="#f6c84c" stroke-width="9" stroke-dasharray="3 3"/>
  <path d="M8 56q-12-6-6-20q4 8 10 8" fill="#fff6e0" stroke="#f6c84c" stroke-width="2"/></svg>`;
export function danseLion() {
  // « Dong, dong, qiang ! » trois fois
  [0, 0.42, 0.84, 1.7, 2.12, 2.54, 3.4, 3.82, 4.24].forEach((t, i) => setTimeout(() => sfx(i % 3 === 2 ? 'cymbale' : 'tambour'), 300 + t * 1000));
  if (reduced()) return;
  const d = document.createElement('div');
  d.className = 'fx-lion';
  d.innerHTML = `<span class="fx-lion-corps">${LION_CORPS}</span><span class="fx-lion-tete">${art('lion')}${art('lion')}</span>`;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 6400);
}

/* ---------- Effets de scène : pétales de prunier (trophée d'or), lanternes qui montent (niveau) ---------- */

export function scene(kind) {
  if (reduced()) return;
  const layer = document.createElement('div');
  layer.className = `fx-scene fx-${kind}`;
  const r = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
  layer.innerHTML = Array.from({ length: kind === 'petales' ? 30 : 11 }, (_, i) =>
    `<i style="left:${r(2, 96)}%;--d:${r(0, 2.4)}s;--t:${r(3.4, 5.2)}s;--s:${r(0.6, 1.3)};--x:${r(-50, 50)}px;--r:${r(-300, 300)}deg">${kind === 'lanternes' ? art('lanterne') : ''}</i>`).join('');
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 8000);
}

/* ---------- Écran de démarrage ---------- */

export function splash() {
  const el = document.getElementById('splash');
  if (!el) return;
  setTimeout(() => el.classList.add('hide'), reduced() ? 100 : 900);
  setTimeout(() => el.remove(), 1500);
}

// 4D aux grands moments : l'écran tremble (force 1 à 2), et une rafale de feuilles et de pétales traverse tout l'écran
export function secousse(force = 1) {
  if (reduced()) return;
  for (const el of document.querySelectorAll('#view, #sheet.open .sheet-panel, #reward.open .reward-card')) {
    el.style.setProperty('--f', force);
    el.classList.remove('fx-secousse');
    void el.offsetWidth; // relance l'animation si elle tourne déjà
    el.classList.add('fx-secousse');
    setTimeout(() => el.classList.remove('fx-secousse'), 700);
  }
}
export function rafale() {
  if (reduced()) return;
  const r = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
  const COULEURS = ['#7fae5a', '#a7cd8b', '#f4a7b9', '#e27993', '#e7b84a', '#fff3f6'];
  const layer = document.createElement('div');
  layer.className = 'fx-rafale';
  layer.innerHTML = Array.from({ length: 26 }, (_, i) =>
    `<i style="--y:${r(5, 90)}%;--d:${r(0, 0.9)}s;--t:${r(1.4, 2.4)}s;--s:${r(0.6, 1.4)};--w:${r(-90, 90)}px;--r:${r(-540, 540)}deg;--c:${COULEURS[i % COULEURS.length]}"></i>`).join('')
    + Array.from({ length: 6 }, () => `<b style="--y:${r(10, 85)}%;--d:${r(0, 0.6)}s;--t:${r(0.9, 1.3)}s;--w:${r(-20, 20)}px"></b>`).join('');
  document.body.appendChild(layer);
  sfx('rafale');
  setTimeout(() => layer.remove(), 4000);
}
