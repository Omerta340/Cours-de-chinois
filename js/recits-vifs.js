// Les vignettes des récits, des légendes et des plats en mouvement : l'image fixe, déformée en douceur (vagues, balancement, respiration) par la carte graphique,
// puis de la lumière, de la vapeur ou de la pluie par-dessus. <recit-vif data-id="nian"> se pose sur l'image (recitVif, js/art.js) ; moteur : js/vif.js.
import { scene, actifs, finesse, mod, borne, h, vent, toile, lueur, halo, CHAUD, BLANC, oiseau, bat } from './vif.js';

const { sin, cos, PI, max, min, abs, floor, round } = Math;
/* Repère : l'image fait 100 × 100. Déformations (elles s'éteignent vers le bord de leur cadre [x0, y0, x1, y1] ; les vagues, avant le cercle d'or) :
   onde(cadre, hauteur, serrage, vitesse) · tour(pivot, cadre, angle, vitesse) · souffle(centre, cadre, part, vitesse) · flotte(cadre, dx, dy, vitesse) */
const onde = (b, a, f = 9, v = 1.8) => ({ t: 0, b, a, f, v }), tour = (p, b, a, v = 1.1) => ({ t: 1, p, b, a, v }), souffle = (p, b, a, v = 1.6) => ({ t: 2, p, b, a, v }), flotte = (b, x, y, v = 1.2) => ({ t: 3, b, p: [x, y], a: 1, v });
const tout = [-30, -30, 130, 130];
// Par-dessus l'image : (g, t) → dessin
const etoiles = L => (g, t) => { for (const [i, [x, y, r = 3]] of L.entries()) { const a = (0.5 + 0.5 * sin(t * (1.1 + h(i)) + i * 2.1)) ** 2; halo(g, '235,240,255', x, y, r, 0.25 + 0.75 * a); g.globalAlpha = a * 0.9; g.fillStyle = '#fff'; g.fillRect(x - r * 0.8, y - 0.16, r * 1.6, 0.32); g.fillRect(x - 0.16, y - r * 0.8, 0.32, r * 1.6); g.globalAlpha = 1; } };
const eclats = (L, c = '255,236,170') => (g, t) => { const n = L.length; for (const [i, [x, y, r = 7]] of L.entries()) { const a = max(0, sin(t * 0.9 - (i / n) * 2 * PI)) ** 14; if (a < 0.02) continue; halo(g, c, x, y, r, a); g.save(); g.translate(x, y); g.rotate(t * 0.4); g.globalAlpha = a; g.fillStyle = '#fffdf2'; for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(0, -r * 0.75); g.quadraticCurveTo(0.35, -0.35, r * 0.75, 0); g.quadraticCurveTo(0.35, 0.35, 0, r * 0.75); g.quadraticCurveTo(-0.35, 0.35, -r * 0.75, 0); g.quadraticCurveTo(-0.35, -0.35, 0, -r * 0.75); g.fill(); g.rotate(PI / 4); g.scale(0.5, 0.5); } g.restore(); } g.globalAlpha = 1; };
const astre = (x, y, r, c = '255,150,90', a = 0.5) => (g, t) => { halo(g, c, x, y, r * (1.9 + 0.12 * sin(t * 1.1)), a * (0.75 + 0.25 * sin(t * 0.8))); halo(g, c, x, y, r * 1.1, a * 0.4 * (0.6 + 0.4 * sin(t * 1.7))); };
const vapeur = (x = 50, y = 40, w = 17) => (g, t) => { for (let i = 0; i < 11; i++) { const p = mod(i / 11 + t * 0.09, 1), s = i % 3 - 1, r = (3.5 + 11 * p) * (0.8 + 0.4 * h(i)); g.globalAlpha = 0.42 * borne(p * 5) * (1 - p) ** 1.2; g.drawImage(lueur(BLANC), x + s * w * 0.75 + (3 + 5 * p) * sin(t * 0.9 + p * 7 + i) - r, y - 36 * p - r * 1.25, 2 * r, 2.5 * r); } g.globalAlpha = 1; };
const pluie = (x0, y0, x1, y1, n = 16) => (g, t) => { g.strokeStyle = '#6f8fb4'; g.lineWidth = 0.75; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const p = mod(h(i) + t * (1 + 0.4 * h(i + 30)), 1), y = y0 + p * (y1 - y0), x = x0 + h(i + 60) * (x1 - x0) - p * 4; g.globalAlpha = 0.65 * borne(p * 6) * borne((1 - p) * 6); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 0.9, y + 4.6); g.stroke(); } g.globalAlpha = 1; };
const petards = (x, y) => (g, t) => { for (let i = 0; i < 26; i++) { const n = floor(t * 1.4 + h(i)), p = mod(t * 1.4 + h(i), 1), a = h(i + n * 31) * 2 * PI, v = 8 + 17 * h(i * 3 + n * 7), X = x + cos(a) * v * p, Y = y + sin(a) * v * p + 13 * p * p; halo(g, i % 3 ? '255,190,80' : '255,90,50', X, Y, 2.6 * (1 - p) + 0.6, (1 - p) * 1.1); } halo(g, CHAUD, x, y, 13 + 3 * sin(t * 19), 0.5 + 0.3 * sin(t * 23)); };
const petales = (L, c = '#f2a3b8') => (g, t) => { for (let i = 0; i < 7; i++) { const p = mod(h(i) + t * 0.07, 1), [x, y] = L[i % L.length]; g.save(); g.globalAlpha = borne(p * 7) * borne((1 - p) * 4); g.translate(x + 7 * sin(t * 0.9 + i * 2) - 9 * p + 3 * vent(t), y + p * (96 - y)); g.rotate(t + i); g.scale(1, 0.4 + 0.6 * abs(sin(t * 1.4 + i))); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 1.9, 1.2, 0, 0, 7); g.fill(); g.restore(); } g.globalAlpha = 1; };
const vol = L => (g, t) => { for (const [i, [x, y, s, v]] of L.entries()) oiseau(g, mod(x + t * v, 116) - 8, y + 2.5 * sin(t * 0.6 + i * 2), s, bat(t, i), '#4a4540'); };
const brume = y => (g, t) => { for (let i = 0; i < 6; i++) { const x = mod(i * 24 + t * 1.8, 144) - 22, r = 17 + 7 * h(i); g.globalAlpha = 0.5 * borne(x / 18 + 0.6) * borne((118 - x) / 24); g.drawImage(lueur(BLANC), x - r, y + 5 * h(i + 9) - r * 0.3, 2 * r, 0.6 * r); } g.globalAlpha = 1; };
const poudre = (c = '255,214,140') => (g, t) => { for (let i = 0; i < 16; i++) { const p = mod(h(i) + t * 0.045, 1); halo(g, c, 8 + 84 * h(i + 20) + 4 * sin(t * 0.7 + i), 92 - 80 * p, 1.2 + 1.2 * h(i + 40), 0.8 * borne(p * 6) * borne((1 - p) * 4) * (0.6 + 0.4 * sin(t * 2 + i))); } };
const fumee = (x, y) => (g, t) => { for (let i = 0; i < 7; i++) { const p = mod(i / 7 + t * 0.1, 1), r = 2 + 7 * p; g.globalAlpha = 0.5 * borne(p * 6) * (1 - p); g.drawImage(lueur('225,222,216'), x + 6 * p + 2 * sin(t + p * 8) - r, y - 26 * p - r, 2 * r, 2 * r); } g.globalAlpha = 1; };

