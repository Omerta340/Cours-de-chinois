// Le nom de chaque trait (笔画), déduit de sa forme : 横 héng, 竖 shù, 撇 piě, 捺 nà, 点 diǎn, 提 tí,
// et les traits composés (横折, 竖钩, 横折钩…). On lit la ligne centrale du trait (données Hanzi Writer :
// carré de 1024, l'axe vertical vers le haut), on la découpe là où elle tourne, et on nomme chaque morceau.

import { tx } from './i18n.js';

const BASE = {
  横: { py: 'héng', fr: tx('horizontal, de gauche à droite') },
  竖: { py: 'shù', fr: tx('vertical, de haut en bas') },
  撇: { py: 'piě', fr: tx('descend vers la gauche') },
  捺: { py: 'nà', fr: tx('descend vers la droite en s’élargissant') },
  点: { py: 'diǎn', fr: tx('un point, petit coup de pinceau') },
  提: { py: 'tí', fr: tx('remonte vers la droite') },
  折: { py: 'zhé', fr: tx('tourne d’un coup') },
  弯: { py: 'wān', fr: tx('s’arrondit') },
  钩: { py: 'gōu', fr: tx('finit par un petit crochet') },
  斜: { py: 'xié', fr: tx('penché') },
  卧: { py: 'wò', fr: tx('couché') },
};

const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const angleOf = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI; // 0 = vers la droite, 90 = vers le bas, −90 = vers le haut
const diff = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };

// La ligne refaite avec un point tous les 12 (sur 1024) : les directions deviennent comparables
function resample(P, step = 12) {
  const out = [P[0]];
  let carry = 0;
  for (let i = 1; i < P.length; i++) {
    const [a, b] = [P[i - 1], P[i]];
    const L = dist(a, b);
    let t = step - carry;
    while (t <= L) { out.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]); t += step; }
    carry = L - (t - step);
  }
  if (dist(out[out.length - 1], P[P.length - 1]) > 4) out.push(P[P.length - 1]);
  return out;
}

// Le genre d'un morceau droit, d'après sa direction et sa longueur (seul = un trait entier, sinon une partie)
function kindOf(ang, len, alone, part = false) {
  const v = part ? 120 : 106; // après un coin, un trait qui descend un peu de travers reste un 折
  if (ang > -19 && ang <= 24) return '横';
  const d = alone ? 70 : 75; // un trait seul un peu penché reste un 竖
  if (ang > 24 && ang <= d) return alone && len < 380 ? '点' : '捺';
  if (ang > d && ang <= v) return alone && (len < 160 || (len < 260 && ang > 98)) ? '点' : '竖';
  if (ang > v && ang <= 180) return alone && len < 130 ? '点' : '撇';
  if (ang <= -19 && ang > -80) return '提';
  return '钩';
}

