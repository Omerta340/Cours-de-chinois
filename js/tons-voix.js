import { tx } from './i18n.js';
import { musiqueBas } from './core.js';
// Analyse de la mélodie de la voix : vérifie les tons d'un mot prononcé, sans connexion.
// 1. On enregistre la voix (le micro s'arrête seul après un silence).
// 2. On suit la hauteur de la voix (méthode YIN), 100 fois par seconde.
// 3. On découpe en syllabes et on compare la forme de chaque syllabe aux 4 tons.

const Ctx = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
export const canAnalyse = !!(Ctx && navigator.mediaDevices?.getUserMedia);

/* ---------- Enregistrement ---------- */

let current = null;
export const stopVoice = () => current?.finish();
export const isRecordingVoice = () => !!current;

// Renvoie { samples, rate }. À appeler pendant un appui (iOS n'ouvre le son qu'à ce moment-là).
// onLevel(0..1) : le volume de la voix pendant l'enregistrement (pour l'animer à l'écran)
export function recordVoice(maxMs = 4000, onLevel = null) {
  musiqueBas(maxMs + 2000, 0);
  const ctx = new Ctx();
  ctx.resume?.();
  return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
    .catch(err => { ctx.close?.(); throw err; })
    .then(stream => new Promise(resolve => {
      const src = ctx.createMediaStreamSource(stream);
      const proc = ctx.createScriptProcessor(2048, 1, 1);
      const chunks = [];
      let done = false, voiced = false, quiet = 0, noise = 0, n = 0, timer;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        current = null;
        try { src.disconnect(); proc.disconnect(); } catch { /* déjà débranché */ }
        stream.getTracks().forEach(t => t.stop());
        musiqueBas(0);
        ctx.close?.();
        const all = new Float32Array(chunks.reduce((a, c) => a + c.length, 0));
        let o = 0;
        for (const c of chunks) { all.set(c, o); o += c.length; }
        resolve({ samples: all, rate: ctx.sampleRate });
      };
      proc.onaudioprocess = e => {
        const d = e.inputBuffer.getChannelData(0);
        chunks.push(new Float32Array(d));
        let sum = 0;
        for (let i = 0; i < d.length; i++) sum += d[i] * d[i];
        const rms = Math.sqrt(sum / d.length);
        try { onLevel?.(Math.min(1, rms * 9)); } catch { /* affichage seulement */ }
        // Les premiers instants donnent le bruit de fond
        if (n++ < 3) { noise = Math.max(noise, rms); return; }
        if (rms > Math.max(0.015, noise * 3)) { voiced = true; quiet = 0; }
        else if (voiced && (quiet += d.length / ctx.sampleRate) > 0.6) finish();
      };
      src.connect(proc);
      proc.connect(ctx.destination); // la sortie reste muette : on n'y écrit rien
      timer = setTimeout(finish, maxMs);
      current = { finish };
    }));
}

/* ---------- Hauteur de la voix ---------- */

// Ramène le son vers 16 000 échantillons par seconde (moyenne glissante)
function downsample(x, rate) {
  const f = Math.max(1, Math.round(rate / 16000));
  const y = new Float32Array(Math.floor(x.length / f));
  for (let i = 0; i < y.length; i++) {
    let s = 0;
    for (let k = 0; k < f; k++) s += x[i * f + k];
    y[i] = s / f;
  }
  return { y, sr: rate / f };
}

