// Ouvrir le coffre du jour, une enveloppe rouge ou le sac surprise : l'objet arrive, frémit, s'ouvre pour de vrai (couvercle, rabat), la lumière sort et les pièces jaillissent.
// ouverture(quoi, pièces) → promesse tenue quand il faut montrer le gain. Un toucher passe la scène ; rien si les animations sont réduites. Images : art/ouverture (tools/hd/ouverture.js).
import { sfx, buzz } from './fx.js';

const { sin, cos, PI, max, min, abs, random } = Math, rnd = (a, b) => a + random() * (b - a), borne = v => max(0, min(1, v));
const doux = (t, a, b) => { const v = borne((t - a) / (b - a)); return v * v * (3 - 2 * v); };
const ressort = (t, a, d, f = 13) => { const v = (t - a) / d; return v <= 0 ? 0 : 1 - Math.exp(-5.2 * v) * cos(f * v); }; // dépasse un peu, puis se pose
// Les images, leur cadre (repère de tools/hd/ouverture.js) ; quand : ouverture et fin (ms) ; sol : le bas de l'objet ; bouche : d'où sort la lumière
const CADRES = { corps: [8, 54, 104, 52], couvercle: [8, 20, 104, 42], dedans: [8, 8, 104, 48], tas: [14, 34, 92, 30], piece: [0, 0, 24, 24], enveloppe: [16, 14, 88, 104], rabat: [16, 14, 88, 34], revers: [16, 14, 88, 34] };
const SCENES = {
  coffre: { im: ['corps', 'couvercle', 'dedans', 'tas', 'piece'], quand: [900, 2250], sol: 101, bouche: [60, 52, 40], u: 150 },
  enveloppe: { im: ['enveloppe', 'rabat', 'revers', 'piece'], quand: [820, 2050], sol: 114, bouche: [60, 20, 34], u: 165 },
  sac: { im: ['piece'], quand: [820, 1950], sol: 104, bouche: [60, 30, 12], u: 165 },
};
const charge = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
const petite = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
let enCours = false;