// Nomme un trait à partir de sa ligne centrale (points [x, y] des données Hanzi Writer)
export function strokeName(median) {
  const P0 = median.map(([x, y]) => [x, 900 - y]); // axe vertical vers le bas, comme à l'écran
  const Q = resample(P0);
  if (Q.length < 3) return describe(['点']);
  // Direction locale (lissée) et longueur parcourue
  const n = Q.length - 1;
  const dir = [], at = [0];
  for (let i = 0; i < n; i++) dir.push(angleOf(Q[Math.max(0, i - 1)], Q[Math.min(n, i + 2)]));
  for (let i = 1; i <= n; i++) at.push(at[i - 1] + dist(Q[i - 1], Q[i]));
  const total = at[n];
  // On retire l'attaque du pinceau (le tout début) et la petite queue finale
  let i0 = 0, i1 = n;
  while (i0 < n - 2 && at[i0 + 1] < Math.min(60, total * 0.12)) i0++;
  while (i1 > i0 + 2 && total - at[i1 - 1] < Math.min(24, total * 0.05)) i1--;
  // Des morceaux de direction à peu près stable
  const runs = [];
  let cur = { s: i0, e: i0 + 1, a: dir[i0] };
  for (let i = i0 + 1; i < i1; i++) {
    const d = diff(cur.a, dir[i]);
    if (Math.abs(d) > 32) { runs.push(cur); cur = { s: i, e: i + 1, a: dir[i] }; }
    else { cur.e = i + 1; cur.a += d * 0.25; }
  }
  runs.push(cur);
  const avgDir = (s, e) => angleOf(Q[s], Q[Math.min(e, s + 3)]);
  runs.forEach(r => {
    r.len = at[r.e] - at[r.s];
    r.ang = angleOf(Q[r.s], Q[r.e]);
    r.d0 = avgDir(r.s, r.e);
    r.d1 = angleOf(Q[Math.max(r.s, r.e - 3)], Q[r.e]);
  });
  // Les petits morceaux du milieu (l'épaule arrondie d'un coin) disparaissent ; le dernier reste (crochet)
  const R = runs.filter((r, k) => k === runs.length - 1 || r.len >= Math.min(110, Math.max(36, total * 0.1)));
  // On regroupe : un coin net (plus de 58°) sépare deux parties ; un virage en douceur reste dans la même courbe
  const groups = [];
  R.forEach((r, k) => {
    const g = groups[groups.length - 1];
    const last = k === R.length - 1 && k > 0;
    const hook = last && r.len < total * 0.32 && r.ang < -15;
    if (g && !hook && Math.abs(diff(g.runs[g.runs.length - 1].ang, r.ang)) < 58) g.runs.push(r);
    else groups.push({ runs: [r] });
  });
  // La direction à une fraction de la courbe (on évite ainsi l'entrée et la sortie du pinceau)
  const dirAt = (s, e, f) => {
    const target = at[s] + (at[e] - at[s]) * f;
    let i = s;
    while (i < e && at[i] < target) i++;
    return angleOf(Q[Math.max(s, i - 2)], Q[Math.min(e, i + 2)]);
  };
  groups.forEach(g => {
    const a = g.runs[0], b = g.runs[g.runs.length - 1];
    g.len = g.runs.reduce((t, r) => t + r.len, 0);
    g.start = dirAt(a.s, b.e, 0.15); g.end = dirAt(a.s, b.e, 0.88);
    g.chord = angleOf(Q[a.s], Q[b.e]);
    g.bend = Math.abs(diff(g.start, g.end)) >= 62;
  });
  // Un seul geste : un point, un trait droit, ou une courbe
  const alone = groups.length === 1;
  const parts = [];
  groups.forEach((g, k) => {
    const last = k === groups.length - 1 && k > 0;
    const before = parts[parts.length - 1];
    let ks;
    if (last && g.len < total * 0.32 && g.chord < -15) {
      // Un dernier petit morceau qui remonte : crochet, ou 提 après un trait qui descend
      ks = [g.chord > -62 && ['竖', '折', '撇', '点'].includes(before) ? '提' : '钩'];
    } else if (last && g.len < total * 0.25 && ['横', '折'].includes(before) && g.chord > 118) ks = ['钩'];
    else if (k === 0) {
      // Un trait seul et droit : la direction de son plus long morceau (l'attaque du pinceau ne compte pas)
      const main = g.runs.reduce((m, r) => (r.len > m.len ? r : m), g.runs[0]);
      let base = kindOf(g.bend ? g.start : alone ? main.ang : g.chord, alone && !g.bend ? total : g.len, alone && !g.bend);
      // Le début d'un trait composé qui tourne ensuite vers le bas (横折钩…) est un 横, même un peu penché
      if (base === '提' && !alone) base = '横';
      if (base === '捺' && !g.bend && groups.length >= 3) base = '横';
      ks = g.bend ? [base, '弯'] : [base];
    } else {
      let base = kindOf(g.bend ? g.start : g.chord, g.len, false, true);
      if (base === '竖' || (base === '横' && ['竖', '撇', '折', '弯'].includes(before))) base = '折';
      if (base === '捺') base = '点';
      if (base === '提' && ['撇', '点'].includes(before)) base = '折';
      ks = g.bend ? [base, '弯'] : [base];
    }
    parts.push(...ks);
  });
  let name = parts.join('').replace(/弯弯/g, '弯');
  // Quelques noms consacrés
  if (/^(捺|点)钩$/.test(name)) name = '斜钩';
  if (/^(捺|点)弯钩$/.test(name)) name = groups[0].end < 15 ? '卧钩' : '竖钩';
  if (name === '竖点') name = '撇点';
  if (/^(竖|撇)弯$/.test(name) && groups[0].end > 110) name = '撇';
  if (/^点弯$/.test(name)) name = '点';
  if (/^捺弯$/.test(name)) name = '捺';
  if (/^横弯$/.test(name) && groups[0].end > 100) name = '横撇';
  return describe([...name]);
}

function describe(chars) {
  const zh = chars.join('');
  const py = chars.map(c => BASE[c]?.py || '').join('');
  const first = BASE[chars[0]];
  let fr = first?.fr || '';
  if (chars.length > 1) {
    const rest = chars.slice(1).map(c => BASE[c]?.fr).filter(Boolean);
    fr = [first?.fr, ...rest].filter(Boolean).join(tx(', puis '));
  }
  if (zh === '横撇') fr = tx('horizontal, puis descend vers la gauche');
  if (zh === '撇点') fr = tx('descend vers la gauche, puis repart vers la droite');
  if (zh === '斜钩') fr = tx('longue courbe vers le bas à droite, avec un crochet');
  if (zh === '卧钩') fr = tx('courbe couchée, avec un crochet');
  return { zh, py, fr };
}

// Tous les traits d'un caractère
export const strokeNames = medians => medians.map(strokeName);
