// Les mascottes, peintes pièce par pièce (js/pantin.js dit où va chaque pièce) avec les matières de tools/hd/matiere.js.
// Inspiration : personnages guochao (国潮) — fourrure au poil, robe de soie brodée d'or, ceinture à nœud, bois ciré — et cernes fins du gongbi.
import { Peintre, mele, css } from './matiere.js';
import { PIECES, PLANCHE, OEIL, OBJETS as CADRES_OBJETS, arbre } from '../../js/pantin.js';
import { circ, ell } from '../../js/art-encre.js';

const OR = '#eebb3c', OR2 = '#a8701a', ENCRE = '#3a2620', LIN = '#efe5cf', JADE = '#4fae84';
const foi = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// Traits d'un motif, dans une couleur ou un relief : q est le calque de couleur ou de relief d'une pièce
const ligne = (q, d, w, c, flou = 0, o = 1) => { q.save(); q.strokeStyle = css(c); q.lineWidth = w; q.lineCap = q.lineJoin = 'round'; q.globalAlpha = o; if (flou) q.filter = `blur(${flou}px)`; q.stroke(new Path2D(d)); q.restore(); };
const plein = (q, d, c, flou = 0, o = 1) => { q.save(); q.fillStyle = css(c); q.globalAlpha = o; if (flou) q.filter = `blur(${flou}px)`; q.fill(new Path2D(d)); q.restore(); };
const creux = (q, d, w = 1.1, o = 0.8) => { ligne(q, d, w, '#000000', 5, o); }, bosse = (q, d, w = 1.4, o = 0.7) => ligne(q, d, w, '#ffffff', 7, o);

/* ---------- Motifs brodés au fil d'or ---------- */
const MOTIFS = {
  nuage: 'M-3.6 1.2c-1.8 0-2-2.4-.2-2.5c-.2-1.8 2.2-2.4 2.9-1c.8-1.6 3.4-1.1 3.2.8c1.6-.2 2.1 1.9.6 2.4c-.6.3-1.2 0-1.3-.6M-3.6 1.2h4.6M-.9-.2c-.9-.6-1.9.1-1.6 1M2.1.1c-1-.8-2.2-.2-2 .9',
  fleur: foi(5, i => { const a = i * 1.2566 - 1.57, x = Math.cos(a), y = Math.sin(a), u = -y, v = x; return `M0 0C${(x * 1.2 + u * 1.5).toFixed(2)} ${(y * 1.2 + v * 1.5).toFixed(2)} ${(x * 2.8 + u * 1.3).toFixed(2)} ${(y * 2.8 + v * 1.3).toFixed(2)} ${(x * 2.5).toFixed(2)} ${(y * 2.5).toFixed(2)}C${(x * 2.8 - u * 1.3).toFixed(2)} ${(y * 2.8 - v * 1.3).toFixed(2)} ${(x * 1.2 - u * 1.5).toFixed(2)} ${(y * 1.2 - v * 1.5).toFixed(2)} 0 0`; }).join(''),
  sapeque: 'M-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M-.9-.9h1.8v1.8h-1.8z',
  flamme: 'M0 2.6c-2.4-.2-3-2.6-1.6-4.2c.2 1 .8 1.2 1.1 1.1c-.6-1.6.2-2.8 1.3-3.6c-.2 1.6 1.7 2.3 1.6 4.3c0 1.5-1 2.4-2.4 2.4M0 2.6c-1-.6-1-1.8 0-2.6c1 .8 1 2 0 2.6',
  vague: 'M-3.4 1.4c0-4.4 5.6-4.8 5.7-1c0 2-2.9 2-2.7.1c.1-1 1.3-1 1.4-.1M-3.4 1.4h7',
  etoile: 'M0-2.7l.7 1.9l1.9.7l-1.9.7l-.7 2l-.7-2l-1.9-.7l1.9-.7z',
  peche: 'M0-2.2c-2.4-.4-3.4 3.6 0 4.6c3.4-1 2.4-5 0-4.6c-.4 1.6-.4 3 .4 4.2M0-2.2c.4-1 1.6-1.2 2.4-.8c-.6.8-1.6 1-2.4.8',
  plume: 'M0 3c-2.2-2-2.2-4.6 0-6c2.2 1.4 2.2 4 0 6M0 3v-4M-1 .4l1 .8l1-.8M-1-1.2l1 .8l1-.8',
};
const brode = (q, nom, x, y, e, c, w = 0.42, rot = 0) => { q.save(); q.translate(x, y); q.rotate(rot); q.scale(e, e); ligne(q, MOTIFS[nom], w / e, c); q.restore(); };
// Bande brodée : écailles de vagues (海水纹) entre deux filets d'or
function vagues(q, x0, x1, y0, y1, c, w = 0.3) { q.save(); for (let y = y0, r = 0; y < y1; y += 1.5, r++) for (let x = x0 - (r % 2) * 1.5; x < x1; x += 3) ligne(q, `M${x} ${y + 1.5}a1.5 1.5 0 0 1 3 0M${x + 0.8} ${y + 1.5}a.7 .7 0 0 1 1.4 0`, w, c); q.restore(); }

const GLYPHES = ['M0-.6h1.6M.8-.6v1.5M0 .9h1.6', 'M0-.7h1.5v1.5h-1.5zM0 0h1.5', 'M.8-.8l-.8 1.6M.6-.2l1 1.1M0-.4h1.6', 'M0-.7h1.6M.1 0h1.4M.8-.7l-.7 1.7M.8 0l.8 .9'];
const texte = (q, x0, x1) => { let i = 0; for (let x = x0; x < x1; x += 2.9) for (let y = 64.2; y < 73; y += 2.3) { q.save(); q.translate(x, y); ligne(q, GLYPHES[(i++ * 3 + (i >> 2)) % 4], 0.26, '#3a2c28', 0, 0.8); q.restore(); } };

/* ---------- Le corps ---------- */
const patte = (t, c, x, y, r, o = {}) => { t.piece(circ(x, y, r), { c: [c.patte, c.patte2], R: r * 1.05, centre: [x - r * 0.2, y - r * 0.9], long: 1.5, gros: 0.17, dens: 13, cerne: 0.3, ...o }); };
const doigts = (t, c, d) => { t.trait(d, 0.42, mele(c.patte2, '#1a0f0c', 0.62), { o: 0.75, atop: true }); };
// Patte ouverte vers nous, avec ses coussinets
function paume(t, c, x, y, r = 4.2) {
  for (const [dx, dy] of [[-3.3, -3.2], [0, -4.6], [3.3, -3.1]]) patte(t, c, x + dx, y + dy, 1.95, { long: 1 });
  patte(t, c, x, y, r);
  t.piece(ell(x, y + 0.7, 2, 1.6), { m: 'peau', c: '#e88f94', R: 1.3, ombre: 0.25, cerne: 0.35 });
  for (const [dx, dy] of [[-3.2, -3.3], [0, -4.7], [3.2, -3.2]]) t.piece(ell(x + dx, y + dy, 0.85, 0.95), { m: 'peau', c: '#e88f94', R: 0.8, ombre: 0.2, cerne: 0.3 });
}
const SOIE = c => [mele(c.robe, c.robe3, 0.35), c.robe, mele(c.robe, c.robe2, 0.6)];
// Manche de soie, bordée d'un galon brodé (d2) ; plis : creux du tissu
function manche(t, c, d, plis, galon, motif) {
  t.piece(d, { m: 'soie', c: SOIE(c), R: 5.5, cerne: 0.75, ombre: 0.5, amp: 0.8, rel: q => { creux(q, plis); }, alb: q => { if (motif) brode(q, c.motif, ...motif, OR, 0.4); } });
  if (galon) { t.piece(galon, { m: 'soie', c: [mele(c.col, '#ffffff', 0.2), c.col], R: 1.5, ombre: 0.35, cerne: 0.8 }); }
}
const bandage = (t, x, y, rot = 0, l = 3.5) => t.dans(q => { q.translate(x, y); q.rotate(rot * Math.PI / 180); }, () => t.piece(`M${-l} -1.9q${l} -.9 ${2 * l} 0l-.2 3.8q-${l - 0.2} .9 -${2 * l - 0.4} 0z`, { m: 'lin', c: LIN, R: 2.5, ombre: 0.35, rel: q => { creux(q, `M${-l} -.7l${2 * l} 1M${-l} .8l${2 * l} 1`, 0.35, 0.9); }, amp: 0.4 }));
function jambe(t, c, x, pied, r = 6.2) {
  t.piece(`M${x - 4.7} 77h9.4l-.9 10h-7.6z`, { m: 'lin', c: [mele(LIN, '#8a7050', 0.25), LIN], R: 4, rel: q => creux(q, `M${x - 5} 81l10 1.5M${x - 5} 83.5l10 1.5M${x - 5} 86l10 1.5`, 0.4), amp: 0.5 });
  t.trait(`M${x - 4.2} 82.6l8.2 2.7M${x + 4.2} 82.3l-8.2 2.8`, 0.5, c.ceinture, { o: 0.85, eff: [0, 0] });
  t.piece(`M${pied - r} 90.3q0 1.5 1.6 1.5h${2 * r - 3.2}q1.6 0 1.6-1.5z`, { m: 'lin', c: '#f2ead8', R: 1, cerne: 0.7, ombre: 0 });
  t.piece(`M${pied - r} 90.5c-.3-3.9 2.6-5.3 ${r}-5.3s${r + 0.3} 1.4 ${r} 5.3z`, { m: 'soie', c: c.pied || ['#4a3a3a', '#2a2022'], R: 3.5, rel: q => creux(q, `M${pied} 85v3`, 0.35), amp: 0.5 });
  t.trait(`M${pied - 2.6} 87q2.6 1.5 5.2 0`, 0.45, OR, { o: 0.9 });
}
const COL_D = 'M37.4 47l18.6 20.8l3.7-2.5l-16.7-20.3z', COL_G = 'M58.8 46.6l-10 11.6l2.9 3l10.1-12.3z';
function cols(t, c) {
  t.piece('M39 46h18l-7.6 13z', { m: 'lin', c: '#fbf4e6', R: 3, ombre: 0.2, cerne: 0.4, rel: q => creux(q, 'M42 46l7 11M54 46l-5 8', 0.5), amp: 0.5 });
  for (const [d, f] of [[COL_G, 'M58 47.3l-8.9 10.6M60.9 48.3l-9.3 11.7'], [COL_D, 'M38.5 47.3l18.2 20M42 45.6l16.9 19.9']]) {
    t.piece(d, { m: 'soie', c: [mele(c.col, '#ffffff', 0.12), c.col], R: 2.2, ombre: 0.5, cerne: 0.8, amp: 0.35, alb: q => { ligne(q, f, 0.42, c.or || OR); ligne(q, d === COL_D ? 'M40.5 46.7l17 19.3' : 'M59.5 48l-9 11', 0.9, mele(c.col, c.robe2, 0.4), 0, 0.5); }, rel: q => bosse(q, f, 0.4) });
  }
}
const CEINTURE = 'M25 64.2q23 4.7 46 0l.7 5.8q-23.7 4.5-47.4 0z';
function ceinture(t, c) {
  t.piece(CEINTURE, { m: 'soie', c: [mele(c.ceinture, '#ffffff', 0.12), c.ceinture, mele(c.ceinture, '#200808', 0.25)], R: 3, ombre: 0.55, cerne: 0.7, amp: 0.55, rel: q => creux(q, 'M24 67q24 4.4 48 0M40 68q9 1 20-1', 0.6), alb: q => { ligne(q, 'M25 65.3q23 4.6 46 0M24.6 69q23.4 4.4 46.8 0', 0.36, OR); for (let x = 28; x < 70; x += 4.2) { const y = 67 + 2.3 * (1 - ((x - 48) / 23) ** 2); ligne(q, `M${x - 1.1} ${y}l1.1-1l1.1 1l-1.1 1z`, 0.28, OR, 0, 0.85); } } });
  for (const [d, r] of [['M59.4 67.2c-3.6-3.9-6.3-2.6-5.8 0s3.4 2.6 5.8 0z', 1.5], ['M59.4 67.2c3.6-3.9 6.3-2.6 5.8 0s-3.4 2.6-5.8 0z', 1.5]]) t.piece(d, { m: 'soie', c: mele(c.ceinture, '#ffffff', 0.08), R: r, cerne: 0.7 });
  t.piece(circ(59.4, 67.4, 1.9), { m: 'soie', c: c.ceinture, R: 1.9, cerne: 0.8 });
}
const pansDe = (t, c) => { for (const d of ['M58.3 68.5c-1.2 3.6-2.6 7-3.2 11.6l3.3 1.2c.6-4.2 1.4-8 2.3-12.4z', 'M60 68.5c1.6 3.2 3 6.2 3.8 10.2l-3.1 1.5c-.6-4-1.4-7.6-2.2-11.3z']) t.piece(d, { m: 'soie', c: [mele(c.ceinture, '#200808', 0.2), c.ceinture], R: 1.5, cerne: 0.8, ombre: 0.5, amp: 0.4, rel: q => creux(q, 'M59 69l-2 10M60.5 69l2 8', 0.4), alb: q => ligne(q, 'M55 78.7l3.9 1.3M60.3 78.7l3.7-1.5M54.9 79.7l3.8 1.3', 0.4, OR) }); };
function robeDebout(t, c) {
  const D = 'M30 50c-4.4 7.6-7.8 16.2-7.9 25.2c0 3.2 3.3 4.8 8.6 5.9c2.8-.9 4.6.5 8.3.9c5.6.6 12.4.6 18 0c3.7-.4 5.5-1.8 8.3-.9c5.3-1.1 8.6-2.7 8.6-5.9c-.1-9-3.5-17.6-7.9-25.2c-7-4-29-4-36 0z';
  t.piece('M31 74h34l1.5 9q-18.5 2.2-37 0z', { m: 'lin', c: ['#e6dac2', '#fbf5e8'], R: 3 });
  t.piece(D, { m: 'soie', c: SOIE(c), R: 11, cerne: 0.85, ombre: 0.5, amp: 1.1,
    alb: q => {
      plein(q, 'M20 73.8c2 4.3 10 5.7 28 5.7s26-1.4 28-5.7v12h-56z', mele(c.bande || c.robe2, '#1a0c10', 0.12)); q.save(); q.clip(new Path2D('M20 74c2 4.3 10 5.7 28 5.7s26-1.4 28-5.7v12h-56z')); vagues(q, 22, 75, 74, 84, mele(OR, c.robe2, 0.15)); q.restore();
      ligne(q, 'M21.9 73.6c2 4.3 10 5.7 26.1 5.7s24.1-1.4 26.1-5.7', 0.6, OR); ligne(q, 'M22 72.5c2 4.3 10 5.7 26 5.7s24-1.4 26-5.7', 0.28, OR);
      brode(q, c.motif, 31, 59, 1.15, OR); brode(q, c.motif, 66.5, 58, 1.05, OR); brode(q, c.motif, 38.5, 74, 1, OR); brode(q, c.motif, 66, 73.8, 0.9, OR);
    },
    rel: q => { creux(q, 'M33 70c-1.6 4-2.6 8-3 12M40 71c-.8 4-1.2 8-1.2 12M48 71.5v12M56 71c.8 4 1.2 8 1.2 12M63.5 70c1.6 4 2.4 8 2.8 12', 1.3); bosse(q, 'M36.5 71c-1 4-1.8 8-2 12M44 71.5c-.4 4-.6 8-.6 12M52 71.5c.4 4 .6 8 .6 12M60 71c1 4 1.4 8 1.6 12', 1.6); creux(q, 'M31 53c1 4 4 7 6 11M65 53c-1 4-4 7-6 11M27 62c3 1 6 1.5 8 1.2', 0.9, 0.6); } });
  cols(t, c); ceinture(t, c);
}
function robeAssise(t, c) {
  t.piece('M30.4 49.6c-3 8-6 16-10 22c-4 6-2 12 6 13.4c12 2 32 2 43.2 0c8-1.4 10-7.4 6-13.4c-4-6-7-14-10-22c-7-4.2-28.2-4.2-35.2 0z', { m: 'soie', c: SOIE(c), R: 12, cerne: 0.85, amp: 1.2,
    alb: q => { brode(q, c.motif, 30, 60, 1.1, OR); brode(q, c.motif, 67, 59, 1.05, OR); brode(q, c.motif, 24.5, 75, 1.05, OR); brode(q, c.motif, 72, 75, 1.05, OR); },
    rel: q => { creux(q, 'M31 62c-3 6-6 10-9 14M65 62c3 6 6 10 9 14M36 70c-3 3-7 5-12 6M60 70c3 3 7 5 12 6', 1.2); bosse(q, 'M29 66c-2 4-4 8-6 10M67 66c2 4 4 8 6 10', 1.5, 0.5); } });
  for (const x of [28.5, 67.5]) { t.piece(`M${x - 7.6} 84.3q0 1.5 1.6 1.5h12q1.6 0 1.6-1.5z`, { m: 'lin', c: '#f2ead8', R: 1, cerne: 0.7 }); t.piece(ell(x, 82.2, 7.6, 3.7), { m: 'soie', c: c.pied || ['#4a3a3a', '#2a2022'], R: 3.6 }); t.trait(`M${x - 3.5} 80.3q3.5 1.5 7 0`, 0.45, OR); }
  t.piece('M22.5 80c7-6 17-7.6 25.5-7.6s18.5 1.6 25.5 7.6c-5 4.4-17 5.8-25.5 5.8s-20.5-1.4-25.5-5.8z', { m: 'soie', c: [mele(c.robe, c.robe3, 0.55), c.robe], R: 6, cerne: 0.75, amp: 1.1,
    alb: q => { q.save(); q.clip(new Path2D('M22 80.5c5 4 17 5.6 26 5.6s21-1.6 26-5.6v8h-52z')); plein(q, 'M20 78h56v10h-56z', mele(c.bande || c.robe2, '#1a0c10', 0.12)); vagues(q, 22, 74, 80.5, 86, mele(OR, c.robe2, 0.15), 0.28); q.restore(); ligne(q, 'M23 80.7c5 4 17 5.5 25 5.5s20-1.5 25-5.5', 0.5, OR); },
    rel: q => { creux(q, 'M36 74q5 5 3 11M60 74q-5 5-3 11M48 73.5v10', 1.1); } });
  cols(t, c); ceinture(t, c);
}

