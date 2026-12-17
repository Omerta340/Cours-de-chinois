// Les musiques d'ambiance à débloquer : seize pièces composées pour l'app, chacune avec son instrument chinois.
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

// Les nouveaux timbres (mêmes procédés que ci-dessus)
const XIAO = onde([1, 0.16, 0.07, 0.025, 0.012]); // 箫 : flûte droite, plus grave et plus voilée que le dizi
const SHENG = onde([1, 0.55, 0.42, 0.3, 0.24, 0.17, 0.12, 0.08, 0.05, 0.03]); // 笙 : orgue à bouche, anches libres
const HULUSI = onde([1, 0.06, 0.42, 0.04, 0.2, 0.03, 0.09]); // 葫芦丝 : anche dans une gourde, harmoniques impaires
const MATOU = onde([1, 0.85, 0.6, 0.42, 0.3, 0.2, 0.12, 0.07]); // 马头琴 : vièle à tête de cheval, crins frottés, chaude
const CHANT = onde([1, 0.5, 0.6, 0.22, 0.1, 0.16, 0.05, 0.03]); // le murmure grave des moines
const YANGQIN = [[1, 1, 1.5], [2, 0.42, 0.8], [3, 0.2, 0.45], [4, 0.1, 0.3], [5.02, 0.05, 0.2]]; // cymbalum frappé
const BOL = [[1, 1, 7], [2.72, 0.45, 4.5], [5.2, 0.2, 2.6], [8.5, 0.08, 1.4]]; // bol chantant
const PIERRE = [[1, 1, 1.8], [2.76, 0.5, 0.9], [5.4, 0.25, 0.4], [8.9, 0.1, 0.2]]; // 磬 : pierre sonore
const PENGLING = [[1, 1, 1.4], [2.4, 0.5, 0.7], [4.1, 0.2, 0.3]]; // 碰铃 : deux clochettes qu'on choque
const TAMBOUR = [[1, 1, 0.35], [1.6, 0.45, 0.2], [2.3, 0.2, 0.12]]; // peau frappée doucement
const BAMBOU = [[1, 1, 0.09], [2.6, 0.35, 0.04]]; // tiges creuses
const PORCELAINE = [[1, 1, 0.5], [2.32, 0.5, 0.3], [4.1, 0.25, 0.15]]; // tasse de thé
const HARMONIQUE = [[1, 1, 1.1], [2, 0.12, 0.4], [3, 0.04, 0.2]]; // harmonique de corde (泛音), presque pure

