// Les images à l'encre (icônes, récits, trésors, cadres, villes, carte) en haute définition ; les mascottes viennent de pantin.js.
// Le dessin ne change pas : chaque lavis reçoit sa lumière et ses pigments (filtres ci-dessous), puis « finesse » ajoute la matière :
// fourrure, soie, ombres portées des traits, grain du papier. Appelé par tools/build-hd.js --encre.
import { peinsPose } from './encre-pose.js';
import { borne, lisse, bruit, fbm, alea } from './peintre.js';
import { DEFS, ENCRE, DECOR_MOUNTAINS } from '../../js/art-encre.js';
import { RECITS } from '../../js/recits-encre.js';
import { PLATS } from '../../js/cuisine.js';
import { OBJETS, PORTES } from '../../js/tresors-encre.js';
import { CADRES } from '../../js/cadres-encre.js';
import { peinsVille } from './villes.js';
import { OUVERTURE, peinsOuverture } from './ouverture.js';
import { POSE_ACCESSOIRE } from '../../js/pantin.js';
import { ANIMAUX, VILLAGEOIS, objet, planche, posePlate, visage } from './pantin.js';
import { DECORS } from './decors.js';
import { ROULEAU } from './rouleau.js';
import { POEMES_PEINTS } from './poemes.js';
import { OMBRES_PEINTES } from './ombres.js';
import { LIEUX } from './lieux.js';
import { TROPHEES } from './vases.js';
import { VILLES_DESSINS, LANGUES_DESSINS, VOYAGE_DESSINS } from '../../js/villes-encre.js';
import { CARTE_FOND } from '../../js/carte-encre.js';