/* ---------- La tête ---------- */
const FACE = 'M24 35.4c0-13.4 10.4-21 24-21s24 7.6 24 21c0 12-10.6 19.2-24 19.2S24 47.4 24 35.4z';
const EL = 38.6, ER = 57.4, EY = 38;
const deux = f => { f(EL, 1); f(ER, -1); };
function tete(t, c, A) {
  A.avant?.(t, c);
  const f = A.face || FACE;
  t.piece(f, { m: A.matiere || 'poil', c: [mele(c.face, '#ffffff', 0.12), c.face, mele(c.face, c.fonce || '#8a6a60', 0.22)], R: 21, force: 0.82, cerne: 0.25, amp: 0.45, centre: [48, 41, 0.95, 1.05], long: 2.6, gros: 0.17, dens: 22, ...A.poil,
    alb: q => { A.marques?.(q, c); for (const x of [31.2, 64.8]) plein(q, ell(x, 45.6, 4.6, 3), '#ee7f8c', 7, c.joue ?? 0.42); }, rel: q => A.relief?.(q, c) });
  A.museau?.(t, c);
  A.dessin?.(t, c);
  A.couronne?.(t, c);
}
// Nez brillant
const truffe = (t, c, d = 'M45.4 42.3c1.3-1.5 3.9-1.5 5.2 0c.6 1.4-1 3-2.6 3s-3.2-1.6-2.6-3z') => { t.piece(d, { m: 'laque', c, R: 1.5, ombre: 0.4, cerne: 0.6 }); t.trait('M48 45.2v1.6', 0.5, ENCRE, { o: 0.8, eff: [0, 0.4] }); };
const moustaches = (t, c, o = 0.8) => t.trait('M38 46.5q-7-2.5-14-2.3M38 48.3q-7 0-13.6 2.2M58 46.5q7-2.5 14-2.3M58 48.3q7 0 13.6 2.2', 0.4, c, { o, eff: [0.05, 0.9] });
const oreilleRonde = (t, c, x, y, r, { dedans = c.oreille, dx = 0.6 } = {}) => {
  t.piece(circ(x, y, r), { c: [c.dos || c.face, mele(c.dos || c.face, '#1c1010', 0.15)], R: r * 0.8, centre: [x + 3, y + 7], long: 2.4, dens: 14, ombre: 0 });
  t.piece(circ(x + dx, y + 1.1, r * 0.58), { m: 'poil', c: dedans, R: r * 0.35, force: -0.7, centre: [x, y + 8], long: 1.8, dens: 14, ombre: 0, cerne: 0.5 });
};

const noir = '#2c2627';
export const ANIMAUX = {
  bao: {
    c: { face: '#f7f1e6', fonce: '#8f8296', patte: '#3a3336', patte2: '#1e191c', dos: '#332c2e', oreille: '#4c4144', iris: ['#2a1208', '#7a3f16', '#d08a3c'], paup: '#2b2526', cil: '#120c0c', trait: '#f6efe2', nez: '#231c1e',
      robe: '#e08f2c', robe2: '#a85a14', robe3: '#f6c063', col: '#8c3b22', ceinture: '#b5281f', bois: '#8a5226', bande: '#8c3b22', motif: 'nuage' },
    marques: q => { for (const [x, a] of [[EL - 0.5, 34], [ER + 0.5, -34]]) { q.save(); q.translate(x, EY - 0.2); q.rotate(a * Math.PI / 180); plein(q, ell(0, 0.3, 6.9, 8.2), noir, 2.5); q.restore(); } },
    relief: q => { bosse(q, ell(48, 46.5, 5, 3), 4, 0.5); },
    museau: (t, c) => { t.piece(ell(48, 46.7, 7.6, 5), { c: '#fbf6ec', R: 5, force: 0.7, centre: [48, 43.5], long: 1.3, dens: 14, ombre: 0.16, cerne: 0.05 }); truffe(t, c.nez); },
    dessin: t => { t.trait('M46.8 15.5q-.6-3.4-3-4.6M48 15.2q.2-3.8 2.2-5.6M49.4 15.4q1.6-2.7 4.2-2.7', 0.8, noir, { o: 0.9, eff: [0.05, 0.9] }); },
    oreille: (t, c) => oreilleRonde(t, c, 28, 17.6, 8.6),
  },
};

