// Calligraphie au pinceau (书法) : tracer au doigt avec un effet d'encre, la note du maître, et des rouleaux à garder.
import { $, esc, icon, hz, showHz, sayBtn, pinyinHTML, load, save, toast, openSheet, closeSheet, state, rerender, art, glide } from '../core.js';
import { today } from '../store.js';
import { reward, profile, levelInfo, gradeOf, registerFact } from '../game.js';
import { writerHTML, mountWriter, animate } from '../writer.js';
import { sfx } from '../fx.js';
import { tx } from '../i18n.js';

// [caractère, pinyin, sens]
export const CALLI_CHARS = [
  ['永', 'yong3', tx('éternité')], ['福', 'fu2', tx('bonheur')], ['爱', 'ai4', tx('amour')], ['和', 'he2', tx('harmonie')],
  ['龙', 'long2', tx('dragon')], ['心', 'xin1', tx('cœur')], ['山', 'shan1', tx('montagne')], ['水', 'shui3', tx('eau')],
  ['火', 'huo3', tx('feu')], ['木', 'mu4', tx('arbre')], ['日', 'ri4', tx('soleil')], ['月', 'yue4', tx('lune')],
  ['天', 'tian1', tx('ciel')], ['人', 'ren2', tx('personne')], ['大', 'da4', tx('grand')], ['中', 'zhong1', tx('milieu')],
  ['美', 'mei3', tx('beauté')], ['道', 'dao4', tx('la voie')], ['梦', 'meng4', tx('rêve')], ['春', 'chun1', tx('printemps')],
  ['家', 'jia1', tx('maison, famille')], ['学', 'xue2', tx('étudier')], ['静', 'jing4', tx('calme')], ['一', 'yi1', tx('un')],
];

// Les quatre appréciations de la critique chinoise classique
const GRADES = [
  { min: 88, zh: '神品', py: 'shen2 pin3', fr: tx('Œuvre divine') },
  { min: 72, zh: '妙品', py: 'miao4 pin3', fr: tx('Œuvre remarquable') },
  { min: 55, zh: '能品', py: 'neng2 pin3', fr: tx('Œuvre habile') },
  { min: 0, zh: '习作', py: 'xi2 zuo4', fr: tx('Exercice') },
];
const gradeFor = score => GRADES.find(g => score >= g.min);

const scrolls = load('scrolls', []); // rouleaux gardés : { id, ch, score, grade, day, img }
export const scrollCount = () => scrolls.length;
registerFact('scrolls', scrollCount);
const MAX_SCROLLS = 12;

const C = {
  ch: load('calliChar', '永'),
  strokes: [], // traits du dessin en cours : [{ pts: [{ x, y, t, p, pen }] }] (coordonnées de 0 à 1)
  ghost: load('calliGhost', true),
  glyph: null, // données du caractère (traits de référence)
  result: null,
  judgedAt: -1,
};
const charInfo = ch => CALLI_CHARS.find(c => c[0] === ch) || CALLI_CHARS[0];

/* ---------- Pinceau ---------- */

const INK = '#1b1612';

