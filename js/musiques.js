// Les musiques d'ambiance à débloquer : huit pièces composées pour l'app, chacune avec son instrument chinois.
// Tout est synthétisé (aucun fichier) : sur la gamme pentatonique, lent et doux, puis joué en boucle sans couture.
// La lecture (jardin, village, reste de l'app) est dans js/musique.js ; le catalogue (prix, déblocages) dans js/game.js.
import { rnd, pluck, bend, add } from './cordes.js';

const hzOf = m => 440 * 2 ** ((m - 69) / 12);
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
// « A4:1 B4:2v -:1 » → [[midi, temps, ornement]] ; ornements : v vibrato (揉弦), b glissé (按音), t trémolo (轮指)
const air = s => s.trim().split(/\s+/).map(x => {
  const [n, d] = x.split(':'), m = /^([A-G])(#?)(\d)$/.exec(n);
  return [m ? 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] ? 1 : 0) : null, parseFloat(d), d.replace(/[\d.]/g, '')];
});
const pause = () => new Promise(r => setTimeout(r, 0));

/* ---------- Instruments ---------- */

// Une période d'onde faite d'harmoniques, lue ensuite à toutes les hauteurs (pas de Math.sin par harmonique)
function onde(amps) {
  const t = new Float32Array(2049);
  for (let k = 0; k <= 2048; k++) t[k] = amps.reduce((v, a, n) => v + a * Math.sin(2 * Math.PI * (n + 1) * k / 2048), 0);
  const m = t.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
  return t.map(v => v / m);
}
const FLUTE = onde([1, 0.3, 0.1, 0.05, 0.03, 0.025, 0.02]); // dizi : sa membrane (笛膜) ajoute un léger bourdonnement aigu
const ERHU = onde([1, 0.72, 0.55, 0.42, 0.28, 0.2, 0.13, 0.09, 0.06, 0.04]); // deux cordes frottées : riche et nasal
const XUN = onde([1, 0.05, 0.14, 0.02, 0.035]); // ocarina de terre cuite : creux, presque pur

// Une note tenue, soufflée ou frottée : attaque douce, vibrato qui vient peu à peu, souffle, glissé depuis la note d'avant
function tenue(sr, f, dur, { table, att = 0.08, rel = 0.3, vib = 0.008, vf = 5, souffle = 0, depuis = 0, seed = 1 }) {
  const n = Math.round(sr * dur), s = new Float32Array(n), r = rnd(seed);
  let ph = 0, a = 0, b = 0;
  for (let k = 0; k < n; k++) {
    const t = k / sr;
    const fr = depuis && t < 0.12 ? depuis * (f / depuis) ** (t / 0.12) : f;
    ph += fr * (1 + vib * Math.sin(6.2832 * vf * t) * Math.min(1, Math.max(0, (t - 0.3) / 0.6))) / sr;
    ph -= Math.floor(ph);
    const x = ph * 2048, i = x | 0;
    let y = table[i] + (table[i + 1] - table[i]) * (x - i);
    // Le souffle : un bruit passé dans une bande moyenne
    if (souffle) { a += (r() * 2 - 1 - a) * 0.3; b += (a - b) * 0.08; y += (a - b) * souffle * 3; }
    s[k] = y * Math.max(0, Math.min(1, t / att, (dur - t) / rel)) * (1 - 0.2 * t / dur);
  }
  return s;
}

