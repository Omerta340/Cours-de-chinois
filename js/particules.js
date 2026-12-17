// Effets de récompense réalistes, dessinés sur un canevas plein écran : gravité, résistance de l'air, vent qui souffle
// par rafales, papier qui tournoie (il montre sa tranche puis son revers, plus sombre), profondeur (au loin : plus petit,
// plus lent, plus pâle). Confettis, pétales de prunier, lanternes célestes (孔明灯), pétards (étincelles, papier rouge, fumée).
// Le canevas n'existe que pendant l'effet.
const G = 900; // gravité (px/s²)
let cv = null, cx = null, W = 0, H = 0, parts = [], prec = 0, t0 = 0;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
// Le vent : une brise qui change, et des rafales (px/s)
const vent = t => 25 * Math.sin(t * 0.6) + 18 * Math.sin(t * 1.7 + 1.3) + 30 * Math.max(0, Math.sin(t * 0.35 + 2)) ** 3;

function canevas() {
  if (cv) return;
  const dpr = Math.min(2, devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  cv = document.createElement('canvas');
  cv.className = 'fx-canevas';
  cv.setAttribute('aria-hidden', 'true');
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  cx = cv.getContext('2d');
  cx.scale(dpr, dpr);
  document.body.appendChild(cv);
  t0 = prec = performance.now();
  requestAnimationFrame(image);
}

function image(now) {
  const dt = Math.min(1 / 30, (now - prec) / 1000), t = (now - t0) / 1000;
  prec = now;
  const v = vent(t);
  cx.clearRect(0, 0, W, H);
  parts = parts.filter(p => (p.debut > t ? true : (bouge(p, dt, v, t), vivant(p) && (dessine(p, t), true))));
  if (parts.length) requestAnimationFrame(image);
  else { cv.remove(); cv = cx = null; }
}

const vivant = p => p.age < p.vie && p.y < H + 60 && p.y > -140 && p.x > -120 && p.x < W + 120;

function bouge(p, dt, v, t) {
  p.age += dt;
  p.rot += p.vrot * dt;
  p.flip += p.vflip * dt;
  if (p.k === 'papier' || p.k === 'debris') {
    // Résistance de l'air en v² ; un papier à plat freine plus qu'un papier de tranche
    const c = p.c * (0.55 + 0.45 * Math.abs(Math.sin(p.flip)));
    const rx = p.vx - v * p.z, sp = Math.hypot(rx, p.vy);
    p.vx += (-c * sp * rx + Math.cos(p.flip) * 60) * dt;
    p.vy += (G - c * sp * p.vy) * dt;
  } else if (p.k === 'petale') {
    // Il tombe lentement, se balance et suit le vent
    p.vx += ((v * 1.4 + Math.sin(p.flip * 0.5) * 50) * p.z - p.vx) * 2 * dt;
    p.vy += (p.chute * p.z - p.vy) * 1.5 * dt;
  } else if (p.k === 'lanterne') {
    // L'air chaud la porte : elle monte en accélérant un peu, se balance et dérive avec le vent
    p.vy = Math.max(p.vy - 45 * dt, -p.montee * p.z);
    p.vx += ((v * 0.5 + Math.sin(p.flip) * 14) * p.z - p.vx) * dt;
  } else if (p.k === 'etincelle') {
    p.vx *= 1 - 1.6 * dt; p.vy = p.vy * (1 - 1.6 * dt) + 520 * dt;
  } else if (p.k === 'fumee') {
    p.vx += (v * 0.6 - p.vx) * dt; p.vy *= 1 - 0.8 * dt;
  }
  p.x += p.vx * dt; p.y += p.vy * dt;
}

// Assombrit une couleur #rrggbb (le revers du papier, à l'ombre)
const ombre = (hex, k) => `rgb(${[1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).join(',')})`;

function dessine(p, t) {
  const a = Math.min(1, p.age / 0.15, (p.vie - p.age) / 0.6);
  cx.save();
  cx.translate(p.x, p.y);
  if (p.k === 'papier' || p.k === 'debris') {
    const f = Math.cos(p.flip);
    cx.rotate(p.rot);
    cx.scale(1, Math.max(0.08, Math.abs(f)));
    cx.globalAlpha = a * (0.55 + 0.45 * Math.min(1, p.z));
    cx.fillStyle = f > 0 ? p.col : ombre(p.col, 0.62);
    if (p.ruban) { cx.beginPath(); cx.moveTo(-p.w / 2, -p.h / 2); cx.quadraticCurveTo(0, -p.h / 2 + p.w * Math.sin(p.flip * 2), p.w / 2, -p.h / 2); cx.lineTo(p.w / 2, p.h / 2); cx.quadraticCurveTo(0, p.h / 2 + p.w * Math.sin(p.flip * 2), -p.w / 2, p.h / 2); cx.fill(); }
    else cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
  } else if (p.k === 'petale') {
    cx.rotate(p.rot);
    cx.scale(Math.max(0.15, Math.abs(Math.cos(p.flip))), 1);
    cx.globalAlpha = a * (0.45 + 0.5 * Math.min(1, p.z));
    const s = p.w;
    const gr = cx.createRadialGradient(0, s * 0.35, 0, 0, 0, s);
    gr.addColorStop(0, p.coeur); gr.addColorStop(0.55, p.col); gr.addColorStop(1, '#fff4f7');
    cx.fillStyle = gr;
    // Un pétale rond, avec une petite encoche au bout (prunier, 梅花)
    cx.beginPath();
    cx.moveTo(0, s * 0.55);
    cx.bezierCurveTo(-s * 0.9, s * 0.2, -s * 0.7, -s * 0.75, -s * 0.12, -s * 0.62);
    cx.lineTo(0, -s * 0.48);
    cx.lineTo(s * 0.12, -s * 0.62);
    cx.bezierCurveTo(s * 0.7, -s * 0.75, s * 0.9, s * 0.2, 0, s * 0.55);
    cx.fill();
  } else if (p.k === 'lanterne') {
    const s = p.w, fl = 0.82 + 0.18 * Math.sin(t * 13 + p.flip * 3) * Math.sin(t * 7.3 + p.rot);
    cx.rotate(Math.sin(p.flip) * 0.08);
    cx.globalAlpha = a * (0.5 + 0.5 * Math.min(1, p.z));
    // Le halo de la flamme
    cx.globalCompositeOperation = 'lighter';
    const halo = cx.createRadialGradient(0, s * 0.25, 0, 0, s * 0.1, s * 1.9);
    halo.addColorStop(0, `rgba(255, 190, 90, ${0.5 * fl})`); halo.addColorStop(1, 'rgba(255, 120, 40, 0)');
    cx.fillStyle = halo; cx.fillRect(-s * 2, -s * 2, s * 4, s * 4);
    cx.globalCompositeOperation = 'source-over';
    // Le papier, éclairé par dessous : plus clair en bas, plus sombre en haut
    const corps = cx.createLinearGradient(0, -s * 0.7, 0, s * 0.6);
    corps.addColorStop(0, '#9e1d14'); corps.addColorStop(0.55, '#e0461f'); corps.addColorStop(1, `rgb(255, ${Math.round(170 + 50 * fl)}, 90)`);
    cx.fillStyle = corps;
    cx.beginPath();
    cx.moveTo(-s * 0.42, -s * 0.66); cx.quadraticCurveTo(0, -s * 0.8, s * 0.42, -s * 0.66);
    cx.lineTo(s * 0.32, s * 0.52); cx.quadraticCurveTo(0, s * 0.6, -s * 0.32, s * 0.52);
    cx.closePath(); cx.fill();
    // Les baguettes de bambou, et la flamme sous l'ouverture
    cx.strokeStyle = 'rgba(90, 20, 10, .35)'; cx.lineWidth = Math.max(0.6, s * 0.03);
    for (const k of [-0.2, 0, 0.2]) { cx.beginPath(); cx.moveTo(k * s * 1.6, -s * 0.72); cx.lineTo(k * s * 1.3, s * 0.56); cx.stroke(); }
    cx.fillStyle = `rgba(255, 236, 170, ${fl})`;
    cx.beginPath(); cx.ellipse(0, s * 0.5, s * 0.09, s * 0.14 * fl, 0, 0, Math.PI * 2); cx.fill();
  } else if (p.k === 'etincelle') {
    // Un trait qui suit sa vitesse (flou de mouvement), du blanc doré au rouge en refroidissant
    // (mélange normal : sur un fond clair, une lumière additive serait invisible)
    const u = p.age / p.vie;
    cx.globalAlpha = a;
    cx.strokeStyle = u < 0.3 ? '#fff6d0' : u < 0.65 ? '#ffc247' : '#ff6a2a';
    cx.lineWidth = p.w * (1 - u * 0.6); cx.lineCap = 'round';
    cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(-p.vx * 0.03, -p.vy * 0.03); cx.stroke();
  } else if (p.k === 'fumee') {
    const u = p.age / p.vie, r = p.w * (0.6 + u * 1.6);
    const gr = cx.createRadialGradient(0, 0, 0, 0, 0, r);
    gr.addColorStop(0, `rgba(190, 185, 178, ${0.28 * (1 - u)})`); gr.addColorStop(1, 'rgba(190, 185, 178, 0)');
    cx.fillStyle = gr; cx.beginPath(); cx.arc(0, 0, r, 0, Math.PI * 2); cx.fill();
  }
  cx.restore();
}

// debut : le délai avant d'apparaître, compté depuis maintenant (le canevas tourne peut-être déjà)
const base = o => ({ age: 0, vie: 12, rot: rnd(0, 6.3), vrot: rnd(-4, 4), flip: rnd(0, 6.3), vflip: rnd(5, 13), z: rnd(0.6, 1.25), ...o, debut: (performance.now() - t0) / 1000 + (o.debut || 0) });
const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const COUL = ['#c23b22', '#e5b04a', '#f6d88c', '#d13b2f', '#ffffff', '#2f8f6b', '#f08a24'];

// Un canon de confettis : ils jaillissent de (x, y), freinent dans l'air, puis tombent en tournoyant
export function confettis({ count = 70, y = 0.35 } = {}) {
  if (reduit()) return;
  canevas();
  const ox = W / 2, oy = H * y;
  for (let i = 0; i < count; i++) {
    const ang = rnd(-Math.PI * 0.92, -Math.PI * 0.08), sp = rnd(450, 1150), z = rnd(0.6, 1.3);
    parts.push(base({ k: 'papier', x: ox + rnd(-10, 10), y: oy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, z,
      w: rnd(5, 9) * z, h: rnd(8, 14) * z, col: COUL[i % COUL.length], c: rnd(0.009, 0.014), ruban: Math.random() < 0.25, debut: rnd(0, 0.08) }));
  }
}

// Une pluie de pétales de prunier qui descend en se balançant (trophée d'or)
export function petales(n = 46) {
  if (reduit()) return;
  canevas();
  for (let i = 0; i < n; i++) {
    const z = rnd(0.45, 1.35);
    parts.push(base({ k: 'petale', x: rnd(-40, W + 20), y: rnd(-60, -20), vx: 0, vy: 30, z, w: rnd(7, 11) * z, chute: rnd(55, 95),
      vflip: rnd(1.6, 3.4), vrot: rnd(-1.2, 1.2), col: pick(['#f4a7b9', '#f7bccb', '#ee93ab']), coeur: pick(['#e27993', '#d9637f']), debut: rnd(0, 2.6) }));
  }
}

// Des lanternes célestes qui montent depuis le bas, portées par l'air chaud (niveau)
export function lanternes(n = 12) {
  if (reduit()) return;
  canevas();
  for (let i = 0; i < n; i++) {
    const z = rnd(0.5, 1.3);
    parts.push(base({ k: 'lanterne', x: rnd(W * 0.08, W * 0.92), y: H + 50, vx: 0, vy: -rnd(60, 90) * z, z, w: rnd(24, 38) * z, montee: rnd(120, 175),
      vflip: rnd(0.8, 1.6), vrot: 0, debut: rnd(0, 2.2), vie: 14 }));
  }
}

// Des pétards (鞭炮) : chaque éclat jette des étincelles, des bouts de papier rouge et un peu de fumée
export function petards(n = 7) {
  if (reduit()) return;
  canevas();
  for (let b = 0; b < n; b++) {
    const x = rnd(W * 0.12, W * 0.88), y = rnd(H * 0.12, H * 0.5), d = b * rnd(0.12, 0.2);
    for (let i = 0; i < 22; i++) {
      const ang = rnd(0, Math.PI * 2), sp = rnd(180, 560);
      parts.push(base({ k: 'etincelle', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, w: rnd(1.2, 2.4), vie: rnd(0.5, 1.1), debut: d }));
    }
    for (let i = 0; i < 10; i++) {
      const ang = rnd(0, Math.PI * 2), sp = rnd(150, 420), z = rnd(0.7, 1.1);
      parts.push(base({ k: 'debris', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 120, z, w: rnd(3, 6), h: rnd(4, 8), col: pick(['#c4161c', '#a50f14', '#e03a2f']), c: 0.02, debut: d }));
    }
    for (let i = 0; i < 2; i++) parts.push(base({ k: 'fumee', x: x + rnd(-8, 8), y: y + rnd(-8, 8), vx: rnd(-20, 20), vy: rnd(-30, -10), w: rnd(14, 22), vie: rnd(1.6, 2.4), debut: d + 0.05 }));
  }
}
