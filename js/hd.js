// Haute définition du jardin et du village : chaque morceau immobile d'un dessin est remplacé par son image peinte (art/hd/o/…),
// ce qui bouge garde ses animations. Les images et leur table (js/hd-table.js) viennent de tools/build-objets.js ;
// un morceau absent de la table reste dessiné en vecteurs.
import { TABLE } from './hd-table.js';
import { BETES } from './betes-table.js';

const url = n => new URL(`art/hd/${n}.webp`, document.baseURI).href;
export const image = (n, x, y, w, h, extra = '') => `<image href="${url(n)}" x="${x}" y="${y}" width="${w}" height="${h}" ${extra}/>`;

// Cadre [x, y, largeur, hauteur] de chaque image peinte par tools/build-hd.js, dans les unités de son dessin
export const CADRES = {
  nuage: [-34, -26, 76, 46], lune: [-15, -15, 30, 30], haie64: [-38, -20, 76, 24], haie96: [-54, -20, 108, 24], azalee: [-20, -20, 40, 24], roseaux: [-22, -52, 44, 56], touffe: [-46, -46, 92, 50],
  pecher: [-26, -54, 52, 58], cerisier: [-32, -68, 64, 72], ginkgo: [-26, -68, 52, 72], erable: [-32, -56, 64, 60], osmanthe: [-28, -52, 56, 56], voeux: [-30, -58, 60, 62], rue: [-20, -46, 40, 50],
  pin: [-76, -156, 152, 160], prunier: [-42, -88, 84, 92], bambou: [-50, -232, 100, 236], saule: [-4, 32, 108, 132],
  'bati-pavillon': [-66, -98, 132, 108], 'bati-portelune': [-66, -64, 132, 70], 'bati-louchuang': [-54, -56, 108, 60], 'bati-pagode': [-28, -100, 56, 104], 'bati-shuixie': [-42, -48, 84, 60],
  cascade: [1440, 32, 52, 106], etal: [-58, -70, 116, 80], toits: [0, 44, 1732, 116], rides: [0, 0, 433, 70], barque: [-50, -26, 100, 32], 'barque-fruits': [-50, -26, 100, 32],
  avant: [-4, -16, 208, 110],
  // Objets du jardin (tools/hd/objets-jardin.js)
  'obj-tambour': [-19, -32, 38, 34], 'obj-gong': [-22, -44, 44, 45], 'obj-ombrelle': [-18, -39, 38, 40], 'obj-jarre': [-14, -50, 28, 51], 'obj-cloche': [-22, -50, 44, 52], 'obj-bocal': [-14, -29, 28, 30], 'obj-bocal-reflet': [-14, -29, 28, 30],
  'obj-narcisses': [-18, -31, 36, 32], 'obj-epouvantail': [-20, -48, 40, 49], 'obj-puits': [-21, -48, 42, 52], 'obj-guqin': [-21, -20, 42, 21], 'obj-camelia': [-15, -28, 30, 30], 'obj-table': [-26, -17, 52, 19], 'obj-the': [-13, -12, 26, 13],
  'obj-lanterne': [-12, -38, 24, 39], 'obj-palissade': [-35, -25, 70, 27], 'obj-chrysanthemes': [-18, -26, 36, 27], 'obj-pivoines': [-22, -25, 44, 27], 'obj-barque': [-27, -32, 54, 36], 'obj-lampions': [-28, -46, 56, 48], 'obj-lampion': [-7, -12, 14, 28],
  'obj-glycine': [-30, -51, 60, 53], 'obj-glycine-fleurs': [-32, -52, 64, 30], 'obj-cage': [-16, -58, 26, 60], 'obj-bonsai': [-17, -44, 34, 45], 'obj-orchidee': [-20, -32, 40, 33], 'obj-balancoire': [-20, -49, 40, 51], 'obj-balancoire-siege': [-9, -1, 18, 34],
  'obj-encens': [-12, -26, 24, 27], 'obj-nenuphar': [-11, -5, 22, 10], 'obj-petale': [-5, -14, 10, 15], 'obj-lion': [-11, -28, 22, 30], 'obj-fumee': [-4, -13, 8, 14], 'obj-celeste': [-8, -13, 16, 20], 'obj-cerf-volant': [-17, -15, 34, 31],
  'na-etal': [-60, -100, 120, 102], 'bati-paifang': [-34, -58, 68, 62], 'bati-pont': [112, 78, 158, 82], 'bati-zigzag': [1378, 182, 68, 64], 'bati-pierre': [-20, -44, 40, 50],
};
// L'image d'un élément peint, à sa place ; variante : saison, neige, partie… (« -ete », « -neige »)
export const piece = (id, variante = '') => image(id + variante, ...CADRES[id]);
export const neige = season => (season === 'hiver' ? '-neige' : '');
// Les bêtes, peintes pièce par pièce par tools/build-betes.js ; bouge : une pièce qui s'anime (classe cls) autour du point (x, y) de son dessin
export const bete = n => image(`b/${n}`, ...BETES[n]);
export const bouge = (cls, n, x, y, style = '', dedans = '') => { const [a, b, l, h] = BETES[n]; return `<g class="${cls}" style="transform-box:fill-box;transform-origin:${((x - a) / l * 100).toFixed(1)}% ${((y - b) / h * 100).toFixed(1)}%;${style}">${bete(n)}${dedans}</g>`; };
// Une tête qui se balance un peu et cligne des yeux (dort : les yeux restent fermés)
export const teteBete = (n, x, y, { cls = 'gd-tete', d = 0, dort } = {}) => bouge(cls, `${n}-tete`, x, y, `--delay:-${d}s`, dort ? '' : `<g class="gd-oeil" style="--delay:-${(d * 1.7) % 4}s">${bete(`${n}-yeux`)}</g>`);
// Un dragon : son corps peint tout droit est coupé en nb tranches, décalées dans le temps, qui forment une vague (hauteur a, longueur d'onde o, durée t).
// Chaque tranche glisse et penche juste assez pour rejoindre ses voisines. avec : [[x, y, dessin, devant], …] suit la vague en x sans pencher.
export function onde(n, tete, { nb = 11, a = 7, o = 76, t = 3.2, avec = [] }) {
  const [x0, y, l, h] = BETES[n], w = l / nb, k = 2 * Math.PI / o, p = Math.atan(a * k) * 180 / Math.PI, r = v => +v.toFixed(2);
  const suit = (x, corps, cls = '', s = p) => { const f = -k * x; return `<g transform="translate(${r(x)} 0)"><g class="dg-onde${cls}" style="--s:${r(s)}deg;--delay:${r((x / o - 9) * t)}s;transform:translateY(${r(a * Math.sin(f))}px) ${cls ? 'rotate' : 'skewY'}(${r(-s * Math.cos(f) * (cls ? 0.5 : 1))}deg)">${corps}</g></g>`; };
  const pose = d => avec.filter(q => !!q[3] === d).map(([x, y, s]) => suit(x, `<g transform="translate(0 ${y})">${s}</g>`, '', 0)).join('');
  let s = ''; for (let i = nb - 1; i >= 0; i--) { const x = x0 + i * w; s += suit(x + w / 2, `<svg x="${r(-w / 2)}" y="${y}" width="${r(w + 0.5)}" height="${h}" viewBox="${r(x)} ${y} ${r(w + 0.5)} ${h}">${bete(n)}</svg>`); }
  return `<g style="--a:${a}px;--t:${t}s">${pose(false)}${s}${pose(true)}${suit(0, tete, ' tete')}</g>`;
}

