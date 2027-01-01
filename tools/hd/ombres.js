// Le théâtre d'ombres : marionnettes de cuir teint, ajourées, qu'une lampe éclaire par derrière ; décors découpés, cadre de scène.
// Images : node tools/build-hd.js --encre ombres/
import { alea, bruit, fbm, toile, pixels } from './peintre.js';
import { bois, gamme } from './batis.js';

const NOIR = '#1b110c', ROUGE = '#c9241a', VERT = '#1d7a40', OR = '#eba021', BLEU = '#1d5f96', ROSE = '#e2577a', CREME = '#f8dca0', CHAIR = '#f3c48c', BRUN = '#7c431c';
// Les jours percés au poinçon : la lumière de l'écran passe au travers
const JOURS = {
  points: (g, x, y) => { g.beginPath(); g.arc(x, y, 0.75, 0, 7); g.fill(); },
  fleur: (g, x, y, r) => { for (let i = 0; i < 5; i++) { const a = i * 1.257 + r; g.beginPath(); g.ellipse(x + Math.cos(a) * 1.7, y + Math.sin(a) * 1.7, 1.25, 0.75, a, 0, 7); g.fill(); } },
  nuage: (g, x, y, r) => { g.lineWidth = 0.75; g.beginPath(); for (let i = 0; i < 22; i++) { const a = i * 0.42 + r, d = 0.4 + i * 0.13; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.stroke(); },
  ecaille: (g, x, y) => { g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, 2.5, 0.25, 2.9); g.stroke(); },
  vague: (g, x, y) => { g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - 2.6, y); g.quadraticCurveTo(x - 1.3, y - 1.8, x, y); g.quadraticCurveTo(x + 1.3, y + 1.8, x + 2.6, y); g.stroke(); },
  losange: (g, x, y) => { g.beginPath(); g.moveTo(x, y - 1.7); g.lineTo(x + 1.3, y); g.lineTo(x, y + 1.7); g.lineTo(x - 1.3, y); g.fill(); },
};
const PAS = { points: 3.4, fleur: 7.4, nuage: 8, ecaille: 4.6, vague: 5, losange: 5 };
// Une pièce de cuir : pigments en lavis (le bord plus dense, le milieu éclairé par la lampe), marbrures, filet d'or, jours, bord noirci et sa couture de petits trous
function cuir(g, d, c, jours = '', { bord = 0.95, a = 0.95, marge = 2.6, couture = true } = {}) {
  const P = new Path2D(d), [X, Y, l, h] = g.cadre, grand = l > 200, e = couture ? marge * (grand ? 2.6 : 1.9) : 2.6;
  g.save(); g.lineJoin = g.lineCap = 'round'; g.fillStyle = c; g.globalAlpha = a; g.fill(P); g.globalAlpha = 1; g.clip(P);
  g.globalAlpha = grand ? 0.06 : 0.17; for (let i = 0; i < 12 + l * h / 700; i++) { g.fillStyle = i % 2 ? '#fff0c0' : '#2a0c04'; g.beginPath(); g.ellipse(X + l * (0.5 + 0.5 * Math.sin(i * 7.7)), Y + h * (0.5 + 0.5 * Math.cos(i * 5.3)), 9, 5, i, 0, 7); g.fill(); } g.globalAlpha = 1;
  // le lavis : un trait flou du côté de l'ombre, un autre du côté de la lumière
  g.save(); g.filter = `blur(${e * 0.42 * g.e}px)`; g.lineWidth = e; g.strokeStyle = /^#f[c-f]/.test(c) ? 'rgba(190,116,40,.5)' : 'rgba(70,10,8,.62)'; g.translate(e * 0.1, e * 0.14); g.stroke(P); g.translate(-e * 0.34, -e * 0.44); g.lineWidth = e * 0.5; g.strokeStyle = 'rgba(255,236,180,.5)'; g.stroke(P); g.restore();
  if (jours) {
    // les jours s'arrêtent avant le bord : on les perce à part, puis on les retire ; un cerne de pigment sombre les borde
    const t = toile(g.cadre, g.e), p = PAS[jours]; t.fillStyle = t.strokeStyle = '#000'; t.save(); t.clip(P); let j = 0; for (let y = Y; y < Y + h; y += p * 0.86, j++) for (let x = X + (j % 2) * p / 2; x < X + l; x += p) JOURS[jours](t, x, y, x + y); t.restore();
    t.save(); t.globalCompositeOperation = 'destination-out'; t.lineWidth = marge * 2; t.stroke(P); t.restore();
    g.save(); g.filter = `drop-shadow(0 0 ${0.3 * g.e}px rgba(40,6,4,.9))`; g.globalAlpha = 0.5; g.drawImage(t.canvas, X, Y, l, h); g.filter = 'none'; g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.9; g.drawImage(t.canvas, X, Y, l, h); g.restore();
  }
  if (couture) {
    g.strokeStyle = '#3a1008'; g.lineWidth = marge * 1.5 + 1.5; g.stroke(P); g.strokeStyle = c === OR ? '#fff0b8' : '#f6c452'; g.lineWidth = marge * 1.5 + 0.9; g.stroke(P);
    g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.72; g.lineWidth = marge * 1.5; g.stroke(P); g.restore(); g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = marge * 1.5; g.setLineDash([1.7, 1.1]); g.lineCap = 'butt'; g.stroke(P); g.setLineDash([]); g.globalAlpha = 1;
  }
  g.restore(); g.save(); g.lineJoin = 'round'; g.strokeStyle = NOIR; g.lineWidth = bord; g.stroke(P); g.restore();
}
const trait = (g, d, w = 1, c = NOIR) => { g.save(); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)); g.restore(); };
const plein = (g, d, c = NOIR) => { g.save(); g.fillStyle = c; g.fill(new Path2D(d)); g.restore(); };
const rond = (x, y, r, s = r) => `M${x - r} ${y}a${r} ${s} 0 1 0 ${2 * r} 0a${r} ${s} 0 1 0 ${-2 * r} 0z`;
// Un visage de profil (il regarde à droite) : front bombé, nez pointu, petite bouche. (0, 0) : le cou
const PROFIL = 'M-7 2L-9 -9C-13 -18 -11 -29 0 -30.5C7 -31 10 -27 10.4 -22L10.6 -18.6L16.6 -12.4L11.4 -11L12.8 -8.8L11 -7.6L11.8 -5.8L9.4 -2.4C6 -0.6 3 -1 1.4 0L2 3z';
const visage = (g, c = CHAIR) => { cuir(g, PROFIL, c, '', { couture: false }); };
const oeil = (g, y = -18, fin = 1) => { trait(g, `M1.4 ${y}Q5.4 ${y - 3 * fin} 9.6 ${y - 1.4}Q5.6 ${y + 1.6} 1.4 ${y}z`, 0.8); plein(g, rond(6.4, y - 0.7, 1.15)); };
const meche = (g, L, c = NOIR) => { for (const d of L) trait(g, d, 1.05, c); };

