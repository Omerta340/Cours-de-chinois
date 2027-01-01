// Les bêtes du jardin et le dragon du défilé, peints par le peintre des mascottes (matiere.js), pièce par pièce :
// un corps d'animal, une tête (celle d'une mascotte ou la sienne), et à part ce qui bouge (queue, ailes, yeux qui clignent).
// Tout est mesuré dans les unités des mascottes ; k : combien il en faut pour une unité du jardin. (0, 0) : le pied, au sol.
import { gongbi } from './gongbi.js';
import { Peintre, mele, alea } from './matiere.js';
import { ANIMAUX, VILLAGEOIS, SAUVAGES, plat, ligne, plein, creux, bosse, doigts, museau, truffe, narines, moustaches, meches, corne, oreille, oreilleRonde, base, yeuxDe, deuxFois, deuxFoisQ, OR } from './pantin.js';
import { circ, ell } from '../../js/art-encre.js';

const foi = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const poil = (t, d, c, R, o) => t.piece(d, { c, R, long: 2.3, gros: 0.17, dens: 15, cerne: 0.3, ombre: 0.35, ...o });
const tube = (t, d, r0, r1, c, o = {}) => { const T = Peintre.tube(d, r0, r1, o.bosse || 0); poil(t, T.d, c, Math.max(r0, r1) + (o.bosse || 0) * 0.6, { sens: T.sens, ...o }); };
// Des deux côtés : tel quel, puis en miroir
const paire = (t, f) => { f(1); t.dans(q => q.scale(-1, 1), () => f(-1)); };
const paireQ = (q, f) => { f(); q.save(); q.scale(-1, 1); f(); q.restore(); };
const pied = (t, c, x, y, rx, ry, k = 3) => { poil(t, ell(x, y, rx, ry), c, ry, { centre: [x, y - ry * 1.4], long: 1.5, dens: 14 }); doigts(t, { patte2: Array.isArray(c) ? c.at(-1) : c }, foi(k - 1, i => `M${x + (i - (k - 2) / 2) * rx * 0.62} ${y + ry * 0.25}v${ry * 0.55}`).join('')); };

/* ---------- Les têtes : celles des mascottes, et quatre têtes sauvages ---------- */
const BLANC = '#fffaf0';
Object.assign(SAUVAGES, {
  renard: {
    c: base({ face: '#ee7f30', dos: '#dd6a1e', oreille: '#f6d8c0', museau: BLANC, nez: '#241a1c', trait: '#4a2414', queue: '#e8742a', ...yeuxDe('#2a1404', '#a8661a', '#f2bc4a') }),
    face: 'M23.4 33c0-12.4 10.8-19 24.6-19s24.6 6.6 24.6 19c2.4 3.4 2.6 6.4 0 9c-6 5.4-14 12.4-24.6 12.8c-10.6-.4-18.6-7.4-24.6-12.8c-2.6-2.6-2.4-5.6 0-9z',
    marques: q => { plein(q, 'M16 41q15-5 25 5q3.5 2.4 7-3q3.5 5.4 7 3q10-10 25-5l-8 22h-48z', BLANC, 5, 0.97); plein(q, ell(48, 24, 5, 9), '#c2510f', 14, 0.45); },
    museau: (t, c) => { museau(t, c, { y: 47.6, rx: 8, ry: 5.6 }); truffe(t, c.nez, 'M44.6 41.8c1.8-1.5 5-1.5 6.8 0c.5 1.6-1.8 3.6-3.4 3.6s-3.9-2-3.4-3.6z'); },
    dessin: (t, c) => { moustaches(t, '#6a4030', 0.7); meches(t, [['M46 15.5q-3-2.5-6-2', 1.5, 0.2], ['M48.5 14.8q0-3.6 3-5', 1.6, 0.2]], c.face); },
    oreille: (t, c) => oreille(t, c, 'M40.5 17.5c-3-7.6-9-15-15.5-17.5c-3 8-2.4 18.4 3 26z', 'M36.4 17.6c-2.4-5-5.6-9.6-9.4-12c-1.4 5.4-.6 11.8 2.2 16.8z', { centre: [36, 28], alb: q => plein(q, 'M16-4h16l-5 13h-9z', '#33201c', 5, 0.95) }),
  },
  ecureuil: {
    c: base({ face: '#c4622e', dos: '#a84c20', oreille: '#eab894', museau: '#fff2dc', nez: '#8a4238', trait: '#4a2010', queue: '#b85624', ...yeuxDe('#150a06', '#4a2410', '#9a5c30') }),
    marques: q => { plein(q, 'M22 45q12-2 20 3q6 2 12 0q8-5 20-3l-6 14h-40z', '#fff2dc', 7, 0.92); for (const x of [38.6, 57.4]) plein(q, ell(x, 37.5, 7, 7.6), '#ffe9cc', 5, 0.55); },
    museau: (t, c) => { museau(t, c, { rx: 7.6, ry: 5.2 }); truffe(t, c.nez, 'M46 42.2c1.1-1.1 2.9-1.1 4 0c.4 1.1-1 2.3-2 2.3s-2.4-1.2-2-2.3z'); },
    dessin: t => moustaches(t, '#5a3020', 0.6),
    bouche: (t, c, n) => ANIMAUX.rat.bouche(t, c, n),
    oreille: (t, c) => { meches(t, [['M27.6 12q-3-6-2.6-13', 1.9, 0.2, 0.7], ['M30 11q-1-6 1-12', 1.7, 0.2, 0.6], ['M25.6 13q-4-5-5-11', 1.5, 0.2, 0.5]], mele(c.dos, '#2a100a', 0.35), { ombre: 0 }); oreille(t, c, 'M38.5 18c-1.6-6-6-10.4-11.4-11c-3.4 4.4-3.2 12 .8 18z', 'M35 18c-1.4-3.8-4-6.8-7-7.6c-1.8 3.2-1.4 7.6.8 11.4z', { centre: [36, 28] }); },
  },
  herisson: {
    c: base({ face: '#ecd2ac', dos: '#a8804e', oreille: '#d9a682', museau: '#fff4e0', nez: '#241a1c', trait: '#5a3c24', ...yeuxDe('#120a06', '#3e2412', '#8a5c34') }),
    face: 'M24.4 35c0-13 10.6-19.4 23.6-19.4s23.6 6.4 23.6 19.4c0 7-3.6 11.4-9.4 14.8c-4 2.6-8.4 5-14.2 5s-10.2-2.4-14.2-5c-5.8-3.4-9.4-7.8-9.4-14.8z',
    marques: q => { plein(q, ell(48, 21, 21, 9), '#8a6238', 10, 0.8); plein(q, ell(48, 47, 12, 8), '#fff4e0', 12, 0.8); },
    museau: (t, c) => { museau(t, c, { y: 46.8, rx: 7.6, ry: 5.8 }); truffe(t, c.nez, 'M43.8 41c2-2.2 6.4-2.2 8.4 0c.7 2.2-2.2 4.6-4.2 4.6s-4.9-2.4-4.2-4.6z'); },
    oreille: (t, c) => oreilleRonde(t, c, 27, 24, 6, { dedans: c.oreille }),
  },
  cerf: {
    c: base({ face: '#c9834a', dos: '#b06c36', oreille: '#f2cdb0', museau: '#fdf1de', nez: '#2a1c1a', trait: '#4a2c18', corne: ['#7a5630', '#c79f68', '#f4e3c0'], ...yeuxDe('#180c06', '#5a3014', '#b87c40') }),
    face: 'M26 33.4c0-12.6 9.6-19.2 22-19.2s22 6.6 22 19.2c0 6-2.6 9.4-7.2 12.6c-3.4 3.4-6.6 9.4-14.8 9.4s-11.4-6-14.8-9.4c-4.6-3.2-7.2-6.6-7.2-12.6z',
    marques: q => { for (const x of [38.6, 57.4]) plein(q, ell(x, 36.6, 7.4, 8), '#fbe6c8', 5, 0.7); plein(q, 'M44 14h8l-1.6 24h-4.8z', '#8f5226', 5, 0.5); for (const [x, y] of [[41, 22], [55, 22], [44.5, 18.4], [51.5, 18.4]]) plein(q, circ(x, y, 1.15), BLANC, 1.4, 0.9); },
    bois: (t, c) => deuxFois(t, () => { corne(t, 'M41 17c-2-7-9-10-10-18c-.6-5 1.4-9.4 5-13', c.corne, 2, 0.6, 3); corne(t, 'M34.4 6c-5 0-9.4-2-11.6-7', c.corne, 1.5, 0.5); corne(t, 'M31-1c3.4-1.4 6-4 7-8', c.corne, 1.4, 0.45); }),
    museau: (t, c) => { museau(t, c, { y: 48.4, rx: 8, ry: 6.2, joues: false }); truffe(t, c.nez, 'M43.4 43c2-1.8 7.2-1.8 9.2 0c.6 2-2.4 4.4-4.6 4.4s-5.2-2.4-4.6-4.4z'); },
    dessin: (t, c) => meches(t, [['M46 16q-3-3-6-2.6', 1.5, 0.2], ['M48.4 15q.2-3.6 3-5', 1.6, 0.2]], c.face),
    oreille: (t, c) => oreille(t, c, 'M31 25.5c-6.5-5-15.5-7-22-4.6c2.4 6.6 11 11.4 20.4 10.6z', 'M28.4 26.6c-4.6-3-10.4-4.6-15-4c2.6 4 8.4 6.6 14.4 6.6z', { centre: [36, 28] }),
  },
});
SAUVAGES.buffle = { ...ANIMAUX.boeuf, c: { ...ANIMAUX.boeuf.c, face: '#6b6572', dos: '#4e4a58', fonce: '#262230', paup: '#6b6572', oreille: '#a88a92', museau: '#a89aa0', corne: ['#3a3438', '#8d8078', '#e9dcc4'], houppe: '#3c3844', joue: 0.2 },
  marques: q => plein(q, ell(48, 28, 12, 12), '#8d8694', 16, 0.5), avant: null, bois: (t, c) => deuxFois(t, () => corne(t, 'M35 20c-12 3-25 0-28-11c-1.6-6 1.4-11.4 7-14', c.corne, 4.2, 0.6, 9)) };

SAUVAGES.duc = { ...VILLAGEOIS.hibou, dessin: null }; // un hibou sans les lunettes du marchand

// Une tête posée, le menton en (x, y), à l'échelle h : la tête aux yeux clos, et par-dessus les yeux ouverts (ils s'effacent un instant : il cligne)
const tete = (m, x, y, { h = 1, a = 0, bouche = 'sourire', regard = [0, 0], sourcils } = {}) => {
  const pose = (t, L) => t.dans(q => { q.translate(x, y); q.rotate(a * Math.PI / 180); q.scale(h, h); q.translate(-48, -54); }, () => { const px = Math.ceil(96 * 1.35 * t.s * h); t.g.drawImage(plat([['g', 0, 0, [16, 20, 0, 1, 0.74], ...L]], m, px, {}, px / 96), -16 / 0.74, -20 / 0.74, 96 / 0.74, 96 / 0.74); });
  return {
    // les oreilles et les cornes d'une tête sauvage dépassent du cadre des mascottes : peintes droit sur la pièce
    tete: t => { const A = SAUVAGES[m]; if (A) t.dans(q => { q.translate(x, y); q.rotate(a * Math.PI / 180); q.scale(h, h); q.translate(-48, -54); }, () => { A.bois?.(t, A.c); deuxFois(t, () => A.oreille?.(t, A.c)); }); pose(t, [...(A ? [] : ['oreille-g', 'oreille-d']), 'tete', 'clos', ...(sourcils ? [sourcils] : []), bouche]); },
    yeux: t => pose(t, ['yeux', ...[0, 18.8].map(d => ['oeil', d, 0, 0, ['g', 0, 0, regard, 'iris']]), 'cils']),
  };
};
const c = { chat: VILLAGEOIS.chat.c, lapin: ANIMAUX.lapin.c, singe: ANIMAUX.singe.c, bao: ANIMAUX.bao.c, hibou: VILLAGEOIS.hibou.c, ...Object.fromEntries(Object.entries(SAUVAGES).map(([n, A]) => [n, A.c])) };
const rayures = (q, k, L, w = 1.7) => { for (const d of L) ligne(q, d, w, k, 1.2, 0.8); };

/* ---------- Une plume, et des rangs de plumes ---------- */
function plume(t, x, y, a, l, w, coul, { bout, tige = 0.5, ...o } = {}) {
  t.dans(q => { q.translate(x, y); q.rotate(a * Math.PI / 180); }, () => {
    t.piece(`M0 ${-w * 0.3}C${l * 0.3} ${-w * 0.6} ${l * 0.82} ${-w * 0.56} ${l} 0C${l * 0.82} ${w * 0.56} ${l * 0.3} ${w * 0.6} 0 ${w * 0.3}z`, { m: 'plume', c: coul, R: w * 0.6, sens: (u, v) => [1, v / w * 1.3], long: Math.min(3, l * 0.2), gros: 0.24, dens: 9, ombre: 0.38, cerne: 0.5, alb: bout && (q => { plein(q, `M${l * (bout[1] ?? 0.7)} ${-w}h${l}v${2 * w}h${-l}z`, bout[0], 3, 0.95); }), ...o });
    if (tige) t.trait(`M${l * 0.04} 0L${l * 0.94} 0`, Math.min(0.5, w * 0.12), mele(Array.isArray(coul) ? coul[0] : coul, '#ffffff', 0.55), { o: tige, eff: [0.05, 0.7] });
  });
}
const entre = (a, b, u) => a + (b - a) * u;
// n plumes de p0 à p1 ; angles, longueurs, largeurs : [au début, à la fin]
const rang = (t, n, p0, p1, A, L, l, coul, o) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0; plume(t, entre(p0[0], p1[0], u), entre(p0[1], p1[1], u), entre(A[0], A[1], u), entre(L[0], L[1], u), entre(l[0], l[1], u), coul, o); } };

// Une aile déployée, de l'épaule S au poignet W : rémiges au bout (n, angles A, longueurs L, largeurs l), puis le long du bras (m) jusqu'à l'angle A2, et deux rangs de couvertures
function aile(t, { S, W, n = 9, A, L, l, c, bout, m = 8, A2, L2, l2 = l[1], c2 = c, bout2 = bout, c3, c4, r = 3, tige }) {
  const P = u => [entre(W[0], S[0], u), entre(W[1], S[1], u)], o = { tige };
  rang(t, m, S, P(0.1), [A2, A[1]], [L2, L[1] * 0.96], [l2, l[1]], c2, { bout: bout2, ...o }); rang(t, n, P(0.14), W, [A[1], A[0]], [L[1], L[0]], [l[1], l[0]], c, { bout, ...o });
  const k = n + m - 4; rang(t, k, S, W, [A2, A[0]], [L2 * 0.62, L[0] * 0.5], [l2 * 0.95, l[0] * 0.95], c3, o); rang(t, k, S, W, [A2 - 4, A[0] + 4], [L2 * 0.36, L[0] * 0.28], [l2 * 0.85, l[0] * 0.85], c4, { tige: 0.25 });
  tube(t, `M${S}L${W}`, r * 1.25, r * 0.8, c4, { m: 'plume', long: 2.4, gros: 0.3, dens: 9, cerne: 0.35 });
}
const P = { m: 'plume', long: 2.6, gros: 0.32, dens: 9 };
// Un œil d'oiseau, de profil : cercle sombre, iris, pupille, reflets
function oeil(t, x, y, r, iris = ['#2a1408', '#7a4418'], cerclage = '#161012') {
  t.piece(circ(x, y, r * 1.28), { m: 'peau', c: cerclage, R: r, ombre: 0.3, cerne: 0.3 }); t.piece(circ(x, y, r), { m: 'laque', c: iris, R: r * 1.2, ombre: 0, cerne: 0.4 }); t.piece(circ(x, y, r * 0.58), { m: 'laque', c: '#0c0808', R: r, ombre: 0, cerne: 0 });
  plein(t.g, circ(x - r * 0.3, y - r * 0.36, r * 0.27), '#ffffff'); plein(t.g, circ(x + r * 0.34, y + r * 0.4, r * 0.13), '#ffffff', 0, 0.8);
}
const bec = (t, d, coul, R, o) => t.piece(d, { m: 'corne', c: coul, R, cerne: 0.7, ombre: 0.4, ...o });
const griffe = (t, d, r0, r1, coul) => t.piece(Peintre.tube(d, r0, r1).d, { m: 'corne', c: coul, R: r0 * 1.1, cerne: 0.65, ombre: 0.35 });