// Une note frappée : des partiels qui s'éteignent chacun à son rythme, [rapport, amplitude, durée de vie en s]
// (cloche, boîte à musique, kalimba, poisson de bois). Un point qui tourne : aucun Math.sin dans la boucle.
function frappe(sr, f, dur, parts, att = 0.002) {
  const n = Math.round(sr * dur), s = new Float32Array(n);
  for (const [ratio, amp, vie] of parts) {
    const w = 2 * Math.PI * f * ratio / sr;
    if (w >= Math.PI * 0.9) continue;
    const d = Math.exp(-1 / (vie * sr)), cr = Math.cos(w) * d, ci = Math.sin(w) * d, fin = Math.min(n, Math.round(vie * sr * 9));
    let re = amp, im = 0;
    for (let k = 0; k < fin; k++) { const nr = re * cr - im * ci; im = re * ci + im * cr; re = nr; s[k] += im; }
  }
  const a = Math.max(1, Math.round(sr * att)), z = Math.min(n, Math.round(sr * 0.05));
  for (let k = 0; k < a && k < n; k++) s[k] *= k / a;
  for (let k = 0; k < z; k++) s[n - 1 - k] *= k / z;
  return s;
}
const CLOCHE = [[0.5, 0.25, 3.5], [1, 1, 2.6], [2, 0.35, 1.6], [2.76, 0.12, 0.9], [4.07, 0.06, 0.5], [5.4, 0.035, 0.35]];
const GROSSE_CLOCHE = [[1, 1, 4.5], [2, 0.45, 2.6], [2.92, 0.18, 1.5], [4.2, 0.08, 0.8]];
const BOITE = [[1, 1, 0.75], [2, 0.2, 0.3], [3, 0.06, 0.15], [5.2, 0.03, 0.08]];
const KALIMBA = [[1, 1, 0.8], [2, 0.1, 0.25], [6.2, 0.05, 0.05]];
const BOIS = [[1, 1, 0.035], [2.3, 0.45, 0.018]];
const GRELOT = [[1, 1, 0.35], [2.7, 0.35, 0.15]];

// La nappe : une note tenue qui monte et s'éteint lentement (comme un orgue à bouche, 笙, très loin)
export function nappe(sr, f, dur, att = 1.6, fin = 2.4) {
  const len = Math.round(sr * dur), s = new Float32Array(len), A = sr * att, F = sr * fin;
  // Un point qui tourne (sans Math.sin à chaque échantillon) ; le léger vibrato est remis à jour tous les 128 échantillons
  let re = 1, im = 0, cr = 1, ci = 0;
  for (let k = 0; k < len; k++) {
    if (k % 128 === 0) { const w = 2 * Math.PI * f * (1 + 0.002 * Math.sin(k / sr * 2 * Math.PI * 4.3)) / sr, n = Math.hypot(re, im); cr = Math.cos(w); ci = Math.sin(w); re /= n; im /= n; }
    const nr = re * cr - im * ci; im = re * ci + im * cr; re = nr;
    s[k] = (im + 0.24 * re * im) * Math.min(1, k / A, (len - k) / F);
  }
  return s;
}

/* ---------- Assemblage ---------- */