// Une robe de soie par animal (Bao garde la sienne, orange) : clair, plein, sombre, col, ceinture, bois du bâton, motif brodé
const robe = (robe3, robe, robe2, col, ceinture, motif, bois = '#8a5226', bande) => ({ robe3, robe, robe2, col, ceinture, motif, bois, bande: bande || robe2 });
const yeuxDe = (a, b, c) => ({ iris: [a, b, c] });
const peau = '#eea3a0', BRUN = '#3a2620';
const base = o => ({ patte: o.face, patte2: mele(o.face, '#5a3a30', 0.2), paup: o.face, cil: '#2a1a16', trait: '#4a3028', nez: '#d8707a', fonce: mele(o.face, '#5a2a20', 0.45), oreille: peau, ...o });
// Museau clair et bombé, poils courts
const museau = (t, c, { x = 48, y = 47.3, rx = 10, ry = 6.4, k = c.museau || '#fff8ec', m = 'poil', joues = true } = {}) => { t.piece(joues ? `M${x} ${y - ry * 0.95}c${rx * 0.5} ${-ry * 0.25} ${rx} ${ry * 0.3} ${rx} ${ry * 0.95}c0 ${ry * 0.7}-${rx * 0.5} ${ry * 1.05}-${rx} ${ry}c-${rx * 0.5} ${ry * 0.05}-${rx}-${ry * 0.3}-${rx}-${ry}c0-${ry * 0.65} ${rx * 0.5}-${ry * 1.2} ${rx}-${ry * 0.95}z` : ell(x, y, rx, ry), { m, c: k, R: ry * 0.95, force: 0.75, centre: [x, y - ry * 0.7], long: 1.4, gros: 0.16, dens: 18, ombre: 0.2, cerne: m === 'poil' ? 0.05 : 0.3 }); t.trait(foi(3, i => `M${x - rx * 0.62 + i * 1.3} ${y + 0.3 + (i % 2) * 1.3}l.1.1`).join('') + foi(3, i => `M${x + rx * 0.62 - i * 1.3} ${y + 0.3 + (i % 2) * 1.3}l.1.1`).join(''), 0.6, BRUN, { o: 0.45, eff: [0, 0] }); };
const narines = (t, y = 43.8, e = 2.9, c = '#5a2a28') => { for (const x of [48 - e, 48 + e]) t.piece(ell(x, y, 1, 0.75), { m: 'laque', c, R: 0.8, force: -0.8, ombre: 0, cerne: 0.4 }); };
// Mèches, crinières, houppes : une suite de tubes de poils
const meches = (t, L, c, o = {}) => { for (const [d, r0, r1, b] of L) { const T = Peintre.tube(d, r0, r1, b); t.piece(T.d, { c, R: r0 * 1.3, sens: T.sens, long: 2.2, gros: 0.16, dens: 15, ombre: 0.4, cerne: 0.25, ...o }); } };
const corne = (t, d, c, r0 = 2.8, r1 = 0.5, anneaux = 0) => { const T = Peintre.tube(d, r0, r1); t.piece(T.d, { m: 'corne', c, R: r0 * 1.05, ombre: 0.2, cerne: 0.75, amp: 0.5, rel: anneaux ? q => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const L = p.getTotalLength(); for (let i = 1; i <= anneaux; i++) { const a = p.getPointAtLength(L * i / (anneaux + 1.5)), b = p.getPointAtLength(L * i / (anneaux + 1.5) + 0.1), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, u = -(b.y - a.y) / l * 3, v = (b.x - a.x) / l * 3; creux(q, `M${a.x - u} ${a.y - v}L${a.x + u} ${a.y + v}`, 0.55, 0.9); } } : undefined }); };
// deux fois : tel quel et en miroir (sur la pièce, ou sur le calque de couleur d'une pièce)
const deuxFois = (t, f) => { f(); t.miroir(f); }, deuxFoisQ = (q, f) => { f(); q.save(); q.translate(96, 0); q.scale(-1, 1); f(); q.restore(); };
const queue = (t, c, d, r0, r1, o = {}) => { const T = Peintre.tube(d, r0, r1, o.bosse); t.piece(T.d, { c: c.queue || c.dos || c.face, R: Math.max(r0, r1) * 1.2, sens: T.sens, long: 2.2, gros: 0.17, dens: 16, ombre: 0, ...o }); };
// Oreille pointue ou longue : pavillon de fourrure, creux rose
const oreille = (t, c, d, creuxD, o = {}) => { t.piece(d, { c: c.dos || c.face, R: 4, ombre: 0, long: 1.9, dens: 16, cerne: 0.3, ...o }); if (creuxD) t.piece(creuxD, { m: 'poil', c: c.oreille, R: 2, force: -0.6, ombre: 0, long: 1.3, dens: 14, cerne: 0.4, ...o }); };
// Écailles en tuiles, avec leur relief (dragon, serpent)
const tuiles = (e, y0 = 0, y1 = 100) => { let d = ''; for (let y = y0, r = 0; y < y1; y += e * 0.8, r++) for (let x = -(r % 2) * e / 2; x < 98; x += e) d += `M${x} ${y}q${e / 2} ${e * 1.15} ${e} 0`; return d; };
const ecailles = (q, e, c, o = 0.55) => ligne(q, tuiles(e), 0.24, c, 0, o);
const ecRel = e => q => { ligne(q, tuiles(e), 0.4, '#000', 1.5, 0.7); let d = ''; for (let y = 0, r = 0; y < 100; y += e * 0.8, r++) for (let x = -(r % 2) * e / 2; x < 98; x += e) d += ell(x + e / 2, y - e * 0.05, e * 0.3, e * 0.3); plein(q, d, '#fff', 4, 0.4); };
const RUFFS = 'M24 34.4c0-12.8 10.4-20.2 24-20.2s24 7.4 24 20.2c1.6 2.6 1.9 5.8-.3 8c.2 3-1.9 5-4.3 5.7c-4.7 4.5-12 6.5-19.4 6.5s-14.7-2-19.4-6.5c-2.4-.7-4.5-2.7-4.3-5.7c-2.2-2.2-1.9-5.4-.3-8z';
Object.assign(ANIMAUX, {
  rat: {
    c: base({ face: '#b7aba4', dos: '#a4978f', oreille: '#f2a6ae', nez: '#ea7f90', queue: '#e9a3a2', museau: '#f6f0e8', ...yeuxDe('#1c0f0c', '#5a3420', '#b07a4a'), ...robe('#c08a5a', '#8b5a38', '#54321f', '#f2dfba', '#a8323a', 'sapeque') }),
    marques: (q, c) => { plein(q, ell(48, 24, 5, 9), mele(c.face, '#4a3a38', 0.35), 14, 0.7); },
    museau: (t, c) => { museau(t, c, { rx: 9, ry: 6 }); truffe(t, c.nez, 'M45.8 42c1.2-1.4 3.2-1.4 4.4 0c.5 1.3-.9 2.6-2.2 2.6s-2.7-1.3-2.2-2.6z'); },
    dessin: (t, c) => { moustaches(t, '#5a4a48'); meches(t, [['M45 16q-1-4-4.5-5', 1.3, 0.2], ['M48 15.5q.4-4.5 3-6.5', 1.4, 0.2], ['M50 16q2-3 5.5-3.2', 1.2, 0.2]], c.face); },
    bouche: (t, c, n) => { BOUCHES[n](t); if (n === 'neutre' || n === 'sourire' || n === 'coin') for (const x of [46.9, 48.2]) t.piece(`M${x} 48h1.2v2.3q-.6.5-1.2 0z`, { m: 'laque', c: '#fffaf0', R: 0.6, ombre: 0.2, cerne: 0.6 }); },
    oreille: (t, c) => oreilleRonde(t, c, 23.8, 19.5, 10.4),
    queue: (t, c) => { const d = 'M62 84c10 2 20-1 22-8s-6-9-5-15'; queue(t, c, d, 1.7, 0.5, { m: 'peau', amp: 0.4, rel: q => { creux(q, foi(30, i => `M${62 + i} 58v30`).join(''), 0.25, 0.4); } }); },
  },
  boeuf: {
    c: base({ face: '#a8714a', dos: '#8f5c3a', oreille: '#eab0a0', museau: '#f0bda8', corne: ['#6a5238', '#d9c49a', '#f8efd8'], houppe: '#e6bf83', queue: '#8f5c3a', ...yeuxDe('#1f0e08', '#6a3a1c', '#c08048'), ...robe('#9cc08a', '#5b8a56', '#35583a', '#ead9a4', '#8c3422', 'nuage') }),
    marques: (q, c) => { plein(q, ell(48, 30, 4, 12), mele(c.face, '#ffffff', 0.55), 14, 0.6); },
    avant: (t, c) => deuxFois(t, () => corne(t, 'M34 19c-6-.5-11-4.5-11.5-13', c.corne, 3, 0.5, 4)),
    museau: (t, c) => { museau(t, c, { m: 'peau', y: 47.8, rx: 11.5, ry: 7.2, joues: false }); narines(t, 44.2, 3.8); },
    dessin: (t, c) => meches(t, [['M42 14q-3 4-3.5 9.5', 2, 0.3], ['M54 14q3 4 3.5 9.5', 2, 0.3], ['M45 13q-1 6 0 12', 2.2, 0.3], ['M51 13q1 6 0 12', 2.2, 0.3], ['M48 12.5q0 7 .4 14', 2.3, 0.3]], c.houppe),
    oreille: (t, c) => oreille(t, c, 'M31 27c-6-3-13-1.5-15.5 3.5c3.5 4.6 10 4.9 14.7 2z', 'M28.5 28.2c-4-1.5-8-.7-10 2.2c3 2.2 6.5 2.2 9.7.5z', { centre: [36, 28] }),
    queue: (t, c) => { queue(t, c, 'M64 82c10 0 16-5 17-14', 1.8, 1.3); meches(t, [['M80.5 70q-3-5 0-11', 2.2, 0.3, 0.6], ['M81 70q3-5 2-11', 2.2, 0.3, 0.6]], c.houppe); },
  },
  tigre: {
    c: base({ face: '#f39a34', dos: '#e8862a', oreille: '#fff0d8', patte: '#f0a850', museau: '#fff9ee', raie: '#3a2018', nez: '#d8707a', queue: '#ef9430', ...yeuxDe('#3a1c04', '#b87410', '#f8c840'), ...robe('#ef6a5a', '#c2302a', '#7e1a1c', '#f0bf4c', '#2e2a30', 'flamme') }),
    face: RUFFS,
    marques: (q, c) => { for (const x of [EL, ER]) plein(q, ell(x, 31.5, 5, 3.5), '#fff6e4', 8, 0.95); plein(q, 'M20 42q6 12 28 13q22-1 28-13l2 16h-60z', '#fff6e4', 16, 0.95); const r = (d, w) => ligne(q, d, w, c.raie, 1.5, 0.95);
      r('M48 14v3', 2.2); r('M41.5 19.2q6.5 1.5 13 0M42.5 23q5.5 1.3 11 0M41 27q7 1.6 14 0M48 18v9', 1.7); r('M35 16.5q.5 3.5 3 5.5M61 16.5q-.5 3.5-3 5.5', 1.8); deuxFoisQ(q, () => r('M24 27q4 .5 7 3.5M22.5 33.5q4.5-.3 8 1.5M22.5 41q4 1.5 8 .5M25 47q3.5 0 6.5-1.8', 2)); },
    museau: (t, c) => { museau(t, c); truffe(t, c.nez, 'M44.8 41.8c1.6-1.2 4.8-1.2 6.4 0c.4 1.6-1.8 3.4-3.2 3.4s-3.6-1.8-3.2-3.4z'); },
    dessin: t => moustaches(t, '#8a7a70', 0.9),
    oreille: (t, c) => { oreilleRonde(t, c, 28.6, 18, 8.4, { dx: 1 }); t.trait('M21.5 14.5q2.5-5 8-5.3', 2, c.raie, { o: 0.75, eff: [0.4, 0.4], atop: true }); },
    queue: (t, c) => queue(t, c, 'M62 83c13 3 22-2 20-11s-7-9-3-16', 2.5, 2.3, { alb: q => { for (const d of ['M70 80l1 8', 'M76 78l3 8', 'M78 74l8 3', 'M77 69l9-1', 'M73 65l8-3']) ligne(q, d, 1.9, c.raie, 1); plein(q, circ(79, 56, 3.6), c.raie, 1); } }),
  },
  lapin: {
    c: base({ face: '#fbf6ef', dos: '#f7f0e6', fonce: '#b8a4a8', oreille: '#f5a9b6', nez: '#ee7f94', cil: '#3a2430', ...yeuxDe('#2a0f1c', '#8a3a58', '#e08aa4'), ...robe('#dcc8f4', '#a784d0', '#6e4d98', '#fff6ec', '#d8487e', 'fleur') }),
    museau: (t, c) => { museau(t, c, { rx: 9, ry: 5.8, k: '#ffffff' }); truffe(t, c.nez, 'M46 42.2c1.1-1.1 2.9-1.1 4 0c.4 1.1-1 2.3-2 2.3s-2.4-1.2-2-2.3z'); },
    dessin: (t, c) => { moustaches(t, '#b09aa0', 0.85); meches(t, [['M45 16.5q-2.5-3-5.5-2.5', 1.5, 0.2], ['M47.5 15.5q-.5-4 1.5-6', 1.6, 0.2], ['M50.5 16.5q2-3 5-2.5', 1.4, 0.2]], c.face); },
    bouche: (t, c, n) => ANIMAUX.rat.bouche(t, c, n),
    oreille: (t, c) => oreille(t, c, 'M29.5 27c-6-8.5-8.5-20-5-25c5.5-2.2 11 8 12 22.5z', 'M30.5 23c-4-6.5-5.5-14.5-3.5-18.5c3.5.5 6.3 8 6.9 17z', { centre: [34, 34] }),
    queue: (t, c) => t.piece(circ(77, 77, 5.6), { c: '#ffffff', R: 6, centre: [75, 78], long: 2.8, dens: 18, ombre: 0, cerne: 0.1 }),
  },
  dragon: {
    c: base({ ecaille: 1, face: '#84d3ac', dos: '#58b08c', patte: '#7ccba8', patte2: '#3f9274', museau: '#d9efd0', fonce: '#1f6a5a', trait: '#1f4a3c', cil: '#123028', corne: ['#8a5a14', '#e8b23c', '#fff0b8'], crin: ['#f7cf5a', '#e07f2a'], oreille: '#bfe6cf', paup: '#5fb48e', queue: '#5cb48e', ...yeuxDe('#4a1c00', '#d07a10', '#ffd75a'), ...robe('#66c6bc', '#218a84', '#0f5458', '#f0c04c', '#c8372a', 'vague') }),
    matiere: 'ecaille', force: 0.9,
    marques: (q, c) => { ecailles(q, 3, mele(c.face, '#0c4038', 0.5), 0.5); plein(q, ell(48, 40, 17, 13), mele(c.face, '#fffbe0', 0.5), 26, 0.95); plein(q, ell(48, 19, 9, 5), OR, 14, 0.45); },
    relief: q => { ecRel(3)(q); bosse(q, 'M33 31q5-4 10-1M63 31q-5-4-10-1', 2.5, 0.9); },
    avant: (t, c) => { deuxFois(t, () => { corne(t, 'M36 18c-1-6-4-9-9-13', c.corne, 2.1, 0.6, 3); corne(t, 'M32.5 10.5c-4 .4-7-.6-9-3', c.corne, 1.3, 0.4); }); meches(t, [['M43 18q-3-6-1-12', 2.4, 0.2, 0.5], ['M53 18q3-6 1-12', 2.4, 0.2, 0.5], ['M48 18q-2-7 .5-14', 2.8, 0.2, 0.6]], c.crin); },
    museau: (t, c) => { museau(t, c, { m: 'ecaille', y: 47.5, rx: 11, ry: 7, joues: false }); for (const x of [45, 51]) t.piece(ell(x, 42.8, 2.4, 1.9), { m: 'ecaille', c: mele(c.museau, c.face, 0.4), R: 1.9, ombre: 0.25, cerne: 0.4 }); narines(t, 43, 3, '#1f4a3c'); },
    dessin: (t, c) => { deuxFois(t, () => { const T = Peintre.tube('M39 45c-6-1-11 1-14 6c-1.5 3-5 4-7.5 2', 0.85, 0.25); t.piece(T.d, { m: 'or', c: OR, R: 0.9, ombre: 0.4, cerne: 0.5 }); }); t.piece(circ(48, 22, 2.6), { m: 'or', c: OR, R: 1.2, ombre: 0.4 }); t.piece(circ(48, 22, 1.8), { m: 'jade', c: c.gemme || '#e0503c', R: 1.7, ombre: 0.1 }); },
    oreille: (t, c) => { meches(t, [['M28 40q-9-1-13-6', 2.8, 0.2, 0.6], ['M28 34q-8-4-11-10.5', 2.8, 0.2, 0.6], ['M29 45q-8 2.5-14 0', 2.6, 0.2, 0.6], ['M31 49q-6 4.5-12 4', 2.4, 0.2, 0.4]], c.crin, { ombre: 0.35 }); t.piece('M30 27c-4-4-9-5.5-12.5-4.5c.5 5 5 9.5 11 10z', { m: 'ecaille', c: c.dos, R: 3, ombre: 0.4 }); t.piece('M28 27.5c-3-2.2-6-3.2-8.5-3c1.2 3 4.3 5.5 8 6.2z', { m: 'peau', c: c.oreille, R: 2, force: -0.6, ombre: 0 }); },
    queue: (t, c) => { queue(t, c, 'M62 83c12 4 23 0 21-10s-9-7-6-14', 3.2, 1.5, { m: 'ecaille', alb: q => ecailles(q, 2.3, mele(c.queue, '#0c4038', 0.6), 0.6), rel: ecRel(2.3), amp: 0.5 }); meches(t, [['M77 60q-6-1-8-6', 1.7, 0.2, 0.7], ['M77.5 60q-1-5 1-9', 1.8, 0.2, 0.7], ['M78 60q5-1 8.5-6', 1.7, 0.2, 0.7]], c.crin); },
  },
  serpent: {
    c: base({ ecaille: 1, face: '#a9d96e', dos: '#74ad48', patte: '#a5d272', patte2: '#5a9440', museau: '#eef6cf', fonce: '#2f6a34', raie: '#2f7a48', trait: '#2f4a1c', cil: '#1c3010', paup: '#86bc54', queue: '#86bc54', fente: 1, ...yeuxDe('#5a2a00', '#d89a18', '#fff080'), ...robe('#e6d680', '#b09a34', '#6e5c1c', '#fbf0c0', '#2f6e46', 'fleur') }),
    matiere: 'ecaille', face: 'M22.5 36.4c0-14 11-22 25.5-22s25.5 8 25.5 22c0 11.8-11.5 18.2-25.5 18.2s-25.5-6.4-25.5-18.2z',
    avant: (t, c) => t.piece('M48 60c-14 0-26-5-30.5-15c-3-8 .5-18.5 8-22.5c4.5-7 12.5-10 22.5-10s18 3 22.5 10c7.5 4 11 14.5 8 22.5c-4.5 10-16.5 15-30.5 15z', { m: 'ecaille', c: [c.dos, mele(c.dos, c.raie, 0.4)], R: 7, ombre: 0, cerne: 0.7, amp: 0.4, alb: q => { ecailles(q, 2.8, c.raie, 0.6); deuxFoisQ(q, () => { ligne(q, 'M22.5 24q-3.5 12 5 23', 1.6, mele(c.museau, OR, 0.3), 1, 0.9); }); }, rel: ecRel(2.8) }),
    marques: (q, c) => { ecailles(q, 2.7, mele(c.face, c.raie, 0.6), 0.45); plein(q, ell(48, 42, 18, 10), c.museau, 26, 0.7); for (const [x, y, k] of [[48, 21, 1.3], [38.5, 25, 0.8], [57.5, 25, 0.8], [28, 34, 0.8], [68, 34, 0.8]]) { plein(q, `M${x} ${y - 4.5 * k}l${3.4 * k} ${4.5 * k}l${-3.4 * k} ${4.5 * k}l${-3.4 * k} ${-4.5 * k}z`, c.raie, 1.5, 0.9); ligne(q, `M${x} ${y - 4.5 * k}l${3.4 * k} ${4.5 * k}l${-3.4 * k} ${4.5 * k}l${-3.4 * k} ${-4.5 * k}z`, 0.35, OR, 0, 0.9); } plein(q, 'M24 46q10 4 24 4t24-4l-4 12h-40z', c.museau, 8, 0.9); },
    relief: ecRel(2.7),
    museau: (t, c) => { museau(t, c, { m: 'ecaille', y: 47.6, rx: 10, ry: 5.8, joues: false }); narines(t, 44, 2.5, '#2f4a1c'); },
    bouche: (t, c, n) => { if (n === 'sourire' || n === 'coin' || n === 'neutre') { const T = Peintre.tube('M48 48.5v3.6', 0.5, 0.45); t.piece(T.d, { m: 'laque', c: '#e0433a', R: 0.5 }); t.trait('M48 51.8q-.4 1.6-2 2.3M48 51.8q.4 1.6 2 2.3', 0.7, '#e0433a', { eff: [0, 0.7] }); } BOUCHES[n](t); },
    queue: (t, c) => { queue(t, c, 'M60 84c14 5 26 1 25-7s-13-7-12-13s8-5 8-10', 3.6, 0.6, { m: 'ecaille', alb: q => { ecailles(q, 2.2, c.raie, 0.6); for (const [x, y] of [[70, 86], [79, 83], [82, 76], [77, 71], [73, 65]]) plein(q, `M${x} ${y - 2}l1.5 2l-1.5 2l-1.5-2z`, c.raie, 0.5); }, rel: ecRel(2.2), amp: 0.5 }); },
  },
  cheval: {
    c: base({ face: '#c27a45', dos: '#ad6838', oreille: '#eec0a0', museau: '#f3d9bc', crin: ['#5a3420', '#2c1810'], queue: ['#5a3420', '#2c1810'], ...yeuxDe('#1c0c06', '#5e3014', '#b87840'), ...robe('#7f97d4', '#39528f', '#1f2f60', '#f6efe0', '#c88a2a', 'nuage') }),
    marques: q => { plein(q, 'M48 20c3 0 4 3 3.5 8s1 10 2.5 14h-12c1.5-4 3-9 2.5-14s.5-8 3.5-8z', '#fffaf0', 3); },
    avant: (t, c) => meches(t, [['M44 18q-6-7-13-7', 3, 0.3, 0.8], ['M52 18q6-7 13-7', 3, 0.3, 0.8], ['M48 18q-1-7 2-13', 3.2, 0.3, 0.8]], c.crin),
    museau: (t, c) => { museau(t, c, { y: 48, rx: 10, ry: 7, joues: false }); narines(t, 44.6, 3.3, '#6a3a2c'); },
    dessin: (t, c) => meches(t, [['M44 13.5q-6 3-9 10', 2.2, 0.2, 0.6], ['M46 13q-4 5-5 13', 2.3, 0.2, 0.6], ['M49 13q-1 6 1 14', 2.4, 0.2, 0.6], ['M51 13.5q3 4 5.5 10.5', 2.2, 0.2, 0.6]], c.crin),
    oreille: (t, c) => { meches(t, [['M27 27q-8 6-8 15', 2.6, 0.2, 0.8], ['M26 32q-6 6-5 14', 2.4, 0.2, 0.7]], c.crin); oreille(t, c, 'M36 18.5c-3-7-7.5-12-12-14c-2.5 6-1 14.5 4 19.5z', 'M32.5 17.5c-2-4.3-4.5-7.5-7-9.2c-1 4.2.2 9.3 3.2 12.7z', { centre: [36, 28] }); },
    queue: (t, c) => meches(t, [['M63 80q14-10 20 0q3 6-2 11', 3, 0.3, 1.5], ['M63 80q13-6 17 2q2 5-3 9', 2.6, 0.3, 1.2], ['M63 80q15-14 24-4q3 5 1 10', 2.2, 0.3, 1]], c.queue, { ombre: 0.3 }),
  },
  chevre: {
    c: base({ face: '#f6ecdb', dos: '#eadbc4', fonce: '#a58a72', oreille: '#f3b6b0', museau: '#fffaf2', nez: '#e08a88', corne: ['#6e5a42', '#b89a70', '#e6d4ae'], ...yeuxDe('#2a1604', '#9a6a1c', '#ecc460'), ...robe('#b7dcf0', '#6aa8cf', '#38719a', '#fff9ee', '#d9a83c', 'nuage') }),
    avant: (t, c) => deuxFois(t, () => corne(t, 'M37 18c-3-8-9-12-15.5-9.5c-4 2-3.5 7-.5 8.5', c.corne, 2.9, 0.6, 7)),
    museau: (t, c) => { museau(t, c, { rx: 9, ry: 6.2 }); truffe(t, c.nez, 'M45.6 42c1.3-1.2 3.5-1.2 4.8 0c.3 1.4-1.2 2.8-2.4 2.8s-2.7-1.4-2.4-2.8z'); meches(t, [['M46 53.5q-1 4 .5 8', 1.8, 0.2, 0.4], ['M50 53.5q1 4-.5 8', 1.8, 0.2, 0.4], ['M48 53.5q0 5 0 9.5', 2, 0.2, 0.5]], '#fffaf0'); },
    dessin: (t, c) => { for (const [x, y, r] of [[37, 17.5, 3.8], [59, 17.5, 3.8], [42.5, 14.5, 4.2], [53.5, 14.5, 4.2], [48, 13.5, 4.6], [45, 18.5, 3.6], [51, 18.5, 3.6]]) t.piece(circ(x, y, r), { c: ['#ffffff', c.face], R: r, sens: (u, v) => [-(v - y) + (u - x) * 0.5, (u - x) + (v - y) * 0.5], long: 2.2, dens: 20, ombre: 0.32, cerne: 0.15 }); },
    oreille: (t, c) => oreille(t, c, 'M29.5 27.5c-6-1.5-12 1-15 6.5c4.5 3.5 11 3 15-.5z', 'M27 29c-3.7-.6-7.5.8-9.8 3.7c3.2 1.5 7 1 9.8-.9z', { centre: [36, 27] }),
    queue: (t, c) => meches(t, [['M66 80q7-1 10-8', 2.6, 0.3, 1], ['M66 80q9 1 13-5', 2.4, 0.3, 1]], c.face),
  },
  singe: {
    c: base({ face: '#a8693c', dos: '#95592f', patte: '#8a5230', oreille: '#f2c6a0', peau: '#f8d9b8', paup: '#f2cba6', museau: '#fbe6cc', queue: '#95592f', ...yeuxDe('#1e0d06', '#6a3a18', '#c88a48'), ...robe('#d683b8', '#97386f', '#5c1b45', '#f4cf60', '#d0382c', 'peche') }),
    marques: () => {}, joue: 0,
    museau: (t, c) => { t.piece('M48 26.5c3-3.8 8-5.5 12.5-3.5c6 2.7 8.5 9.5 7 16.5c-1.8 8.5-10 14-19.5 14s-17.7-5.5-19.5-14c-1.5-7 1-13.8 7-16.5c4.5-2 9.5-.3 12.5 3.5z', { m: 'peau', c: [mele(c.peau, '#ffffff', 0.15), c.peau], R: 12, force: 0.6, ombre: 0.35, cerne: 0.25, alb: q => { for (const x of [33, 63]) plein(q, ell(x, 45.5, 4.2, 2.8), '#ee7f7c', 7, 0.5); } }); t.piece(ell(48, 47.8, 9, 5.8), { m: 'peau', c: c.museau, R: 5.5, force: 0.6, ombre: 0.14, cerne: 0.1 }); narines(t, 43.6, 1.7, '#7a4030'); },
    dessin: (t, c) => meches(t, [['M46 16q-4-3-3.5-7.5', 1.9, 0.2, 0.5], ['M48 15q-1-5 1.5-9', 2, 0.2, 0.5], ['M50.5 16q3-3 6-4.5', 1.8, 0.2, 0.5]], c.face),
    oreille: (t, c) => { t.piece(circ(20.6, 36, 7.8), { c: c.dos, R: 6, centre: [27, 37], ombre: 0, long: 2, dens: 15 }); t.piece(circ(21, 36.2, 5.3), { m: 'peau', c: c.oreille, R: 3, force: -0.6, ombre: 0.2, cerne: 0.5 }); },
    queue: (t, c) => queue(t, c, 'M61 83c16 5 27-4 24-15s-14-9-13-2s8 6 8 1', 2, 1.6),
  },
  coq: {
    c: base({ face: '#fdf3dc', dos: '#fdf3dc', fonce: '#c79a5a', patte: '#f7e3b8', patte2: '#d9b87a', crete: ['#f0503c', '#b81e22'], bec: ['#ffcf4c', '#e08a1c'], ...yeuxDe('#3a1204', '#b8541a', '#ffb03c'), ...robe('#ffe48a', '#ecb52a', '#b07a14', '#cf3427', '#7a281c', 'plume') }),
    matiere: 'plume', poil: { long: 3, gros: 0.42, dens: 8 }, joue: 0.35,
    avant: (t, c) => t.piece('M37 19c-3-4.5-2-9.5 2-11c1-4.5 5.5-6.5 9-3.8c3-3.2 8-2.2 9 1.8c4 .6 5.5 5.5 3 9.5c-.8 2-2 3-3 3.5z', { m: 'peau', c: c.crete, R: 3.5, ombre: 0, cerne: 0.8, amp: 0.7, rel: q => creux(q, 'M41 9q1 4 2.5 8M48.3 5q0 6 0 11M56 7q-1.5 5-3 10', 0.7) }),
    museau: (t, c) => { for (const x of [EL, ER]) t.voile(ell(x, 38, 6.5, 7), '#ee6a50', 0.35, 0.9); for (const x of [45.7, 50.3]) t.piece(`M${x} 50c-2.4 1.5-3 6.5 0 9c3-2.5 2.4-7.5 0-9z`, { m: 'peau', c: c.crete, R: 2, cerne: 0.7 }); },
    bouche: (t, c, n) => { const o = ['baille', 'rire', 'joie', 'rond', 'ondule'].includes(n); if (o) { gueule(t, 'M44.6 46.6q3.4 1 6.8 0l-1 5.4q-2.4 1.4-4.8 0z', ell(48, 51, 1.5, 1.3)); t.piece('M45 50.4q3 2 6 0q-.7 4.2-3 4.2s-2.7-1.7-3-4.2z', { m: 'corne', c: c.bec, R: 1.5, cerne: 0.7 }); } else t.piece('M44.7 47q3.3 1.2 6.6 0q-.6 3.6-3.3 3.6s-3-1.6-3.3-3.6z', { m: 'corne', c: mele(c.bec[1], '#8a4a10', 0.25), R: 1.5, cerne: 0.7 }); t.piece('M43.2 45.8c.6-2.8 2.8-3.1 4.8-3.1s4.2.3 4.8 3.1c-1 1.5-2.9 1.7-4.8 3.4c-1.9-1.7-3.8-1.9-4.8-3.4z', { m: 'corne', c: c.bec, R: 2.6, cerne: 0.6, ombre: 0.45 }); t.trait('M46.3 44.7l.5.4M49.7 44.7l-.5.4', 0.5, '#8a4a10'); },
    queue: (t, c) => [['M62 84c14-2 24-12 22-28', '#1f6a5a'], ['M62 84c16 0 27-9 28-22', '#c8372a'], ['M62 84c10-4 16-15 13-28', '#e6a02a'], ['M62 84c16 3 26-1 30-11', '#1f5a80'], ['M62 84c8-5 9-14 5-24', '#f3d9a0']].forEach(([d, k], i) => { const T = Peintre.tube(d, 1.6, 0.7, 2.2); t.piece(T.d, { m: 'plume', c: (c.plumes || [])[i] ? [mele(c.plumes[i], '#ffffff', 0.25), c.plumes[i]] : [mele(k, '#ffffff', 0.25), k], R: 3, sens: T.sens, long: 2.6, gros: 0.3, dens: 9, ombre: 0.45, cerne: 0.5 }); t.trait(d, 0.45, mele(k, '#fff3c8', 0.6), { o: 0.8 }); }),
  },
  chien: {
    c: base({ face: '#e2ac68', dos: '#8a5230', oreille: '#7a4526', patte: '#e8bb80', museau: '#fffaf0', nez: '#2c2022', queue: '#dca05a', ...yeuxDe('#1c0d06', '#6a3c1a', '#c08a50'), ...robe('#98a4bc', '#56607a', '#2f3650', '#e6c464', '#bd3a2c', 'etoile') }),
    marques: (q, c) => { plein(q, 'M48 16c3.5 5 3 14 4 22l12 8q-4 9-16 9t-16-9l12-8c1-8 .5-17 4-22z', '#fffaf0', 7, 0.95); if (c.tache !== null) plein(q, ell(58.5, 35.5, 7.5, 8.5), c.tache || '#8a5230', 5, 0.9); },
    museau: (t, c) => { museau(t, c, { rx: 9.5, ry: 6.4 }); truffe(t, c.nez, 'M43.9 41.6c2.2-1.5 6-1.5 8.2 0c.7 1.7-2 4-4.1 4s-4.8-2.3-4.1-4z'); },
    dessin: (t, c) => meches(t, [['M46 16q-3-2.5-6.5-1.5', 1.5, 0.2], ['M48.5 15q0-3.5 3-5', 1.6, 0.2]], c.face),
    oreille: (t, c) => oreille(t, c, 'M33 17.5c-8-3.5-15 2-17 11.5c-1.5 8-.5 14 3 17c5-.5 9-7 10-15z', null, { sens: () => [-0.35, 1], long: 2.8, R: 5 }),
    queue: (t, c) => queue(t, c, 'M63 82c10 0 17-5 16-13s-9-7-8-1', 3, 1.2, { bosse: 1.3, long: 3 }),
  },
  cochon: {
    c: base({ face: '#fbbab6', dos: '#f4a3a2', patte: '#f7aeac', oreille: '#ee8a90', nez: '#ee8a90', fonce: '#c25a6a', queue: '#f29c9c', ...yeuxDe('#2a0c14', '#7a3440', '#d88a90'), ...robe('#ee8c96', '#c64a5e', '#852438', '#fbe2c4', '#e0a83c', 'sapeque') }),
    poil: { long: 1.5, dens: 17, gros: 0.15 }, face: 'M22.5 36c0-13.6 11-21.6 25.5-21.6s25.5 8 25.5 21.6c0 12-11.5 18.8-25.5 18.8s-25.5-6.8-25.5-18.8z',
    museau: (t, c) => { t.piece(ell(48, 43.7, 7.2, 5), { m: 'peau', c: [mele(c.nez, '#ffffff', 0.2), c.nez], R: 2.3, ombre: 0.4, cerne: 0.45 }); for (const x of [45.5, 50.5]) t.piece(ell(x, 43.9, 1.1, 1.6), { m: 'laque', c: '#8a3444', R: 0.8, force: -0.8, ombre: 0, cerne: 0.4 }); },
    bouche: (t, c, n) => t.dans(q => q.translate(0, 2), () => BOUCHES[n](t)),
    dessin: (t, c) => meches(t, [['M47 16q-2-3-1-6', 1.4, 0.2], ['M49 16q2-3 4.5-3.5', 1.3, 0.2]], mele(c.face, '#ffffff', 0.2)),
    oreille: (t, c) => { oreille(t, c, 'M36.5 18c-3-7-9.5-11.5-15-11c-1.5 6.5 1 14.5 7 19z', 'M32.5 17.5c-2-4-5-7-8.5-7.7c-.3 4 1.5 9 5 12.2z', { centre: [36, 28] }); t.piece('M21.5 7c3.5 1.5 6 5 6.5 9.5c-3.5-1-6.5-4-7.5-7.5z', { c: c.dos, R: 2, long: 1.2, dens: 14, centre: [30, 6] }); },
    queue: (t, c) => queue(t, c, 'M64 81c6 1 9-2 9-6s-6-4-6 0s8 6 13 2s4-9 1-11', 1.6, 0.6, { long: 1.2 }),
  },
});