// Chaque récit : ses déformations, puis ses effets
const MER = b => [onde(b, 1.15, 11, 1.9)], SCENES = {
  // Mythes et légendes
  change: [[onde([12, 30, 42, 88], 1.3, 7, 1.7), flotte([14, 10, 78, 98], 0.5, 1.5, 0.9)], astre(65, 38, 25, '255,244,205', 0.35), etoiles([[14, 50], [90, 66], [24, 26], [34, 14], [18, 70], [88, 54]])],
  houyi: [[tour([40, 50], [28, 14, 96, 72], 0.03, 1.3), tour([38, 96], [12, 40, 62, 104], 0.012, 1.3)], astre(77, 21, 12, '255,110,70', 0.6), astre(54, 17, 6, '255,120,80', 0.5), astre(88, 42, 6, '255,120,80', 0.5), astre(31, 21, 5, '255,120,80', 0.5)],
  nuwa: [[tour([50, 62], [14, 4, 86, 60], 0.035, 1.2), onde([20, 60, 84, 102], 1, 6, 1.4)], (g, t) => { for (const [i, [x, y, c]] of [[33, 31, '255,90,70'], [42, 22, '255,200,60'], [51, 18, '110,210,120'], [60, 22, '90,150,255'], [68, 31, '200,120,255']].entries()) halo(g, c, x, y, 9, 0.35 + 0.55 * max(0, sin(t * 1.6 - i * 1.1)) ** 2); }],
  pangu: [[souffle([50, 60], [-6, 8, 106, 96], 0.028, 0.9)], etoiles([[25, 48], [75, 50], [19, 62], [81, 65]]), poudre()],
  jingwei: [[...MER([-6, 68, 108, 112]), tour([50, 54], [18, 6, 92, 48], 0.07, 5.2), flotte([4, 2, 96, 72], 0.4, 1.4, 1.5)], astre(79, 25, 9, '255,120,80', 0.5)],
  kuafu: [[tour([42, 92], [8, 14, 68, 104], 0.028, 2.2), onde([30, 20, 52, 48], 0.9, 9, 4)], astre(75, 29, 16, '255,110,70', 0.6), poudre('235,190,120')],
  nian: [[tour([81, 10], [68, 6, 98, 92], 0.05, 1.7), souffle([38, 50], [4, 2, 70, 92], 0.022, 1.9), tour([38, 32], [12, 0, 64, 36], 0.05, 1.9)], petards(81, 83)],
  yu: [[...MER([-6, 68, 108, 112]), tour([52, 86], [24, 10, 84, 84], 0.025, 1.2)]],
  serpentblanc: [[onde([8, 60, 96, 102], 1, 7, 1.5), tour([52, 64], [10, 6, 92, 48], 0.022, 1)], pluie(8, 4, 96, 50)],
  baxian: [[...MER([-6, 64, 108, 112]), flotte([12, 4, 94, 72], 0.3, 1.5, 1.3)]],
  qixi: [[onde([8, 68, 94, 98], 0.7, 9, 2.4)], etoiles([[16, 22], [30, 70, 2.4], [44, 80], [58, 16], [70, 12, 2.4], [84, 26], [90, 52], [24, 40, 2.2], [62, 58, 2.4], [50, 32, 2]]), (g, t) => { for (let i = 0; i < 16; i++) { const p = mod(h(i) + t * 0.03, 1); halo(g, '215,228,255', 8 + 84 * p + 9 * (h(i + 8) - 0.5), 40 + 34 * p + 16 * (h(i + 22) - 0.5), 1.6, 0.8 * sin(p * PI) * (0.5 + 0.5 * sin(t * 2 + i))); } }],
  wukong: [[tour([50, 62], [18, 0, 82, 60], 0.035, 1.5), tour([64, 76], [62, 40, 102, 84], 0.06, 1.5), onde([4, 80, 98, 106], 1, 6, 1.1)], eclats([[81, 16], [20, 84], [50, 26]])],
  // Histoire
  origines: [[souffle([50, 60], tout, 0.01, 1.2)], poudre('255,180,100')],
  xia: [[souffle([50, 60], tout, 0.01, 1.2)], vapeur(50, 26, 9), eclats([[38, 46], [62, 50]])],
  shang: [[tour([50, 98], tout, 0.012, 1)], eclats([[70, 22], [32, 48], [38, 76], [72, 66]], '255,170,90')],
  zhou: [[tour([50, 0], [0, 4, 100, 80], 0.012, 1.1), tour([92, 54], [50, 52, 104, 104], 0.05, 1.7)], poudre()],
  qin: [[souffle([50, 80], tout, 0.012, 1.3)], poudre('240,200,150')],
  han: [[tour([26, 58], [4, 14, 38, 60], 0.05, 1.1), tour([54, 80], [30, 28, 82, 78], 0.012, 1.1), onde([-4, 80, 106, 108], 0.6, 5, 1.2)], astre(75, 27, 8, '255,130,80', 0.5), poudre('235,200,140')],
  troisroyaumes: [[tour([50, 96], [2, 0, 98, 98], 0.055, 1.6)]],
  sui: [[...MER([-6, 68, 108, 104]), tour([50, 84], [14, 12, 90, 82], 0.03, 1.2)]],
  tang: [[tour([34, 52], [4, 6, 56, 54], 0.035, 1.4), tour([76, 54], [72, 48, 96, 80], 0.12, 2)], poudre()],
  song: [[tour([50, 0], tout, 0.014, 1)], brume(58)],
  yuan: [[onde([50, 6, 70, 22], 1.3, 11, 5)], fumee(50, 27), vol([[20, 20, 0.55, 3]])],
  ming: [[souffle([50, 70], tout, 0.008, 1.2)], eclats([[38, 48], [62, 40], [46, 72], [50, 14]], '225,238,255')],
  qing: [[tour([56, 30], [66, 28, 102, 76], 0.05, 1.5), onde([20, 34, 78, 58], 0.4, 9, 2)]],
  republique: [[tour([34, 92], tout, 0.012, 1.4)], poudre('225,205,175')],
  rpc: [[...MER([0, 86, 100, 108])], astre(25, 27, 10, '255,120,90', 0.55), (g, t) => { for (let i = 0; i < 14; i++) halo(g, CHAUD, 66 + floor(h(i) * 7) * 3.6, 42 + floor(h(i + 9) * 9) * 4, 2.2, 0.9 * borne(sin(t * 0.6 + i * 3) * 3)); halo(g, '255,80,60', 48, 7, 4, max(0, sin(t * 2.2)) ** 4); }],
  // Superstitions
  muraille: [[onde([0, 40, 100, 104], 0.35, 6, 1)], brume(74), vol([[10, 14, 0.8, 3.4], [22, 9, 0.6, 3.2]])],
  fantomes: [[...MER([-4, 72, 104, 108]), flotte([24, 6, 76, 70], 0.8, 2, 1.1)], astre(77, 23, 10, '225,232,255', 0.4), astre(23, 69, 9, '255,180,90', 0.5), astre(77, 71, 9, '255,180,90', 0.5), astre(50, 79, 11, '255,180,90', 0.5), etoiles([[20, 24, 2], [14, 46, 2], [86, 44, 2]])],
  benming: [[tour([32, 8], [2, 2, 58, 98], 0.03, 1.3), tour([62, 4], [46, 0, 100, 90], -0.03, 1.3)], eclats([[26, 48], [70, 16]])],
  blanc: [[tour([52, 96], [10, 4, 90, 98], 0.05, 1.2), souffle([50, 42], [14, 4, 86, 78], 0.025, 1)]],
  chapeauvert: [[tour([50, 78], [0, 10, 100, 88], 0.03, 1.5)], eclats([[38, 38], [64, 56]])],
  fuenvers: [[tour([50, -4], tout, 0.035, 1.3)], eclats([[50, 8], [90, 48], [50, 88], [10, 48]])],
  horloge: [[tour([50, 18], [12, 0, 88, 40], 0.05, 6), tour([50, 96], tout, 0.012, 6)]],
  huit: [[tour([50, 0], [6, -4, 94, 66], 0.03, 1.2)], eclats([[23, 79], [45, 85], [64, 83], [80, 74], [36, 20]])],
  miroir: [[tour([50, -2], tout, 0.035, 1.2)], astre(50, 49, 16, '235,242,255', 0.55), eclats([[44, 42, 9]], '255,255,255')],
  neuf: [[souffle([48, 54], [-8, -8, 106, 108], 0.035, 5), tour([85, 20], [72, 6, 100, 34], 0.15, 1.4), tour([18, 79], [6, 66, 32, 92], 0.15, 1.2)], petales([[85, 18], [40, 4], [18, 40]])],
  nouvelan: [[tour([50, 96], [8, 36, 52, 98], 0.02, 1.4), tour([50, 96], [48, 36, 96, 98], -0.02, 1.4)], eclats([[25, 25, 12], [50, 17, 12], [75, 25, 12]])],
  paupiere: [[souffle([50, 45], [10, 10, 90, 70], 0.05, 7)], eclats([[31, 81]]), pluie(68, 84, 90, 98, 7)],
  pie: [[tour([0, 84], tout, 0.018, 1.2), tour([38, 58], [0, 52, 40, 86], 0.06, 2.1)], petales([[75, 66], [88, 56], [19, 78]])],
  poire: [[tour([46, 16], [44, 2, 76, 24], 0.1, 1.6), tour([46, 92], [8, 14, 48, 96], 0.02, 1.2), tour([50, 92], [48, 14, 92, 96], -0.02, 1.2)]],
  quatre: [[], astre(61, 53, 10, '255,90,70', 0.45), eclats([[38, 34], [61, 34], [38, 73]], '255,240,200')],
  rouge: [[tour([44, 96], [2, 0, 72, 104], 0.018, 1.2), tour([79, 16], [68, 16, 94, 88], 0.09, 1.7)], eclats([[41, 38], [50, 66], [18, 14]])],
};
// Les plats : la vapeur des plats chauds ; un reflet sur les plats froids
const FROIDS = 'baiqieji boluobao naicha roujiamo shaobing danta';
const plat = id => (FROIDS.includes(id) ? [[], eclats([[36, 46], [62, 54]])] : [[], vapeur()]);

