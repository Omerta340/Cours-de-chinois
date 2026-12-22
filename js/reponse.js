// La réponse, à l'encre : juste, un trait de pinceau doré entoure la case et projette quelques gouttes d'encre et des paillettes d'or ;
// fausse, une goutte d'encre tombe là où l'on a touché et se dilue dans la case. Déclenché par le son de la réponse (sfx, js/fx.js), même son coupé.
const { sin, cos, PI, max, min, hypot, random, atan2 } = Math, rnd = (a, b) => a + random() * (b - a), borne = v => max(0, min(1, v));
const CASES = { ok: '.opt.right, .drill-opt.right, .answer-zone.ok', ko: '.opt.wrong, .drill-opt.wrong, .answer-zone.ko' };
const MARGE = 44, VIE = { ok: 1500, ko: 1450 };
let doigt = [0, 0], fin = null;
if (typeof addEventListener === 'function') addEventListener('pointerdown', e => { doigt = [e.clientX, e.clientY]; }, { passive: true, capture: true });

// La case concernée : dans la fiche ouverte ou la page, la plus proche du doigt
function trouve(quoi) {
  const racine = document.querySelector('#sheet.open') || document; let mieux = null, dist = 1e9;
  for (const e of racine.querySelectorAll(CASES[quoi])) { const r = e.getBoundingClientRect(), d = r.width ? hypot(max(r.left - doigt[0], 0, doigt[0] - r.right), max(r.top - doigt[1], 0, doigt[1] - r.bottom)) : 1e9; if (d < dist) { dist = d; mieux = e; } }
  return mieux;
}
const toile = (w, h, d) => { const c = document.createElement('canvas'); c.width = Math.round(w * d); c.height = Math.round(h * d); const g = c.getContext('2d'); g.scale(d, d); return [c, g]; };
const tache = coul => { const [c, g] = toile(64, 64, 1), d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, `rgba(${coul},1)`); d.addColorStop(0.55, `rgba(${coul},.5)`); d.addColorStop(1, `rgba(${coul},0)`); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return c; };

// Le tour de la case, au pinceau : points réguliers et leur normale ; il part du bas à gauche et dépasse un peu son départ
function contour(w, h, r) {
  const e = 4, W = w + 2 * e, H = h + 2 * e, R = min(r + e, W / 2, H / 2), P = [], add = (x, y, a) => P.push([MARGE - e + x, MARGE - e + y, a]), pas = 2.2;
  const droit = (x0, y0, x1, y1) => { const l = hypot(x1 - x0, y1 - y0), n = max(1, Math.round(l / pas)), a = atan2(y1 - y0, x1 - x0) - PI / 2; for (let i = 0; i < n; i++) add(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, a); };
  const coin = (cx, cy, a0) => { const n = max(2, Math.round(R * PI / 2 / pas)); for (let i = 0; i < n; i++) { const a = a0 + (PI / 2) * i / n; add(cx + cos(a) * R, cy + sin(a) * R, a); } };
  droit(W * 0.2, H, R, H); coin(R, H - R, PI / 2); droit(0, H - R, 0, R); coin(R, R, PI); droit(R, 0, W - R, 0); coin(W - R, R, -PI / 2); droit(W, R, W, H - R); coin(W - R, H - R, 0); droit(W - R, H, W * 0.1, H);
  return P;
}