export const LEGENDES = {};

/* ---------- Les 12 skins légendaires : autre pelage, robe de fête, couronne, décor derrière (aura) et devant (étincelles) ---------- */
const lueur = (t, c, y = 48, r = 47, o = 0.6) => { const { g } = t, G = g.createRadialGradient(48, y, 2, 48, y, r); G.addColorStop(0, css(c, o)); G.addColorStop(0.55, css(c, o * 0.55)); G.addColorStop(1, css(c, 0)); g.fillStyle = G; g.fillRect(0, 0, 96, 96); };
const astre = (t, x, y, r, c, taches = []) => { t.voile(circ(x, y, r * 1.08), c[0], 0.6, 2.5, false); t.piece(circ(x, y, r), { m: 'jade', c, R: r * 0.5, force: 0.35, ombre: 0, cerne: 0.2, alb: q => { for (const [a, b, e] of taches) plein(q, circ(a, b, e), mele(c[1], '#a07a3a', 0.35), 8, 0.55); } }); };
// Nuage de bon augure (祥云) : volutes bombées, cernées d'or
const nuee = (t, x, y, e, c, or = OR) => t.dans(q => { q.translate(Math.max(14.6 * e, Math.min(96 - 12.6 * e, x)), y); q.scale(e, e); }, () => { t.piece('M-10 3c-3.5 0-4-4.5-.5-5c-.5-3.5 3.5-5 5.5-3c1.5-4 7.5-4 8.5.2c3-1.7 6 .8 5 3.6c3 .4 2.8 4.2-.5 4.2z', { m: 'papier', c: ['#ffffff', c], R: 3.2, ombre: 0.25, cerne: 0.35 }); t.trait('M-10 3c-3.5 0-4-4.5-.5-5c-.5-3.5 3.5-5 5.5-3c1.5-4 7.5-4 8.5.2c3-1.7 6 .8 5 3.6c3 .4 2.8 4.2-.5 4.2M-7.5.8c-1.3-.2-1.3-1.9 0-1.9M-2 1c-2.2 0-2.2-3.6.3-3.6c1.6 0 1.9 2 .5 2.2M4.5 1c-1.7 0-1.7-2.7.2-2.7c1.3 0 1.4 1.5.4 1.7', 0.5, or, { eff: [0.05, 0.2], o: 0.9 }); });
const etoile = (t, x, y, r, c = '#f6d56a') => t.dans(q => { q.translate(x, y); q.scale(r / 3.5, r / 3.5); }, () => { t.voile(circ(0, 0, 3), c, 0.5, 0.8, false); t.piece('M0-3.5q.6 2.9 3.5 3.5q-2.9.6-3.5 3.5q-.6-2.9-3.5-3.5q2.9-.6 3.5-3.5z', { m: 'or', c, R: 1.6, ombre: 0, cerne: 0.3 }); });
const etoilesDe = (t, L, c) => { for (const [x, y, r] of L) etoile(t, x, y, r, c); };
const petales = (t, x, y, r, c, coeur = '#f6d56a') => { for (let i = 0; i < 5; i++) t.dans(q => { q.translate(x, y); q.rotate(i * 1.2566); }, () => t.piece(`M0 0c${-r * 0.9}-${r * 0.5}-${r * 0.7}-${r * 1.5} 0-${r * 1.5}s${r * 0.9} ${r} 0 ${r * 1.5}z`, { m: 'papier', c: [mele(c, '#ffffff', 0.55), c], R: r * 0.6, ombre: 0.3, cerne: 0.5 })); t.piece(circ(x, y, r * 0.35), { m: 'or', c: coeur, R: r * 0.3, ombre: 0.3 }); };
const sapeque = (t, x, y, r) => { t.piece(`${circ(x, y, r)}M${x - r * 0.3} ${y - r * 0.3}v${r * 0.6}h${r * 0.6}v${-r * 0.6}z`, { m: 'or', c: OR, R: r * 0.35, ombre: 0.35, cerne: 0.8 }); t.trait(circ(x, y, r * 0.72), 0.3, OR2, { eff: [0, 0] }); };
const flamme = (t, x, y, e, a = 0) => t.dans(q => { q.translate(x, y); q.rotate(a); q.scale(e, e); }, () => { for (const [k, c] of [[1, ['#f0502a', '#c8281e']], [0.66, ['#ffa53c', '#f0702a']], [0.36, ['#fff3b0', '#ffd45a']]]) t.piece(`M0 ${2 * k}c${-6 * k}-1 ${-6 * k}-${8 * k} ${-2 * k}-${11 * k}c0 ${3 * k} ${1.5 * k} ${3.5 * k} ${2.2 * k} ${3.5 * k}c-${k}-${4 * k} ${0.5 * k}-${7 * k} ${3 * k}-${9 * k}c0 ${4 * k} ${3.5 * k} ${6 * k} ${3 * k} ${11 * k}c-.3 ${3.5 * k}-${3 * k} ${5.5 * k}-${6.2 * k} ${5.5 * k}z`, { m: 'jade', c, R: 3 * k, ombre: 0, cerne: 0.2 }); });
const orne = (t, d, c = OR, r = 1.2) => t.piece(d, { m: 'or', c, R: r, ombre: 0.45, cerne: 0.7 });
const gemme = (t, x, y, r, c) => { orne(t, circ(x, y, r * 1.45)); t.piece(circ(x, y, r), { m: 'jade', c, R: r, ombre: 0.2, cerne: 0.5 }); };
// Diadème d'or qui suit la courbe du front, avec sa pierre
const diademe = (t, pierre, y = 22) => { orne(t, `M32 ${y + 4}q16-10.5 32 0l-.6 2.2q-15.4-9.3-30.8 0z`); t.piece(`M43.5 ${y - 0.7}q-1.6-4.3 4.5-7.3q6.1 3 4.5 7.3q-4.5 3.4-9 0z`, { m: 'or', c: OR, R: 1.6, ombre: 0.4, cerne: 0.7 }); gemme(t, 48, y - 2.2, 1.9, pierre); for (const x of [37, 59]) gemme(t, x, y + 1.5, 0.8, pierre); };
const aile = t => { for (const [d, i] of [['M34 58c-9-3-24-7-32-26', 0], ['M34 55c-9-6-21-14-27-33', 1], ['M35 52c-7-8-15-18-18-36', 2], ['M36 50c-4-10-8-20-6-38', 3]]) { const T = Peintre.tube(d, 2.2, 0.9, 2.8); t.piece(T.d, { m: 'plume', c: [i % 2 ? '#fff6e0' : '#ffffff', '#f2dcae'], R: 4.5, sens: T.sens, long: 3, gros: 0.36, dens: 8, ombre: 0.45, cerne: 0.4 }); t.trait(d, 0.5, OR, { o: 0.9 }); } };
Object.assign(LEGENDES, {
  rat: { c: { face: '#ebe7f8', dos: '#d8d2ee', fonce: '#8278b0', patte: '#ded8f0', patte2: '#a9a0cc', paup: '#ebe7f8', oreille: '#f4a9d0', nez: '#f08ab4', museau: '#ffffff', queue: '#d8a8d0', ...yeuxDe('#1c1040', '#6446b4', '#c0a0ff'), ...robe('#8f9ce8', '#414e9c', '#232c66', '#dfe6fb', '#9fb0f0', 'nuage', '#7d78a8') },
    couronne: t => { diademe(t, '#8f7af0'); orne(t, 'M44.8 10.5a5.2 5.2 0 1 0 7.5 0a4 4 0 1 1-7.5 0z'); },
    aura: t => { lueur(t, '#c9d2ff', 44); astre(t, 48, 38, 33, ['#fffdf0', '#f6e6b4'], [[36, 26, 5], [60, 50, 4], [64, 24, 3], [30, 48, 3.5]]); nuee(t, 13, 66, 1, '#b4bdf0'); nuee(t, 82, 54, 1.1, '#b4bdf0'); nuee(t, 84, 82, 0.8, '#c8cef6'); },
    etincelles: t => etoilesDe(t, [[12, 20, 3.2], [84, 14, 2.6], [9, 46, 2.2], [89, 38, 2.8], [22, 84, 2]]) },
  boeuf: { c: { face: '#5668b8', dos: '#42529c', fonce: '#1c2458', patte: '#5668b8', patte2: '#2c3874', paup: '#5668b8', trait: '#eef0ff', oreille: '#a8b4f4', museau: '#a9b5f2', corne: ['#9a6a1c', '#f0c04c', '#fff3c0'], houppe: '#e6e9ff', queue: '#42529c', ...yeuxDe('#0c1c50', '#3a86dc', '#a4e4ff'), ...robe('#6d82dc', '#2b3880', '#151d4c', '#ecc85e', '#dba63a', 'etoile', '#7a80b8') },
    marques: (q, c) => { plein(q, ell(48, 28, 6, 12), '#a8b4f8', 16, 0.6); for (const [x, y, r] of [[30, 34, 0.7], [66, 32, 0.8], [34, 24, 0.5], [62, 22, 0.6], [27, 40, 0.5], [69, 41, 0.6], [38, 18, 0.5], [57, 50, 0.5]]) { plein(q, circ(x, y, r * 2), '#ffffff', 4, 0.5); plein(q, circ(x, y, r), '#ffffff'); } },
    couronne: t => { t.trait('M36 23l6-4.5l6-3l6 2l6.5 5', 0.45, '#fbe9a0', { eff: [0, 0] }); etoilesDe(t, [[36, 23, 2.2], [42, 18.5, 2.6], [48, 15.5, 3.6], [54, 17.5, 2.6], [60.5, 22.5, 2.2]]); },
    aura: t => { lueur(t, '#7a8cf0', 48, 48, 0.7); for (const [w, o, c] of [[14, 0.35, '#8f9cff'], [7, 0.5, '#c8a8ff'], [3, 0.8, '#ffffff']]) { t.g.save(); t.g.filter = `blur(${w * 0.35 * t.s}px)`; t.trait('M2 78C20 40 44 56 58 32S84 18 95 8', w, c, { o, eff: [0.2, 0.2] }); t.g.restore(); } for (let i = 0; i < 70; i++) t.voile(circ((i * 37) % 96, (i * 53 + 7) % 92, 0.25 + (i % 4) * 0.12), '#ffffff', 0.85, 0, false); },
    etincelles: t => etoilesDe(t, [[10, 18, 3.4], [84, 24, 2.8], [89, 52, 3], [7, 52, 2.4], [18, 82, 2.2]], '#fff0a8') },
  tigre: { c: { face: '#f6f9fd', dos: '#e4edf7', fonce: '#7f9cc4', patte: '#eef4fb', patte2: '#aebfd8', paup: '#f2f6fc', oreille: '#bfdcf6', raie: '#2f4476', queue: '#eef4fb', nez: '#ea8a9e', ...yeuxDe('#0c2a5c', '#2f98e0', '#b8f0ff'), ...robe('#a6dcf8', '#4798d2', '#235f98', '#ffffff', '#27468a', 'fleur', '#8fbcd8') },
    couronne: t => { for (const d of ['M42.5 17.2q5.5-1 11 0v1.9q-5.5-1-11 0z', 'M43.7 21.3q4.3-.8 8.6 0v1.8q-4.3-.8-8.6 0z', 'M42 25.6q6-1.1 12 0v2q-6-1.1-12 0z', 'M46.9 17h2.2v10h-2.2z']) orne(t, d, OR, 0.8); },
    aura: t => { lueur(t, '#9ad8ff', 48, 48, 0.7); for (const [x, h, w] of [[9, 34, 6.5], [19, 48, 7.5], [76, 50, 7.5], [87, 36, 6.5]]) t.piece(`M${x - w} 90l${w * 0.5}-${h * 0.7}l${w * 0.5}-${h * 0.3}l${w * 0.6} ${h * 0.35}l${w * 0.6} ${h * 0.65}z`, { m: 'jade', c: ['#ffffff', '#a8dcf6', '#6fb6e0'], R: 4, ombre: 0.3, cerne: 0.4 }); },
    etincelles: t => { for (const [x, y, r] of [[13, 22, 5], [84, 18, 4.2], [8, 52, 3.2], [89, 46, 3.6], [75, 6, 2.6]]) t.dans(q => q.translate(x, y), () => { t.voile(circ(0, 0, r), '#bfe8ff', 0.6, 1, false); for (let i = 0; i < 6; i++) t.dans(q => { q.rotate(i * Math.PI / 3); q.scale(r / 5, r / 5); }, () => t.trait('M0 0v-5M0-2.4l1.7-1.6M0-2.4l-1.7-1.6M0-3.8l1-1M0-3.8l-1-1', 0.7, '#ffffff', { eff: [0, 0.2] })); }); } },
  lapin: { c: { face: '#eaf7ee', dos: '#dcf0e3', fonce: '#6fae90', patte: '#dcf0e3', patte2: '#9ccbb2', paup: '#eaf7ee', oreille: '#8fdcb8', museau: '#ffffff', nez: '#f08aa4', ...yeuxDe('#063a24', '#24a874', '#a8f6cc'), ...robe('#93e2bd', '#3f9f7a', '#1f6a4e', '#fbf3d6', '#dba63a', 'fleur', '#c0a868') },
    couronne: t => { for (const [d, k] of [['M47 19c-5 0-9.5-3-11-8.5c6-.8 10.5 2.5 11 8.5z', '#4fc496'], ['M49 19c5 0 9.5-3 11-8.5c-6-.8-10.5 2.5-11 8.5z', '#4fc496'], ['M46.5 17.5c-2.5-3.5-2-8 1.5-11c3.5 3 4 7.5 1.5 11z', '#7fe0b8']]) t.piece(d, { m: 'jade', c: k, R: 2.5, ombre: 0.4, cerne: 0.6 }); petales(t, 48, 19.5, 2, '#ffd866', '#e07a2a'); },
    aura: t => { lueur(t, '#fff3c8', 42); astre(t, 48, 40, 35, ['#fffef4', '#f8eabc'], [[32, 28, 5], [66, 52, 6], [62, 22, 3]]); nuee(t, 12, 74, 1, '#bfe8d2'); nuee(t, 84, 70, 1.1, '#bfe8d2'); t.trait('M96 10q-14 2-24 14', 1.3, '#6a4a2a', { eff: [0, 0.6] }); for (const [x, y] of [[90, 11], [84, 15], [79, 19], [87, 8], [74, 24]]) petales(t, x, y, 1.7, '#ffd866', '#e07a2a'); },
    etincelles: t => { for (const [x, y] of [[14, 40], [84, 46], [9, 60], [22, 16]]) petales(t, x, y, 1.6, '#ffd866', '#e07a2a'); etoilesDe(t, [[10, 22, 2.6], [90, 30, 2.4]], '#fff3b0'); } },
  dragon: { c: { face: '#ee6a4c', dos: '#cf4030', fonce: '#7a1a14', patte: '#f0b838', patte2: '#b87a18', paup: '#dc583e', museau: '#fbd68c', trait: '#5a1410', cil: '#3a0c08', oreille: '#ffb09a', crin: ['#ffe07a', '#f0a020'], queue: '#de5238', gemme: '#f8f0d0', ...yeuxDe('#5a2000', '#f0a010', '#fff28a'), ...robe('#ffe27a', '#e9b52a', '#a8741a', '#c4281e', '#c4281e', 'vague', '#a8321e'), corne: ['#a8701a', '#f6c84a', '#fff8d0'] },
    couronne: t => diademe(t, '#d8222a', 25),
    aura: t => { lueur(t, '#ffd56a', 46, 48, 0.75); nuee(t, 14, 32, 1.15, '#ffd98a'); nuee(t, 83, 58, 1.25, '#ffd98a'); nuee(t, 12, 74, 1, '#ffe6a8'); nuee(t, 86, 20, 0.85, '#ffe6a8'); },
    etincelles: t => { for (let i = 0; i < 5; i++) flamme(t, 85 + Math.cos(i * 1.257 - 1.57) * 4.5, 36 + Math.sin(i * 1.257 - 1.57) * 4.5, 0.34, i * 1.257); t.piece(circ(85, 36, 4.6), { m: 'jade', c: ['#ffffff', '#fff0b8', '#f6c86a'], R: 4.6, ombre: 0.2, cerne: 0.3 }); etoilesDe(t, [[14, 14, 2.6], [10, 54, 2.2], [90, 78, 2.2]], '#fff0a0'); } },
  serpent: { c: { face: '#f1faf3', dos: '#cfeadb', fonce: '#5fae8a', patte: '#dff2e6', patte2: '#9cccb2', paup: '#e4f4ea', museau: '#ffffff', raie: '#1fae78', trait: '#14533a', cil: '#0c3a28', queue: '#e4f4ea', ...yeuxDe('#00402c', '#14a874', '#b0ffd8'), ...robe('#ffffff', '#dcefe4', '#8fbfa6', '#27a877', '#168a5e', 'fleur', '#5fae8a', '#2f9a72') },
    couronne: t => { diademe(t, '#2fcf8a', 18); },
    aura: t => { lueur(t, '#5fe0a8', 52, 48, 0.75); for (const [n, r, l, w, c] of [[11, 40, 30, 9, ['#ffffff', '#f6b8cc']], [9, 30, 26, 8.5, ['#ffffff', '#fbd2de']]]) for (let i = 0; i < n; i++) t.dans(q => { q.translate(48, 66); q.rotate((i - (n - 1) / 2) / n * 4.2); }, () => t.piece(`M0 ${-r + l}c-${w}-${l * 0.35}-${w * 0.8}-${l * 0.8} 0-${l}c${w * 0.8} ${l * 0.2} ${w} ${l * 0.65} 0 ${l}z`, { m: 'papier', c, R: 4, ombre: 0.35, cerne: 0.5, alb: q => ligne(q, foi(5, k => `M0 ${-r + l}Q${(k - 2) * 2.6} ${-r + l * 0.5} ${(k - 2) * 1.1} ${-r + 3}`).join(''), 0.25, '#e07a9a', 0, 0.6) })); },
    etincelles: t => etoilesDe(t, [[12, 18, 2.8], [86, 22, 3], [7, 52, 2.2], [90, 58, 2.4], [80, 84, 2]], '#c8ffe4') },
  cheval: { c: { face: '#fffaf0', dos: '#f6ead4', fonce: '#c8a878', patte: '#f6ead4', patte2: '#cdb48c', paup: '#fffaf0', oreille: '#f8c8b0', museau: '#fdeedd', crin: ['#ffe07a', '#e8a02a'], queue: ['#ffe07a', '#e8a02a'], ...yeuxDe('#24104c', '#7a4ccc', '#d8b4ff'), ...robe('#b298ec', '#6a44b0', '#3e2478', '#f6d680', '#eec04a', 'nuage', '#c8a040') },
    couronne: t => diademe(t, '#8a5ae0', 23),
    aura: t => { lueur(t, '#ffe9a0', 50, 48, 0.75); aile(t); t.miroir(() => aile(t)); nuee(t, 14, 82, 1.1, '#f0e2ff'); nuee(t, 83, 84, 1.15, '#f0e2ff'); },
    etincelles: t => etoilesDe(t, [[8, 16, 2.6], [90, 14, 2.8], [24, 6, 2], [6, 62, 2.2], [90, 66, 2.2]], '#fff0a0') },
  chevre: { c: { face: '#fff9f1', dos: '#f6e8dc', fonce: '#d0a0a0', paup: '#fff9f1', patte: '#fdeee2', patte2: '#dcb8ac', oreille: '#f8b4c0', nez: '#f08a9c', corne: ['#a8701a', '#f2c44c', '#fff3c0'], ...yeuxDe('#3a1c00', '#c8901c', '#ffe48a'), ...robe('#ffc8d8', '#e880a4', '#aa4a70', '#fff8f0', '#dba63a', 'fleur', '#c89a6a') },
    couronne: t => { for (const [x, y, r] of [[34.5, 21, 2.3], [61.5, 21, 2.3], [40, 16, 1.9], [56, 16, 1.9], [48, 14, 2.6]]) petales(t, x, y, r, '#f78fb0'); },
    aura: t => { lueur(t, '#ffd0e0', 48, 48, 0.75); for (const [x, y, e] of [[13, 28, 1.25], [84, 40, 1.3], [12, 68, 1.2], [83, 76, 1.15], [80, 14, 0.8]]) nuee(t, x, y, e, '#ffd6e2', '#e8a0b8'); },
    etincelles: t => { for (const [x, y, r] of [[9, 46, 2.1], [89, 24, 2.2], [17, 12, 1.8], [88, 60, 1.9], [20, 86, 1.8]]) petales(t, x, y, r, '#f78fb0'); } },
  singe: { c: { face: '#f0b440', dos: '#dc9a2a', fonce: '#8a4a10', patte: '#eab040', patte2: '#a86c18', paup: '#f8d9b8', queue: '#e2a232', ...yeuxDe('#4a1c00', '#e08a10', '#ffe06a'), ...robe('#f47a62', '#c62f28', '#7e1518', '#f2c84c', '#f0c04a', 'flamme', '#d8a02a') },
    couronne: t => { deuxFois(t, () => { const T = Peintre.tube('M39 19C32 14 27 8 27.5 .8', 1.1, 0.4, 2); t.piece(T.d, { m: 'plume', c: ['#e0452f', '#b01c1c'], R: 2.5, sens: T.sens, long: 2, gros: 0.26, dens: 12, ombre: 0.35, cerne: 0.6 }); t.trait('M39 19C32 14 27 8 27.5 .8', 0.5, OR, { o: 0.95 }); }); diademe(t, '#d8222a', 21); },
    aura: t => { lueur(t, '#ffb04a', 50, 48, 0.75); for (const [x, y, e, a] of [[9, 44, 0.9, -0.3], [87, 46, 0.9, 0.3], [15, 24, 0.65, -0.4], [82, 24, 0.65, 0.4]]) flamme(t, x, y, e, a); nuee(t, 20, 84, 1.5, '#ffdc8a'); nuee(t, 76, 85, 1.5, '#ffdc8a'); nuee(t, 48, 88, 1.7, '#ffe6a8'); },
    etincelles: t => etoilesDe(t, [[12, 10, 2.6], [86, 8, 2.6], [6, 62, 2.2], [91, 62, 2.4]], '#ffe88a') },
  coq: { c: { face: '#ffe9a0', dos: '#ffe9a0', fonce: '#b8721a', patte: '#fbd66a', patte2: '#c8902a', paup: '#ffe9a0', crete: ['#ff7a3a', '#d8281e'], ...yeuxDe('#4a1000', '#e0560c', '#ffc84a'), ...robe('#6cd0d8', '#1f8a9c', '#0f5262', '#f8d870', '#dba63a', 'plume', '#b8801c'), plumes: ['#e8482c', '#f6a02a', '#1f9a8c', '#ffd24a', '#c8281e'] },
    avant: t => { for (const [x, y, e, a] of [[39, 18, 1.05, -0.5], [57, 18, 1.05, 0.5], [44, 16, 1.15, -0.2], [52, 16, 1.15, 0.2], [48, 15, 1.25, 0]]) flamme(t, x, y, e * 0.85, a); },
    aura: t => { lueur(t, '#ffd070', 48, 48, 0.75); for (const [a, c] of [[-1.36, '#c8281e'], [1.36, '#c8281e'], [-0.98, '#f08a2a'], [0.98, '#f08a2a'], [-0.6, '#1f9a8c'], [0.6, '#1f9a8c'], [-0.22, '#2f6fb8'], [0.22, '#2f6fb8']]) t.dans(q => { q.translate(48, 78); q.rotate(a); const k = Math.min(1, 46 / (70 * Math.abs(Math.sin(a)))); q.scale(k, k); }, () => { const T = Peintre.tube('M0-10Q-2-40 0-68', 1.5, 1.2, 4.5); t.piece(T.d, { m: 'plume', c: [mele(c, '#ffffff', 0.25), c], R: 4, sens: T.sens, long: 3.5, gros: 0.36, dens: 8, ombre: 0.4, cerne: 0.4 }); t.trait('M0-10Q-2-40 0-66', 0.6, '#fff0b8', { o: 0.8 }); t.piece(ell(0, -58, 4.2, 5.2), { m: 'plume', c: '#ffd45a', R: 3, long: 1.5, ombre: 0.3, centre: [0, -52] }); t.piece(ell(0, -57.5, 2.5, 3.2), { m: 'jade', c: c, R: 2.3, ombre: 0.3 }); }); },
    etincelles: t => { for (const [x, y, e] of [[10, 62, 0.4], [87, 60, 0.4]]) flamme(t, x, y, e); etoilesDe(t, [[6, 40, 2.4], [91, 38, 2.4], [48, 3.5, 2.6]], '#fff0a0'); } },
  chien: { c: { face: '#565272', dos: '#322f4a', fonce: '#14121e', patte: '#565272', patte2: '#2c2942', paup: '#565272', trait: '#f0f2ff', oreille: '#322f4a', museau: '#e2e7f8', nez: '#0e0c16', queue: '#4a4666', tache: '#322f4a', ...yeuxDe('#141c4c', '#6a86f0', '#d0e0ff'), ...robe('#8a84b8', '#3e3a5c', '#211e36', '#dfe4f8', '#8f9cd8', 'etoile', '#5a5680') },
    marques: (q, c) => { plein(q, 'M48 15c3.5 5 3 15 4 23l11 7q-4 9-15 9t-15-9l11-7c1-8 .5-18 4-23z', '#e2e7f8', 8, 0.9); for (const [x, y, r] of [[30, 28, 0.7], [66, 27, 0.6], [27, 38, 0.5], [69, 37, 0.6], [35, 21, 0.5], [61, 20, 0.6]]) { plein(q, circ(x, y, r * 2), '#ffffff', 4, 0.5); plein(q, circ(x, y, r), '#ffffff'); } },
    couronne: t => { etoile(t, 48, 18.5, 5, '#e6ecff'); etoilesDe(t, [[40.5, 20, 1.8], [55.5, 20, 1.8]], '#e6ecff'); },
    aura: t => { lueur(t, '#ffb890', 40, 48, 0.65); astre(t, 48, 38, 33, ['#ffc088', '#e0703a'], [[36, 28, 6], [56, 50, 5], [30, 46, 4]]); t.g.save(); t.g.clip(new Path2D(circ(48, 38, 33.2))); t.voile(circ(68, 20, 21), '#1a1730', 0.6, 1.2); t.piece(circ(69, 19, 20), { m: 'jade', c: ['#3a3560', '#1a1730'], R: 14, force: 0.4, ombre: 0, cerne: 0.2 }); t.g.restore(); nuee(t, 13, 74, 1.05, '#a8a4cc', '#dfe4f8'); nuee(t, 84, 78, 1.1, '#a8a4cc', '#dfe4f8'); },
    etincelles: t => etoilesDe(t, [[10, 14, 3.2], [87, 56, 2.8], [6, 50, 2.4], [90, 12, 2.6]], '#eef2ff') },
  cochon: { c: { face: '#fdc8c2', dos: '#f8b0ae', ...yeuxDe('#3a0c18', '#a83a54', '#ffa8b4'), ...robe('#e0607e', '#a3234a', '#64102e', '#f2cc58', '#f0c04a', 'sapeque', '#c08a1c') },
    couronne: t => { t.piece('M33.5 17c-1.2-5 1-7.5 3.5-6.5c1.5 2.5 4 3.5 6.5 3c.5-3.5 2-5.5 4.5-5.5s4 2 4.5 5.5c2.5.5 5-.5 6.5-3c2.5-1 4.7 1.5 3.5 6.5c-3 4.5-26 4.5-29 0z', { m: 'or', c: '#f8cc48', R: 4.5, ombre: 0.5, cerne: 0.7 }); t.piece(ell(48, 12.8, 5, 3), { m: 'or', c: '#ffdf70', R: 2.5, ombre: 0.2, cerne: 0.5 }); },
    aura: t => { lueur(t, '#ffd86a', 50, 48, 0.75); for (const [x, y, a] of [[80, 16, 0.25], [15, 70, -0.3]]) t.dans(q => { q.translate(x, y); q.rotate(a); }, () => { t.piece('M-6-8h12q1 0 1 1v14q0 1-1 1h-12q-1 0-1-1v-14q0-1 1-1z', { m: 'papier', c: ['#e8402e', '#b81e1e'], R: 1.5, ombre: 0.35, cerne: 0.6, alb: q => { ligne(q, 'M-7-3.5q7 6 14 0', 0.6, OR); brode(q, 'fleur', 0, 4, 0.9, OR); } }); gemme(t, 0, -0.6, 1.2, '#f6d56a'); }); for (const [x, y, r] of [[12, 28, 5], [85, 52, 5], [22, 84, 4], [76, 84, 4.4], [90, 34, 3.2]]) sapeque(t, x, y, r); },
    etincelles: t => { for (const [x, y, r] of [[8, 48, 3], [89, 70, 3]]) sapeque(t, x, y, r); etoilesDe(t, [[16, 12, 2.8], [90, 8, 2.2], [6, 84, 2.2]], '#fff0a0'); } },
});

