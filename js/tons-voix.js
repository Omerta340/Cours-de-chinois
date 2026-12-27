import { tx } from './i18n.js';
import { musiqueBas } from './core.js';
import { ENTREE, BIAIS1, SORTIE, BIAIS2 } from './tons-reseau.js';
// Analyse de la mélodie de la voix : vérifie les tons d'un mot prononcé, sans connexion.
// 1. On enregistre la voix (le micro s'arrête seul après un silence).
// 2. On suit la hauteur de la voix (méthode YIN), 100 fois par seconde.
// 3. On découpe en syllabes et un petit réseau (js/tons-reseau.js, appris sur des voix natives) dit le ton de chacune.

const Ctx = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
export const canAnalyse = !!(Ctx && navigator.mediaDevices?.getUserMedia);

/* ---------- Enregistrement ---------- */

let current = null;
export const stopVoice = () => current?.finish();
export const isRecordingVoice = () => !!current;

// Renvoie { samples, rate }. À appeler pendant un appui (iOS n'ouvre le son qu'à ce moment-là).
// onLevel(0..1) : le volume de la voix pendant l'enregistrement (pour l'animer à l'écran)
// silence : combien de secondes sans voix arrêtent l'enregistrement ; echo : une voix sort du téléphone en même temps, le micro l'efface
export function recordVoice(maxMs = 4000, onLevel = null, { silence = 0.6, echo = false } = {}) {
  musiqueBas(maxMs + 2000, 0);
  const ctx = new Ctx();
  ctx.resume?.()?.catch(() => {}); // micro refusé : le son se referme avant d'avoir repris
  return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: echo, noiseSuppression: false, autoGainControl: false } })
    .catch(err => { ctx.close?.(); throw err; })
    .then(stream => new Promise(resolve => {
      const src = ctx.createMediaStreamSource(stream);
      const proc = ctx.createScriptProcessor(2048, 1, 1);
      const chunks = [];
      let done = false, voiced = false, quiet = 0, noise = 0, n = 0, timer, debut;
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
        resolve({ samples: all, rate: ctx.sampleRate, debut });
      };
      proc.onaudioprocess = e => {
        const d = e.inputBuffer.getChannelData(0);
        chunks.push(new Float32Array(d));
        debut ??= performance.now() - d.length / ctx.sampleRate * 1000; // l'heure du premier échantillon
        let sum = 0;
        for (let i = 0; i < d.length; i++) sum += d[i] * d[i];
        const rms = Math.sqrt(sum / d.length);
        try { onLevel?.(Math.min(1, rms * 9)); } catch { /* affichage seulement */ }
        // Les premiers instants donnent le bruit de fond
        if (n++ < 3) { noise = Math.max(noise, rms); return; }
        if (rms > Math.max(0.015, noise * 3)) { voiced = true; quiet = 0; }
        else if (voiced && (quiet += d.length / ctx.sampleRate) > silence) finish();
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
    let h = 0;
    for (let i = 1; i < W; i++) h += (x[start + i] - x[start + i - 1]) ** 2;
    const hf = Math.sqrt(h / W); // énergie des aigus : elle chute entre deux syllabes, même sans silence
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
    frames.push({ rms, hf, f0, conf });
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
  // Dans une pièce bruyante, une voix à peine plus forte que le fond compte si sa hauteur est très nette
  const v = frames.map(f => (f.f0 && f.rms > maxE * 0.06 && ((f.conf < 0.35 && f.rms > calm * 2.5) || (f.conf < 0.25 && f.rms > calm * 1.12)) ? f.f0 : 0));
  const ref = median(v.filter(Boolean));
  if (!ref) return { v, ref: 0 };
  for (let i = 0; i < v.length; i++) {
    if (!v[i]) continue;
    // Un saut d'octave s'éloigne des trames voisines ; un ton très haut ou très grave les a avec lui
    const s = st(v[i], ref), pres = median(v.slice(Math.max(0, i - 8), i + 9).filter(Boolean));
    if (Math.abs(s) > 14 || Math.abs(st(v[i], pres)) > 8) v[i] *= s > 0 ? 0.5 : 2;
    if (Math.abs(st(v[i], ref)) > 14) v[i] = 0;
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

const db = x => 20 * Math.log10(x + 1e-6);

// Découpe la voix en autant de syllabes que de tons attendus : les coupures les plus creuses (énergie),
// à des durées plausibles (une syllabe neutre est plus courte, la dernière plus longue). Renvoie [[début, fin]…]
const CREUX = 26, DUREE = 9, VOISIN = 14, MIN = 5;
function syllables(v, frames, want) {
  const on = v.map((x, i) => (x ? i : -1)).filter(i => i >= 0);
  const n = want.length, a = on[0], b = on[on.length - 1], T = b - a + 1;
  if (n === 1) return [[a, b]];
  if (T < n * MIN) return [];
  const force = [];
  for (let i = a; i <= b; i++) {
    let s = 0, c = 0;
    for (let j = Math.max(a, i - 1); j <= Math.min(b, i + 1); j++) { s += db(frames[j].rms) + db(frames[j].hf) - (v[j] ? 0 : 6); c++; }
    force.push(s / c);
  }
  const creux = force.map((x, i) => Math.min(CREUX, Math.min(
    Math.max(...force.slice(Math.max(0, i - VOISIN), i + 1)), Math.max(...force.slice(i, i + VOISIN + 1))) - x));
  const w = want.map((t, k) => (t === 5 ? 0.75 : 1) * (k === n - 1 ? 1.15 : 1));
  const W = w.reduce((p, q) => p + q, 0);
  const ecart = (d, k) => DUREE * Math.log((d * W) / (T * w[k])) ** 2;
  // Programmation dynamique : note[k][e] = meilleure découpe des k + 1 premières syllabes finissant en e
  const note = want.map(() => new Float64Array(T + 1).fill(-1e9)), dou = want.map(() => new Int32Array(T + 1));
  for (let e = MIN; e <= T; e++) note[0][e] = -ecart(e, 0);
  for (let k = 1; k < n; k++) for (let e = (k + 1) * MIN; e <= T; e++) for (let c = k * MIN; c <= e - MIN; c++) {
    const x = note[k - 1][c] + creux[c] - ecart(e - c, k);
    if (x > note[k][e]) { note[k][e] = x; dou[k][e] = c; }
  }
  const out = [];
  for (let k = n - 1, e = T; k >= 0; k--) { const c = k ? dou[k][e] : 0; out.unshift([a + c, a + e - 1]); e = c; }
  return out;
}

/* ---------- Les tons ---------- */

// Formes moyennes des tons (pour dessiner la mélodie attendue), mesurées sur des voix natives : courbe sur 5 points
// (demi-tons, moyenne retirée) et hauteur de la syllabe dans le mot. s : mot d'une syllabe ; m : début ou milieu d'un mot ;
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
const ECHELLE = [0.6, 1.6];

// Distance à une forme, à l'échelle près (voix plus ou moins expressive)
function distance(c, shape) {
  let num = 0, den = 0;
  for (let i = 0; i < 5; i++) { num += c[i] * shape[i]; den += shape[i] * shape[i]; }
  const a = den ? Math.max(ECHELLE[0], Math.min(ECHELLE[1], num / den)) : 0;
  let e = 0;
  for (let i = 0; i < 5; i++) e += (c[i] - a * shape[i]) ** 2;
  return Math.sqrt(e / 5);
}

// Ce que le réseau regarde pour chaque syllabe : sa courbe en 8 points, sa hauteur par rapport aux voisines et au mot,
// sa durée, son énergie et sa place. L'ordre des 23 nombres est celui de l'apprentissage : ne pas le changer.
function traits(v, frames, ref, segs, words) {
  const n = segs.length, debut = new Set(), fin = new Set();
  let k0 = 0;
  for (const w of words || [n]) { debut.add(k0); k0 += w; fin.add(k0 - 1); }
  const moy = l => l.reduce((s, x) => s + x, 0) / l.length;
  const pts = segs.map(([a, b]) => { const r = []; for (let i = a; i <= b; i++) if (v[i]) r.push([i, st(v[i], ref)]); return r; });
  const force = (x, y) => moy(frames.slice(x, Math.max(x, y) + 1).map(f => db(f.rms)));
  return pts.map((p, i) => {
    if (p.length < 4) return null;
    const pres = median([...(pts[i - 1] || []), ...p, ...(pts[i + 1] || [])].map(x => x[1]));
    const t0 = p[0][0], t1 = p[p.length - 1][0], d = t1 - t0;
    const a = t => {
      let j = 0;
      while (j < p.length - 2 && p[j + 1][0] < t) j++;
      const [x0, y0] = p[j], [x1, y1] = p[j + 1];
      return y0 + (y1 - y0) * Math.max(0, Math.min(1, (t - x0) / (x1 - x0)));
    };
    const c = [0, 1, 2, 3, 4, 5, 6, 7].map(k => a(t0 + d * (0.05 + (0.9 * k) / 7)));
    const m = moy(c), mi = Math.round((t0 + t1) / 2), tiers = Math.round(d / 3);
    const av = pts[i - 1]?.length ? moy(pts[i - 1].slice(-5).map(x => x[1])) : null;
    const ap = pts[i + 1]?.length ? moy(pts[i + 1].slice(0, 5).map(x => x[1])) : null;
    return [...c.map(x => (x - m) / 4), (m - pres) / 4, m / 4, Math.log(p.length / 20), 1 - p.length / (d + 1),
      (force(mi, t1) - force(t0, mi)) / 10, (force(t0 + tiers, t1 - tiers) - force(t0, t1)) / 10,
      av === null ? 0 : (av - c[0]) / 4, av === null ? 0 : 1, ap === null ? 0 : (ap - c[7]) / 4, ap === null ? 0 : 1,
      n === 1 ? 1 : 0, i === n - 1 ? 1 : 0, words ? 1 : 0, fin.has(i) ? 1 : 0, debut.has(i) ? 1 : 0];
  });
}

// La vraisemblance de chaque ton (1 pour le plus probable) : [ton 1, ton 2, ton 3, ton 4]
function reseau(x) {
  const h = ENTREE.map((r, i) => Math.tanh(r.reduce((s, w, j) => s + w * x[j], BIAIS1[i])));
  const o = SORTIE.map((r, i) => r.reduce((s, w, j) => s + w * h[j], BIAIS2[i]));
  const m = Math.max(...o);
  return o.map(y => Math.exp(y - m));
}
// Un ton est accepté s'il est au moins à moitié aussi probable que le plus probable, à peu près
const SEUIL = 0.4;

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
 * { ok, reason?, sylls: [{ expected, heard, ok }], voix } — reason : 'silence' quand rien n'a été entendu ;
 * voix : la hauteur trame par trame et les syllabes, pour calage()
 * words : pour une phrase, le nombre de syllabes de chaque mot (chaque syllabe est alors jugée
 * à sa place dans son mot, et sa hauteur comparée à celle de son mot)
 */
export function analyseTones(samples, rate, tones, { words = null } = {}) {
  const want = expectedTones(tones);
  const { y, sr } = downsample(samples, rate);
  const frames = track(y, sr);
  const { v, ref } = voicedPitch(frames);
  const voicedCount = v.filter(Boolean).length;
  if (!ref || voicedCount < 10) return { ok: false, reason: 'silence', sylls: [] };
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
  const xs = traits(v, frames, ref, segs, words);
  const sylls = want.map((exp, i) => {
    if (exp === 5) return { expected: 5, heard: 5, ok: true };
    if (!xs[i]) return { expected: exp, heard: 0, ok: false };
    const p = reseau(xs[i]);
    // Entre deux mots d'une phrase, 3e + 3e ton : le premier peut rester un 3e ton ou devenir un 2e
    const free = words && exp === 2 && tones[i] === 3 && place[i] && place[i].k === place[i].n - 1;
    const ok = p[exp - 1] >= SEUIL || !!(free && p[2] >= SEUIL);
    return { expected: exp, heard: ok ? exp : p.indexOf(1) + 1, ok, pos: posOf(i) };
  });
  return { ok: sylls.every(s => s.ok), sylls, plot: plotData(v, ref, segs, want, sylls, posOf, refOf), voix: { v, segs } };
}

// Parler par-dessus un modèle : ma voix et la sienne ({ v, segs }, 100 trames par seconde), la vitesse à laquelle il est lu,
// et la seconde où il commence dans mon enregistrement. Renvoie { retard (s), duree (1 : la même que lui),
// echo (le micro n'a entendu que le modèle : même hauteur au même moment) }
export function calage(moi, modele, vitesse, depart) {
  if (moi.segs.length !== modele.segs.length || !moi.segs.length) return null;
  const long = ({ segs }) => segs[segs.length - 1][1] - segs[0][0];
  const retard = median(moi.segs.map(([a], k) => a / 100 - depart - modele.segs[k][0] / 100 / vitesse));
  const ecarts = modele.v.map((f, i) => [f, moi.v[Math.round((depart + retard) * 100 + i / vitesse)]]).filter(([f, g]) => f && g).map(([f, g]) => Math.abs(st(g, f)));
  return { retard, duree: long(moi) * vitesse / long(modele), echo: ecarts.length > 20 && ecarts.filter(x => x < 0.6).length > ecarts.length * 0.7 };
}