// Deux frappes à peine désaccordées qui battent ensemble (yangqin à cordes doubles, bols)
function battue(sr, f, dur, parts, att, ecart) {
  const a = frappe(sr, f, dur, parts, att), b = frappe(sr, f * (1 + ecart), dur, parts, att);
  for (let k = 0; k < a.length; k++) a[k] = (a[k] + b[k]) / 2;
  return a;
}
// Une goutte qui tombe (« plic ») : un son pur qui descend très vite
function goutte(sr, f) {
  const n = Math.round(sr * 0.06), s = new Float32Array(n);
  let ph = 0;
  for (let k = 0; k < n; k++) { const u = k / n; ph += 2 * Math.PI * f * (1 - 0.35 * u) / sr; s[k] = Math.sin(ph) * (1 - u) ** 3; }
  return s;
}
// Un tonnerre très lointain : un grondement grave qui roule puis s'éteint
function grondement(sr, dur, seed) {
  const n = Math.round(sr * dur), s = new Float32Array(n), r = rnd(seed);
  const c1 = 1 - Math.exp(-2 * Math.PI * 140 / sr), c2 = 1 - Math.exp(-2 * Math.PI * 90 / sr);
  let a = 0, b = 0, pk = 0;
  for (let k = 0; k < n; k++) {
    const t = k / sr;
    a += (r() * 2 - 1 - a) * c1; b += (a - b) * c2;
    s[k] = b * Math.min(1, t / 1.2, dur - t) * Math.exp(-Math.max(0, t - 1.2) / (dur / 4)) * (0.65 + 0.35 * Math.sin(t * 5.3) * Math.sin(t * 1.7));
    pk = Math.max(pk, Math.abs(s[k]));
  }
  for (let k = 0; k < n; k++) s[k] /= pk || 1;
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
// Joue un air : chaque note passe par poser(midi, durée en s, ornement, rang, instant, note d'avant) ; debut en secondes
async function jouer(notes, beat, poser, debut = 0) {
  let t = debut, i = 0, avant = null;
  for (const [m, d, o] of notes) {
    if (m) poser(m, d * beat, o, i, t, avant);
    avant = m;
    t += d * beat;
    if (++i % 8 === 0) await pause();
  }
}
// Garde un son déjà calculé : une même note resservie ne se recalcule pas
const memo = fn => { const c = new Map(); return (...a) => { const k = a.join('|'); if (!c.has(k)) c.set(k, fn(...a)); return c.get(k); }; };
// Cordes pincées mises en cache
const cordes = sr => { const f = memo((m, dur, bright, s) => pluck(sr, hzOf(m), dur, bright, s + 1)); return (m, dur, bright, seed = 0) => f(m, dur, bright, seed % 3); };
const note = n => air(`${n}:1`)[0][0];
const racines = s => s.trim().split(/\s+/).map(note);
const at = (sr, t) => Math.max(0, Math.round(t * sr));

// Un air soufflé ou frotté (flûtes, erhu, xun…). glisse : glissé depuis la note d'avant quand elle est proche (滑音) ;
// appui : petite note d'appui avant les notes longues (倚音)
async function chante(mix, sr, s, beat, debut, { table, gain, pan = 0, att = 0.08, rel = 0.25, vib = 0.004, vibV = 0.01, vf = 5, souffle = 0, glisse = false, appui = false, seed = 1 }) {
  await jouer(air(s), beat, (m, d, o, i, t, avant) => {
    const depuis = glisse && avant && Math.abs(avant - m) <= 5 ? hzOf(avant) : 0;
    if (appui && d >= 2 * beat) add(mix, tenue(sr, hzOf(m + 2), 0.12, { table, att: 0.02, rel: 0.05, souffle, seed: i }), at(sr, t - 0.1), gain * 0.47, pan);
    add(mix, tenue(sr, hzOf(m), d + (glisse ? 0.06 : -0.04), { table, att, rel, vib: o === 'v' ? vibV : vib, vf, souffle, depuis, seed: seed + i }), at(sr, t), gain, pan);
  }, debut);
}
// Un air pincé (guzheng, guqin, pipa, ruan) : t trémolo (轮指), b glissé (按音), v vibrato (揉弦) ; long(d) : durée de résonance
async function pince(mix, c, sr, s, beat, debut, { gain, pan = 0, bright = 0.4, long = d => Math.min(4, d + 1.2) }) {
  const r = rnd(5);
  await jouer(air(s), beat, (m, d, o, i, t) => {
    if (o === 't') {
      const n = Math.floor((d - 0.15) / 0.075);
      for (let k = 0; k < n; k++) add(mix, c(m, 0.5, bright, k), at(sr, t + k * 0.075), gain * (k ? 0.45 : 1) * (0.85 + r() * 0.3) * (1 - 0.3 * k / n), pan);
    } else add(mix, bend(c(m, long(d), bright, i), sr, o), at(sr, t), gain, pan);
  }, debut);
}
// Un air frappé (cloches, kalimba, yangqin, boîte à musique…) : t trémolo des deux marteaux ; double : cordes doubles qui battent
async function tinte(mix, sr, s, beat, debut, { parts, dur = 2.5, gain, pan = 0, att = 0.002, ecart = 0.1, double = 0 }) {
  const f = memo(m => (double ? battue(sr, hzOf(m), dur, parts, att, double) : frappe(sr, hzOf(m), dur, parts, att)));
  await jouer(air(s), beat, (m, d, o, i, t) => {
    if (o === 't') for (let k = 0, n = Math.max(1, Math.floor(d / 0.11)); k < n; k++) add(mix, f(m), at(sr, t + k * 0.11), gain * (k ? 0.5 : 1) * (1 - 0.4 * k / n), pan + (k % 2 ? 0.08 : -0.08));
    else add(mix, f(m), at(sr, t), gain, pan + ((i % 3) - 1) * ecart);
  }, debut);
}
// L'accompagnement pincé : pour chaque mesure, des notes au-dessus de la basse, motif [[écart, temps, force]]
function arpege(mix, c, sr, roots, mesure, beat, debut, motif, gain, pan = -0.25, bright = 0.25) {
  roots.forEach((m, bar) => motif.forEach(([dm, b, g], k) => add(mix, c(m + dm, 2.6, bright, bar + k), at(sr, debut + bar * mesure + b * beat), gain * g, pan + k * 0.05)));
}
// Le glissé du guzheng (刮奏) : n notes de la gamme (de tonique gong) qui montent très vite à partir de « de »
function glisse(mix, c, sr, de, gong, n, t, gain, pan = -0.2) {
  for (let m = de, k = 0; k < n; m++) {
    if (![0, 2, 4, 7, 9].includes(((m - gong) % 12 + 12) % 12)) continue;
    add(mix, c(m, 2.2, 0.4, k), at(sr, t + 0.05 * k), gain * (0.7 + 0.3 * k / n), pan);
    k++;
  }
}
// Le fond harmonique : par mesure, la basse à l'octave et sa quinte, tenues (fondamentales en notes MIDI)
async function nappes(mix, sr, roots, mesure, gain, dm = [12, 19], debut = 0) {
  for (let i = 0; i < roots.length; i++) {
    for (const [k, d] of dm.entries()) add(mix, nappe(sr, hzOf(roots[i] + d), mesure + 2.4), at(sr, debut + i * mesure), gain, k ? 0.3 : -0.3);
    await pause();
  }
}
// L'orgue à bouche (笙) : un accord par mesure qui enfle doucement (basse, quinte, octave)
async function accords(mix, sr, roots, mesure, debut, gain, voix = [12, 19, 24]) {
  const f = memo((m, d) => tenue(sr, hzOf(m), d, { table: SHENG, att: 0.6, rel: 0.9, vib: 0.0015, vf: 4.2, souffle: 0.01, seed: m }));
  for (let i = 0; i < roots.length; i++) {
    voix.forEach((dm, k) => add(mix, f(roots[i] + dm, mesure + 0.6), at(sr, debut + i * mesure), gain * (k ? 0.7 : 1), (k - 1) * 0.3));
    await pause();
  }
}
// Le vent : un souffle filtré qui enfle et retombe, son timbre qui change lentement (fc : hauteur moyenne du souffle)
async function vent(fond, sr, { fc = 380, gain = 0.014, seed = 32, q = 0.35 }) {
  const [L, R] = fond, rv = rnd(seed);
  let lo = 0, bd = 0;
  for (let k = 0; k < L.length; k++) {
    const t = k / sr, f = 2 * Math.sin(Math.PI * fc * (1 + 0.52 * Math.sin(t * 0.21) + 0.26 * Math.sin(t * 0.47 + 2)) / sr);
    const hi = rv() * 2 - 1 - lo - q * bd;
    bd += f * hi; lo += f * bd;
    const v = bd * gain * (0.45 + 0.55 * Math.max(0, Math.sin(t * 0.17 + 1)) ** 2);
    L[k] += v; R[k] += v * (0.7 + 0.3 * Math.sin(t * 0.09));
    if (k % (sr * 4) === 0) await pause();
  }
}
// L'eau qui clapote : des vagues lentes de bruit doux, d'un côté puis de l'autre, et parfois une goutte
async function eau(fond, sr, seed, gain = 0.04) {
  const [L, R] = fond, r = rnd(seed), ca = 1 - Math.exp(-2 * Math.PI * 900 / sr), cb = 1 - Math.exp(-2 * Math.PI * 120 / sr);
  let a = 0, b = 0, a2 = 0, b2 = 0;
  for (let k = 0; k < L.length; k++) {
    const t = k / sr;
    a += (r() * 2 - 1 - a) * ca; b += (a - b) * cb; a2 += (r() * 2 - 1 - a2) * ca; b2 += (a2 - b2) * cb;
    L[k] += (a - b) * gain * (0.25 + Math.max(0, Math.sin(t * 1.3 + 2 * Math.sin(t * 0.37))) ** 3);
    R[k] += (a2 - b2) * gain * (0.25 + Math.max(0, Math.sin(t * 1.1 + 1.7 + 2 * Math.sin(t * 0.29))) ** 3);
    if (k % (sr * 4) === 0) await pause();
  }
  for (let t = r() * 3; t < L.length / sr - 0.1; t += 1.5 + r() * 4) add(fond, goutte(sr, 700 + r() * 600), at(sr, t), gain * (0.25 + r() * 0.25), r() * 1.4 - 0.7);
}
// Des oiseaux au loin : deux à quatre petits cris qui montent puis retombent
function oiseaux(mix, sr, duree, seed, gain) {
  const r = rnd(seed), cri = memo((f, d) => {
    const n = Math.round(sr * d), s = new Float32Array(n);
    let ph = 0;
    for (let k = 0; k < n; k++) { const u = k / n; ph += 2 * Math.PI * f * (1 + 0.35 * Math.sin(Math.PI * u) - 0.15 * u) / sr; s[k] = Math.sin(ph) * Math.sin(Math.PI * u) ** 2; }
    return s;
  });
  for (let t = 2 + r() * 3; t < duree - 2; t += 4 + r() * 7) {
    const f = 2600 + Math.floor(r() * 5) * 300, pan = r() * 1.4 - 0.7;
    for (let k = 0, n = 2 + Math.floor(r() * 3); k < n; k++) add(mix, cri(f + (k % 2) * 250, k === n - 1 ? 0.15 : 0.07), at(sr, t + k * 0.13), gain * (0.6 + r() * 0.4), pan);
  }
}
// Des grappes de petits sons tirés au hasard (clochettes, tiges de bambou, tasses), espacées de pas à pas + saut secondes
function grappes(mix, sr, duree, seed, { sons, pas, saut, max = 3, gain, ecartT = 0.18 }) {
  const r = rnd(seed);
  for (let t = pas * 0.5 + r() * saut; t < duree - 2; t += pas + r() * saut) {
    const pan = r() * 1.4 - 0.7;
    for (let k = 0, n = 1 + Math.floor(r() * max); k < n; k++) add(mix, sons[Math.floor(r() * sons.length)], at(sr, t + k * ecartT * (0.7 + r() * 0.6)), gain * (1 - 0.15 * k), pan);
  }
}

/* ---------- Les seize pièces ---------- */
// Chaque pièce a deux parties (l'air, puis un milieu où un autre instrument prend la parole), sur environ 1 min 30.

export const COMPOSE = {
  // 竹笛 Brume sur la montagne : la flûte de bambou chante au-dessus d'arpèges de guzheng ; au milieu, le guzheng
  // reprend l'air sur les accords d'un orgue à bouche et la flûte lui répond de loin (sol, gamme gōng)
  async dizi(ac) {
    const beat = 60 / 64, B0 = 64 * beat;
    return boucle(ac, 96 * beat, async (mix, fond, sr) => {
      const c = cordes(sr), A = racines('G2 E3 A2 D3 G2 E3 D3 D3 E3 G2 A2 E3 D3 G2 A2 G2'), B = racines('G2 E3 G2 A2 E3 D3 A2 G2');
      const flute = { table: FLUTE, att: 0.06, rel: 0.18, vib: 0.003, vibV: 0.008, vf: 5.2, souffle: 0.03 };
      glisse(mix, c, sr, 62, 67, 7, 0, 0.05);
      await chante(mix, sr, `D5:1 E5:1 G5:2v E5:1 D5:1 B4:2 A4:1 B4:1 D5:1 E5:1 D5:4v
        G5:1 A5:1 B5:2v A5:1 G5:1 E5:2 D5:1 E5:1 G5:1 E5:1 D5:3 -:1
        B4:1 D5:1 E5:2 G5:1.5 E5:.5 D5:2 B4:1 A4:1 G4:1 A4:1 B4:4v
        D5:1 B4:1 A4:2 G4:1 A4:1 B4:1 D5:1 E5:1 D5:1 B4:1 A4:1 G4:4v`, beat, 0, { ...flute, gain: 0.15, pan: 0.1, appui: true });
      arpege(mix, c, sr, A, 4 * beat, beat, 0, [[0, 0, 1], [7, 1.5, 0.47], [12, 2.5, 0.37]], 0.15);
      await nappes(mix, sr, A, 4 * beat, 0.016);
      // Le milieu : le guzheng chante, l'orgue à bouche tient les accords, la flûte répond dans les silences
      await pince(mix, c, sr, `B4:1 D5:1 E5:1 D5:1 B4:2 A4:2 G4:1 A4:1 B4:1 D5:1 E5:4v
        B4:1 A4:1 G4:1 E4:1 D4:2 E4:2 G4:1 A4:1 B4:1 A4:1 G4:4v`, beat, B0, { gain: 0.4, pan: -0.1, bright: 0.35 });
      await chante(mix, sr, '-:12 G5:1 A5:1 B5:2v -:12 D5:1 E5:1 D5:2v', beat, B0, { ...flute, gain: 0.11, pan: 0.25, rel: 0.3 });
      arpege(mix, c, sr, B, 4 * beat, beat, B0, [[0, 0, 1], [7, 2, 0.5]], 0.15);
      await accords(mix, sr, B, 4 * beat, B0, 0.025);
      const pl = frappe(sr, hzOf(note('A6')), 2, PENGLING);
      for (const b of [0, 64, 80]) add(mix, pl, at(sr, b * beat), 0.025, 0.4);
    });
  },

  // 古琴 Clair de lune : la cithare des lettrés, grave et rare, ses notes glissées et ses harmoniques (泛音) ;
  // au milieu, la flûte droite (箫) chante à son tour, voilée (do, gamme gōng)
  async guqin(ac) {
    const beat = 60 / 52, B0 = 48 * beat;
    return boucle(ac, 80 * beat, async (mix, fond, sr) => {
      const c = cordes(sr), pur = memo(m => frappe(sr, hzOf(m), 3, HARMONIQUE));
      await pince(mix, c, sr, `G3:2 A3:1 C4:1 D4:3v C4:1 A3:2b G3:2 E3:4v
        C4:1 D4:1 E4:2 G4:2v E4:1 D4:1 C4:2 A3:1 C4:1 D4:4v
        E4:1 D4:1 C4:2b A3:2 G3:1 A3:1 C4:3v D4:1 C4:4v`, beat, 0, { gain: 0.34, pan: 0.05, bright: 0.16, long: d => Math.max(3.5, d + 2) });
      for (const [b, n] of [[13, 'G5'], [14.5, 'C6'], [29, 'D5'], [30.5, 'A5'], [45, 'G5'], [46.5, 'C6'], [62, 'E5'], [63.5, 'G5'], [77, 'C6']]) add(mix, pur(note(n)), at(sr, b * beat), 0.08, 0.25);
      // Les cordes graves à vide, qui résonnent longtemps
      for (const [b, n] of [[0, 'C2'], [8, 'G2'], [16, 'C2'], [24, 'G2'], [32, 'A2'], [40, 'C2']]) add(mix, c(note(n), 6, 0.12, b), at(sr, b * beat), 0.17, -0.2);
      await nappes(mix, sr, racines('C3 G2 C3 G2 A2 C3'), 8 * beat, 0.01);
      // Le milieu : le 箫 chante ; le guqin ne pose plus que ses basses
      await chante(mix, sr, `E4:2 G4:1 A4:1 G4:3v E4:1 D4:2 C4:2 D4:4v
        E4:1 G4:1 A4:2 C5:2v A4:1 G4:1 E4:2 D4:2 C4:4v`, beat, B0, { table: XIAO, gain: 0.055, pan: -0.15, att: 0.12, rel: 0.3, vibV: 0.007, vf: 4.8, souffle: 0.07, glisse: true });
      racines('A2 C3 G2 G2 A2 A2 C3 C2').forEach((m, k) => add(mix, c(m, 5, 0.12, k), at(sr, B0 + k * 4 * beat), 0.13, 0.15));
      await nappes(mix, sr, racines('A2 G2 A2 C3'), 8 * beat, 0.01, [12, 19], B0);
    });
  },

  // 琵琶 Pétales au vent : le luth en poire, ses notes égrenées et ses trémolos (轮指) ; au milieu, le ruan (阮),
  // luth rond et grave, prend l'air, le pipa trémole au-dessus et un tambour bat doucement (la, gamme yǔ)
  async pipa(ac) {
    const beat = 60 / 70, B0 = 64 * beat;
    return boucle(ac, 96 * beat, async (mix, fond, sr) => {
      const c = cordes(sr), A = racines('A2 C3 D3 A2 C3 G2 D3 A2 A2 C3 D3 G2 D3 C3 G2 A2'), B = racines('A2 C3 G2 A2 D3 A2 G2 A2');
      // Le balayage (扫弦) qui ouvre la pièce : les cordes frappées d'un seul geste
      racines('A3 E4 A4 C5 E5').forEach((m, k) => add(mix, c(m, 2.5, 0.5, k), at(sr, 0.035 * k), 0.09, 0.1 - k * 0.03));
      await pince(mix, c, sr, `A4:1 C5:1 D5:1 E5:1 G5:2t E5:2 D5:1 E5:1 C5:1 D5:1 A4:4t
        E5:1 G5:1 A5:2t G5:1 E5:1 D5:2 C5:1 D5:1 E5:1 G5:1 E5:4t
        A5:1 G5:1 E5:1 D5:1 E5:2t C5:2 D5:1 C5:1 A4:1 G4:1 A4:2 C5:2t
        D5:1 E5:1 G5:1 E5:1 D5:2t C5:2 A4:1 C5:1 D5:1 C5:1 A4:4t`, beat, 0, { gain: 0.17, pan: 0.1, bright: 0.48, long: d => Math.min(3, d + 1.2) });
      arpege(mix, c, sr, A, 4 * beat, beat, 0, [[0, 0, 1], [7, 2, 0.47]], 0.15, -0.3, 0.3);
      await nappes(mix, sr, A, 4 * beat, 0.013);
      await pince(mix, c, sr, `A3:1 C4:1 D4:2 E4:1 G4:1 E4:2 D4:1 C4:1 A3:2 G3:2 A3:2
        D4:1 C4:1 A3:2 G3:1 A3:1 C4:2 D4:1 C4:1 A3:1 G3:1 A3:4t`, beat, B0, { gain: 0.18, pan: -0.1, bright: 0.22, long: d => Math.min(3.5, d + 1.5) });
      await pince(mix, c, sr, '-:6 E5:2t -:6 C5:2t -:6 D5:2t -:4 E5:4t', beat, B0, { gain: 0.12, pan: 0.3, bright: 0.45 });
      const dum = frappe(sr, 82, 0.8, TAMBOUR);
      for (let b = 0; b < 32; b += 2) add(mix, dum, at(sr, B0 + b * beat), b % 4 ? 0.06 : 0.12, -0.05);
      await nappes(mix, sr, B, 4 * beat, 0.013, [12, 19], B0);
    });
  },

  // 编钟 Le temple des nuages : cloches de bronze, une grande cloche au loin, le poisson de bois des moines ;
  // au milieu, de petites cloches répondent plus haut, deux bols chantent et les moines murmurent (fa, gamme gōng)
  async cloches(ac) {
    const beat = 60 / 40, B0 = 40 * beat;
    return boucle(ac, 64 * beat, async (mix, fond, sr) => {
      await tinte(mix, sr, 'F4:2 C5:2 A4:3 G4:1 F4:2 D4:2 C4:4 D4:2 F4:2 G4:2 A4:2 C5:3 A4:1 G4:4 A4:2 G4:2 F4:4', beat, 0, { parts: CLOCHE, dur: 7, gain: 0.11, ecart: 0.25 });
      const grosse = frappe(sr, hzOf(41), 10, GROSSE_CLOCHE);
      for (const b of [0, 20, 42]) add(mix, grosse, at(sr, b * beat), 0.09, -0.1);
      // Le muyu : un « toc » de bois à chaque temps, doux
      const bois = frappe(sr, 620, 0.3, BOIS, 0.001);
      for (let b = 8; b < 60; b++) if (b < 32 || b >= 44) add(mix, bois, at(sr, b * beat), b % 4 ? 0.035 : 0.055, -0.45);
      await nappes(mix, sr, racines('F2 F2 C3 F2 F2 F2 C3 F2'), 8 * beat, 0.022, [0, 7, 12]);
      await tinte(mix, sr, 'A5:1 C6:1 D6:2 C6:1 A5:1 G5:2 F5:2 G5:2 A5:4 C6:2 D6:2 F5:4', beat, B0, { parts: CLOCHE, dur: 4, gain: 0.055, pan: 0.3, ecart: 0.2 });
      for (const [b, n, pan] of [[40, 'F3', -0.3], [52, 'C4', 0.3]]) add(mix, battue(sr, hzOf(note(n)), 9, BOL, 0.004, 0.003), at(sr, b * beat), 0.07, pan);
      for (const [n, g, pan] of [['F2', 0.05, -0.15], ['C3', 0.03, 0.15]]) add(mix, tenue(sr, hzOf(note(n)), 24 * beat + 2, { table: CHANT, att: 4, rel: 6, vib: 0.002, vf: 3.8, souffle: 0.01, seed: 7 }), at(sr, B0), g, pan);
    });
  },

  // 雨 Pluie sur les tuiles : la pluie tombe sur le toit du pavillon, un kalimba égrène ses notes ; au milieu,
  // un guzheng reprend l'air plus bas, le kalimba lui répond, et le tonnerre roule une fois au loin (mi, gamme gōng)
  async pluie(ac) {
    const beat = 60 / 56, B0 = 56 * beat;
    return boucle(ac, 88 * beat, async (mix, fond, sr) => {
      const c = cordes(sr), kal = { parts: KALIMBA, dur: 2.6, att: 0.001, ecart: 0.15 };
      await tinte(mix, sr, `B4:1 E5:1 F#5:1 G#5:1 B5:2 G#5:2 F#5:1 E5:1 C#5:1 E5:1 B4:4
        E5:1 G#5:1 B5:1 C#6:1 B5:2 F#5:2 G#5:1 F#5:1 E5:1 C#5:1 E5:4
        -:4 C#5:1 E5:1 F#5:2 G#5:1 F#5:1 E5:1 C#5:1 B4:2 C#5:2 E5:4 -:4`, beat, 0, { ...kal, gain: 0.12 });
      for (let bar = 0; bar < 14; bar += 2) add(mix, frappe(sr, hzOf(bar % 4 ? 47 : 52), 3, [[1, 1, 1.4], [2, 0.1, 0.4]], 0.001), at(sr, bar * 4 * beat), 0.1, -0.2);
      await pince(mix, c, sr, `E4:2 F#4:1 G#4:1 B4:2 G#4:2 F#4:1 E4:1 C#4:2 E4:4
        G#4:1 B4:1 C#5:2 B4:1 G#4:1 F#4:2 E4:1 F#4:1 G#4:2 B3:2 E4:2`, beat, B0, { gain: 0.35, pan: -0.15, bright: 0.3, long: d => Math.min(3.5, d + 1.4) });
      await tinte(mix, sr, '-:6 B5:1 G#5:1 -:6 E5:1 F#5:1 -:6 C#6:1 B5:1 -:4 G#5:1 E5:1 -:2', beat, B0, { ...kal, gain: 0.12, pan: 0.25 });
      await nappes(mix, sr, racines('E3 C#3 B2 E3 C#3 B2 E3 E3'), 4 * beat, 0.016, [12, 19], B0);
      add(mix, grondement(sr, 7, 24), at(sr, B0 + 2 * beat), 0.06, -0.2);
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
      const r = rnd(23);
      for (let t = 0; t < L.length / sr - 0.1; t += 0.03 + r() * 0.09) add(fond, goutte(sr, 2600 + r() * 3200), at(sr, t), 0.003 + r() * 0.004, r() * 1.6 - 0.8);
      for (let t = r(); t < L.length / sr - 0.1; t += 0.5 + r() * 1.4) add(fond, goutte(sr, 900 + r() * 700), at(sr, t), 0.02 + r() * 0.02, r() * 1.2 - 0.6);
    });
  },

  // 灯笼 Nuit des lanternes : une berceuse de boîte à musique, à trois temps ; au second couplet, une flûte droite
  // chante une ligne lente en dessous (do, gamme gōng)
  async lanternes(ac) {
    const beat = 60 / 84, L = [
      'E5:1 G5:1 A5:1 G5:2 E5:1 D5:1 E5:1 G5:1 E5:3', 'C5:1 D5:1 E5:1 G5:2 A5:1 G5:1 E5:1 D5:1 C5:3',
      'A5:1 C6:1 A5:1 G5:2 E5:1 G5:1 A5:1 G5:1 E5:2 D5:1', 'E5:1 G5:1 E5:1 D5:2 C5:1 D5:1 E5:1 D5:1 C5:3',
      'A5:1 G5:1 E5:1 D5:2 E5:1 G5:1 A5:1 C6:1 A5:3', 'G5:1 E5:1 D5:1 C5:2 D5:1 E5:1 D5:1 C5:1 D5:3'];
    const roots = racines('C4 A3 G3 C4 C4 G3 G3 C4 A3 C4 G3 C4 C4 G3 G3 C4 A3 D4 C4 A3 G3 C4 C4 G3');
    const tous = [...roots, ...roots.slice(0, 8), ...roots.slice(16)], V2 = 72 * beat;
    return boucle(ac, tous.length * 3 * beat, async (mix, fond, sr) => {
      const boite = { parts: BOITE, dur: 2.4, ecart: 0 };
      await tinte(mix, sr, L.join(' '), beat, 0, { ...boite, gain: 0.11, pan: 0.15 });
      await tinte(mix, sr, [L[0], L[1], L[4], L[5]].join(' '), beat, V2, { ...boite, gain: 0.095, pan: 0.2 });
      await chante(mix, sr, 'E4:6 D4:3 E4:3 G4:6 D4:3 C4:3 E4:3 A4:3 G4:3 E4:3 D4:6 E4:3 D4:3', beat, V2, { table: XIAO, gain: 0.08, pan: -0.2, att: 0.3, rel: 0.5, vibV: 0.006, vf: 4.6, souffle: 0.06 });
      add(mix, frappe(sr, hzOf(note('A6')), 2, PENGLING), at(sr, V2), 0.02, 0.4);
      // La main gauche : la basse sur le premier temps, puis la quinte et l'octave
      const bas = memo(m => frappe(sr, hzOf(m), 2, BOITE));
      tous.forEach((m, bar) => {
        const t = bar * 3 * beat;
        add(mix, bas(m), at(sr, t), 0.085, -0.2);
        add(mix, bas(m + 7), at(sr, t + beat), 0.045, -0.1);
        add(mix, bas(m + 12), at(sr, t + 2 * beat), 0.04, -0.1);
      });
      await nappes(mix, sr, tous.filter((_, i) => i % 2 === 0).map(m => m - 12), 6 * beat, 0.011);
    });
  },

  // 二胡 Le vieux pont : le violon à deux cordes chante en glissant d'une note à l'autre, un yangqin l'accompagne ;
  // au milieu, le yangqin reprend l'air de ses petits marteaux et l'erhu lui répond (si, gamme yǔ)
  async erhu(ac) {
    const beat = 60 / 58, B0 = 64 * beat;
    return boucle(ac, 96 * beat, async (mix, fond, sr) => {
      const c = cordes(sr), A = racines('B2 A2 D3 B2 D3 E3 B2 A2 B2 E3 A2 D3 E3 D3 A2 B2'), B = racines('B2 D3 A2 E3 D3 A2 E3 B2');
      const erhu = { table: ERHU, att: 0.1, rel: 0.2, vib: 0.006, vibV: 0.012, vf: 5.6, souffle: 0.018, glisse: true };
      await chante(mix, sr, `F#4:1 A4:1 B4:2v A4:1 F#4:1 E4:2 D4:1 E4:1 F#4:1 A4:1 B4:4v
        D5:1 E5:1 F#5:2v E5:1 D5:1 B4:2 A4:1 B4:1 D5:1 B4:1 A4:4v
        B4:1 A4:1 F#4:2 E4:1.5 F#4:.5 A4:2 B4:1 A4:1 F#4:1 E4:1 D4:2 E4:2
        F#4:1 A4:1 B4:1 D5:1 E5:2v D5:1 B4:1 A4:1 F#4:1 E4:1 F#4:1 B3:4v`, beat, 0, { ...erhu, gain: 0.075, pan: 0.05 });
      arpege(mix, c, sr, A, 4 * beat, beat, 0, [[0, 0, 1], [7, 1, 0.55], [12, 2, 0.55], [7, 3, 0.45]], 0.09, 0.3, 0.38);
      await nappes(mix, sr, A, 4 * beat, 0.013);
      await tinte(mix, sr, `B4:1 D5:1 E5:1 F#5:1 A5:2t F#5:2 E5:1 D5:1 B4:1 D5:1 E5:4t
        F#5:1 E5:1 D5:1 B4:1 A4:2t B4:2 D5:1 E5:1 D5:1 A4:1 B4:4t`, beat, B0, { parts: YANGQIN, dur: 2.2, gain: 0.08, pan: 0.15, double: 0.0025 });
      await chante(mix, sr, '-:11 D5:1 E5:4v -:11 E4:1 F#4:2 B3:2', beat, B0, { ...erhu, gain: 0.065, pan: -0.15 });
      arpege(mix, c, sr, B, 4 * beat, beat, B0, [[0, 0, 1], [7, 2, 0.5]], 0.09, -0.25, 0.3);
      await nappes(mix, sr, B, 4 * beat, 0.013, [12, 19], B0);
    });
  },

  // 埙 Vent des dunes : l'ocarina de terre cuite, le vent sur le sable, les clochettes d'une caravane ; au milieu,
  // un tambour bat comme un cœur et un luth grave pose ses basses (la, gamme yǔ)
  async xun(ac) {
    const beat = 60 / 50, B0 = 48 * beat, total = 80 * beat;
    return boucle(ac, total, async (mix, fond, sr) => {
      const c = cordes(sr), xun = { table: XUN, att: 0.14, rel: 0.35, vib: 0.003, vibV: 0.006, vf: 4.5, souffle: 0.08 };
      await chante(mix, sr, `A3:2 C4:2 D4:3v E4:1 C4:2 A3:2 G3:4v
        A3:1 C4:1 D4:2 E4:2 G4:2v E4:1 D4:1 C4:2 D4:4v
        E4:2 D4:1 C4:1 A3:2 C4:2 D4:1 C4:1 G3:2 A3:4v`, beat, 0, { ...xun, gain: 0.2 });
      await chante(mix, sr, `E4:2 G4:2 A4:3v G4:1 E4:2 D4:2 E4:4v
        C4:1 D4:1 E4:2 D4:2 C4:1 A3:1 G3:2 C4:2 A3:4v`, beat, B0, { ...xun, gain: 0.18 });
      grappes(mix, sr, total, 31, { sons: racines('A6 C7 E7 G6').map(m => frappe(sr, hzOf(m), 1, GRELOT)), pas: 5, saut: 4, max: 4, gain: 0.018, ecartT: 0.16 });
      await nappes(mix, sr, racines('A2 A2 G2 A2 A2 A2 A2 C3 G2 A2'), 8 * beat, 0.02, [0, 7]);
      const dum = frappe(sr, 70, 0.9, TAMBOUR);
      for (let b = 0; b < 32; b += 4) { add(mix, dum, at(sr, B0 + b * beat), 0.1, 0); add(mix, dum, at(sr, B0 + (b + 0.4) * beat), 0.06, 0); }
      racines('A2 C3 A2 E3 C3 A2 G2 A2').forEach((m, k) => add(mix, c(m, 4, 0.2, k), at(sr, B0 + k * 4 * beat), 0.12, -0.2));
      await vent(fond, sr, { fc: 380, gain: 0.014, seed: 32 });
    });
  },

  // 箫 Forêt de bambous : la flûte droite, grave et soufflée, sur un guzheng qui égrène ; les tiges de bambou
  // s'entrechoquent dans le vent et les feuilles froissent (ré, gamme zhǐ)
  async xiao(ac) {
    const beat = 60 / 52, total = 68 * beat;
    return boucle(ac, total, async (mix, fond, sr) => {
      const c = cordes(sr), roots = racines('D3 D3 D3 G2 A2 G2 E3 E3 A2 G2 D3 G2 E3 E3 A2 G2 D3');
      glisse(mix, c, sr, 62, 67, 8, 0, 0.045);
      await chante(mix, sr, `D4:2 E4:1 G4:1 A4:3v G4:1 E4:2 D4:2 E4:4v
        G4:1 A4:1 B4:2 D5:2v B4:1 A4:1 G4:2 E4:2 A4:4v
        B4:1 D5:1 E5:2v D5:1 B4:1 A4:2 G4:1 A4:1 B4:2 A4:4v
        G4:1 E4:1 D4:2 E4:1 G4:1 A4:2 G4:1 E4:1 D4:4v -:2`, beat, 4 * beat, { table: XIAO, gain: 0.11, att: 0.12, rel: 0.3, vibV: 0.008, vf: 4.6, souffle: 0.08, glisse: true });
      arpege(mix, c, sr, roots, 4 * beat, beat, 0, [[0, 0, 1], [7, 1, 0.5], [12, 2, 0.45], [14, 3, 0.35]], 0.12, -0.3, 0.25);
      await nappes(mix, sr, roots.filter((_, i) => i % 2 === 0), 8 * beat, 0.009);
      grappes(mix, sr, total, 41, { sons: [300, 355, 410, 465, 520].map(f => frappe(sr, f, 0.5, BAMBOU, 0.001)), pas: 2.5, saut: 5, max: 4, gain: 0.03, ecartT: 0.12 });
      await vent(fond, sr, { fc: 1900, gain: 0.0045, seed: 42, q: 0.6 });
    });
  },

  // 笙 Aube sur les rizières : l'orgue à bouche tient ses accords comme un chœur, la flûte de bambou chante
  // au-dessus, le guzheng pose ses basses et les oiseaux s'éveillent (do, gamme gōng)
  async sheng(ac) {
    const beat = 1, total = 80 * beat, roots = racines('C3 A2 C3 A2 G2 C3 C3 G2 A2 G2 A2 G2 C3 D3 C3 A2 G2 C3 A2 G2');
    return boucle(ac, total, async (mix, fond, sr) => {
      const c = cordes(sr);
      await accords(mix, sr, roots, 4 * beat, 0, 0.055);
      await chante(mix, sr, `E5:2 G5:2 A5:3 G5:1 D5:2 E5:1 D5:1 C5:4v
        E5:1 G5:1 A5:2 G5:2 D5:2 E5:1 D5:1 C5:2 D5:4v
        C6:2 A5:2 G5:2 A5:1 G5:1 E5:2 G5:2 A5:4v
        G5:1 E5:1 D5:2 C5:2 E5:2 D5:3 E5:1 C5:4v`, beat, 8 * beat, { table: FLUTE, gain: 0.12, pan: 0.15, att: 0.06, rel: 0.2, vibV: 0.008, vf: 5.2, souffle: 0.03, appui: true });
      arpege(mix, c, sr, roots, 4 * beat, beat, 0, [[0, 0, 1], [7, 1.5, 0.5], [12, 2.5, 0.4]], 0.08, -0.3, 0.25);
      oiseaux(mix, sr, total, 51, 0.014);
      await vent(fond, sr, { fc: 600, gain: 0.004, seed: 52 });
    });
  },

  // 扬琴 Marché du matin : le cymbalum chinois frappé de petits marteaux, vif et clair ; un luth grave, le claquoir
  // de bois (梆子) sur les contretemps, un tambour et une clochette (ré, gamme gōng)
  async yangqin(ac) {
    const beat = 60 / 76, A1 = 'A4:.5 B4:.5 D5:1 E5:1 F#5:1 A5:2t F#5:1 E5:1 D5:1 E5:1 F#5:2 E5:4t',
      A2 = 'D5:.5 E5:.5 F#5:1 A5:1 B5:1 A5:2t F#5:1 E5:1 D5:1 B4:1 D5:2 A4:4t',
      B1 = 'B4:1 D5:1 B4:1 A4:1 F#4:2 A4:2 B4:1 D5:1 E5:1 F#5:1 E5:4t',
      B2 = 'F#5:1 E5:1 D5:1 B4:1 A4:2 B4:1 A4:1 F#4:1 E4:1 F#4:1 A4:1 D5:4t';
    const roots = racines('D3 D3 B2 A2 D3 B2 B2 A2 B2 D3 E3 A2 B2 D3 D3 D3 D3 D3 B2 A2 D3 B2 B2 A2');
    return boucle(ac, 96 * beat, async (mix, fond, sr) => {
      const c = cordes(sr);
      await tinte(mix, sr, [A1, A2, B1, B2, A1, A2].join(' '), beat, 0, { parts: YANGQIN, dur: 2, gain: 0.12, pan: 0.1, double: 0.0025 });
      arpege(mix, c, sr, roots, 4 * beat, beat, 0, [[0, 0, 1], [7, 2, 0.55]], 0.12, -0.25, 0.25);
      await nappes(mix, sr, roots.filter((_, i) => i % 2 === 0), 8 * beat, 0.009);
      const bang = frappe(sr, 1150, 0.2, BOIS, 0.001), dum = frappe(sr, 95, 0.8, TAMBOUR), pl = frappe(sr, hzOf(note('A6')), 2, PENGLING);
      for (let b = 17; b < 96; b += 2) add(mix, bang, at(sr, b * beat), b % 4 === 3 ? 0.03 : 0.022, 0.35);
      for (let b = 0; b < 96; b += 8) add(mix, dum, at(sr, b * beat), 0.08, -0.1);
      for (const b of [0, 32, 64]) add(mix, pl, at(sr, b * beat), 0.025, 0.4);
    });
  },

  // 阮 La maison de thé : le luth rond (阮) chante, un guzheng l'enveloppe de ses arpèges, la flûte droite tient
  // de longues notes au milieu, et parfois une tasse de porcelaine tinte (ré, gamme yǔ)
  async ruan(ac) {
    const beat = 60 / 66, P = {
      A1: ['D4:1 F4:1 G4:2 A4:1 C5:1 A4:2 G4:1 F4:1 D4:2 C4:2 D4:2', 'D3 F2 G2 D3'],
      A2: ['F4:1 G4:1 A4:2 C5:1 D5:1 C5:2 A4:1 G4:1 F4:1 G4:1 A4:4t', 'F2 C3 F2 D3'],
      B1: ['D5:1 C5:1 A4:2 G4:1 A4:1 C5:2 A4:1 G4:1 F4:2 G4:4t', 'D3 C3 F2 C3'],
      B2: ['A4:1 G4:1 F4:2 D4:1 F4:1 G4:2 A4:1 G4:1 F4:1 C4:1 D4:4t', 'D3 G2 F2 D3'],
    }, ordre = ['A1', 'A2', 'B1', 'B2', 'A1', 'B2'], total = 96 * beat;
    return boucle(ac, total, async (mix, fond, sr) => {
      const c = cordes(sr), roots = racines(ordre.map(k => P[k][1]).join(' '));
      await pince(mix, c, sr, ordre.map(k => P[k][0]).join(' '), beat, 0, { gain: 0.22, bright: 0.24, long: d => Math.min(3.5, d + 1.6) });
      arpege(mix, c, sr, roots, 4 * beat, beat, 0, [[0, 0, 1.4], [12, 0.5, 0.8], [19, 1.5, 0.6], [24, 2.5, 0.5]], 0.07, 0.35, 0.32);
      for (const [b, s] of [[32, 'F4:4 G4:4 A4:4 G4:4 F4:4 D4:4 C4:4 D4:4'], [80, 'F4:4 D4:4 C4:4 D4:4']]) await chante(mix, sr, s, beat, b * beat, { table: XIAO, gain: 0.03, pan: -0.25, att: 0.3, rel: 0.5, vibV: 0.006, souffle: 0.06 });
      await nappes(mix, sr, roots.filter((_, i) => i % 2 === 0), 8 * beat, 0.008);
      grappes(mix, sr, total, 61, { sons: [2100, 2270, 2440, 2610].map(f => frappe(sr, f, 0.9, PORCELAINE, 0.001)), pas: 9, saut: 9, max: 2, gain: 0.012, ecartT: 0.14 });
    });
  },

  // 葫芦丝 Village au bord de l'eau : la flûte-gourde du Yunnan glisse sur son bourdon, le tambour « pied
  // d'éléphant » (象脚鼓) bat doucement, l'eau clapote et des oiseaux passent (do, gamme gōng)
  async hulusi(ac) {
    const beat = 1, total = 84 * beat, A1 = 'G4:1 A4:1 C5:2 D5:1 E5:1 D5:2v C5:1 A4:1 G4:2 A4:4v',
      A2 = 'C5:1 D5:1 E5:2 G5:2v E5:1 D5:1 C5:2 D5:1 E5:1 D5:4v', B1 = 'E5:1 G5:1 A5:2v G5:1 E5:1 D5:2 E5:1 G5:1 E5:2 D5:4v',
      B2 = 'C5:1 D5:1 E5:1 D5:1 C5:2 A4:2 G4:1 A4:1 D5:2 C5:4v';
    return boucle(ac, total, async (mix, fond, sr) => {
      await chante(mix, sr, [A1, A2, B1, A2, B2].join(' '), beat, 4 * beat, { table: HULUSI, gain: 0.13, pan: 0.05, att: 0.07, rel: 0.2, vib: 0.003, vibV: 0.01, vf: 5.5, souffle: 0.015, glisse: true });
      // Le bourdon : le tuyau d'à côté tient la tonique sans fin
      for (let b = 0; b < 84; b += 21) add(mix, tenue(sr, hzOf(60), 22.5 * beat, { table: HULUSI, att: 1.5, rel: 1.5, vib: 0.001, vf: 4, souffle: 0.01, seed: b }), at(sr, b * beat), 0.035, 0.1);
      const dum = frappe(sr, 75, 0.9, TAMBOUR), ta = frappe(sr, 165, 0.4, TAMBOUR);
      for (let b = 20; b < 80; b += 4) {
        const g = Math.min(1, (b - 16) / 8, (80 - b) / 8);
        add(mix, dum, at(sr, b * beat), 0.09 * g, -0.1);
        add(mix, ta, at(sr, (b + 2) * beat), 0.04 * g, 0.15);
        add(mix, ta, at(sr, (b + 3) * beat), 0.03 * g, 0.15);
      }
      oiseaux(mix, sr, total, 72, 0.008);
      await eau(fond, sr, 71);
    });
  },

  // 磬 Méditation au monastère : des bols chantants, une pierre sonore égrène un air très lent, les moines
  // murmurent, le poisson de bois marque le temps et le carillon du toit tinte au vent (ré, gamme gōng)
  async qing(ac) {
    const beat = 60 / 36, total = 52 * beat;
    return boucle(ac, total, async (mix, fond, sr) => {
      const bol = memo(m => battue(sr, hzOf(m), 9, BOL, 0.004, 0.0035));
      [[0, 'D3', 0.1], [6, 'A3', 0.07], [12, 'F#4', 0.05], [16, 'D3', 0.09], [22, 'B3', 0.06], [28, 'E4', 0.05], [32, 'D3', 0.09], [36, 'A3', 0.07], [40, 'F#4', 0.05], [44, 'B3', 0.06]]
        .forEach(([b, n, g], i) => add(mix, bol(note(n)), at(sr, b * beat), g, (i % 3 - 1) * 0.35));
      await tinte(mix, sr, 'A4:2 B4:2 D5:4 B4:2 A4:2 F#4:4 E4:2 F#4:2 A4:4 F#4:2 E4:2 D4:8', beat, 8 * beat, { parts: PIERRE, dur: 4, gain: 0.07, pan: 0.1, ecart: 0.2 });
      for (const [b, n, g, pan] of [[0, 'D2', 0.05, -0.1], [0, 'A2', 0.03, 0.1], [26, 'D2', 0.05, -0.1], [26, 'A2', 0.03, 0.1]]) add(mix, tenue(sr, hzOf(note(n)), 27 * beat, { table: CHANT, att: 6, rel: 7, vib: 0.002, vf: 3.6, souffle: 0.012, seed: b + 3 }), at(sr, b * beat), g, pan);
      const bois = frappe(sr, 560, 0.3, BOIS, 0.001);
      for (let b = 16; b < 46; b += 2) add(mix, bois, at(sr, b * beat), b % 8 ? 0.025 : 0.04, -0.4);
      grappes(mix, sr, total, 81, { sons: racines('D6 F#6 A6 B6 E6').map(m => frappe(sr, hzOf(m), 1.5, GRELOT)), pas: 7, saut: 8, max: 3, gain: 0.01, ecartT: 0.3 });
      await vent(fond, sr, { fc: 300, gain: 0.006, seed: 82 });
    });
  },

  // 马头琴 Les grandes steppes : la vièle à tête de cheval chante un chant long, ample et vibré, sur son bourdon ;
  // au milieu passe le galop des chevaux, et le vent souffle sur l'herbe (la, gamme yǔ)
  async matouqin(ac) {
    const beat = 60 / 56, total = 80 * beat, A1 = 'E4:2 G4:1 A4:1 C5:3v A4:1 G4:2 E4:2 D4:4v',
      A2 = 'C4:1 D4:1 E4:2 G4:2 A4:1 G4:1 E4:2 D4:1 C4:1 A3:4v', B1 = 'A4:1 C5:1 D5:1 E5:1 D5:2 C5:2 A4:1 C5:1 A4:1 G4:1 E4:4v',
      B2 = 'G4:1 A4:1 C5:2 A4:1 G4:1 E4:2 D4:1 E4:1 G4:1 E4:1 A4:4v';
    return boucle(ac, total, async (mix, fond, sr) => {
      await chante(mix, sr, [A1, A2, B1, B2, A2].join(' '), beat, 0, { table: MATOU, gain: 0.1, att: 0.15, rel: 0.3, vib: 0.006, vibV: 0.016, vf: 5, souffle: 0.02, glisse: true });
      // Le bourdon : la corde grave (la) et sa quinte, tenues
      for (let b = 0; b < 80; b += 20) for (const [m, g, pan] of [[45, 0.03, -0.2], [52, 0.02, 0.2]]) add(mix, tenue(sr, hzOf(m), 21.5 * beat, { table: MATOU, att: 2, rel: 2, vib: 0.002, vf: 4.4, souffle: 0.01, seed: b + m }), at(sr, b * beat), g, pan);
      // Le galop : « ta-ta-TOM », qui arrive puis s'éloigne
      const sabot = frappe(sr, 120, 0.3, TAMBOUR);
      for (let b = 32; b < 64; b++) {
        const g = Math.min(1, (b - 31) / 6, (64 - b) / 6);
        for (const [d, v] of [[0, 0.035], [0.16, 0.028], [0.33, 0.06]]) add(mix, sabot, at(sr, (b + d) * beat), v * g, 0.1);
      }
      await vent(fond, sr, { fc: 340, gain: 0.016, seed: 91 });
    });
  },

  // 雪 Neige sur le lac : un guzheng clair et rare, ses harmoniques comme des flocons, la flûte droite au milieu ;
  // la glace tinte au loin et un vent léger passe sur le lac gelé (mi, gamme yǔ)
  async xue(ac) {
    const beat = 60 / 46, total = 64 * beat;
    return boucle(ac, total, async (mix, fond, sr) => {
      const c = cordes(sr), pur = memo(m => frappe(sr, hzOf(m), 3, HARMONIQUE)), roots = racines('E3 G2 E3 E3 A2 E3 A2 E3 E3 E3 G2 G2 E3 G2 D3 E3');
      const zheng = { gain: 0.3, pan: 0.1, bright: 0.33, long: d => Math.max(2.5, d + 1.5) }, xiao = { table: XIAO, att: 0.14, rel: 0.35, vibV: 0.007, vf: 4.6, souffle: 0.08, glisse: true };
      await pince(mix, c, sr, `B4:1 D5:1 E5:2 G5:1 E5:1 D5:2 B4:1 A4:1 B4:4v -:2
        E5:1 G5:1 A5:2 B5:2v A5:1 G5:1 E5:2 D5:1 E5:1 B4:4`, beat, 0, zheng);
      await chante(mix, sr, 'E4:2 G4:1 A4:1 B4:3v A4:1 G4:2 E4:2 D4:4v', beat, 32 * beat, { ...xiao, gain: 0.045, pan: -0.15 });
      await pince(mix, c, sr, 'G5:1 E5:1 D5:2 B4:1 A4:1 B4:2 D5:1 B4:1 A4:2 E4:4v', beat, 48 * beat, { ...zheng, gain: 0.28 });
      await chante(mix, sr, 'B3:4 D4:4 E4:4 E4:4', beat, 48 * beat, { ...xiao, gain: 0.03, pan: -0.2, att: 0.3, rel: 0.5, glisse: false });
      arpege(mix, c, sr, roots, 4 * beat, beat, 0, [[0, 0, 1], [7, 1, 0.45], [12, 2, 0.4]], 0.08, -0.3, 0.22);
      for (const [b, n] of [[14, 'E6'], [30, 'B5'], [46, 'E6'], [62, 'B5']]) add(mix, pur(note(n)), at(sr, b * beat), 0.07, 0.3);
      await nappes(mix, sr, roots.filter((_, i) => i % 2 === 0), 8 * beat, 0.008);
      grappes(mix, sr, total, 101, { sons: racines('E6 G6 B6 D7').map(m => frappe(sr, hzOf(m), 1.2, GRELOT)), pas: 6, saut: 7, max: 2, gain: 0.008, ecartT: 0.22 });
      await vent(fond, sr, { fc: 520, gain: 0.008, seed: 102 });
    });
  },
};