// Pour chaque tranche de 10 ms : énergie et hauteur (Hz, 0 si la voix ne vibre pas)
function track(x, sr) {
  const hop = Math.round(sr * 0.01);
  const W = Math.round(sr * 0.025);
  const minLag = Math.floor(sr / 600);
  const maxLag = Math.ceil(sr / 70);
  const frames = [];
  const d = new Float32Array(maxLag + 2);
  for (let start = 0; start + W + maxLag + 1 < x.length; start += hop) {
    let e = 0;
    for (let i = 0; i < W; i++) e += x[start + i] * x[start + i];
    const rms = Math.sqrt(e / W);
    // YIN : différence moyenne normalisée, premier creux sous le seuil
    let run = 0, lag = -1;
    d[0] = 1;
    for (let t = 1; t <= maxLag + 1; t++) {
      let s = 0;
      for (let i = 0; i < W; i++) { const v = x[start + i] - x[start + i + t]; s += v * v; }
      run += s;
      d[t] = run ? (s * t) / run : 1;
    }
    let best = minLag;
    for (let t = minLag; t <= maxLag; t++) {
      if (d[t] < d[best]) best = t;
      if (d[t] < 0.2) {
        while (t + 1 <= maxLag && d[t + 1] < d[t]) t++;
        lag = t;
        break;
      }
    }
    // Aucun creux net (voix qui change vite, un peu rauque) : le creux le plus profond
    if (lag < 0 && d[best] < 0.4) lag = best;
    let f0 = 0, conf = 1;
    if (lag > 0) {
      const a = d[lag - 1], b = d[lag], c = d[lag + 1];
      const den = a - 2 * b + c;
      const shift = den ? (a - c) / (2 * den) : 0;
      f0 = sr / (lag + Math.max(-1, Math.min(1, shift)));
      conf = b;
    }
    frames.push({ rms, f0, conf });
  }
  return frames;
}

const median = a => { const s = [...a].sort((p, q) => p - q); return s.length ? s[s.length >> 1] : 0; };
const st = (f, ref) => 12 * Math.log2(f / ref);

// Trames où l'on parle : assez fort, voix qui vibre ; corrige les sauts d'octave et les valeurs isolées
function voicedPitch(frames) {
  const maxE = Math.max(...frames.map(f => f.rms), 1e-9);
  // Bruit de fond : les trames les plus calmes (la parole peut occuper presque tout l'enregistrement)
  const calm = frames.map(f => f.rms).sort((p, q) => p - q)[Math.floor(frames.length * 0.1)] || 0;
  const floor = Math.max(maxE * 0.06, calm * 2.5);
  const v = frames.map(f => (f.f0 && f.conf < 0.35 && f.rms > floor ? f.f0 : 0));
  const ref = median(v.filter(Boolean));
  if (!ref) return { v, ref: 0 };
  for (let i = 0; i < v.length; i++) {
    if (!v[i]) continue;
    const s = st(v[i], ref);
    if (s > 9) v[i] /= 2; else if (s < -9) v[i] *= 2;
    if (Math.abs(st(v[i], ref)) > 11) v[i] = 0;
  }
  // Valeur isolée (loin de ses voisines) : erreur de mesure, on l'efface
  const clean = v.map((x, i) => {
    if (!x) return 0;
    const near = median(v.slice(Math.max(0, i - 5), i + 6).filter(Boolean));
    return Math.abs(st(x, near)) > 4 ? 0 : x;
  });
  // Lissage : médiane sur 5 trames
  const out = clean.map((x, i) => (x ? median(clean.slice(Math.max(0, i - 2), i + 3).filter(Boolean)) : 0));
  return { v: out, ref: median(out.filter(Boolean)) };
}

/* ---------- Syllabes ---------- */

// Morceaux de voix continue : coupés par un silence ou par un saut brusque de hauteur
function runs(v) {
  const out = [];
  let s = -1, last = -1;
  const close = () => { if (s >= 0 && last - s >= 3) out.push([s, last]); s = -1; };
  for (let i = 0; i < v.length; i++) {
    if (!v[i]) continue;
    if (s >= 0 && (i - last > 2 || Math.abs(st(v[i], v[last])) > 3)) close();
    if (s < 0) s = i;
    last = i;
  }
  close();
  return out;
}
const len = ([a, b]) => b - a + 1;