// Compose une boucle de « duree » secondes. remplir(mix, fond, sr) y pose les notes (mix) et le fond continu (fond : pluie, vent).
// La queue des notes (ce qui résonne encore) revient sur le début ; le fond se fond dans son début : aucune couture.
// Toutes les pièces sortent au même niveau moyen (niveau), sans pointe trop forte.
async function boucle(ac, duree, remplir, niveau = 0.027) {
  const sr = ac.sampleRate, total = Math.round(sr * duree), X = Math.round(sr * 4);
  const mix = [new Float32Array(total + X), new Float32Array(total + X)], fond = [new Float32Array(total + X), new Float32Array(total + X)];
  await remplir(mix, fond, sr);
  for (let c = 0; c < 2; c++) {
    const m = mix[c], f = fond[c];
    for (let k = 0; k < X; k++) { const g = k / X; m[k] += m[total + k] + f[k] * g + f[total + k] * (1 - g); }
    for (let k = X; k < total; k++) m[k] += f[k];
  }
  let e = 0, pk = 0;
  for (const m of mix) for (let k = 0; k < total; k++) { e += m[k] * m[k]; pk = Math.max(pk, Math.abs(m[k])); }
  const g = Math.min(niveau / Math.sqrt(e / (2 * total) || 1), 0.6 / (pk || 1));
  for (const m of mix) for (let k = 0; k < total; k++) m[k] *= g;
  const buf = ac.createBuffer(2, total, sr);
  buf.getChannelData(0).set(mix[0].subarray(0, total));
  buf.getChannelData(1).set(mix[1].subarray(0, total));
  return buf;
}
// Joue un air : chaque note passe par poser(midi, durée en s, ornement, rang, instant, note d'avant)
async function jouer(notes, beat, poser, debut = 0) {
  let t = debut, i = 0, avant = null;
  for (const [m, d, o] of notes) {
    if (m) poser(m, d * beat, o, i, t, avant);
    avant = m;
    t += d * beat;
    if (++i % 8 === 0) await pause();
  }
}
// Cordes pincées mises en cache (une même note resservie)
const cordes = sr => {
  const c = new Map();
  return (m, dur, bright, seed = 0) => { const k = `${m}|${dur}|${bright}|${seed % 3}`; if (!c.has(k)) c.set(k, pluck(sr, hzOf(m), dur, bright, seed % 3 + 1)); return c.get(k); };
};
// Accompagnement d'une mesure : la basse et sa quinte, puis l'octave, en arpège doux (fondamentales en notes MIDI)
const racines = s => s.split(' ').map(n => air(`${n}:1`)[0][0]);
async function nappes(mix, sr, roots, mesure, gain, dm = [12, 19]) {
  for (let i = 0; i < roots.length; i++) {
    for (const [k, d] of dm.entries()) add(mix, nappe(sr, hzOf(roots[i] + d), mesure + 2.4), Math.round(i * mesure * sr), gain, k ? 0.3 : -0.3);
    await pause();
  }
}

/* ---------- Les huit pièces ---------- */

