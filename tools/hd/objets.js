// Repeint un à un les morceaux immobiles des dessins (js/hd.js les remplace dans l'app). Appelé par tools/build-objets.js.
import { recolte, empreinte } from '../../js/hd.js';
import { toile } from './peintre.js';
import { relief } from './relief.js';
import * as J from '../../js/jardin-dessins.js';
import { DECORS, decorLayer } from '../../js/jardin-decors.js';
import * as V from '../../js/village-dessins.js';
import { SHOPS, NIGHT } from '../../js/views/village.js';

const SAISONS = ['printemps', 'ete', 'automne', 'hiver'], HEURES = ['aube', 'jour', 'soir', 'nuit'];
// Tous les dessins de l'app, dans toutes leurs variantes
export function morceaux() {
  const M = new Map(), loin = new Set(); let ville = false; recolte.vu = s => { const k = empreinte(s); M.set(k, s); if (ville) loin.add(k); };
  for (const calme of [false, true]) {
    document.documentElement.classList.toggle('calme', calme);
    for (const season of SAISONS) {
      for (const time of HEURES) {
        for (const thumb of [false, true]) for (const id in J.ITEMS) J.drawItem(id, { season, time, lit: time === 'soir' || time === 'nuit', thumb });
        ville = true; for (const id in DECORS) decorLayer(id, season, time); ville = false;
      }
      for (const f of ['nouvelan', 'lanternes', 'qingming', 'bateaux', 'lune', 'qixi']) J.feteDecor(f);
    }
    for (const c of [J.MOINEAU, J.PIGEON]) J.oiseauPose(0, 0, c, 1, 9, 0);
  }
  // Le village et le marché de nuit : boutiques, marchands, rue, terrains, passants
  const ids = SHOPS.map(s => s.id), tenue = new Set(SHOPS.map(s => s.k && JSON.stringify(s.k)));
  for (const calme of [false, true]) {
    document.documentElement.classList.toggle('calme', calme);
    for (const lit of [false, true]) {
      for (const season of SAISONS) { for (const s of [...SHOPS, ...NIGHT]) V.shopArt(s.id, { season, time: lit ? 'nuit' : 'jour', lit }); for (const w of [1600, V.VW]) V.rueAvant(season, w, lit); }
      V.rueFond(ids, lit); for (const d in V.DECO_ART) V.DECO_ART[d](lit); V.lot('店', lit); for (const w of ['pluie', 'clair']) V.rueVivante(lit ? 'nuit' : 'jour', w);
    }
    for (const k of tenue) if (k) V.keeper(...JSON.parse(k)), V.keeper(...JSON.parse(k).slice(0, 2));
    V.encensoir(); V.dragon();
  }
  recolte.vu = null;
  return [...M].map(([k, s]) => [k, s, loin.has(k)]);
}
let svgBox;
// lointain : un monument de ville, vu petit et dans la brume (image plus légère)
export async function peins(cle, svg, lointain) {
  svgBox ||= document.body.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
  svgBox.innerHTML = `<g>${svg}</g>`;
  const b = svgBox.firstChild.getBBox(), m = 8, cadre = [b.x - m, b.y - m, b.width + 2 * m, b.height + 2 * m];
  if (Math.max(b.width, b.height) < (lointain ? 8 : 3) || Math.min(b.width, b.height) > 400) return null;
  const M = Math.max(b.width, b.height), e = M > 600 ? 2.5 : lointain ? 4.5 : M > 130 ? 5 : 8, g = toile(cadre, e), im = new Image();
  im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cadre.join(' ')}" width="${g.canvas.width}" height="${g.canvas.height}">${J.DEFS}${svg}</svg>`)}`;
  await im.decode();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(im, 0, 0, g.canvas.width, g.canvas.height); g.restore();
  // On rogne au plus juste
  const { width: w, height: h } = g.canvas, d = g.getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0, k = 3; y < h; y++) for (let x = 0; x < w; x++, k += 4) if (d[k] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 - x0 < 6 && y1 - y0 < 6) return null;
  const dur = /gv-roche|gv-pierre/.test(svg);
  relief(g, { seed: cle.length + svg.length, grain: dur ? 1 : 0, ...(M > 130 ? { force: 0.7, gros: 3 } : null) });
  x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(w, x1 + 3); y1 = Math.min(h, y1 + 3);
  const c = document.createElement('canvas'); c.width = x1 - x0; c.height = y1 - y0; c.getContext('2d').drawImage(g.canvas, -x0, -y0);
  return { c, pos: [cadre[0] + x0 / e, cadre[1] + y0 / e, c.width / e, c.height / e].map(v => +v.toFixed(2)) };
}
