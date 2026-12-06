// Musiques de victoire, composées pour l'app dans l'esprit d'un petit orchestre chinois :
// guzheng (cordes pincées), dizi (flûte de bambou), tambour (堂鼓), bloc de bois (木鱼), cymbales (镲) et gong (锣).
// Le motif « dong dong qiang » (咚咚锵) est la ponctuation classique de l'opéra chinois.
// Trois tailles : 'petite' (un jeu, un tracé, un badge), 'moyenne' (une partie réussie, sans faute…),
// 'grande' (une unité, un brevet, un examen, un nouveau niveau). Tout est synthétisé : aucun fichier à télécharger.
import { rnd, pluck, bend, add, roomEcho } from './cordes.js';

const hzOf = m => 440 * 2 ** ((m - 69) / 12);
// Gamme pentatonique de sol (sol, la, si, ré, mi), en notes MIDI
const N = { G3: 55, D4: 62, E4: 64, G4: 67, A4: 69, B4: 71, D5: 74, E5: 76, G5: 79, A5: 81, B5: 83, D6: 86 };

/* ---------- Instruments ---------- */

// On rend la main au navigateur entre deux notes : la composition ne fige jamais l'écran
const breathe = () => new Promise(r => setTimeout(r, 0));

// Flûte de bambou : son doux, un peu de souffle, vibrato sur les notes tenues
function dizi(sr, freq, dur, seed = 1) {
  const len = Math.round(sr * (dur + 0.12));
  const out = new Float32Array(len);
  const r = rnd(seed * 31 + 7);
  let ph = 0, br = 0;
  for (let k = 0; k < len; k++) {
    const t = k / sr;
    const vib = t > 0.16 ? Math.sin(2 * Math.PI * 5.6 * t) * 0.011 * Math.min(1, (t - 0.16) / 0.25) : 0;
    ph += 2 * Math.PI * freq * (1 + vib) / sr;
    const env = Math.min(1, t / 0.035) * (t > dur ? Math.max(0, 1 - (t - dur) / 0.12) : 1) * (1 - 0.18 * t / (dur + 0.12));
    br += ((r() * 2 - 1) - br) * 0.18;
    out[k] = env * (Math.sin(ph) + 0.32 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph) + br * 0.09);
  }
  return out;
}

// Gong : des harmoniques graves qui s'épanouissent puis résonnent ; le grand gong descend un peu, le petit monte.
// Ses harmoniques sont toutes graves : on les calcule 4 fois moins souvent, puis on relie les points (bien plus rapide).
function gong(sr, dur, f0, glide = 0.96) {
  const len = Math.round(sr * dur), D = 4, lr = sr / D, n = Math.ceil(len / D) + 1;
  const low = new Float32Array(n);
  const parts = [[1, 1, 1], [1.52, 0.6, 0.75], [2.03, 0.45, 0.55], [2.63, 0.32, 0.4], [3.2, 0.22, 0.3], [4.1, 0.14, 0.22], [5.3, 0.09, 0.15]];
  const P = parts.map(([ratio, amp, life], i) => ({
    w: 2 * Math.PI * f0 * ratio / lr, amp, ph: 0, bloom: 1,
    kb: Math.exp(-1 / (lr * (0.01 + i * 0.012))), env: 1, ke: Math.exp(-1 / (lr * dur * 0.32 * life)),
  }));
  const glideEnd = Math.round(lr * 0.35);
  for (let k = 0; k < n; k++) {
    const g = k < glideEnd ? 1 + (glide - 1) * k / glideEnd : glide;
    let v = 0;
    for (const p of P) {
      p.ph += p.w * g;
      p.bloom *= p.kb; p.env *= p.ke;
      v += Math.sin(p.ph) * p.amp * (1 - p.bloom) * p.env;
    }
    low[k] = v * 0.5;
  }
  // Le coup de mailloche, lui, est aigu : il reste calculé à chaque échantillon
  const out = new Float32Array(len);
  const r = rnd(Math.round(f0)), kHit = Math.exp(-1 / (sr * 0.012));
  let lp = 0, hit = 0.6;
  for (let k = 0; k < len; k++) {
    const j = k / D, a = j | 0, f = j - a;
    out[k] = low[a] * (1 - f) + low[a + 1] * f;
    if (hit > 1e-4) { lp += ((r() * 2 - 1) - lp) * 0.3; out[k] += lp * hit; hit *= kHit; }
  }
  return out;
}