/* ---------- Le visage : yeux, paupières, sourcils, bouche ---------- */
const oeil = (x, y = EY) => ell(x, y, 4.2, 4.8);
const VISAGE = {
  yeux: (t, c) => deux(x => { t.piece(oeil(x), { m: 'laque', c: ['#ddd6d2', '#fffdf8'], R: 3, force: 0.4, ombre: 0, cerne: 0.9 }); }),
  iris: (t, c) => irisDe(t, c), etoile: (t, c) => irisDe(t, c, true),
  paupiere: (t, c) => { t.piece(ell(EL, 37.5, 5.2, 6), { m: c.ecaille ? 'ecaille' : 'poil', c: [mele(c.paup, '#ffffff', 0.08), c.paup], R: 7, ombre: 0, cerne: 0.1, centre: [EL, 30], long: 1.3, dens: 16 }); t.trait(`M${EL - 4.8} 40.9q4.8 3.9 9.6 0`, 0.8, c.trait, { eff: [0.2, 0.2] }); },
  cils: (t, c) => deux((x, s) => { t.trait(`M${x - 4.5} ${EY - 1.5}c.8-3.6 2.8-4.7 4.5-4.7s3.7 1.1 4.5 4.7`, 1.1, c.cil, { eff: [0.2, 0.2] }); t.trait(`M${x - s * 4.2} ${EY - 2.6}q${-s * 1.3}-.4 ${-s * 1.8}-1.8M${x - s * 3.4} ${EY - 4}q${-s}-.6 ${-s * 1.2}-1.8`, 0.6, c.cil, { eff: [0, 0.8] }); }),
  rieurs: (t, c) => deux(x => t.trait(`M${x - 4.1} ${EY + 1.7}q4.1-6.4 8.2 0`, 1.5, c.trait, { eff: [0.2, 0.2] })),
  clos: (t, c) => deux(x => { t.trait(`M${x - 3.9} ${EY + 0.2}q3.9 3.8 7.8 0`, 1.35, c.trait, { eff: [0.2, 0.2] }); t.trait(`M${x - 2.2} ${EY + 1.6}l-.7 1.3M${x} ${EY + 2.2}v1.5M${x + 2.2} ${EY + 1.6}l.7 1.3`, 0.5, c.trait, { o: 0.8, eff: [0, 0.8] }); }),
  spirale: (t, c) => { let d = ''; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 5, r = 0.2 + i / 60 * 3.5; d += `${i ? 'L' : 'M'}${(EL + Math.cos(a) * r).toFixed(2)} ${(EY + Math.sin(a) * r).toFixed(2)}`; } t.trait(d, 0.95, c.trait, { eff: [0.02, 0.15] }); },
  haut: (t, c) => t.trait(`M${EL - 3.8} ${EY - 6.3}q3.3-2.7 7-.7M${ER - 3.2} ${EY - 7}q3.7-2 7 .7`, 1.15, c.trait, { eff: [0.25, 0.4], o: 0.92 }),
  plat: (t, c) => t.trait(`M${EL - 3.8} ${EY - 5.8}q3.5-.7 6.9.2M${ER - 3.1} ${EY - 5.6}q3.4-.9 6.9-.2`, 1.15, c.trait, { eff: [0.25, 0.4], o: 0.92 }),
  inquiet: (t, c) => t.trait(`M${EL - 3.8} ${EY - 5}q3.6-1.6 6.7-3.5M${ER + 3.8} ${EY - 5}q-3.6-1.6-6.7-3.5`, 1.15, c.trait, { eff: [0.25, 0.4], o: 0.92 }),
  fache: (t, c) => t.trait(`M${EL - 4} ${EY - 7.5}q3.5.6 7.3 3.2M${ER + 4} ${EY - 7.5}q-3.5.6-7.3 3.2`, 1.35, c.trait, { eff: [0.2, 0.3], o: 0.95 }),
  calme: (t, c) => t.trait(`M${EL - 3.5} ${EY - 5.4}q3.5 1.4 7-.2M${ER - 3.5} ${EY - 5.6}q3.5 1.6 7 .2`, 1.05, c.trait, { eff: [0.3, 0.4], o: 0.85 }),
};
function irisDe(t, c, etoile) {
  const { g } = t, x = EL + 0.1, y = EY + 0.3, p = new Path2D(ell(x, y, 3.55, 4.05)), G = g.createLinearGradient(0, y - 4, 0, y + 4);
  G.addColorStop(0, css(c.iris[0])); G.addColorStop(0.5, css(c.iris[1])); G.addColorStop(1, css(c.iris[2]));
  g.save(); g.fillStyle = css(c.iris[0]); g.fill(new Path2D(ell(x, y, 3.75, 4.25))); g.fillStyle = G; g.fill(p); g.clip(p);
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, r = 0.65 + 0.35 * ((i * 7) % 5) / 5; g.strokeStyle = i % 2 ? css(mele(c.iris[2], '#fff6d8', 0.45), 0.5) : css(c.iris[0], 0.45); g.lineWidth = 0.2; g.beginPath(); g.moveTo(x + Math.cos(a) * 1.8, y + Math.sin(a) * 2); g.lineTo(x + Math.cos(a) * 3.5 * r, y + Math.sin(a) * 4 * r); g.stroke(); }
  g.fillStyle = '#0d0808'; g.fill(new Path2D(c.fente ? ell(x, y, 0.95, 3.2) : ell(x, y + 0.2, 2.2, 2.6)));
  g.filter = `blur(${0.5 * t.s}px)`; g.fillStyle = 'rgba(10,4,8,.55)'; g.fill(new Path2D(ell(x, y - 4, 4.5, 2.6))); g.fillStyle = css(mele(c.iris[2], '#fff2c8', 0.5), 0.7); g.fill(new Path2D(ell(x, y + 3, 2.3, 0.9))); g.filter = 'none';
  g.fillStyle = '#ffffff'; if (etoile) { g.fillStyle = '#fffbe8'; g.fill(new Path2D(`M${x} ${y - 3.4}q.5 2.9 3 3.4q-2.5.5-3 3.4q-.5-2.9-3-3.4q2.5-.5 3-3.4z`)); g.restore(); return; }
  g.fill(new Path2D(ell(x + 1.35, y - 1.5, 1.35, 1.55))); g.globalAlpha = 0.9; g.fill(new Path2D(circ(x - 1.4, y + 1.8, 0.65))); g.fill(new Path2D(circ(x + 0.9, y + 2.4, 0.32))); g.restore();
}
const levres = (t, d, w = 0.6) => t.trait(d, w, '#2c1a18', { eff: [0.12, 0.12], o: 0.9 });
const gueule = (t, d, langue) => { t.piece(d, { m: 'laque', c: ['#4a1518', '#6e1f22'], R: 2, force: -0.4, ombre: 0.15, cerne: 1 }); if (langue) { const { g } = t; g.save(); g.clip(new Path2D(d)); t.piece(langue, { m: 'peau', c: '#ee8a92', R: 1.5, ombre: 0.3, cerne: 0.3 }); g.restore(); } };
const BOUCHES = {
  sourire: t => { levres(t, 'M44.4 46.6q1.6 2.2 3.6.4M51.6 46.6q-1.6 2.2-3.6.4'); t.piece('M46.9 48.3q1.1.5 2.2 0q.3 1.9-1.1 1.9s-1.4 0-1.1-1.9z', { m: 'peau', c: '#ee8a92', R: 0.8, ombre: 0.2, cerne: 0.5 }); },
  neutre: t => levres(t, 'M44.9 47.5q3.1 1.2 6.2 0'),
  baille: t => { gueule(t, ell(48, 49.5, 3.3, 4), ell(48, 52, 2.4, 1.9)); },
  ondule: t => levres(t, 'M43.9 48.2q1.4-1.9 2.7 0t2.7 0t2.7 0'),
  rire: t => { gueule(t, 'M43.6 46.9q4.4 1.5 8.8 0q-.6 5.8-4.4 5.8s-3.8 0-4.4-5.8z', ell(48, 51.8, 2.5, 1.7)); levres(t, 'M42.8 46.5q5.2 2.2 10.4 0'); },
  joie: t => { gueule(t, 'M42.6 46.6q5.4 1.8 10.8 0q-.4 7.6-5.4 7.6s-5-.0-5.4-7.6z', ell(48, 53, 3.2, 2.1)); t.piece('M44.2 47q3.8 1 7.6 0l-.3 1.3q-3.5.8-7 0z', { m: 'laque', c: '#fffaf0', R: 0.8, ombre: 0.1, cerne: 0.2 }); levres(t, 'M41.8 46.2q6.2 2.5 12.4 0'); },
  rond: t => gueule(t, ell(48, 49, 1.9, 2.3), ell(48, 50.5, 1.2, 0.9)),
  coin: t => levres(t, 'M44.4 47.7q3.9 2.6 7.6-1.2', 0.85),
  dodo: t => gueule(t, ell(48, 48.2, 1.3, 1)),
};
for (const n in BOUCHES) VISAGE[n] = (t, c, A) => (A.bouche || BOUCHES[n])(t, c, n);