// Le volume d'une forme : une lumière rasante sur son bord arrondi. L'ombre est teintée (chaude), jamais grise.
const LUM = (sigma, k) => `<feGaussianBlur in="SourceAlpha" stdDeviation="${sigma}" result="b${k}"/><feDiffuseLighting in="b${k}" surfaceScale="${sigma * 1.45}" diffuseConstant="1.27" lighting-color="#fff" result="l${k}"><feDistantLight azimuth="232" elevation="52"/></feDiffuseLighting>`;
const TEINTE = '<feColorMatrix type="matrix" values=".72 0 0 0 .28  0 .8 0 0 .2  0 0 .78 0 .22  0 0 0 1 0" result="l"/>';
const lavis = (id, volume, bord) => `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="4" seed="4" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency=".13" numOctaves="4" seed="11" result="m"/>
<feColorMatrix in="m" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 -.4 1.22" result="ma"/>
<feComposite in="d" in2="ma" operator="in" result="t"/>
${volume ? `${LUM(1.5, 1)}${LUM(3.6, 2)}<feBlend in="l1" in2="l2" mode="multiply"/>${TEINTE}<feComposite in="t" in2="l" operator="arithmetic" k1="${0.62 * volume}" k2="${1.08 - 0.62 * volume}" k3="0" k4="0" result="v0"/><feComposite in="v0" in2="t" operator="in" result="v"/>` : '<feGaussianBlur in="t" stdDeviation=".7" result="v"/>'}
${bord ? `<feMorphology in="d" operator="erode" radius=".5"/><feGaussianBlur stdDeviation=".7" result="eb"/><feComposite in="t" in2="eb" operator="out" result="bord"/><feMerge><feMergeNode in="v"/><feMergeNode in="bord"/></feMerge>` : ''}
</filter>`;
// Les mêmes noms de filtres que js/art-encre.js (aq : lavis, en : trait d'encre, pap : papier découpé) ; aqs : lavis sans bord ; aqd : glacis (reflet, joue rose) ; aqp : peau, à peine modelée
// volume : de 0 (à plat) à 1
const FILTRES = `${lavis('aq', 1, 1)}${lavis('aqs', 1, 0)}${lavis('aqd', 0, 0)}${lavis('aqp', 0.4, 1)}
<filter id="en" filterUnits="userSpaceOnUse" x="-60" y="-60" width="540" height="420" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="4" seed="2" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale=".9" xChannelSelector="R" yChannelSelector="G"/>
</filter>
<filter id="pap" x="-10%" y="-10%" width="125%" height="125%" color-interpolation-filters="sRGB">
${LUM(0.3, 1)}<feComposite in="SourceGraphic" in2="l1" operator="arithmetic" k1=".45" k2=".56" k3="0" k4="0" result="v0"/><feComposite in="v0" in2="SourceGraphic" operator="in" result="t"/>
<feDropShadow in="t" dx=".5" dy=".9" stdDeviation=".55" flood-color="#4a120a" flood-opacity=".42"/>
</filter>`;
const enHD = svg => svg.replace(/<filter id="(?:aq|en|pap)"[\s\S]*?<\/filter>\s*/g, '').replace('<defs>', `<defs>${FILTRES}`)
  .replace(/<g filter="url\(#aq\)">(?=<path d="[^"]*" fill="#(?:f2d3b8|d9a98a)")/g, '<g filter="url(#aqp)">')
  .replace(/<g filter="url\(#aq\)"><path d="([^"]*)" fill="([^"]*)" opacity="([\d.]+)"\/><\/g>/g, (_, p, c, o) => `<g filter="url(#aq${+o < 0.62 || (c === '#ffffff' && +o < 0.8) ? 'd' : 's'})"><path d="${p}" fill="${c}" opacity="${o}"/></g>`);

function flou(a, w, h, R) {
  R = Math.max(1, Math.round(R)); let s = a, t = new Float32Array(w * h);
  for (let p = 0; p < 2; p++) for (const [L, N, pas, ligne] of [[w, h, 1, w], [h, w, w, 1]]) {
    for (let j = 0; j < N; j++) { const o = j * ligne; let c = 0; for (let i = -R; i <= R; i++) c += s[o + Math.min(L - 1, Math.max(0, i)) * pas]; for (let i = 0; i < L; i++) { t[o + i * pas] = c / (2 * R + 1); c += s[o + Math.min(L - 1, i + R + 1) * pas] - s[o + Math.max(0, i - R) * pas]; } }
    s = t; t = new Float32Array(w * h);
  }
  return s;
}
// e : pixels par « unité » (une image d'icône en fait 48) ; poil : fourrure sur les gris, blancs et bruns ; soie : tissage sur les couleurs vives
function finesse(g, w, h, e, { poil = 0, soie = 0, papier = 0.5, opaque = false }) {
  const im = g.getImageData(0, 0, w, h), d = im.data, N = w * h, lu = new Float32Array(N), al = new Float32Array(N);
  for (let i = 0, k = 0; i < N; i++, k += 4) { al[i] = d[k + 3] / 255; lu[i] = (d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) / 255 * al[i] + (1 - al[i]); }
  const f1 = flou(lu, w, h, e * 0.16), f2 = flou(lu, w, h, e * 1.5), f3 = flou(al, w, h, e * 2.4), n = bruit(5), n2 = bruit(17), r = alea(3);
  // Les poils : un bruit tiré le long du volume (du centre vers le bord)
  const pe = new Float32Array(N), bl = new Float32Array(N); for (let i = 0; i < N; i++) bl[i] = r() - 0.5;
  if (poil) {
    const forme = flou(al, w, h, e * 4), doux = flou(lu, w, h, e * 2.6), L = Math.round(e * 0.95);
    for (let y = 2, i; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
      i = y * w + x; if (al[i] < 0.3) continue;
      const k = i * 4, mx = Math.max(d[k], d[k + 1], d[k + 2]), mn = Math.min(d[k], d[k + 1], d[k + 2]); if (mx - mn > 105) continue;
      let vx = -(forme[i + 2] - forme[i - 2]) * 2 - (doux[i + 2] - doux[i - 2]), vy = -(forme[i + 2 * w] - forme[i - 2 * w]) * 2 - (doux[i + 2 * w] - doux[i - 2 * w]) + 0.012; const a = Math.atan2(vy, vx) + 0.7 * n2(x / e / 3, y / e / 3); vx = Math.cos(a); vy = Math.sin(a);
      let s = 0; for (let q = -L; q <= L; q++) { const X = Math.round(x + vx * q), Y = Math.round(y + vy * q); if (X >= 0 && Y >= 0 && X < w && Y < h) s += bl[Y * w + X]; } pe[i] = s / Math.sqrt(2 * L + 1) * 3.4;
    }
  }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const k = i * 4; if (!d[k + 3]) continue;
    const X = x / e, Y = y / e, mx = Math.max(d[k], d[k + 1], d[k + 2]), mn = Math.min(d[k], d[k + 1], d[k + 2]), sat = (mx - mn) / 255, L = lu[i];
    let v = (L - f1[i]) * 0.9; // les traits plus nets
    v -= borne(L - f2[i], 0, 0.5) * 0.22; // l'ombre douce que chaque trait pose autour de lui
    if (!opaque) v -= (L > 0.8 ? 0.05 : 0.12) * lisse(0.98, 0.55, f3[i]) * lisse(0.2, 0.8, Y * e / h + 0.25); // le tour s'assombrit, surtout en bas
    v += papier * (0.055 * fbm(n, X * 1.4, Y * 1.4, 4) + 0.06 * n(X * 5.3, Y * 5.3)); // pigments et grain
    if (poil) v += (L > 0.75 ? pe[i] * 0.07 + 0.035 : pe[i] * (L < 0.35 ? 0.1 : 0.085)) * poil * lisse(0.42, 0.24, sat);
    if (soie) { const s = lisse(0.3, 0.5, sat) * soie, q = X * 2.6, z = Y * 2.6, m = Math.abs(((q + z) % 4 + 4) % 4 - 2) + Math.abs(((q - z) % 4 + 4) % 4 - 2); v += s * (0.035 * Math.sin((X + Y * 0.6) * 15) + 0.05 * lisse(0.5, 0.15, Math.abs(m - 1.1)) + 0.05 * fbm(n2, X / 1.6, Y / 4.2, 3)); }
    for (let j = 0; j < 3; j++) { const c = d[k + j]; d[k + j] = v > 0 ? c + (255 - c) * Math.min(0.8, v * [1, 0.97, 0.88][j]) : c * (1 + Math.max(-0.85, v * [0.96, 1.02, 0.98][j])); }
  }
  g.putImageData(im, 0, 0);
}
// Un dessin transformé en image ne voit pas les polices de la page : on y met celles de ses caractères (fonts/fonts.css)
let regles;
async function polices(svg) {
  const T = [...svg.matchAll(/<text[^>]*font-family="(\w+)[^>]*>([^<]*)</g)]; if (!T.length) return '';
  regles ||= (await (await fetch('/fonts/fonts.css')).text()).match(/@font-face \{[^}]*\}/g);
  const out = [];
  for (const [nom] of new Map(T.map(t => [t[1]]))) {
    const C = [...new Set(T.filter(t => t[1] === nom).map(t => t[2]).join(''))].map(c => c.codePointAt(0));
    for (const R of regles.filter(x => x.includes(`'${nom}'`))) {
      const u = /unicode-range:([^;}]*)/.exec(R), couvre = !u || C.some(c => u[1].split(',').some(p => { const [a, b = a] = p.trim().slice(2).split('-').map(h => parseInt(h, 16)); return c >= a && c <= b; })); if (!couvre) continue;
      const f = /url\('?([^')]*)/.exec(R)[1], o = new Uint8Array(await (await fetch(`/fonts/${f}`)).arrayBuffer()); let t = ''; for (const v of o) t += String.fromCharCode(v);
      out.push(R.replace(/url\([^)]*\)/, `url(data:font/woff2;base64,${btoa(t)})`));
    }
  }
  return `<style>${out.join('')}</style>`;
}
// svg : texte complet ; w, h : taille en pixels ; unites : largeur du dessin en unités d'icône
async function peins({ svg, w, h, unites = 48, ...o }) {
  const im = new Image();
  im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(enHD(svg).replace('<svg ', `<svg width="${w}" height="${h}" `).replace('<defs>', `${await polices(svg)}<defs>`))}`;
  await im.decode();
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, 0, 0, w, h);
  finesse(g, w, h, w / unites, o);
  return c;
}

/* ---------- Toutes les images : nom dans art/ → réglages ---------- */

function images() {
  const I = {};
  const met = (nom, cote, px, dessin, o) => { I[nom] = { svg: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cote} ${cote}">${DEFS}${dessin}</svg>`, w: px, h: px, q: 0.78, unites: 48, ...o }; };
  for (const k in ENCRE) met(k, 48, 448, ENCRE[k]);
  for (const k in RECITS) met(`recits/${k}`, 48, 448, RECITS[k]);
  for (const { id } of PLATS) met(`plats/${id}`, 48, 300, RECITS[id].slice(RECITS[id].indexOf('</g>') + 4)); // le plat seul, sans son médaillon, à poser sur la table
  for (const k in OBJETS) met(`tresors/${k}`, 64, 448, OBJETS[k], { unites: 56 });
  for (const k in PORTES) { const L = PORTES[k]; for (const l in L) met(`tresors/porte-${k}-${l}`, 96, 448, L[l], { unites: 72 }); }
  for (const k in CADRES) I[`cadres/${k}`] = { svg: CADRES[k], w: 480, h: 480, q: 0.8, unites: 84 };
  return I;
}
export const IMAGES = Object.fromEntries(Object.entries(images()).map(([n, o]) => [n, [() => peins({ ...o, svg: o.svg() }), o.q]]));
// Les mascottes : la planche de leurs pièces (et sa petite version, pour les vignettes et le jardin), leur image à plat, la vignette des skins et chaque accessoire porté par Bao
for (const a in ANIMAUX) for (const m of a === 'bao' ? [a] : [a, `${a}-legende`]) {
  IMAGES[`mascotte/${m}`] = [() => planche(m), 0.8, 0.95];
  IMAGES[`mascotte/${m}-mini`] = [() => planche(m, 3), 0.72, 0.8];
  IMAGES[`mascotte/${m}-forme`] = [() => posePlate('forme', m, 448), 0.76, 0.9];
  if (m !== a) IMAGES[`tresors/skin-${a}`] = [() => posePlate('forme', m, 448), 0.76, 0.9];
}
for (const k in PORTES) IMAGES[`tresors/${k}`] = [async () => { const L = {}; for (const l in PORTES[k]) L[l] = await IMAGES[`tresors/porte-${k}-${l}`][0](); return posePlate(POSE_ACCESSOIRE[k] || 'forme', 'bao', 448, L); }, 0.78];
// Les autres habitants du village (petite planche seulement), et ce que tous portent, dans la couleur de leur boutique
for (const m in VILLAGEOIS) IMAGES[`mascotte/${m}-mini`] = [() => planche(m, 3), 0.72, 0.8];
for (const [n, ...C] of [['toque', ''], ['carapace', ''], ['corps', ''], ['patte', ''], ['casquette', '#2f9a5a', '#24354f'], ['groom', '#c7302a'], ['parapluie', '#4a8a5a', '#c0583a', '#7a5ac0'],
  ['tablier', '#3f9a5a', '#d33a2c', '#ff9a2e', '#2f7fc1', '#ff7ab0', '#6a4aa0', '#2f9a5a', '#2f8a5a', '#c7302a', '#24354f', '#f29a3a', '#2b2b2b', '#e8322c', '#ffd257', '#e8913a', '#e0407a']])
  for (const c of C) IMAGES[`hd/habit-${n}${c.replace('#', '-')}`] = [() => objet(n, c), 0.8, 0.9];