// Générateur pseudo-aléatoire : un même trait se redessine toujours à l'identique
function rng(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

class Brush {
  constructor(ctx, W, seed) { this.ctx = ctx; this.W = W; this.base = W * 0.052; this.rand = rng(seed); }
  dot(x, y, r, a = 1) {
    const c = this.ctx;
    c.globalAlpha = a;
    c.beginPath();
    c.arc(x, y, Math.max(0.4, r), 0, Math.PI * 2);
    c.fill();
  }
  begin(p) {
    this.ctx.fillStyle = INK;
    this.prev = p;
    this.w = this.base * (p.pen && p.p ? 0.5 + p.p : 1.05);
    this.v = 0;
    this.dist = 0;
    // la goutte d'encre du début, quand le pinceau touche le papier
    this.dot(p.x * this.W, p.y * this.W, this.w * 0.55, 0.95);
  }
  to(p) {
    const W = this.W, q = this.prev;
    const x0 = q.x * W, y0 = q.y * W, x1 = p.x * W, y1 = p.y * W;
    const d = Math.hypot(x1 - x0, y1 - y0);
    if (d < 0.5) return;
    const dt = Math.max(4, p.t - q.t);
    const v = (d / (W / 340)) / dt; // vitesse en px/ms, ramenée à un papier de 340 px
    this.v = this.v * 0.6 + v * 0.4;
    const press = p.pen && p.p ? 0.45 + p.p : 1;
    // Le pinceau, tenu en biais : fin quand il descend vers la gauche (撇), large vers la droite (捺)
    const dirF = 0.78 + 0.36 * Math.abs(Math.sin(Math.atan2(y1 - y0, x1 - x0) + Math.PI / 4));
    // On appuie en posant le pinceau (顿笔), puis le trait s'allège
    this.dist += d;
    const startF = this.dist < this.base * 1.6 ? 1.16 - 0.16 * (this.dist / (this.base * 1.6)) : 1;
    const target = this.base * Math.min(1.2, Math.max(0.32, 1.18 - this.v * 0.5)) * press * dirF * startF;
    const w0 = this.w, w1 = w0 + (target - w0) * 0.3;
    const steps = Math.max(1, Math.ceil(d / Math.max(0.7, Math.min(w0, w1) * 0.16)));
    const nx = -(y1 - y0) / d, ny = (x1 - x0) / d;
    const dry = this.v > 1.5; // trait rapide : effet de « blanc volant » (飞白)
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const r = (w0 + (w1 - w0) * t) / 2;
      if (dry) {
        for (let k = -3; k <= 3; k++) {
          if (this.rand() < Math.min(0.45, (this.v - 1.5) * 0.25)) continue;
          this.dot(x + nx * k * r * 0.3, y + ny * k * r * 0.3, r * 0.22, 0.85);
        }
      } else {
        if (s % 3 === 0) this.dot(x, y, r * 1.14, 0.07); // l'encre qui boit un peu dans le papier
        this.dot(x, y, r * (0.97 + this.rand() * 0.06), 1);
      }
    }
    this.w = w1;
    this.dir = [(x1 - x0) / d, (y1 - y0) / d];
    this.prev = p;
  }
  end() {
    // la pointe du pinceau qui se relève : le trait s'affine
    if (!this.dir) return;
    const p = this.prev, W = this.W;
    const len = Math.min(this.base * 1.3, Math.max(this.base * 0.15, this.v * this.base * 0.7));
    const n = Math.ceil(len / 0.8);
    for (let s = 1; s <= n; s++) {
      const t = s / n;
      this.dot(p.x * W + this.dir[0] * len * t, p.y * W + this.dir[1] * len * t, (this.w / 2) * (1 - t) ** 1.4, 1);
    }
    this.ctx.globalAlpha = 1;
  }
}

function paint(ctx, W, strokes) {
  ctx.clearRect(0, 0, W, W);
  strokes.forEach((s, i) => {
    const b = new Brush(ctx, W, i + 1);
    b.begin(s.pts[0]);
    for (let k = 1; k < s.pts.length; k++) b.to(s.pts[k]);
    b.end();
  });
}

/* ---------- Modèle (données de tracé du caractère) ---------- */

const glyphCache = {};
async function loadGlyph(ch) {
  if (glyphCache[ch]) return glyphCache[ch];
  const r = await fetch(`strokes/${encodeURIComponent(ch)}.json`);
  if (!r.ok) throw new Error('tracé');
  glyphCache[ch] = await r.json();
  return glyphCache[ch];
}

/* ---------- Note du maître ---------- */

function mask(N, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const x = c.getContext('2d', { willReadFrequently: true });
  draw(x);
  const d = x.getImageData(0, 0, N, N).data;
  const m = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) m[i] = d[i * 4 + 3] > 60 ? 1 : 0;
  return m;
}
function dilate(m, N, r) {
  const out = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!m[y * N + x]) continue;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const yy = y + dy, xx = x + dx;
      if (yy >= 0 && yy < N && xx >= 0 && xx < N && dx * dx + dy * dy <= r * r) out[yy * N + xx] = 1;
    }
  }
  return out;
}

