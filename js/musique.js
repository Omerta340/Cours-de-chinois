// Musique du jardin : une mélodie tendre et lente au guzheng (古筝), composée pour l'app, sur la gamme pentatonique de ré,
// posée sur une nappe douce (quinte tenue). Dans le jardin, un fond de nature tourne à part : ruisseau qui murmure et fait
// des bulles, feuillage dans le vent, et selon l'heure des oiseaux (dont le coucou, 布谷) ou des grillons.
// Tout est synthétisé par l'app (cordes pincées « Karplus-Strong »), une seule fois, puis joué en boucle. Aucun fichier.
import { load, save, sheetHooks } from './core.js';
import { audioCtx } from './fx.js';
import { rnd, pluck, bend, add, roomEcho } from './cordes.js';

const BPM = 56;
const BEAT = 60 / BPM;
// Notes MIDI de la gamme pentatonique de ré (ré, mi, fa#, la, si)
const N = { D3: 50, A2: 45, B2: 47, E3: 52, Fs3: 54, A3: 57, B3: 59, D4: 62, E4: 64, Fs4: 66, A4: 69, B4: 71, D5: 74, E5: 76, Fs5: 78, A5: 81 };
const hzOf = m => 440 * 2 ** ((m - 69) / 12);

// La mélodie : [note, durée en temps, ornement] ; ornement : 'b' = note glissée vers le haut (按音), 'v' = vibrato (揉弦), 'g' = glissando final (花指)
const MELODY = [
  // Phrase 1
  ['A4', 1], ['B4', 1], ['D5', 2, 'v'], ['B4', 1], ['A4', 1], ['Fs4', 2, 'b'],
  ['E4', 1], ['Fs4', 1], ['A4', 1], ['B4', 1], ['A4', 3, 'v'], [null, 1],
  // Phrase 2
  ['D5', 1], ['E5', 1], ['D5', 1], ['B4', 1], ['A4', 1], ['B4', 1], ['A4', 2, 'b'],
  ['Fs4', 1], ['E4', 1], ['D4', 1], ['E4', 1], ['Fs4', 3, 'v'], [null, 1],
  // Phrase 3
  ['A4', 1], ['B4', 1], ['D5', 1], ['E5', 1], ['Fs5', 2, 'v'], ['E5', 1], ['D5', 1],
  ['B4', 1], ['D5', 1], ['B4', 1], ['A4', 1], ['Fs4', 3, 'b'], [null, 1],
  // Phrase 4 (cadence)
  ['B4', 1], ['A4', 1], ['Fs4', 1], ['E4', 1], ['D4', 1], ['E4', 1], ['Fs4', 1], ['A4', 1],
  ['B4', 1], ['A4', 1], ['Fs4', 1], ['E4', 1], ['D4', 3, 'g'], [null, 1],
];
// Accompagnement de la main gauche : une basse par mesure (fondamentale puis quinte), en arpège doux
const BASS = ['D3', 'B2', 'E3', 'A2', 'D3', 'B2', 'E3', 'A2', 'D3', 'A2', 'B2', 'A2', 'B2', 'E3', 'A2', 'D3'];