// Découpe la voix en n syllabes (renvoie moins de morceaux si les dernières syllabes, neutres, sont avalées)
function syllables(v, frames, want) {
  let n = want.length;
  let r = runs(v);
  if (!r.length) return [];
  // Trop de morceaux : une bribe courte est retirée, sinon on réunit ceux séparés par le plus petit silence
  while (r.length > n) {
    const longest = Math.max(...r.map(len));
    let k = 0;
    r.forEach((x, i) => { if (len(x) < len(r[k])) k = i; });
    if (len(r[k]) < longest * 0.3) { r.splice(k, 1); continue; }
    let best = Infinity;
    for (let i = 0; i < r.length - 1; i++) { const g = r[i + 1][0] - r[i][1]; if (g < best) { best = g; k = i; } }
    r.splice(k, 2, [r[k][0], r[k + 1][1]]);
  }
  // Une syllabe neutre en fin de mot peut se fondre dans la précédente
  while (r.length < n && want[n - 1] === 5) n--;
  // Pas assez : on coupe le plus long morceau là où la voix faiblit le plus
  while (r.length < n) {
    let k = 0;
    r.forEach((x, i) => { if (len(x) > len(r[k])) k = i; });
    const [a, b] = r[k];
    if (b - a < 12) break;
    let cut = a + Math.round((b - a) / 2), low = Infinity;
    for (let i = a + Math.round((b - a) * 0.3); i <= a + Math.round((b - a) * 0.7); i++) {
      if (frames[i].rms < low) { low = frames[i].rms; cut = i; }
    }
    r.splice(k, 1, [a, cut], [cut + 1, b]);
  }
  return r;
}

/* ---------- Les tons ---------- */

// Formes moyennes des tons, mesurées sur des voix natives : courbe sur 5 points (demi-tons, moyenne
// retirée) et hauteur de la syllabe dans le mot. s : mot d'une syllabe ; m : début ou milieu d'un mot ;
// f : fin d'un mot. Le 3e ton a plusieurs formes : complète (descend puis remonte, parfois très haut,
// comme on l'apprend) ou « à moitié » (reste bas).
const T3_FULL = [1.7, -0.3, -1.2, -0.9, 0.8];
const T3_HIGH = [0.6, -1.4, -1.9, -0.4, 3.1];
const SHAPES = {
  s: [[1, [0, 0, 0, 0, 0], 0], [2, [-1.5, -1.3, -0.7, 0.6, 2.9], 0], [3, T3_FULL, 0], [3, T3_HIGH, 0], [4, [1.2, 1.4, 0.8, -0.8, -2.6], 0]],
  m: [[1, [0.1, 0.1, 0.2, 0.1, -0.5], 1], [2, [-2, -1.7, -0.5, 1.5, 2.8], 0.5], [3, [1.8, 0.8, -0.4, -1.1, -1.1], -1.1], [3, T3_FULL, -1], [3, T3_HIGH, -1], [4, [2.4, 1.9, 0.3, -1.7, -2.9], 1.4]],
  f: [[1, [0.2, 0, -0.1, -0.1, -0.1], 0.5], [2, [-1.1, -1.3, -0.7, 0.4, 2.6], -1], [3, [0.9, 0.2, -0.2, -0.5, -0.3], -0.8], [3, T3_FULL, -0.8], [3, T3_HIGH, -0.5], [4, [1.8, 1.1, 0.1, -1, -2.1], 0.7]],
};
export const TONE_SHAPE_FR = { 1: tx('haut et plat'), 2: tx('qui monte'), 3: tx('bas, qui descend puis remonte'), 4: tx('qui descend') };
export const TUNE = { margin: 0.3, level: 0.25, scale: [0.6, 1.6] };