/* ---------- La déformation, sur la carte graphique : un seul canevas pour toutes les images ---------- */
const N = 6; let gl, U;
function carte() {
  if (gl !== undefined) return gl;
  gl = document.createElement('canvas').getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }) || null; if (!gl) return null;
  const nuance = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }, p = gl.createProgram();
  gl.attachShader(p, nuance(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y)*100.;gl_Position=vec4(a*2.-1.,0.,1.);}'));
  gl.attachShader(p, nuance(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D i;uniform vec4 B[${N}],D[${N}];uniform vec2 P[${N}];
void main(){vec2 d=vec2(0.);for(int k=0;k<${N};k++){float a=D[k].y;if(a==0.)continue;vec4 b=B[k];vec2 m=min(v-b.xy,b.zw-v)/((b.zw-b.xy)*.26);float e=smoothstep(0.,1.,m.x)*smoothstep(0.,1.,m.y);if(e==0.)continue;vec2 q=v-P[k];float t=D[k].x,f=D[k].z,w=D[k].w;
if(t<.5)d+=e*a*smoothstep(42.5,39.5,distance(v,vec2(50.,52.)))*vec2(sin(v.y*f*.0628+w)+.4*sin(v.y*f*.13-w*1.3),.55*sin(v.x*f*.05-w*1.1));else if(t<1.5)d+=e*vec2(a*q.y-.5*a*a*q.x,-a*q.x-.5*a*a*q.y);else if(t<2.5)d-=e*a*q;else d-=e*a*P[k];}
gl_FragColor=texture2D(i,(v+d)/100.);}`));
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return (gl = null);
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  U = Object.fromEntries(['B', 'D', 'P'].map(n => [n, gl.getUniformLocation(p, n)])); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.canvas.addEventListener('webglcontextlost', () => { gl = undefined; textures.clear(); for (const S of actifs.values()) if (S.tex) { S.toile?.remove(); S.toile = S.tex = null; } }); // l'image fixe reprend sa place jusqu'au prochain écran
  return gl;
}
// Les images les plus récentes gardent leur texture
const textures = new Map();
async function texture(id) {
  if (!carte()) return null; if (textures.has(id)) return textures.get(id);
  const i = new Image(); i.src = `art/recits/${id}.webp`; await i.decode(); if (!gl) return null;
  const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  textures.set(id, x); const visibles = [...actifs.keys()].map(el => el.dataset.id); for (const [k, t] of textures) if (textures.size > 6 && !visibles.includes(k)) { textures.delete(k); gl.deleteTexture(t); }
  return x;
}
const B = new Float32Array(N * 4), D = new Float32Array(N * 4), Pv = new Float32Array(N * 2);
function dessine(S, t) {
  if (!gl) return; const { g, n, tex, R: [defs, ...effets] } = S, c = gl.canvas;
  if (c.width !== n) { c.width = c.height = n; } gl.viewport(0, 0, n, n); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  D.fill(0); defs.forEach((d, i) => { B.set(d.b, i * 4); Pv.set(d.p || [0, 0], i * 2); const s = sin(t * d.v + i * 0.7); D.set([d.t, d.t ? d.a * s : d.a, d.f || 0, t * d.v], i * 4); });
  gl.uniform4fv(U.B, B); gl.uniform4fv(U.D, D); gl.uniform2fv(U.P, Pv); gl.bindTexture(gl.TEXTURE_2D, tex); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, n, n); g.drawImage(c, 0, 0); g.setTransform(n / 100, 0, 0, n / 100, 0, 0); for (const f of effets) f(g, t);
}
scene('recit-vif', (el, S, montre) => {
  const id = el.dataset.id, R = SCENES[id] || plat(id), l = max(el.clientWidth, el.clientHeight); if (!l) return;
  texture(id).then(tex => {
    if (!tex || actifs.get(el) !== S) return; const n = min(900, round(l * finesse())), c = S.toile || toile(1, 1)[0]; c.width = c.height = n;
    Object.assign(S, { toile: c, g: c.getContext('2d'), n, tex, R, dessine: t => dessine(S, t) }); montre();
  }).catch(() => {});
});