/* ---------- Les bras de chaque pose ---------- */
const M_G = 'M31 50.6c-5.6 4.4-8.2 10-6.6 14.8c1.8 3.6 9.6 2.6 15.6-1.6l3.2-4.8c-3-4.6-7-7.6-12.2-8.4z', P_G = 'M28 57q3 3 9 1M26 62q5 2 11-1', G_G = 'M37.2 66.3l4.6-7.2l2.8 1.7l-4.7 7.3z';
const mancheG = (t, c) => manche(t, c, M_G, P_G, G_G, [30.5, 60, 0.95]);
const mancheD = (t, c) => t.miroir(() => manche(t, c, M_G, P_G, G_G, [30.5, 60, 0.95]));
const PIECE = {
  ombre: t => { t.voile(ell(48, 90.6, 27, 2.6), '#2a1a18', 0.34, 1.5, false); },
  baton: (t, c) => {
    t.piece('M-1.75 0h3.5v90h-3.5z', { m: 'bois', c: c.bois, R: 1.75, cerne: 0.6, ombre: 0, alb: q => { for (const y of [10, 23, 37, 52, 66, 79]) { ligne(q, `M-1.8 ${y}h3.6`, 0.5, mele(c.bois, '#1c0c04', 0.45)); plein(q, ell(0.3, y + 3, 0.5, 0.9), mele(c.bois, '#1c0c04', 0.4), 1); } } });
    for (const y of [1, 84.5]) { t.piece(`M-2.1 ${y}h4.2v5h-4.2z`, { m: 'soie', c: c.ceinture, R: 2.1, cerne: 0.7, amp: 0.3, rel: q => creux(q, `M-2 ${y + 1.2}l4 .8M-2 ${y + 2.7}l4 .8`, 0.3) }); for (const e of [0, 5]) t.piece(`M-2.3 ${y + e - 0.5}h4.6v1h-4.6z`, { m: 'or', c: OR, R: 0.7, cerne: 0.6 }); }
  },
  'jambes-ecart': (t, c) => { jambe(t, c, 37, 36); jambe(t, c, 59, 60); }, 'jambes-serre': (t, c) => { jambe(t, c, 41.8, 41.2, 5.7); jambe(t, c, 54.2, 54.8, 5.7); },
  'robe-debout': robeDebout, 'robe-assise': robeAssise, pans: pansDe,
  'bras-salut': (t, c) => {
    mancheG(t, c); mancheD(t, c); bandage(t, 42.6, 64.6, -52, 3.2); bandage(t, 53.4, 64.6, 52, 3.2);
    t.piece('M50.8 55.6c2.7-.6 4.7.9 4.9 3.7l.4 7.6c.1 2.1-1.5 3.4-3.5 3.2l-3.2-.4c-1.6-.2-2.6-1.5-2.6-3.1l.2-7.9c0-1.6 1.7-2.9 3.8-3.1z', { c: [c.patte, c.patte2], R: 3.5, centre: [51, 74], long: 1.5, gros: 0.17, dens: 13, cerne: 0.3 }); doigts(t, c, 'M50.3 56.6v5.2M52.6 56.5v5.2M54.5 57.9v4.2');
    patte(t, c, 44.2, 64.8, 4.5); doigts(t, c, 'M40.8 62.9q3.2-1.5 6.6.1M40.7 65.3q3.4-1.3 6.8 0M41.2 67.6q3-1 6 .1');
  },
};
Object.assign(PIECE, {
  'bras-the': (t, c) => {
    mancheG(t, c); mancheD(t, c);
    t.piece('M39.6 61.4h16.8l-2.4 9.4q-6 2.4-12 0z', { m: 'laque', c: ['#fdfaf2', '#e9e2d4'], R: 6, cerne: 0.7, alb: q => { ligne(q, 'M40 63.4h16M42 70h12', 0.35, '#3f6fa8'); q.save(); q.translate(48, 66.6); q.scale(0.8, 0.8); ligne(q, MOTIFS.nuage, 0.6, '#3f6fa8'); q.restore(); for (const x of [42.8, 53.4]) brode(q, 'fleur', x, 66.4, 0.45, '#3f6fa8', 0.3); } });
    t.piece(ell(48, 61.4, 8.4, 1.9), { m: 'laque', c: '#fdfaf2', R: 1, ombre: 0 }); t.piece(ell(48, 61.5, 7.2, 1.3), { m: 'laque', c: ['#7a4a18', '#b9762c'], R: 1, force: -0.3, ombre: 0, cerne: 0.9 });
    patte(t, c, 40.2, 66.2, 3.9); patte(t, c, 55.8, 66.2, 3.9); doigts(t, c, 'M40.6 64.4q1.6-.4 3 .3M40.8 66.4q1.6-.4 3.2.2M41 68.3q1.4-.2 2.6.2M55.4 64.4q-1.6-.4-3 .3M55.2 66.4q-1.6-.4-3.2.2M55 68.3q-1.4-.2-2.6.2');
  },
  'bras-livre': (t, c) => {
    mancheG(t, c); mancheD(t, c);
    t.piece('M26.6 61.6q10.8-4.4 21.4.2q10.6-4.6 21.4-.2v15q-10.8-4.2-21.4.2q-10.6-4.4-21.4-.2z', { m: 'soie', c: ['#b93426', '#8a2018'], R: 2, cerne: 0.8, alb: q => ligne(q, 'M27.2 62.3v13.8M68.8 62.3v13.8', 0.4, OR) });
    for (const m of [0, 1]) t.dans(q => { if (m) { q.translate(96, 0); q.scale(-1, 1); } }, () => t.piece('M28.4 62q10-3.6 19.6.8v12.6q-9.6-4.2-19.6-.8z', { m: 'papier', c: ['#fffaf0', '#f1e6cf'], R: 5, force: 0.5, cerne: 0.5, ombre: 0.25, rel: q => creux(q, 'M48 61v16', 2), alb: q => texte(q, 30.5, 45.5) }));
    patte(t, c, 27.4, 70.6, 3.9); patte(t, c, 68.6, 70.6, 3.9); doigts(t, c, 'M28 68.8q1.7-.4 3 .2M28 70.8q1.8-.4 3.2.2M68 68.8q-1.7-.4-3 .2M68 70.8q-1.8-.4-3.2.2');
  },
  page: t => t.piece('M48 62.8q9.6-4.4 19.6-.8v12.6q-10-3.4-19.6.8z', { m: 'papier', c: ['#fffcf4', '#efe3cb'], R: 6, force: 0.7, cerne: 0.5, ombre: 0, alb: q => texte(q, 51, 66) }),
  'bras-ventre': (t, c) => { patte(t, c, 43.6, 65.6, 3.9); patte(t, c, 52.4, 65.6, 3.9); doigts(t, c, 'M45 64q1.3-.2 2 .5M45.2 66q1.3-.2 2.1.4M51 64q-1.3-.2-2 .5M50.8 66q-1.3-.2-2.1.4'); mancheG(t, c); mancheD(t, c); },
  'bras-joints': (t, c) => t.dans(q => q.translate(0, -2), () => PIECE['bras-ventre'](t, c)),
  'pendant-g': (t, c) => { patte(t, c, 27.8, 73.6, 3.8); doigts(t, c, 'M26.2 74.2l-.3 2.6M28 74.5v2.7M29.7 74.2l.3 2.5'); bandage(t, 28, 70, 4, 3.2); manche(t, c, 'M31.4 50.6c-5.6 3.4-9.2 10-9.2 17.6q5.6 3.2 11.8 1.2l3-11c-.8-4-2.8-6.6-5.6-7.8z', 'M27 58q3 2 6 0M25 63q4 2 8 .6', 'M21.9 67.3q5.9 3.2 12.5 1.2l-.7 2.7q-6 1.7-12-1.2z', [29, 60, 0.95]); },
  'leve-d': (t, c) => { paume(t, c, 80.6, 29.6); bandage(t, 78.4, 35.3, 20, 3.5); manche(t, c, 'M60.5 52.5c5.5-4 9.7-9.5 12.2-17.3l10.2 3.3c-1.6 9-6.3 16.5-12.6 21.3c-3.6 2.6-9.6 2.2-9.8-1.7z', 'M70 46q4-1 8 2M66 51q4 0 7 4', 'M72.2 36.6l1.1-3.5l10.5 3.4l-1 3.6z', [73, 48, 0.95]); },
  'haut-g': (t, c) => { paume(t, c, 18, 28); bandage(t, 19.8, 33.6, -19, 3.5); manche(t, c, 'M35 58.5c-7.5-2.5-15.3-11.5-18.6-21.7l10-3.5c3 6.7 7.5 11.3 12.6 13.7z', 'M22 44q4-2 7-1M27 50q4-1 6-4', 'M16.2 37.8l-1.2-3.5l10.4-3.6l1.3 3.4z', [28, 48.5, 0.95]); },
  'haut-d': (t, c) => t.miroir(() => PIECE['haut-g'](t, c)),
  'garde-g': (t, c) => { manche(t, c, 'M31.4 51c-6 4-9 9.6-8 15.6q6 2.4 11-.8l1.6-8z', 'M26 58q3 2 7 1M24.5 63q4 1.6 8 0', 'M23.1 65.4q6 2.6 11.6-.6l-.4 2.7q-5.4 2.6-10.9.6z', [29, 58, 0.9]); patte(t, c, 29, 69, 4.2); doigts(t, c, 'M26.6 68q-.2 1.8.4 3.2M28.9 68v3.8M31.2 68q.2 1.8-.4 3.2'); },
  'poing-d': (t, c) => { bandage(t, 79.4, 55, 84, 3.6); manche(t, c, 'M61 48.6c6.6-.4 12 .6 16.4 2l1 9.2c-6 1.2-13.4.4-18.4-2z', 'M65 51q2 4 0 7M70 51q2 4 .4 8M75 51.5q1.6 4 .4 8', 'M75.6 50.2l2.7.7l1.1 8.9l-2.9.5z', [68, 54.6, 0.85]); patte(t, c, 84.6, 55, 4.9); doigts(t, c, 'M83 52.2q3.2-.8 5.8.3M82.9 54.9q3.4-.8 6.2.2M83 57.6q3.2-.6 5.6.3'); },
  'baton-d': (t, c) => { manche(t, c, 'M64.6 50.6c5 2.6 8 6 8.8 10l-.8 5.4c-4.6 1-9-.6-11.4-4.4l-2-6c.8-2.8 2.8-4.6 5.4-5z', 'M64 56q3 2 6 1M63.5 60q3 2 6 2', 'M71.6 59.2l2.3.7l-1 6.8l-2.5-.2z', [66.5, 56, 0.8]); patte(t, c, 73.6, 62.6, 4); doigts(t, c, 'M72.3 60.5q2.6-.6 4.8.2M72.2 62.7q2.8-.6 5 .2M72.3 64.9q2.6-.4 4.6.2'); },
  'oeil-g': (t, c) => { const { d, sens } = Peintre.tube('M35.6 54C36 50 36.4 47 37 43', 3.4, 3); t.piece(d, { c: [c.patte, c.patte2], R: 3, sens, long: 1.5, dens: 13, gros: 0.17 }); patte(t, c, 37.2, 41, 4.3); doigts(t, c, 'M35.3 38.2v2.6M37.2 37.7v2.8M39.1 38.2v2.6'); bandage(t, 36, 50.4, 6, 3.6); manche(t, c, 'M29.4 51.4c-3.6 5.4-4 12.2-.4 15.4c4 2.8 8.2 0 9.2-4.8l2-8.6z', 'M28 57q4 2 8 1M27 62q5 2 9 .5', 'M29.5 50.6l11 2l-.7 3.2l-11.6-2.4z', [32.5, 60.5, 0.8]); },
  'mou-g': (t, c) => { patte(t, c, 28.8, 75.6, 3.9); doigts(t, c, 'M27 76.4l-.4 2.5M28.9 76.8v2.6M30.7 76.4l.4 2.5'); manche(t, c, 'M31.4 52.2c-5.6 4.6-8 12-7.4 20q5 2.8 10.4.8l2-10c-.4-5-2.4-8.8-5-10.8z', 'M27 60q3 2 7 1M25.5 66q4 2 8 1', 'M23.9 70.7q5 2.9 10.7.8l-.4 2.6q-5.2 1.9-10.1-.7z', [30, 62, 0.95]); },
  'mou-d': (t, c) => t.miroir(() => PIECE['mou-g'](t, c)),
  croise: (t, c) => { patte(t, c, 63.4, 69.6, 3.9); doigts(t, c, 'M65 68q1.6.2 2.2 1M65 70.2q1.6 0 2.2.6'); manche(t, c, 'M27.4 57c9 9.6 23 11.6 32.6 8.4l1.8 7.4c-13 5.2-28 2.6-37.4-8.2z', 'M34 62q0 4-3 6M42 65q0 4-2 6.5M50 66.5q0 4-1 7', 'M58 66l2.6-.8l1.9 7.6l-2.8.9z', [44, 69, 0.8]); },
  'menton-d': (t, c) => { manche(t, c, 'M67 53c4.8 4 4 10.6-.6 13l-8.4 1.4c-2.4-1.4-2.6-4.6-.6-7z', 'M62 58q3 2 6 1M60 62q4 2 7 1', 'M57.9 59.4l2.6 1.2l-1.2 7l-2.4-.8z', [64, 60, 0.7]); patte(t, c, 55, 57.4, 4.1); doigts(t, c, 'M52.5 56q1.8-1 3.6-.4M52.2 58q1.9-.8 3.8-.2'); },
  'accoude-g': (t, c) => { patte(t, c, 25.6, 55, 4.2); doigts(t, c, 'M23.3 52.7q1.5-.8 3 0M22.7 55q1.7-.8 3.2 0'); bandage(t, 25.4, 59, 0, 3.7); manche(t, c, 'M20.8 60.4q5.4-1.8 11.2.4c3 3.4 4.2 8 3 12.6c-2.4 3.4-9.6 3.2-12.6-.6c-2-3.6-2.4-8-1.6-12.4z', 'M23 66q4 2 9 1M24 71q4 1.6 8 0', 'M20.7 59.8q5.6-2 11.6.4l-.3 3q-5.6-2-11.6-.3z', [28, 68, 0.85]); },
  'ventre-d': (t, c) => { patte(t, c, 54, 68.6, 3.9); mancheD(t, c); },
  'vent-d': (t, c) => { patte(t, c, 79, 43.6, 4); doigts(t, c, 'M77.4 41.6q2.4-.6 4.2.3M77.2 43.7q2.6-.6 4.6.2M77.4 45.8q2.4-.4 4.2.3'); manche(t, c, 'M61.4 54.4c4.6-2.6 8-6 10.2-10.6l7.4 4.2c-1.8 5.4-5.4 9.6-10 12c-3.6 1.6-7.2.4-7.6-5.6z', 'M67 50q3 1 5 4M64 54q3 1 4 4', 'M71 45.2l1.7-3l7.4 4.2l-1.5 3.1z', [69.5, 53, 0.8]); },
  coussin: t => t.piece('M17 86c0-4.6 13-7.6 31-7.6s31 3 31 7.6s-13 7.4-31 7.4s-31-2.8-31-7.4z', { m: 'soie', c: ['#e8b04a', '#c4842a', '#8f5618'], R: 6, cerne: 0.7, ombre: 0, amp: 0.7, rel: q => creux(q, 'M18 87c4 4 16 5 30 5s26-1 30-5', 0.8), alb: q => { ligne(q, 'M18 86c4 3.8 16 5 30 5s26-1.2 30-5', 0.5, '#8c2a1c'); for (const [x, y] of [[26, 84], [48, 82], [70, 84]]) brode(q, 'fleur', x, y, 0.9, '#8c2a1c', 0.4); } }),
  eventail: t => { const D = 'M0 0l-15.5-17.5a23.4 23.4 0 0 1 31 0z'; t.piece(D, { m: 'soie', c: ['#e0452f', '#b02a1e'], R: 5, force: 0.4, cerne: 0.8, ombre: 0, amp: 0.7, rel: q => { for (let i = -5; i <= 5; i++) { ligne(q, `M0 0L${i * 3} ${-24 + Math.abs(i) * 0.7}`, 0.5, i % 2 ? '#000' : '#fff', 3, 0.7); } }, alb: q => { brode(q, 'nuage', -5, -16, 1.1, OR); brode(q, 'nuage', 6, -18, 0.9, OR); brode(q, 'fleur', 1, -11.5, 0.8, OR); ligne(q, 'M-14.9-16.9a22.4 22.4 0 0 1 29.8 0', 0.6, OR); } }); for (let i = -2; i <= 2; i++) t.trait(`M0 0L${i * 5.3} ${-9 + Math.abs(i) * 0.8}`, 0.55, '#6a3a1a', { eff: [0, 0.1] }); t.piece('M-1 -1h2v7q-1 1-2 0z', { m: 'bois', c: '#7a4420', R: 1 }); t.piece(circ(0, 0, 1.1), { m: 'or', c: OR, R: 1 }); },
  pensee: t => { const o = { m: 'jade', c: ['#ffffff', '#e8eef4'], R: 5, ombre: 0, cerne: 0.35 }; t.piece(ell(84, 12.5, 10.5, 8.4), o); t.piece(circ(73.6, 23.6, 2.5), { ...o, R: 2.5 }); t.piece(circ(69, 28.8, 1.5), { ...o, R: 1.5 }); t.trait('M80.6 9.8q.2-3.8 3.7-3.8t3.5 3.3q0 2.4-2.5 3.7q-1.2.7-1.2 2.6', 1.3, '#3f5f80', { eff: [0.15, 0.2] }); t.g.fillStyle = '#3f5f80'; t.g.fill(new Path2D(circ(84.1, 17.7, 0.95))); },
  vapeur: t => { for (const x of [45, 51]) for (const [w, o] of [[2.2, 0.3], [0.9, 0.75]]) { t.g.filter = `blur(${w * 0.25 * t.s}px)`; t.trait(`M${x} 61.4q-2.4-2.6 0-5t.4-4.4`, w, '#ffffff', { o, eff: [0.4, 0.5] }); } t.g.filter = 'none'; },
  ronflement: t => { const { g } = t, G = g.createRadialGradient(53.4, 46.4, 0.5, 54.4, 47.6, 4.8); G.addColorStop(0, 'rgba(255,255,255,.25)'); G.addColorStop(0.7, 'rgba(176,216,238,.4)'); G.addColorStop(1, 'rgba(96,156,200,.9)'); g.fillStyle = G; g.fill(new Path2D(circ(54.4, 47.6, 4.7))); g.fillStyle = 'rgba(255,255,255,.95)'; g.fill(new Path2D('M51.2 46.8q.4-2.3 2.6-2.8q-1 .9-1.3 2.9z')); g.fill(new Path2D(circ(56.6, 50, 0.6))); },
  ame: t => { const D = 'M80 32c-3-3-8-7.5-8.2-14.5c-.2-6.7 3.5-11.5 8.5-11.5s8.7 4.7 8.3 11.3c-.3 5.5-2.8 9-6.2 12.2c-2.6 2.3-7 3.5-12.4 8.5c1-4.2 5.6-5.2 10-6z'; t.voile(D, '#cfe4ff', 0.55, 1.6, false); t.g.globalAlpha = 0.93; t.piece(D, { m: 'jade', c: ['#ffffff', '#dfeafa', '#b9cdea'], R: 7, ombre: 0, cerne: 0.25 }); t.g.globalAlpha = 1; for (const x of [77.2, 83.4]) { t.piece(ell(x, 16.5, 1.25, 1.7), { m: 'laque', c: '#3a4a68', R: 1.2, ombre: 0 }); t.voile(ell(x + (x < 80 ? -1.8 : 1.8), 20, 1.5, 0.9), '#f29aa8', 0.6, 0.4); } t.trait('M78.8 19.6q1.5 1.5 3 0', 0.55, '#3a4a68'); },
  goutte: t => { t.piece('M0 0c1.9 2.7 3 4.2 3 5.6a3 3 0 0 1-6 0c0-1.4 1.1-2.9 3-5.6z', { m: 'laque', c: ['#d6eefa', '#6fb2dc'], R: 3, ombre: 0, cerne: 0.5 }); },
  zz: t => { for (const [w, c] of [[1.7, '#ffffff'], [1, '#3f5f80']]) t.trait('M.6 .7h5.2M5.8 .7l-5 5.2M.8 5.9h5.2', w, c, { eff: [0.05, 0.1] }); },
  etoile4: t => { t.piece('M0-3.5q.6 2.9 3.5 3.5q-2.9.6-3.5 3.5q-.6-2.9-3.5-3.5q2.9-.6 3.5-3.5z', { m: 'or', c: '#f6c94c', R: 1.6, ombre: 0, cerne: 0.4 }); },
  coeur: t => { t.piece('M0 4.7c-3.3-1.9-4.5-4-4.3-5.9c.3-2.6 3.3-3.2 4.3-.8c1-2.4 4-1.8 4.3.8c.2 1.9-1 4-4.3 5.9z', { m: 'laque', c: ['#f28a98', '#d9485e'], R: 2.6, ombre: 0, cerne: 0.5 }); },
  elan: t => t.trait('M85 20q4.5 4 3.3 11M89.5 16q6 6.5 4.2 17', 0.9, '#7f9ab8', { eff: [0.4, 0.5], o: 0.8 }),
  choc: t => t.trait('M90.5 50l5-1.2M91.5 55h4.5M90.5 60l5 1.2', 1, '#d9a441', { eff: [0.1, 0.8] }),
});
['#e0566a', '#3f9fc4', '#efbb3c', '#5fae6a'].forEach((k, i) => { PIECE[`conf-${i + 1}`] = t => t.piece('M-2.2-1.1q2.2-.9 4.4 0v2.2q-2.2-.9-4.4 0z', { m: 'soie', c: [mele(k, '#ffffff', 0.25), k], R: 0.8, ombre: 0, cerne: 0.3 }); });
Object.assign(PIECE, VISAGE, {
  aura: (t, c, A) => A.aura?.(t, c), etincelles: (t, c, A) => A.etincelles?.(t, c),
  collier: (t, c) => {
    for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.05 + 0.9 * i / 12), x = 48 - Math.cos(a) * 13.5, y = 52 + Math.sin(a) * 8.5; t.piece(circ(x, y, 1.75), { m: 'laque', c: c.perle || '#7a3a1c', R: 1.7, ombre: 0.55, cerne: 0.7 }); }
    t.piece(circ(48, 63.2, 2.5), { m: 'or', c: OR, R: 1, ombre: 0.5, cerne: 0.7 }); t.piece(circ(48, 63.2, 1.7), { m: 'jade', c: c.jade || JADE, R: 1.6, ombre: 0.2, cerne: 0.6 });
  },
  gland: (t, c) => { t.piece('M46.9 65.3h2.2l.5 2h-3.2z', { m: 'or', c: OR, R: 0.8, ombre: 0 }); t.piece('M46.4 67.2h3.2l1.1 6.3q-2.7 1-5.4 0z', { m: 'soie', c: [c.ceinture, mele(c.ceinture, '#200808', 0.3)], R: 1.5, cerne: 0.5, ombre: 0, amp: 0.4, rel: q => creux(q, 'M47.2 68l-.7 5.8M48 68v6M48.8 68l.7 5.8', 0.25) }); },
  queue: (t, c, A) => A.queue?.(t, c), tete, 'oreille-g': (t, c, A) => A.oreille?.(t, c, 0), 'oreille-d': (t, c, A) => t.miroir(() => A.oreille?.(t, c, 1)),
});