// Distance à une forme, à l'échelle près (voix plus ou moins expressive)
function distance(c, shape) {
  let num = 0, den = 0;
  for (let i = 0; i < 5; i++) { num += c[i] * shape[i]; den += shape[i] * shape[i]; }
  const a = den ? Math.max(TUNE.scale[0], Math.min(TUNE.scale[1], num / den)) : 0;
  let e = 0;
  for (let i = 0; i < 5; i++) e += (c[i] - a * shape[i]) ** 2;
  return Math.sqrt(e / 5);
}

// Le ton le plus proche de chaque forme : [{ tone, d }] du plus proche au plus loin
function scoreTones(ct, pos) {
  const best = {};
  for (const [tone, shape, level] of SHAPES[pos]) {
    const d = distance(ct.c, shape) + (pos === 's' ? 0 : TUNE.level * Math.abs(ct.level - level));
    if (!(tone in best) || d < best[tone]) best[tone] = d;
  }
  return Object.entries(best).map(([t, d]) => ({ tone: Number(t), d })).sort((p, q) => p.d - q.d);
}

// Courbe d'une syllabe ramenée à 5 points (demi-tons, bords retirés)
function contour(v, ref, [a, b]) {
  const pts = [];
  for (let i = a; i <= b; i++) if (v[i]) pts.push(st(v[i], ref));
  if (pts.length < 5) return null;
  const cut = Math.floor(pts.length * 0.12);
  const p = pts.slice(cut, pts.length - cut);
  const c = [0, 1, 2, 3, 4].map(k => {
    const lo = Math.floor((k * p.length) / 5), hi = Math.max(lo + 1, Math.floor(((k + 1) * p.length) / 5));
    return median(p.slice(lo, hi));
  });
  const mean = c.reduce((s, x) => s + x, 0) / 5;
  return { c: c.map(x => x - mean), level: mean };
}

// Les tons attendus, avec la règle 3e + 3e ton → 2e + 3e
// De quoi dessiner la voix : la hauteur (demi-tons autour de la voix moyenne) trame par trame,
// les syllabes trouvées, et la forme attendue de chaque ton à cet endroit
function plotData(v, ref, segs, want, sylls = [], posOf = null, refOf = null) {
  posOf ||= k => (want.length === 1 ? 's' : k === want.length - 1 ? 'f' : 'm');
  refOf ||= () => ref;
  const voiced = v.map((x, i) => (x ? i : -1)).filter(i => i >= 0);
  if (!voiced.length) return null;
  const a = Math.max(0, voiced[0] - 3), b = Math.min(v.length - 1, voiced[voiced.length - 1] + 3);
  const pts = [];
  for (let i = a; i <= b; i++) pts.push(v[i] ? Math.round(st(v[i], ref) * 10) / 10 : null);
  // La forme attendue est posée sur la voix (même hauteur moyenne, même ampleur) : on compare les formes.
  // Syllabe juste : la variante du ton la plus proche de la voix ; à reprendre : la forme à apprendre.
  const fit = (c, shape) => {
    let num = 0, den = 0;
    for (let i = 0; i < 5; i++) { num += c[i] * shape[i]; den += shape[i] * shape[i]; }
    return den ? num / den : 1;
  };
  const cts = want.map((tone, k) => (segs[k] && tone !== 5 ? contour(v, refOf(k), segs[k]) : null));
  const scales = cts.map((ct, k) => (ct && sylls[k]?.ok ? fit(ct.c, SHAPES.s.find(([t]) => t === want[k])[1]) : null)).filter(x => x > 0);
  const voiceScale = scales.length ? Math.max(1, Math.min(2.2, scales.reduce((p, x) => p + x, 0) / scales.length)) : 1.2;
  const model = want.map((tone, k) => {
    const seg = segs[k];
    if (!seg || tone === 5) return null;
    const pos = posOf(k);
    const forms = SHAPES[pos].filter(([t]) => t === tone);
    const ct = cts[k];
    const good = ct && sylls[k]?.ok !== false;
    let form = forms[0];
    if (good) form = forms.reduce((m, f) => (distance(ct.c, f[1]) < distance(ct.c, m[1]) ? f : m));
    else if (tone === 3 && pos !== 'm') form = [3, T3_FULL, forms[0][2]];
    const [, shape, level] = form;
    const k2 = good ? Math.max(0.8, Math.min(2.2, fit(ct.c, shape))) : voiceScale;
    const base = (ct ? ct.level : level) + st(refOf(k), ref);
    return { tone, from: seg[0] - a, to: seg[1] - a, ys: shape.map(y => Math.round((k2 * y + base) * 10) / 10) };
  });
  return { pts, segs: segs.map(([x, y]) => [x - a, y - a]), model };
}

