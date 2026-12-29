// Votre année en chinois : un prunier peint, une fleur par jour d'étude, et une image à envoyer.
import { WORDS } from '../data.js';
import { load, save, openSheet, showHz, shareImage, art } from '../core.js';
import { profile } from '../game.js';
import { pinyinText } from '../pinyin.js';
import { reduced } from '../fx.js';
import { bilan, rameaux, motsDe, anneeDuMoment, TRONC, RAMEAUX } from '../annee.js';
import { tx, locale } from '../i18n.js';

const W = 1080, H = 1760, Y = 330; // Y : haut de l'arbre
const TITRE = '"Hoshiko Satsuki", Inter, sans-serif', TEXTE = 'system-ui, -apple-system, "Helvetica Neue", sans-serif';
const image = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
const nomMois = (m, long) => new Date(Date.UTC(2026, m, 1)).toLocaleDateString(locale, { month: long ? 'long' : 'short', timeZone: 'UTC' });

// Un point du rameau P, à la part u de sa longueur : [x, y, pente]
function sur(P, u) {
  const t = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(t)), a = P[i], b = P[i + 1], k = t - i;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0])];
}
// Les fleurs, dans l'ordre des jours : [x, y, taille, dessin (0 à 3 : fleur, 4 : bouton), angle]
function fleurs(b) {
  const { L } = rameaux(b), max = Math.max(...L.map(l => l.length)), t = Math.min(92, 1150 / max);
  return L.flatMap((jours, r) => jours.map((ok, i) => {
    const [x, y, a] = sur(RAMEAUX[r], 0.2 + 0.8 * (i + 0.5) / jours.length), h = Math.abs(Math.sin((r * 37 + i) * 12.9898) * 43758.5453) % 1; // hasard fixe
    const d = (i % 2 ? 1 : -1) * t * (ok ? 0.2 : 0.12);
    return [x - Math.sin(a) * d, Y + y + Math.cos(a) * d, ok ? t * (0.85 + h * 0.3) : Math.max(24, t * 0.5), ok ? Math.floor(h * 4) : 4, h * 6.28];
  }));
}

function fond(x, b, arbre) {
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#fbf3df'); g.addColorStop(0.7, '#f4e6c6'); g.addColorStop(1, '#ecd7aa');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const l = x.createRadialGradient(W / 2, Y + 480, 60, W / 2, Y + 480, 620); // la lumière derrière l'arbre
  l.addColorStop(0, 'rgba(255,226,222,.75)'); l.addColorStop(1, 'rgba(255,226,222,0)');
  x.fillStyle = l; x.fillRect(0, 0, W, H);
  for (const y of [0, H - 46]) { // les deux baguettes du rouleau
    const c = x.createLinearGradient(0, y, 0, y + 46);
    c.addColorStop(0, '#4a2416'); c.addColorStop(0.35, '#a5603a'); c.addColorStop(1, '#3a1a10');
    x.fillStyle = c; x.fillRect(0, y, W, 46);
  }
  x.strokeStyle = 'rgba(184,48,28,.55)'; x.lineWidth = 3; x.strokeRect(34, 78, W - 68, H - 156);
  x.textAlign = 'center';
  x.fillStyle = '#b8301c'; x.font = `120px ${TITRE}`; x.fillText(b.an, W / 2, 205);
  x.fillStyle = '#2b2118'; x.font = `64px ${TITRE}`; x.fillText(tx('Mon année en chinois'), W / 2, 285, W - 120);
  if (arbre) x.drawImage(arbre, 0, Y);
}