// Bouge, se touche ou dépend du reste de la page : on garde l'élément, et on regarde dedans
const VIVANT = /class="|<animate|<image|<use|<text|data-|\bid=|clip-path|style=/;
// Ombres au sol, lueurs, transparences : dessinées telles quelles
const LEGER = /gv-ombre|gv-lueur|gv-brume|gv-lune|gv-soleil|fill="transparent"/;

// Découpe un dessin (chaîne SVG) : rend(morceau immobile) → son remplaçant
export function decoupe(svg, rend) {
  const re = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g;
  let out = '', lot = '', m;
  const vide = () => { if (lot.trim()) out += rend(lot.trim()); lot = ''; };
  while ((m = re.exec(svg))) {
    if (m[1]) { vide(); out += m[0]; continue; }
    // La fin de l'élément qui s'ouvre ici
    let fin = re.lastIndex;
    if (!m[4]) { let p = 1; const q = new RegExp(`<(/?)${m[2]}\\b[^>]*?(/?)>`, 'g'); q.lastIndex = fin; let k; while (p && (k = q.exec(svg))) p += k[1] ? -1 : k[2] ? 0 : 1; fin = q.lastIndex; }
    const el = svg.slice(m.index, fin);
    // Un groupe posé ailleurs (une maison, une fleur) a sa propre image ; le reste se réunit avec ses voisins
    if (!VIVANT.test(el) && !LEGER.test(el)) { const seul = m[2] === 'g' && el.length > 400; if (seul) vide(); lot += el; if (seul) vide(); re.lastIndex = fin; continue; }
    vide();
    if (m[2] === 'g' && !m[4]) { out += m[0]; continue; } // on entre dans le groupe
    out += el; re.lastIndex = fin;
  }
  vide();
  return out;
}
export function empreinte(s) { let a = 0x811c9dc5, b = 5381; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = (Math.imul(b, 33) + c) | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); }
const vus = new Map();
export const recolte = { vu: null }; // tools/build-objets.js y relève les morceaux à peindre
export function hd(svg) {
  if (recolte.vu) return decoupe(svg, s => (recolte.vu(s), s));
  if (!vus.has(svg)) { if (vus.size > 900) vus.clear(); vus.set(svg, decoupe(svg, s => { const k = empreinte(s), b = TABLE[k]; return b ? image(`o/${k}`, ...b) : s; })); }
  return vus.get(svg);
}

// Une image enregistrée (carte postale) ne va pas chercher d'autres images : on les met dedans
const donnees = new Map();
export async function incruste(svg) {
  const lit = async u => { const b = await (await fetch(u)).blob(); return new Promise((ok, ko) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = ko; f.readAsDataURL(b); }); };
  await Promise.all([...svg.querySelectorAll('image')].map(async i => { const u = i.getAttribute('href'); if (!u || u.startsWith('data:')) return; if (!donnees.has(u)) donnees.set(u, lit(u).catch(() => u)); i.setAttribute('href', await donnees.get(u)); }));
}