/* ---------- Les autres animaux du village (marchands et passants) ---------- */
const plumes = (t, L, o = {}) => { for (const [d, k, r0 = 1.6, r1 = 0.7, b = 2] of L) { const T = Peintre.tube(d, r0, r1, b); t.piece(T.d, { m: 'plume', c: [mele(k, '#ffffff', 0.22), k], R: 2.6, sens: T.sens, long: 2.4, gros: 0.3, dens: 9, ombre: 0.4, cerne: 0.5, ...o }); } };
// Bec pointu (hibou, pigeon) : fermé, ou ouvert quand il parle
const becFin = (t, c, n, y = 44) => { if (['baille', 'rire', 'joie', 'rond', 'ondule'].includes(n)) { gueule(t, `M45.4 ${y + 3}q2.6 1 5.2 0l-.8 4.6q-1.8 1.2-3.6 0z`, ell(48, y + 6.6, 1.1, 1)); t.piece(`M45.8 ${y + 6.4}q2.2 1.5 4.4 0q-.5 3-2.2 3s-1.7-1.2-2.2-3z`, { m: 'corne', c: c.bec, R: 1.2, cerne: 0.7 }); }
  t.piece(`M44.3 ${y + 1.4}c.5-2.4 2.2-3 3.7-3s3.2.6 3.7 3c-.6 2-2.2 3-3.7 5.2c-1.5-2.2-3.1-3.2-3.7-5.2z`, { m: 'corne', c: c.bec, R: 2.4, cerne: 0.6, ombre: 0.45 }); };