// Compose la boucle entière (environ une minute), en rendant la main au navigateur entre deux phrases
async function compose(ac) {
  const sr = ac.sampleRate;
  const beats = MELODY.reduce((t, [, d]) => t + d, 0);
  const total = Math.round(sr * (beats * BEAT + 0.5));
  const mix = [new Float32Array(total), new Float32Array(total)];
  const cache = new Map();
  const note = (m, dur, bright, seed) => {
    const key = `${m}|${dur}|${bright}|${seed % 3}`;
    if (!cache.has(key)) cache.set(key, pluck(sr, hzOf(m), dur, bright, seed % 3 + 1));
    return cache.get(key);
  };
  const yieldNow = () => new Promise(r => setTimeout(r, 0));
  // Mélodie
  let t = 0, i = 0;
  for (const [name, d, orn] of MELODY) {
    if (name) {
      const m = N[name];
      const dur = Math.min(5, d * BEAT + 1.8);
      let s = bend(note(m, dur, 0.38, i), sr, orn);
      // Petite note d'appui avant les notes longues (前倚音)
      if (d >= 2 && orn !== 'g') add(mix, note(m - 2, 0.5, 0.3, i + 1), Math.round((t - 0.08) * sr), 0.07, 0.1);
      add(mix, s, Math.round(t * sr), 0.27, 0.08);
      // Glissando final : cascade rapide de cordes vers le grave, puis la tonique
      if (orn === 'g') {
        const run = ['A5', 'Fs5', 'E5', 'D5', 'B4', 'A4', 'Fs4', 'E4'];
        run.forEach((n2, k) => add(mix, note(N[n2], 1.6, 0.35, k), Math.round((t - 0.6 + k * 0.065) * sr), 0.05, 0.2));
      }
    }
    t += d * BEAT; i++;
    if (i % 8 === 0) await yieldNow();
  }
  // Basses : fondamentale sur le premier temps, quinte et octave en arpège, tout en douceur
  BASS.forEach((name, bar) => {
    const m = N[name], at = bar * 4 * BEAT;
    add(mix, note(m, 3.6, 0.22, bar), Math.round(at * sr), 0.2, -0.25);
    add(mix, note(m + 7, 2.4, 0.22, bar + 1), Math.round((at + BEAT * 1.5) * sr), 0.08, -0.15);
    add(mix, note(m + 12, 2.4, 0.25, bar + 2), Math.round((at + BEAT * 2.5) * sr), 0.06, -0.1);
  });
  // La nappe : la quinte de chaque mesure, tenue, qui monte et s'éteint lentement (comme un orgue à bouche, 笙, très loin)
  for (let bar = 0; bar < BASS.length; bar++) {
    for (const [dm, pan] of [[12, -0.3], [19, 0.3]]) {
      const f = hzOf(N[BASS[bar]] + dm), len = Math.round(sr * (4 * BEAT + 2.4)), s = new Float32Array(len), att = sr * 1.6, fin = sr * 2.4;
      // Un point qui tourne (sans Math.sin à chaque échantillon) ; le léger vibrato est remis à jour tous les 128 échantillons
      let re = 1, im = 0, cr = 1, ci = 0;
      for (let k = 0; k < len; k++) {
        if (k % 128 === 0) { const w = 2 * Math.PI * f * (1 + 0.002 * Math.sin(k / sr * 2 * Math.PI * 4.3)) / sr, n = Math.hypot(re, im); cr = Math.cos(w); ci = Math.sin(w); re /= n; im /= n; }
        const nr = re * cr - im * ci; im = re * ci + im * cr; re = nr;
        s[k] = (im + 0.24 * re * im) * Math.min(1, k / att, (len - k) / fin);
      }
      add(mix, s, Math.round(bar * 4 * BEAT * sr), 0.022, pan);
    }
    await yieldNow();
  }
  // Fondu aux bords pour que la boucle s'enchaîne sans clic
  const edge = Math.round(sr * 0.4);
  for (let k = 0; k < edge; k++) { const g = k / edge; mix[0][k] *= g; mix[1][k] *= g; mix[0][total - 1 - k] *= g; mix[1][total - 1 - k] *= g; }
  const buf = ac.createBuffer(2, total, sr);
  buf.getChannelData(0).set(mix[0]);
  buf.getChannelData(1).set(mix[1]);
  return buf;
}

/* ---------- Lecture ---------- */