export const COMPOSE = {
  // 竹笛 Brume sur la montagne : la flûte de bambou chante au-dessus d'arpèges de guzheng (sol, gamme gōng)
  async dizi(ac) {
    const beat = 60 / 64;
    return boucle(ac, 64 * beat, async (mix, fond, sr) => {
      const c = cordes(sr);
      await jouer(air(`D5:1 E5:1 G5:2v E5:1 D5:1 B4:2 A4:1 B4:1 D5:1 E5:1 D5:4v
        G5:1 A5:1 B5:2v A5:1 G5:1 E5:2 D5:1 E5:1 G5:1 E5:1 D5:3 -:1
        B4:1 D5:1 E5:2 G5:1.5 E5:.5 D5:2 B4:1 A4:1 G4:1 A4:1 B4:4v
        D5:1 B4:1 A4:2 G4:1 A4:1 B4:1 D5:1 E5:1 D5:1 B4:1 A4:1 G4:4v`), beat, (m, d, o, i, t) => {
        // Petite note d'appui avant les notes longues (倚音), puis la note, à peine détachée
        if (d >= 2 * beat) add(mix, tenue(sr, hzOf(m + 2), 0.12, { table: FLUTE, att: 0.02, rel: 0.05, souffle: 0.04, seed: i }), Math.round((t - 0.1) * sr), 0.07, 0.1);
        add(mix, tenue(sr, hzOf(m), d - 0.04, { table: FLUTE, att: 0.06, rel: 0.18, vib: o === 'v' ? 0.008 : 0.003, vf: 5.2, souffle: 0.03, seed: i + 7 }), Math.round(t * sr), 0.15, 0.1);
      });
      racines('G2 E3 A2 D3 G2 E3 D3 D3 E3 G2 A2 E3 D3 G2 A2 G2').forEach((m, bar) => {
        const at = bar * 4 * beat;
        add(mix, c(m, 3.4, 0.22, bar), Math.round(at * sr), 0.15, -0.25);
        add(mix, c(m + 7, 2.4, 0.22, bar + 1), Math.round((at + beat * 1.5) * sr), 0.07, -0.15);
        add(mix, c(m + 12, 2.4, 0.25, bar + 2), Math.round((at + beat * 2.5) * sr), 0.055, -0.1);
      });
      await nappes(mix, sr, racines('G2 E3 A2 D3 G2 E3 D3 D3 E3 G2 A2 E3 D3 G2 A2 G2'), 4 * beat, 0.016);
    });
  },

  // 古琴 Clair de lune : la cithare des lettrés, grave et rare, ses notes glissées et ses harmoniques (泛音) (do, gamme gōng)
  async guqin(ac) {
    const beat = 60 / 48;
    return boucle(ac, 48 * beat, async (mix, fond, sr) => {
      const c = cordes(sr);
      await jouer(air(`G3:2 A3:1 C4:1 D4:3v C4:1 A3:2b G3:2 E3:4v
        C4:1 D4:1 E4:2 G4:2v E4:1 D4:1 C4:2 A3:1 C4:1 D4:4v
        E4:1 D4:1 C4:2b A3:2 G3:1 A3:1 C4:3v D4:1 C4:4v`), beat, (m, d, o, i, t) => {
        add(mix, bend(c(m, Math.max(3.5, d + 2), 0.16, i), sr, o), Math.round(t * sr), 0.34, 0.05);
      });
      // Les harmoniques : des notes pures et légères, comme des gouttes de lumière, au bout de chaque phrase
      for (const [b, n] of [[13, 'G5'], [14.5, 'C6'], [29, 'D5'], [30.5, 'A5'], [45, 'G5'], [46.5, 'C6']]) add(mix, frappe(sr, hzOf(air(`${n}:1`)[0][0]), 3, [[1, 1, 1.1], [2, 0.12, 0.4], [3, 0.04, 0.2]]), Math.round(b * beat * sr), 0.08, 0.25);
      // Les cordes graves à vide, qui résonnent longtemps
      for (const [b, n] of [[0, 'C2'], [8, 'G2'], [16, 'C2'], [24, 'G2'], [32, 'A2'], [40, 'C2']]) add(mix, c(air(`${n}:1`)[0][0], 6, 0.12, b), Math.round(b * beat * sr), 0.17, -0.2);
      await nappes(mix, sr, racines('C3 G2 C3 G2 A2 C3'), 8 * beat, 0.01);
    });
  },

  // 琵琶 Pétales au vent : le luth en poire, ses notes égrenées et ses trémolos (轮指) (la, gamme yǔ)
  async pipa(ac) {
    const beat = 60 / 70;
    return boucle(ac, 64 * beat, async (mix, fond, sr) => {
      const c = cordes(sr), r = rnd(11);
      await jouer(air(`A4:1 C5:1 D5:1 E5:1 G5:2t E5:2 D5:1 E5:1 C5:1 D5:1 A4:4t
        E5:1 G5:1 A5:2t G5:1 E5:1 D5:2 C5:1 D5:1 E5:1 G5:1 E5:4t
        A5:1 G5:1 E5:1 D5:1 E5:2t C5:2 D5:1 C5:1 A4:1 G4:1 A4:2 C5:2t
        D5:1 E5:1 G5:1 E5:1 D5:2t C5:2 A4:1 C5:1 D5:1 C5:1 A4:4t`), beat, (m, d, o, i, t) => {
        if (o === 't') {
          // Le trémolo : la note répétée très vite, qui enfle puis s'apaise
          const n = Math.floor((d - 0.15) / 0.075);
          for (let k = 0; k < n; k++) add(mix, c(m, 0.5, 0.45, k), Math.round((t + k * 0.075) * sr), (k ? 0.075 : 0.16) * (0.85 + r() * 0.3) * (1 - 0.3 * k / n), 0.1);
        } else add(mix, c(m, Math.min(3, d + 1.2), 0.5, i), Math.round(t * sr), 0.17, 0.1);
      });
      racines('A2 C3 D3 A2 C3 G2 D3 A2 A2 C3 D3 G2 D3 C3 G2 A2').forEach((m, bar) => {
        const at = bar * 4 * beat;
        add(mix, c(m, 3, 0.3, bar), Math.round(at * sr), 0.15, -0.3);
        add(mix, c(m + 7, 2, 0.3, bar + 1), Math.round((at + 2 * beat) * sr), 0.07, -0.2);
      });
      await nappes(mix, sr, racines('A2 C3 D3 A2 C3 G2 D3 A2 A2 C3 D3 G2 D3 C3 G2 A2'), 4 * beat, 0.013);
    });
  },

  // 编钟 Le temple des nuages : cloches de bronze, une grande cloche au loin, le poisson de bois des moines (fa, gamme gōng)
  async cloches(ac) {
    const beat = 60 / 40;
    return boucle(ac, 40 * beat, async (mix, fond, sr) => {
      await jouer(air('F4:2 C5:2 A4:3 G4:1 F4:2 D4:2 C4:4 D4:2 F4:2 G4:2 A4:2 C5:3 A4:1 G4:4 A4:2 G4:2 F4:4'), beat, (m, d, o, i, t) => {
        add(mix, frappe(sr, hzOf(m), 7, CLOCHE), Math.round(t * sr), 0.11, (i % 3 - 1) * 0.25);
      });
      for (const b of [0, 20]) add(mix, frappe(sr, hzOf(41), 10, GROSSE_CLOCHE), Math.round(b * beat * sr), 0.09, -0.1);
      // Le muyu : un « toc » de bois à chaque temps, doux, au milieu de la pièce
      const bois = frappe(sr, 620, 0.3, BOIS, 0.001);
      for (let b = 8; b < 32; b++) add(mix, bois, Math.round(b * beat * sr), b % 4 ? 0.035 : 0.055, -0.45);
      await nappes(mix, sr, racines('F2 F2 C3 F2 F2'), 8 * beat, 0.022, [0, 7, 12]);
    });
  },

  // 雨 Pluie sur les tuiles : la pluie tombe sur le toit du pavillon, un kalimba égrène ses notes (mi, gamme gōng)
  async pluie(ac) {
    const beat = 60 / 56;
    return boucle(ac, 56 * beat, async (mix, fond, sr) => {
      await jouer(air(`B4:1 E5:1 F#5:1 G#5:1 B5:2 G#5:2 F#5:1 E5:1 C#5:1 E5:1 B4:4
        E5:1 G#5:1 B5:1 C#6:1 B5:2 F#5:2 G#5:1 F#5:1 E5:1 C#5:1 E5:4
        -:4 C#5:1 E5:1 F#5:2 G#5:1 F#5:1 E5:1 C#5:1 B4:2 C#5:2 E5:4 -:4`), beat, (m, d, o, i, t) => {
        add(mix, frappe(sr, hzOf(m), 2.6, KALIMBA, 0.001), Math.round(t * sr), 0.12, (i % 4) * 0.15 - 0.2);
      });
      for (let bar = 0; bar < 14; bar += 2) add(mix, frappe(sr, hzOf(bar % 4 ? 47 : 52), 3, [[1, 1, 1.4], [2, 0.1, 0.4]], 0.001), Math.round(bar * 4 * beat * sr), 0.1, -0.2);
      // La pluie : un souffle serré qui ondule, d'un côté puis de l'autre
      const [L, R] = fond, rl = rnd(21), rr = rnd(22);
      let a = 0, b = 0, a2 = 0, b2 = 0;
      for (let k = 0; k < L.length; k++) {
        const t = k / sr, vague = 0.8 + 0.2 * Math.sin(t * 0.31) * Math.sin(t * 0.13 + 1);
        a += (rl() * 2 - 1 - a) * 0.3; b += (a - b) * 0.04; a2 += (rr() * 2 - 1 - a2) * 0.3; b2 += (a2 - b2) * 0.04;
        L[k] += (a - b) * 0.03 * vague; R[k] += (a2 - b2) * 0.03 * vague;
        if (k % (sr * 4) === 0) await pause();
      }
      // Les gouttes : un crépitement fin, et de grosses gouttes qui tombent des tuiles (« plic »)
      const r = rnd(23), goutte = f => { const n = Math.round(sr * 0.06), s = new Float32Array(n); let ph = 0; for (let k = 0; k < n; k++) { const u = k / n; ph += 2 * Math.PI * f * (1 - 0.35 * u) / sr; s[k] = Math.sin(ph) * (1 - u) ** 3; } return s; };
      for (let t = 0; t < L.length / sr - 0.1; t += 0.03 + r() * 0.09) add(fond, goutte(2600 + r() * 3200), Math.round(t * sr), 0.003 + r() * 0.004, r() * 1.6 - 0.8);
      for (let t = r(); t < L.length / sr - 0.1; t += 0.5 + r() * 1.4) add(fond, goutte(900 + r() * 700), Math.round(t * sr), 0.02 + r() * 0.02, r() * 1.2 - 0.6);
    });
  },

  // 灯笼 Nuit des lanternes : une berceuse de boîte à musique, à trois temps (do, gamme gōng)
  async lanternes(ac) {
    const beat = 60 / 84;
    const roots = racines('C4 A3 G3 C4 C4 G3 G3 C4 A3 C4 G3 C4 C4 G3 G3 C4 A3 D4 C4 A3 G3 C4 C4 G3');
    return boucle(ac, roots.length * 3 * beat, async (mix, fond, sr) => {
      await jouer(air(`E5:1 G5:1 A5:1 G5:2 E5:1 D5:1 E5:1 G5:1 E5:3
        C5:1 D5:1 E5:1 G5:2 A5:1 G5:1 E5:1 D5:1 C5:3
        A5:1 C6:1 A5:1 G5:2 E5:1 G5:1 A5:1 G5:1 E5:2 D5:1
        E5:1 G5:1 E5:1 D5:2 C5:1 D5:1 E5:1 D5:1 C5:3
        A5:1 G5:1 E5:1 D5:2 E5:1 G5:1 A5:1 C6:1 A5:3
        G5:1 E5:1 D5:1 C5:2 D5:1 E5:1 D5:1 C5:1 D5:3`), beat, (m, d, o, i, t) => {
        add(mix, frappe(sr, hzOf(m), 2.4, BOITE), Math.round(t * sr), 0.11, 0.15);
      });
      // La main gauche : la basse sur le premier temps, puis la quinte et l'octave
      const bas = new Map(), b = m => { if (!bas.has(m)) bas.set(m, frappe(sr, hzOf(m), 2, BOITE)); return bas.get(m); };
      roots.forEach((m, bar) => {
        const at = bar * 3 * beat;
        add(mix, b(m), Math.round(at * sr), 0.085, -0.2);
        add(mix, b(m + 7), Math.round((at + beat) * sr), 0.045, -0.1);
        add(mix, b(m + 12), Math.round((at + 2 * beat) * sr), 0.04, -0.1);
      });
      await nappes(mix, sr, roots.filter((_, i) => i % 2 === 0).map(m => m - 12), 6 * beat, 0.011);
    });
  },

  // 二胡 Le vieux pont : le violon à deux cordes chante en glissant d'une note à l'autre, un yangqin l'accompagne (si, gamme yǔ)
  async erhu(ac) {
    const beat = 60 / 54;
    return boucle(ac, 64 * beat, async (mix, fond, sr) => {
      const c = cordes(sr);
      await jouer(air(`F#4:1 A4:1 B4:2v A4:1 F#4:1 E4:2 D4:1 E4:1 F#4:1 A4:1 B4:4v
        D5:1 E5:1 F#5:2v E5:1 D5:1 B4:2 A4:1 B4:1 D5:1 B4:1 A4:4v
        B4:1 A4:1 F#4:2 E4:1.5 F#4:.5 A4:2 B4:1 A4:1 F#4:1 E4:1 D4:2 E4:2
        F#4:1 A4:1 B4:1 D5:1 E5:2v D5:1 B4:1 A4:1 F#4:1 E4:1 F#4:1 B3:4v`), beat, (m, d, o, i, t, avant) => {
        // Glissé (滑音) depuis la note d'avant quand elle est proche
        const depuis = avant && Math.abs(avant - m) <= 5 ? hzOf(avant) : 0;
        add(mix, tenue(sr, hzOf(m), d + 0.06, { table: ERHU, att: 0.1, rel: 0.2, vib: o === 'v' ? 0.012 : 0.006, vf: 5.6, souffle: 0.018, depuis, seed: i }), Math.round(t * sr), 0.075, 0.05);
      });
      const roots = racines('B2 A2 D3 B2 D3 E3 B2 A2 B2 E3 A2 D3 E3 D3 A2 B2');
      roots.forEach((m, bar) => [0, 7, 12, 7].forEach((dm, k) => add(mix, c(m + dm, 2.2, 0.38, bar + k), Math.round((bar * 4 + k) * beat * sr), [0.09, 0.05, 0.05, 0.04][k], 0.3)));
      await nappes(mix, sr, roots, 4 * beat, 0.013);
    });
  },

  // 埙 Vent des dunes : l'ocarina de terre cuite, le vent sur le sable, les clochettes d'une caravane (la, gamme yǔ)
  async xun(ac) {
    const beat = 60 / 50;
    return boucle(ac, 48 * beat, async (mix, fond, sr) => {
      await jouer(air(`A3:2 C4:2 D4:3v E4:1 C4:2 A3:2 G3:4v
        A3:1 C4:1 D4:2 E4:2 G4:2v E4:1 D4:1 C4:2 D4:4v
        E4:2 D4:1 C4:1 A3:2 C4:2 D4:1 C4:1 G3:2 A3:4v`), beat, (m, d, o, i, t) => {
        add(mix, tenue(sr, hzOf(m), d - 0.05, { table: XUN, att: 0.14, rel: 0.35, vib: o === 'v' ? 0.006 : 0.003, vf: 4.5, souffle: 0.08, seed: i }), Math.round(t * sr), 0.2, 0);
      });
      // Les clochettes de la caravane, par petites grappes
      const r = rnd(31), notes = racines('A6 C7 E7 G6');
      for (let t = 3; t < 48 * beat - 2; t += 5 + r() * 4) for (let k = 0, n = 2 + Math.floor(r() * 3); k < n; k++) add(mix, frappe(sr, hzOf(notes[Math.floor(r() * 4)]), 1, GRELOT), Math.round((t + k * 0.16) * sr), 0.018, 0.5);
      await nappes(mix, sr, racines('A2 A2 G2 A2 A2 A2'), 8 * beat, 0.02, [0, 7]);
      // Le vent : un souffle grave qui enfle et retombe, son timbre qui change lentement
      const [L, R] = fond, rv = rnd(32);
      let lo = 0, bd = 0;
      for (let k = 0; k < L.length; k++) {
        const t = k / sr, fc = 380 + 200 * Math.sin(t * 0.21) + 100 * Math.sin(t * 0.47 + 2), f = 2 * Math.sin(Math.PI * fc / sr);
        const hi = rv() * 2 - 1 - lo - 0.35 * bd;
        bd += f * hi; lo += f * bd;
        const v = bd * 0.014 * (0.45 + 0.55 * Math.max(0, Math.sin(t * 0.17 + 1)) ** 2);
        L[k] += v; R[k] += v * (0.7 + 0.3 * Math.sin(t * 0.09));
        if (k % (sr * 4) === 0) await pause();
      }
    });
  },
};