export const VILLAGEOIS = {
  chat: {
    c: base({ face: '#f3a856', dos: '#e2903c', oreille: '#f5b6ae', museau: '#fffaf0', raie: '#b45c1c', nez: '#e07a80', queue: '#eb9d48', ...yeuxDe('#12240c', '#4a8a2c', '#bfe060'), ...robe('#8fd0a0', '#3f8f5a', '#1f5534', '#f6ecd0', '#a8442a', 'fleur') }),
    marques: (q, c) => { for (const x of [EL, ER]) plein(q, ell(x, 32, 4.6, 3.2), '#fff2dc', 8, 0.8); plein(q, 'M26 44q6 10 22 11q16-1 22-11l2 14h-48z', '#fffaf0', 14, 0.9); const r = (d, w) => ligne(q, d, w, c.raie, 1.2, 0.85);
      r('M48 14v9M43.5 15q.4 4 1.5 6.5M52.5 15q-.4 4-1.5 6.5', 1.7); deuxFoisQ(q, () => r('M23.5 31q4 .3 7 2.3M23 37q4 0 7 1.2', 1.6)); },
    museau: (t, c) => { museau(t, c, { rx: 9.5, ry: 6 }); truffe(t, c.nez, 'M45.5 42c1.2-1.1 3.8-1.1 5 0c.4 1.4-1.4 2.7-2.5 2.7s-2.9-1.3-2.5-2.7z'); },
    dessin: t => moustaches(t, '#8a6a50', 0.9),
    oreille: (t, c) => oreille(t, c, 'M39 17.5c-3-6-8.5-11.5-14.5-13.5c-2.5 7-1.5 15.5 3 22.5z', 'M35 17c-2.2-4-5.3-7.2-8.5-8.7c-1 4.3-.2 9.2 2.4 13.5z', { centre: [36, 28] }),
    queue: (t, c) => queue(t, c, 'M62 83c13 4 22-2 20-11s-8-8-3-17', 2.4, 1.6, { alb: q => { for (const d of ['M70 80l1 8', 'M76 78l3 8', 'M78 74l8 3', 'M77 69l9-1', 'M73 64l8-2']) ligne(q, d, 1.7, c.raie, 1); } }),
  },
  canard: {
    c: base({ face: '#ffdc58', dos: '#f6c634', fonce: '#b87a14', patte: '#fbd04a', patte2: '#d89a20', paup: '#ffd850', bec: ['#ffb04a', '#ee7c1c'], pied: ['#f08a2a', '#c8601a'], ...yeuxDe('#1c0f08', '#5a3416', '#b07a3c'), ...robe('#ffb8d4', '#e0709c', '#9c3a66', '#fff4e4', '#3f8f9a', 'fleur') }),
    matiere: 'plume', poil: { long: 2.2, gros: 0.32, dens: 11 }, joue: 0.5,
    marques: q => plein(q, ell(48, 24, 14, 8), '#fff0a0', 18, 0.7),
    dessin: (t, c) => plumes(t, [['M47 15.5q-4-3-3-8', c.face, 1.5, 0.3, 0.8], ['M48.5 15q-.5-5 3-8.5', c.face, 1.6, 0.3, 0.8], ['M50 15.5q3-2 6.5-2', c.face, 1.4, 0.3, 0.6]]),
    bouche: (t, c, n) => { if (['baille', 'rire', 'joie', 'rond', 'ondule'].includes(n)) { gueule(t, 'M41.5 46.5q6.5 1.5 13 0l-1.5 5.5q-5 3-10 0z', ell(48, 51, 3, 1.6)); t.piece('M42.5 51q5.5 2.6 11 0q-1 4-5.5 4s-4.5-1.5-5.5-4z', { m: 'corne', c: c.bec, R: 1.8, cerne: 0.7 }); } else t.piece('M41 48q7 2 14 0q-1.5 3.6-7 3.6s-5.5-1.5-7-3.6z', { m: 'corne', c: mele(c.bec[1], '#8a3a10', 0.25), R: 1.6, cerne: 0.7 });
      t.piece('M38.8 47c1.6-1.2 3.2-1.6 4.8-3.4c1.4-1.5 7.4-1.5 8.8 0c1.6 1.8 3.2 2.2 4.8 3.4c-1.6 2.4-5.2 3-9.2 3s-7.6-.6-9.2-3z', { m: 'corne', c: c.bec, R: 2.8, cerne: 0.6, ombre: 0.45 }); t.trait('M46 44.8l.6.4M50 44.8l-.6.4', 0.55, '#9a4a10'); },
    queue: (t, c) => plumes(t, [['M66 82q9 1 13-6', c.dos, 2.6, 0.5], ['M66 82q8-3 9-10', c.face, 2.2, 0.5], ['M66 83q10 4 16 0', c.dos, 2.2, 0.5]]),
  },
  hibou: {
    c: base({ face: '#b58658', dos: '#8a5c36', fonce: '#4a2c18', patte: '#a87848', patte2: '#6a4224', museau: '#f7e9cf', paup: '#f3e1c2', bec: ['#ffd070', '#d08a24'], ...yeuxDe('#3a1c00', '#d88a10', '#ffdc50'), ...robe('#b8a0e4', '#6a4aa0', '#3e2868', '#f6e2b0', '#b8862c', 'etoile') }),
    matiere: 'plume', poil: { long: 3, gros: 0.42, dens: 8 }, joue: 0,
    marques: (q, c) => { plein(q, 'M48 14l-9 12l9 10l9-10z', mele(c.dos, '#3a2010', 0.35), 6, 0.8); for (let y = 16; y < 56; y += 4.5) for (let x = 24; x < 74; x += 5) ligne(q, `M${x + (y % 9 ? 2.5 : 0)} ${y}l1 1.6l1-1.6`, 0.5, '#5a3820', 0.4, 0.6); },
    museau: (t, c) => { for (const x of [EL - 0.6, ER + 0.6]) t.piece(ell(x, 38.4, 10.2, 10.6), { m: 'plume', c: [c.museau, mele(c.museau, c.face, 0.35)], R: 5, force: 0.35, centre: [x, 38], long: 2.6, gros: 0.26, dens: 12, ombre: 0.35, cerne: 0.35 }); },
    dessin: t => { deuxFois(t, () => t.trait('M30.2 38.2a8.3 8.3 0 1 0 16.6 0a8.3 8.3 0 1 0-16.6 0', 0.85, '#8a6014', { o: 0.95, eff: [0, 0] })); t.trait('M46.6 37q1.4-1.2 2.8 0', 0.85, '#8a6014', { o: 0.95, eff: [0, 0] }); },
    bouche: (t, c, n) => becFin(t, c, n, 45),
    oreille: (t, c) => plumes(t, [['M34 20q-7-4-9.5-14', c.dos, 3.4, 0.3, 0.8], ['M37 18q-6-4-9-11', c.face, 2.6, 0.3, 0.6]], { ombre: 0.2 }),
    queue: (t, c) => plumes(t, [['M66 80q8 4 11 10', c.dos, 2.6, 1.2], ['M67 79q10 2 14 8', c.face, 2.4, 1.1]]),
  },
  pigeon: {
    c: base({ face: '#b4c2d2', dos: '#8c9cb0', fonce: '#46546a', patte: '#a4b2c4', patte2: '#6a788e', paup: '#a8b6c8', bec: ['#f2d8b0', '#b89468'], pied: ['#d86a5a', '#a03c34'], ...yeuxDe('#3a0c04', '#c8501c', '#ff9c48'), ...robe('#88c89c', '#2f8f5a', '#175436', '#fff6e2', '#d8a83c', 'plume') }),
    matiere: 'plume', poil: { long: 2.4, gros: 0.36, dens: 10 }, joue: 0.3,
    marques: q => { plein(q, 'M22 43q26 16 52 0v14h-52z', '#4fae8e', 7, 0.75); plein(q, 'M22 48q26 14 52 0v10h-52z', '#9a6ac4', 7, 0.7); plein(q, ell(48, 22, 12, 6), '#dce6f0', 14, 0.7); },
    dessin: (t, c) => plumes(t, [['M47 15q-2-3-1-6', c.face, 1.3, 0.3, 0.6], ['M49 15q1-3 4-4.5', c.face, 1.3, 0.3, 0.6]]),
    museau: t => t.piece('M44.6 44c.4-2.6 5.4-2.6 6.8 0q-3.4 1.8-6.8 0z', { m: 'peau', c: '#fbf6ee', R: 1.4, ombre: 0.3, cerne: 0.4 }),
    bouche: (t, c, n) => becFin(t, c, n, 44.6),
    queue: (t, c) => plumes(t, [['M66 80q8 4 12 10', '#5a687c', 2.6, 1.6], ['M67 79q10 2 15 8', c.dos, 2.6, 1.5], ['M67 78q11 0 17 5', c.face, 2.4, 1.3]]),
  },
  ours: {
    c: base({ face: '#94603c', dos: '#7a4a2c', oreille: '#c88a62', patte: '#7a4a2c', patte2: '#4e2c18', museau: '#ecd0a8', nez: '#241814', paup: '#8a5836', trait: '#f0dcc0', ...yeuxDe('#1a0c06', '#5a3018', '#b07a44'), ...robe('#e87a68', '#b8302a', '#741a1a', '#f0c04c', '#2e3a58', 'nuage') }),
    marques: (q, c) => plein(q, ell(48, 24, 12, 8), mele(c.face, '#ffe0b0', 0.35), 16, 0.7),
    museau: (t, c) => { museau(t, c, { y: 47.4, rx: 9, ry: 6.2, joues: false }); truffe(t, c.nez, 'M43.8 41.8c2.2-1.7 6.2-1.7 8.4 0c.6 1.9-2.2 4.2-4.2 4.2s-4.8-2.3-4.2-4.2z'); },
    dessin: (t, c) => meches(t, [['M46 16q-3-2.5-5.5-2', 1.5, 0.2], ['M48.5 15.5q0-3.5 2.5-5', 1.6, 0.2]], c.face),
    oreille: (t, c) => oreilleRonde(t, c, 28.4, 17.6, 8),
    queue: (t, c) => t.piece(circ(73, 79, 4.4), { c: c.dos, R: 5, centre: [71, 80], long: 2.6, dens: 18, ombre: 0 }),
  },
  tortue: {
    c: base({ ecaille: 1, face: '#a3cf78', dos: '#6f9e4c', patte: '#9cc872', patte2: '#5c8a40', fonce: '#4a7434', museau: '#e4f0c0', trait: '#3f5a2a', cil: '#24380f', paup: '#8cbc62', queue: '#86b45e', ...yeuxDe('#24140a', '#6a4a1c', '#c09a50'), ...robe('#f8bc6c', '#dc8a2c', '#94500f', '#8c3b22', '#b5281f', 'nuage') }),
    matiere: 'peau',
    marques: (q, c) => { plein(q, ell(48, 46, 17, 9), c.museau, 20, 0.85); for (const [x, y, r] of [[40, 19, 2.6], [48, 17, 3], [56, 19, 2.6], [32, 25, 2], [64, 25, 2], [44, 23.5, 1.6], [52.5, 23.5, 1.6], [27, 33, 1.5], [69, 33, 1.5]]) plein(q, ell(x, y, r, r * 0.8), c.fonce, 1.6, 0.55); },
    museau: t => narines(t, 43.6, 1.7, '#3f5a2a'),
    dessin: t => { deuxFois(t, () => meches(t, [['M43 28.5q-5-3-10.5 1', 1.8, 0.3, 0.5]], '#ffffff', { ombre: 0.35 })); meches(t, [['M44 54q-1.5 5 1 10', 2, 0.2, 0.5], ['M52 54q1.5 5-1 10', 2, 0.2, 0.5], ['M48 54q0 6 0 12.5', 2.3, 0.2, 0.6]], '#fffdf6'); },
    queue: (t, c) => queue(t, c, 'M64 84q8 1 12-4', 2.2, 0.4, { m: 'peau' }),
  },
};
// Leurs objets ; k : la couleur de la boutique
const BLANC = ['#ffffff', '#fbf7ee', '#e4dccb'], tissu = k => [mele(k, '#ffffff', 0.16), k, mele(k, '#1a0c10', 0.22)];
const PEINS = {
  tablier: (t, k) => {
    for (const d of ['M39.5 53.5l-4.5-5.5h3l4 5z', 'M56.5 53.5l4.5-5.5h-3l-4 5z']) t.piece(d, { m: 'lin', c: mele(k, '#1a0c10', 0.15), R: 1.2, ombre: 0.3 });
    t.piece('M39 53q9 2.2 18 0l1.8 9.5q6.2 9 7.7 18.5q-18.5 5-37 0q1.5-9.5 7.7-18.5z', { m: 'lin', c: tissu(k), R: 8, cerne: 0.8, ombre: 0.5, amp: 0.9, rel: q => creux(q, 'M37 68c-2 4-3.5 8-4 14M59 68c2 4 3.5 8 4 14M44 77v7M52 77v7', 1), alb: q => { ligne(q, 'M40.3 54.7q7.7 1.7 15.4 0', 0.45, mele(k, '#ffffff', 0.6)); ligne(q, 'M31.2 79.2q16.8 4.5 33.6 0', 0.5, mele(k, '#ffffff', 0.6)); } });
    t.piece('M41 68.5q7 1.6 14 0l-.8 7.5q-6.2 2-12.4 0z', { m: 'lin', c: mele(k, '#ffffff', 0.28), R: 2.4, cerne: 0.7, ombre: 0.35, alb: q => ligne(q, 'M41.6 70q6.4 1.5 12.8 0', 0.4, mele(k, '#1a0c10', 0.3)) });
  },
  toque: t => {
    for (const [x, y, r] of [[36.5, -1, 8], [59.5, -1, 8], [42, -7, 8.5], [54, -7, 8.5], [48, -3, 10]]) t.piece(circ(x, y, r), { m: 'lin', c: BLANC, R: r, ombre: 0.35, cerne: 0.4, amp: 0.8, rel: q => creux(q, `M${x} ${y + r}q-1-${r} ${(x - 48) * 0.2} -${r * 1.5}`, 1) });
    t.piece('M35.5 5q12.5 3 25 0l-.8 10.5q-11.7 3-23.4 0z', { m: 'lin', c: BLANC, R: 5, cerne: 0.6, ombre: 0.5, amp: 0.7, rel: q => creux(q, foi(8, i => `M${37.5 + i * 3} 7v9`).join(''), 0.8) });
  },
  casquette: (t, k) => {
    t.piece('M29.5 14.5c-1-12 7-19 18.5-19s19.5 7 18.5 19q-18.5 5-37 0z', { m: 'soie', c: tissu(k), R: 9, cerne: 0.8, amp: 0.7, rel: q => creux(q, 'M48-4v18M37-1q-3 7-3 15M59-1q3 7 3 15', 0.7) });
    t.piece('M29.6 10.5q18.4 5 36.8 0l.2 4.5q-18.6 5-37.2 0z', { m: 'soie', c: mele(k, '#1a0c10', 0.35), R: 2, cerne: 0.7, alb: q => ligne(q, 'M29.6 11.7q18.4 5 36.8 0', 0.5, OR) });
    t.piece('M30 15.5q18 4.5 36 0q1.5 2.5-3 4.8q-15 4-30 0q-4.5-2.3-3-4.8z', { m: 'laque', c: ['#3c4c6c', '#1c2638'], R: 2.4, cerne: 0.7, ombre: 0.55 });
    t.piece(circ(48, 6.5, 3.2), { m: 'or', c: OR, R: 1.6, ombre: 0.4 }); t.piece(circ(48, 6.5, 1.6), { m: 'laque', c: '#c8302a', R: 1.2, ombre: 0 });
  },
  groom: (t, k) => {
    t.piece('M35-.5q13-4 26 0l1 14.5q-14 4-28 0z', { m: 'soie', c: tissu(k), R: 7, cerne: 0.8, amp: 0.5 });
    t.piece(ell(48, -0.7, 13, 2.5), { m: 'soie', c: mele(k, '#ffffff', 0.14), R: 2, ombre: 0 });
    for (const y of [2.5, 11.5]) t.piece(`M34.${y > 5 ? 2 : 8} ${y - 1}q13.5 4 ${y > 5 ? 27.6 : 26.4} 0v2q-13.5 4-${y > 5 ? 27.6 : 26.4} 0z`, { m: 'or', c: OR, R: 0.9, ombre: 0.3 });
    t.piece(circ(48, 7.8, 2), { m: 'or', c: OR, R: 1.4, ombre: 0.4 });
  },
  parapluie: (t, k) => {
    t.piece('M72.7-38h1.6v104h-1.6z', { m: 'bois', c: '#8a5226', R: 0.9, ombre: 0 });
    const D = 'M24-6c6-22 24-34 49.5-36c22 2 34 14 38 36q-5-3-9.5 1q-6-4-12 .8q-6-4-12.5.6q-6.5-4.5-13 0q-6.5-4.5-12.5-.6q-6-4.8-12-.8q-4.5-4-16-1z', N = [24, 40, 52, 64.5, 77.5, 90, 102, 111.5];
    t.piece(D, { m: 'papier', c: tissu(k), R: 13, cerne: 0.8, ombre: 0, amp: 0.8,
      rel: q => { creux(q, N.map(x => `M73.5-42Q${(x + 73.5) / 2 + (x - 73.5) * 0.12} -30 ${x} -5`).join(''), 0.8); },
      alb: q => { q.save(); q.clip(new Path2D(D)); for (const [y, w] of [[-13, 0.6], [-11, 0.35]]) ligne(q, `M20 ${y + 6}Q67 ${y - 10} 116 ${y + 6}`, w, OR); for (const [x, y, e] of [[47, -19, 1.5], [68, -25, 1.7], [90, -20, 1.5]]) brode(q, 'fleur', x, y, e, '#fff3d8', 0.42); q.restore(); ligne(q, N.slice(1, -1).map(x => `M73.5-42Q${(x + 73.5) / 2 + (x - 73.5) * 0.12} -30 ${x} -5`).join(''), 0.3, mele(k, '#1a0c10', 0.5), 0, 0.7); } });
    t.piece('M71.8-45.5h3.4l1 4.5h-5.4z', { m: 'bois', c: '#6a3a1a', R: 1.6, ombre: 0 });
  },
  corps: t => { const c = VILLAGEOIS.chat.c; t.piece('M20 66c-1-8 6-13.5 16-13.5c8 0 14 1.5 22-.5c9-2 18 3 18 12c0 8-7 12-15 11.5c-9-.5-16 1.5-26 1.5c-9 0-14.5-4-15-11z', { c: [c.face, mele(c.face, c.raie, 0.35)], R: 11, long: 2.4, dens: 16, ombre: 0, cerne: 0.3, sens: () => [-1, 0.25], alb: q => { for (const x of [28, 35, 42, 49, 56]) ligne(q, `M${x} 51q-3 6 0 12`, 2.2, c.raie, 1, 0.85); plein(q, 'M28 74q20 5 44-2v8h-44z', '#fffaf0', 5, 0.9); } }); },
  patte: t => { const c = VILLAGEOIS.chat.c, T = Peintre.tube('M48 68v19', 4, 3); t.piece(T.d, { c: [c.dos, c.face], R: 3.6, sens: T.sens, long: 1.8, dens: 16, ombre: 0, cerne: 0.3, alb: q => ligne(q, 'M43 77q5 1.5 10 0', 1.7, c.raie, 1, 0.8) }); t.piece(ell(49, 88.5, 4.6, 3.2), { c: '#fffaf0', R: 3.2, long: 1.2, dens: 16, ombre: 0.2, cerne: 0.3 }); },
  carapace: t => {
    const D = 'M48 40c-24 0-38 14-38 28s10 18 38 18s38-4 38-18s-14-28-38-28z';
    t.piece(D, { m: 'corne', c: ['#8a7034', '#5c6a30', '#38481f'], R: 12, cerne: 0.9, ombre: 0, amp: 0.9,
      rel: q => { let d = ''; for (let r = 0; r < 6; r++) for (let i = -5; i < 6; i++) { const x = 48 + i * 13 + (r % 2) * 6.5, y = 42 + r * 9; d += `M${x} ${y - 6}l6.5 3v6l-6.5 3l-6.5-3v-6z`; } creux(q, d, 1.1); },
      alb: q => { for (let r = 0; r < 6; r++) for (let i = -5; i < 6; i++) { const x = 48 + i * 13 + (r % 2) * 6.5, y = 42 + r * 9; plein(q, `M${x} ${y - 3.6}l4 2v3.5l-4 2l-4-2v-3.5z`, '#c0a850', 2, 0.55); ligne(q, `M${x} ${y - 6}l6.5 3v6l-6.5 3l-6.5-3v-6z`, 0.5, '#2a3416', 0, 0.8); } ligne(q, D, 3, '#d8c070', 1, 0.6); } });
  },
};
export function objet(nom, k, s = 3) {
  const [x, y, l, h] = CADRES_OBJETS[nom], t = new Peintre([x, y, l, h], Math.max(8, s * 2)); PEINS[nom](t, k);
  const c = document.createElement('canvas'); c.width = l * s; c.height = h * s; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(t.c, 0, 0, c.width, c.height); return c;
}

/* ---------- Planche et poses entières ---------- */
const S = 6; // pixels par unité dans la planche (une mascotte : 576 px)
const profil = m => { const l = m.endsWith('-legende'), a = m.replace('-legende', ''), A = ANIMAUX[a] || VILLAGEOIS[a] || SAUVAGES[a]; return l ? [{ ...A.c, ...LEGENDES[a].c }, { ...A, ...LEGENDES[a] }] : [A.c, A]; };
// Les pièces sont peintes deux fois plus grandes, puis réduites : traits et poils plus fins
function peinsPiece(nom, m, s) { const [c, A] = profil(m), [x, y, l, h, k = 1] = PIECES[nom], t = new Peintre([x, y, l, h], s * k * 2); PIECE[nom]?.(t, c, A); return t.c; }
export function planche(m, s = S) {
  const c = document.createElement('canvas'); c.width = PLANCHE.L * s; c.height = PLANCHE.H * s; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
  for (const n in PIECES) { const [, , l, h, k = 1] = PIECES[n], [x, y] = PLANCHE.place[n]; g.drawImage(peinsPiece(n, m, s), x * s, y * s, l * k * s, h * k * s); }
  return c;
}
// Une pose à plat (vignettes, vitrine) ; places : { dessous, cou, dessus, cote } → image de l'accessoire
const garde = new Map();
export const posePlate = (pose, m, px, places = {}, s = Math.max(4, px / 96)) => plat(arbre(pose, m), m, px, places, s);
export function plat(noeuds, m, px, places, s) {
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.scale(px / 96, px / 96);
  const pose1 = n => {
    if (n[0] === '@') { const i = places[n.slice(1)]; if (i) g.drawImage(i, 0, 0, 96, 96); return; }
    if (typeof n === 'string') { const [x, y, l, h] = PIECES[n], k = `${m}/${n}/${s}`; if (!garde.has(k)) garde.set(k, peinsPiece(n, m, s)); g.drawImage(garde.get(k), x, y, l, h); return; }
    const [cls, x, y, r, ...L] = n; if (cls === 'p-cligne') return; g.save();
    if (cls === 'oeil') { g.translate(x, 0); g.beginPath(); g.ellipse(OEIL[0] + OEIL[2] / 2, OEIL[1] + OEIL[3] / 2, OEIL[2] / 2, OEIL[3] / 2, 0, 0, 7); g.clip(); }
    else { const [dx = 0, dy = 0, a = 0, ky = 1, k = 1] = r || []; g.translate(x + dx, y + dy); g.rotate(a * Math.PI / 180); g.scale(k, k * ky); g.translate(-x, -y); }
    L.forEach(pose1); g.restore();
  };
  noeuds.forEach(pose1); return c;
}
// Le visage seul, pour l'image de profil
export function visage(m, px) { const p = posePlate('forme', m, px * 2, {}, 8), c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), k = px * 2 / 96; g.imageSmoothingQuality = 'high'; g.save(); g.beginPath(); g.rect(0, 0, px, px); g.clip(); g.drawImage(p, 17 * k, 5 * k, 62 * k, 62 * k, 0, 0, px, px); g.restore(); return c; }
// Les bêtes du jardin (tools/hd/betes.js) : leurs têtes à elles, et les gestes du peintre qu'elles partagent avec les mascottes
export const SAUVAGES = {};
export { ligne, plein, creux, bosse, doigts, museau, truffe, narines, moustaches, meches, corne, oreille, oreilleRonde, base, yeuxDe, deuxFois, deuxFoisQ, gueule, tuiles, OR };