/* ---------- Les oiseaux ---------- */
const NEIGE = ['#ffffff', '#dde6f0'];
const petitOiseau = C => ({ // moineau, pigeon, canari : tourné vers la droite ; posé (aile pliée), en vol (l'aile à part)
  ...(C.vol && { vol: t => corpsOiseau(t, C, true), aile: t => aile(t, { S: [-2, -30], W: [-12, -52], n: 6, A: [-128, -158], L: [30, 24], l: [8, 8], c: C.remige, m: 5, A2: -186, L2: 20, c3: C.couv, c4: C.dos, r: 3.4 }) }),
  pose: t => corpsOiseau(t, C, false),
});
function corpsOiseau(t, C, vol) {
  rang(t, 4, [-18, -26], [-20, -22], [182, 170], [34, 32], [7, 7], C.queue, { bout: C.barre && [C.barre, 0.78] });
  if (!vol) for (const x of [-2, 7]) { griffe(t, `M${x} -9L${x + 1.4} 0`, 1.3, 1, C.pattes); griffe(t, `M${x + 1.4} -.6l6 .8`, 1, 0.5, C.pattes); griffe(t, `M${x + 1.4} -.6l-4 .8`, 1, 0.5, C.pattes); }
  t.piece('M-24 -28C-16 -44 8 -50 22 -44C32 -38 32 -20 20 -11C8 -4 -10 -8 -18 -17C-22 -21 -26 -24 -24 -28z', { ...P, c: [C.corps, C.ventre], R: 15, sens: () => [-1, 0.35], cerne: 0.4, alb: q => { plein(q, 'M36 -34C30 -18 6 -12 -20 -18V4H40z', C.ventre, 9, 0.95); C.gorge?.(q); } });
  t.piece(ell(24, -50, 14, 12.4), { ...P, long: 2, c: C.tete, R: 11, centre: [36, -50], cerne: 0.3, ombre: 0.2, alb: C.masque });
  bec(t, C.bec || 'M36.4 -53.6C41 -53 45 -50.6 47.4 -48.4C44 -46.8 40 -46.4 36.6 -46.8z', C.becC, 3); t.trait('M36.6 -49.6q5 -.2 10 1', 0.5, '#4a2c14'); oeil(t, 29, -52.4, 2.7, C.iris);
  if (!vol) { rang(t, 4, [-2, -30], [-8, -22], [166, 176], [36, 30], [7.4, 7.4], C.remige, { bout: C.boutAile }); rang(t, 5, [4, -36], [-4, -20], [160, 180], [19, 17], [7.4, 7], C.couv, { bout: C.barreAile }); rang(t, 5, [10, -38], [4, -20], [158, 184], [12, 11], [7, 6.6], C.dos, { tige: 0.25 }); }
}
const canard = m => ({ corps: t => { // sarcelle mandarine, sur l'eau, tournée vers la gauche
  const F = m ? ['#eeb066', '#c9823c'] : ['#c2ab8e', '#8f7860'];
  rang(t, 4, [30, -14], [30, -8], [-24, 2], [20, 18], [7, 7], m ? ['#4c4a78', '#26243c'] : ['#8d7862', '#5a4a3c']);
  t.piece('M-34 1C-38 -16 -26 -28 -6 -29C16 -31 32 -22 38 -10C40 -4 34 1 26 2C6 4 -20 4 -34 1z', { ...P, c: F, R: 17, sens: () => [1, 0.1], cerne: 0.4, alb: q => { if (m) { for (let i = 0; i < 22; i++) ligne(q, `M${-14 + i * 2.1} -20q3 10 1 22`, 0.4, '#7a4416', 0.5, 0.5); plein(q, 'M22 -6h20v12h-20z', BLANC, 7, 0.6); } else { const r = alea(3); for (let i = 0; i < 70; i++) plein(q, ell(-30 + r() * 54, -22 + r() * 22, 1.7, 1.1), '#f4e8d6', 0.8, 0.85); } plein(q, 'M-40 -2h84v8h-84z', '#fff4e4', 7, 0.7); } });
  t.piece('M-36 1C-42 -14 -38 -30 -24 -34C-14 -28 -14 -10 -18 3z', { ...P, c: m ? ['#8a3a72', '#4e1c40'] : ['#cdb99c', '#a08a70'], R: 11, sens: () => [0.3, 1], cerne: 0.35, alb: m ? null : q => { const r = alea(9); for (let i = 0; i < 26; i++) plein(q, ell(-40 + r() * 24, -28 + r() * 28, 1.4, 1), '#fff4e0', 0.8, 0.85); } });
  if (m) for (const [d, k] of [['M-20 -30C-14 -20 -14 -8 -18 2', '#1c1420'], ['M-17.6 -30C-11.6 -20 -11.6 -8 -15.4 2', BLANC], ['M-14.8 -29C-9 -20 -9 -8 -12.6 2', '#1c1420'], ['M-12.4 -28C-6.6 -19 -6.6 -8 -10 2', BLANC]]) t.piece(Peintre.tube(d, 1.5, 1.1).d, { ...P, c: k, R: 1.6, long: 1.4, ombre: 0.2, cerne: 0.25 });
  rang(t, 4, [6, -22], [0, -14], [6, 14], [34, 30], [7.4, 7.4], m ? ['#5a5490', '#2c2a4e'] : ['#7d6a58', '#54463a'], { bout: [m ? '#e8ecf4' : '#e6dcc8', 0.9] }); rang(t, 5, [0, -26], [-6, -12], [2, 22], [19, 17], [7, 7], m ? ['#b8743a', '#7e4a20'] : ['#a08a72', '#6f5c4a']);
  if (m) { t.piece('M-2 -24C0 -42 12 -52 22 -44C22 -34 16 -24 8 -20z', { ...P, c: ['#ff9c3a', '#d8621a'], R: 7, sens: () => [0.35, -1], cerne: 0.6, alb: q => ligne(q, 'M1 -22C3 -40 12 -49 21 -43', 1.6, BLANC, 0.5) }); t.trait('M4 -22C8 -32 13 -38 18 -42', 0.5, '#8a3c0c'); }
  // le cou, la tête
  tube(t, 'M-24 -24C-26 -32 -26 -36 -27 -40', 9, 7.4, m ? ['#d8752a', '#b0501a'] : ['#a89c92', '#8a7e76'], { ...P, cerne: 0.3 });
  if (m) for (let i = 0; i < 9; i++) { const u = i / 8; t.piece(Peintre.tube(`M${-33 + u * 9} ${-43 + u * 3}Q${-34 + u * 10} ${-30 + u * 2} ${-37 + u * 22} ${-20 - u * 3}`, 1.5, 0.3, 0.7).d, { ...P, c: ['#ffb24a', '#d86a1c'], R: 1.8, sens: () => [0, 1], cerne: 0.4 }); }
  t.piece(m ? 'M-40 -42C-41 -52 -32 -58 -22 -56C-12 -55 -4 -48 2 -36C-6 -40 -12 -40 -18 -36C-26 -32 -38 -34 -40 -42z' : 'M-40 -42C-41 -51 -33 -56 -24 -55C-15 -54 -9 -48 -6 -39C-12 -40 -14 -38 -18 -36C-26 -32 -38 -34 -40 -42z', { ...P, c: m ? ['#1f7a5c', '#a83a1e', '#7a2a16'] : ['#8f8882', '#726a66'], R: 9, sens: () => [1, 0.35], cerne: 0.35, alb: q => { if (m) { plein(q, 'M-44 -62h26l-8 11q-10 -1 -18 3z', '#17604a', 4, 0.9); plein(q, 'M-38 -47C-28 -54 -14 -52 -1 -37C-12 -42 -20 -42 -28 -38C-34 -36 -38 -40 -38 -47z', BLANC, 2, 0.97); } } });
  if (!m) t.trait('M-30 -46C-24 -47 -16 -45 -9 -40', 1.3, BLANC, { eff: [0.1, 0.6] });
  bec(t, 'M-38.4 -47C-44 -46 -49 -44 -53 -40.6C-49 -38 -43 -38 -38.6 -39.6z', m ? ['#f0604a', '#b8281e'] : ['#c8a096', '#8a6a62'], 4); t.trait('M-39 -42q-7 0 -13 1.2', 0.5, '#5a1810'); oeil(t, -31.6, -45.6, 2.5, ['#1c0c06', '#6a3414'], m ? '#161012' : BLANC);
  t.voile('M-36 -1Q4 6 38 -2V6H-38z', '#0c3a54', 0.35, 1.6);
} });
const OISEAUX = {
  aigrette: { k: 2.5, cadre: [-58, -108, 118, 114], p: {
    corps: t => {
      for (const d of ['M6 -28L4 -14L7 2', 'M0 -28L-3 -14L-1 2']) { griffe(t, d, 1.5, 1.1, ['#4a4a50', '#222226']); }
      rang(t, 4, [26, -36], [24, -30], [18, 32], [22, 20], [7, 7], NEIGE);
      t.piece('M-18 -42C-14 -55 10 -58 26 -44C33 -38 36 -31 37 -26C24 -22 4 -21 -6 -26C-15 -30 -20 -35 -18 -42z', { ...P, c: ['#ffffff', '#cfdbe8'], R: 15, sens: () => [1, 0.5], cerne: 0.35 });
      rang(t, 5, [4, -44], [-2, -32], [24, 36], [34, 24], [7.6, 7], NEIGE); rang(t, 6, [-4, -48], [-8, -32], [18, 40], [20, 17], [7, 7], NEIGE); rang(t, 5, [-10, -48], [-13, -34], [14, 44], [12, 11], [7, 6.6], NEIGE, { tige: 0.2 });
      const r = alea(6); for (let i = 0; i < 16; i++) { const y = -48 + i * 0.7, x = 6 + r() * 12, l = 32 + r() * 14, d = `M${x} ${y}q${l * 0.5} ${2 + r() * 8} ${l} ${14 + r() * 16}`; t.trait(d, 0.8, '#ffffff', { o: 0.95, eff: [0.1, 0.85] }); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const L = p.getTotalLength(); for (let u = 0.35; u < 0.98; u += 0.05) { const a = p.getPointAtLength(L * u); t.trait(`M${a.x} ${a.y}l${3 + r() * 2} ${-1.4 + r() * 5}`, 0.3, '#ffffff', { o: 0.8, eff: [0, 0.9] }); } }
    },
    tete: t => {
      for (const d of ['M-14 -94C-2 -96 6 -88 10 -78', 'M-14 -92C-4 -93 2 -86 4 -76']) t.trait(d, 1, '#ffffff', { eff: [0.1, 0.8] });
      tube(t, 'M-9 -42C-32 -52 -8 -66 -9 -80C-9 -86 -11 -90 -15 -91', 6.4, 3.7, ['#ffffff', '#dbe5ef'], { ...P, cerne: 0.4 });
      t.piece('M-24 -92C-22 -97 -13 -99 -8 -94C-5 -90 -8 -85 -14 -85.6C-19 -86 -24 -87.6 -24 -92z', { ...P, long: 1.8, c: ['#ffffff', '#e2eaf2'], R: 6, sens: () => [1, 0], cerne: 0.4 });
      bec(t, 'M-21 -94C-30 -93 -44 -89.6 -55 -86C-44 -86.4 -30 -87 -21 -87.4z', ['#ffd75a', '#d8901c'], 3.2); t.trait('M-21 -90.4Q-38 -89.4 -54 -86.2', 0.45, '#8a5a10'); plein(t.g, ell(-21.6, -91.4, 2.6, 1.7), '#a8c060', 2, 0.7); oeil(t, -18.4, -92.4, 1.8, ['#c88a10', '#ffe060']);
    } } },
  martin: { k: 3.9, cadre: [-60, -130, 100, 142], p: {
    perchoir: t => { tube(t, 'M4 6C2 -14 6 -34 2 -58', 4, 3.2, ['#9a7048', '#5e3f26'], { m: 'bois', ombre: 0, cerne: 0.75, amp: 0.7, rel: q => creux(q, 'M2 0C0 -20 4 -34 1 -58M6 0C5 -20 8 -34 4 -58', 0.7) }); tube(t, 'M5 -28C12 -36 18 -40 24 -48', 2, 0.8, ['#9a7048', '#5e3f26'], { m: 'bois', cerne: 0.7 }); for (const [a, l] of [[-70, 15], [-20, 13]]) t.dans(q => { q.translate(23, -47); q.rotate(a * Math.PI / 180); }, () => t.piece(`M0 0C${l * 0.3} -3.4 ${l * 0.7} -3 ${l} 0C${l * 0.7} 3 ${l * 0.3} 3.4 0 0z`, { m: 'soie', c: ['#9ad06a', '#4a9440'], R: 2.4, cerne: 0.6 })); },
    corps: t => {
      const B = ['#38b8e8', '#0f6fb4'], B2 = ['#6fe0fa', '#1f98d4'];
      rang(t, 3, [9, -64], [14, -66], [78, 62], [22, 20], [7, 7], ['#1f86c8', '#0c4f8c']);
      for (const x of [-5, 3]) griffe(t, `M${x} -58q-1 3 -.4 5`, 1.9, 1.3, ['#ff7a4a', '#c23c1c']);
      t.piece('M-10 -104C4 -110 18 -100 20 -82C21 -68 12 -57 0 -57C-13 -57 -20 -68 -19 -82C-18 -92 -16 -99 -10 -104z', { ...P, c: ['#ff9a3c', '#e0661c'], R: 15, sens: () => [0.2, 1], cerne: 0.4, alb: q => plein(q, ell(-8, -76, 8, 14), '#ffc478', 14, 0.7) });
      rang(t, 4, [10, -84], [17, -86], [96, 74], [32, 26], [7.4, 7], ['#1b7cc0', '#0a4a86'], { bout: ['#0a3a6c', 0.8] }); rang(t, 5, [6, -92], [18, -92], [102, 70], [20, 18], [7, 7], B, { bout: ['#9af0ff', 0.86] }); rang(t, 5, [4, -98], [17, -98], [106, 66], [13, 12], [6.6, 6.4], B2, { bout: ['#d2fbff', 0.8] });
      t.piece('M-24 -106C-25 -120 -12 -128 2 -126C15 -124 22 -112 18 -101C14 -92 -2 -90 -12 -93C-20 -95 -24 -99 -24 -106z', { ...P, long: 2, c: B, R: 13, sens: () => [1, 0.25], cerne: 0.35, alb: q => { const r = alea(2); for (let i = 0; i < 60; i++) plein(q, ell(-16 + r() * 34, -124 + r() * 15, 1.1, 0.8), '#a6f2ff', 0.6, 0.85); plein(q, 'M-26 -108C-14 -112 -4 -109 4 -103C-2 -97 -14 -98 -26 -101z', '#ff9438', 3, 0.97); plein(q, ell(9, -102, 7, 4.4), BLANC, 3, 0.97); plein(q, 'M-26 -101C-16 -96 -6 -97 0 -99L-4 -86H-26z', '#fff6e4', 4, 0.95); } });
      bec(t, 'M-20 -110.6C-32 -108.6 -46 -104.6 -57 -101C-44 -100 -30 -100.6 -20 -101.6z', ['#4a4448', '#1a1618'], 4); t.trait('M-20 -105.6Q-38 -104 -56 -101.2', 0.6, '#0a0808'); t.trait('M-22 -102.4Q-36 -101.6 -46 -101.4', 0.7, '#e8703a', { o: 0.8 }); oeil(t, -12.6, -110, 3.1, ['#180c06', '#5a3014']);
    } } },
  grue: { k: 2.6, cadre: [-88, -92, 176, 112], p: {
    corps: t => {
      for (const d of ['M24 2C40 5 56 6 74 9', 'M22 4C38 9 54 12 70 16']) { griffe(t, d, 1.5, 1, ['#5a5458', '#262226']); } griffe(t, 'M73 9l8 0', 0.8, 0.3, '#262226'); griffe(t, 'M73 9l7 3', 0.8, 0.3, '#262226'); griffe(t, 'M69 16l8 1', 0.8, 0.3, '#262226');
      tube(t, 'M-22 0C-36 -6 -50 -5 -62 1', 5.8, 2.9, ['#ffffff', '#e2eaf2'], { ...P, cerne: 0.4, alb: q => plein(q, 'M-70 2C-54 -5 -42 -5 -32 0L-34 12H-70z', '#26222a', 5, 0.92) });
      t.piece('M-28 -3C-20 -13 10 -13 32 0C24 8 0 12 -16 9C-25 7 -30 3 -28 -3z', { ...P, c: ['#ffffff', '#d3dfea'], R: 11, sens: () => [1, 0.12], cerne: 0.35 });
      rang(t, 6, [10, -4], [14, 4], [-2, 12], [28, 24], [6.4, 6.4], ['#4a4450', '#1a161e']); rang(t, 5, [4, -5], [6, 5], [0, 10], [18, 16], [7, 7], NEIGE);
      t.piece('M-69 0C-68 -5 -60 -6 -56 -2.6C-54 1 -57 5 -62 5C-66 5 -70 3.6 -69 0z', { ...P, long: 1.5, c: ['#ffffff', '#d8dce6'], R: 4.4, sens: () => [1, 0], cerne: 0.45, alb: q => { plein(q, 'M-72 0h9l3 7h-12z', '#241f28', 2.5, 0.95); plein(q, 'M-68 -7C-62 -8 -58 -6 -57 -3.4C-60 -3 -65 -3 -68.6 -2.6z', '#e0261c', 1.6, 0.97); } });
      bec(t, 'M-68 -1.6C-73 -.6 -78 1 -83 3.4C-77 3.8 -72 3.6 -67.6 3.4z', ['#d8c88a', '#8a7a48'], 2.2); oeil(t, -64, 0.2, 1.3, ['#3a1c08', '#a86a2a']);
    },
    aile: t => aile(t, { S: [6, -3], W: [-12, -38], n: 9, A: [-86, -34], L: [38, 34], l: [6.4, 7], c: NEIGE, m: 9, A2: 14, L2: 25, l2: 7, c2: ['#4a4450', '#1a161e'], c3: NEIGE, c4: ['#ffffff', '#eaf0f6'], r: 3.6 }),
    aile2: t => { aile(t, { S: [0, -4], W: [-26, -34], n: 9, A: [-104, -58], L: [36, 32], l: [6.4, 7], c: ['#e6edf4', '#b9c8d8'], m: 8, A2: -4, L2: 22, l2: 7, c2: ['#3c3844', '#141018'], c3: ['#e6edf4', '#bccada'], c4: ['#eaf0f6', '#c8d4e0'], r: 3.4 }); },
  } },
  paon: { k: 2.5, cadre: [-80, -106, 160, 112], p: {
    roue: t => {
      const oc = (a, R, e) => { const x = Math.cos(a) * R, y = -26 + Math.sin(a) * R, d = a * 180 / Math.PI;
        for (const [w, k, o] of [[1.6, '#7a6a2c', 0.9], [0.8, '#d8c26a', 0.9]]) t.trait(`M${Math.cos(a) * 10} ${-26 + Math.sin(a) * 10}L${x} ${y}`, w * e, k, { o, eff: [0.1, 0.1] });
        for (let u = 0.3; u < 0.94; u += 0.045) for (const s of [-1, 1]) { const px = Math.cos(a) * R * u, py = -26 + Math.sin(a) * R * u, b = a + s * 0.62; t.trait(`M${px} ${py}l${Math.cos(b) * 7.4 * e} ${Math.sin(b) * 7.4 * e}`, 0.75, u % 0.09 < 0.045 ? '#2f9a5c' : '#7fbf4a', { o: 0.85, eff: [0.05, 0.8] }); }
        t.dans(q => { q.translate(x, y); q.rotate((d + 90) * Math.PI / 180); q.scale(e, e); }, () => t.piece('M0 -10C6 -9 7.6 -2 5.6 4C4 8 1.6 10 0 11C-1.6 10 -4 8 -5.6 4C-7.6 -2 -6 -9 0 -10z', { ...P, m: 'plume', c: ['#5fc46a', '#2f9a5c'], R: 5, force: 0.5, centre: [0, 8], long: 2.4, ombre: 0.4, cerne: 0.45, alb: q => { plein(q, ell(0, -1.6, 5, 6), '#c89a3a', 1, 0.95); plein(q, ell(0, -1.4, 3.9, 4.7), '#3fc48c', 0.8); plein(q, ell(0, -1, 3.1, 3.6), '#22b4d8', 0.6); plein(q, 'M0 -3C2.6 -4 3 0 1.4 1.4Q0 2.4 -1.4 1.4C-3 0 -2.6 -4 0 -3z', '#1c1f7a', 0.4); } })); };
      const cercle = (n, R, e, m = 0.06) => foi(n, i => oc(-Math.PI * (1 + m) + i / (n - 1) * Math.PI * (1 + 2 * m), R, e));
      cercle(19, 61, 1); cercle(16, 48, 0.94); cercle(13, 36, 0.86, 0.02); cercle(9, 25, 0.76, -0.03);
    },
    corps: t => {
      const B = ['#3f8cf0', '#1238a0'];
      for (const x of [-4, 4]) { griffe(t, `M${x} -12L${x * 1.1} 0`, 1.4, 1.1, ['#b8a48c', '#7a6a58']); for (const d of [-4, 0.6, 4.4]) griffe(t, `M${x * 1.1} -.6l${d} 1.6`, 1, 0.5, ['#b8a48c', '#7a6a58']); }
      paire(t, () => { rang(t, 5, [8, -34], [11, -22], [66, 96], [20, 15], [6, 6], ['#d8b888', '#8f6a42'], { bout: ['#5a3c22', 0.72] }); });
      t.piece('M0 -46C-9 -40 -14 -26 -11 -15C-8 -7 8 -7 11 -15C14 -26 9 -40 0 -46z', { ...P, c: B, R: 11, centre: [0, -52], cerne: 0.4, alb: q => { for (let y = -40; y < -8; y += 3.4) for (let x = -14 + (y % 2 ? 1.8 : 0); x < 14; x += 3.6) ligne(q, `M${x} ${y}q1.8 2.8 3.6 0`, 0.5, '#8fd0ff', 0.4, 0.7); plein(q, ell(0, -14, 10, 5), '#0f7a5c', 7, 0.8); } });
      tube(t, 'M0 -40C-4 -52 -1 -60 3 -67', 7, 4.3, B, { ...P, long: 2, cerne: 0.35 });
      for (const [a, l] of [[-112, 12], [-98, 13.6], [-84, 14], [-70, 13.6], [-56, 12]]) { const r = a * Math.PI / 180, x = 4 + Math.cos(r) * l, y = -71 + Math.sin(r) * l; t.trait(`M4 -71L${x} ${y}`, 0.55, '#2a4a8a', { eff: [0, 0] }); t.dans(q => { q.translate(x, y); q.rotate(r + Math.PI / 2); }, () => t.piece('M0 2.4L-2.4 -1.4Q0 -3 2.4 -1.4z', { ...P, long: 0.8, c: ['#4fd0e0', '#1c58c0'], R: 1.5, cerne: 0.5 })); }
      t.piece('M-1.6 -70C-1 -76 7 -77 10 -72.6C11.4 -69 9 -65 4 -65C0 -65 -2 -67 -1.6 -70z', { ...P, long: 1.5, c: B, R: 5, sens: () => [-1, 0.4], cerne: 0.35 });
      t.trait('M3.4 -73.4q3 -1.4 6 .2M3.6 -67.4q2.8 1.4 5.6 -.4', 1.3, BLANC); bec(t, 'M9.6 -72.4C13 -72 15.6 -70 17 -67.8C14.4 -67.4 11.6 -67.6 9.4 -68z', ['#e8d8b0', '#8a7a58'], 2); oeil(t, 6.4, -70.6, 1.7, ['#241008', '#6a3818']);
    } } },
  phenix: { k: 2.2, cadre: [-66, -88, 206, 176], p: {
    queue: t => {
      const L = [['M14 6C44 6 74 -8 104 6C112 10 118 10 124 6', '#e8322c'], ['M14 8C44 16 70 6 96 22C104 28 112 30 118 27', '#ff8a2a'], ['M14 10C40 26 60 22 82 40C90 47 97 50 103 48', '#e8322c'], ['M12 11C32 32 48 32 62 52C68 60 74 64 80 63', '#ffb03a'], ['M10 12C22 36 34 42 40 62C43 69 47 73 52 73', '#d8281e']];
      for (const [d, k] of L) {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const n = p.getTotalLength();
        for (let u = 0.12; u < 0.97; u += 0.016) { const a = p.getPointAtLength(n * u), b = p.getPointAtLength(n * u + 0.2), w = Math.atan2(b.y - a.y, b.x - a.x), l = 4 + 7 * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.8; for (const s of [-1, 1]) t.trait(`M${a.x} ${a.y}q${Math.cos(w + s * 0.5) * l * 0.6} ${Math.sin(w + s * 0.5) * l * 0.6} ${Math.cos(w + s * 0.34) * l * 1.25} ${Math.sin(w + s * 0.34) * l * 1.25}`, 1.15, mele(k, s > 0 ? '#ffe07a' : '#8a1410', 0.1 + 0.35 * ((u * 31) % 1)), { o: 0.95, eff: [0.05, 0.8] }); }
        t.piece(Peintre.tube(d, 1.7, 0.7).d, { m: 'or', c: OR, R: 1.4, ombre: 0.3, cerne: 0.5 });
        const e = p.getPointAtLength(n * 0.93), f = p.getPointAtLength(n * 0.94), w = Math.atan2(f.y - e.y, f.x - e.x);
        t.dans(q => { q.translate(e.x, e.y); q.rotate(w); }, () => t.piece('M-9 0C-6 -7 4 -8 11 0C4 8 -6 7 -9 0z', { ...P, c: ['#ffd75a', '#f08a2a'], R: 5, force: 0.6, sens: () => [1, 0], cerne: 0.5, alb: q => { plein(q, ell(0, 0, 6, 4.6), '#1f9a6a', 1); plein(q, ell(0.6, 0, 4.4, 3.4), '#35c8d8', 0.8); plein(q, circ(1, 0, 2), '#1c1f7a', 0.5); } }));
      }
    },
    corps: t => {
      const R = ['#ff6a3a', '#c4201a'];
      for (const d of ['M12 10C20 15 26 18 32 24', 'M6 11C13 17 18 21 22 28']) { griffe(t, d, 1.7, 1.2, ['#ffd257', '#c4821c']); const [x, y] = d.match(/(\d+) (\d+)$/).slice(1).map(Number); for (const [a, b] of [[6, 1], [5, 4], [1.6, 6]]) griffe(t, `M${x} ${y}l${a} ${b}`, 1, 0.3, ['#ffd257', '#c4821c']); }
      t.piece('M-24 -4C-16 -15 8 -13 22 2C20 11 0 16 -12 13C-22 10 -27 3 -24 -4z', { ...P, c: R, R: 12, sens: () => [1, 0.3], cerne: 0.4, alb: q => { plein(q, 'M-28 4C-12 12 6 12 24 6V20H-28z', '#ffc04a', 8, 0.95); for (let y = -10; y < 12; y += 3.6) for (let x = -24 + (Math.round(y) % 2) * 2; x < 22; x += 4) ligne(q, `M${x} ${y}q2.6 1.8 0 3.6`, 0.45, '#ffd98a', 0.3, 0.75); } });
      tube(t, 'M-18 0C-32 -4 -24 -20 -37 -25', 7.4, 4.5, ['#ff7a3a', '#d8321c'], { ...P, cerne: 0.4, alb: q => { plein(q, 'M-40 -10L-24 -12L-14 8L-26 12z', '#1f9a8a', 9, 0.65); } });
      for (const [d, k] of [['M-40 -30C-38 -44 -26 -52 -14 -50', '#ffd257'], ['M-39 -29C-34 -41 -22 -44 -10 -40', '#ff8a2a'], ['M-37 -28C-30 -36 -20 -35 -11 -30', '#2fb8a8'], ['M-36 -26C-29 -30 -22 -27 -16 -22', '#ffd257']]) { t.piece(Peintre.tube(d, 1.6, 0.5, 1.9).d, { ...P, c: [mele(k, '#ffffff', 0.35), k], R: 2.4, sens: () => [1, -0.4], cerne: 0.45 }); }
      t.piece('M-47 -26C-46 -33 -36 -35 -32 -29C-30 -24 -33 -19.6 -39 -20C-44 -20 -47.6 -22 -47 -26z', { ...P, long: 1.6, c: ['#ff7a44', '#d02a1c'], R: 6, sens: () => [1, 0], cerne: 0.4 });
      t.piece('M-43 -21C-46 -16 -45 -12 -42 -11C-39 -13 -39 -18 -40 -21z', { m: 'peau', c: ['#ff5a4a', '#b81a1a'], R: 2, cerne: 0.6 }); bec(t, 'M-45.6 -29C-51 -28.6 -56 -25.6 -58 -21C-53 -22 -49 -22 -45.6 -22.8z', ['#ffe07a', '#c88a1c'], 3); t.trait('M-46 -25.4q-6 .2 -11 3.6', 0.45, '#8a5210'); oeil(t, -40.6, -27.4, 2.1, ['#a84a08', '#ffc83a']); t.trait('M-44.4 -30.6q4 -1.6 7.6 .8', 0.9, '#ffd257');
    },
    aile: t => aile(t, { S: [4, -3], W: [-14, -34], n: 9, A: [-92, -40], L: [42, 38], l: [7.4, 7.6], c: ['#ff5a34', '#c81f1a'], bout: ['#ffd257', 0.74], m: 8, A2: 8, L2: 28, l2: 8, c2: ['#ff9a34', '#e0561c'], bout2: ['#ffe48a', 0.76], c3: ['#ffd257', '#f09a2a'], c4: ['#3fc8b4', '#167a88'], r: 3.8 }),
    aile2: t => aile(t, { S: [-4, -4], W: [-32, -32], n: 8, A: [-112, -66], L: [38, 34], l: [7.4, 7.6], c: ['#d8442a', '#96140f'], bout: ['#e0a83a', 0.74], m: 7, A2: -8, L2: 24, l2: 8, c2: ['#d8782a', '#a83c10'], c3: ['#dca83c', '#b86a1a'], c4: ['#2f9a8c', '#0f5a68'], r: 3.6 }),
  } },
  pies: { k: 3, cadre: [-76, -104, 152, 112], p: { branche: t => {
    const B = { m: 'bois', cerne: 0.75, ombre: 0.35, amp: 0.8 }, C = ['#8a6448', '#4a3022'];
    tube(t, 'M-12 -36C-24 -48 -30 -60 -30 -74', 2.8, 1, C, B); tube(t, 'M28 -60C40 -68 52 -68 64 -62', 2.8, 1, C, B); tube(t, 'M4 -50C6 -66 0 -78 6 -92', 2.4, 0.8, C, B); tube(t, 'M-68 2C-48 -24 -24 -44 12 -54C36 -60 56 -72 68 -94', 5.4, 1.8, C, { ...B, rel: q => { creux(q, 'M-68 0C-48 -26 -24 -46 12 -56C36 -62 56 -74 68 -96M-66 4C-46 -22 -22 -41 14 -51', 0.8); } });
    const fl = (x, y, e) => { for (let i = 0; i < 5; i++) t.dans(q => { q.translate(x, y); q.rotate(i * 1.2566 + x); q.scale(e, e); }, () => t.piece('M0 0C-4 -2 -4.4 -7.4 0 -8C4.4 -7.4 4 -2 0 0z', { m: 'soie', c: ['#ffd9e4', '#f0789a'], R: 3, force: 0.6, cerne: 0.5, ombre: 0.3 })); for (let i = 0; i < 9; i++) t.trait(`M${x} ${y}l${Math.cos(i * 0.7) * 3.4 * e} ${Math.sin(i * 0.7) * 3.4 * e}`, 0.35, '#b8284a', { eff: [0, 0] }); for (let i = 0; i < 9; i++) plein(t.g, circ(x + Math.cos(i * 0.7) * 3.5 * e, y + Math.sin(i * 0.7) * 3.5 * e, 0.55), '#ffd257'); };
    for (const [x, y, e] of [[-30, -76, 0.95], [-24, -58, 0.8], [6, -93, 0.95], [2, -74, 0.8], [64, -62, 0.95], [48, -68, 0.75], [66, -92, 0.8], [-46, -24, 0.85]]) fl(x, y, e);
    for (const [x, y] of [[-27, -66], [4, -84], [56, -66], [60, -84], [-36, -34]]) t.piece(circ(x, y, 2), { m: 'soie', c: ['#ff9ab4', '#d8406a'], R: 2, cerne: 0.6 });
  } } },
  pie: { k: 3.6, cadre: [-78, -38, 130, 62], p: { corps: t => {
    rang(t, 4, [-14, 2], [-14, 6], [186, 172], [60, 44], [7, 7], ['#3a6a8c', '#0e1c30'], { bout: ['#1a2a5c', 0.6] });
    for (const x of [2, 10]) { griffe(t, `M${x} 9L${x + 2} 20`, 1.3, 1, ['#4a4448', '#1c181c']); griffe(t, `M${x + 2} 19.4l5 1`, 1, 0.5, '#1c181c'); griffe(t, `M${x + 2} 19.4l-4 1`, 1, 0.5, '#1c181c'); }
    t.piece('M-18 0C-14 -14 6 -20 22 -16C32 -12 32 4 20 11C8 16 -8 13 -16 6C-18 4 -19 2 -18 0z', { ...P, c: ['#2a2c3c', '#14141e'], R: 13, sens: () => [-1, 0.35], cerne: 0.35, alb: q => plein(q, 'M30 2C18 12 -4 10 -18 4V20H32z', BLANC, 4, 0.98) });
    t.piece(ell(25, -19, 12.4, 11), { ...P, long: 2, c: ['#30344a', '#12121c'], R: 10, centre: [36, -19], cerne: 0.3, ombre: 0.2 });
    bec(t, 'M35.6 -22.6C41 -22 46 -19.6 49.6 -16.6C45 -15.6 40 -15.4 35.6 -15.8z', ['#4a464c', '#161418'], 3); t.trait('M35.6 -18.6q6 -.2 13 1.6', 0.5, '#000000'); oeil(t, 29.6, -21.4, 2.3, ['#1c0c06', '#6a3818'], '#0c0a0e');
    rang(t, 4, [0, -4], [-6, 3], [170, 178], [38, 30], [7.4, 7], ['#3f78c4', '#12305c'], { bout: ['#0e1a34', 0.7] }); rang(t, 4, [4, -8], [-2, 3], [164, 184], [20, 18], [7.4, 7], ['#f8fbff', '#cfdbe8']); rang(t, 4, [10, -11], [6, 2], [160, 184], [13, 12], [7, 6.6], ['#2f3a58', '#141826'], { tige: 0.2 });
  } } },
  moineau: { k: 6, cadre: [-64, -84, 118, 90], p: petitOiseau({ vol: 1, corps: '#b88a5c', ventre: '#f0e4ce', dos: ['#c08a54', '#8a5a30'], couv: ['#b07a46', '#6e4422'], remige: ['#8f6a48', '#4e3420'], queue: ['#8a6644', '#54381f'], barreAile: ['#fff0d4', 0.84], boutAile: ['#d8b890', 0.9], tete: ['#8a4a26', '#a8683c'], becC: ['#5a5258', '#241e22'], pattes: ['#d8a080', '#a86c4c'], masque: q => { plein(q, 'M10 -46h30v12h-30z', '#f4ead8', 5, 0.95); plein(q, ell(22, -45.6, 3, 2.6), '#2a1c16', 1.6, 0.9); }, gorge: q => plein(q, ell(27, -37, 5, 6), '#2a1c16', 4, 0.85) }) },
  pigeon: { k: 6, cadre: [-64, -84, 118, 90], p: petitOiseau({ vol: 1, corps: '#a6b4c6', ventre: '#c3cedb', dos: ['#c3cfdc', '#93a3b8'], couv: ['#b4c2d2', '#8291a8'], remige: ['#8d9cb2', '#4c5a70'], queue: ['#9aa8bc', '#5c6a80'], barre: '#2c3444', barreAile: ['#3a4456', 0.8], tete: ['#7e8ea4', '#6a7a92'], becC: ['#6a6068', '#2c262c'], pattes: ['#ec8a7a', '#b84a40'], iris: ['#c8401c', '#ff9a4a'], masque: q => plein(q, ell(36, -51.6, 3, 2.4), BLANC, 1.4, 0.8), gorge: q => { plein(q, ell(22, -36, 12, 7), '#3fae8a', 7, 0.8); plein(q, ell(26, -30, 9, 5), '#a86ac8', 7, 0.7); } }) },
  canari: { k: 6, cadre: [-64, -84, 118, 90], p: petitOiseau({ corps: '#ffd83a', ventre: '#fff0a0', dos: ['#ffe04c', '#f0b41c'], couv: ['#ffe468', '#eeb01c'], remige: ['#fff0b0', '#e0a81c'], queue: ['#ffe884', '#e8b020'], tete: ['#ffe45c', '#f8c62c'], becC: ['#ffc49a', '#d8845a'], pattes: ['#f0b090', '#c07a58'] }) },
  hirondelle: { k: 4.2, cadre: [-72, -36, 144, 86], p: {
    corps: t => {
      paire(t, () => t.piece(Peintre.tube('M3 16C6 26 14 36 26 44', 2.8, 0.5, 1).d, { ...P, c: ['#3f5688', '#16203c'], R: 2.4, sens: () => [0.5, 1], cerne: 0.5 })); rang(t, 3, [-3, 14], [3, 14], [104, 76], [16, 16], [6, 6], ['#3f5688', '#1a2442']);
      t.piece('M0 -18C8 -16 10 -4 8 8C6 18 3 22 0 23C-3 22 -6 18 -8 8C-10 -4 -8 -16 0 -18z', { ...P, c: ['#4a68a4', '#1c2a4e'], R: 8, sens: () => [0, 1], cerne: 0.4, alb: q => plein(q, ell(0, 13, 3.4, 8), '#f6ecdc', 6, 0.5) });
      t.piece(circ(0, -20, 7), { ...P, long: 1.5, c: ['#4a68a4', '#1f2e56'], R: 6.4, sens: () => [0, 1], cerne: 0.35, alb: q => plein(q, ell(0, -26, 5, 2.6), '#c8582c', 2.4, 0.95) }); bec(t, 'M-2 -26L0 -30.4L2 -26z', ['#4a4448', '#141014'], 1.5); for (const x of [-4.2, 4.2]) plein(t.g, circ(x, -21.6, 1), '#0a080c');
    },
    ailes: t => paire(t, () => aile(t, { S: [6, -8], W: [27, -19], n: 8, A: [22, 60], L: [43, 26], l: [6, 7], c: ['#40588c', '#141d38'], m: 6, A2: 88, L2: 16, l2: 7, c3: ['#5474b4', '#22335e'], c4: ['#6a8ccc', '#2c4274'], r: 3 })),
  } },
  canardm: { k: 3.3, cadre: [-60, -66, 116, 76], p: canard(true) }, canardf: { k: 3.3, cadre: [-60, -66, 116, 76], p: canard(false) },
  cormoran: { k: 5, cadre: [-44, -64, 90, 70], p: { corps: t => {
    rang(t, 3, [-14, -12], [-16, -6], [160, 176], [26, 22], [7, 7], ['#3c4450', '#14161c']); t.piece('M-20 -8C-18 -24 -2 -32 10 -28C18 -22 16 -6 8 0H-12C-18 -1 -20 -4 -20 -8z', { ...P, c: ['#414a58', '#14161c'], R: 12, sens: () => [-0.6, 1], cerne: 0.4, alb: q => plein(q, ell(10, -14, 5, 10), '#6a7482', 9, 0.5) });
    rang(t, 4, [-2, -20], [-8, -12], [150, 172], [24, 20], [7, 7], ['#4a5644', '#1c2018'], { bout: ['#0c0e10', 0.84] }); rang(t, 4, [4, -24], [-2, -12], [146, 174], [14, 12], [7, 6.6], ['#5c6852', '#262c20']);
    tube(t, 'M8 -24C16 -34 2 -42 8 -52', 6, 4, ['#3c4450', '#14161c'], { ...P, cerne: 0.35 }); t.piece(ell(10, -54, 7, 5.4), { ...P, long: 1.6, c: ['#3c4450', '#14161c'], R: 5, sens: () => [-1, 0.2], cerne: 0.35, alb: q => plein(q, ell(13, -51.6, 4, 3), '#ffc83a', 1.6, 0.95) });
    bec(t, 'M15.6 -57C22 -57 29 -55.6 33 -53C34 -51 32.6 -49.4 31.6 -49.6C31.6 -51.6 29 -52 15.8 -51.4z', ['#c8b88a', '#6a5e48'], 2.4); oeil(t, 11.6, -55.6, 1.7, ['#0f6a5a', '#4fe0c0']);
  } } },
};

