// Instruments à cordes synthétisés, partagés par la musique du jardin et les musiques de victoire.

export function rnd(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

// Une corde pincée : bruit filtré dans une ligne à retard (Karplus-Strong), son brillant qui s'éteint doucement.
// Un filtre « passe-tout » règle la longueur de corde au centième près : chaque note sonne juste.
export function pluck(sr, freq, dur, bright = 0.5, seed = 1) {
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
export function bend(src, sr, kind) {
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

export const add = (dst, src, at, gain, pan = 0) => {
  const [L, R] = dst;
  const gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
  for (let k = 0; k < src.length && at + k < L.length; k++) { L[at + k] += src[k] * gl; R[at + k] += src[k] * gr; }
};

// Écho d'une petite salle de bois : bruit qui s'éteint en 2 secondes
export function roomEcho(ac) {
  const len = Math.round(ac.sampleRate * 2.2), ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch), r = rnd(ch + 3);
    for (let k = 0; k < len; k++) d[k] = (r() * 2 - 1) * (1 - k / len) ** 3;
  }
  const conv = ac.createConvolver();
  conv.buffer = ir;
  return conv;
}
