// L'identité de l'app : le logo (Bao dans la lune d'or, sur la laque rouge), le nom peint en lettres d'or, l'écran de démarrage et l'image d'aperçu du lien.
// Bao, le prunier et la montagne sont les images de art/. Appelé par tools/build-marque.js.
import { Peintre } from './matiere.js';
import { rond, ell, ecriture } from './decors.js';
import { gongbi } from './gongbi.js';
import { OR, LAQ, ln, rp, nuage, nuageP } from './icones.js';

const image = async n => { const i = new Image(); i.src = `/art/${n}.webp`; await i.decode(); return i; };
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// Une image posée avec son ombre
const pose = (g, i, x, y, l, { a = 0, ombre = 0.35, k = 1 } = {}) => { const h = l * i.height / i.width; g.save(); g.translate(x + l / 2, y + h / 2); g.rotate(a); g.scale(k, 1); g.shadowColor = `rgba(50,10,6,${ombre})`; g.shadowBlur = l * 0.05 * g.getTransform().d; g.shadowOffsetY = l * 0.02 * g.getTransform().d; g.drawImage(i, -l / 2, -h / 2, l, h); g.restore(); };
// La laque rouge, ses nuages d'or en filigrane
const laque = (p, x, y, l, h, e = 1) => p.piece(`M${x} ${y}h${l}v${h}h${-l}z`, { m: 'papier', c: ['#cc3226', '#861510'], R: 0.1, cerne: 0, ombre: 0, alb: q => { let j = 0; for (let Y = y + 4 * e; Y < y + h + 12 * e; Y += 13 * e, j++) for (let X = x + (j % 2) * 15 * e; X < x + l + 15 * e; X += 30 * e) nuage(q, X, Y, e * 0.72, '#f0b850', 0.8, 0.28); } });

/* ---------- Le logo : carré de 96. marge : réduit le motif (icône que le téléphone découpe en rond) ; cadre : filet d'or sur le tour ---------- */
export async function logo(px, { marge = 0, cadre = true } = {}) {
  const [bao, branche] = await Promise.all([image('panda'), image('prunier')]), p = new Peintre([0, 0, 96, 96], px / 96), g = p.g;
  laque(p, 0, 0, 96, 96, 0.8);
  if (cadre) for (const [e, w] of [[2.6, 1.5], [5, 0.6]]) { const d = rond(e, e, 96 - 2 * e, 96 - 2 * e, 23 - e); p.piece(q => { q.lineWidth = w; q.stroke(new Path2D(d)); }, { m: 'or', c: OR, R: w / 2, ombre: 0.4 }); }
  p.dans(q => { q.translate(48, 48); q.scale(1 - marge, 1 - marge); q.translate(-48, -48); }, () => {
    const C = [48, 51];
    p.piece(ell(...C, 37.5, 37.5), { m: 'or', c: OR, R: 3, ombre: 0.6 });
    p.piece(ell(...C, 33.6, 33.6), { m: 'papier', c: ['#fdf0c8', '#f2c470'], R: 3, cerne: 0.9, ombre: 0, alb: q => { ln(q, ell(...C, 31.6, 31.6), '#c8862a', 0.5, 0.8); for (const [x, y, s] of [[24, 36, 0.7], [72, 34, 0.7], [20, 60, 0.7], [76, 62, 0.7]]) nuage(q, x, y, s, '#d8963a', 0.9, 0.6); } });
    // Bao sort de la lune par le haut, sa robe s'arrête au bord de l'anneau
    g.save(); const clip = new Path2D(`M0 -20H96V51H${C[0] + 33.6}A33.6 33.6 0 0 1 ${C[0] - 33.6} 51H0z`); g.clip(clip); pose(g, bao, 11.5, 13, 73); g.restore();
    pose(g, branche, 55, 60, 36, { a: 0.15, ombre: 0.5 });
    pose(g, branche, 3, 66, 27, { a: -0.2, ombre: 0.5, k: -1 });
  });
  if (cadre) { g.globalCompositeOperation = 'destination-in'; rp(g, rond(0, 0, 96, 96, 23), '#000'); }
  return p.c;
}