/* ---------- L'étang ---------- */
// Écailles en rangs sur un corps rond (demi-épaisseur r(x), de x0 à x1), la tête du côté sens (1 : droite) ; f : couleur du trait, ou relief
function ecaillage(q, x0, x1, r, pas, f, w, relief, sens = 1) {
  for (let i = 0, x = x0; x < x1; x += pas * 0.62, i++) { const R = r(x), n = Math.max(4, Math.round(R * 3 / pas)); for (let j = 0; j <= n; j++) { const th = ((j + (i % 2) / 2) / n - 0.5) * 2.9, y = R * Math.sin(th), h = Math.max(0.3, Math.cos(th)) * pas * 0.62; if (Math.abs(th) > 1.45) continue; const d = `M${x} ${y - h}q${-sens * pas * 0.95} ${h} 0 ${h * 2}`; if (relief) { ligne(q, d, w * 1.5, '#000', 1.4, 0.75); plein(q, ell(x + sens * pas * 0.05, y, pas * 0.3, h * 0.6), '#fff', 3, 0.4); } else ligne(q, d, w, f, 0, 0.6 * Math.cos(th * 0.8)); } }
}
const taches = (q, k, L, flou = 2) => { for (const [x, y, rx, ry, a = 0] of L) { q.save(); q.translate(x, y); q.rotate(a); plein(q, `M${-rx} 0C${-rx} ${-ry * 1.1} ${-rx * 0.3} ${-ry * 0.8} ${rx * 0.2} ${-ry}C${rx * 0.9} ${-ry * 1.2} ${rx * 1.1} ${-ry * 0.2} ${rx} ${ry * 0.3}C${rx * 0.8} ${ry * 1.2} ${rx * 0.1} ${ry * 0.7} ${-rx * 0.4} ${ry}C${-rx * 0.9} ${ry * 1.1} ${-rx} ${ry * 0.6} ${-rx} 0z`, k, flou, 0.97); q.restore(); } };
const carpe = (C, F, motif) => { // vue de dessus, la tête à droite
  const r = x => 15 * Math.sqrt(Math.max(0, 1 - ((x - 12) / 26) ** 2)) * (x > 12 ? 1 : 0) + (x <= 12 ? 1.6 + 13.4 * Math.pow(Math.max(0, (x + 48) / 60), 0.8) : 0);
  const nageoire = (t, d, rayons) => t.piece(d, { m: 'soie', c: F, R: 3, force: 0.4, ombre: 0.25, cerne: 0.45, amp: 0.5, rel: q => creux(q, rayons, 0.5), alb: q => ligne(q, rayons, 0.35, '#ffffff', 0, 0.55) });
  return {
    queue: t => { const L = foi(9, i => { const y = -11 + i * 2.75; return `M-44 0Q-58 ${y * 0.7} ${-70 + Math.abs(i - 4) * -1.4} ${y * 1.25}`; }).join(''); nageoire(t, 'M-42 -1.6C-52 -9 -62 -16 -76 -17C-70 -10 -66 -4 -65 0C-66 4 -70 10 -76 17C-62 16 -52 9 -42 1.6z', L); },
    corps: t => {
      paire2(t, () => { nageoire(t, 'M18 -11C14 -22 4 -31 -8 -33C-10 -25 -6 -15 6 -9z', foi(6, i => `M13 -11Q${4 - i * 1.6} ${-20 + i} ${-7 + i * 1.4} ${-31 + i * 3.4}`).join('')); nageoire(t, 'M-14 -8C-20 -15 -26 -18 -32 -18C-31 -12 -26 -7 -20 -5z', 'M-17 -7Q-24 -13 -31 -17M-18 -6Q-25 -10 -30 -13'); });
      t.piece('M38 0C38 -11 24 -16.4 10 -15.4C-10 -14 -30 -7 -47 -2V2C-30 7 -10 14 10 15.4C24 16.4 38 11 38 0z', { m: 'ecaille', c: C, R: 14, cerne: 0.55, ombre: 0.4, amp: 0.55, alb: q => { motif?.(q); ecaillage(q, -44, 16, r, 4.2, mele(C, '#3a1a10', 0.5), 0.3); }, rel: q => { ecaillage(q, -44, 16, r, 4.2, '', 0.3, true); creux(q, 'M20 -13q-6 13 0 26', 0.9, 0.8); bosse(q, 'M34 0H18', 5, 0.4); } });
      t.piece('M8 -1.4C-2 -4 -16 -3 -26 0C-16 3 -2 4 8 1.4z', { m: 'soie', c: F, R: 1.6, cerne: 0.5, ombre: 0.35, amp: 0.4, rel: q => creux(q, foi(9, i => `M${4 - i * 3.2} -4l-3 8`).join(''), 0.4) });
      paire2(t, () => { t.piece(circ(27, -10, 2.3), { m: 'laque', c: '#f6d060', R: 2, ombre: 0.2, cerne: 0.6 }); plein(t.g, circ(27.2, -10.4, 1.35), '#0c0a0c'); plein(t.g, circ(27.8, -11, 0.45), '#ffffff'); t.trait('M36 -4q4 -2.6 5 -6', 0.7, mele(C, '#5a2a14', 0.35), { eff: [0.05, 0.8] }); t.trait('M31 -2.6q1.6 -.4 2.6 -.2', 0.6, '#7a3a24'); });
    } };
};
const paire2 = (t, f) => { f(); t.dans(q => q.scale(1, -1), f); };
const KOI = [ // kohaku, orange, dorée, sanke
  carpe('#fffaf2', ['#ffffff', '#f4ddd2'], q => taches(q, '#e8401c', [[24, 1, 9, 8, 0.2], [1, -3, 9, 9, -0.2], [-21, 3, 8, 6, 0.3]])),
  carpe('#f8821e', ['#ffd0a0', '#f8923a'], q => { plein(q, 'M-50 -16h92v7h-92zM-50 9h92v7h-92z', '#ffd9a4', 9, 0.85); taches(q, '#d8480c', [[14, 0, 12, 5, 0], [-16, 0, 12, 4, 0]], 8); }),
  carpe('#f6c22e', ['#fff0b0', '#f0b838'], q => plein(q, ell(4, 0, 26, 5), '#fff4b8', 14, 0.8)),
  carpe('#fdfbf6', ['#ffffff', '#e6e2e6'], q => { taches(q, '#d8281c', [[22, 0, 8, 7, 0.4], [-8, 2, 12, 8, 0.1]]); taches(q, '#1c1a22', [[8, -8, 5, 4, 0.3], [-24, -2, 6, 4, -0.3], [2, 8, 4, 3, 0.2]], 1.4); }),
];
const grenouille = (t, V, B, o = {}) => { // de face, accroupie
  const M = { m: o.m || 'ecaille', cerne: 0.55, ombre: 0.45, ...o.mat };
  paire(t, () => {
    t.piece('M14 -26C30 -34 44 -24 42 -11C41 -4 34 -1 26 -2C18 -3 12 -10 14 -26z', { ...M, c: V, R: 9, alb: o.taches && (q => o.taches(q, 1)) });
    t.piece('M22 -3C32 -7 44 -6 48 -1C42 1.6 28 1.6 20 0z', { ...M, c: V, R: 2.4 }); for (const d of ['M42 -2.6l8 -1.8', 'M42 -1.6l9 .8', 'M40 -.8l8 2.4']) t.piece(Peintre.tube(d, 1.3, 1.7).d, { ...M, c: V[0], R: 1.5 });
  });
  t.piece('M-26 -30C-32 -14 -22 0 0 0S32 -14 26 -30C20 -40 -20 -40 -26 -30z', { ...M, c: [V[0], V[1]], R: 17, alb: q => plein(q, ell(0, -8, 17, 13), B, 10, 0.97) });
  paire(t, () => { t.piece(Peintre.tube('M15 -17C21 -11 19 -5 17 -2', 4.6, 3).d, { ...M, c: V, R: 4 }); for (const d of ['M16 -1.6l-6 1.4', 'M17 -1.4l-.6 2.4', 'M18 -1.6l6 1.6']) t.piece(Peintre.tube(d, 1.4, 1.8).d, { ...M, c: V[0], R: 1.6 }); });
  t.piece('M-30 -34C-34 -22 -20 -16 0 -16S34 -22 30 -34C26 -46 12 -49 0 -49S-26 -46 -30 -34z', { ...M, c: [mele(V[0], '#ffffff', 0.12), V[0], V[1]], R: 15, amp: 0.8, alb: q => { plein(q, 'M-34 -27C-20 -19 20 -19 34 -27V-10H-34z', B, 5, 0.95); o.taches?.(q, 0); }, rel: o.rel });
  paire(t, () => { t.piece(circ(17, -46, 10), { ...M, c: [mele(V[0], '#ffffff', 0.15), V[0]], R: 9 }); t.piece(circ(17.4, -46.6, 6.9), { m: 'laque', c: o.iris || ['#a86a10', '#ffd24a'], R: 7, ombre: 0.2, cerne: 0.9 }); plein(t.g, ell(17.4, -46.4, 5, 3.5), '#0c0a0a', 0); plein(t.g, circ(15.4, -49, 1.9), '#ffffff'); plein(t.g, circ(19.4, -44, 0.9), '#ffffff', 0, 0.8); t.trait('M9.8 -49.6q7.4 -7.4 15.2 0', 1, mele(V[1], '#0c2008', 0.5)); });
  t.trait('M-3.4 -35l-1.4 .8M3.4 -35l1.4 .8', 0.9, '#2a3a14'); t.trait('M-23 -29C-14 -22 14 -22 23 -29', 1.1, mele(V[1], '#180c04', 0.65), { eff: [0.1, 0.1] });
};
const EAU = {
  ...Object.fromEntries(KOI.map((p, i) => [`koi${i}`, { k: 3.9, cadre: [-82, -40, 128, 80], p }])),
  poisson: { k: 5, cadre: [-40, -34, 94, 68], p: { corps: t => { // le poisson rouge du bocal, tourné vers la gauche
    const F = ['#ffd0a8', '#ff6a2a'], voile = (d, L) => t.piece(d, { m: 'soie', c: F, R: 3, force: 0.5, cerne: 0.5, ombre: 0.3, amp: 0.6, rel: q => creux(q, L, 0.6), alb: q => ligne(q, L, 0.4, '#fff0dc', 0, 0.7) });
    voile('M20 0C30 -14 42 -24 52 -24C50 -14 46 -6 42 0C48 6 52 16 50 28C40 26 28 14 20 0z', 'M22 0Q36 -12 50 -22M23 0Q36 -7 47 -13M23 0Q36 2 44 4M23 1Q36 10 48 16M22 1Q34 14 47 25'); voile('M-6 -16C2 -30 16 -32 24 -26C22 -18 16 -12 10 -10z', 'M0 -14Q8 -24 20 -27M5 -12Q12 -18 20 -21');
    t.piece('M-34 0C-32 -14 -14 -20 2 -16C14 -12 20 -5 23 0C20 6 12 13 0 16C-14 19 -32 14 -34 0z', { m: 'ecaille', c: ['#ff8a3a', '#f0561c', '#ffb26a'], R: 15, cerne: 0.5, amp: 0.5, alb: q => ecaillage(q, -14, 21, x => 17 * Math.sqrt(Math.max(0, 1 - ((x + 6) / 30) ** 2)), 4.6, '#8a2408', 0.32, false, -1), rel: q => ecaillage(q, -14, 21, x => 17 * Math.sqrt(Math.max(0, 1 - ((x + 6) / 30) ** 2)), 4.6, '', 0.3, true, -1) });
    t.trait('M-17 -12q5 12 0 24', 0.7, '#a8340c'); voile('M-8 6C-2 12 4 22 2 28C-6 26 -12 18 -13 10z', 'M-9 8Q-3 16 0 26M-11 9Q-8 18 -4 24'); oeil(t, -23.6, -4, 3.3, ['#8a4a08', '#ffd860']); t.trait('M-34 3q3 1.4 5 .4', 0.7, '#8a2408');
  } } },
  grenouille: { k: 5, cadre: [-54, -62, 108, 68], p: { corps: t => grenouille(t, ['#7fd24a', '#3a9a34'], '#f2f8c8', { taches: q => { for (const [x, y, r] of [[-20, -38, 3], [21, -36, 2.6], [-8, -44, 2.4], [7, -42, 3], [30, -20, 3.4], [36, -12, 2.6], [0, -36, 1.8]]) plein(q, ell(x, y, r, r * 0.8), '#2c7a2a', 1.6, 0.7); } }) } },
  crapaud: { k: 2.9, cadre: [-72, -78, 144, 88], p: { corps: t => { // 金蟾 : le crapaud d'or, une sapèque dans la bouche, assis sur ses pièces
    const S = (x, y, rx, ry) => { t.piece(ell(x, y + 1.6, rx, ry), { m: 'or', c: '#c8902a', R: 2, cerne: 0.7 }); t.piece(ell(x, y, rx, ry), { m: 'or', c: '#ffd75a', R: 1.6, cerne: 0.8, amp: 0.6, rel: q => ligne(q, ell(x, y, rx * 0.74, ry * 0.72), 0.5, '#000', 0.6, 0.8) }); plein(t.g, `M${x - 1.8} ${y - 0.9}h3.6v1.8h-3.6z`, '#6a4210'); };
    for (const [x, y] of [[-50, -2], [50, -2], [-34, 1], [34, 1], [-12, 2], [12, 2], [-56, -6], [55, -7], [-42, -8], [43, -8], [0, 0]]) S(x, y, 9.4, 3.6);
    t.dans(q => { q.translate(0, -7); q.scale(1.16, 1.16); }, () => grenouille(t, ['#ffd24a', '#d8961c'], '#ffe89a', { m: 'or', mat: { cerne: 0.75 }, iris: ['#a81a14', '#ff5a3a'], rel: q => { for (const [x, y, r] of [[-20, -37, 2.4], [20, -37, 2.4], [-9, -42, 2.2], [9, -42, 2.2], [0, -39, 2.6], [-14, -32, 1.8], [14, -32, 1.8], [0, -45, 2], [-26, -31, 1.6], [26, -31, 1.6]]) plein(q, circ(x, y, r), '#fff', 3, 0.95); } }));
    t.piece('M-1 -33C-9 -28 -10 -24 -8 -20M1 -33C9 -28 10 -24 8 -20', { m: 'soie', c: '#c8281e', R: 1 }); t.piece(circ(0, -27, 8.4), { m: 'or', c: '#ffe07a', R: 2.4, ombre: 0.55, cerne: 0.9, amp: 0.6, rel: q => ligne(q, circ(0, -27, 6.6), 0.6, '#000', 0.6, 0.8) }); t.piece('M-2.4 -29.4h4.8v4.8h-4.8z', { m: 'laque', c: '#5a2a10', R: 1, force: -0.6, ombre: 0, cerne: 0.8 }); for (const [x, y] of [[0, -32], [0, -22], [-5, -27], [5, -27]]) t.trait(`M${x - 1} ${y}h2M${x} ${y - 1}v2`, 0.5, '#8a5210', { eff: [0, 0] });
  } } },
  tortue: { k: 4.2, cadre: [-68, -66, 130, 74], p: { corps: t => {
    const V = ['#a8d470', '#5f9440'], pt = (q, L) => { for (const [x, y, r] of L) plein(q, ell(x, y, r, r * 0.8), '#4a7a30', 1.2, 0.65); }, M = { m: 'peau', cerne: 0.5, ombre: 0.4 };
    t.piece(Peintre.tube('M42 -12C48 -9 52 -8 55 -4', 3.2, 0.5).d, { ...M, c: V, R: 3 }); for (const [d, x] of [['M-14 -14C-18 -8 -20 -4 -21 0', -24], ['M30 -14C33 -8 34 -4 34 0', 32]]) { t.piece(Peintre.tube(d, 6.6, 4.8).d, { ...M, c: V, R: 6, alb: q => pt(q, foi(9, i => [x - 6 + (i * 7) % 15, -14 + i * 1.6, 1.4])) }); for (const e of [-3.4, 0, 3.4]) t.piece(ell(x + 1.4 + e, 0.4, 1.5, 1.2), { m: 'corne', c: '#f0e8c8', R: 1.2, cerne: 0.6 }); }
    tube(t, 'M-16 -20C-28 -18 -36 -24 -42 -32', 7.6, 6, V, { ...M, m: 'peau', amp: 0.6, rel: q => creux(q, 'M-26 -28q2 6 0 12M-32 -32q3 5 1 11M-20 -28q1 6 -1 14', 0.7), alb: q => ligne(q, 'M-16 -14C-28 -13 -38 -20 -44 -28', 2, '#e6f0b8', 1.6, 0.8) });
    t.piece('M-62 -37C-62 -46 -52 -51 -43 -48C-35 -46 -33 -37 -37 -31C-42 -26 -52 -26 -58 -29C-61 -31 -62 -34 -62 -37z', { ...M, c: [mele(V[0], '#ffffff', 0.2), V[1]], R: 10, alb: q => { pt(q, [[-46, -46, 2], [-40, -42, 2], [-51, -47, 1.4], [-38, -36, 1.6]]); plein(q, 'M-64 -33C-54 -29 -44 -30 -36 -34V-24H-64z', '#eaf4c4', 4, 0.9); } });
    oeil(t, -52, -39.6, 3.3, ['#3a1c08', '#b87a2a'], '#3f6a28'); t.trait('M-61.4 -33.4C-55 -30.6 -49 -31.4 -45 -34', 0.8, '#3a5a24'); t.trait('M-59.6 -38l.8 .4', 0.8, '#3a5a24'); t.voile(ell(-46, -34, 3.4, 2.4), '#ff8a7a', 0.4, 1);
    const E = 'M-26 -15C-27 -40 -8 -58 12 -58C32 -58 48 -42 48 -15z';
    t.piece(E, { m: 'laque', c: ['#8a9a48', '#55702c', '#34481c'], R: 26, force: 0.8, cerne: 0.7, ombre: 0.5, amp: 1.4,
      rel: q => { ligne(q, 'M11 -57L4 -44L-10 -40M4 -44L2 -30L20 -30L19 -44zM19 -44L11 -57M19 -44L34 -42M2 -30L-12 -26M20 -30L36 -27M-12 -26L-10 -40L-22 -34M36 -27L34 -42L43 -36M-12 -26L-15 -17M36 -27L39 -17M2 -30L0 -17M20 -30L23 -17', 1, '#000', 2, 0.95); for (const [x, y] of [[11, -37], [-4, -34], [27, -36], [-5, -22], [11, -23], [29, -22], [6, -51], [18, -51], [-19, -26], [42, -26]]) plein(q, ell(x, y, 5, 3.8), '#fff', 12, 0.7); },
      alb: q => { for (const [x, y] of [[11, -37], [-4, -34], [27, -36], [-5, -22], [11, -23], [29, -22], [5, -50], [18, -50], [-19, -26], [42, -26]]) { plein(q, ell(x, y, 5.4, 4), '#c9b45c', 7, 0.6); for (const e of [1, 0.66]) ligne(q, ell(x, y, 6 * e, 4.6 * e), 0.35, '#2c3a14', 0.4, 0.55); } } });
    t.piece('M-29 -16C-10 -11 32 -11 51 -16C52 -12 50 -9 46 -8.4C26 -5 -6 -5 -24 -8.4C-28 -9 -30 -12 -29 -16z', { m: 'laque', c: ['#c8b860', '#7a8038'], R: 3.4, cerne: 0.7, ombre: 0.4, amp: 0.6, rel: q => creux(q, foi(11, i => `M${-22 + i * 7} -17v10`).join(''), 0.7) });
  } } },
};

