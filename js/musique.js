// La lecture des musiques d'ambiance (composées dans js/musiques.js). Dans le jardin, un fond de nature tourne à part : ruisseau qui murmure
// et fait des bulles, feuillage dans le vent, et selon l'heure des oiseaux (dont le coucou, 布谷) ou des grillons.
// Tout est assemblé par l'app, une seule fois, puis joué en boucle.
import { load, save, sheetHooks, settings } from './core.js';
import { audioCtx } from './fx.js';
import { rnd, add, roomEcho } from './cordes.js';
import { COMPOSE } from './musiques.js';
import { currentMusique } from './game.js';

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

// La musique choisie joue dans toute l'app : pleine au jardin et au village, très bas ailleurs, et coupée par le réglage.
// Pendant la voix (mot prononcé) elle baisse, pendant le micro elle se tait.
const NIVEAU = { jardin: 0.5, extrait: 0.5, app: 0.2 };
let joue = null, extrait = null, bas = 1, basFin = 0, basT = 0;
const bufs = {};
let natSrc = null, natGain = null, natCle = '';
const natBufs = {};
// Le fond de nature suit le jardin ouvert (son heure, sa pluie) ; au village, il n'y en a pas
function natureCle() {
  const svg = document.querySelector('#sheet.open .garden-sheet .garden-svg');
  if (!joue || !svg || svg.closest('.village-sheet')) return '';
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
  if (natCle !== cle || !joue || natSrc) return;
  natGain = ac.createGain();
  natGain.gain.setValueAtTime(0, ac.currentTime);
  natGain.gain.linearRampToValueAtTime(1, ac.currentTime + 4);
  natSrc = ac.createBufferSource();
  natSrc.buffer = buf;
  natSrc.loop = true;
  natSrc.connect(natGain).connect(joue.master);
  natSrc.start();
}
export const musicOn = () => load('jardinMusique', true) !== false;

// Ce qui doit jouer maintenant : [lieu, musique] (rien si l'app est cachée ou la musique coupée ; dans un dialogue, les bruits du lieu la remplacent)
function voulu() {
  if (extrait && !document.querySelector('#sheet.open .item-sheet')) extrait = null;
  const l = document.hidden || document.querySelector('.ka-chante, .soir, .om-salle') || (settings.ambiance !== false && document.querySelector('.th')) ? '' : extrait ? 'extrait' : document.querySelector('#sheet.open .garden-sheet') ? (musicOn() ? 'jardin' : '') : settings.musique !== false ? 'app' : '';
  return [l, l && (l === 'extrait' ? extrait : currentMusique())];
}
function niveau(l, tau = 0.6) {
  const ac = audioCtx();
  if (!joue || !ac || !l) return;
  joue.master.gain.setTargetAtTime(NIVEAU[l] * (Date.now() < basFin ? bas : 1), ac.currentTime, tau);
}
function demarrer(ac, id, buf) {
  const master = ac.createGain();
  master.gain.setValueAtTime(0, ac.currentTime);
  // Les aigus adoucis, et un peu d'écho : le son est plus feutré
  const dry = ac.createGain(), wet = ac.createGain(), echo = roomEcho(ac), doux = ac.createBiquadFilter();
  dry.gain.value = 0.75; wet.gain.value = 0.5;
  doux.type = 'lowpass'; doux.frequency.value = 5200; doux.Q.value = 0.5;
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  src.connect(doux);
  doux.connect(dry).connect(master);
  doux.connect(echo).connect(wet).connect(master);
  master.connect(ac.destination);
  src.start();
  joue = { id, src, master };
}
function arreter(fade = 1.2) {
  const ac = audioCtx();
  if (!joue || !ac) return;
  const { src, master } = joue, n = natSrc;
  joue = null; natSrc = natGain = null; natCle = '';
  master.gain.cancelScheduledValues(ac.currentTime);
  master.gain.setValueAtTime(master.gain.value, ac.currentTime);
  master.gain.linearRampToValueAtTime(0, ac.currentTime + fade);
  setTimeout(() => { [src, n].forEach(x => { try { x?.stop(); } catch { /* déjà arrêtée */ } }); master.disconnect(); }, fade * 1000 + 100);
}

export async function musiqueCheck() {
  const [l, id] = voulu();
  if (!id && !joue) return; // rien à jouer : le moteur de son (lent à créer) attend
  const ac = audioCtx();
  if (!ac) return;
  if (joue && joue.id !== id) arreter();
  if (!id) return;
  if (!joue) {
    // Composée une seule fois (environ une seconde), puis gardée tant qu'elle est choisie (chacune pèse ~15 Mo)
    const buf = await (bufs[id] ||= COMPOSE[id](ac));
    if (joue || voulu()[1] !== id) return;
    demarrer(ac, id, buf);
    niveau(voulu()[0], 1);
  } else niveau(l);
  for (const k in bufs) if (k !== id && k !== currentMusique()) delete bufs[k];
  nature();
}

export function gardenMusicToggle() {
  const on = !musicOn();
  save('jardinMusique', on);
  musiqueCheck();
  return on;
}
// Un extrait écouté depuis la boutique (il s'arrête quand la fiche se ferme) ; renvoie true s'il joue
export function musiqueExtrait(id) {
  extrait = extrait === id ? null : id;
  musiqueCheck();
  return !!extrait;
}
export const extraitJoue = id => extrait === id;

// La voix ou le micro : detail = { ms, niveau } (ms = 0 : on remonte tout de suite)
document.addEventListener('zw-voix', e => {
  bas = e.detail.niveau; basFin = Date.now() + e.detail.ms;
  clearTimeout(basT);
  niveau(voulu()[0], 0.15);
  if (e.detail.ms) basT = setTimeout(() => niveau(voulu()[0]), e.detail.ms);
});
document.addEventListener('visibilitychange', musiqueCheck);
sheetHooks.push(musiqueCheck);
// Un réglage, un achat, un autre écran : on revérifie juste après le toucher (qui autorise aussi le son sur iPhone)
document.addEventListener('click', () => setTimeout(musiqueCheck, 0), true);