// Le fond de nature (47 s, pour ne pas retomber en même temps que la mélodie) ; cle : 'jour', 'nuit' ou 'pluie'
function ton(sr, f, d, vers = f) {
  const n = Math.round(sr * d), s = new Float32Array(n);
  let ph = 0;
  for (let k = 0; k < n; k++) { const u = k / n; ph += 2 * Math.PI * (f + (vers - f) * u) / sr; s[k] = (Math.sin(ph) + 0.15 * Math.sin(2 * ph)) * Math.sin(Math.PI * u) ** 1.5; }
  return s;
}
async function composeNature(ac, cle) {
  const sr = ac.sampleRate, total = Math.round(sr * 47), X = Math.round(sr * 1.5);
  const mix = [new Float32Array(total + X), new Float32Array(total + X)], [L, R] = mix;
  const r = rnd({ jour: 3, nuit: 5, pluie: 8 }[cle]), pause = () => new Promise(res => setTimeout(res, 0));
  // Le murmure grave du ruisseau qui ondule, et le feuillage qui frémit quand le vent enfle (toutes les 12 s environ)
  let a = 0, b = 0, c = 0;
  for (let k = 0; k < L.length; k++) {
    const x = r() * 2 - 1, t = k / sr;
    a += (x - a) * 0.05; b += (a - b) * 0.08; c += (x - c) * 0.45;
    const murmure = b * 0.09 * (0.75 + 0.25 * Math.sin(t * 0.6) * Math.sin(t * 0.21 + 2));
    const feuilles = (x - c) * 0.012 * Math.max(0, Math.sin(t * 0.535 - 1)) ** 3 * (0.6 + 0.4 * Math.sin(t * 19 + 3 * Math.sin(t * 5)));
    L[k] += murmure + feuilles; R[k] += murmure * 0.85 + feuilles * 0.6;
    if (k % (sr * 4) === 0) await pause();
  }
  // Les bulles du ruisseau : des centaines de petites notes qui montent très vite et s'éteignent, par grappes
  for (let t = 0; t < 47;) {
    t += r() < 0.25 ? 0.02 + r() * 0.05 : 0.05 + r() * 0.2;
    const f0 = 380 + r() ** 2 * 1100, n = Math.round(sr * (0.018 + r() * 0.03)), s = new Float32Array(n);
    let ph = 0;
    for (let k = 0; k < n; k++) { const u = k / n; ph += 2 * Math.PI * f0 * (1 + 0.9 * u) / sr; s[k] = Math.sin(ph) * (1 - u) ** 2 * Math.min(1, k / 40); }
    add(mix, s, Math.round(t * sr), 0.003 + r() * 0.006, r() * 0.8 - 0.4);
  }
  await pause();
  if (cle === 'jour') {
    // Le coucou (布谷鸟), au loin : « bu-gu », deux ou trois fois
    for (const at of [6 + r() * 6, 29 + r() * 8]) for (let i = 0, n = 2 + Math.floor(r() * 2); i < n; i++) {
      add(mix, ton(sr, 700, 0.2, 690), Math.round((at + i * 1.05) * sr), 0.012, -0.5);
      add(mix, ton(sr, 585, 0.34, 570), Math.round((at + i * 1.05 + 0.27) * sr), 0.012, -0.5);
    }
    // Des passereaux : de courtes phrases qui trillent, de tous côtés
    for (let p = 0; p < 6; p++) {
      const at = r() * 44, pan = r() * 1.2 - 0.6, base = 2600 + r() * 1600;
      for (let i = 0, n = 4 + Math.floor(r() * 6); i < n; i++) { const f = base * (1 + (r() - 0.5) * 0.25); add(mix, ton(sr, f, 0.05 + r() * 0.07, f * (r() < 0.5 ? 1.25 : 0.8)), Math.round((at + i * 0.1) * sr), 0.006, pan); }
    }
  } else if (cle === 'nuit') {
    // Deux grillons, chacun à son rythme : trois petites impulsions aiguës, encore et encore
    for (const [f, per, pan, g] of [[4300, 0.62, -0.5, 0.004], [4750, 0.87, 0.45, 0.003]]) {
      const p = ton(sr, f, 0.018);
      for (let t = r() * per; t < 47; t += per * (0.9 + r() * 0.2)) if (r() > 0.12) for (let i = 0; i < 3; i++) add(mix, p, Math.round((t + i * 0.034) * sr), g, pan);
    }
  }
  // La fin se fond dans le début : la boucle tourne sans couture
  for (let k = 0; k < X; k++) { const g = k / X; L[k] = L[k] * g + L[total + k] * (1 - g); R[k] = R[k] * g + R[total + k] * (1 - g); }
  const buf = ac.createBuffer(2, total, sr);
  buf.getChannelData(0).set(L.subarray(0, total));
  buf.getChannelData(1).set(R.subarray(0, total));
  return buf;
}