/* ---------- Le nom : lettres d'or sur leur ombre de laque ---------- */
const POLICE = { nom: '"Hoshiko Satsuki"', hz: 'WenKai' };
const lettres = (t, x, y, t1, f, large = 0) => q => { q.font = `${t1}px ${f}`; q.textAlign = 'center'; q.textBaseline = 'alphabetic'; q.lineJoin = 'round'; if (large) { q.lineWidth = large; q.strokeText(t, x, y); } q.fillText(t, x, y); };
// c : couleur des lettres ; fond : celle de leur tour
function mot(p, t, x, y, h, f, { m = 'or', c = OR, fond = ['#5a120a', '#2a0805'], tour = h * 0.13 } = {}) {
  p.piece(lettres(t, x, y, h, f, tour), { m: 'laque', c: fond, R: h * 0.03, ombre: 0.5 });
  if (m !== 'or') p.piece(lettres(t, x, y, h, f, tour * 0.5), { m: 'or', c: OR, R: h * 0.02, ombre: 0 });
  p.piece(lettres(t, x, y, h, f, h * 0.02), { m, c, R: h * 0.05, cerne: 0.3, ombre: 0.3 });
}
const polices = async () => { await ecriture('学中文'); await document.fonts.load(`40px ${POLICE.nom}`, 'Zhōngwén'); };
function nom(p, c, c2, o) { [...'学中文'].forEach((h, i) => mot(p, h, 84 + i * 36, 36, 29, POLICE.hz, { c: c2, ...o })); mot(p, 'Zhōngwén', 121, 86, 41, POLICE.nom, { c, ...o }); }
export async function titre() {
  await polices(); const branche = await image('prunier'), p = new Peintre([0, 0, 240, 116], 3);
  for (const [x, y, s] of [[44, 92, 0.72], [200, 90, 0.8], [122, 98, 0.9]]) nuageP(p, x, y, s, ['#f0b04a', '#a04c14']);
  pose(p.g, branche, 180, 2, 48, { a: 0.2 }); pose(p.g, branche, 12, 2, 46, { a: -0.3, k: -1 });
  nom(p, OR, ['#fff2c8', '#e0a040']);
  return gongbi(p.c, { t: 1.1, encre: 0.7, brosse: 0.25 });
}

/* ---------- L'écran de démarrage (390 × 844) : montagnes de laque cernées d'or, nuages, lanternes et pruniers ---------- */
const crete = (x0, x1, y, h, n, k) => { let d = `M${x0} ${y}`; const l = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = h * (0.55 + 0.45 * Math.sin(i * 2.4 + k)), x = x0 + i * l; d += `C${x + l * 0.3} ${y} ${x + l * 0.34} ${y - a} ${x + l * 0.5} ${y - a}S${x + l * 0.7} ${y} ${x + l} ${y}`; } return d; };
function monts(p, y, h, n, k, c, or = '#f0bc58') {
  const d = crete(-30, 420, y, h, n, k);
  p.piece(`${d}V900H-30z`, { m: 'papier', c, R: 14, cerne: 0.4, ombre: 0.5, alb: q => { for (let i = 1; i < 7; i++) { q.save(); q.translate(0, i * h * 0.16); ln(q, d, or, 1, 0.5 - i * 0.07); q.restore(); } } });
  p.piece(q => { q.lineWidth = 1.8; q.stroke(new Path2D(d)); }, { m: 'or', c: OR, R: 1, ombre: 0.2 });
}
export async function demarrage() {
  const [lanterne, branche] = await Promise.all([image('lanterne'), image('prunier')]), p = new Peintre([0, 0, 390, 844], 2), g = p.g;
  laque(p, 0, 0, 390, 844, 3);
  const halo = g.createRadialGradient(195, 380, 40, 195, 380, 330); halo.addColorStop(0, 'rgba(255,160,80,.28)'); halo.addColorStop(1, 'rgba(255,120,60,0)'); g.fillStyle = halo; g.fillRect(0, 0, 390, 844);
  monts(p, 720, 150, 3, 0.6, ['#c8382a', '#7c1610']); for (const [x, y, s] of [[60, 706, 1.5], [330, 716, 1.7]]) nuageP(p, x, y, s, ['#ffdf9a', '#d08a34']);
  monts(p, 790, 120, 4, 2.2, ['#a82418', '#5c0e0a']); for (const [x, y, s] of [[196, 776, 2], [20, 790, 1.6], [372, 786, 1.5]]) nuageP(p, x, y, s, ['#ffe8b4', '#dc9a40']);
  monts(p, 850, 86, 5, 4, ['#82170f', '#3e0806']);
  pose(g, lanterne, 8, 52, 96); pose(g, lanterne, 304, 20, 78); pose(g, branche, 262, 560, 170, { a: 0.1 }); pose(g, branche, -36, 600, 150, { a: -0.1, k: -1 });
  return gongbi(p.c, { t: 1.4, encre: 0.7, brosse: 0.25 });
}