/* ---------- Les insectes ---------- */
const ailesPapillon = (C) => t => paire(t, () => {
  const nerv = 'M3 -4L36 -36M3 -3L41 -25M3 -2L38 -12M3 -5L24 -38', nerv2 = 'M3 2L30 8M3 3L28 20M3 3L17 28';
  t.piece(`M2 2C14 2 28 2 32 12C34 22 26 30 ${C.queue ? '22 30C21 34 23 38 20 40C17 38 18 33 17 29' : '20 31'}C10 28 3 14 2 2z`, { m: 'soie', c: C.bas, R: 6, force: 0.35, cerne: 0.7, ombre: 0.2, amp: 0.4, alb: q => { ligne(q, 'M32 10C35 22 26 32 16 30', 7, C.bord, 1.4, 0.95); for (const [x, y] of [[30, 16], [27, 24], [20, 28]]) plein(q, circ(x, y, 1.9), C.pois, 0.7); plein(q, circ(14, 25, 2.4), C.point, 0.8); ligne(q, nerv2, 0.5, C.nerv, 0, 0.8); }, rel: q => creux(q, nerv2, 0.5) });
  t.piece('M2 -1C4 -16 18 -38 34 -41C42 -41 44 -32 42 -22C40 -10 32 -1 20 1C12 2 4 1 2 -1z', { m: 'soie', c: C.haut, R: 7, force: 0.35, cerne: 0.7, ombre: 0.4, amp: 0.4, alb: q => { ligne(q, 'M20 -36C32 -44 44 -42 42 -24C40 -10 30 0 18 2', 8, C.bord, 1.6, 0.95); for (const [x, y] of [[40, -33], [39.6, -25], [37.4, -17], [32.6, -9]]) plein(q, circ(x, y, 1.8), C.pois, 0.7); if (C.raies) ligne(q, 'M12 -20l10 7M18 -28l11 9M8 -12l9 4', 3, C.bord, 0.8, 0.9); ligne(q, nerv, 0.5, C.nerv, 0, 0.8); }, rel: q => creux(q, nerv, 0.5) });
});
const papillon = C => ({ ailes: ailesPapillon(C), corps: t => { t.trait('M-.6 -14C-3 -22 -8 -27 -12 -28M.6 -14C3 -22 8 -27 12 -28', 0.8, '#2a1a14', { eff: [0.05, 0.3] }); for (const x of [-12.4, 12.4]) plein(t.g, circ(x, -28, 1.2), '#2a1a14'); t.piece('M0 -4C3 0 3 14 0 21C-3 14 -3 0 0 -4z', { c: ['#5a4030', '#2a1a14'], R: 2.8, sens: () => [0, 1], long: 1.4, cerne: 0.5 }); poil(t, ell(0, -5, 3.6, 5.4), ['#7a5a40', '#3a261a'], 3.4, { sens: () => [0, 1], long: 1.8 }); t.piece(circ(0, -11.6, 3), { m: 'laque', c: '#2a1a14', R: 3, cerne: 0.4 }); } });
const PAP = { bord: '#1c1416', pois: '#fff6dc', nerv: '#1c1416' };
const INSECTES = {
  papj: { k: 4.7, cadre: [-48, -46, 96, 92], p: papillon({ ...PAP, haut: ['#ffe06a', '#ffb81c'], bas: ['#ffd04a', '#ff9a1c'], point: '#e8401c', raies: 1, queue: 1 }) },
  papr: { k: 4.7, cadre: [-48, -46, 96, 92], p: papillon({ ...PAP, haut: ['#ffb8d8', '#f0609a'], bas: ['#ffd4e6', '#f888b4'], bord: '#7a1c4c', nerv: '#8a2c5c', point: '#ffd257' }) },
  papb: { k: 4.7, cadre: [-48, -46, 96, 92], p: papillon({ ...PAP, haut: ['#6fe0ff', '#1c78e0'], bas: ['#58c8fa', '#2464c8'], bord: '#0c1838', nerv: '#0f3a80', point: '#ff8a3a' }) },
  libellule: { k: 5, cadre: [-52, -32, 104, 92], p: { // la tête en haut
    ailes: t => { t.g.globalAlpha = 0.82; paire(t, () => { for (const [d, N] of [['M3 2C16 -2 36 2 47 9C49 12 47 15 43 15C28 15 10 12 3 6z', 'M4 4C18 3 34 6 47 11M12 2L10 10M20 1L18 13M28 3L27 14M36 5L35 15M4 5L42 14'], ['M3 -4C16 -14 38 -18 49 -15C51 -12 49 -9 45 -7C30 -3 12 -1 3 0z', 'M4 -2C18 -9 34 -13 49 -13M12 -9L12 -2M20 -12L21 -3M28 -14L30 -5M36 -16L39 -6M4 -1L45 -9']]) { t.piece(d, { m: 'laque', c: ['#eafaff', '#a8dcf4'], R: 3, force: 0.2, ombre: 0, cerne: 0.9, alb: q => ligne(q, N, 0.4, '#2a5a7a', 0, 0.85) }); } plein(t.g, ell(44, -14.4, 2.6, 1.1), '#1c3a5a'); plein(t.g, ell(42, 9.4, 2.6, 1.1), '#1c3a5a'); }); t.g.globalAlpha = 1; },
    corps: t => { tube(t, 'M0 4C.6 20 -.6 36 0 56', 2.7, 1.7, ['#4fc0ff', '#1860c8'], { m: 'laque', cerne: 0.6, alb: q => { for (let y = 10; y < 56; y += 6) ligne(q, `M-4 ${y}h8`, 1.3, '#0c2450', 0.4, 0.9); } }); poil(t, ell(0, -2, 5.4, 8), ['#58c4f4', '#1c5cb8'], 5, { m: 'laque', alb: q => ligne(q, 'M-3 -8v14M3 -8v14', 1.2, '#0c2450', 0.4, 0.85) }); for (const x of [-4, 4]) t.piece(ell(x, -13, 4.3, 4), { m: 'laque', c: ['#8af0e0', '#148a9c'], R: 4, cerne: 0.6 }); }
  } },
  abeille: { k: 8, cadre: [-40, -48, 84, 76], p: { // tournée vers la gauche
    ailes: t => { t.g.globalAlpha = 0.85; for (const [x, a, l] of [[2, -62, 30], [-2, -98, 34]]) t.dans(q => { q.translate(x, -12); q.rotate(a * Math.PI / 180); }, () => t.piece(`M0 -2C${l * 0.4} -10 ${l * 0.9} -11 ${l} -2C${l * 0.95} 7 ${l * 0.4} 7 0 2z`, { m: 'laque', c: ['#ffffff', '#c8e4f4'], R: 4, force: 0.25, ombre: 0, cerne: 0.8, alb: q => ligne(q, `M0 0L${l} -3M${l * 0.3} -5L${l * 0.8} 4M${l * 0.5} -7L${l * 0.6} 5`, 0.45, '#5a7a94', 0, 0.8) })); t.g.globalAlpha = 1; },
    corps: t => { for (const [x, d] of [[-8, -3], [-2, 0], [4, 3]]) t.trait(`M${x} 10q${d} 5 ${d * 1.6} 11`, 1.5, '#2a1c16', { eff: [0, 0.3] }); t.piece('M36 2l5 1.6l-5 1.4z', { m: 'laque', c: '#2a1c16', R: 1 }); poil(t, ell(16, 1, 21, 14.6), ['#ffcf3a', '#f0a01c'], 14, { sens: () => [1, 0.1], long: 2.6, dens: 12, alb: q => { for (const x of [10, 20, 30]) ligne(q, `M${x} -16q5 16 0 33`, 5.6, '#2c1c14', 1.4, 0.97); } }); poil(t, circ(-9, -3, 13), ['#ffd65a', '#e8a02a'], 11, { centre: [-9, -3], long: 4, dens: 14 }); t.piece(circ(-23, 0, 9.6), { c: ['#5a4030', '#2a1a14'], R: 9, centre: [-20, 0], long: 1.8 }); oeil(t, -26, -2, 4.3, ['#140c0a', '#4a2c1c']); t.trait('M-26 -8C-28 -15 -33 -19 -38 -18M-22 -9C-22 -17 -26 -23 -31 -24', 1.2, '#2a1a14', { eff: [0.05, 0.2] }); t.trait('M-31 5q3 2.6 6 1.4', 0.9, '#1a0e0a'); t.voile(ell(-22, 4, 3, 2), '#ff7a6a', 0.55, 1); },
  } },
};