// Tambour : une peau grave qui descend vite, et le claquement de la baguette
function drum(sr, f0 = 92, dur = 0.5) {
  const len = Math.round(sr * dur);
  const out = new Float32Array(len);
  const r = rnd(Math.round(f0 * 3));
  let ph = 0, lp = 0;
  for (let k = 0; k < len; k++) {
    const t = k / sr;
    ph += 2 * Math.PI * f0 * (1 + 0.8 * Math.exp(-t / 0.028)) / sr;
    lp += ((r() * 2 - 1) - lp) * 0.25;
    out[k] = Math.sin(ph) * Math.exp(-t / 0.17) + lp * Math.exp(-t / 0.01) * 0.5;
  }
  return out;
}

// Bloc de bois : un « toc » sec
function woodblock(sr, f = 820) {
  const len = Math.round(sr * 0.12);
  const out = new Float32Array(len);
  for (let k = 0; k < len; k++) {
    const t = k / sr;
    out[k] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t / 0.022) + 0.45 * Math.sin(2 * Math.PI * f * 2.31 * t) * Math.exp(-t / 0.01);
  }
  return out;
}

// Cymbales : bruit aigu et métallique ; courtes (« cha ») ou longues (crash)
function cymbal(sr, dur = 0.9, seed = 2) {
  const len = Math.round(sr * dur);
  const out = new Float32Array(len);
  const r = rnd(seed * 101);
  // Des ondes carrées à des hauteurs sans rapport entre elles : le timbre du métal
  const ring = [3150, 4230, 5390, 6910, 8020].map(f => ({ step: f / sr, ph: 0 }));
  const ke = Math.exp(-1 / (sr * dur * 0.3)), att = Math.round(sr * 0.002);
  let x1 = 0, y1 = 0, env = 1;
  for (let k = 0; k < len; k++) {
    const x = r() * 2 - 1;
    // Filtre passe-haut : on ne garde que l'aigu
    y1 = 0.86 * (y1 + x - x1); x1 = x;
    let m = 0;
    for (const o of ring) { o.ph += o.step; if (o.ph >= 1) o.ph -= 1; m += o.ph < 0.5 ? 1 : -1; }
    out[k] = (y1 * 0.8 + m * 0.05) * env * (k < att ? k / att : 1);
    env *= ke;
  }
  return out;
}

// Pétards au loin
function crackle(sr, n = 14, seed = 9) {
  const len = Math.round(sr * (n * 0.075 + 0.2));
  const out = new Float32Array(len);
  const r = rnd(seed);
  for (let i = 0; i < n; i++) {
    const at = Math.round(sr * (i * 0.07 + r() * 0.04));
    const l = Math.round(sr * 0.04);
    const g = 0.5 + r() * 0.5;
    for (let k = 0; k < l && at + k < len; k++) out[at + k] += (r() * 2 - 1) * (1 - k / l) ** 3 * g;
  }
  return out;
}

/* ---------- Les trois musiques ---------- */

// Une ligne mélodique : [note, durée en temps, ornement] ; renvoie les notes datées
function line(notes, start, beat) {
  let t = start;
  return notes.map(([n, d, orn]) => { const x = { t, m: N[n], d: d * beat, orn }; t += d * beat; return x; });
}