export function expectedTones(tones) {
  const t = [...tones];
  for (let i = t.length - 2; i >= 0; i--) if (t[i] === 3 && t[i + 1] === 3) t[i] = 2;
  return t;
}

/**
 * Analyse une voix enregistrée.
 * tones : tons attendus (1 à 5, déjà corrigés pour 不 et 一) ; renvoie
 * { ok, reason?, sylls: [{ expected, heard, ok }] } — reason : 'silence' quand rien n'a été entendu
 * words : pour une phrase, le nombre de syllabes de chaque mot (chaque syllabe est alors jugée
 * à sa place dans son mot, et sa hauteur comparée à celle de son mot)
 */
export function analyseTones(samples, rate, tones, { words = null } = {}) {
  const want = expectedTones(tones);
  const { y, sr } = downsample(samples, rate);
  const frames = track(y, sr);
  const { v, ref } = voicedPitch(frames);
  const voicedCount = v.filter(Boolean).length;
  if (!ref || voicedCount < 12) return { ok: false, reason: 'silence', sylls: [] };
  const segs = syllables(v, frames, want);
  // La place de chaque syllabe dans son mot (un mot seul : tout le mot). Dans une phrase, un mot
  // d'une syllabe se dit lié aux autres : forme du milieu d'un mot, sauf en fin de phrase
  const place = [];
  (words || [want.length]).forEach(n => { const start = place.length; for (let k = 0; k < n; k++) place.push({ k, n, start }); });
  const posOf = i => {
    const p = place[i];
    if (!p) return 'f';
    if (p.n === 1) return want.length === 1 ? 's' : i === want.length - 1 ? 'f' : 'm';
    return p.k === p.n - 1 ? 'f' : 'm';
  };
  // Dans une phrase, la hauteur de référence est celle du mot (la voix descend au fil de la phrase)
  const refs = place.map(p => {
    if (!words || !p) return ref;
    const a = segs[p.start]?.[0], b = segs[Math.min(p.start + p.n - 1, segs.length - 1)]?.[1];
    if (a === undefined || b === undefined || b < a) return ref;
    return median(v.slice(a, b + 1).filter(Boolean)) || ref;
  });
  const refOf = i => refs[i] || ref;
  const sylls = want.map((exp, i) => {
    if (exp === 5) return { expected: 5, heard: 5, ok: true };
    const seg = segs[i];
    const ct = seg && contour(v, refOf(i), seg);
    if (!ct) return { expected: exp, heard: 0, ok: false };
    const pos = posOf(i);
    const scores = scoreTones(ct, pos);
    // Juste, ou presque aussi proche de la bonne forme que de la plus proche
    const near = t => scores.find(x => x.tone === t).d <= scores[0].d + TUNE.margin;
    // Entre deux mots d'une phrase, 3e + 3e ton : le premier peut rester un 3e ton ou devenir un 2e
    const free = words && exp === 2 && tones[i] === 3 && place[i] && place[i].k === place[i].n - 1;
    const ok = near(exp) || (free && near(3));
    return { expected: exp, heard: ok ? exp : scores[0].tone, ok, pos };
  });
  return { ok: sylls.every(s => s.ok), sylls, plot: plotData(v, ref, segs, want, sylls, posOf, refOf) };
}