/* ---------- Les dragons ----------
   Le corps est peint tout droit, la tête à gauche en (0, 0) : l'app le découpe en tranches qui ondulent (js/hd.js, onde). */
const flamme = (t, d, r0, coul, o) => tube(t, d, r0, 0.3, coul, { bosse: r0 * 0.3, long: 2.8, dens: 13, ombre: 0.35, cerne: 0.45, ...o });
const LONG = 348, epais = x => x < 70 ? 11 + 5 * Math.sin(x / 70 * Math.PI / 2) : 2.6 + 13.4 * Math.cos((x - 70) / (LONG - 70) * Math.PI / 2) ** 0.75;
function corpsDragon(t, C, danse) {
  const bord = s => foi(59, i => { const x = i * 6; return `${x} ${(s * epais(x)).toFixed(2)}`; }), d = `M${bord(-1).join('L')}L${bord(1).reverse().join('L')}z`;
  // la crête de flammes, puis le toupet de la queue
  for (let x = LONG - 12; x > 4; x -= danse ? 11 : 8) { const y = -epais(x) + 2, k = 0.55 + epais(x) / 24; flamme(t, `M${x - 3} ${y}q${3 * k} ${-8 * k} ${14 * k} ${-11 * k}`, 3.4 * k, C.crete); }
  for (const [dx, dy, r] of [[34, -22, 4], [38, 20, 4], [46, -12, 4.4], [48, 11, 4.4], [54, 0, 4.8]]) flamme(t, `M${LONG - 8} 0q${dx * 0.5} ${dy * 0.2} ${dx} ${dy}`, r, C.crete, { long: 4 });
  t.piece(d, { m: danse ? 'soie' : 'ecaille', c: C.corps, R: 15, cerne: 0.7, ombre: 0.45, amp: danse ? 0.7 : 0.9,
    alb: q => { plein(q, `M-2 ${-20}h${LONG + 4}v13H-2z`, C.dos, 9, 0.75); ecaillage(q, 0, LONG - 4, epais, danse ? 8 : 6.4, C.trait, danse ? 0.75 : 0.5, false, -1); if (danse) ecaillage(q, 0, LONG - 4, epais, 8, '#fff0b0', 0.3, false, -1); const v = foi(59, i => `${i * 6} ${(epais(i * 6) * 0.42).toFixed(2)}`); plein(q, `M${v.join('L')}L${LONG} 20H0z`, C.ventre, danse ? 0.6 : 2, 0.97); ligne(q, `M${v.join('L')}`, 1, C.filet, 0.4, 0.95); },
    rel: q => { ecaillage(q, 0, LONG - 4, epais, danse ? 8 : 6.4, '', 0.5, true, -1); q.save(); q.beginPath(); const v = foi(59, i => [i * 6, epais(i * 6) * 0.44]); q.moveTo(...v[0]); v.forEach(p => q.lineTo(...p)); q.lineTo(LONG, 20); q.lineTo(0, 20); q.fillStyle = '#808080'; q.fill(); q.clip(); for (let x = 2; x < LONG; x += danse ? 8 : 5.4) { ligne(q, `M${x} 4q3 8 -1 16`, 1.2, '#000', 1.2, 0.9); ligne(q, `M${x + 2.2} 4q3 8 -1 16`, 1.4, '#fff', 2, 0.5); } q.restore(); } });
  if (danse) for (let x = LONG - 10; x > 2; x -= 4.4) { const y = epais(x) - 1.6; tube(t, `M${x} ${y}q1.4 3 ${1 + (x % 3)} 6.4`, 2.4, 0.4, BLANC, { long: 3, dens: 14, ombre: 0.2, cerne: 0.2 }); }
}
function teteDragon(t, C, danse) {
  const F = (L, coul, o) => { for (const [d, r] of L) flamme(t, d, r, coul, { long: 4, dens: 14, ...o }); };
  // la crinière, de l'arrière vers l'avant
  F([['M-6 -20C10 -30 24 -30 40 -38', 4.4], ['M-4 10C10 16 20 18 32 26', 4.2], ['M-4 -14C14 -22 28 -20 44 -26', 5], ['M-2 4C14 8 26 8 40 14', 5], ['M-2 -8C16 -14 30 -10 46 -14', 5.4], ['M-2 -2C16 -4 30 0 46 1', 5.6]], C.crin);
  t.dans(q => q.translate(-9, -1), () => { corne(t, 'M-10 -25C-4 -34 2 -42 14 -48', C.corne.map(v => mele(v, '#3a200c', 0.3)), 2.6, 0.7, 4); corne(t, 'M-1 -38C-2 -45 0 -50 5 -55', C.corne.map(v => mele(v, '#3a200c', 0.3)), 1.7, 0.5); });
  corne(t, 'M-8 -24C-2 -33 8 -40 22 -44', C.corne, 3, 0.8, 5); corne(t, 'M3 -35C3 -43 6 -49 12 -54', C.corne, 2, 0.5, 2); corne(t, 'M12 -40.6C16 -40 21 -38 25 -34', C.corne, 1.6, 0.5);
  if (danse) for (const [x, y] of [[23, -45], [13, -55], [-3, -57]]) t.piece(circ(x, y, 3.6), { c: ['#ff6a4a', '#c8241a'], R: 3.6, long: 2.4, dens: 20, cerne: 0.2, centre: [x, y] });
  t.piece('M-4 -16C4 -27 16 -31 28 -29C22 -17 10 -9 0 -8z', { m: danse ? 'soie' : 'ecaille', c: C.corps, R: 4, cerne: 0.6 }); t.piece('M0 -16C6 -23 14 -26 22 -26C17 -18 9 -13 2 -12z', { m: 'peau', c: C.oreille, R: 2, force: -0.6, ombre: 0, cerne: 0.4 });
  // la gueule : mâchoire, langue, crocs
  F([['M-26 17C-22 26 -16 30 -8 32', 3.4], ['M-36 18C-34 28 -30 34 -22 38', 3.4], ['M-46 17C-47 26 -44 33 -38 38', 3]], C.barbe);
  t.piece('M-6 6C-16 20 -34 25 -50 20C-58 18 -61 12 -58 9C-46 14 -28 10 -14 0z', { m: danse ? 'soie' : 'ecaille', c: C.corps, R: 6, cerne: 0.7, alb: q => plein(q, 'M-62 15C-44 24 -24 22 -8 12V28H-62z', C.ventre, 4, 0.9) });
  t.piece('M-10 2C-22 14 -42 16 -58 10L-52 0L-14 -6z', { m: 'laque', c: ['#4a1014', '#8a1e20'], R: 5, force: -0.4, cerne: 1, ombre: 0.2 });
  t.piece(Peintre.tube('M-18 6C-30 11 -42 11 -52 7C-57 5 -60 7 -62 10', 3.6, 1.2).d, { m: 'peau', c: ['#ff8a80', '#d8363c'], R: 3, cerne: 0.5, amp: 0.4, rel: q => creux(q, 'M-20 6C-32 10 -42 10 -52 7', 0.8) });
  for (const [x, y, l] of [[-54, 11.6, 6], [-46, 14.2, 3.6], [-38, 14.4, 3.6], [-30, 12.8, 3.6]]) t.piece(`M${x - 1.7} ${y}L${x} ${y - l}L${x + 1.7} ${y}z`, { m: 'laque', c: ['#ffffff', '#efe2c4'], R: 1.5, cerne: 0.6, ombre: 0.3 });
  // le crâne et le museau retroussé
  t.piece('M8 -12C4 -26 -12 -31 -24 -28C-32 -26 -38 -20 -44 -18C-50 -17 -54 -21 -61 -20C-70 -18 -73 -9 -69 -3C-66 2 -60 3 -54 2C-44 5 -30 4 -18 0C-10 8 4 10 10 4C14 -1 12 -7 8 -12z', { m: danse ? 'soie' : 'ecaille', c: C.corps, R: 13, cerne: 0.7, ombre: 0.5, amp: 0.9,
    alb: q => { plein(q, 'M-72 0C-60 5 -40 6 -18 1L-14 8H-72z', C.ventre, 4, 0.9); q.save(); q.beginPath(); q.ellipse(0, -8, 16, 20, 0, 0, 7); q.clip(); ecaillage(q, -16, 14, () => 20, 6, C.trait, danse ? 0.7 : 0.45, false, -1); q.restore(); plein(q, ell(-40, -16, 14, 4), mele(C.corps[0], '#ffffff', 0.4), 7, 0.6); },
    rel: q => { creux(q, 'M-66 -10q3 -5 8 -4M-46 -17C-40 -12 -34 -10 -28 -11M-14 -2C-8 -8 -8 -18 -14 -24', 1.2); bosse(q, 'M-58 -14C-50 -10 -42 -10 -36 -14', 2.4, 0.7); } });
  for (const [x, l] of [[-61, 8.4], [-52, 4.4], [-45, 4], [-38, 4.2], [-29, 8]]) { const y = x < -56 ? 0.6 : 2.4; t.piece(`M${x - 2.1} ${y}Q${x - 1.4} ${y + l * 0.6} ${x + 0.8} ${y + l}Q${x + 1.8} ${y + l * 0.5} ${x + 2.3} ${y}z`, { m: 'laque', c: ['#ffffff', '#efe2c4'], R: 1.8, cerne: 0.6, ombre: 0.4 }); }
  t.piece(Peintre.tube('M-70 -4C-64 4 -46 5.6 -32 3.6C-22 2 -14 -2 -10 -8', 1.7, 1).d, { m: danse ? 'or' : 'peau', c: danse ? OR : C.ventre, R: 1.7, cerne: 0.6, ombre: 0.35 });
  t.piece('M-72 -9C-74 -17 -66 -23 -59 -20C-54 -18 -53 -11 -58 -8C-63 -5 -70 -5 -72 -9z', { m: danse ? 'soie' : 'ecaille', c: [mele(C.corps[0], '#ffffff', 0.18), C.corps.at(-1)], R: 6, cerne: 0.65, ombre: 0.4 }); t.piece('M-69 -11C-68 -15 -63 -15 -62 -12C-63 -9 -68 -8 -69 -11z', { m: 'laque', c: '#4a1410', R: 1.6, force: -0.8, ombre: 0, cerne: 0.7 });
  if (danse) for (const [d, r] of [['M-64 -21C-60 -27 -54 -27 -50 -24', 3.4], ['M-52 -21C-46 -28 -38 -27 -34 -24', 3.6]]) tube(t, d, r, 1, BLANC, { long: 3.4, dens: 18, cerne: 0.2 });
  // l'œil et le sourcil de feu
  t.piece(ell(-28, -18, 8.2, 7.4), { m: danse ? 'or' : 'ecaille', c: danse ? OR : mele(C.corps.at(-1), '#200808', 0.2), R: 4, cerne: 0.6 }); t.piece(ell(-28.4, -17.6, 6.6, 5.9), { m: 'laque', c: ['#fffdf4', '#f4e6c0'], R: 6, ombre: 0.35, cerne: 0.8 }); oeil(t, -29.8, -17.4, 3.7, C.iris, '#2a1408');
  F([['M-36 -23C-30 -31 -20 -34 -8 -38', 4], ['M-33 -24C-24 -30 -12 -29 0 -31', 4], ['M-28 -25C-20 -27 -10 -24 2 -24', 3.6]], danse ? BLANC : C.crin, { ombre: 0.45 });
  F([['M-10 2C-2 4 6 0 14 2', 3.6], ['M-12 5C-4 10 4 9 12 13', 3.6], ['M-15 8C-10 15 -3 17 4 22', 3.4]], C.barbe, { ombre: 0.45 });
  t.piece(circ(-13, -27, 3.6), { m: 'or', c: OR, R: 1.6, cerne: 0.7 }); t.piece(circ(-13, -27, 2.5), { m: 'jade', c: danse ? '#4fc0d8' : '#e8402c', R: 2.4, ombre: 0.1, cerne: 0.5 });
}
const griffes = (t, C) => { // une patte à quatre griffes, l'épaule en (0, 0)
  flamme(t, 'M8 12q9 -1 15 -9', 3, C.crete); flamme(t, 'M7 9q8 -4 11 -12', 2.8, C.crete);
  t.piece(Peintre.tube('M0 -2C9 4 10 12 1 18', 7, 4.4).d, { m: 'ecaille', c: C.corps, R: 6, cerne: 0.7, ombre: 0.4, amp: 0.7, alb: q => { q.save(); q.translate(5, 8); q.rotate(1.6); ecaillage(q, -16, 16, () => 8, 4.6, C.trait, 0.4, false, -1); q.restore(); }, rel: q => { q.save(); q.translate(5, 8); q.rotate(1.6); ecaillage(q, -16, 16, () => 8, 4.6, '', 0.4, true, -1); q.restore(); } });
  for (const [d, g] of [['M2 18C-6 17 -10 18 -14 22', 'M-13.4 21q-4 2 -5.4 6'], ['M2 19C-3 21 -6 24 -8 28', 'M-7.6 27q-2.4 3 -1.8 7'], ['M3 19C3 24 2 27 1 31', 'M1 30q0 4 2.4 6.6'], ['M4 18C9 20 11 23 12 27', 'M12 26q2.4 2.4 5.6 2.6']]) { t.piece(Peintre.tube(d, 3, 2).d, { m: 'ecaille', c: C.corps, R: 2.8, cerne: 0.7, ombre: 0.3 }); t.piece(Peintre.tube(g, 1.9, 0.3).d, { m: 'corne', c: ['#fff4d8', '#a87a3a'], R: 1.8, cerne: 0.7 }); }
};
const fils = (t, D) => { for (const [d, r] of D) t.piece(Peintre.tube(d, r, 0.35).d, { m: 'or', c: OR, R: r, cerne: 0.55, ombre: 0 }); };
const CIEL = { corps: ['#ffd23f', '#f2a52a', '#d87f1c'], dos: '#e0641c', ventre: '#fff3cf', trait: '#8f4210', filet: '#c8601a', crete: ['#ff7a34', '#d62a1c'], crin: ['#ff8a3a', '#cf2a1a'], barbe: ['#ffb04a', '#d8461c'], corne: ['#7a4a1c', '#d8a24a', '#fff0c0'], oreille: '#ff9a80', iris: ['#7a1c08', '#ff9a20'] };
const FETE = { corps: ['#f4503a', '#d8261c', '#a81614'], dos: '#a81210', ventre: '#ffd257', trait: '#ffcf4c', filet: '#fff0b0', crete: ['#ffe07a', '#f09a1c'], crin: ['#ffffff', '#f2e6d0'], barbe: ['#ffffff', '#efe2cc'], corne: ['#a8701a', '#f0c04c', '#fff3c0'], oreille: '#ffb0a0', iris: ['#1a0a08', '#5a2410'] };
// Les danseurs du défilé : cinq mascottes en costume rouge et or, un bras levé, l'autre main sur le bâton ; deux pas de course
for (const m of ['singe', 'lapin', 'chien', 'cochon', 'coq', 'tigre']) SAUVAGES[`d-${m}`] = { ...ANIMAUX[m], c: { ...ANIMAUX[m].c, robe: '#d8301f', robe2: '#7e1214', robe3: '#ff7a56', col: '#f6c33c', ceinture: '#f0ae2c', bande: '#f0ae2c', motif: 'nuage' } };
const danseur = (m, jambes) => t => { const px = Math.ceil(96 * t.s); t.g.drawImage(plat([['g', 62, 80, 0, 'queue'], jambes, 'robe-debout', 'pans', 'haut-g', 'oreille-g', 'oreille-d', 'tete', 'yeux', ...[0, 18.8].map(d => ['oeil', d, 0, 0, ['g', 0, 0, [0.8, -1], 'iris']]), 'cils', 'haut', 'joie', 'baton-d'], `d-${m}`, px, {}, px / 96), -48, -91, 96, 96); };
const DRAGONS = {
  danseur: { k: 2.28, e: 9, cadre: [-50, -96, 100, 102], p: Object.fromEntries(['singe', 'lapin', 'chien', 'cochon', 'coq', 'tigre'].flatMap(m => [[`${m}1`, danseur(m, 'jambes-ecart')], [`${m}2`, danseur(m, 'jambes-serre')]])) },
  dragon: { k: 3, e: 10, cadre: [-8, -46, 420, 84], p: { corps: t => corpsDragon(t, CIEL) } },
  dragonh: { k: 2.7, cadre: [-104, -64, 160, 112], p: { tete: t => teteDragon(t, CIEL), fils: t => fils(t, [['M-66 -8C-80 -10 -88 0 -84 12C-82 20 -88 27 -96 25', 1.5], ['M-62 -5C-72 2 -74 14 -67 22C-63 28 -67 36 -74 37', 1.3]]) } },
  dragonp: { k: 3, cadre: [-28, -16, 60, 60], p: { patte: t => griffes(t, CIEL) } },
  danse: { k: 2.3, e: 9, cadre: [-32, -46, 444, 84], p: { corps: t => corpsDragon(t, FETE, true), perle: t => { // la perle de feu que le dragon poursuit
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; flamme(t, `M${Math.cos(a) * 9} ${Math.sin(a) * 9}q${Math.cos(a + 0.9) * 9} ${Math.sin(a + 0.9) * 9} ${Math.cos(a + 0.5) * 15} ${Math.sin(a + 0.5) * 15}`, 4.2, i % 2 ? ['#ffd257', '#f0862a'] : ['#ff7a34', '#d8301c']); }
    t.piece(circ(0, 0, 11), { m: 'laque', c: ['#fff6cc', '#ffcf4a', '#f09a2a'], R: 11, cerne: 0.6 }); plein(t.g, circ(-3.6, -4.2, 2.6), '#ffffff', 2, 0.9); t.trait('M-6 2c0 -5 6 -6 6 -1.4s6 3.4 6 -1.6', 1.1, '#e0641c', { o: 0.7 });
  } } },
  danseh: { k: 1.9, cadre: [-104, -72, 160, 120], p: { tete: t => teteDragon(t, FETE, true), fils: t => fils(t, [['M-66 -8C-80 -10 -88 0 -84 12C-82 20 -88 27 -96 25', 1.7], ['M-62 -5C-72 2 -74 14 -67 22C-63 28 -67 36 -74 37', 1.5]]) } },
};

