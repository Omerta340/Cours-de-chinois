// Le coffre du jour et l'enveloppe rouge, en pièces séparées pour qu'ils s'ouvrent (js/ouverture.js) : même laque, même or, même papier que les mascottes.
// Repère : coffre et enveloppe tiennent dans 120 × 120 unités, 8 pixels par unité.
import { Peintre, alea, css } from './matiere.js';

const S = 8, OR = '#f0bd42', LAQUE = ['#c9301f', '#97190f'], circ = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const rect = (x, y, w, h, r = 0) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}z`;
const or = (t, d, R = 1.4, o = {}) => t.piece(d, { m: 'or', c: OR, R, ombre: 0.5, cerne: 0.7, ...o });
const clous = (t, L) => { for (const [x, y] of L) or(t, circ(x, y, 1.15), 1.1, { ombre: 0.55 }); };
// Nuages dorés (祥云) peints sur la laque
const nuage = (q, x, y, s, f = 1) => { q.save(); q.translate(x, y); q.scale(s * f, s); q.strokeStyle = '#eab64a'; q.lineWidth = 0.55 / s; q.lineCap = 'round'; q.stroke(new Path2D('M-9 3h16M-6 3c-4 0-4-5 0-5c.3-4 6-5 7-1.5c3-1.5 6 1 4 4c-1 1.4-3.2.8-3-.8M-6 .8c-1.6 0-1.6-2 0-2M1-3.4c1.2 1.6-.6 3-2 2')); q.restore(); };
const hanzi = (t, ch, x, y, h, c, o = {}) => t.dans(() => {}, () => { const { g } = t; g.font = `700 ${h}px WenKai, 'WenQuanYi Zen Hei', serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = o.a || 1; if (o.ombre) { g.fillStyle = 'rgba(60,20,8,.5)'; g.fillText(ch, x + 0.3, y + 0.4); } g.fillStyle = css(c); g.fillText(ch, x, y); });