let loopBuf = null, composing = null, src = null, master = null, wanted = false;
let natSrc = null, natGain = null, natCle = '';
const natBufs = {};
// Le fond de nature suit le jardin ouvert (son heure, sa pluie) ; au village, il n'y en a pas
function natureCle() {
  const svg = document.querySelector('#sheet.open .garden-sheet .garden-svg');
  if (!master || !svg || svg.closest('.village-sheet')) return '';
  return svg.dataset.meteo === 'pluie' ? 'pluie' : svg.dataset.heure === 'nuit' ? 'nuit' : 'jour';
}
async function nature() {
  const ac = audioCtx(), cle = natureCle();
  if (!ac || cle === natCle) return;
  natCle = cle;
  if (natSrc) {
    const s = natSrc, g = natGain;
    natSrc = natGain = null;
    g.gain.setTargetAtTime(0, ac.currentTime, 0.5);
    setTimeout(() => { try { s.stop(); } catch { /* déjà arrêté */ } g.disconnect(); }, 2500);
  }
  if (!cle) return;
  const buf = await (natBufs[cle] ||= composeNature(ac, cle));
  if (natCle !== cle || !master || natSrc) return;
  natGain = ac.createGain();
  natGain.gain.setValueAtTime(0, ac.currentTime);
  natGain.gain.linearRampToValueAtTime(1, ac.currentTime + 4);
  natSrc = ac.createBufferSource();
  natSrc.buffer = buf;
  natSrc.loop = true;
  natSrc.connect(natGain).connect(master);
  natSrc.start();
}
export const musicOn = () => load('jardinMusique', true) !== false;

async function play() {
  const ac = audioCtx();
  if (!ac || !wanted || src) return;
  if (!loopBuf) {
    composing ||= compose(ac);
    loopBuf = await composing;
  }
  if (!wanted || src) return;
  master = ac.createGain();
  master.gain.setValueAtTime(0, ac.currentTime);
  master.gain.linearRampToValueAtTime(0.5, ac.currentTime + 3);
  // Les aigus des cordes adoucis, et un peu plus d'écho : le son est plus feutré
  const dry = ac.createGain(), wet = ac.createGain(), echo = roomEcho(ac), doux = ac.createBiquadFilter();
  dry.gain.value = 0.8; wet.gain.value = 0.38;
  doux.type = 'lowpass'; doux.frequency.value = 3600; doux.Q.value = 0.5;
  src = ac.createBufferSource();
  src.buffer = loopBuf;
  src.loop = true;
  src.connect(doux);
  doux.connect(dry).connect(master);
  doux.connect(echo).connect(wet).connect(master);
  master.connect(ac.destination);
  src.start();
  nature();
}

function stop(fade = 1.2) {
  wanted = false;
  const ac = audioCtx();
  if (!src || !ac) return;
  const s = src, m = master, n = natSrc;
  src = null; master = null; natSrc = natGain = null; natCle = '';
  m.gain.cancelScheduledValues(ac.currentTime);
  m.gain.setValueAtTime(m.gain.value, ac.currentTime);
  m.gain.linearRampToValueAtTime(0, ac.currentTime + fade);
  setTimeout(() => { [s, n].forEach(x => { try { x?.stop(); } catch { /* déjà arrêtée */ } }); m.disconnect(); }, fade * 1000 + 100);
}

// À l'ouverture du jardin (appelé pendant le toucher, ce qui autorise le son sur iPhone)
export function gardenMusicStart() {
  if (!musicOn()) return;
  wanted = true;
  play();
}
export function gardenMusicStop() { stop(); }
export function gardenMusicToggle() {
  const on = !musicOn();
  save('jardinMusique', on);
  if (on) gardenMusicStart(); else stop(0.6);
  return on;
}
// Le jardin se ferme ou l'app passe en arrière-plan : la musique s'éteint doucement
export function gardenMusicCheck() {
  const open = !!document.querySelector('#sheet.open .garden-sheet');
  if (!open || document.hidden) stop();
  else if (musicOn() && !src && !wanted) { wanted = true; play(); }
  else nature();
}
document.addEventListener('visibilitychange', gardenMusicCheck);
sheetHooks.push(gardenMusicCheck);