export function judge(inkCanvas, glyph, drawn, tol = 2) {
  const N = 128;
  const ref = mask(N, x => {
    x.setTransform(N / 1024, 0, 0, -N / 1024, 0, (900 * N) / 1024);
    x.fillStyle = '#000';
    glyph.strokes.forEach(s => x.fill(new Path2D(s)));
  });
  const user = mask(N, x => x.drawImage(inkCanvas, 0, 0, N, N));
  const rd = dilate(ref, N, tol), ud = dilate(user, N, tol);
  let u = 0, r = 0, uIn = 0, rIn = 0;
  for (let i = 0; i < N * N; i++) {
    if (user[i]) { u++; if (rd[i]) uIn++; }
    if (ref[i]) { r++; if (ud[i]) rIn++; }
  }
  const expected = glyph.strokes.length;
  if (!u) return { score: 0, precision: 0, coverage: 0, expected, drawn };
  const P = uIn / u, R = rIn / r;
  const F = P + R ? (2 * P * R) / (P + R) : 0;
  const strokeFactor = 1 - Math.min(1, Math.abs(drawn - expected) / expected) * 0.35;
  // Échelle étalonnée : tracé fidèle ≈ 98, léger tremblement ≈ 88, trait décalé ≈ 60-80, approximatif ≈ 40
  const k = Math.min(1, Math.max(0, (F - 0.45) / 0.54));
  const score = Math.max(1, Math.round(100 * k ** 1.6 * strokeFactor));
  return { score, precision: P, coverage: R, expected, drawn };
}

function comments(res) {
  const out = [];
  if (!res.drawn) return [tx('Le papier est encore blanc : tracez le caractère avec le doigt.')];
  if (res.drawn !== res.expected) out.push(tx('Ce caractère compte {n} trait ; vous en avez tracé {d}.|Ce caractère compte {n} traits ; vous en avez tracé {d}.', { n: res.expected, d: res.drawn }));
  if (res.precision < 0.75) out.push(tx('Votre pinceau sort de la forme : restez plus près du modèle.'));
  if (res.coverage < 0.75) out.push(tx('Il manque des parties du caractère.'));
  if (res.score >= 88) out.push(tx('Un trait vivant et équilibré. 太棒了 !'));
  else if (res.score >= 72) out.push(tx('Belle maîtrise ! Encore un peu de précision pour atteindre l’excellence.'));
  else if (res.score >= 55) out.push(tx('La structure est là. Travaillez la régularité de vos traits.'));
  else out.push(tx('Courage : un calligraphe recommence cent fois le même caractère.'));
  return out;
}

/* ---------- Vue ---------- */