/* ---------- La plaque des titres d'écran (匾额) : 3 morceaux de 32, les bouts ciselés et le milieu qui s'étire ---------- */
export async function plaque() {
  const p = new Peintre([0, 0, 96, 34], 6), B = 'M8 2H88Q89 7 94 8V26Q89 27 88 32H8Q7 27 2 26V8Q7 7 8 2z', D = 'M10.5 5H85.5Q87 9.4 91 10.4V23.6Q87 24.6 85.5 29H10.5Q9 24.6 5 23.6V10.4Q9 9.4 10.5 5z';
  p.piece(B, { m: 'or', c: OR, R: 2, ombre: 0 });
  p.piece(D, { m: 'laque', c: ['#a8281c', '#6a120c'], R: 1.6, cerne: 0.8, ombre: 0.3, alb: q => { for (const [x, k] of [[13, 1], [83, -1]]) { q.save(); q.translate(x, 17); q.scale(k * 0.42, 0.42); nuage(q, 0, 0, 1, '#f0bc58', 1.4, 0.9); q.restore(); } } });
  return p.c;
}

/* ---------- L'aperçu du lien (1200 × 630) ---------- */
export async function apercu() {
  await polices(); for (const f of [600, 700]) await document.fonts.load(`${f} 20px Inter`, 'Apprenez');
  const [bao, branche, ville] = await Promise.all([image('mascotte/bao-forme'), image('prunier'), image('villes/verbes')]), p = new Peintre([0, 0, 600, 315], 2), g = p.g;
  const h = 600 * ville.height / ville.width; g.drawImage(ville, 0, 315 - h * 0.96, 600, h);
  const v = g.createLinearGradient(0, 0, 430, 0); v.addColorStop(0, 'rgba(253,246,226,.95)'); v.addColorStop(0.72, 'rgba(253,246,226,.8)'); v.addColorStop(1, 'rgba(253,246,226,0)'); g.fillStyle = v; g.fillRect(0, 0, 430, 315);
  for (const [w, r] of [[5, 8], [1.4, 15]]) p.piece(q => { q.lineWidth = w; q.strokeRect(r, r, 600 - 2 * r, 315 - 2 * r); }, { m: 'or', c: OR, R: w / 2, ombre: 0.4 });
  p.dans(q => { q.translate(8, 16); q.scale(1.5, 1.5); }, () => nom(p, LAQ, LAQ, { m: 'laque', fond: ['#f6d684', '#b8741c'], tour: 3.4 }));
  pose(g, branche, 24, 26, 66, { a: -0.3, k: -1 }); pose(g, bao, 368, 46, 236);
  g.textAlign = 'center'; g.fillStyle = '#3a2018'; g.font = '700 21px Inter'; g.fillText('Apprenez le chinois avec Bao le panda', 190, 226, 320); g.font = '600 13.5px Inter'; g.fillStyle = '#7a4a2c'; g.fillText('Tons · mots · caractères · jeux · gratuit', 190, 254);
  return p.c;
}