/* ---------- La troupe : tête (cou en 0, 0), corps (pieds en 0, 0 ; cou en 0, -104), bras (épaule en 0, 0), main (coude en 0, 0) ---------- */
const TETE = [-46, -76, 92, 104], CORPS = [-52, -112, 104, 116], BRAS = [-14, -10, 28, 44], MAIN = [-34, -64, 78, 104];
const bras = (c, j, w = 8) => g => cuir(g, `M${-w * 0.8} -5Q0 -9 ${w * 0.8} -4Q${w * 1.1} 12 ${w * 0.8} 29Q0 33 ${-w * 0.8} 28Q${-w * 1.1} 10 ${-w * 0.8} -5z`, c, j);
const paume = (g, x = 0, y = 26, c = CHAIR) => { cuir(g, `M${x - 3} ${y - 4}Q${x - 4.4} ${y + 3} ${x - 1} ${y + 7}L${x + 1} ${y + 12}L${x + 2.6} ${y + 6.6}L${x + 5.4} ${y + 10.4}L${x + 5.4} ${y + 3}L${x + 8} ${y + 3}Q${x + 6} ${y - 3} ${x + 3} ${y - 4}z`, c, '', { couture: false, bord: 0.9 }); };
const manche = (g, c, j, bordure) => { cuir(g, 'M-6 -5Q0 -8 6 -5L11 22Q0 28 -11 22z', c, j); cuir(g, 'M-11 22Q0 28 11 22L11.6 26.4Q0 32.6 -11.6 26.4z', bordure, '', { couture: false }); };
const bottes = (g, X, c = NOIR) => { for (const x of X) { cuir(g, `M${x - 5} -14h9l0.6 8q7 1 8.6 5.4v0.6h-18.6z`, c, '', { couture: false }); trait(g, `M${x - 5} -0.6h18`, 1.6, CREME); } };

