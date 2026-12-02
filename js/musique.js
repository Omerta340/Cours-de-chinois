// Musique du jardin : une mélodie tendre au guzheng (古筝), composée pour l'app, sur la gamme pentatonique de ré,
// avec un ruisseau et quelques oiseaux en fond. Tout est synthétisé par l'app (cordes pincées « Karplus-Strong »),
// une seule fois, puis joué en boucle avec un léger écho de salle. Aucun fichier à télécharger.
import { load, save, sheetHooks } from './core.js';
import { audioCtx } from './fx.js';

const BPM = 66;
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

function rnd(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

// Une corde pincée : bruit filtré dans une ligne à retard (Karplus-Strong), son brillant qui s'éteint doucement.
// Un filtre « passe-tout » règle la longueur de corde au centième près : chaque note sonne juste.
function pluck(sr, freq, dur, bright = 0.5, seed = 1) {
  // La boucle retarde de n − ½ échantillons (moyenne de deux voisins), plus la fraction réglée par le passe-tout
  const exact = sr / freq + 0.5;
  const n = Math.max(2, Math.floor(exact));
  const frac = exact - n, C = (1 - frac) / (1 + frac);
  const buf = new Float32Array(n);
  const r = rnd(seed * 7919 + Math.round(freq));
  let prev = 0;
  for (let i = 0; i < n; i++) { const x = r() * 2 - 1; prev = prev + (x - prev) * (0.35 + bright * 0.5); buf[i] = prev; }
  const len = Math.round(sr * dur);
  const out = new Float32Array(len);
  const decay = 0.9965 + (freq < 150 ? 0.0025 : 0);
  let i = 0, apX = 0, apY = 0;
  for (let k = 0; k < len; k++) {
    const j = (i + 1) % n;
    const v = buf[i];
    const avg = (v + buf[j]) * 0.5 * decay;
    apY = C * avg + apX - C * apY; apX = avg;
    buf[i] = apY;
    out[k] = v;
    i = j;
  }
  // Fondu de fin
  const fade = Math.round(sr * 0.25);
  for (let k = 0; k < Math.min(fade, len); k++) out[len - 1 - k] *= k / fade;
  return out;
}

// Lecture à vitesse variable : glissé (按音), vibrato (揉弦)
function bend(src, sr, kind) {
  if (!kind || kind === 'g') return src;
  const out = new Float32Array(src.length);
  let pos = 0;
  for (let k = 0; k < out.length; k++) {
    const t = k / sr;
    const cents = kind === 'b'
      ? (t > 0.35 ? Math.min(1, (t - 0.35) / 0.25) * 200 * Math.max(0, 1 - Math.max(0, t - 1.2) / 0.4) : 0)
      : (t > 0.4 ? Math.sin(2 * Math.PI * 5.2 * t) * 22 * Math.min(1, (t - 0.4) / 0.4) : 0);
    const a = Math.floor(pos), f = pos - a;
    out[k] = a + 1 < src.length ? src[a] * (1 - f) + src[a + 1] * f : 0;
    pos += 2 ** (cents / 1200);
  }
  return out;
}

const add = (dst, src, at, gain, pan = 0) => {
  const [L, R] = dst;
  const gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
  for (let k = 0; k < src.length && at + k < L.length; k++) { L[at + k] += src[k] * gl; R[at + k] += src[k] * gr; }
};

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
      const dur = Math.min(4.5, d * BEAT + 1.6);
      let s = bend(note(m, dur, 0.55, i), sr, orn);
      // Petite note d'appui avant les notes longues (前倚音)
      if (d >= 2 && orn !== 'g') add(mix, note(m - 2, 0.5, 0.4, i + 1), Math.round((t - 0.08) * sr), 0.12, 0.1);
      add(mix, s, Math.round(t * sr), 0.34, 0.08);
      // Glissando final : cascade rapide de cordes vers le grave, puis la tonique
      if (orn === 'g') {
        const run = ['A5', 'Fs5', 'E5', 'D5', 'B4', 'A4', 'Fs4', 'E4'];
        run.forEach((n2, k) => add(mix, note(N[n2], 1.6, 0.5, k), Math.round((t - 0.6 + k * 0.065) * sr), 0.1, 0.2));
      }
    }
    t += d * BEAT; i++;
    if (i % 8 === 0) await yieldNow();
  }
  // Basses : fondamentale sur le premier temps, quinte et octave en arpège
  BASS.forEach((name, bar) => {
    const m = N[name], at = bar * 4 * BEAT;
    add(mix, note(m, 3.6, 0.3, bar), Math.round(at * sr), 0.24, -0.25);
    add(mix, note(m + 7, 2.4, 0.3, bar + 1), Math.round((at + BEAT * 1.5) * sr), 0.12, -0.15);
    add(mix, note(m + 12, 2.4, 0.35, bar + 2), Math.round((at + BEAT * 2.5) * sr), 0.1, -0.1);
  });
  await yieldNow();
  // Le ruisseau : bruit très adouci, qui ondule lentement
  const r = rnd(11);
  let lp = 0, lp2 = 0;
  for (let k = 0; k < total; k++) {
    const x = r() * 2 - 1;
    lp += (x - lp) * 0.06; lp2 += (lp - lp2) * 0.12;
    const swell = 0.6 + 0.4 * Math.sin(k / sr * 0.7) * Math.sin(k / sr * 0.23 + 1);
    const w = lp2 * 0.045 * swell;
    mix[0][k] += w; mix[1][k] += w * 0.9;
  }
  await yieldNow();
  // Quelques oiseaux, de loin
  const rb = rnd(5);
  for (let c = 0; c < 7; c++) {
    const at = rb() * (total / sr - 3), pan = rb() * 1.4 - 0.7, f0 = 2600 + rb() * 1400;
    for (let n = 0; n < 2 + Math.floor(rb() * 3); n++) {
      const len = Math.round(sr * (0.07 + rb() * 0.05)), chirp = new Float32Array(len);
      let ph = 0;
      for (let k = 0; k < len; k++) {
        const u = k / len, f = f0 * (1 + 0.35 * Math.sin(u * Math.PI)) + 120 * Math.sin(k / sr * 2 * Math.PI * 38);
        ph += 2 * Math.PI * f / sr;
        chirp[k] = Math.sin(ph) * Math.sin(u * Math.PI) ** 2;
      }
      add(mix, chirp, Math.round((at + n * 0.13) * sr), 0.018, pan);
    }
  }
  // Fondu aux bords pour que la boucle s'enchaîne sans clic
  const edge = Math.round(sr * 0.4);
  for (let k = 0; k < edge; k++) { const g = k / edge; mix[0][k] *= g; mix[1][k] *= g; mix[0][total - 1 - k] *= g; mix[1][total - 1 - k] *= g; }
  const buf = ac.createBuffer(2, total, sr);
  buf.getChannelData(0).set(mix[0]);
  buf.getChannelData(1).set(mix[1]);
  return buf;
}

