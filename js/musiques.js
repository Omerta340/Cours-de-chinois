// Les dix-sept musiques d'ambiance, composées pour l'app : lentes, peu de notes, sons ronds et graves, sur les gammes chinoises à cinq notes.
// Chaque pièce est une partition (PIECES) : des accords tenus, un accompagnement, une ou deux voix, parfois un fond (pluie, vent, vagues).
// Tout est synthétisé (aucun fichier), puis joué en boucle sans couture. La lecture est dans js/musique.js, le catalogue dans js/game.js.
import { rnd, bend, add } from './cordes.js';

const SR = 24000; // la lecture coupe les aigus bien plus bas : cela suffit, pour deux fois moins de calcul et de mémoire
const TAU = 2 * Math.PI;
const hz = m => 440 * 2 ** ((m - 69) / 12);
const DEGRE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = n => { const [, l, a, o] = /^([A-G])([#b]?)(\d)$/.exec(n); return 12 * (+o + 1) + DEGRE[l] + (a === '#' ? 1 : a ? -1 : 0); };
// « A4:3 B4:1v -:4 | … » → [[midi, temps, ornement]] ; v = vibrato (揉弦), b = note glissée (按音), - = silence, | = barre de mesure
export const air = s => s.split(/[\s|]+/).filter(Boolean).map(x => { const [, n, d, o] = /^(.+):([\d.]+)(\w?)$/.exec(x); return [n === '-' ? 0 : midi(n), +d, o]; });
// « D3 A3 E4 F#4:4 | … » → [[[midi…], temps]]
export const accords = s => s.split('|').map(x => { const [n, d] = x.trim().split(':'); return [n.split(/\s+/).map(midi), +d]; });
const pause = () => new Promise(r => setTimeout(r, 0));

/* ---------- Les sons ---------- */

// Corde pincée ou lame frappée : des vibrations pures qui s'éteignent chacune à son rythme [rapport, force, durée de vie en s], attaque adoucie
function pince(m, dur, { modes, att }) {
  const n = Math.round(SR * dur), s = new Float32Array(n), f = hz(m), grave = (220 / f) ** 0.45;
  for (const [q, a, vie] of modes) {
    const w = TAU * f * q / SR;
    if (w > 1.6) continue; // rien au-dessus de 6 kHz
    // Un point qui tourne en se rapprochant du centre : aucun sinus à calculer
    const d = Math.exp(-1 / (vie * grave * SR)), cr = Math.cos(w) * d, ci = Math.sin(w) * d;
    let re = a, im = 0;
    for (let k = 0; k < n; k++) { const x = re * cr - im * ci; im = re * ci + im * cr; re = x; s[k] += im; }
  }
  const A = SR * att, Z = Math.min(n, SR * 0.4);
  for (let k = 0; k < A; k++) s[k] *= Math.sin(k / A * TAU / 4) ** 2;
  for (let k = 0; k < Z; k++) s[n - 1 - k] *= k / Z;
  return s;
}
// Les modes d'une corde : force en 1/n^pente, les plus aigus meurent vite ; deux cordes à peine désaccordées chantent ensemble
const corde = (pente, vie, n = 7) => Array.from({ length: n }, (_, i) => [(i + 1) * (1 + 0.00012 * i * i), (i + 1) ** -pente * Math.abs(Math.sin((i + 1) * 0.9)), vie / (1 + 0.8 * i)]).concat([[1.0016, 0.4, vie]]);

// Une période d'onde faite d'harmoniques, lue à toutes les hauteurs
function onde(...amps) {
  const t = new Float32Array(1025);
  for (let k = 0; k <= 1024; k++) t[k] = amps.reduce((v, a, i) => v + a * Math.sin(TAU * (i + 1) * k / 1024), 0);
  return t;
}
// Note soufflée ou frottée : elle naît et meurt lentement, gonfle au milieu, vibre peu à peu, et glisse depuis la note d'avant
function tient(m, dur, { table, att = 0.16, rel = 0.35, vib = 0.004, vf = 4.6, air: souffle = 0 }, { depuis = 0, vibre = false, seed = 1 } = {}) {
  const n = Math.round(SR * dur), s = new Float32Array(n), r = rnd(seed), f = hz(m), f0 = depuis ? hz(depuis) : f, v = vibre ? vib * 2 : vib;
  let ph = 0, a = 0, b = 0, inc = 0;
  for (let k = 0; k < n; k++) {
    const t = k / SR;
    if (k % 32 === 0) inc = 1024 / SR * (t < 0.18 ? f0 * (f / f0) ** (0.5 - 0.5 * Math.cos(Math.PI * t / 0.18)) : f) * (1 + v * Math.sin(TAU * vf * t) * Math.min(1, Math.max(0, (t - 0.45) / 0.9)));
    ph += inc; if (ph >= 1024) ph -= 1024;
    const i = ph | 0;
    let y = table[i] + (table[i + 1] - table[i]) * (ph - i);
    if (souffle) { a += (r() * 2 - 1 - a) * 0.35; b += (a - b) * 0.12; y += (a - b) * souffle; }
    const e = Math.max(0, Math.min(1, t / att, (dur - t) / rel));
    s[k] = y * e * e * (3 - 2 * e) * (0.78 + 0.22 * Math.sin(Math.PI * t / dur));
  }
  return s;
}

const P = (pente, vie, att, n) => ({ modes: corde(pente, vie, n), att });
const SONS = {
  zheng: P(1.05, 2.4, 0.008), // 古筝, joué du bout des doigts
  qin: P(1, 3.6, 0.012), // 古琴 : grave, long, soyeux
  pipa: P(1.1, 1.1, 0.007, 6), // 琵琶 sur cordes de nylon
  ruan: P(1.25, 1.6, 0.01, 6), // 中阮 : ronde comme une guitare
  harpe: P(1.5, 2, 0.012, 5), // 箜篌
  basse: P(1.5, 1.8, 0.025, 5),
  tympanon: { modes: [[1, 1, 1.5], [1.0024, 0.6, 1.5], [2, 0.4, 0.8], [3, 0.16, 0.4], [4, 0.05, 0.25]], att: 0.01 }, // 扬琴, baguettes de feutre
  boite: { modes: [[1, 1, 1.1], [2, 0.3, 0.6], [3.9, 0.07, 0.2]], att: 0.008 },
  harmonique: { modes: [[1, 1, 1.9], [2, 0.2, 0.8]], att: 0.02 }, // 泛音 : une corde effleurée, presque pure
  bol: { modes: [[1, 1, 6], [1.0035, 0.8, 6], [2.71, 0.34, 3.4], [5.1, 0.08, 1.4]], att: 0.06 }, // bol chantant
  cloche: { modes: [[0.5, 0.35, 5], [1, 1, 4], [1.004, 0.6, 4], [2, 0.5, 2.6], [2.76, 0.16, 1.3], [4.1, 0.06, 0.7]], att: 0.04 }, // 钟, à la mailloche
  pierre: { modes: [[1, 1, 2.2], [2.4, 0.18, 1], [4.6, 0.04, 0.4]], att: 0.02 }, // 磬
  peau: { modes: [[1, 1, 0.3], [1.6, 0.3, 0.16]], att: 0.012 }, // tambour du bout des doigts
  bois: { modes: [[1, 1, 0.07], [2.6, 0.15, 0.03]], att: 0.004 },
  dizi: { table: onde(1, 0.34, 0.15, 0.06), att: 0.14, air: 0.5 },
  xiao: { table: onde(1, 0.26, 0.12, 0.05), att: 0.2, air: 0.7 },
  xun: { table: onde(1, 0.1, 0.2, 0.05), att: 0.22, air: 0.45, vf: 4.2 },
  hulusi: { table: onde(1, 0.12, 0.34, 0.06, 0.12), att: 0.12 },
  sheng: { table: onde(1, 0.4, 0.2, 0.12, 0.05, 0.02), att: 0.45, rel: 0.7, vib: 0.002 },
  erhu: { table: onde(1, 0.62, 0.42, 0.25, 0.12, 0.06), att: 0.18, vib: 0.006, vf: 5 },
  matou: { table: onde(0.8, 1, 0.75, 0.5, 0.3, 0.2, 0.12, 0.06), att: 0.24, vib: 0.005 }, // 马头琴
  voix: { table: onde(1, 0.7, 0.5, 0.2, 0.1), att: 1.2, rel: 1.6, vib: 0.003, air: 0.2 }, // un murmure à bouche fermée
};
// Toutes les notes à la même force : le « gain » d'une voix dit alors vraiment son volume (duree : la partie mesurée, l'attaque pour une corde)
function egale(s, duree = Infinity) {
  let e = 0; const n = Math.min(s.length, SR * duree);
  for (let k = 0; k < n; k++) e += s[k] * s[k];
  const g = 0.1 / (Math.sqrt(e / n) || 1);
  for (let k = 0; k < s.length; k++) s[k] *= g;
  return s;
}

/* ---------- Le jeu ---------- */

// Joue une voix : notes un peu en avance ou en retard, plus ou moins appuyées, et chaque phrase enfle puis s'apaise, comme sous une vraie main
async function voix(mix, { son, notes, gain, pan = 0, debut = 0 }, temps, seed) {
  const S = SONS[son], r = rnd(seed), garde = new Map(), L = air(notes);
  let t = debut * temps, avant = 0, phrase = 0;
  for (const [i, [m, d, o]] of L.entries()) {
    if (!m) { t += d * temps; avant = 0; phrase = 0; continue; }
    const reste = L.slice(i).findIndex(x => !x[0]), place = phrase / Math.max(1, phrase + (reste < 0 ? L.length - i : reste) - 1);
    let s;
    if (S.table) s = egale(tient(m, d * temps + 0.22, S, { depuis: Math.abs(avant - m) <= 5 ? avant : 0, vibre: o === 'v', seed: i + 1 }));
    else {
      const dur = Math.min(7, Math.max(2.4, d * temps + 1.6)), cle = `${m}|${dur}|${o}`;
      if (!garde.has(cle)) garde.set(cle, bend(egale(pince(m, dur, S), 0.7), SR, o));
      s = garde.get(cle);
    }
    add(mix, s, Math.max(0, Math.round((t + (r() - 0.5) * 0.024) * SR)), gain * (0.8 + 0.2 * Math.sin(Math.PI * place)) * (0.92 + 0.16 * r()), pan);
    avant = m; phrase++; t += d * temps;
    if (i % 6 === 5) await pause();
  }
}
// La nappe (bien plus bas que la mélodie) : chaque accord monte et s'efface lentement dans le suivant, un rien différent à gauche et à droite (le son est large)
async function nappes(mix, L, temps, gain) {
  let t = 0;
  const table = onde(1, 0.4, 0.18, 0.07);
  for (const [notes, d] of L) {
    const dur = d * temps + 2.2;
    for (const [i, m] of notes.entries()) for (const c of [0, 1]) {
      const s = egale(tient(m + (c ? 0.04 : -0.04), dur, { table, att: Math.min(2.6, dur * 0.4), rel: Math.min(3, dur * 0.45), vib: 0.0012, vf: 0.7 + i * 0.13 }));
      add(mix, s, Math.round(t * SR), gain * (i ? 0.8 : 0.5), c ? 0.75 : -0.75);
    }
    t += d * temps;
    await pause();
  }
}
// L'accompagnement : un dessin de cordes (« 0 2 3 - ») qui parcourt l'accord ; un chiffre = une note de l'accord, 4 et plus = l'octave au-dessus
function dessine(L, dessin, pas) {
  const D = dessin.split(' ');
  return L.flatMap(([n, d]) => Array.from({ length: Math.round(d / pas) }, (_, i) => D[i % D.length]).map(x => (x === '-' ? [0, pas] : [n[x % n.length] + 12 * Math.floor(x / n.length), pas])));
}
async function accompagne(mix, L, { son, dessin, pas, gain, pan = 0 }, temps, seed) {
  const S = SONS[son], r = rnd(seed), garde = new Map();
  let t = 0, i = 0;
  for (const [m, d] of dessine(L, dessin, pas)) {
    if (m) {
      if (!garde.has(m)) garde.set(m, egale(pince(m, 3.6, S), 0.7));
      add(mix, garde.get(m), Math.max(0, Math.round((t + (r() - 0.5) * 0.02) * SR)), gain * (0.8 + 0.3 * r()), pan + (r() - 0.5) * 0.3);
    }
    t += d * temps;
    if (++i % 24 === 0) await pause();
  }
}
// Des notes éparses, au hasard : gouttes, flocons, clochettes très loin
function epars(mix, { son, notes, pas, gain }, duree, seed) {
  const S = SONS[son], r = rnd(seed), B = notes.split(' ').map(n => egale(pince(midi(n), 3, S), 0.7));
  for (let t = pas * r(); t < duree; t += pas * (0.5 + r())) add(mix, B[Math.floor(r() * B.length)], Math.round(t * SR), gain * (0.4 + 0.6 * r()), r() * 1.4 - 0.7);
}
// Le fond : un bruit très filtré qui enfle et retombe (vent, vagues, pluie fine)
async function bruit(fond, { grave, aigu, gain, cycle = 0 }, seed) {
  const c1 = 1 - Math.exp(-TAU * aigu / SR), c2 = 1 - Math.exp(-TAU * grave / SR);
  for (const [i, F] of fond.entries()) {
    const r = rnd(seed + i * 7);
    let a = 0, b = 0, c = 0;
    for (let k = 0; k < F.length; k++) {
      a += (r() * 2 - 1 - a) * c1; b += (a - b) * c1; c += (b - c) * c2;
      const t = k / SR;
      F[k] += (b - c) * gain * (cycle ? 0.35 + 0.65 * (0.5 - 0.5 * Math.cos(TAU * t / cycle + i * 0.6)) ** 2 : 0.85 + 0.15 * Math.sin(t * 0.7 + i));
      if (k % (SR * 8) === 0) await pause();
    }
  }
}

/* ---------- Les partitions ---------- */

// bpm ; accords (la nappe ; le premier son est la basse) ; nappe, basse : volumes ; jeu : accompagnement ; voix ; epars ; fond
export const PIECES = {
  // 筝 Ré, 4 temps : une berceuse de jardin, la flûte droite répond à la cithare
  guzheng: {
    bpm: 54, nappe: 0.2, basse: 0.5,
    accords: 'D3 A3 E4 F#4:4 | B2 F#3 A3 D4:4 | G2 D3 B3 F#4:4 | A2 E3 B3 E4:4 | D3 A3 E4 F#4:4 | B2 F#3 A3 D4:4 | G2 D3 A3 B3:4 | A2 E3 B3 E4:4 | B2 F#3 A3 D4:4 | G2 D3 B3 F#4:4 | F#2 D3 A3 E4:4 | E3 B3 D4 G4:4 | G2 D3 B3 F#4:4 | A2 E3 B3 D4:4 | D3 A3 E4 F#4:8',
    jeu: { son: 'zheng', dessin: '- 1 2 3 - 2 3 2', pas: 0.5, gain: 0.3, pan: -0.25 },
    voix: [
      { son: 'zheng', gain: 1.1, pan: 0.1, notes: 'A4:3 F#4:1 | E4:2 F#4:2 | D4:4v | -:4 | A4:3 B4:1 | D5:2 B4:2 | A4:4v | -:4 | B4:2 D5:2 | B4:1 A4:1 F#4:2 | A4:3 F#4:1 | E4:4b | D4:2 E4:1 F#4:1 | E4:2 B3:2 | D4:4v | -:4' },
      { son: 'xiao', gain: 0.42, pan: -0.3, notes: '-:12 | B3:1 D4:1 E4:2 | -:12 | B3:1 E4:1 F#4:2 | -:20 | F#4:2 E4:2 | D4:4 | -:4' },
    ],
  },
  // 笛 Sol, 4 temps très lents : la flûte plane sur de longs accords, quelques gouttes de harpe
  dizi: {
    bpm: 48, nappe: 0.34, basse: 0.35,
    accords: 'G2 D3 A3 B3:8 | E3 B3 D4 G4:8 | C3 G3 B3 E4:8 | D3 A3 E4 G4:8 | G2 D3 B3 E4:8 | E3 B3 D4 A4:8 | C3 G3 D4 E4:8 | G2 D3 A3 B3:8',
    jeu: { son: 'harpe', dessin: '- - 2 - - 3 - -', pas: 1, gain: 0.35, pan: 0.3 },
    voix: [{ son: 'dizi', gain: 0.8, pan: -0.1, notes: 'D5:3 B4:1 A4:4v | B4:2 G4:2 E4:4 | -:2 G4:2 A4:1 B4:1 D5:2 | B4:2 A4:5v -:1 | D5:3 E5:1 D5:2 B4:2 | A4:2 G4:2 E4:4v | G4:3 A4:1 E4:2 D4:2 | G4:6v -:2' }],
    fond: { grave: 90, aigu: 420, gain: 0.05, cycle: 21 },
  },
  // 雨 La mineur, 3 temps : une valse au bord de la fenêtre, la pluie fine derrière
  pluie: {
    bpm: 56, nappe: 0.2, basse: 0.45,
    accords: 'A2 E3 G3 C4:3 | F2 C3 A3 E4:3 | C3 G3 D4 E4:3 | G2 D3 A3 B3:3 | A2 E3 G3 C4:3 | F2 C3 A3 E4:3 | D3 A3 C4 F4:3 | E3 B3 D4 G4:3 | A2 E3 G3 C4:3 | F2 C3 A3 C4:3 | C3 G3 D4 E4:3 | G2 D3 B3 D4:3 | F2 C3 A3 E4:3 | C3 G3 B3 E4:3 | D3 A3 C4 E4:3 | E3 G3 B3 D4:3 | F2 C3 A3 E4:3 | D3 A3 C4 F4:3 | C3 G3 B3 E4:3 | G2 D3 A3 D4:3 | D3 A3 C4 F4:3 | F2 C3 G3 A3:3 | A2 E3 G3 C4:6',
    jeu: { son: 'harpe', dessin: '- 2 3', pas: 1, gain: 0.34, pan: -0.3 },
    voix: [{ son: 'ruan', gain: 1, pan: 0.12, notes: 'E4:2 G4:1 | A4:3 | G4:2 E4:1 | D4:3 | C4:2 D4:1 | E4:3 | D4:1 C4:1 A3:1 | B3:3v | E4:2 G4:1 | A4:2 C5:1 | G4:3 | -:3 | A4:2 G4:1 | E4:2 D4:1 | C4:1 D4:2 | E4:3v | C5:3 | A4:2 G4:1 | E4:3 | G4:2 E4:1 | D4:3 | C4:2 D4:1 | A3:3v | -:3' }],
    epars: { son: 'harmonique', notes: 'E5 A5 C5 G5', pas: 5, gain: 0.16 },
    fond: { grave: 500, aigu: 2200, gain: 0.05 },
  },
  // 灯 Fa, 6 temps : une berceuse de boîte à musique, douce comme une veilleuse
  lanternes: {
    bpm: 92, nappe: 0.2, basse: 0.4,
    accords: 'F2 C3 A3 G4:6 | Bb2 F3 D4 A4:6 | A2 F3 C4 G4:6 | D3 A3 C4 F4:6 | Bb2 F3 D4 F4:6 | F2 C3 A3 E4:6 | C3 G3 D4 F4:6 | C3 G3 D4 E4:6 | Bb2 F3 C4 D4:6 | A2 E3 C4 G4:6 | D3 A3 C4 F4:6 | G2 D3 Bb3 F4:6 | Bb2 F3 A3 D4:6 | C3 G3 Bb3 D4:6 | F2 C3 A3 G4:12',
    jeu: { son: 'harpe', dessin: '0 1 2 - 2 1', pas: 1, gain: 0.26, pan: -0.25 },
    voix: [
      { son: 'boite', gain: 0.85, pan: 0.15, notes: 'A4:3 C5:3 | D5:4 C5:2 | A4:3 G4:3 | A4:6 | F4:3 G4:3 | A4:4 C5:2 | G4:6 | -:6 | D5:3 C5:3 | A4:4 G4:2 | F4:3 A4:3 | G4:6 | D4:3 F4:3 | G4:4 A4:2 | F4:6 | -:6' },
      { son: 'sheng', gain: 0.26, pan: -0.3, notes: '-:36 | C4:6 | D4:4 E4:2 | F4:6 | E4:6 | D4:6 | D4:6 | F4:6 | E4:6 | F4:6 | -:6' },
    ],
  },
  // 琶 Do, 4 temps : des motifs qui descendent, comme des pétales
  pipa: {
    bpm: 60, nappe: 0.22, basse: 0.4,
    accords: 'C3 G3 D4 E4:4 | A2 E3 G3 C4:4 | F2 C3 A3 E4:4 | G2 D3 A3 D4:4 | C3 G3 D4 E4:4 | A2 E3 G3 D4:4 | F2 C3 G3 A3:4 | G2 D3 A3 B3:4 | A2 E3 G3 C4:4 | E3 G3 B3 D4:4 | F2 C3 A3 E4:4 | C3 G3 D4 E4:4 | D3 A3 C4 F4:4 | G2 D3 F3 C4:4 | C3 G3 D4 E4:8',
    jeu: { son: 'harpe', dessin: '- - 3 2 - 1 - -', pas: 0.5, gain: 0.28, pan: 0.3 },
    voix: [
      { son: 'pipa', gain: 1, pan: -0.1, notes: 'G5:1 E5:1 D5:2 | C5:3 -:1 | A4:1 G4:1 E4:2 | G4:4v | E5:1 D5:1 C5:2 | A4:3 -:1 | C5:1 A4:1 G4:2 | D4:4v | A4:2 C5:2 | D5:1 E5:1 D5:2 | C5:1 A4:1 G4:2 | E4:4v | F4:1 A4:1 D5:2 | C5:1 A4:1 G4:2 | E4:1 D4:1 C4:2v | -:4' },
      { son: 'xiao', gain: 0.32, pan: 0.35, notes: '-:12 | D4:2 E4:2 | -:12 | A3:2 B3:2 | C4:4 | B3:4 | A3:4 | G3:4 | -:16' },
    ],
  },
  // 琴 La, très libre : la cithare des lettrés seule sous la lune, ses glissés et ses harmoniques
  guqin: {
    bpm: 44, nappe: 0.14, basse: 0,
    accords: 'D3 A3 F#4:8 | B2 F#3 D4:8 | E3 B3 A4:8 | A2 E3 B3 E4:8 | D3 A3 E4 F#4:8 | G2 D3 B3 F#4:8 | A2 E3 D4:8',
    voix: [
      { son: 'qin', gain: 1.15, pan: 0, notes: 'D3:2 A3:4v F#3:2 | B2:2 D3:1 F#3:3v -:2 | E3:1 F#3:1 A3:4v B3:2 | A3:2 E3:4v -:2 | D3:1 A3:1 D4:4v B3:2 | A3:2 F#3:1 D3:3b -:2 | E3:2 A2:4v -:2' },
      { son: 'harmonique', gain: 0.38, pan: 0.35, notes: '-:14 F#4:1 A4:1 | -:14 E4:1 B4:1 | -:14 D5:1 A4:1 | -:4 E5:2 A4:2' },
    ],
  },
  // 钟 Mi mineur, sans presque de mélodie : grandes cloches à la mailloche, brume de voix
  cloches: {
    bpm: 42, nappe: 0.36, basse: 0,
    accords: 'E3 B3 G4 D5:8 | C4 G4 B4 E5:8 | A3 E4 G4 B4:8 | B3 F#4 A4 D5:8 | E3 B3 G4 A4:8 | C4 G4 D5 E5:8 | D4 A4 E5:8',
    voix: [
      { son: 'cloche', gain: 0.85, pan: -0.15, notes: 'E4:8 | -:4 B4:4 | A4:8 | -:8 | E4:8 | -:4 G4:4 | D4:8' },
      { son: 'xiao', gain: 0.42, pan: 0.3, notes: '-:8 | -:2 B3:2 D4:1 E4:3v | D4:2 B3:6 | -:8 | -:2 G4:2 E4:4v | D4:2 E4:1 B3:5 | A3:6v -:2' },
    ],
    epars: { son: 'bol', notes: 'E4 B4 D4', pas: 9, gain: 0.22 },
  },
  // 胡 Ré mineur, 4 temps : la vièle chante bas, tout près, sur des cordes qui coulent comme la rivière
  erhu: {
    bpm: 52, nappe: 0.18, basse: 0.4,
    accords: 'D3 A3 C4 F4:4 | Bb2 F3 A3 D4:4 | F2 C3 A3 C4:4 | C3 G3 D4 E4:4 | D3 A3 C4 F4:4 | Bb2 F3 A3 D4:4 | G2 D3 Bb3 F4:4 | A2 E3 G3 D4:4 | Bb2 F3 A3 D4:4 | F2 C3 A3 G4:4 | G2 D3 Bb3 D4:4 | D3 A3 C4 F4:4 | Bb2 F3 A3 C4:4 | C3 G3 Bb3 D4:4 | D3 A3 C4 F4:8',
    jeu: { son: 'zheng', dessin: '0 1 2 3 2 1 2 1', pas: 0.5, gain: 0.26, pan: 0.3 },
    voix: [{ son: 'erhu', gain: 0.78, pan: -0.08, notes: 'A3:3 C4:1 | D4:4v | F4:2 D4:1 C4:1 | D4:3v -:1 | A4:3 G4:1 | F4:2 D4:2v | G4:1 F4:1 D4:2 | C4:3v -:1 | D4:2 F4:2 | G4:2 A4:2v | C5:1 A4:1 G4:2 | F4:3v -:1 | D4:1 F4:1 G4:2 | F4:1 D4:1 C4:2 | D4:4v | -:4' }],
  },
  // 埙 Sol mineur, 5 temps : l'ocarina de terre dans le vent, un tambour très loin
  xun: {
    bpm: 48, nappe: 0.26, basse: 0,
    accords: 'G2 D3 Bb3:10 | Eb3 Bb3 D4:10 | F2 C3 A3:10 | G2 D3 F3 Bb3:10 | C3 G3 Bb3 Eb4:10 | G2 D3 C4:10',
    voix: [
      { son: 'xun', gain: 0.85, pan: 0.05, notes: 'G3:3 Bb3:2 | C4:4v -:1 | D4:2 C4:1 Bb3:2 | G3:4v -:1 | F3:2 G3:1 A3:2 | C4:4v -:1 | D4:3 F4:2 | D4:4v -:1 | Eb4:2 D4:1 C4:2 | Bb3:4v -:1 | C4:1 Bb3:1 F3:3 | G3:4v -:1' },
      { son: 'peau', gain: 0.4, pan: -0.2, notes: 'G2:3 D2:2 | -:5 | G2:3 D2:2 | -:5 | F2:3 C2:2 | -:5 | G2:3 D2:2 | -:5 | C3:3 G2:2 | -:5 | G2:3 D2:2 | -:5' },
    ],
    fond: { grave: 120, aigu: 520, gain: 0.16, cycle: 12.5 },
  },
  // 箫 Si bémol, 4 temps : deux flûtes en écho parmi les tiges, un bambou qui heurte de loin en loin
  xiao: {
    bpm: 54, nappe: 0.24, basse: 0.3,
    accords: 'Bb2 F3 C4 D4:8 | G2 D3 Bb3 F4:8 | Eb3 Bb3 D4 G4:8 | F2 C3 G3 A3:8 | Bb2 F3 C4 D4:8 | Eb3 Bb3 C4 G4:8 | F2 C3 Eb3 G3:8 | Bb2 F3 C4 D4:8',
    jeu: { son: 'harpe', dessin: '0 - 1 - 2 - 3 -', pas: 1, gain: 0.3, pan: 0.2 },
    voix: [
      { son: 'xiao', gain: 0.85, pan: -0.35, notes: 'D4:2 F4:2 G4:4v | -:4 F4:1 D4:1 C4:2 | Bb3:2 C4:2 D4:4v | -:8 | F4:2 G4:2 Bb4:3 -:1 | -:4 G4:2 F4:2 | D4:2 C4:2 G3:3 -:1 | Bb3:6v -:2' },
      { son: 'xiao', gain: 0.5, pan: 0.4, notes: '-:4 | D4:2 F4:2 G4:4v | -:4 F4:1 D4:1 C4:2 | Bb3:4v | -:4 | C4:2 D4:2 F4:4v | -:4 F4:2 D4:2 | C4:4 | -:4 Eb4:2 C4:2 | D4:6v -:2' },
    ],
    epars: { son: 'bois', notes: 'F4 C4 D4 G4', pas: 6, gain: 0.2 },
    fond: { grave: 400, aigu: 1500, gain: 0.025, cycle: 14 },
  },
  // 笙 La, 4 temps : un choral d'orgue à bouche qui se lève comme le jour
  sheng: {
    bpm: 50, nappe: 0.3, basse: 0.35,
    accords: 'A2 E3 B3 C#4:4 | F#2 C#3 A3 E4:4 | D3 A3 C#4 F#4:4 | E3 B3 F#4:4 | A2 E3 C#4 E4:4 | D3 A3 E4 F#4:4 | B2 F#3 A3 D4:4 | E3 B3 D4 F#4:4 | F#2 C#3 A3 C#4:4 | D3 A3 C#4 E4:4 | A2 E3 B3 E4:4 | E3 B3 E4:4 | D3 A3 E4 F#4:4 | E3 A3 B3 D4:4 | A2 E3 B3 C#4:8',
    voix: [
      { son: 'sheng', gain: 0.62, pan: -0.1, notes: 'E4:4 | C#4:4 | F#4:4 | E4:4 | A4:4 | F#4:4 | E4:2 D4:2 | B3:4 | C#4:4 | E4:4 | A4:2 B4:2 | E4:4 | F#4:4 | E4:2 B3:2 | C#4:4 | -:4' },
      { son: 'harmonique', gain: 0.45, pan: 0.3, notes: '-:2 A4:2 | -:4 | -:2 C#5:2 | -:4 | -:2 E5:2 | -:4 | -:2 B4:2 | -:4 | -:2 A4:2 | -:4 | -:2 E5:2 | -:4 | -:2 F#5:2 | -:4 | -:2 E5:2 | -:4' },
    ],
  },
  // 扬 Sol, 4 temps : le tympanon aux baguettes de feutre, léger et tranquille
  yangqin: {
    bpm: 66, nappe: 0.18, basse: 0.45,
    accords: 'G2 D3 B3 E4:4 | C3 G3 B3 E4:4 | G2 D3 A3 B3:4 | D3 A3 E4 F#4:4 | E3 B3 D4 G4:4 | C3 G3 D4 E4:4 | A2 E3 G3 C4:4 | D3 A3 C4 E4:4 | G2 D3 B3 E4:4 | B2 F#3 A3 D4:4 | C3 G3 B3 E4:4 | G2 D3 A3 D4:4 | A2 E3 G3 C4:4 | D3 A3 C4 E4:4 | G2 D3 A3 B3:8',
    jeu: { son: 'tympanon', dessin: '- 2 - 3 - 2 - 1', pas: 0.5, gain: 0.3, pan: -0.3 },
    voix: [
      { son: 'tympanon', gain: 0.9, pan: 0.15, notes: 'D4:1 E4:1 G4:2 | B4:1 A4:1 G4:2 | A4:2 B4:1 A4:1 | E4:3 -:1 | G4:1 A4:1 B4:2 | D5:1 B4:1 A4:2 | G4:1 E4:1 C4:2 | D4:3 -:1 | B4:2 D5:1 B4:1 | A4:2 F#4:2 | G4:1 A4:1 G4:1 E4:1 | D4:3 -:1 | C4:1 E4:1 G4:2 | A4:1 G4:1 E4:2 | G4:4 | -:4' },
      { son: 'bois', gain: 0.18, pan: 0.4, notes: `-:2 G4:2 ${'-:2 D4:2 -:2 G4:2 '.repeat(7)}-:4` },
    ],
  },
  // 阮 Fa, 4 temps : l'heure du thé, des accords de velours et une luth ronde qui flâne
  ruan: {
    bpm: 62, nappe: 0.24, basse: 0.6,
    accords: 'F2 C3 A3 C4 G4:4 | D3 C4 F4 A4:4 | Bb2 A3 D4 F4:4 | C3 Bb3 D4 G4:4 | A2 G3 C4 E4:4 | D3 C4 F4 G4:4 | G2 F3 Bb3 D4:4 | C3 Bb3 D4 F4:4 | Bb2 A3 C4 F4:4 | A2 G3 C4 E4:4 | G2 F3 A3 D4:4 | F2 E3 A3 C4:4 | Bb2 A3 D4 F4:4 | C3 G3 Bb3 D4:4 | F2 C3 A3 G4:8',
    jeu: { son: 'ruan', dessin: '- - 1 2 - 3 - 2', pas: 0.5, gain: 0.28, pan: -0.3 },
    voix: [
      { son: 'ruan', gain: 1, pan: 0.12, notes: 'C4:1.5 D4:0.5 F4:2 | A4:3 -:1 | G4:1.5 F4:0.5 D4:2 | C4:3b -:1 | E4:1.5 G4:0.5 A4:2 | C5:2 A4:2 | G4:1.5 F4:0.5 D4:2 | G4:3v -:1 | A4:1.5 C5:0.5 A4:2 | G4:2 E4:2 | F4:1.5 D4:0.5 C4:2 | A3:3v -:1 | D4:1.5 F4:0.5 A4:2 | G4:1.5 F4:0.5 D4:2 | F4:4v | -:4' },
      { son: 'peau', gain: 0.2, pan: 0.3, notes: `${'-:1 A3:2 A3:1 '.repeat(15)}-:4` },
    ],
  },
  // 葫 Ré, 3 temps : la flûte-gourde et le clapotis de la rive
  hulusi: {
    bpm: 58, nappe: 0.26, basse: 0.35,
    accords: 'D3 A3 D4 F#4:6 | G2 D3 B3 E4:6 | D3 A3 E4 F#4:6 | A2 E3 B3 D4:6 | B2 F#3 A3 D4:6 | G2 D3 A3 B3:6 | E3 B3 D4 G4:6 | A2 E3 A3 D4:6 | G2 D3 B3 F#4:6 | F#2 D3 A3 E4:6 | E3 B3 D4:6 | D3 A3 E4 F#4:6',
    jeu: { son: 'harpe', dessin: '- 1 2 - 2 3', pas: 1, gain: 0.32, pan: 0.3 },
    voix: [{ son: 'hulusi', gain: 0.62, pan: -0.12, notes: 'A3:2 B3:1 D4:3v | E4:2 D4:1 B3:3 | A3:2 D4:1 F#4:3v | E4:4 -:2 | F#4:2 A4:1 F#4:3 | E4:2 D4:1 B3:3v | D4:2 E4:1 G4:2 E4:1 | D4:4v -:2 | B4:2 A4:1 F#4:3 | A4:2 F#4:1 E4:3v | D4:2 B3:1 E4:2 F#4:1 | D4:4v -:2' }],
    fond: { grave: 150, aigu: 900, gain: 0.1, cycle: 7.45 },
  },
  // 磬 Do, sans mesure : bols chantants, pierre sonore et murmure, au rythme d'une respiration lente
  qing: {
    bpm: 60, nappe: 0.4, basse: 0,
    accords: 'C3 G3 E4:10 | C3 G3 D4:10 | A2 E3 C4:10 | F3 C4 G4:10 | C3 G3 E4:10 | G2 D3 B3:10 | A2 E3 C4 G4:10 | C3 G3 D4:10',
    voix: [
      { son: 'bol', gain: 0.8, pan: -0.25, notes: 'C4:10 | -:5 G3:5 | A3:10 | -:5 C4:5 | G3:10 | -:5 D4:5 | A3:10 | -:5 G3:5' },
      { son: 'voix', gain: 0.5, pan: 0.1, notes: '-:10 | C4:8 -:2 | -:10 | C4:8 -:2 | -:10 | D4:8 -:2 | C4:8 -:2 | -:10' },
      { son: 'pierre', gain: 0.32, pan: 0.4, notes: '-:17 E4:3 | -:20 | -:7 D4:3 | -:10 | -:7 E4:13' },
    ],
  },
  // 马 Do, 6 temps lents : la vièle à tête de cheval, grave et large comme l'horizon
  matouqin: {
    bpm: 54, nappe: 0.3, basse: 0,
    accords: 'C3 G3 D4 E4:6 | A2 E3 G3 C4:6 | F2 C3 A3 E4:6 | G2 D3 A3 D4:6 | C3 G3 D4 E4:6 | F2 C3 G3 A3:6 | D3 A3 C4 F4:6 | G2 D3 A3 B3:6 | A2 E3 G3 C4:6 | E3 G3 B3 D4:6 | F2 C3 A3 C4:6 | C3 G3 D4 E4:6',
    jeu: { son: 'qin', dessin: '0 - 1 - - -', pas: 1, gain: 0.42, pan: 0.3 },
    voix: [{ son: 'matou', gain: 0.72, pan: -0.1, notes: 'G3:2 C4:1 E4:3v | D4:2 C4:1 A3:3 | C4:2 D4:1 E4:2 G4:1 | D4:5v -:1 | E4:2 G4:1 C5:3v | A4:2 G4:1 E4:3 | F4:2 E4:1 D4:2 C4:1 | D4:5v -:1 | A4:2 C5:1 A4:3v | G4:2 E4:1 D4:3 | C4:2 A3:1 G3:3 | C4:5v -:1' }],
    fond: { grave: 100, aigu: 480, gain: 0.1, cycle: 16 },
  },
  // 雪 Mi, 4 temps : des harmoniques qui tombent une à une, une flûte au loin
  xue: {
    bpm: 46, nappe: 0.28, basse: 0,
    accords: 'E2 B2 F#3 G#3:8 | C#3 G#3 B3 E4:8 | A2 E3 B3 C#4:8 | B2 F#3 C#4 E4:8 | E2 B2 G#3 B3:8 | A2 E3 G#3 C#4:8 | E2 B2 F#3 G#3:8',
    jeu: { son: 'harmonique', dessin: '- 2 - 3', pas: 1, gain: 0.34, pan: -0.25 },
    voix: [
      { son: 'boite', gain: 0.75, pan: 0.2, notes: 'B4:3 G#4:1 F#4:4 | -:2 E4:2 G#4:4 | C#5:3 B4:1 G#4:4 | -:2 F#4:2 B4:4 | E5:3 C#5:1 B4:4 | -:2 C#5:2 G#4:4 | F#4:2 E4:4 -:2' },
      { son: 'xiao', gain: 0.4, pan: -0.35, notes: '-:12 B3:4v | -:4 C#4:4 | -:4 B3:2 F#3:2 | G#3:4v -:4 | E4:4 C#4:4 | B3:4v -:4' },
    ],
    epars: { son: 'harmonique', notes: 'B5 E5 F#5 G#5 C#5', pas: 3.4, gain: 0.13 },
  },
};
const temps = p => accords(p.accords).reduce((t, [, d]) => t + d, 0);

// Joue une partition et la referme sur elle-même : ce qui résonne encore à la fin revient sur le début, aucune couture
async function compose(ac, id) {
  const p = PIECES[id], b = 60 / p.bpm, L = accords(p.accords), n = Math.round(temps(p) * b * SR), X = SR * 7, seed = 11 + Object.keys(PIECES).indexOf(id) * 13;
  const mix = [new Float32Array(n + X), new Float32Array(n + X)], fond = [new Float32Array(n + X), new Float32Array(n + X)];
  await nappes(mix, L, b, p.nappe);
  if (p.basse) await accompagne(mix, L, { son: 'basse', dessin: '0' + ' -'.repeat(63), pas: 1, gain: p.basse, pan: 0 }, b, seed);
  if (p.jeu) await accompagne(mix, L, p.jeu, b, seed + 1);
  for (const [i, v] of p.voix.entries()) await voix(mix, v, b, seed + 2 + i);
  if (p.epars) epars(mix, p.epars, n / SR, seed + 5);
  if (p.fond) await bruit(fond, p.fond, seed + 6);
  let e = 0, pk = 0;
  for (const [c, m] of mix.entries()) {
    const F = fond[c];
    for (let k = 0; k < X; k++) { const g = k / X; m[k] += m[n + k] + F[k] * Math.sqrt(g) + F[n + k] * Math.sqrt(1 - g); }
    for (let k = X; k < n; k++) m[k] += F[k];
    for (let k = 0; k < n; k++) { e += m[k] * m[k]; pk = Math.max(pk, Math.abs(m[k])); }
  }
  // Toutes au même niveau moyen, sans pointe
  const g = Math.min(0.027 / Math.sqrt(e / (2 * n)), 0.5 / pk), buf = ac.createBuffer(2, n, SR);
  for (const [c, m] of mix.entries()) { const S = buf.getChannelData(c); for (let k = 0; k < n; k++) S[k] = m[k] * g; }
  return buf;
}
export const COMPOSE = Object.fromEntries(Object.keys(PIECES).map(id => [id, ac => compose(ac, id)]));

// Chaque voix doit durer exactement la boucle : renvoie les fautes (tests/logique.mjs)
export const fautes = () => Object.entries(PIECES).flatMap(([id, p]) => p.voix.map((v, i) => [id, i, air(v.notes).reduce((t, [, d]) => t + d, 0), temps(p)]).filter(([, , a, t]) => Math.abs(a - t) > 0.01).map(([k, i, a, t]) => `${k} voix ${i} : ${a} temps au lieu de ${t}`));