const frText = s => esc(s).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${showHz(run)}</span>`);

function resultHTML() {
  const res = C.result;
  if (!res) return '';
  const g = gradeFor(res.score);
  return `
    <div class="card calli-result">
      <div class="calli-verdict">
        <span class="calli-grade-seal">${showHz(g.zh)}</span>
        <div><p class="eyebrow">${tx('La note du maître · 老师')}</p><b class="calli-score">${res.score} / 100</b><span class="small">${g.fr} · <span class="hz">${hz(g.zh, g.py)}</span></span></div>
      </div>
      <ul class="calli-comments small">${comments(res).map(c => `<li>${frText(c)}</li>`).join('')}</ul>
      ${res.score ? `<button class="btn wide" data-act="calli-keep">${art('rouleau')} ${tx('Encadrer en rouleau')}</button>` : ''}
    </div>`;
}

function galleryHTML() {
  if (!scrolls.length) return `<p class="muted small">${tx('Vos plus beaux caractères, encadrés en rouleau, apparaîtront ici.')}</p>`;
  return `<div class="scroll-gallery">${[...scrolls].reverse().map(s => `
    <button class="mini-scroll" data-act="calli-scroll" data-id="${s.id}" aria-label="${tx('Rouleau')} ${esc(s.ch)}">
      <i class="ms-rod"></i><span class="ms-paper"><img src="${s.img}" alt=""><b class="ms-seal">${showHz(gradeFor(s.score).zh)}</b></span><i class="ms-rod"></i>
    </button>`).join('')}</div>`;
}

export function viewPinceau() {
  const [ch, py, fr] = charInfo(C.ch);
  setTimeout(mountPaper, 0);
  return `
    <section class="hero">
      <p class="eyebrow">${tx('书法 · Calligraphie')}</p>
      <h2>${tx('L’art du pinceau')}</h2>
      <p>${tx('Tracez le caractère avec le doigt, comme avec un pinceau : lentement pour un trait épais, vite pour un trait fin. Puis demandez l’avis du maître.')}</p>
    </section>
    <div class="calli-picker">${CALLI_CHARS.map(([c, , f]) => `
      <button class="calli-pick ${c === C.ch ? 'on' : ''}" data-act="calli-char" data-ch="${c}" aria-label="${esc(f)}"><span class="hz">${hz(c)}</span></button>`).join('')}
    </div>
    <div class="calli-head">
      <span class="hz calli-model-zh">${hz(ch, py)}</span>
      <span>${pinyinHTML(py)} ${sayBtn(ch)}<br><b>${esc(fr)}</b></span>
    </div>
    ${ch === '永' ? `<p class="note small">${frText(tx('永 (« éternité ») contient les huit traits fondamentaux du pinceau : c’est par lui que commencent tous les calligraphes (永字八法).'))}</p>` : ''}
    <div class="calli-paper ${C.ghost ? 'ghost-on' : ''}" id="calli-paper">
      <svg class="calli-grid" viewBox="0 0 100 100" aria-hidden="true"><path d="M0 50H100M50 0V100M0 0L100 100M100 0L0 100"/></svg>
      <svg class="calli-ghost" viewBox="0 0 1024 1024" aria-hidden="true"><g transform="translate(0, 900) scale(1, -1)"></g></svg>
      <canvas id="calli-canvas" aria-label="${tx('Papier de calligraphie : tracez le caractère {ch}', { ch: esc(ch) })}"></canvas>
      <span class="calli-stamp" aria-hidden="true"></span>
    </div>
    <div class="calli-tools">
      <button class="chip" data-act="calli-undo">${icon('back')} ${tx('Annuler')}</button>
      <button class="chip" data-act="calli-clear">${icon('close')} ${tx('Effacer')}</button>
      <button class="chip ${C.ghost ? 'on' : ''}" data-act="calli-ghost" id="calli-ghost-btn">${tx('Modèle')}</button>
      <button class="chip" data-act="calli-order">${icon('brush')} ${tx('Ordre des traits')}</button>
    </div>
    <button class="btn wide" data-act="calli-judge">${icon('check')} ${tx('Faire noter par le maître')}</button>
    <div id="calli-result">${resultHTML()}</div>
    <h3 class="section-title">${tx('Mes rouleaux')} <span class="muted small">${scrolls.length} / ${MAX_SCROLLS}</span></h3>
    <div id="calli-gallery">${galleryHTML()}</div>`;
}

/* ---------- Papier : dessin au doigt ---------- */

let paper = null;
function mountPaper() {
  const cv = document.getElementById('calli-canvas');
  if (!cv || cv.dataset.ready) return;
  cv.dataset.ready = '1';
  const W = Math.round(cv.clientWidth * Math.min(3, window.devicePixelRatio || 1)) || 600;
  cv.width = cv.height = W;
  const ctx = cv.getContext('2d');
  paper = { cv, ctx, W, cur: null };
  paint(ctx, W, C.strokes);
  stampSeal(false);

  const pos = e => {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, t: e.timeStamp || performance.now(), p: e.pressure, pen: e.pointerType === 'pen' };
  };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault();
    cv.setPointerCapture?.(e.pointerId);
    const p = pos(e);
    const stroke = { pts: [p] };
    C.strokes.push(stroke);
    paper.cur = { stroke, brush: new Brush(ctx, W, C.strokes.length) };
    paper.cur.brush.begin(p);
    clearVerdict();
  });
  cv.addEventListener('pointermove', e => {
    if (!paper.cur) return;
    e.preventDefault();
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of list.length ? list : [e]) {
      const p = pos(ev);
      paper.cur.stroke.pts.push(p);
      paper.cur.brush.to(p);
    }
  });
  const up = () => {
    if (!paper.cur) return;
    paper.cur.brush.end();
    paper.cur = null;
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);

  loadGlyph(C.ch).then(gl => {
    C.glyph = gl;
    const g = document.querySelector('.calli-ghost g');
    if (g) g.innerHTML = gl.strokes.map(d => `<path d="${d}"/>`).join('');
  }).catch(() => toast(tx('Modèle indisponible pour ce caractère.')));
}

function clearVerdict() {
  if (!C.result) return;
  C.result = null;
  const box = document.getElementById('calli-result');
  if (box) box.innerHTML = '';
  stampSeal(false);
}

function stampSeal(animate) {
  const el = document.querySelector('.calli-stamp');
  if (!el) return;
  if (!C.result || !C.result.score) { el.className = 'calli-stamp'; el.textContent = ''; return; }
  el.textContent = showHz(gradeFor(C.result.score).zh);
  el.className = `calli-stamp on ${animate ? 'stamping' : ''}`;
}

/* ---------- Rouleau (image à garder ou partager) ---------- */

const CN_DIGITS = '〇一二三四五六七八九';
function chineseDate(day) {
  const d = new Date(day * 86400000);
  const y = String(d.getUTCFullYear()).split('').map(n => CN_DIGITS[n]).join('');
  const num = n => (n <= 10 ? (n === 10 ? '十' : CN_DIGITS[n]) : n < 20 ? '十' + CN_DIGITS[n - 10] : CN_DIGITS[Math.floor(n / 10)] + '十' + (n % 10 ? CN_DIGITS[n % 10] : ''));
  return `${y}年${num(d.getUTCMonth() + 1)}月${num(d.getUTCDate())}日`;
}

async function drawScroll(s) {
  const W = 720, H = 1280;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  try { await document.fonts.load('40px WenKai', showHz(s.ch) + chineseDate(s.day) + '神妙能习品作'); } catch { /* polices système */ }
  // mur
  const wall = x.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#efe6d3'); wall.addColorStop(1, '#ded0b4');
  x.fillStyle = wall; x.fillRect(0, 0, W, H);
  // cordon d'accroche
  x.strokeStyle = '#6b4a2b'; x.lineWidth = 3;
  x.beginPath(); x.moveTo(200, 150); x.lineTo(360, 60); x.lineTo(520, 150); x.stroke();
  x.fillStyle = '#6b4a2b'; x.beginPath(); x.arc(360, 58, 7, 0, Math.PI * 2); x.fill();
  // soie de montage (brocart)
  const silk = x.createLinearGradient(110, 0, 610, 0);
  silk.addColorStop(0, '#5d2620'); silk.addColorStop(0.5, '#7b3128'); silk.addColorStop(1, '#5d2620');
  x.fillStyle = silk; x.fillRect(120, 160, 480, 1010);
  x.strokeStyle = 'rgba(230,190,120,.14)'; x.lineWidth = 1;
  for (let k = -1000; k < 1000; k += 22) { x.beginPath(); x.moveTo(120 + k, 160); x.lineTo(120 + k + 1010, 1170); x.stroke(); x.beginPath(); x.moveTo(600 - k, 160); x.lineTo(600 - k - 1010, 1170); x.stroke(); }
  x.fillStyle = silk; x.fillRect(120, 160, 480, 10); x.fillRect(120, 1160, 480, 10);
  // liserés dorés
  x.strokeStyle = '#c9a052'; x.lineWidth = 3; x.strokeRect(150, 250, 420, 820);
  // papier de riz
  x.fillStyle = '#f6eedb'; x.fillRect(156, 256, 408, 808);
  const r = rng(s.id % 9973);
  for (let k = 0; k < 1400; k++) { x.fillStyle = `rgba(120,95,60,${0.03 + r() * 0.05})`; x.fillRect(156 + r() * 408, 256 + r() * 808, 1 + r() * 2, 1 + r() * 2); }
  // le caractère
  const img = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = s.img; });
  if (img) x.drawImage(img, 210, 330, 340, 340);
  // inscription verticale : la date
  x.fillStyle = '#3b3129'; x.font = '26px WenKai, serif'; x.textAlign = 'center';
  [...chineseDate(s.day)].forEach((ch, i) => x.fillText(ch, 188, 320 + i * 30));
  // sceau de l'artiste : son grade impérial
  const artist = showHz(gradeOf(levelInfo().lv).hz);
  const sealY = 320 + chineseDate(s.day).length * 30 + 10;
  x.fillStyle = '#b8301c'; x.fillRect(170, sealY, 38, 26 * artist.length + 14);
  x.fillStyle = '#f8e3c0'; x.font = '24px WenKai, serif';
  [...artist].forEach((ch, i) => x.fillText(ch, 189, sealY + 31 + i * 26));
  // sceau d'appréciation
  const g = gradeFor(s.score);
  x.save(); x.translate(520, 300); x.rotate(-0.06);
  x.strokeStyle = '#b8301c'; x.lineWidth = 4; x.strokeRect(-34, -34, 68, 68);
  x.fillStyle = '#b8301c'; x.font = '28px WenKai, serif';
  x.fillText(showHz(g.zh[0]), 0, -4); x.fillText(showHz(g.zh[1]), 0, 26);
  x.restore();
  // légende
  const fr = charInfo(s.ch)[2];
  x.fillStyle = '#5b4a36'; x.font = '600 30px system-ui, -apple-system, "Helvetica Neue", sans-serif';
  x.fillText(`${fr}`, 380, 740);
  x.font = '600 22px system-ui, -apple-system, "Helvetica Neue", sans-serif';
  x.fillText(`${s.score} / 100 · ${g.fr}`, 380, 780);
  const name = profile()?.name;
  if (name) { x.font = '600 22px system-ui, -apple-system, "Helvetica Neue", sans-serif'; x.fillText(tx('par {nom}', { nom: name }), 380, 1010); }
  // baguettes de bois
  const rod = (y) => {
    const gr = x.createLinearGradient(0, y - 12, 0, y + 12);
    gr.addColorStop(0, '#7a5232'); gr.addColorStop(0.5, '#4a2f1b'); gr.addColorStop(1, '#2f1d10');
    x.fillStyle = gr; x.fillRect(100, y - 11, 520, 22);
    x.fillStyle = '#2f1d10';
    x.beginPath(); x.ellipse(96, y, 12, 15, 0, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.ellipse(624, y, 12, 15, 0, 0, Math.PI * 2); x.fill();
  };
  rod(160); rod(1172);
  x.fillStyle = '#8a7660'; x.font = '500 20px Inter, sans-serif';
  x.fillText(`Zhōngwén · ${showHz('书法')}`, 360, 1240);
  return new Promise(res => c.toBlob(res, 'image/png'));
}

async function openScroll(id) {
  const s = scrolls.find(x => x.id === id);
  if (!s) return;
  openSheet(`<div class="sheet-body"><p class="muted">${tx('Préparation du rouleau…')}</p></div>`);
  const blob = await drawScroll(s);
  const url = URL.createObjectURL(blob);
  openSheet(`
    <div class="sheet-body">
      <h2>${tx('Rouleau')} <span class="hz">${hz(s.ch)}</span></h2>
      <img class="share-img scroll-img" src="${url}" alt="${tx('Rouleau de calligraphie du caractère {ch}', { ch: esc(s.ch) })}">
      <p class="small muted">${tx('Appuyez longuement sur l’image pour l’enregistrer dans vos photos.')}</p>
      <div class="row-center">
        ${navigator.share ? `<button class="btn" data-act="calli-share" data-id="${s.id}">${tx('Partager')}</button>` : ''}
        <button class="btn ghost" data-act="calli-delete" data-id="${s.id}">${tx('Retirer')}</button>
      </div>
    </div>`);
}

/* ---------- Actions ---------- */

export const pinceauActions = {
  'calli-open'() { state.tab = 'logique'; state.logicSec = 'pinceau'; save('logicSec', 'pinceau'); rerender(false); window.scrollTo(0, 0); },
  'calli-char'(el) {
    C.ch = el.dataset.ch; save('calliChar', C.ch);
    C.strokes = []; C.result = null; C.glyph = null;
    rerender();
  },
  'calli-undo'() {
    if (!paper || !C.strokes.length) return;
    C.strokes.pop();
    paint(paper.ctx, paper.W, C.strokes);
    clearVerdict();
  },
  'calli-clear'() {
    if (!paper) return;
    C.strokes = [];
    paint(paper.ctx, paper.W, C.strokes);
    clearVerdict();
  },
  'calli-ghost'() {
    C.ghost = !C.ghost; save('calliGhost', C.ghost);
    $('#calli-paper')?.classList.toggle('ghost-on', C.ghost);
    $('#calli-ghost-btn')?.classList.toggle('on', C.ghost);
  },
  'calli-order'() {
    openSheet(`<div class="sheet-body"><h2>${tx('Ordre des traits')} <span class="hz">${hz(C.ch)}</span></h2>${writerHTML('calli-order')}
      <button class="btn" data-act="calli-order-replay">${icon('redo')} ${tx('Revoir')}</button></div>`);
    mountWriter('calli-order', C.ch).then(w => { if (w) animate(); });
  },
  'calli-order-replay'() { animate(); },
  async 'calli-judge'() {
    if (!paper) return;
    if (!C.strokes.length) { toast(tx('Tracez d’abord le caractère sur le papier.')); return; }
    try { C.glyph = C.glyph || await loadGlyph(C.ch); } catch { toast(tx('Modèle indisponible pour ce caractère.')); return; }
    C.result = judge(paper.cv, C.glyph, C.strokes.length);
    const box = document.getElementById('calli-result');
    if (box) box.innerHTML = resultHTML();
    stampSeal(true);
    sfx('coin');
    // Une récompense par dessin (pas à chaque nouvelle demande pour le même dessin)
    const sig = C.strokes.length * 100000 + C.strokes.reduce((n, s) => n + s.pts.length, 0);
    const score = C.result.score;
    if (C.judgedAt !== sig && score) { C.judgedAt = sig; setTimeout(() => reward('trace', { perfect: score >= 88, shenpin: score >= 88 }), 500); }
    setTimeout(() => box?.scrollIntoView({ behavior: glide(), block: 'nearest' }), 80);
  },
  'calli-keep'() {
    if (!paper || !C.result) return;
    const small = document.createElement('canvas');
    small.width = small.height = 300;
    small.getContext('2d').drawImage(paper.cv, 0, 0, 300, 300);
    const s = { id: Date.now(), ch: C.ch, score: C.result.score, day: today(), img: small.toDataURL('image/png') };
    scrolls.push(s);
    while (scrolls.length > MAX_SCROLLS) scrolls.shift();
    save('scrolls', scrolls);
    if (load('scrolls', []).length !== scrolls.length) toast(tx('Mémoire pleine : retirez un ancien rouleau.'));
    const gal = document.getElementById('calli-gallery');
    if (gal) gal.innerHTML = galleryHTML();
    openScroll(s.id);
  },
  'calli-scroll'(el) { openScroll(Number(el.dataset.id)); },
  async 'calli-share'(el) {
    const s = scrolls.find(x => x.id === Number(el.dataset.id));
    if (!s) return;
    const blob = await drawScroll(s);
    const file = new File([blob], `calligraphie-${s.ch}.png`, { type: 'image/png' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: tx('Ma calligraphie') });
      else toast(tx('Appuyez longuement sur l’image pour l’enregistrer.'));
    } catch { /* partage annulé */ }
  },
  'calli-delete'(el) {
    const i = scrolls.findIndex(x => x.id === Number(el.dataset.id));
    if (i < 0) return;
    scrolls.splice(i, 1);
    save('scrolls', scrolls);
    closeSheet();
    const gal = document.getElementById('calli-gallery');
    if (gal) gal.innerHTML = galleryHTML();
    toast(tx('Rouleau retiré.'));
  },
};