// Écho d'une petite salle de bois : bruit qui s'éteint en 2 secondes
function roomEcho(ac) {
  const len = Math.round(ac.sampleRate * 2.2), ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch), r = rnd(ch + 3);
    for (let k = 0; k < len; k++) d[k] = (r() * 2 - 1) * (1 - k / len) ** 3;
  }
  const conv = ac.createConvolver();
  conv.buffer = ir;
  return conv;
}

/* ---------- Lecture ---------- */

let loopBuf = null, composing = null, src = null, master = null, wanted = false;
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
  master.gain.linearRampToValueAtTime(0.55, ac.currentTime + 3);
  const dry = ac.createGain(), wet = ac.createGain(), echo = roomEcho(ac);
  dry.gain.value = 0.85; wet.gain.value = 0.28;
  src = ac.createBufferSource();
  src.buffer = loopBuf;
  src.loop = true;
  src.connect(dry).connect(master);
  src.connect(echo).connect(wet).connect(master);
  master.connect(ac.destination);
  src.start();
}

function stop(fade = 1.2) {
  wanted = false;
  const ac = audioCtx();
  if (!src || !ac) return;
  const s = src, m = master;
  src = null; master = null;
  m.gain.cancelScheduledValues(ac.currentTime);
  m.gain.setValueAtTime(m.gain.value, ac.currentTime);
  m.gain.linearRampToValueAtTime(0, ac.currentTime + fade);
  setTimeout(() => { try { s.stop(); } catch { /* déjà arrêtée */ } m.disconnect(); }, fade * 1000 + 100);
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
}
document.addEventListener('visibilitychange', gardenMusicCheck);
sheetHooks.push(gardenMusicCheck);