function juste(w, h, r, d, sombre) {
  const [c, g] = toile(w + 2 * MARGE, h + 2 * MARGE, d), P = contour(w, h, r), N = P.length, L = min(10, 6 + h * 0.06);
  // Les poils : place dans la touffe, couleur (bords sombres, reflet clair), quantité d'encre
  const poils = Array.from({ length: 23 }, (_, i) => { const j = i / 11 - 1, a = 1 - Math.abs(j); return { j: j + rnd(-0.05, 0.05), e: rnd(0.35, 1) * (0.55 + 0.45 * a), c: Math.abs(j) > 0.8 ? '#8a5a12' : j > -0.55 && j < -0.1 ? '#fff0b4' : j < 0.35 ? '#ecbb4e' : '#c78f28', p: rnd(0, 6.3) }; });
  const encre = sombre ? '#f3e6c4' : '#2a221c', eclats = []; let fait = 0;
  const jette = (x, y, a, n) => { for (let i = 0; i < n; i++) { const o = i % 3, v = rnd(50, 190), b = a + rnd(-1.1, 1.1); eclats.push({ x, y, vx: cos(b) * v, vy: sin(b) * v - 40, r: o ? rnd(0.8, 2.6) : rnd(1.6, 3.2), or: !o, rot: rnd(0, 6), t: 0 }); } };
  return (G, t, dt) => {
    const q = borne(t / 430), bout = Math.round((q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2) * (N - 1));
    for (; fait < bout; fait++) {
      const u = fait / N, [x, y, a] = P[fait], [X, Y, b] = P[fait + 1], l = L * (0.55 + 0.45 * sin(u * 9 + 0.6)) * borne(u * 14 + 0.25) * (1 - 0.6 * u ** 6);
      for (const p of poils) { if (p.e < u ** 2.2 * 0.95 * (0.7 + 0.3 * sin(fait * 0.35 + p.p))) continue; g.strokeStyle = p.c; g.globalAlpha = 0.35 + 0.6 * p.e; g.lineWidth = max(0.45, l / 13); const k = p.j * l / 2, dx = X - x + (cos(b) - cos(a)) * k, dy = Y - y + (sin(b) - sin(a)) * k; g.beginPath(); g.moveTo(x + cos(a) * k, y + sin(a) * k); g.lineTo(x + cos(a) * k + dx * 1.12, y + sin(a) * k + dy * 1.12); g.stroke(); }
      if (fait === Math.round(N * 0.36) || fait === Math.round(N * 0.72)) jette(x, y, a, 4); if (fait === N - 2) jette(X, Y, PI, 9);
    }
    G.globalAlpha = borne((1500 - t) / 480); G.drawImage(c, 0, 0, w + 2 * MARGE, h + 2 * MARGE);
    // Un reflet court le long de l'or
    const z = (t - 380) / 520; if (z > 0 && z < 1) { const X = MARGE + z * w * 1.3 - w * 0.15, f = G.createLinearGradient(X - 34, 0, X + 34, 14); f.addColorStop(0, 'rgba(255,255,255,0)'); f.addColorStop(0.5, 'rgba(255,255,240,.95)'); f.addColorStop(1, 'rgba(255,255,255,0)'); G.globalCompositeOperation = 'source-atop'; G.fillStyle = f; G.fillRect(0, 0, w + 2 * MARGE, h + 2 * MARGE); G.globalCompositeOperation = 'source-over'; }
    for (const e of eclats) {
      e.t += dt; e.vx *= 1 - 2.4 * dt; e.vy = e.vy * (1 - 2.4 * dt) + 260 * dt; e.x += e.vx * dt; e.y += e.vy * dt; const a = borne((0.95 - e.t) / 0.4); if (!a) continue;
      G.save(); G.globalAlpha = a; G.translate(e.x, e.y);
      if (e.or) { G.rotate(e.rot + e.t * 5); G.scale(1, 0.25 + 0.75 * Math.abs(sin(e.t * 9 + e.rot))); G.fillStyle = sin(e.t * 9 + e.rot) > 0.5 ? '#fff3c0' : '#dba53a'; G.beginPath(); G.moveTo(-e.r, -e.r * 0.4); G.lineTo(e.r * 0.3, -e.r); G.lineTo(e.r, e.r * 0.3); G.lineTo(-e.r * 0.4, e.r); G.fill(); } // paillette
      else { const v = hypot(e.vx, e.vy), s = 1 + min(1.4, v / 130); G.rotate(atan2(e.vy, e.vx)); G.fillStyle = encre; G.beginPath(); G.ellipse(0, 0, e.r * 0.75 * s, e.r * 0.75 / Math.sqrt(s), 0, 0, 7); G.fill(); } // goutte, étirée par la vitesse
      G.restore();
    }
  };
}

