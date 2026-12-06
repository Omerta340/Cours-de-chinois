// Musique du jardin : une mélodie tendre au guzheng (古筝), composée pour l'app, sur la gamme pentatonique de ré,
// avec un ruisseau et quelques oiseaux en fond. Tout est synthétisé par l'app (cordes pincées « Karplus-Strong »),
// une seule fois, puis joué en boucle avec un léger écho de salle. Aucun fichier à télécharger.
import { load, save, sheetHooks } from './core.js';
import { audioCtx } from './fx.js';
import { rnd, pluck, bend, add, roomEcho } from './cordes.js';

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