const CORPS = 'M13 58h94l-3 40q-.3 3-3.5 3h-81q-3.2 0-3.5-3z', COUV = 'M12 58V46C12 31 30 24 60 24S108 31 108 46V58z';
export const OUVERTURE = {
  // Le bas du coffre, vu de face : laque, ferrures, serrure
  corps: [[8, 54, 104, 52], t => {
    t.piece(CORPS, { m: 'laque', c: LAQUE, R: 5, force: 0.5, ombre: 0, cerne: 0.9, alb: q => { nuage(q, 42, 80, 1.05); nuage(q, 78, 80, 1.05, -1); nuage(q, 60, 91, 0.8); } });
    for (const x of [18, 95]) or(t, `M${x} 58h7l${x < 50 ? 0.4 : -0.4} 43h-6.2z`, 1.6);
    or(t, 'M15 95.5h90l-.6 4q-.4 2-3 2h-82.8q-2.6 0-3-2z', 1.6); or(t, 'M11.5 56.5h97v5.5h-97z', 1.8);
    clous(t, [[21.5, 68], [21.5, 78], [21.5, 88], [98.5, 68], [98.5, 78], [98.5, 88], [33, 98.4], [46, 98.4], [60, 98.4], [74, 98.4], [87, 98.4]]);
    or(t, circ(60, 68, 9.5), 2.4, { rel: q => { q.strokeStyle = '#303030'; q.lineWidth = 0.8; q.stroke(new Path2D(circ(60, 68, 7.2))); }, amp: 0.8 });
    t.piece('M58.4 66.5a1.9 1.9 0 1 1 3.2 0l1 5.2h-5.2z', { m: 'corne', c: '#2a120a', R: 0.8, ombre: 0, cerne: 0.4 });
  }],
  // Le couvercle bombé, vu de face
  couvercle: [[8, 20, 104, 42], t => {
    t.piece(COUV, { m: 'laque', c: ['#dc4630', '#a01c11'], R: 13, force: 0.7, ombre: 0, cerne: 0.9, alb: q => { nuage(q, 43, 41, 1.15); nuage(q, 77, 41, 1.15, -1); } });
    or(t, 'M17.5 58V45.5C17.8 38 21 34 24.5 31.5L30 29.2C26.5 33 25 38 25 45V58z', 1.6); or(t, 'M102.5 58V45.5C102.2 38 99 34 95.5 31.5L90 29.2C93.5 33 95 38 95 45V58z', 1.6);
    or(t, 'M55.5 24.2h9V58h-9z', 1.7); or(t, 'M11 52.5h98V58.5h-98z', 1.8); clous(t, [[21.3, 46], [98.7, 46], [60, 30], [60, 39], [33, 55.5], [46, 55.5], [74, 55.5], [87, 55.5]]);
    or(t, 'M54 50h12v9q0 3-6 3t-6-3z', 2); hanzi(t, '福', 60, 55.2, 6.4, '#8a4a10', { a: 0.85 });
  }],
  // L'intérieur du couvercle : soie capitonnée, bord doré
  dedans: [[8, 8, 104, 48], t => {
    t.piece('M12 12h96l-4 40q-.3 2-3 2H19q-2.7 0-3-2z', { m: 'or', c: OR, R: 1.8, ombre: 0, cerne: 0.8 });
    t.piece('M17 16.5h86l-3.2 33q-.2 1.5-2 1.5H22.2q-1.8 0-2-1.5z', { m: 'soie', c: ['#7a1410', '#b32a1c'], R: 6, force: 0.35, ombre: 0.5, cerne: 0.7, amp: 1.6, rel: q => { q.strokeStyle = '#1c1c1c'; q.lineWidth = 0.7; for (let i = -6; i < 14; i++) { q.beginPath(); q.moveTo(i * 10, 10); q.lineTo(i * 10 + 44, 56); q.moveTo(i * 10 + 44, 10); q.lineTo(i * 10, 56); q.stroke(); } } });
  }],
  // Le tas de pièces et de lingots qui dépasse
  tas: [[14, 34, 92, 30], t => {
    const r = alea(12), L = []; for (let i = 0; i < 95; i++) { const u = r() * 2 - 1, x = 60 + u * 40, h = 15 * (1 - u * u * 0.85), y = 61 - r() * h; L.push([x, y, r()]); }
    L.sort((a, b) => a[1] - b[1]);
    for (const [x, y, k] of L) t.dans(q => { q.translate(x, y); q.rotate((k - 0.5) * 1.3); }, () => { t.piece(`M-5 0a5 ${2 + k * 1.7} 0 1 1 10 0v1.1a5 ${2 + k * 1.7} 0 1 1-10 0z`, { m: 'or', c: ['#d99a26', '#b87a18'][k > 0.5 ? 1 : 0], R: 0.8, ombre: 0.5, cerne: 0.7 }); t.piece(`M-5 0a5 ${2 + k * 1.7} 0 1 1 10 0a5 ${2 + k * 1.7} 0 1 1-10 0z`, { m: 'or', c: OR, R: 0.9, ombre: 0, cerne: 0.5 }); });
    for (const [x, y, z] of [[44, 47, 1], [76, 49, 0.9]]) t.dans(q => { q.translate(x, y); q.scale(z, z); }, () => { t.piece('M-10-4q3 5 10 5t10-5q1 7-3 10q-3 2-7 2t-7-2q-4-3-3-10z', { m: 'or', c: '#f6cf5a', R: 3.5, ombre: 0.6, cerne: 0.7 }); t.piece('M-5.5-1.5q0-5 5.5-5t5.5 5q-2.5 2.5-5.5 2.5t-5.5-2.5z', { m: 'or', c: '#f8d667', R: 2.6, ombre: 0.5, cerne: 0.5 }); }); // 元宝
  }],
  // Une sapèque (招财进宝), face
  piece: [[0, 0, 24, 24], t => {
    or(t, `${circ(12, 12, 11.4)}M9.2 9.2h5.6v5.6h-5.6z`, 1.7, { ombre: 0, rel: q => { q.fillStyle = '#5a5a5a'; q.fill(new Path2D(`${circ(12, 12, 9.4)}M8.2 8.2h7.6v7.6h-7.6z`)); }, amp: 1.2 });
    for (const [ch, x, y] of [['招', 12, 5.5], ['财', 18.6, 12.1], ['进', 12, 18.7], ['宝', 5.5, 12.1]]) hanzi(t, ch, x, y, 5, '#8c5410', { ombre: 0 });
  }],
  // L'enveloppe (红包) : le devant, son rabat fermé, le dos du rabat
  enveloppe: [[16, 14, 88, 104], t => {
    t.piece(rect(20, 18, 80, 96, 4), { m: 'papier', c: ['#d8321f', '#b51f14'], R: 2.4, force: 0.5, ombre: 0, cerne: 0.8, alb: q => { q.globalAlpha = 0.5; for (const [x, y, s, f] of [[35, 50, 1, 1], [85, 50, 1, -1], [35, 100, 1.05, 1], [85, 100, 1.05, -1], [60, 106, 0.8, 1]]) nuage(q, x, y, s, f); } });
    const cadre = q => { q.strokeStyle = '#f3c65a'; q.lineWidth = 0.7; q.stroke(new Path2D(rect(23, 21, 74, 90, 2.4))); }; cadre(t.g);
    t.dans(q => { q.translate(60, 74); q.rotate(Math.PI / 4); }, () => { or(t, rect(-16.5, -16.5, 33, 33, 1), 1.8); t.piece(rect(-14, -14, 28, 28, 0.6), { m: 'papier', c: '#bf2216', R: 1.4, force: 0.4, ombre: 0.4, cerne: 0.6 }); });
    hanzi(t, '福', 60, 74.6, 25, '#f7d06a', { ombre: 1 });
  }],
  rabat: [[16, 14, 88, 34], t => {
    t.piece('M20 18h80v9Q80 38 60 45Q40 38 20 27z', { m: 'papier', c: ['#c4281a', '#e0402a'], R: 2.4, force: 0.6, ombre: 0, cerne: 0.9, alb: q => { q.globalAlpha = 0.6; nuage(q, 38, 27, 0.9); nuage(q, 82, 27, 0.9, -1); } });
    t.trait('M22 26.5Q40 36 60 42.5Q80 36 98 26.5', 0.7, '#f3c65a', { eff: [0, 0], atop: true }); or(t, circ(60, 36, 7), 2.6); hanzi(t, '吉', 60, 36.3, 8, '#8a3a10', { a: 0.9 });
  }],
  revers: [[16, 14, 88, 34], t => { t.piece('M20 45h80v-9Q80 25 60 18Q40 25 20 36z', { m: 'papier', c: ['#e8705a', '#c8402c'], R: 2, force: 0.4, ombre: 0, cerne: 0.7, alb: q => { q.globalAlpha = 0.28; for (let i = 0; i < 9; i++) nuage(q, 28 + i * 8, 40 - (i % 2) * 5, 0.42); } }); }],
};
let police;
export async function peinsOuverture(n) {
  police ||= fetch('/fonts/fonts.css').then(r => r.text()).then(c => { const e = document.createElement('style'); e.textContent = c.replace(/url\('/g, "url('/fonts/"); document.head.append(e); return document.fonts.load('700 20px WenKai', '福吉招财进宝'); });
  await police; const [c, f] = OUVERTURE[n], t = new Peintre(c, S); f(t); return t.c;
}