function faux(w, h, r, d, sombre, px, py) {
  const [c, g] = toile(w + 2 * MARGE, h + 2 * MARGE, d), T = [tache(sombre ? '255,150,130' : '38,22,30'), tache(sombre ? '242,97,80' : '150,34,30')], x0 = MARGE + max(14, min(w - 14, px)), y0 = MARGE + max(10, min(h - 10, py)), CHUTE = 170;
  g.beginPath(); g.roundRect ? g.roundRect(MARGE, MARGE, w, h, r) : g.rect(MARGE, MARGE, w, h); g.clip(); // l'encre reste dans la case
  // Des filets qui s'écartent, ralentissent et s'enroulent, comme dans l'eau
  const filets = Array.from({ length: 64 }, (_, i) => { const a = (i / 64) * 2 * PI + rnd(-0.25, 0.25); return { x: x0, y: y0, a, v: rnd(20, 250) * (i % 4 ? 1 : 1.6), r: rnd(1.2, 3), c: i % 3 ? 0 : 1, s: rnd(-2.6, 2.6), p: rnd(0, 6) }; });
  return (G, t, dt) => {
    if (t < CHUTE) { const u = (t / CHUTE) ** 2, y = y0 - 40 * (1 - u); G.globalAlpha = 1; G.fillStyle = sombre ? '#f2816c' : '#2a181c'; G.beginPath(); G.moveTo(x0, y - 9); G.bezierCurveTo(x0 + 1.5, y - 4, x0 + 4, y - 1.5, x0 + 4, y + 1); G.arc(x0, y + 1, 4, 0, PI); G.bezierCurveTo(x0 - 4, y - 1.5, x0 - 1.5, y - 4, x0, y - 9); G.fill(); return; }
    const s = (t - CHUTE) / 1000;
    if (s < 0.75) for (const f of filets) {
      const v = f.v * Math.exp(-3.6 * s); f.a += (f.s * sin(s * 7 + f.p) + 0.9 * sin(f.x * 0.09 + f.p) * cos(f.y * 0.11)) * dt; f.x += cos(f.a) * v * dt; f.y += sin(f.a) * v * dt * 0.8;
      const R = f.r + 13 * s ** 0.8; g.globalAlpha = 0.045 * (1 - s) ** 2 * min(1.6, 9 / R); g.drawImage(T[f.c], f.x - R, f.y - R, 2 * R, 2 * R);
    }
    G.globalAlpha = borne((1450 - t) / 650); G.drawImage(c, 0, 0, w + 2 * MARGE, h + 2 * MARGE);
    // L'onde de la goutte à la surface
    if (s < 0.5) { G.globalAlpha = 0.5 * (1 - s * 2); G.strokeStyle = sombre ? '#ffb3a4' : '#7a3a34'; G.lineWidth = 1.2; G.beginPath(); G.ellipse(x0, y0, 6 + 70 * s, 4 + 42 * s, 0, 0, 7); G.save(); const k = new Path2D(); k.rect(MARGE, MARGE, w, h); G.clip(k); G.stroke(); G.restore(); }
  };
}

export function reponse(quoi) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calme')) return;
  let el = trouve(quoi); if (!el) return;
  fin?.();
  const b = el.getBoundingClientRect(), w = b.width, h = b.height, st = getComputedStyle(el), r = min(parseFloat(st.borderTopLeftRadius) || 12, h / 2), d = min(3, devicePixelRatio || 1);
  const sombre = (st.color.match(/\d+/g) || [0]).slice(0, 3).reduce((s, v) => s + +v, 0) > 380; // texte clair : fond sombre
  const [c, G] = toile(w + 2 * MARGE, h + 2 * MARGE, d), effet = quoi === 'ok' ? juste(w, h, r, d, sombre) : faux(w, h, r, d, sombre, doigt[0] - b.left, doigt[1] - b.top);
  c.className = 'rep-canevas'; c.setAttribute('aria-hidden', 'true'); c.style.width = `${w + 2 * MARGE}px`; c.style.height = `${h + 2 * MARGE}px`; document.body.append(c);
  const t0 = performance.now(); let avant = t0, stop = false; fin = () => { stop = true; c.remove(); };
  const image = now => {
    if (stop) return;
    if (!el.isConnected) el = trouve(quoi); // la page a été redessinée
    const t = now - t0; if (!el || t > VIE[quoi]) return fin();
    const p = el.getBoundingClientRect(); c.style.transform = `translate(${p.left - MARGE}px, ${p.top - MARGE}px)`;
    G.globalAlpha = 1; G.clearRect(0, 0, w + 2 * MARGE, h + 2 * MARGE); effet(G, max(0, t), min(0.034, max(0, now - avant) / 1000)); avant = now; requestAnimationFrame(image);
  };
  requestAnimationFrame(image);
}