IMAGES.panda = [() => visage('bao', 448), 0.8];
for (const k in VILLES_DESSINS) IMAGES[`villes/${k}`] = [() => peinsVille(VILLES_DESSINS[k]()), 0.74];
for (const k in LANGUES_DESSINS) IMAGES[`langues/${k}`] = [() => peinsVille(LANGUES_DESSINS[k]()), 0.74];
// Préparer mon voyage : une vue 5:3 par situation (js/voyage.js) — l'aéroport, sinon un morceau du décor des dialogues, à partir de la ligne y
const vue = (c, y) => { const o = document.createElement('canvas'); o.width = 780; o.height = 468; for (const i of c) { const h = i.width * 0.6; o.getContext('2d').drawImage(i, 0, y * i.width / 390, i.width, h, 0, 0, 780, 468); } return o; };
IMAGES['voyage/aeroport'] = [async () => vue([await peinsVille(VOYAGE_DESSINS.aeroport())], 0), 0.74];
for (const [k, id, y] of [['politesse', 'palais', 110], ['transports', 'gare', 235], ['hotel', 'hotel', 170], ['restaurant', 'restaurant', 130], ['achats', 'marche', 150], ['orientation', 'hutong', 160], ['urgences', 'pharmacie', 170]])
  IMAGES[`voyage/${k}`] = [async () => vue([await DECORS[`decors/${id}`][0](), ...(DECORS[`decors/${id}-devant`] ? [await DECORS[`decors/${id}-devant`][0]()] : [])], y), 0.74];
