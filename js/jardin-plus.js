// Éléments de jardin supplémentaires (dessinés en couleurs vives, comme ceux de jardin-dessins.js).
// Chaque dessin est centré sur son point d'ancrage : le pied de l'élément, au sol.
const ombre = (rx = 10) => `<ellipse cx="0" cy="1" rx="${rx}" ry="2" fill="url(#gv-ombre)"/>`;
const yeux = (x, y) => `<circle cx="${x}" cy="${y}" r=".9" fill="#1a1a1a"/><circle cx="${x + 0.3}" cy="${y - 0.3}" r=".3" fill="#fff"/>`;

function tambour() {
  return `${ombre(13)}<path d="M-9 0l-3 -5M9 0l3 -5" stroke="#6e4020" stroke-width="2" stroke-linecap="round"/>
    <path d="M-12 -5C-13 -14 -12 -20 -10 -24h20c2 4 3 10 2 19C6 -2 -6 -2 -12 -5z" fill="url(#gv-rouge)"/>
    <ellipse cx="0" cy="-24" rx="10" ry="3.4" fill="#f6dcb4" stroke="#8a4a22" stroke-width="1"/>
    <path d="M-11 -9C-4 -6 4 -6 11 -9M-11.6 -19C-4 -16 4 -16 11.6 -19" stroke="#ffe07a" stroke-width="1.4" fill="none"/>
    ${[-8, -3, 2, 7].map(x => `<circle cx="${x}" cy="-13.6" r="1" fill="#ffe07a"/>`).join('')}
    <path d="M13 -26l8 -9M15 -23l9 -7" stroke="#a8703f" stroke-width="1.6" stroke-linecap="round"/>`;
}
function gong() {
  return `${ombre(15)}<path d="M-16 0l4 -40M16 0l-4 -40" stroke="url(#gv-bois)" stroke-width="3" stroke-linecap="round"/>
    <path d="M-14 -38h28" stroke="#6e4020" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M-5 -38v4M5 -38v4" stroke="#c7302a" stroke-width="1.2"/>
    <circle cx="0" cy="-24" r="12" fill="url(#gv-or)" stroke="#b9801c" stroke-width="1.2"/>
    <circle cx="0" cy="-24" r="7" fill="none" stroke="#fff3b0" stroke-width="1" opacity=".8"/><circle cx="0" cy="-24" r="2.6" fill="#e9a92c"/>
    <path d="M-5 -34a8 8 0 0 1 8 -2" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7" stroke-linecap="round"/>`;
}
function ombrelle() {
  return `${ombre(11)}<path d="M-2 0L2 -26" stroke="#8a5a2a" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M-16 -22C-12 -36 12 -38 18 -24L2 -30z" fill="#ff6a45"/>
    <path d="M2 -30L-16 -22C-12 -27 -4 -30 2 -30zM2 -30L18 -24C14 -29 8 -31 2 -30z" fill="#ffb347"/>
    <path d="M-16 -22C-12 -36 12 -38 18 -24C12 -27 6 -25 2 -25C-4 -25 -10 -27 -16 -22z" fill="url(#gv-rouge)"/>
    <path d="M2 -26L-8 -24M2 -26L10 -24M2 -26V-33" stroke="#ffe07a" stroke-width=".8"/>
    <circle cx="-6" cy="-30" r="1.4" fill="#ffe07a"/><circle cx="8" cy="-30" r="1.4" fill="#ffe07a"/>`;
}
function jarre() {
  return `${ombre(13)}<path d="M-6 -30h12l2 3c9 3 12 12 11 20c-1 4 -4 7 -8 7h-22c-4 0 -7 -3 -8 -7c-1 -8 2 -17 11 -20z" fill="url(#gv-roche)"/>
    <path d="M-7 -30h14l1 3h-16z" fill="#7f8ea0"/><ellipse cx="0" cy="-30" rx="7" ry="1.6" fill="#3b4a5c"/>
    <path d="M-10 -20C-4 -16 4 -16 10 -20" stroke="#2a8f86" stroke-width="2" fill="none"/>
    <path d="M-8 -12c4 3 12 3 16 0" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/>
    <path d="M-4 -30c-1 -8 -6 -10 -8 -16c4 1 9 4 9 10M3 -30c1 -6 5 -9 9 -11c0 6 -4 9 -8 12" fill="#5cb646"/>
    <circle cx="8" cy="-44" r="3.4" fill="#ff9cc2"/>`;
}
function cloche() {
  return `${ombre(16)}<path d="M-15 0V-40M15 0V-40" stroke="url(#gv-bois)" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M-18 -40h36" stroke="#6e4020" stroke-width="4" stroke-linecap="round"/>
    <path d="M-17 -41q17 -9 34 0" fill="url(#gv-tuile)"/>
    <path d="M0 -38v4" stroke="#6e4020" stroke-width="1.6"/>
    <path d="M-8 -33h16c2 4 4 9 5 14h-26c1 -5 3 -10 5 -14z" fill="url(#gv-or)" stroke="#b9801c" stroke-width="1"/>
    <path d="M-13 -19h26" stroke="#b9801c" stroke-width="1.6"/><ellipse cx="0" cy="-18" rx="13" ry="2.2" fill="#c8861c"/>
    <path d="M-5 -30q-2 5 -1 9" stroke="#fff8d0" stroke-width="1.2" fill="none" opacity=".8"/>
    <path d="M12 -12l8 -3" stroke="#a8703f" stroke-width="2" stroke-linecap="round"/>`;
}
function bocal() {
  return `${ombre(11)}<path d="M-7 0h14l-2 -9h-10z" fill="url(#gv-bois)"/>
    <path d="M-12 -14C-12 -24 -6 -28 0 -28S12 -24 12 -14C12 -10 6 -8 0 -8S-12 -10 -12 -14z" fill="#bff1ff" opacity=".6" stroke="#6fb2d6" stroke-width="1"/>
    <path d="M-11 -15C-6 -12 6 -12 11 -15C10 -10 5 -8 0 -8S-10 -10 -11 -15z" fill="#4cc3dc" opacity=".6"/>
    <ellipse cx="-1" cy="-16" rx="5" ry="3" fill="#ff6a2a"/><path d="M4 -16l5 -3v6z" fill="#ff9a4a"/><circle cx="-4" cy="-17" r=".8" fill="#1a1a1a"/>
    <path d="M-9 -22q-1 4 0 7" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8" stroke-linecap="round"/>
    <circle cx="-5" cy="-11" r="1" fill="#fff" opacity=".7"/><circle cx="-3" cy="-13" r=".7" fill="#fff" opacity=".7"/>`;
}
function singe() {
  return `${ombre(10)}<path d="M-6 -4C-14 -6 -16 -14 -12 -18" stroke="#8a5a2a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="-8" rx="8" ry="8" fill="#a8703f"/><ellipse cx="1" cy="-7" rx="5" ry="6" fill="#e9c9a0"/>
    <circle cx="2" cy="-20" r="7" fill="#a8703f"/><circle cx="-4" cy="-21" r="2.6" fill="#a8703f"/><circle cx="8" cy="-21" r="2.6" fill="#a8703f"/>
    <ellipse cx="2.6" cy="-19" rx="5" ry="4.4" fill="#f1d3ad"/>${yeux(0.6, -20.4)}${yeux(5, -20.4)}
    <path d="M1 -17q1.6 1.4 3.4 0" stroke="#7a3a2a" stroke-width=".8" fill="none"/>
    <path d="M-7 -6l-4 4M7 -6l4 4" stroke="#8a5a2a" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="-4" cy="-.5" rx="3.4" ry="1.6" fill="#8a5a2a"/><ellipse cx="5" cy="-.5" rx="3.4" ry="1.6" fill="#8a5a2a"/>`;
}
function hirondelles() {
  const o = (x, y, k, r) => `<g transform="translate(${x} ${y}) scale(${k}) rotate(${r})"><path d="M0 0C-5 -5 -11 -3 -15 2C-9 0 -5 1 0 3C5 1 9 0 15 2C11 -3 5 -5 0 0z" fill="#26324a"/><path d="M0 1C-1 5 -4 9 -8 11M0 1C1 5 4 9 8 11" stroke="#26324a" stroke-width="1.4" fill="none"/><circle cx="0" cy="1" r="2.6" fill="#f4f0e6"/></g>`;
  return `<g class="gd-bob">${o(0, 0, 1, -6)}${o(24, 14, .8, 4)}${o(-22, 18, .7, -2)}</g>`;
}
function cerisier() {
  const f = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc2dc"/>`;
  return `${ombre(18)}<path d="M-3 0C-2 -12 -5 -22 -9 -34M3 0C2 -12 4 -20 9 -30M-1 -18C4 -26 6 -34 4 -44" stroke="#6e4020" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <g>${f(-16, -40, 11)}${f(0, -50, 13)}${f(16, -40, 11)}${f(-6, -34, 10)}${f(10, -32, 9)}</g>
    <g fill="#fff0f6" opacity=".9"><circle cx="-8" cy="-46" r="4"/><circle cx="8" cy="-52" r="4"/><circle cx="14" cy="-38" r="3.4"/><circle cx="-18" cy="-38" r="3.4"/></g>
    <g fill="#ff9cc2"><circle cx="-12" cy="-30" r="1.4"/><circle cx="12" cy="-28" r="1.4"/><circle cx="2" cy="-40" r="1.4"/></g>
    <path d="M-8 4l2 -1M6 3l3 -1M-2 5l2 0" stroke="#ffc2dc" stroke-width="2" stroke-linecap="round"/>`;
}
function narcisses() {
  const t = (x, h, k) => `<path d="M${x} 0C${x} -${h * .4} ${x + k} -${h * .7} ${x + k} -${h}" stroke="#4cb878" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M${x} -2C${x - 6} -${h * .5} ${x - 8} -${h * .8} ${x - 7} -${h + 2}" stroke="#7fd68a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <g transform="translate(${x + k} -${h + 4})"><g fill="#fff" stroke="#dfe9e0" stroke-width=".4">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-4" rx="2.8" ry="4" transform="rotate(${a})"/>`).join('')}</g><circle r="2.6" fill="#ffd84a"/><circle r="1.2" fill="#ff9a2a"/></g>`;
  return `${ombre(14)}<path d="M-14 -2h28l-3 -4h-22z" fill="url(#gv-bois)"/><path d="M-12 -6h24" stroke="#c98a52" stroke-width="1"/>${t(-8, 18, -2)}${t(0, 24, 1)}${t(8, 16, 3)}`;
}
function epouvantail() {
  return `${ombre(10)}<path d="M0 0V-34M-16 -26h32" stroke="#8a5a2a" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-12 -26l-3 9M-6 -26v10M6 -26v10M12 -26l3 9" stroke="#e6c25a" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M-6 -30h12l2 12h-16z" fill="#4a7ac2"/><path d="M-4 -30v12M4 -30v12" stroke="#2f5a9a" stroke-width=".8"/>
    <circle cx="0" cy="-38" r="6" fill="#f1d3ad"/><path d="M-9 -40h18l-4 -8h-10z" fill="#e6c25a"/><path d="M-9 -40h18" stroke="#c7a03a" stroke-width="2"/>
    ${yeux(-2.2, -38)}${yeux(2.2, -38)}<path d="M-2 -35q2 1.6 4 0" stroke="#7a3a2a" stroke-width=".8" fill="none"/>`;
}
function puits() {
  return `${ombre(16)}<ellipse cx="0" cy="-12" rx="13" ry="4" fill="#4cc3dc"/>
    <path d="M-14 -12v10c0 4 28 4 28 0v-10c0 4 -28 4 -28 0z" fill="url(#gv-pierre)"/><ellipse cx="0" cy="-12" rx="14" ry="4.4" fill="none" stroke="#b6a68c" stroke-width="2"/>
    <path d="M-12 -12V-34M12 -12V-34" stroke="url(#gv-bois)" stroke-width="3" stroke-linecap="round"/>
    <path d="M-17 -34q17 -10 34 0q-17 -4 -34 0z" fill="url(#gv-tuile)"/><path d="M-3 -33v12" stroke="#6e4020" stroke-width="1"/>
    <path d="M-5 -21h4v5h-4z" fill="#a8703f"/><path d="M-12 -34h24" stroke="#6e4020" stroke-width="2"/>`;
}
function paifang() {
  return `${ombre(22)}<path d="M-20 0V-34M20 0V-34M0 0V-40" stroke="#c7302a" stroke-width="4" stroke-linecap="round"/>
    <path d="M-24 -34h48" stroke="#a8261f" stroke-width="3.4"/><path d="M-20 -26h40" stroke="#ffe07a" stroke-width="1.4"/>
    <path d="M-26 -36q26 -10 52 0q-4 -1 -6 -2l-4 -3q-16 -4 -32 0l-4 3q-3 1 -6 2z" fill="url(#gv-tuile)"/>
    <path d="M-8 -44q8 -9 16 0q-8 -2 -16 0z" fill="url(#gv-tuile)"/><rect x="-8" y="-40" width="16" height="6" fill="#e2503a"/>
    <text y="-35.2" text-anchor="middle" font-size="5.2" fill="#ffe07a" font-family="serif">福</text>
    <path d="M-23 -36l-2 3M23 -36l2 3" stroke="#155c57" stroke-width="1.4" stroke-linecap="round"/>`;
}
function crapaud() {
  return `${ombre(11)}<ellipse cx="0" cy="-7" rx="11" ry="7.4" fill="url(#gv-or)"/>
    <path d="M-10 -3q-3 3 -6 3h-3M10 -3q3 3 6 3h3" stroke="#d99a22" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="-5" cy="-14" r="3.4" fill="#ffe07a"/><circle cx="5" cy="-14" r="3.4" fill="#ffe07a"/>
    <circle cx="-5" cy="-14.4" r="1.4" fill="#1a1a1a"/><circle cx="5" cy="-14.4" r="1.4" fill="#1a1a1a"/>
    <path d="M-5 -6q5 3 10 0" stroke="#a8261f" stroke-width="1.4" fill="none"/>
    <circle cx="-3" cy="-9" r=".9" fill="#d99a22"/><circle cx="3" cy="-9" r=".9" fill="#d99a22"/><circle cx="0" cy="-10.6" r=".9" fill="#d99a22"/>
    <circle cx="0" cy="-1" r="2.6" fill="#ffe07a" stroke="#d99a22" stroke-width=".8"/><rect x="-1" y="-2" width="2" height="2" fill="#d99a22"/>`;
}
function guqin() {
  return `${ombre(17)}<path d="M-14 0v-8M14 0v-8" stroke="url(#gv-bois)" stroke-width="3" stroke-linecap="round"/>
    <rect x="-18" y="-12" width="36" height="5" rx="1.4" fill="url(#gv-bois)"/>
    <path d="M-16 -13C-12 -17 10 -18 16 -13z" fill="#3a2418"/><path d="M-15 -14.6h30" stroke="#ffe07a" stroke-width=".7" opacity=".8"/>
    ${[-10, -6, -2, 2, 6].map(x => `<path d="M${x} -15.6l1 0" stroke="#fff" stroke-width=".6"/>`).join('')}
    <circle cx="-8" cy="-15" r=".7" fill="#ffe07a"/><circle cx="-2" cy="-15" r=".7" fill="#ffe07a"/><circle cx="5" cy="-15" r=".7" fill="#ffe07a"/>`;
}
function buffle() {
  return `${ombre(18)}<path d="M-13 -3v3M-6 -3v3M8 -3v3M14 -3v3" stroke="#3a3a46" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="0" cy="-12" rx="17" ry="9" fill="#58586a"/><ellipse cx="-3" cy="-15" rx="10" ry="4" fill="#6c6c80" opacity=".6"/>
    <path d="M16 -14c3 -5 8 -6 11 -3c1 4 -2 8 -6 8c-3 0 -5 -2 -5 -5z" fill="#58586a"/>
    <path d="M22 -18c-2 -4 0 -8 3 -9M26 -16c3 -3 7 -2 8 1" stroke="#d8d0c0" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${yeux(23, -13)}<ellipse cx="26" cy="-10" rx="2.2" ry="1.6" fill="#8a7a7a"/><path d="M-17 -14c-4 1 -5 6 -4 10" stroke="#3a3a46" stroke-width="1.6" fill="none"/>`;
}
function camelia() {
  const r = (x, y, c) => `<g transform="translate(${x} ${y})"><circle r="6.4" fill="${c}"/><circle r="4" fill="#ff7aa8" opacity=".55"/><circle r="1.8" fill="#ffd84a"/></g>`;
  return `${ombre(15)}<path d="M-12 0C-12 -12 -6 -18 0 -20C6 -18 12 -12 12 0z" fill="url(#gv-feuille)"/>
    ${r(-6, -14, '#e8322c')}${r(5, -10, '#ff5a6e')}${r(0, -20, '#e8322c')}`;
}

export const PLUS = {
  tambour: { x: 64, y: 214, k: 1.4, draw: tambour, box: [-14, -36, 40, 38] },
  gong: { x: 372, y: 222, k: 1.3, draw: gong, box: [-18, -42, 36, 44] },
  ombrelle: { x: 196, y: 236, k: 1.3, draw: ombrelle, box: [-17, -38, 36, 40] },
  jarre: { x: 336, y: 236, k: 1.3, draw: jarre, box: [-14, -52, 28, 56] },
  cloche: { x: 960, y: 200, k: 1.35, draw: cloche, box: [-18, -48, 36, 50] },
  bocal: { x: 930, y: 236, k: 1.4, draw: bocal, box: [-13, -30, 26, 32] },
  singe: { x: 1196, y: 236, k: 1.4, draw: singe, box: [-17, -28, 34, 30] },
  hirondelles: { x: 600, y: 70, k: 1.2, draw: hirondelles, box: [-38, -10, 76, 50], sky: true },
  cerisier: { x: 1040, y: 150, k: 1.2, draw: cerisier, box: [-30, -64, 60, 68] },
  narcisses: { x: 1262, y: 238, k: 1.4, draw: narcisses, box: [-16, -32, 32, 36] },
  epouvantail: { x: 1450, y: 238, k: 1.5, draw: epouvantail, box: [-17, -48, 34, 50] },
  puits: { x: 1500, y: 232, k: 1.3, draw: puits, box: [-18, -46, 36, 48] },
  paifang: { x: 1180, y: 214, k: 1.4, draw: paifang, box: [-28, -50, 56, 52] },
  crapaud: { x: 1002, y: 238, k: 1.4, draw: crapaud, box: [-21, -20, 42, 24] },
  guqin: { x: 70, y: 188, k: 1.4, draw: guqin, box: [-20, -20, 40, 22] },
  buffle: { x: 1370, y: 214, k: 1.3, draw: buffle, box: [-22, -24, 56, 28] },
  camelia: { x: 28, y: 190, k: 1.5, draw: camelia, box: [-14, -30, 28, 32] },
};
export const PLUS_ORDER = ['hirondelles', 'cerisier', 'paifang', 'cloche', 'buffle', 'guqin', 'camelia', 'gong', 'puits', 'epouvantail', 'jarre', 'tambour', 'ombrelle', 'singe', 'bocal', 'narcisses', 'crapaud'];