const PIECES = {
  lettre: {
    tete(g) { // le bonnet à longs rubans
      cuir(g, 'M-10 -22Q-26 -14 -32 8Q-35 18 -40 22Q-30 22 -26 12Q-20 -4 -8 -12z', BLEU, 'vague', { marge: 1.6 }); visage(g); oeil(g); trait(g, 'M1 -23Q5.6 -26.4 10 -23.6', 1.5); trait(g, 'M9.4 -8.8l2.6 0', 1.2, ROUGE); plein(g, rond(-1.4, -13, 1.6, 2.4), '#d99a5c');
      cuir(g, 'M-12 -18Q-14 -33 -4 -45L8 -47Q13 -36 11.4 -25Q0 -29 -12 -18z', NOIR, 'losange', { marge: 1.8 }); cuir(g, 'M-12.6 -18Q0 -30 11.8 -25L12 -28.4Q0 -34 -13 -22z', OR, '', { couture: false }); cuir(g, rond(4, -38, 3, 3.6), VERT, '', { couture: false }); meche(g, ['M-9 -12Q-12 -4 -9 2']);
    },
    corps(g) { bottes(g, [-14, 4]); cuir(g, 'M-15 -99Q-3 -109 11 -101Q19 -70 18 -50Q24 -22 28 -9Q2 2 -29 -8Q-22 -40 -20 -62Q-20 -84 -15 -99z', BLEU, 'nuage'); cuir(g, 'M-29 -8Q2 2 28 -9L28.6 -4.6Q2 6.4 -30 -3.6z', OR, 'points', { marge: 1 }); cuir(g, 'M-6 -106L3 -106L11 -88L3 -70L-1 -70L5 -88z', CREME, '', { marge: 1.4 }); cuir(g, 'M-20 -64Q0 -58 18.6 -63L18.6 -57.4Q0 -52 -20 -58z', ROUGE, 'points', { marge: 1 }); cuir(g, 'M2 -56l6 0q4 20 2 38l-4 -4l-5 5q3 -20 1 -39z', ROUGE, 'losange', { marge: 1.4 }); },
    bras: bras(BLEU, 'nuage'),
    main(g) { paume(g); manche(g, BLEU, 'nuage', CREME); g.save(); g.translate(3, 32); g.rotate(-0.5); for (let i = 0; i < 9; i++) { const a = -2.3 + i * 0.19; cuir(g, `M0 0L${Math.cos(a) * 25 - 2} ${Math.sin(a) * 25}L${Math.cos(a + 0.19) * 25 - 2} ${Math.sin(a + 0.19) * 25}z`, i % 2 ? CREME : '#fff2cc', '', { couture: false, bord: 0.6 }); } trait(g, 'M-1 2L-9 -14M1 2L8 -20', 1, BRUN); g.restore(); },
  },
  demoiselle: {
    tete(g) { // haut chignon, fleurs et pendeloques
      cuir(g, 'M-9 -14Q-22 -10 -20 6Q-19 20 -14 26Q-10 12 -10 0z', NOIR, '', { couture: false }); visage(g, '#f8d3a4'); oeil(g, -17, 1.2); trait(g, 'M1.6 -22.6Q6 -25.6 10 -22.4', 1); plein(g, 'M9 -9.8q2.4 -0.6 3.4 1q-1.4 1.2 -3.4 0.6z', ROUGE); plein(g, rond(5, -11, 2.6, 2), 'rgba(226,60,70,.5)');
      cuir(g, 'M-12 -11Q-17 -34 -3 -37Q12 -38 11 -23Q2 -30 -4 -22Q-8 -16 -6 -8Q-10 -6 -12 -11z', NOIR, '', { couture: false }); for (const [x, y, r] of [[-9, -42, 9], [4, -46, 9.6], [-3, -55, 7]]) { cuir(g, rond(x, y, r), NOIR, '', { couture: false }); g.save(); g.globalCompositeOperation = 'destination-out'; trait(g, `M${x - r * 0.5} ${y + r * 0.2}Q${x} ${y - r * 0.7} ${x + r * 0.55} ${y}`, 0.8); g.restore(); }
      for (const [x, y, c] of [[12, -37, ROSE], [-16, -34, ROUGE], [3, -36, OR]]) { for (let i = 0; i < 6; i++) { const a = i * 1.047; cuir(g, rond(x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.1), c, '', { couture: false, bord: 0.6 }); } plein(g, rond(x, y, 1.5), CREME); } trait(g, 'M14 -47L23 -53M23 -53v13', 1.1, OR); for (let i = 0; i < 4; i++) plein(g, rond(23, -50 + i * 3.6, 1.4), i % 2 ? ROUGE : OR); trait(g, 'M-2.4 -10v9', 0.8, OR); plein(g, rond(-2.4, -0.4, 1.5), VERT);
    },
    corps(g) { cuir(g, 'M-10 -4q0 5 6 4.6h13q0 -5 -8 -6z', ROUGE, '', { couture: false }); cuir(g, 'M-9 -66Q-1 -62 9 -66Q18 -34 31 -7Q2 4 -31 -7Q-18 -34 -9 -66z', ROSE, 'fleur'); cuir(g, 'M-31 -7Q2 4 31 -7L32 -2.6Q2 8 -32 -2.6z', VERT, 'points', { marge: 1 }); cuir(g, 'M-12 -99Q-2 -107 9 -100Q14 -84 10 -64Q0 -59 -10.4 -64Q-15 -82 -12 -99z', VERT, 'fleur'); cuir(g, 'M-5 -105L3 -105L9 -92L2 -76L-1 -78L3 -92z', '#fff0cc', '', { couture: false }); cuir(g, 'M-11 -69Q0 -64 10.4 -69L10.8 -62.6Q0 -57 -11 -62.6z', OR, 'losange', { marge: 1 }); cuir(g, 'M-3 -62h6q8 24 3 46l-4 -5l-5 6q4 -26 0 -47z', OR, 'vague', { marge: 1.2 }); trait(g, 'M-9 -62Q-24 -44 -22 -20', 2.2, ROUGE); },
    bras: bras(VERT, 'fleur', 6.6),
    main(g) { cuir(g, 'M-6 -5Q0 -8 6 -5L10 18Q0 23 -10 18z', VERT, 'fleur'); cuir(g, 'M-10 18Q0 23 10 18Q14 34 6 44Q12 54 2 62Q-2 50 -8 44Q-14 32 -10 18z', '#fff0cc', 'vague', { marge: 1.6 }); },
  },
  general: {
    tete(g) { // le casque aux longues plumes de faisan, barbe noire
      for (const s of [0, 1]) { const q = s * 7; trait(g, `M${-3 - q} -42C${-10 - q} -72 ${-30 - q} -78 ${-40 - q * 0.4} -56`, 2.6, BRUN); for (let i = 0; i < 13; i++) { const t = i / 12, x = -3 - q - 37 * t ** 1.4, y = -42 - 31 * Math.sin(t * 2.5); trait(g, `M${x - 2.6} ${y + 1.8}L${x + 2.6} ${y - 1.8}`, 0.9, i % 2 ? OR : ROUGE); } }
      visage(g, '#e87850'); oeil(g, -18.6, 1.3); trait(g, 'M0 -22.4Q5 -29 11 -25.4', 2.6); trait(g, 'M8 -9.4l4 -0.4', 1.4, NOIR); meche(g, ['M-6 -8Q-9 6 -4 20', 'M-3 -5Q-4 10 0 25', 'M0 -4Q1 12 4 27', 'M3 -4Q6 10 8 25', 'M6 -5Q11 8 12 20', 'M9 -7Q15 2 16 12']);
      cuir(g, 'M-13 -14Q-16 -30 -8 -38Q3 -44 12 -34L12.4 -25Q0 -30 -5 -20L-6 -8Q-12 -6 -13 -14z', OR, 'ecaille', { marge: 1.6 }); cuir(g, 'M-14 -23Q0 -36 14 -28L15 -32Q0 -41 -15 -28z', ROUGE, 'points', { marge: 1 }); cuir(g, 'M-4 -42L0 -56L4 -42z', OR, '', { couture: false }); for (const [x, y, c] of [[-9, -43, ROSE], [-4, -47, VERT], [4, -47, ROSE], [10, -42, VERT], [0, -59, ROUGE]]) cuir(g, rond(x, y, 3.4), c, '', { couture: false, bord: 0.8 });
    },
    corps(g) { // les fanions dans le dos, l'armure d'écailles
      for (const [a, c] of [[-1.15, ROUGE], [-0.8, VERT], [-0.42, ROUGE]]) { g.save(); g.translate(-10, -88); g.rotate(a); trait(g, 'M0 0V-20', 1.4, BRUN); g.restore(); const x = -10 + Math.sin(a) * 19, y = -88 - Math.cos(a) * 19; cuir(g, `M${x} ${y}L${x + Math.sin(a) * 4 - 17} ${y - 8}Q${x - 24} ${y + 6} ${x - 11} ${y + 12}z`, c, 'losange', { marge: 1.6 }); }
      bottes(g, [-18, 6], '#2c2420'); cuir(g, 'M-17 -56L-2 -56L-4 -13Q-18 -9 -30 -14z', VERT, 'ecaille'); cuir(g, 'M0 -56L16 -56L29 -14Q17 -9 3 -13z', VERT, 'ecaille'); cuir(g, 'M-6 -58L7 -58L9 -16L1 -8L-8 -16z', ROUGE, 'nuage'); cuir(g, 'M-17 -98Q-2 -108 13 -99Q21 -80 17 -58Q0 -50 -18 -58Q-22 -80 -17 -98z', OR, 'ecaille'); cuir(g, rond(4, -80, 8.6), ROUGE, 'points', { marge: 1.6 }); cuir(g, 'M-19 -62Q0 -54 18 -62L18.6 -54Q0 -46 -19.6 -54z', BLEU, 'losange', { marge: 1.2 }); cuir(g, rond(1, -54, 5.4), OR, '', { couture: false }); cuir(g, 'M-12 -103Q0 -110 11 -102L9 -96Q0 -102 -10 -97z', ROUGE, '', { couture: false });
    },
    bras(g) { cuir(g, 'M-7 0Q0 -3 7 0Q9 14 7 29Q0 33 -7 28Q-9 14 -7 0z', VERT, 'ecaille', { marge: 2 }); cuir(g, 'M-12 -6Q0 -12 12 -5Q14 8 9 14Q0 18 -9 13Q-14 6 -12 -6z', OR, 'ecaille', { marge: 2 }); },
    main(g) { trait(g, 'M-14 44L24 -50', 2.6, BRUN); cuir(g, 'M21 -46L30 -63Q34 -50 27 -43z', '#d8dfe4', '', { couture: false }); for (const x of [-3, 0, 3]) trait(g, `M22 -44Q${26 + x} -36 ${22 + x * 2} -28`, 1.3, ROUGE); paume(g, 0, 22); cuir(g, 'M-7 -5Q0 -8 7 -5L8 18Q0 22 -8 18z', VERT, 'ecaille', { marge: 2 }); cuir(g, 'M-8.6 10Q0 14 8.6 10L8.4 19Q0 23 -8.4 19z', OR, 'losange', { marge: 1.2 }); },
  },
  vieux: {
    tete(g) { // le grand front du vieillard, la barbe blanche
      const B = '#fff6dc'; for (let i = 0; i < 9; i++) trait(g, `M${-3 + i * 1.6} ${-5}Q${-5 + i * 2.4} 12 ${-6 + i * 2.6} ${24 - Math.abs(i - 4) * 2.4}`, 1.9, B); for (let i = 0; i < 8; i++) trait(g, `M${-2 + i * 1.6} -4Q${-4 + i * 2.4} 12 ${-5 + i * 2.6} ${22 - Math.abs(i - 4) * 2.4}`, 0.45, BRUN);
      cuir(g, 'M-7 2L-9 -9C-14 -20 -16 -40 0 -44C12 -46 15 -34 10.8 -22L10.6 -18.6L17.6 -12L11.4 -10.4L12.6 -8.4L10 -5C6 -2 3 -1 1.4 0z', CHAIR, '', { couture: false }); trait(g, 'M2 -17.6Q6 -20.6 9.6 -17.4', 1.1); trait(g, 'M1 -35Q6 -37 10 -34M0.6 -31Q6 -33 10.6 -30', 0.7, BRUN); meche(g, ['M1 -23Q8 -27 13 -19', 'M2 -22Q8 -25 11.6 -17'], B); trait(g, 'M1 -23.6Q8 -27.8 13.4 -19', 0.5, BRUN); meche(g, ['M9 -10Q14 -8 15 2', 'M8 -9.4Q12 -6 12 4'], B); cuir(g, rond(-7.6, -14, 3, 4.6), CHAIR, '', { couture: false }); cuir(g, rond(-6, -46, 5.6, 5), B, '', { couture: false }); cuir(g, 'M-12 -43Q-4 -38 1 -43L0 -46.4Q-6 -43 -12 -46z', ROUGE, '', { couture: false, bord: 0.8 });
    },
    corps(g) { bottes(g, [-12, 4]); cuir(g, 'M-20 -92Q-8 -108 8 -101Q19 -92 18 -66Q20 -30 25 -8Q0 2 -26 -7Q-24 -34 -26 -58Q-27 -80 -20 -92z', '#b8621c', 'nuage'); cuir(g, 'M-26 -7Q0 2 25 -8L25.6 -3.6Q0 6.4 -27 -2.6z', NOIR, 'points', { marge: 1 }); cuir(g, 'M-2 -104L8 -102L17 -78L16 -6Q12 -4 7 -3.6L6 -76z', '#f2c878', 'losange', { marge: 1.8 }); cuir(g, 'M-26 -60Q-4 -52 19 -60L19 -54Q-4 -46 -26 -54z', VERT, 'points', { marge: 1 }); cuir(g, rond(-14, -38, 6, 6), ROUGE, '', { couture: false }); trait(g, 'M-14 -42v8M-18 -38h8M-16.6 -41l5.2 6M-11.4 -41l-5.2 6', 0.8, CREME); },
    bras: bras('#b8621c', 'nuage'),
    main(g) { trait(g, 'M5 40Q9 0 4 -40Q0 -54 10 -58Q20 -58 17 -48', 3, BRUN); cuir(g, 'M9 -44q-5 3 -3 7q-4 7 3 10q8 -2 4 -10q2 -5 -4 -7z', OR, '', { couture: false }); trait(g, 'M6 -36h6', 1, ROUGE); paume(g, 2, 22); manche(g, '#b8621c', 'nuage', CREME); },
  },
  singe: {
    tete(g) { // le bandeau d'or et les deux grandes plumes, le masque du singe
      for (const s of [0, 1]) { trait(g, `M${2 + s * 5} -36C${-2 + s * 6} -72 ${-26 + s * 4} -82 ${-38 + s * 9} -58`, 2, ROUGE); for (let i = 0; i < 10; i++) { const t = i / 9, x = 2 + s * 5 - 38 * t ** 1.5, y = -36 - 36 * Math.sin(t * 2.45); trait(g, `M${x - 2} ${y + 1.4}L${x + 2} ${y - 1.4}`, 0.9, OR); } }
      cuir(g, 'M-8 3L-14 -4Q-19 -20 -11 -30Q0 -40 11 -31Q17 -22 15 -14L18 -9Q16 -1 9 0Q4 4 -1 3z', '#a8601c', '', { couture: false }); for (let i = 0; i < 9; i++) trait(g, `M${-13 + i * 0.8} ${-26 + i * 3}l-6 ${-1 + i * 0.6}`, 1.2, '#a8601c'); cuir(g, 'M1 -27Q10 -31 13 -24Q14 -18 16 -11Q17 -3 9 -2Q3 -2 1 -8Q-4 -18 1 -27z', '#f6b890', '', { couture: false }); plein(g, 'M5 -23Q11 -24 11 -17Q10 -11 6 -12Q2 -17 5 -23z', ROUGE); cuir(g, rond(8, -19.4, 3.2, 2.8), '#ffe36a', '', { couture: false, bord: 0.9 }); plein(g, rond(8.8, -19.2, 1.4)); trait(g, 'M3 -26Q9 -29 13.4 -24', 1.6); trait(g, 'M7 -6.4Q12 -4 16 -7.6', 1.3); plein(g, rond(15.4, -12, 0.8)); cuir(g, rond(-8, -16, 4.6, 6), '#f6b890', '', { couture: false });
      cuir(g, 'M-13 -27Q0 -36 14 -28L14.4 -32.4Q0 -41 -14 -32z', OR, 'points', { marge: 1 }); cuir(g, 'M1 -34Q5 -44 9 -34Q12 -40 14 -32Q6 -28 1 -34z', ROUGE, '', { couture: false });
    },
    corps(g) { trait(g, 'M-14 -46Q-38 -40 -36 -64Q-34 -80 -44 -84', 4.4, '#a8601c'); trait(g, 'M-14 -46Q-38 -40 -36 -64Q-34 -80 -44 -84', 0.8, '#5a2c08'); for (const [x, k] of [[-15, -8], [6, 9]]) { cuir(g, `M${x - 2} -48Q${x + k - 6} -34 ${x + k * 0.6 - 5} -12h11Q${x + k + 9} -32 ${x + 12} -48z`, ROUGE, 'losange', { marge: 1.8 }); } bottes(g, [-20, 10]); cuir(g, 'M-20 -62Q0 -54 18 -62Q26 -46 22 -32L14 -38L8 -29L0 -37L-8 -29L-14 -38L-24 -32Q-27 -46 -20 -62z', '#f0a024', '', { marge: 1.6 }); for (const d of ['M-18 -54q2 6 -1 11', 'M-10 -52q2 6 0 11', 'M-1 -51q2 5 0 10', 'M8 -52q3 5 1 11', 'M15 -55q3 6 2 11']) trait(g, d, 2);
      cuir(g, 'M-15 -98Q-2 -107 12 -99Q19 -80 16 -60Q0 -52 -17 -60Q-20 -82 -15 -98z', '#f2c02c', 'nuage'); cuir(g, 'M-18 -64Q0 -56 17 -64L17.4 -57Q0 -50 -18.6 -57z', BLEU, 'points', { marge: 1 }); cuir(g, 'M-9 -104L6 -103L14 -90Q4 -84 -4 -92Q-12 -96 -9 -104z', ROUGE, 'points', { marge: 1.4 }); },
    bras: bras('#f2c02c', 'nuage', 7),
    main(g) { trait(g, 'M-28 34L38 -26', 5, NOIR); trait(g, 'M-28 34L38 -26', 3.4, ROUGE); trait(g, 'M-28 34L-17 24M27 -16L38 -26', 4, OR); paume(g, -1, 13, '#a8601c'); cuir(g, 'M-6 -5Q0 -8 6 -5L7.4 14Q0 18 -7.4 14z', '#f2c02c', 'nuage'); cuir(g, 'M-7.6 8Q0 12 7.6 8L7.6 14.6Q0 18.6 -7.6 14.6z', ROUGE, '', { couture: false }); },
  },
  demon: {
    tete(g) { // cornes, crinière rouge, crocs
      for (let i = 0; i < 15; i++) { const a = 2.2 + i * 0.17, x = -2 + Math.cos(a) * 14, y = -20 + Math.sin(a) * 14; trait(g, `M${x} ${y}Q${x + Math.cos(a - 0.4) * 9} ${y + Math.sin(a - 0.4) * 9} ${x + Math.cos(a) * (15 + (i % 3) * 4)} ${y + Math.sin(a) * (15 + (i % 3) * 4)}`, 3.2, i % 2 ? ROUGE : '#e8641c'); }
      cuir(g, 'M-6 -34Q-14 -50 -4 -62Q-4 -48 4 -38z', CREME, '', { couture: false }); cuir(g, 'M6 -38Q10 -54 24 -58Q14 -46 14 -33z', CREME, '', { couture: false }); cuir(g, 'M-9 3L-14 -8Q-18 -28 -6 -36Q8 -42 16 -31Q19 -26 17 -22L23 -16Q24 -11 18 -11L21 -8Q22 2 12 4Q2 7 -9 3z', '#2f9a58', 'points', { marge: 3.4 }); cuir(g, rond(8, -23, 6, 5.4), '#fff3b0', '', { couture: false }); plein(g, rond(10, -23, 2.4)); trait(g, 'M-1 -30Q8 -36 17 -27', 3.2); cuir(g, 'M4 -8Q13 -4 22 -9Q22 1 12 2Q5 2 4 -8z', '#8a1210', '', { couture: false }); plein(g, 'M7 -6.6l2 6l2.4 -5zM15 -6.4l2.4 5.6l2 -6.4z', '#fff6dc'); plein(g, 'M10 1.4l1.4 -4l2 4z', '#fff6dc'); trait(g, 'M16 -15.4q2 -2 4 -0.4', 1.2); cuir(g, 'M-10 -26Q-22 -32 -24 -22Q-18 -14 -10 -16z', '#2f9a58', '', { couture: false }); cuir(g, rond(-18, -13, 3), OR, '', { couture: false });
    },
    corps(g) { for (const x of [-18, 8]) { cuir(g, `M${x - 6} -40Q${x - 11} -20 ${x - 5} -5h14Q${x + 14} -22 ${x + 10} -40z`, '#2f9a58', 'points', { marge: 2.8 }); cuir(g, `M${x - 6} -7h15q8 1 9 7h-25z`, '#237a44', '', { couture: false }); plein(g, `M${x + 6} 0l2 -4l2 4zM${x + 11} 0l2 -4l2 4z`, CREME); } cuir(g, 'M-20 -98Q0 -110 16 -98Q30 -82 28 -60Q24 -40 2 -38Q-24 -40 -28 -60Q-30 -84 -20 -98z', '#2f9a58', 'nuage'); cuir(g, 'M-2 -92Q18 -90 22 -66Q20 -48 6 -48Q-8 -50 -8 -70Q-8 -86 -2 -92z', '#f0c46a', 'vague', { marge: 2.2 }); cuir(g, 'M-28 -56Q0 -40 28 -56Q34 -38 28 -24L20 -33L12 -22L3 -32L-6 -22L-14 -33L-26 -24Q-34 -40 -28 -56z', ROUGE, 'losange'); cuir(g, 'M-28 -60Q0 -44 28 -60L28 -52Q0 -36 -28 -52z', OR, 'points', { marge: 1.2 }); for (let i = 0; i < 7; i++) { cuir(g, rond(-15 + i * 5, -97 + Math.sin(i / 6 * 3.14) * 8, 3), CREME, '', { couture: false, bord: 0.8 }); } },
    bras: bras('#2f9a58', 'points', 9),
    main(g) { cuir(g, 'M-7 30L13 -34Q18 -48 28 -44Q36 -36 28 -26L1 34z', BRUN, '', { marge: 1.8 }); for (const [x, y] of [[16, -36], [24, -42], [30, -34], [22, -28], [14, -24]]) plein(g, rond(x, y, 2), CREME); paume(g, 0, 20, '#2f9a58'); cuir(g, 'M-8 -5Q0 -9 8 -5L8 18Q0 23 -8 18z', '#2f9a58', 'points', { marge: 2.4 }); cuir(g, 'M-9 10Q0 15 9 10L9 17Q0 22 -9 17z', OR, 'losange', { marge: 1 }); },
  },
};
const CADRES = { tete: TETE, corps: CORPS, bras: BRAS, main: MAIN };
const piece = (q, n) => () => { const g = toile(CADRES[n], 4.6); PIECES[q][n](g); return g.canvas; };
// La marionnette entière, au repos, pour les listes
const portrait = q => () => { const g = toile([-52, -190, 104, 196], 3); const P = (n, x, y, r = 0) => { const c = piece(q, n)(), [a, b, l, h] = CADRES[n]; g.save(); g.translate(x, y); g.rotate(r); g.drawImage(c, a, b, l, h); g.restore(); }; P('corps', 0, 0); P('tete', 0, -103); P('bras', 0, -92, -0.5); P('main', 13, -69, -1.1); return g.canvas; };