/* ---------- Les bêtes ---------- */
export const BETES = {
  ...OISEAUX, ...EAU, ...INSECTES, ...DRAGONS,
  chaton: { k: 3.6, cadre: [-32, -96, 78, 100], p: {
    queue: t => tube(t, 'M12 -6C28 0 37 -10 31 -22C28 -29 31 -34 36 -35', 3.3, 2.6, c.chat.queue, { ombre: 0, alb: q => rayures(q, c.chat.raie, ['M22 -9v11', 'M28 -12l8 8', 'M27 -18l10 0', 'M26 -25l9 -3', 'M29 -33l6 4'], 2) }),
    corps: t => {
      poil(t, 'M-10 -44C-18 -34 -22 -16 -18.5 -3Q0 2.6 18.5 -3C22 -16 18 -34 10 -44z', [c.chat.face, c.chat.dos], 14, { centre: [0, -46, 1, 0.6], alb: q => { paireQ(q, () => rayures(q, c.chat.raie, ['M20 -34q-5 1 -9 4', 'M22 -26q-6 0 -10 3', 'M23 -18q-6 0 -9 2'], 2)); plein(q, ell(0, -24, 8.4, 19), BLANC, 8, 0.97); } });
      paire(t, () => { poil(t, ell(14, -11, 7, 9.6), [c.chat.face, c.chat.dos], 7, { centre: [8, -22], alb: q => rayures(q, c.chat.raie, ['M22 -15q-5 -1 -8 1', 'M22 -9q-4 0 -7 1']) }); pied(t, BLANC, 13.6, -3, 7, 4.2); });
      paire(t, () => { tube(t, 'M5 -27L5.6 -6', 4.4, 3.9, [c.chat.face, BLANC], { ombre: 0.4 }); pied(t, BLANC, 5.8, -3.6, 5, 4.2); });
      t.voile(ell(0, -41, 14, 4), '#7a3a14', 0.35, 2.2);
    }, ...tete('chat', 0, -37, { regard: [-0.6, 0] }) } },
  renard: { k: 3.5, cadre: [-40, -102, 96, 108], p: {
    queue: t => tube(t, 'M10 -7C34 4 50 -10 43 -30C41 -37 43 -43 47 -48', 4.5, 1.4, c.renard.queue, { bosse: 6.4, ombre: 0, long: 3.8, dens: 17, alb: q => { plein(q, 'M30 -58h26v23q-12 -6 -26 2z', BLANC, 6, 0.97); } }),
    corps: t => {
      poil(t, 'M-9 -46C-17 -36 -20 -17 -17 -3Q0 2.4 17.5 -3C21 -17 17 -36 9 -46z', [c.renard.face, c.renard.dos], 14, { centre: [0, -48, 1, 0.6], alb: q => plein(q, ell(0, -18, 7, 14), BLANC, 6, 0.95) });
      paire(t, () => { poil(t, ell(13, -11, 6.8, 9.6), [c.renard.face, c.renard.dos], 7, { centre: [8, -22] }); pied(t, ['#5a3426', '#2e1c18'], 12.6, -2.9, 6.4, 3.8); });
      paire(t, () => { tube(t, 'M4.6 -27L5 -5', 4.2, 3.3, [c.renard.face, '#5a3426', '#2a1a18'], { ombre: 0.4 }); pied(t, ['#4a2c22', '#241614'], 5.2, -3.2, 4.6, 3.8); });
      for (const [d, r] of [['M-8 -40q-1 8 -4 13', 4.4], ['M8 -40q1 8 4 13', 4.4], ['M-3.4 -40q0 10 -2 16', 4.6], ['M3.4 -40q0 10 2 16', 4.6], ['M0 -40q0 12 0 20', 4.8]]) tube(t, d, r, 0.5, BLANC, { long: 3.4, dens: 18, ombre: 0.25, cerne: 0.1 });
      t.voile(ell(0, -42, 14, 4), '#7a3010', 0.4, 2.2);
    }, ...tete('renard', 0, -38, { regard: [-0.7, 0.1] }) } },
  lapin: { k: 3.6, cadre: [-32, -98, 66, 102], p: {
    corps: t => {
      poil(t, circ(19, -11, 6.4), '#ffffff', 6.4, { centre: [17, -9], long: 3, dens: 20, ombre: 0, cerne: 0.1 });
      poil(t, 'M-10 -44C-21 -34 -24 -14 -19 -3Q0 2.4 19 -3C24 -14 21 -34 10 -44z', [c.lapin.face, mele(c.lapin.face, c.lapin.fonce, 0.25)], 15, { centre: [0, -46, 1, 0.6], long: 2.8, alb: q => plein(q, ell(0, -22, 9, 17), '#ffffff', 10, 0.9) });
      paire(t, () => { poil(t, ell(15, -11, 7.6, 10), ['#ffffff', c.lapin.dos], 7.4, { centre: [9, -22] }); poil(t, ell(12, -3, 9.4, 4), ['#ffffff', c.lapin.dos], 4, { centre: [12, -9], long: 1.6 }); doigts(t, { patte2: '#c8a8ac' }, 'M7 -2.6v2.2M9.6 -2.8v2.4'); });
      paire(t, () => { tube(t, 'M4.8 -26C6 -18 5 -14 3.4 -10', 4, 3.6, ['#ffffff', c.lapin.dos], { ombre: 0.35 }); pied(t, '#ffffff', 3.8, -10, 4.4, 3.8); });
      t.voile(ell(0, -40, 13, 4), '#a07888', 0.35, 2.2);
    }, ...tete('lapin', 0, -36, { regard: [0.5, 0] }) } },
  panda: { k: 3, cadre: [-36, -104, 98, 108], p: {
    corps: t => {
      poil(t, 'M-12 -48C-27 -38 -31 -14 -24 -3Q0 3 24 -3C31 -14 27 -38 12 -48z', [c.bao.face, mele(c.bao.face, c.bao.fonce, 0.3)], 18, { centre: [0, -50, 1, 0.7], long: 2.8, alb: q => { plein(q, 'M-40 -60h80v24q-14 5 -24 3q-16 -4 -32 0q-10 2 -24 -3z', '#2f2a2b', 4, 0.96); } });
      paire(t, () => { poil(t, ell(19, -9, 11, 9), ['#4a4244', c.bao.patte2], 8.6, { centre: [14, -16] }); poil(t, circ(20.4, -8.6, 7.2), ['#3a3335', '#231e20'], 5, { centre: [20, -9], long: 1.2 }); t.piece(ell(20.4, -7.4, 3, 2.4), { m: 'peau', c: '#8a6a6c', R: 1.8, cerne: 0.4, ombre: 0.2 }); for (const [x, y] of [[16.4, -11.4], [19, -13], [22, -13], [24.6, -11.2]]) t.piece(ell(x, y, 1.1, 1.3), { m: 'peau', c: '#8a6a6c', R: 1, cerne: 0.4, ombre: 0.2 }); });
      tube(t, 'M-17 -42C-27 -34 -24 -24 -11 -23', 6.4, 5.2, ['#453d3f', c.bao.patte2], { ombre: 0.45 });
    },
    bambou: t => {
      const V = ['#8fd06a', '#5aa646', '#3a7f34'], bois = { m: 'jade', cerne: 0.7, ombre: 0.4, R: 2.4 };
      for (let i = 0; i < 6; i++) t.dans(q => { q.translate(14 + i * 4.6, -14 - i * 14.4); q.rotate(0.31); }, () => { t.piece('M-2.4 0q2.4 1 4.8 0l-.3 -14.4q-2.1 -.8 -4.2 0z', { ...bois, c: V }); t.piece('M-2.9 -.9q2.9 1.4 5.8 0v1.6q-2.9 1.4 -5.8 0z', { ...bois, c: '#c9e59a', R: 0.9 }); });
      const f = (x, y, a, l) => { t.dans(q => { q.translate(x, y); q.rotate(a * Math.PI / 180); }, () => { t.piece(`M0 0C${l * 0.25} -3 ${l * 0.7} -2.4 ${l} 0C${l * 0.7} 2.4 ${l * 0.25} 3 0 0z`, { m: 'soie', c: ['#7cc65a', '#3f8f3a'], R: 2.4, ombre: 0.35, cerne: 0.6, rel: q => creux(q, `M1 0h${l}`, 0.3) }); t.trait(`M1 0h${l - 3}`, 0.4, '#c8eba0', { o: 0.7 }); }); };
      f(30, -60, -10, 21); f(30, -60, 22, 17); f(34, -74, -160, 20); f(34, -74, -205, 15); f(39, -88, -30, 22); f(39, -88, -70, 14); f(39, -88, -150, 17); f(25, -45, 12, 15);
    },
    bras: t => { tube(t, 'M17 -43C28 -38 29 -30 22 -27', 6.4, 5.2, ['#453d3f', c.bao.patte2], { ombre: 0.45 }); poil(t, circ(19.6, -28.4, 5.6), ['#453d3f', c.bao.patte2], 5.4, { centre: [21, -34], long: 1.6 }); doigts(t, { patte2: '#7a6a6c' }, 'M15.6 -30.4q2.4 -1 4.6 0M15.2 -28q2.6 -.8 5 .2M15.8 -25.6q2.2 -.6 4.2 .4'); },
    ...tete('bao', 0, -43, { h: 0.98, bouche: 'joie', regard: [0.9, -0.3] }) } },
  singe: { k: 3.3, cadre: [-44, -98, 84, 102], p: {
    queue: t => tube(t, 'M-10 -7C-30 2 -42 -12 -35 -28C-30 -40 -18 -36 -21 -28C-23 -23 -29 -25 -28 -29', 2.9, 2, c.singe.queue, { ombre: 0 }),
    corps: t => {
      poil(t, 'M-9 -46C-19 -36 -21 -15 -17 -3Q0 2.4 17 -3C21 -15 19 -36 9 -46z', [c.singe.face, c.singe.dos], 14, { centre: [0, -48, 1, 0.6], alb: q => plein(q, ell(0, -21, 10, 15.5), '#f3d8b0', 6, 0.97) });
      paire(t, () => { poil(t, ell(14, -11, 7.4, 9.6), [c.singe.face, c.singe.dos], 7, { centre: [8, -22] }); t.piece(ell(12.6, -3, 8, 3.8), { m: 'peau', c: ['#f0c8a0', '#cf9a70'], R: 3.6, cerne: 0.5 }); doigts(t, { patte2: '#b87848' }, 'M9 -3v2.4M11.8 -3.2v2.6M14.6 -3.2v2.6'); });
      // une pêche de longue vie, tenue à deux mains
      t.piece('M0 -14c-9 1.6 -12.6 -6 -10 -11.6c2 -4.4 7 -5.4 10 -8c3 2.6 8 3.6 10 8c2.6 5.6 -1 13.2 -10 11.6z', { m: 'peau', c: ['#ff9aa2', '#ffc58a', '#ffe0a8'], R: 9, ombre: 0.5, cerne: 0.6, amp: 0.6, rel: q => creux(q, 'M0 -34c-2 6 -2 13 0 20', 1), alb: q => plein(q, ell(4, -26, 6, 6), '#e8465e', 14, 0.7) });
      for (const [a, l] of [[-150, 9], [-32, 10]]) t.dans(q => { q.translate(0, -32.6); q.rotate(a * Math.PI / 180); }, () => t.piece(`M0 0C${l * 0.3} -3 ${l * 0.7} -2.6 ${l} 0C${l * 0.7} 2.6 ${l * 0.3} 3 0 0z`, { m: 'soie', c: ['#8fd06a', '#3f8f3a'], R: 2, cerne: 0.6 }));
      paire(t, () => { tube(t, 'M12 -40C21 -34 20 -24 11 -20', 4.6, 3.6, [c.singe.face, c.singe.dos], { ombre: 0.45 }); t.piece(ell(9.4, -20.6, 4.2, 3.6), { m: 'peau', c: ['#f3cda6', '#d8a278'], R: 3.4, cerne: 0.5 }); doigts(t, { patte2: '#b87848' }, 'M6 -22.4q2.4 -.6 4.4 .2M5.8 -20.4q2.4 -.6 4.6 .2M6.2 -18.6q2 -.4 3.8 .2'); });
      t.voile(ell(0, -43, 13, 4), '#5a2c10', 0.4, 2.2);
    }, ...tete('singe', 0, -39, { bouche: 'joie' }) } },
  ecureuil: { k: 4, cadre: [-32, -104, 90, 112], p: {
    queue: t => { tube(t, 'M8 -5C32 4 44 -20 34 -42C28 -56 34 -70 42 -66C48 -62 45 -54 39 -55', 5, 2.4, [c.ecureuil.queue, mele(c.ecureuil.queue, '#ffd0a0', 0.2)], { bosse: 9, ombre: 0, long: 5, gros: 0.2, dens: 17, alb: q => ligne(q, 'M12 -6C32 0 41 -20 32 -42C27 -56 33 -69 41 -66', 5, '#7e3212', 6, 0.5) }); },
    corps: t => {
      poil(t, 'M-8 -46C-16 -36 -18 -17 -15 -3Q0 2.2 16 -3C20 -17 16 -36 8 -46z', [c.ecureuil.face, c.ecureuil.dos], 13, { centre: [0, -48, 1, 0.6], alb: q => plein(q, ell(-1, -23, 9, 18), '#fff2dc', 6, 0.97) });
      paire(t, () => { poil(t, ell(12.6, -11.6, 7.4, 10), [c.ecureuil.face, c.ecureuil.dos], 7, { centre: [7, -23] }); pied(t, ['#d07a44', '#a04a20'], 10.6, -2.8, 7.6, 3.6); });
      // un gland, tenu à deux pattes
      t.piece('M-5.4 -26.5c-.6 7 2 11.5 5.4 13.5c3.4 -2 6 -6.5 5.4 -13.5z', { m: 'laque', c: ['#d89a4c', '#9a5a22'], R: 5, ombre: 0.5, cerne: 0.7 });
      t.piece('M-6.6 -26c-.4 -4.4 2.6 -6.6 6.6 -6.6s7 2.2 6.6 6.6q-6.6 2.4 -13.2 0z', { m: 'bois', c: ['#a8764a', '#6e4424'], R: 4, ombre: 0.45, cerne: 0.7, amp: 0.6, rel: q => ligne(q, foi(9, i => `M${-9 + i * 2.2} -34l6 9M${-9 + i * 2.2} -25l6 -9`).join(''), 0.4, '#000', 1, 0.8) }); t.trait('M0 -32.4q.3 -2 1.6 -3', 1, '#6e4424');
      paire(t, () => { tube(t, 'M10 -38C16 -32 14 -25 7.6 -22', 3.7, 2.9, [c.ecureuil.face, c.ecureuil.dos], { ombre: 0.45 }); pied(t, ['#d8884e', '#b0561f'], 6, -21.6, 3.6, 3); });
      t.voile(ell(0, -42, 12, 4), '#5a2008', 0.4, 2.2);
    }, ...tete('ecureuil', 0, -38, { h: 0.94, bouche: 'joie', regard: [-0.5, 0.6] }) } },
  herisson: { k: 3.4, cadre: [-54, -56, 104, 60], p: {
    corps: t => {
      const r = alea(11), X = 4, Y = -22;
      poil(t, 'M-40 -3C-46 -34 -22 -47 6 -47S50 -32 46 -4Q4 3 -40 -3z', ['#7c5a3a', '#54381f'], 20, { long: 2, cerne: 0.5 });
      // les piquants, du bord vers le milieu : sombres au pied, clairs, puis la pointe brune
      const P = []; for (let i = 0; i < 620; i++) { const a = -Math.PI * (0.02 + r() * 0.96), d = Math.sqrt(r()); P.push([X + Math.cos(a) * 41 * d, Y + 17 + Math.sin(a) * 37 * d, a, d]); }
      P.sort((p, q) => q[3] - p[3]);
      for (const [x, y, a, d] of P) { const l = 7 + r() * 3.4, b = a * 0.66 - 0.35 + (r() - 0.5) * 0.5, x1 = x + Math.cos(b) * l * (0.45 + 0.55 * d), y1 = y + Math.sin(b) * l * (0.45 + 0.55 * d), m = u => `${(x + (x1 - x) * u).toFixed(2)} ${(y + (y1 - y) * u).toFixed(2)}`, e = 0.85 + r() * 0.3; t.trait(`M${m(0)}L${m(1)}`, 1.15, '#2c1a10', { eff: [0.05, 0.6], o: 0.9 }); t.trait(`M${m(0.22)}L${m(0.86)}`, 0.8, mele('#8a6238', '#f3dfb8', Math.min(1, 0.35 + 0.6 * e * r() + 0.2)), { eff: [0.15, 0.5] }); t.trait(`M${m(0.8)}L${m(1)}`, 0.5, '#4a2c18', { eff: [0.1, 0.8] }); }
      for (const x of [-22, -6, 16, 32]) { pied(t, ['#c89a68', '#9a6c40'], x, -2.4, 5, 3, 4); }
      t.voile('M-40 -6Q4 4 46 -6V4H-40z', '#2a1408', 0.4, 2);
    }, ...tete('herisson', -21, -4, { h: 0.78, regard: [-0.8, 0.3] }) } },
  cerf: { k: 2.75, cadre: [-60, -134, 104, 138], p: {
    corps: t => {
      const P = [c.cerf.face, c.cerf.dos], patte = (d, k, o) => { tube(t, d, 4.6, 1.75, k, { long: 1.6, ombre: 0.35, ...o }); const [x, y] = d.match(/(-?[\d.]+) (-?[\d.]+)$/).slice(1).map(Number); t.piece(`M${x - 2.4} ${y - 1}h4.6l1 5h-6.8z`, { m: 'corne', c: ['#5a4030', '#2a1c16'], R: 2, cerne: 0.7 }); t.trait(`M${x - 0.6} ${y}v4`, 0.4, '#120a08'); };
      const loin = [mele(P[0], '#4a2410', 0.35), mele(P[1], '#3a1c0c', 0.4)];
      patte('M-9 -34C-10 -22 -8 -14 -9 -4', loin); patte('M27 -36C31 -26 24 -16 28 -4', loin);
      poil(t, ell(36, -48, 4.4, 6), BLANC, 4.4, { centre: [32, -52], long: 2.8, ombre: 0 }); poil(t, ell(35, -50, 3.6, 4.6), P[1], 3.6, { centre: [32, -54], long: 2.4 });
      poil(t, 'M-20 -58C-8 -62 16 -61 28 -58C37 -55 38 -42 32 -34C26 -28 -4 -26 -12 -31C-20 -36 -23 -46 -20 -58z', P, 14, { sens: () => [1, 0.25], long: 2.2, alb: q => { plein(q, 'M-24 -36C-6 -28 22 -28 36 -38V-20H-24z', '#fbeacd', 7, 0.95); const r = alea(4); for (const [x, y] of [[-10, -52], [-3, -55], [4, -51], [11, -55], [18, -51], [25, -54], [-6, -46], [1, -45], [8, -46], [15, -45], [22, -46], [28, -47], [-13, -46], [12, -40], [20, -40], [4, -40]]) plein(q, circ(x + r() - 0.5, y, 1.35 + r() * 0.4), BLANC, 1, 0.95); } });
      patte('M-13 -36C-15 -24 -12 -14 -14 -4', P); patte('M23 -38C29 -28 20 -17 23 -4', [P[0], P[1], P[1]], { bosse: 1.6 });
      tube(t, 'M-12 -48C-18 -54 -22 -60 -23 -66', 9.6, 7.4, P, { long: 2.4, alb: q => plein(q, 'M-40 -70h13q4 12 9 24l-10 8z', '#fbeacd', 5, 0.95) });
    }, ...tete('cerf', -24, -61, { h: 0.74, regard: [-0.8, 0] }) } },
  hibou: { k: 3.6, cadre: [-56, -88, 108, 106], p: {
    corps: t => {
      const B = c.hibou;
      tube(t, 'M-48 6C-28 -3 6 -4 46 4', 4.2, 3, ['#8a6240', '#5a3a22'], { m: 'bois', ombre: 0, cerne: 0.7 }); tube(t, 'M22 2C30 -4 38 -8 46 -9', 2.2, 1, ['#8a6240', '#5a3a22'], { m: 'bois', cerne: 0.7 });
      rang(t, 3, [-6, -8], [6, -8], [98, 82], [17, 17], [7, 7], [B.dos, mele(B.dos, '#2a1408', 0.3)], { bout: ['#d9b888', 0.86] });
      t.piece('M-13 -44C-22 -34 -22 -12 -12 -3Q0 3 12 -3C22 -12 22 -34 13 -44z', { m: 'plume', c: ['#f3e2c0', '#d9ba8a'], R: 14, centre: [0, -46, 1, 0.6], long: 3, gros: 0.36, dens: 8, cerne: 0.4 });
      for (let y = 0; y < 5; y++) for (let x = -3 - (y % 2) / 2; x <= 3; x++) plume(t, x * 4.6, -34 + y * 6, 90 + x * 5, 7.4, 5.4, ['#f7ead0', '#dcc094'], { bout: ['#9a6c3e', 0.72], tige: 0.3, ombre: 0.25 });
      paire(t, () => { rang(t, 4, [13, -30], [20, -30], [101, 84], [30, 23], [7, 7], [mele(B.dos, '#2a1408', 0.15), mele(B.dos, '#2a1408', 0.45)], { bout: ['#c89a62', 0.88] }); rang(t, 4, [12, -36], [20, -36], [104, 80], [19, 15], [7, 6.4], [B.face, B.dos], { bout: ['#ecd3a4', 0.84] }); rang(t, 4, [11.6, -41], [19, -40], [106, 78], [11, 9], [6.4, 6], [mele(B.face, '#ffffff', 0.12), B.face], { bout: ['#f4e2bc', 0.8] }); });
      paire(t, () => { for (const [x, a] of [[4, -4], [7, 0], [10, 4]]) t.piece(Peintre.tube(`M${x} -3q${a * 0.2} 3 ${a * 0.3} 6`, 1.5, 0.9).d, { m: 'corne', c: ['#f2c860', '#c08a24'], R: 1.5, cerne: 0.7 }); });
      t.voile(ell(0, -38, 15, 4), '#3a1c08', 0.45, 2.2);
    }, ...tete('duc', 0, -33, { h: 0.94, bouche: 'neutre' }) } },
  buffle: { k: 2.6, cadre: [-62, -76, 160, 84], p: {
    corps: t => {
      const P = [c.buffle.face, c.buffle.dos], S = { long: 2, dens: 12 };
      tube(t, 'M-42 -30C-54 -26 -56 -14 -51 -4', 2, 1.2, P, S); tube(t, 'M-51 -7q-3 4 -1 8', 2.6, 0.4, '#2c2834', { bosse: 1, long: 3 });
      poil(t, 'M-46 -22C-48 -42 -26 -47 -6 -46C6 -52 22 -51 32 -44C42 -38 44 -14 38 -3H-38C-44 -8 -46 -14 -46 -22z', P, 22, { sens: () => [-1, 0.5], ...S, rel: q => { creux(q, 'M20 -46q-6 18 0 38M-24 -42q8 16 0 34', 3, 0.7); bosse(q, 'M4 -40q-4 14 0 26M-6 -40q-4 14 0 26M-15 -40q-4 14 0 26', 2.4, 0.5); }, amp: 1.4, alb: q => plein(q, ell(-6, -42, 34, 6), '#8f8898', 16, 0.6) });
      poil(t, ell(-31, -13, 15, 12), P, 11, { centre: [-28, -30], ...S }); tube(t, 'M-34 -5C-24 0 -14 -2 -6 -3', 5, 3.2, P, S); tube(t, 'M14 -8C6 -2 0 -4 -4 -5', 5.4, 3.4, P, S); tube(t, 'M34 -10C44 -2 52 -3 58 -3', 6, 3.4, P, S);
      for (const [x, y] of [[-6, -3], [-5, -4.4], [59, -3]]) t.piece(ell(x, y, 3.6, 3), { m: 'corne', c: ['#4a444c', '#1e1a20'], R: 3, cerne: 0.7 });
      t.voile('M-48 -7Q0 2 44 -7V4H-48z', '#120c18', 0.4, 2);
    }, ...tete('buffle', 48, -9, { h: 0.86, bouche: 'neutre' }) } },
};

// Une pièce prête : [toile rognée, [x, y, largeur, hauteur] dans le jardin] ; e : pixels par unité du jardin
export function peinsBete(nom, piece, e = 12) {
  const B = BETES[nom], [x, y, l, h] = B.cadre, s = (B.e || e) / B.k, t = new Peintre([x, y, l, h], s * 2); B.p[piece](t);
  const c = document.createElement('canvas'); c.width = Math.ceil(l * s); c.height = Math.ceil(h * s); const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(t.c, 0, 0, l * s, h * s);
  const { width: W, height: H } = c, d = g.getImageData(0, 0, W, H).data; let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let j = 0, k = 3; j < H; j++) for (let i = 0; i < W; i++, k += 4) if (d[k] > 6) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  const bord = [x0 && 'g', y0 && 'h', x1 < W - 1 && 'd', y1 < H - 1 && 'b'].filter(Boolean).length < 4; // coupé par son cadre
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0);
  return { c: gongbi(o, { bord: 0 }), bord, pos: [x + x0 / s, y + y0 / s, o.width / s, o.height / s].map(v => +(v / B.k).toFixed(2)) };
}