function chiffres(x, b, m) {
  if (rameaux(b).parMois) { // le nom de chaque mois, au bout de son rameau
    x.font = `600 32px ${TEXTE}`; x.fillStyle = '#7a5a3c';
    RAMEAUX.forEach((P, i) => { const [px, py] = P.at(-1); x.textAlign = px < W / 2 ? 'left' : 'right'; x.fillText(nomMois(i), px < W / 2 ? Math.max(50, px - 40) : Math.min(W - 50, px + 40), Y + py - 22); });
  }
  x.textAlign = 'center';
  [[b.jours, tx('jours d’étude')], [m.mots, tx('mots appris')], [b.n, tx('réponses')], [b.serie, tx('jours de suite')]].forEach(([n, nom], i) => {
    const cx = 172 + i * 245;
    x.fillStyle = 'rgba(255,251,240,.82)'; x.beginPath(); x.roundRect(cx - 112, 1440, 224, 142, 22); x.fill();
    x.fillStyle = '#b8301c'; x.font = `66px ${TITRE}`; x.fillText(n.toLocaleString(locale), cx, 1512, 204);
    x.fillStyle = '#5b4a36'; x.font = `600 31px ${TEXTE}`; x.fillText(nom, cx, 1558, 208);
  });
  const w = WORDS.find(o => o.id === m.dur), actifs = b.mois.filter(l => l.includes(true)).length;
  const ligne = w ? tx('Le mot le plus coriace : {mot}', { mot: `${showHz(w.hanzi)} ${pinyinText(w.py)}` }) : actifs > 1 ? tx('Le plus beau mois : {mois}', { mois: nomMois(b.meilleur, true) }) : '';
  x.fillStyle = '#5b4a36'; x.font = `600 38px ${TEXTE.replace('system-ui', 'WenKai, system-ui')}`; x.fillText([profile()?.name, ligne].filter(Boolean).join(' · ') || 'Zhōngwén', W / 2, 1646, W - 140);
}

async function ouvre() {
  const an = anneeDuMoment(), b = bilan(an), m = motsDe(an);
  save('anneeLue', an);
  openSheet(`<div class="sheet-body annee">
    <canvas class="annee-img" width="${W}" height="${H}" role="img" aria-label="${tx('Votre année {an} : {j} jours d’étude, {m} mots appris, {r} réponses.', { an, j: b.jours, m: m.mots, r: b.n })}"></canvas>
    <p class="muted">${tx('Une fleur pour chaque jour où vous avez étudié. Les boutons attendent l’année prochaine.')}</p>
    <button class="btn" data-act="annee-partage">${art('photo')} ${tx('Envoyer mon année')}</button></div>`);
  const toile = document.querySelector('.annee-img'), x = toile.getContext('2d');
  const [arbre, F, sceau] = await Promise.all([image('art/hd/annee-arbre.webp'), image('art/hd/annee-fleurs.webp'), image(load('nomChinois', {}).img || ''),
    document.fonts.load('64px "Hoshiko Satsuki"').catch(() => {}), document.fonts.load('32px WenKai', '年').catch(() => {})]);
  const base = document.createElement('canvas'); base.width = W; base.height = H;
  const p = base.getContext('2d'); fond(p, b, arbre);
  if (sceau) p.drawImage(sceau, 70, 1290, 124, 124);
  const T = fleurs(b), pose = (g, [cx, cy, t, s, a], k = 1) => { if (!F) return; g.save(); g.translate(cx, cy); g.rotate(a); g.drawImage(F, s * 144, 0, 144, 144, -t * k / 2, -t * k / 2, t * k, t * k); g.restore(); };
  const n = T.length, dure = reduced() ? 0 : 2600, eclot = 420, t0 = performance.now();
  let faites = 0;
  // Les fleurs ouvertes sont posées une fois pour toutes ; seules celles qui s'ouvrent sont redessinées
  (function pas(t) {
    if (!toile.isConnected) return;
    const e = t - t0, debut = i => (dure - eclot) * i / n;
    while (faites < n && e >= debut(faites) + eclot) pose(p, T[faites++]);
    x.drawImage(base, 0, 0);
    for (let i = faites; i < n && e > debut(i); i++) { const u = (e - debut(i)) / eclot - 1; pose(x, T[i], 1 + 2.7 * u * u * u + 1.7 * u * u); }
    if (faites < n) requestAnimationFrame(pas); else chiffres(x, b, m);
  })(t0 + (dure ? 0 : eclot));
}

export const anneeActions = {
  'annee-open'() { ouvre(); },
  async 'annee-partage'() {
    const c = document.querySelector('.annee-img');
    if (c) shareImage(await new Promise(r => c.toBlob(r, 'image/png')), `zhongwen-${anneeDuMoment()}.png`);
  },
};