export async function ouverture(quoi, pieces = 20) {
  if (enCours || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calme')) return;
  enCours = true;
  try {
    const S = SCENES[quoi], I = {}, attente = new Promise((_, non) => setTimeout(non, 1500)); // images introuvables : on montre le gain sans attendre
    await Promise.race([Promise.all([...S.im.map(async n => { I[n] = await charge(`art/ouverture/${n}.webp`); }), quoi === 'sac' && charge('art/fudai.webp').then(i => { I.sac = i; })]), attente]);
    await joue(quoi, S, I, pieces);
  } catch { /* le gain s'affiche quand même */ } finally { enCours = false; }
}

function joue(quoi, S, I, pieces) {
  const W = innerWidth, H = innerHeight, d = min(3, devicePixelRatio || 1, Math.sqrt(3.4e6 / (W * H))), c = petite(Math.round(W * d), Math.round(H * d), () => {}), g = c.getContext('2d');
  c.className = 'fx-canevas ouverture'; c.setAttribute('aria-hidden', 'true'); document.body.append(c);
  const u = min(W, 440) / S.u, X0 = W / 2 - 60 * u, Y0 = H * 0.6 - S.sol * u, [T1, FIN] = S.quand, [bx, by, bl] = S.bouche, n = max(14, min(46, Math.round(pieces * 0.8)));
  const or = petite(128, 128, q => { const a = q.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, 'rgba(255,240,190,1)'); a.addColorStop(0.2, 'rgba(255,214,110,.6)'); a.addColorStop(0.55, 'rgba(255,170,50,.16)'); a.addColorStop(1, 'rgba(255,150,30,0)'); q.fillStyle = a; q.fillRect(0, 0, 128, 128); });
  const flanc = petite(96, 96, q => { q.drawImage(I.piece, 0, 0, 96, 96); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(120,66,10,.62)'; q.fillRect(0, 0, 96, 96); }); // la même pièce, dans l'ombre : son épaisseur
  const halo = (x, y, r, a) => { if (a <= 0.01) return; g.globalCompositeOperation = 'lighter'; g.globalAlpha = min(1, a); g.drawImage(or, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
  const img = (k, dy = 0, sy = 1, ancre = 0, l = 1) => { const [x, y, w, h] = CADRES[k]; if (abs(sy) < 0.01) return; g.save(); g.translate(60, ancre + dy); g.scale(l, sy); g.drawImage(I[k], x - 60, y - ancre, w, h); g.restore(); };
  // Les pièces : une gerbe, puis quelques-unes encore ; elles tournoient, rebondissent et se couchent
  const P = Array.from({ length: n }, (_, i) => { const a = -PI / 2 + rnd(-0.62, 0.62), v = rnd(250, 520) * u / 2.6, z = rnd(0.75, 1.25); return { t: T1 + 40 + (i < n * 0.55 ? rnd(0, 160) : rnd(160, 620)), x: X0 + (bx + rnd(-0.7, 0.7) * bl) * u, y: Y0 + (by + 4) * u, vx: cos(a) * v * 1.05, vy: sin(a) * v * 1.35, r: 5.2 * u * z, z, rot: rnd(0, 6), vr: rnd(-3, 3), f: rnd(0, 6), vf: rnd(7, 15), sol: Y0 + (S.sol + rnd(-3, 9)) * u, pose: 0 }; });
  const L = Array.from({ length: 26 }, () => ({ t: T1 + rnd(0, 500), a: -PI / 2 + rnd(-1, 1), v: rnd(60, 260) * u / 2.6, r: rnd(0.5, 1.5) * u, p: rnd(0, 6) })); // poussière d'or
  const sons = [T1, T1 + 130, T1 + 280, T1 + 460, T1 + 680]; let ouvert = false;

  const dessine = (t, dt) => {
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    const cx = X0 + bx * u, cy = Y0 + by * u, lum = doux(t, T1 - 40, T1 + 260), f = g.createRadialGradient(cx, cy, 0, cx, cy, max(W, H) * 0.8);
    const nuit = doux(t, 0, 260); f.addColorStop(0, `rgba(${44 + 50 * lum},${16 + 26 * lum},12,${0.78 * nuit})`); f.addColorStop(1, `rgba(14,8,14,${0.86 * nuit})`); g.fillStyle = f; g.fillRect(0, 0, W, H);
    // Rayons
    if (lum) { g.save(); g.translate(cx, cy); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const a = -PI / 2 + ((i + 0.5) / 16 - 0.5) * (quoi === 'coffre' ? 2.7 : 2.3) + 0.09 * sin(t * 0.0011 + i * 2), l = (0.55 + 0.45 * sin(t * 0.0023 + i * 1.9)) * lum, R = H * (0.42 + 0.2 * sin(i * 3.7)), e = 0.035 + 0.03 * abs(sin(i * 2.3)), q = g.createLinearGradient(0, 0, cos(a) * R, sin(a) * R); q.addColorStop(0, `rgba(255,222,130,${0.34 * l})`); q.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(-sin(a) * bl * u * 0.24, 0); g.lineTo(cos(a - e) * R, sin(a - e) * R); g.lineTo(cos(a + e) * R, sin(a + e) * R); g.lineTo(sin(a) * bl * u * 0.24, 0); g.fill(); } g.restore(); }
    halo(cx, cy, 78 * u * (0.9 + 0.1 * sin(t * 0.006)), 0.62 * lum);
    // L'objet : il tombe et s'écrase un peu, frémit de plus en plus, sursaute en s'ouvrant
    const y = -(1 - doux(t, 0, 260)) * 70 * u, ec = t > 250 ? Math.exp(-(t - 250) / 90) * sin((t - 250) / 38) * 0.07 : 0, fr = doux(t, 430, T1 - 30) * (t < T1), saut = Math.exp(-max(0, t - T1) / 110) * (t >= T1), o = ressort(t, T1, 620);
    const ombre = doux(t, 60, 260); g.globalAlpha = 0.5 * ombre; g.fillStyle = '#080406'; g.beginPath(); g.ellipse(W / 2, Y0 + (S.sol + 1) * u, 50 * u * (0.7 + 0.3 * ombre), 5.5 * u, 0, 0, 7); g.fill(); g.globalAlpha = borne(t / 120);
    g.save(); g.translate(W / 2, Y0 + S.sol * u + y); g.rotate(fr * 0.035 * sin(t * 0.055)); g.scale(u * (1 + ec - saut * 0.05), u * (1 - ec + saut * 0.08)); g.translate(-60 + fr * 0.7 * sin(t * 0.083), -S.sol);
    if (quoi === 'coffre') {
      // Le couvercle tourne autour de sa charnière (au fond) ; vu un peu d'en haut : le devant se tasse, puis l'intérieur apparaît
      const a = (fr * 0.05 * (0.5 + 0.5 * sin(t * 0.055)) + 1.78 * o), Y = (z, h) => 52 - (z * sin(a) + h * cos(a)) + 0.2 * (z * cos(a) - h * sin(a)), lev = Y(40, 0), dome = Y(20, 32), l = 0.95 + 0.05 * cos(a);
      if (lev < 51) img('dedans', lev - 12, (52 - lev) / 40, 12, l);
      if (lev > dome + 0.5) img('couvercle', lev - 58, (lev - dome) / 34, 58, l);
      if (lev < 57.5) { const q = g.createLinearGradient(0, 49, 0, 60); q.addColorStop(0, '#3a0d08'); q.addColorStop(1, '#ffb84a'); g.fillStyle = q; g.beginPath(); g.moveTo(16, max(lev, 51)); g.lineTo(104, max(lev, 51)); g.lineTo(108, 60); g.lineTo(12, 60); g.fill(); }
      if (o) img('tas', 6 - 6 * min(1, o), 1, 64);
      if (fr) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * fr * (0.6 + 0.4 * sin(t * 0.055)); g.drawImage(or, 8, 50, 104, 14); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } // la lumière filtre par la fente
      pluie(t, dt, false); img('corps');
    } else if (quoi === 'enveloppe') {
      const a = PI * min(1.04, o) + fr * 0.12 * (0.5 + 0.5 * sin(t * 0.05)), k = cos(a);
      if (k < 0) img('revers', 18 - 45, -k, 45);
      g.fillStyle = '#5a120c'; g.beginPath(); g.moveTo(21, 18.5); g.lineTo(99, 18.5); g.lineTo(97, 26); g.lineTo(23, 26); g.fill(); pluie(t, dt, false); img('enveloppe');
      if (k >= 0) img('rabat', 0, k, 18); if (o) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75 * lum; g.drawImage(or, 14, 11, 92, 16); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      const z = (t - 330) / 480; if (z > 0 && z < 1) { g.save(); g.beginPath(); g.rect(20, 18, 80, 96); g.clip(); const x = -10 + z * 150, q = g.createLinearGradient(x - 14, 0, x + 14, 10); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(255,240,200,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(20, 18, 80, 96); g.restore(); }
    } else { pluie(t, dt, false); const s = 1 + 0.1 * saut; g.drawImage(I.sac, 60 - 46 * s, 104 - 92 * s, 92 * s, 92 * s); }
    g.restore(); g.globalAlpha = 1;
    halo(cx, cy, 30 * u, 0.7 * lum * (0.85 + 0.15 * sin(t * 0.013))); pluie(t, 0, true);
    for (const p of L) { const s = (t - p.t) / 1000; if (s < 0 || s > 1.3) continue; const e = (1 - Math.exp(-2.4 * s)) / 2.4; halo(cx + cos(p.a) * p.v * e * 2 + 6 * sin(s * 5 + p.p), cy + sin(p.a) * p.v * e * 2.4 + 30 * s * s, p.r * 2.4, (1 - s / 1.3) * (0.6 + 0.4 * sin(s * 22 + p.p))); }
    if (t >= T1 && !ouvert) { ouvert = true; buzz([20, 40, 30]); } while (sons.length && t >= sons[0]) { sons.shift(); sfx('coin'); }
  };
  // Les pièces qui montent passent derrière le bord, celles qui retombent passent devant
  function pluie(t, dt, devant) {
    g.save(); g.setTransform(d, 0, 0, d, 0, 0);
    for (const p of P) {
      if (t < p.t) continue;
      if (dt) { p.vy += 1150 * (u / 2.6) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.f += p.vf * dt; if (p.y > p.sol && p.vy > 0) { p.y = p.sol; if (p.vy > 130) { p.vy *= -0.38; p.vx *= 0.6; p.vf *= 0.6; } else { p.vy = p.vx = p.vr = 0; p.pose = 1; } } }
      if ((p.vy > 0 || p.pose) !== devant) continue;
      if (p.pose) { p.f += (Math.round(p.f / PI) * PI + 1.2 - p.f) * 0.25; p.rot *= 0.8; }
      const k = cos(p.f), e = max(0.06, abs(k)), ep = 0.17 * p.r * sin(p.f) * (k < 0 ? -1 : 1);
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot); for (let i = 3; i >= 0; i--) { g.save(); g.translate(0, ep * i / 3); g.scale(1, e); g.drawImage(i ? flanc : I.piece, -p.r, -p.r, 2 * p.r, 2 * p.r); g.restore(); } g.restore();
      if (abs(k) > 0.96 && !p.pose) halo(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 1.7, 0.75 * (abs(k) - 0.96) / 0.04);
    }
    g.restore();
  }
  return new Promise(ok => {
    const t0 = performance.now(); let avant = t0, sort = 0; const finis = () => { if (!sort) { sort = performance.now(); ok(); } }; c.addEventListener('pointerdown', finis);
    const image = now => {
      const t = max(0, now - t0); if (t > FIN) finis(); if (sort) { const a = 1 - (now - sort) / 380; if (a <= 0) return c.remove(); c.style.opacity = a; c.style.pointerEvents = 'none'; }
      dessine(t, min(0.034, (now - avant) / 1000)); avant = now; requestAnimationFrame(image);
    };
    requestAnimationFrame(image);
  });
}