/* ---------- Les décors : la toile éclairée, ses découpes de cuir, le cadre de bois. Repère de 340 × 250, le sol à 222 ---------- */
const nuee = (x, y, k = 1) => `M${x} ${y}q${2 * k} ${-9 * k} ${12 * k} ${-7 * k}q${5 * k} ${-10 * k} ${16 * k} ${-5 * k}q${10 * k} ${-5 * k} ${14 * k} ${4 * k}q${11 * k} ${-2 * k} ${12 * k} ${8 * k}z`;
const lanterne = (g, x, y, k = 1) => { trait(g, `M${x} 20V${y}`, 0.9); cuir(g, `M${x - 7 * k} ${y}h${14 * k}q${9 * k} ${11 * k} 0 ${22 * k}h${-14 * k}q${-9 * k} ${-11 * k} 0 ${-22 * k}z`, ROUGE, 'fleur', { marge: 1.6 }); cuir(g, `M${x - 6 * k} ${y - 3 * k}h${12 * k}v${3 * k}h${-12 * k}z`, OR, '', { couture: false }); cuir(g, `M${x - 6 * k} ${y + 22 * k}h${12 * k}v${3 * k}h${-12 * k}z`, OR, '', { couture: false }); for (const d of [-2, 0, 2]) trait(g, `M${x + d * k} ${y + 25 * k}v${10 * k}`, 1, OR); };
const sol = (g, c, j) => cuir(g, 'M10 219Q90 215 170 218T330 217V240H10z', c, j, { marge: 1.6 });
const pagode = (g, x, y, k, a = 0.85) => { g.save(); g.translate(x, y); g.scale(k, k); for (let i = 0; i < 4; i++) { const w = 15 - i * 2.6, Y = -i * 15; cuir(g, `M${-w * 0.62} ${Y}h${w * 1.24}v-10h${-w * 1.24}z`, '#c0502a', '', { couture: false, bord: 0.8, a }); plein(g, `M-2 ${Y}v-5.4q2 -2.4 4 0v5.4z`, '#ffdf90'); cuir(g, `M${-w - 3} ${Y - 9}Q${-w * 0.5} ${Y - 11} ${-w * 0.4} ${Y - 15.4}h${w * 0.8}Q${w * 0.5} ${Y - 11} ${w + 3} ${Y - 9}z`, VERT, '', { couture: false, bord: 0.8, a }); } trait(g, 'M0 -60v-9', 1.4, OR); g.restore(); };
const lotus = (g, x, y, k = 1) => { for (const [d, c] of [[-13, '#2f8a4a'], [12, VERT]]) cuir(g, rond(x + d * k, y + 2.4 * k, 11 * k, 3.4 * k), c, '', { couture: false, bord: 0.7 }); for (const r of [-1.1, 1.1, -0.55, 0.55, 0]) { g.save(); g.translate(x, y + 1); g.rotate(r); cuir(g, `M0 0Q${-4.4 * k} ${-6 * k} 0 ${-13 * k}Q${4.4 * k} ${-6 * k} 0 0z`, r ? '#f090a8' : '#ffc4d0', '', { couture: false, bord: 0.6 }); g.restore(); } };
const pivoine = (g, x, y, r, c = ROUGE) => { for (const [n, d, t, o] of [[7, 0.62, 0.44, 0], [5, 0.34, 0.36, 0.5]]) for (let i = 0; i < n; i++) { const a = i * 6.283 / n + o; cuir(g, rond(x + Math.cos(a) * r * d, y + Math.sin(a) * r * d, r * t), c, '', { couture: false, bord: 0.6 }); } plein(g, rond(x, y, r * 0.2), OR); };
const grue = (g, x, y, k = 1) => { trait(g, `M${x} ${y}q${-7 * k} ${-7 * k} ${-14 * k} ${-4 * k}M${x} ${y}q${5 * k} ${-9 * k} ${13 * k} ${-8 * k}`, 2.6 * k, '#fff4d4'); trait(g, `M${x - 14 * k} ${y - 4 * k}l${3 * k} ${-0.6 * k}M${x + 13 * k} ${y - 8 * k}l${-3 * k} ${0.3 * k}M${x} ${y}l${6 * k} ${3 * k}`, 1.5 * k); plein(g, rond(x + 7 * k, y + 3.4 * k, 1.3 * k), ROUGE); };
const PLANS = {
  pont(g) {
    cuir(g, rond(170, 70, 34), '#fff8dc', 'nuage', { marge: 5, bord: 0.8 }); cuir(g, nuee(116, 92, 1.1), '#e8b45c', 'vague', { marge: 1.4, a: 0.8 }); cuir(g, nuee(182, 58, 0.9), '#e8b45c', 'vague', { marge: 1.4, a: 0.8 });
    cuir(g, 'M78 196Q104 150 122 148Q134 120 150 130Q170 96 186 128Q204 118 216 150Q240 152 262 196z', '#6a9a8a', 'vague', { a: 0.5 }); pagode(g, 226, 168, 0.72, 0.7); grue(g, 104, 62); grue(g, 128, 50, 0.7);
    cuir(g, 'M14 196Q90 190 170 194T326 192V222H14z', BLEU, 'vague', { a: 0.75 }); cuir(g, 'M58 220Q74 164 170 158Q266 164 282 220H244Q232 184 170 182Q108 184 96 220z', '#b5562a', 'losange', { a: 0.85 }); for (let i = 0; i < 9; i++) { const u = i / 8, x = 74 + 192 * u, y = 186 - 34 * Math.sin(u * 3.14); cuir(g, `M${x - 2} ${y - 13}h4v15h-4z`, ROUGE, '', { couture: false, bord: 0.8 }); } trait(g, 'M72 172Q120 138 170 138T268 172', 2.6, ROUGE);
    cuir(g, 'M318 222Q322 150 308 96Q300 60 326 40V222z', BRUN, 'nuage', { a: 0.9 }); for (let i = 0; i < 15; i++) { const x = 324 - i * 6.6, y = 26 + (i % 3) * 5, b = 78 + 46 * Math.sin(i * 2.1) - i * 2; trait(g, `M${x} ${y}q${-6} ${b * 0.5} ${-3} ${b}`, 0.8, '#3c5a24'); for (let j = 1; j < b / 6; j++) { const X = x - 6 * Math.sin(j * 6 / b * 2.2), Y = y + j * 6; plein(g, `M${X} ${Y}q${j % 2 ? 5 : -5} 1 ${j % 2 ? 5 : -5} 6q${j % 2 ? -5 : 5} -1 ${j % 2 ? -5 : 5} -6z`, i % 2 ? VERT : '#4c9a3c'); } }
    cuir(g, 'M20 110L74 110L66 100Q48 96 47 84Q46 96 28 100z', VERT, 'ecaille', { marge: 1.4, a: 0.85 }); for (const x of [28, 62]) cuir(g, `M${x} 110h4v86h-4z`, ROUGE, '', { couture: false, a: 0.85 }); trait(g, 'M32 178h30M32 186h30M39 178v8M47 178v8M55 178v8', 1, ROUGE); sol(g, '#6a8a3a', 'points'); lotus(g, 132, 212, 1); lotus(g, 204, 214, 0.9); lotus(g, 168, 208, 0.7);
  },
  the(g) {
    cuir(g, 'M14 20H326V44H14z', ROUGE, 'losange'); for (let i = 0; i < 13; i++) cuir(g, `M${14 + i * 24} 44h24q-2 11 -12 11t-12 -11z`, i % 2 ? OR : VERT, 'points', { marge: 1.4 });
    cuir(g, rond(58, 122, 36), '#ffeec0', '', { a: 0.8, marge: 3 }); for (let i = -3; i <= 3; i++) { const w = Math.sqrt(36 * 36 - (i * 10) ** 2); trait(g, `M${58 + i * 10} ${122 - w}V${122 + w}M${58 - w} ${122 + i * 10}H${58 + w}`, 1.6, BRUN); } trait(g, rond(58, 122, 36), 4, BRUN); trait(g, 'M50 156Q58 132 42 112M55 138Q70 124 76 128', 1.8, '#3c5a24'); for (const [x, y] of [[42, 112], [48, 126], [76, 128], [66, 130], [57, 142]]) for (let i = 0; i < 5; i++) plein(g, rond(x + Math.cos(i * 1.257) * 2.6, y + Math.sin(i * 1.257) * 2.6, 1.9), ROSE);
    cuir(g, 'M246 88H322V94H246zM246 122H322V128H246zM246 156H322V162H246z', BRUN, '', { couture: false }); trait(g, 'M249 88V180M319 88V180', 3, BRUN); for (const [x, y, c] of [[258, 88, BLEU], [280, 88, ROUGE], [302, 88, VERT], [266, 122, OR], [296, 122, BLEU], [258, 156, VERT], [282, 156, OR], [306, 156, ROUGE]]) { cuir(g, `M${x} ${y}q-6 -8 0 -17h10q6 9 0 17z`, c, 'points', { marge: 1.6, bord: 0.9 }); cuir(g, `M${x + 1} ${y - 17}q4 -6 8 0z`, c, '', { couture: false, bord: 0.8 }); }
    cuir(g, 'M188 104h36v56h-36z', CREME, '', { marge: 1.4 }); cuir(g, 'M185 100h42v5h-42zM185 159h42v5h-42z', BRUN, '', { couture: false, bord: 0.8 }); cuir(g, 'M191 150Q197 128 204 132Q210 116 221 150z', '#4f9a84', '', { couture: false, bord: 0.7 }); cuir(g, rond(214, 117, 4.4), ROUGE, '', { couture: false, bord: 0.6 }); grue(g, 201, 120, 0.5);
    for (const [x, y] of [[112, 66], [170, 76], [228, 66]]) lanterne(g, x, y, 0.9);
    cuir(g, 'M138 176H202V183H138z', ROUGE, 'losange', { marge: 1 }); cuir(g, 'M145 183h6l-3 36h-6zM195 183h-6l3 36h6z', ROUGE, '', { couture: false }); trait(g, 'M147 204h46', 2.4, ROUGE); cuir(g, 'M160 176q-9 -10 0 -18h16q9 8 0 18z', '#a8572a', 'fleur', { marge: 1.6 }); trait(g, 'M181 170q9 -2 9 -11M159 163q-8 2 -4 9', 2.4, '#a8572a'); cuir(g, 'M163 158q5 -7 10 0z', '#a8572a', '', { couture: false }); for (const x of [143, 192]) cuir(g, `M${x} 168h8l-1.6 8h-5z`, CREME, '', { couture: false }); sol(g, '#8a4a22', 'losange'); trait(g, 'M40 196Q36 180 30 174M40 196Q42 178 50 172M40 196V168', 1.6, '#3c6a24'); pivoine(g, 28, 172, 9, ROSE); pivoine(g, 52, 170, 9); pivoine(g, 40, 160, 10, '#ffc4d0'); cuir(g, 'M30 194h20q8 12 -2 25h-16q-10 -13 -2 -25z', BLEU, 'nuage', { marge: 1.4 });
  },
  palais(g) {
    cuir(g, 'M104 218V118Q104 92 134 92Q148 74 170 74Q192 74 206 92Q236 92 236 118V218z', OR, 'nuage', { a: 0.85 }); cuir(g, rond(170, 122, 24), ROUGE, 'fleur', { a: 0.9 }); cuir(g, 'M134 218V176H206V218z', ROUGE, 'losange', { a: 0.9 }); cuir(g, 'M126 176h88v-8h-88z', OR, 'points', { marge: 1 }); for (const s of [-1, 1]) cuir(g, `M${170 + s * 44} 176q${s * 14} -4 ${s * 10} -22q${-s * 4} -8 ${-s * 10} -2q${s * 6} 6 0 14z`, OR, '', { couture: false });
    for (const x of [36, 280]) { cuir(g, `M${x} 40h24v178h-24z`, ROUGE, '', { marge: 1.6 }); for (let i = 0; i < 6; i++) { const y = 56 + i * 26; trait(g, `M${x + 3} ${y}q9 -9 18 2t-18 13`, 4, OR); trait(g, `M${x + 3} ${y}q9 -9 18 2t-18 13`, 0.8, BRUN); } cuir(g, `M${x - 4} 210h32v10h-32z`, VERT, 'points', { marge: 1.2 }); cuir(g, `M${x - 4} 36h32v10h-32z`, VERT, 'points', { marge: 1.2 }); }
    for (const s of [0, 1]) { g.save(); if (s) { g.translate(340, 0); g.scale(-1, 1); } cuir(g, 'M14 20H170Q150 58 98 64Q60 66 46 118Q40 136 14 144z', '#a01c3c', 'fleur', { a: 0.92 }); cuir(g, 'M14 144Q40 136 46 118l5 3Q44 142 14 151z', OR, 'points', { marge: 0.9 }); cuir(g, 'M170 20Q150 58 98 64l1 6Q156 64 176 24z', OR, 'points', { marge: 0.9 }); g.restore(); } lanterne(g, 84, 82, 0.8); lanterne(g, 256, 82, 0.8); cuir(g, 'M94 218h152v-9h-152z', '#d89a5a', 'losange', { marge: 1.2 }); for (const x of [82, 258]) { trait(g, `M${x} 178q-7 -9 0 -18t-2 -20`, 2.4, '#fff0c8'); cuir(g, `M${x - 11} 186h22q3 12 -5 18h-12q-8 -6 -5 -18z`, '#3f8a70', 'losange', { marge: 1.2 }); cuir(g, `M${x - 9} 186q9 -12 18 0z`, OR, '', { couture: false }); for (const d of [-7, 0, 7]) trait(g, `M${x + d} 203l${d * 0.3} 14`, 2.6, '#2c6a54'); } sol(g, '#8a2a20', 'fleur');
  },
  montagne(g) {
    cuir(g, rond(252, 62, 20), ROUGE, '', { marge: 3 }); cuir(g, 'M14 220V128L46 82L66 112L100 48L136 116L158 92L196 220z', BLEU, 'nuage', { a: 0.6 }); cuir(g, 'M140 220L186 118L204 140L246 76L284 142L300 120L326 160V220z', '#2f8a6a', 'ecaille', { a: 0.7 }); cuir(g, 'M14 220V178L52 146L92 188L128 164L176 206L222 176L262 206L326 186V220z', '#5a8a34', 'vague', { a: 0.85 });
    cuir(g, 'M99 84q5 30 1 58t4 44h-12q-3 -24 0 -44t2 -58z', '#fff6dc', 'vague', { marge: 0.8, bord: 0.7 }); pagode(g, 222, 180, 0.85); grue(g, 196, 62); grue(g, 218, 46, 0.7); grue(g, 176, 44, 0.6);
    for (const [x, y, k] of [[34, 112, 1.3], [150, 82, 1], [258, 126, 1.25], [146, 166, 1]]) cuir(g, nuee(x, y, k), '#fff0c8', 'nuage', { marge: 1.6, bord: 0.8, a: 0.85 });
    trait(g, 'M318 222Q310 160 322 120M316 170Q296 158 284 160M319 142Q302 130 294 132M318 128Q330 112 322 104', 5, BRUN); for (const [x, y, w] of [[284, 158, 20], [300, 131, 18], [318, 106, 20], [268, 166, 12], [310, 150, 14]]) { cuir(g, `M${x - w} ${y}Q${x - w * 0.6} ${y - 13} ${x} ${y - 12}Q${x + w * 0.7} ${y - 13} ${x + w} ${y}Q${x} ${y + 5} ${x - w} ${y}z`, VERT, '', { couture: false }); for (let i = -4; i <= 4; i++) trait(g, `M${x + i * w / 5} ${y}L${x + i * w / 6.4} ${y - 9}`, 0.7, NOIR); }
    cuir(g, 'M14 222V170Q30 160 40 176Q56 176 54 196Q66 204 62 222z', '#7a5a38', 'points', { marge: 2 }); sol(g, '#7a5a2a', 'points');
  },
};
const decor = n => () => {
  const g = toile([0, 0, 340, 250], 3), f = bruit(3), d = g.createRadialGradient(170, 118, 14, 170, 128, 190); for (const [k, c] of [[0, '#fff8da'], [0.35, '#ffe5a2'], [0.7, '#eeae55'], [1, '#a4541f']]) d.addColorStop(k, c); g.fillStyle = d; g.fillRect(0, 0, 340, 250);
  pixels(g, (x, y, [r, v, b, a]) => { const k = 0.965 + 0.05 * fbm(f, x / 26, y / 26) + 0.022 * Math.sin(x * 6.2) + 0.022 * Math.sin(y * 6.2); return [r * k, v * k, b * k, a]; });
  const t = toile(g.cadre, 3); PLANS[n](t); g.drawImage(t.canvas, 0, 0, 340, 250); // à part : les jours laissent voir la toile éclairée
  const o = g.createRadialGradient(170, 120, 90, 170, 126, 200); o.addColorStop(0, 'rgba(90,36,8,0)'); o.addColorStop(1, 'rgba(70,24,6,.6)'); g.fillStyle = o; g.fillRect(0, 0, 340, 250);
  g.save(); g.shadowColor = 'rgba(30,8,0,.8)'; g.shadowBlur = 24; const C = gamme('#8a2c1a'); bois(g, 0, 0, 340, 22, C); bois(g, 0, 230, 340, 20, C, { seed: 4 }); bois(g, 0, 0, 14, 250, C, { seed: 2 }); bois(g, 326, 0, 14, 250, C, { seed: 7 }); g.restore();
  for (const [x, y, l, h] of [[14, 22, 312, 208], [4, 4, 332, 242]]) { g.strokeStyle = '#4a240c'; g.lineWidth = 2.4; g.strokeRect(x, y, l, h); g.strokeStyle = '#eebf5c'; g.lineWidth = 1.2; g.strokeRect(x, y, l, h); }
  return g.canvas;
};
const DECORS = Object.keys(PLANS).flatMap(n => [[`ombres/${n}`, [decor(n), 1, 0.82]], [`ombres/p-d-${n}`, [decor(n), 0.34, 0.8]]]);

export const OMBRES_PEINTES = Object.fromEntries([...DECORS, ...Object.keys(PIECES).flatMap(q => [...Object.keys(CADRES).map(n => [`ombres/${q}-${n}`, [piece(q, n), 0.72, 0.8]]), [`ombres/p-${q}`, [portrait(q), 0.7, 0.8]]])]);