// Guzheng : une note, avec sa petite note d'appui si elle est longue
function zheng(sr, mix, x, gain, pan = 0.15, seed = 1) {
  const s = bend(pluck(sr, hzOf(x.m), Math.min(3, x.d + 1.2), 0.6, seed % 3 + 1), sr, x.orn);
  add(mix, s, Math.round(x.t * sr), gain, pan);
}
// Glissando du guzheng (花指) : une cascade rapide de cordes qui monte vers la note visée
function gliss(sr, mix, t, to, gain) {
  const run = ['G3', 'D4', 'E4', 'G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'A5', 'B5', 'D6'].filter(n => N[n] < to).slice(-8);
  run.forEach((n, k) => add(mix, pluck(sr, hzOf(N[n]), 1.2, 0.55, k % 3 + 1), Math.round((t - (run.length - k) * 0.045) * sr), gain * 0.55, -0.2 + k * 0.05));
}
// Dong dong qiang : deux coups de tambour puis cymbales et gong ensemble
async function dongDongQiang(sr, mix, t, beat, big = false) {
  add(mix, drum(sr, 96), Math.round(t * sr), 0.5, -0.1);
  add(mix, drum(sr, 92), Math.round((t + beat) * sr), 0.55, -0.1);
  add(mix, cymbal(sr, big ? 1.6 : 0.8, 3), Math.round((t + 2 * beat) * sr), big ? 0.42 : 0.3, 0.25);
  await breathe();
  add(mix, gong(sr, big ? 3.6 : 2.2, big ? 118 : 150, 0.95), Math.round((t + 2 * beat) * sr), big ? 0.55 : 0.4, -0.05);
  add(mix, drum(sr, 84, 0.7), Math.round((t + 2 * beat) * sr), 0.55, -0.1);
}

const SCORES = {
  // Une montée de guzheng, un « toc », et une note qui chante au-dessus d'un petit gong
  async petite(sr) {
    const total = 2.1, mix = [new Float32Array(Math.round(sr * total)), new Float32Array(Math.round(sr * total))];
    line([['D4', 1], ['E4', 1], ['G4', 1], ['A4', 1], ['B4', 1], ['D5', 1]], 0.02, 0.06).forEach((x, i) => zheng(sr, mix, { ...x, d: 0.3 }, 0.2, -0.15 + i * 0.06, i));
    await breathe();
    add(mix, woodblock(sr), Math.round(0.37 * sr), 0.22, 0.3);
    zheng(sr, mix, { t: 0.42, m: N.G5, d: 1.3, orn: 'v' }, 0.42, 0.1, 2);
    zheng(sr, mix, { t: 0.42, m: N.D5, d: 1.2 }, 0.2, -0.1, 1);
    add(mix, dizi(sr, hzOf(N.G5), 0.9), Math.round(0.42 * sr), 0.13, 0.05);
    await breathe();
    add(mix, gong(sr, 1.6, 520, 1.05), Math.round(0.42 * sr), 0.13, -0.2);
    return mix;
  },
  // Tambour d'appel, une phrase de flûte doublée au guzheng, et « dong dong qiang » pour finir
  async moyenne(sr) {
    const beat = 0.15, total = 3.9;
    const mix = [new Float32Array(Math.round(sr * total)), new Float32Array(Math.round(sr * total))];
    add(mix, drum(sr, 98), 0, 0.45, -0.1);
    add(mix, drum(sr, 94), Math.round(0.16 * sr), 0.35, -0.1);
    add(mix, cymbal(sr, 0.5, 4), Math.round(0.32 * sr), 0.2, 0.25);
    const mel = line([['D5', 1], ['E5', 1], ['G5', 2], ['E5', 1], ['D5', 1], ['B4', 1], ['D5', 1], ['E5', 2], ['G5', 1], ['A5', 1], ['G5', 6, 'v']], 0.48, beat);
    for (const [i, x] of mel.entries()) {
      zheng(sr, mix, x, 0.3, 0.15, i);
      add(mix, dizi(sr, hzOf(x.m), Math.max(0.1, x.d - 0.02), i), Math.round(x.t * sr), 0.16, -0.05);
      if (i % 2 === 0 && i < mel.length - 1) add(mix, woodblock(sr, i % 4 ? 780 : 860), Math.round(x.t * sr), 0.12, 0.35);
      await breathe();
    }
    const last = mel[mel.length - 1];
    gliss(sr, mix, last.t, last.m, 0.3);
    await breathe();
    zheng(sr, mix, { t: last.t, m: N.B4, d: 1.4 }, 0.16, -0.15, 2);
    zheng(sr, mix, { t: last.t, m: N.D5, d: 1.4 }, 0.16, -0.05, 1);
    await breathe();
    await dongDongQiang(sr, mix, last.t + 0.05, beat * 1.3);
    return mix;
  },
  // Grand gong et roulement de tambour, fanfare de flûte et de guzheng, grand « dong dong qiang » et pétards
  async grande(sr) {
    const beat = 0.155, total = 6.4;
    const mix = [new Float32Array(Math.round(sr * total)), new Float32Array(Math.round(sr * total))];
    add(mix, gong(sr, 3.4, 108, 0.94), 0, 0.5, -0.05);
    await breathe();
    // Roulement qui s'accélère et enfle
    for (let i = 0, t = 0.12; i < 14; i++) { add(mix, drum(sr, 100 + (i % 2) * 6, 0.3), Math.round(t * sr), 0.12 + i * 0.025, -0.15); t += 0.09 - i * 0.004; }
    await breathe();
    add(mix, cymbal(sr, 1.2, 5), Math.round(0.95 * sr), 0.32, 0.25);
    add(mix, drum(sr, 88, 0.6), Math.round(0.95 * sr), 0.5, -0.1);
    await breathe();
    const mel = line([
      ['G4', 1], ['A4', 1], ['B4', 1], ['D5', 1], ['E5', 2], ['D5', 1], ['E5', 1], ['G5', 2], ['A5', 1], ['G5', 1],
      ['E5', 1], ['D5', 1], ['E5', 1], ['G5', 1], ['A5', 2], ['B5', 1], ['A5', 1], ['G5', 7, 'v'],
    ], 1.05, beat);
    for (const [i, x] of mel.entries()) {
      zheng(sr, mix, x, 0.28, 0.18, i);
      if (x.m >= N.D5) zheng(sr, mix, { ...x, m: x.m - 12, orn: null }, 0.12, -0.2, i + 1);
      add(mix, dizi(sr, hzOf(x.m), Math.max(0.1, x.d - 0.02), i), Math.round(x.t * sr), 0.17, -0.05);
      if (i % 2 === 0 && i < mel.length - 1) add(mix, woodblock(sr, i % 4 ? 780 : 860), Math.round(x.t * sr), 0.12, 0.35);
      if (i % 4 === 0 && i < mel.length - 1) add(mix, drum(sr, 100, 0.35), Math.round(x.t * sr), 0.22, -0.15);
      await breathe();
    }
    const last = mel[mel.length - 1];
    gliss(sr, mix, last.t, last.m, 0.36);
    await breathe();
    [N.B4, N.D5, N.G4].forEach((m, k) => zheng(sr, mix, { t: last.t, m, d: 1.8 }, 0.15, -0.2 + k * 0.1, k));
    await breathe();
    await dongDongQiang(sr, mix, last.t + 0.08, beat * 1.4, true);
    await breathe();
    await breathe();
    add(mix, crackle(sr, 16), Math.round((last.t + 0.9) * sr), 0.16, 0.4);
    add(mix, crackle(sr, 12, 4), Math.round((last.t + 1.15) * sr), 0.12, -0.4);
    return mix;
  },
};

/* ---------- Lecture ---------- */

const RANK = { petite: 1, moyenne: 2, grande: 3 };
const buffers = {};
let playing = null; // { level, src, gain, until }
let asked = null; // la dernière victoire demandée pendant qu'on la compose

// Compose une musique (une seule fois, sans figer l'écran) et la garde prête
function render(ac, level) {
  buffers[level] ||= SCORES[level](ac.sampleRate).then(mix => {
    // On ramène le plus fort à 0,9 pour que les trois musiques aient le même volume
    let peak = 0;
    for (const ch of mix) for (let k = 0; k < ch.length; k++) peak = Math.max(peak, Math.abs(ch[k]));
    const g = peak ? 0.9 / peak : 1;
    const fade = Math.round(ac.sampleRate * 0.3);
    const buf = ac.createBuffer(2, mix[0].length, ac.sampleRate);
    mix.forEach((ch, c) => {
      for (let k = 0; k < ch.length; k++) ch[k] *= g;
      for (let k = 0; k < fade; k++) ch[ch.length - 1 - k] *= k / fade;
      buf.getChannelData(c).set(ch);
    });
    return buf;
  }).catch(err => { delete buffers[level]; throw err; });
  return buffers[level];
}

// Prépare les trois musiques l'une après l'autre, dès le premier toucher
export async function prepareVictories(ac) {
  for (const l of ['petite', 'moyenne', 'grande']) {
    try { await render(ac, l); } catch { /* audio indisponible */ }
  }
}

// Joue une musique ; une victoire plus grande remplace la plus petite en cours, jamais l'inverse
export async function playVictory(ac, level = 'petite') {
  if (!SCORES[level]) return;
  if (asked && RANK[asked.level] >= RANK[level] && performance.now() - asked.at < 1500) return;
  const me = asked = { level, at: performance.now() };
  const buf = await render(ac, level);
  // Encore en train de se composer quand une plus grande victoire est arrivée : on la laisse passer
  if (asked !== me && RANK[asked.level] >= RANK[level]) return;
  // Trop tard pour fêter (téléphone très lent) : on ne joue pas une musique hors de propos
  if (performance.now() - me.at > 2500) return;
  const now = ac.currentTime;
  if (playing && playing.until > now) {
    if (RANK[level] <= RANK[playing.level]) return;
    const p = playing;
    p.gain.gain.cancelScheduledValues(now);
    p.gain.gain.setValueAtTime(p.gain.gain.value, now);
    p.gain.gain.linearRampToValueAtTime(0, now + 0.15);
    setTimeout(() => { try { p.src.stop(); } catch { /* déjà arrêtée */ } }, 250);
  }
  const src = ac.createBufferSource();
  const gain = ac.createGain(), dry = ac.createGain(), wet = ac.createGain();
  gain.gain.value = 0.62;
  dry.gain.value = 0.9; wet.gain.value = 0.22;
  src.buffer = buf;
  src.connect(dry).connect(gain);
  src.connect(roomEcho(ac)).connect(wet).connect(gain);
  gain.connect(ac.destination);
  src.start();
  playing = { level, src, gain, until: now + buf.duration };
  src.onended = () => { if (playing?.src === src) playing = null; setTimeout(() => gain.disconnect(), 2500); };
}