for (const n in OUVERTURE) IMAGES[`ouverture/${n}`] = [() => peinsOuverture(n), 0.82, 0.9];
IMAGES['encre-pose'] = [peinsPose, 0.6, 0.8];
IMAGES['carte/fond'] = [() => peinsVille(CARTE_FOND), 0.76];
IMAGES['decor-montagnes'] = [() => peinsVille(DECOR_MOUNTAINS), 0.76];
// Les dialogues : les décors, les villageois en grand et leurs tenues plus fines (js/theatre.js)
Object.assign(IMAGES, DECORS, ROULEAU, POEMES_PEINTS, OMBRES_PEINTES, LIEUX, TROPHEES);
for (const m of ['chat', 'hibou', 'pigeon', 'ours', 'tortue']) IMAGES[`mascotte/${m}`] = [() => planche(m), 0.8, 0.95];
for (const [n, c] of [['groom', '#c7302a'], ['casquette', '#24354f'], ['carapace', ''], ['tablier', '#3f9a5a'], ['tablier', '#eef3f1'], ['tablier', '#c7302a'], ['tablier', '#e0407a'], ['tablier', '#24354f']]) IMAGES[`decors/tenue-${n}${c.replace('#', '-')}`] = [() => objet(n, c, 6), 0.8, 0.9];
