// Trésors à collectionner, à l'encre et à l'aquarelle (source des images de art/tresors/).
// OBJETS : trésors et créatures, dessinés dans un carré de 64 × 64.
// PORTES : les accessoires de Bao, dessinés à leur place sur Bao (carré de 96 × 96, comme js/bao-encre.js) ;
// « dessous » se place derrière Bao (aura, nuage), « dessus » par-dessus (chapeaux, lunettes…).
import { PAL, circ, ell, wash, ink, blot, blossom, leaf } from './art-encre.js';
import { PORTES_PLUS } from './portes-plus.js';

const { INK, VERM, VERM2, CRIMSON, PINK, PINK2, INDIGO, INDIGO2, OCHRE, OCHRE2, JADE, PAPER, LEAF, BROWN } = PAL;
const GOLD = '#d9a440', GOLD2 = '#f3d27a', GOLD3 = '#a8741e', JADEST = '#79b394', JADEDK = '#3f7a5e', BRONZE = '#6f8f74', BRONZE2 = '#46624e', COBALT = '#2f4f8a', WHITE = '#fbf8f0';
const R = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const solid = (d, c, o = 1) => `<path d="${d}" fill="${c}" opacity="${o}"/>`;
const washS = (d, c, w, o = 0.9) => `<g filter="url(#aq)"><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/></g>`;
const shine = (x, y, rx, ry, rot = -30, o = 0.75) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${rot} ${x} ${y})"/>`;
const shadow = (w = 20, y = 58) => wash(ell(32, y, w, 2.6), INK, 0.14, false);
const flame = (x, y, s = 1, c = VERM2, c2 = GOLD2) => `<g transform="translate(${x} ${y}) scale(${s})">${wash('M0 0c-3-3-3-8 0-12c0 3 2 4 3 6c1-2 1-4 0-6c4 3 5 9 1 12z', c, 0.9)}${wash('M.6-1c-1.4-1.6-1.4-4 0-6c.6 2 1.6 2.6 1.6 4c0 1-.6 1.6-1.6 2z', c2, 0.95)}</g>`;

/* ---------- Trésors de la Chine et créatures légendaires (64 × 64) ---------- */

export const OBJETS = {
  // Le sceau impérial de jade, surmonté d'un dragon lové
  yuxi: `${shadow(22)}
    ${solid('M14 40l7-6h30l-7 6z', '#a7d6bc')}${wash('M14 40l7-6h30l-7 6z', '#9fd0b4', 0.95)}
    ${solid('M14 40h30v16h-30z', JADEST)}${wash('M14 40h30v16h-30z', JADEST, 0.95)}
    ${solid('M44 40l7-6v16l-7 6z', JADEDK)}${wash('M44 40l7-6v16l-7 6z', JADEDK, 0.9)}
    ${ink('M14 40h30l7-6M44 40v16M14 40v16h30l7-6v-16', 0.7, '#2c5a44', 0.8)}
    ${wash('M18 44q3 4 0 8M24 43q4 5 0 10', '#c8ead6', 0.5, false)}
    ${wash('M25 34c-4-5-1-12 6-12c8 0 10 6 6 9c-3 2-7 1-7-2c0-2 3-3 4-1', JADEST, 0.95)}${ink('M25 34c-4-5-1-12 6-12c8 0 10 6 6 9c-3 2-7 1-7-2c0-2 3-3 4-1', 0.9, '#2c5a44')}
    ${wash('M37 24l3-4l1 4z', JADEST, 0.95)}${blot(circ(33.6, 24.6, 0.7), INK)}${ink('M28 30q2 1 3 3M30 27q2 0 3 1', 0.6, '#2c5a44', 0.8)}
    ${shine(19, 46, 2.2, 5, -10, 0.55)}${shine(30, 25, 2, 1, -30, 0.6)}
    ${ink('M31 21c2-4 6-6 10-5', 1.6, VERM)}${washS('M41 16c3 2 4 6 2 10', VERM, 2, 0.85)}
    ${wash(R(48, 47, 10, 10), VERM, 0.9)}${ink('M50 49h6M50 52h6M50 55h6M53 49v6', 0.7, PAPER, 0.9)}`,

  // Le vase bleu et blanc des Ming, au dragon et aux lotus
  qinghuaci: `${shadow(16)}
    ${solid('M32 6c-3 0-4 2-4 4c0 2 1 3 1 4c-7 3-11 10-11 18c0 9 5 15 9 17v3h10v-3c4-2 9-8 9-17c0-8-4-15-11-18c0-1 1-2 1-4c0-2-1-4-4-4z', WHITE)}
    ${wash('M32 6c-3 0-4 2-4 4c0 2 1 3 1 4c-7 3-11 10-11 18c0 9 5 15 9 17v3h10v-3c4-2 9-8 9-17c0-8-4-15-11-18c0-1 1-2 1-4c0-2-1-4-4-4z', '#f3f1ea', 0.9, false)}
    ${wash('M41 18c4 4 6 9 6 14c0 9-5 15-9 17v3h-2v-3c4-3 7-9 7-16c0-6-1-11-2-15z', '#c9d3e0', 0.55, false)}
    ${ink('M32 6c-3 0-4 2-4 4c0 2 1 3 1 4c-7 3-11 10-11 18c0 9 5 15 9 17v3h10v-3c4-2 9-8 9-17c0-8-4-15-11-18c0-1 1-2 1-4c0-2-1-4-4-4z', 0.8, COBALT, 0.85)}
    ${ink('M28.4 10h7.2M29 14h6M20 23h24M18.6 41h26.8M26 49h12', 0.9, COBALT)}
    ${ink('M23 19l2-2l2 2l2-2l2 2l2-2l2 2l2-2l2 2l2-2', 0.6, COBALT)}
    ${washS('M21 33c4-6 8 2 12-3s7 2 10-2', COBALT, 2.2, 0.85)}${ink('M21 33c4-6 8 2 12-3s7 2 10-2', 0.6, '#1f3466', 0.8)}
    ${wash('M42 27l3-1l-1 3z', COBALT, 0.9)}${blot(circ(41.4, 28.4, 0.5), '#1f3466')}
    ${[[22, 37, -30], [28, 38.4, 20], [35, 37, -20], [41, 38, 30]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})">${wash(ell(x, y, 2.6, 1.2), '#3a5f9a', 0.85, false)}</g>`).join('')}
    ${wash('M29.4 45q2.6-3 5.2 0q-2.6 1.4-5.2 0z', '#3a5f9a', 0.85, false)}
    ${shine(24, 28, 1.6, 6, -15, 0.6)}`,

  // Le miroir de bronze, dos décoré, cordon rouge
  tongjing: `${shadow(20, 59)}
    ${washS('M32 12c-4-6-10-6-12-2', VERM, 1.6, 0.9)}${ink('M20 10l-2 6M18 16l-1 4M19 16l1 4', 1, VERM)}
    ${solid(circ(32, 34, 23), BRONZE)}${wash(circ(32, 34, 23), BRONZE, 0.95)}
    ${wash(circ(32, 34, 23), '#c08a4a', 0.35, false)}
    ${ink(circ(32, 34, 23) + circ(32, 34, 19.6) + circ(32, 34, 11), 0.9, BRONZE2, 0.9)}
    ${ink([0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k * Math.PI / 4; return `M${(32 + Math.cos(a) * 12.4).toFixed(1)} ${(34 + Math.sin(a) * 12.4).toFixed(1)}q${(Math.cos(a + 0.6) * 4).toFixed(1)} ${(Math.sin(a + 0.6) * 4).toFixed(1)} ${(Math.cos(a) * 6).toFixed(1)} ${(Math.sin(a) * 6).toFixed(1)}`; }).join(''), 0.9, BRONZE2, 0.85)}
    ${ink([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(k => { const a = k * Math.PI / 8; return `M${(32 + Math.cos(a) * 20.4).toFixed(1)} ${(34 + Math.sin(a) * 20.4).toFixed(1)}l${(Math.cos(a) * 1.6).toFixed(1)} ${(Math.sin(a) * 1.6).toFixed(1)}`; }).join(''), 1, BRONZE2, 0.8)}
    ${solid(circ(32, 34, 4.4), '#8aa58a')}${wash(circ(32, 34, 4.4), '#8aa58a', 0.95)}${ink(circ(32, 34, 4.4), 0.8, BRONZE2)}
    ${wash(circ(20, 24, 3) + circ(44, 46, 2.6) + circ(40, 18, 2), '#9cc9a4', 0.55, false)}
    ${shine(24, 22, 5, 1.6, -40, 0.35)}`,

  // La perle du dragon, nimbée de flammes
  longzhu: `${wash(circ(32, 32, 26), GOLD2, 0.25, false)}
    ${flame(16, 44, 1.6)}${flame(48, 44, 1.6)}${flame(22, 22, 1.3, VERM, GOLD2)}${flame(42, 22, 1.3, VERM, GOLD2)}${flame(32, 16, 1.5)}
    ${solid(circ(32, 34, 13), '#f4f1ff')}${wash(circ(32, 34, 13), '#ece6ff', 0.95)}
    ${wash(circ(35, 37, 10), '#bfe4f0', 0.45, false)}${wash(circ(29, 31, 8), '#ffe3ef', 0.5, false)}${wash(circ(36, 30, 5), '#fff6d0', 0.55, false)}
    ${ink(circ(32, 34, 13), 0.8, '#8a7aa8', 0.6)}
    ${shine(27, 28, 4, 2.4, -35, 0.95)}<circle cx="38" cy="41" r="1.2" fill="#fff" opacity=".8"/>
    ${wash('M18 54c4-3 8-3 10 0c3-3 8-3 10 0c3-3 7-3 9 0', '#ffffff', 0.85, false)}${ink('M18 54c4-3 8-3 10 0c3-3 8-3 10 0c3-3 7-3 9 0M22 54q-1-2 1-3', 0.8, INDIGO2)}`,

  // L'éventail rond en soie, peint d'une branche de prunier
  tuanshan: `${shadow(14, 60)}
    ${ink('M32 46v12', 2.4, BROWN)}${blot(circ(32, 58, 1.6), GOLD)}${ink('M32 59.6v3', 1, VERM)}
    ${solid(circ(32, 26, 20), WHITE)}${wash(circ(32, 26, 20), '#f7efe1', 0.95)}
    ${wash(circ(32, 26, 20), '#e8dcc6', 0.35, false)}
    ${ink('M18 36c4-4 8-6 12-12c3-4 7-6 12-7M30 24c-1-4 0-7 2-9M38 18c2-3 2-5 1-8', 1.1, BROWN)}
    ${blossom(24, 31, 3.6)}${blossom(31, 22, 3.2, PINK2)}${blossom(40, 17, 3.4)}${blossom(33, 14, 2.6, PINK2)}
    ${wash(R(42, 32, 3.6, 4.4), VERM, 0.9)}
    ${ink(circ(32, 26, 20), 1.6, '#8a6a3a', 0.9)}${ink(circ(32, 26, 18.8), 0.5, '#c8a86a', 0.8)}`,

  // La boussole du géomancien (罗盘), plateau de bois et anneaux gravés
  luopan: `${shadow(24, 59)}
    ${solid('M8 12h48v44h-48z', '#a8743e')}${wash('M8 12h48v44h-48z', '#b07a3e', 0.95)}${ink('M8 12h48v44h-48z', 0.8, '#5a3a1c', 0.9)}
    ${ink('M8 34h48M32 12v44', 0.5, '#e8c890', 0.7)}
    ${solid(circ(32, 34, 20), '#e9c46a')}${wash(circ(32, 34, 20), GOLD, 0.95)}
    ${ink(circ(32, 34, 20) + circ(32, 34, 16.4) + circ(32, 34, 12.8) + circ(32, 34, 9), 0.7, '#5a3a1c', 0.9)}
    ${ink([...Array(24).keys()].map(k => { const a = k * Math.PI / 12; return `M${(32 + Math.cos(a) * 16.6).toFixed(1)} ${(34 + Math.sin(a) * 16.6).toFixed(1)}L${(32 + Math.cos(a) * 19.8).toFixed(1)} ${(34 + Math.sin(a) * 19.8).toFixed(1)}`; }).join(''), 0.45, '#5a3a1c', 0.9)}
    ${ink([...Array(8).keys()].map(k => { const a = k * Math.PI / 4 + 0.2; return `M${(32 + Math.cos(a) * 14.6).toFixed(1)} ${(34 + Math.sin(a) * 14.6).toFixed(1)}h.8`; }).join(''), 1, VERM)}
    ${solid(circ(32, 34, 6.4), '#fbf3dc')}${ink(circ(32, 34, 6.4), 0.6, '#5a3a1c')}
    ${blot('M32 28.6l1.4 5.4l-1.4.6l-1.4-.6z', VERM)}${blot('M32 39.4l1.4-5.4l-1.4-.6l-1.4.6z', INK)}
    ${shine(24, 26, 4, 1.4, -35, 0.45)}`,

  // Le cheval volant de Gansu : bronze au galop, un sabot posé sur une hirondelle
  matafeiyan: `${shadow(18, 60)}
    ${solid('M24 56c-3-2-7-2-10 0c2 1 4 2 6 1l4 2l6-1l6-3c-4-1-8 0-12 1z', '#5f7f66')}${wash('M24 56c-3-2-7-2-10 0c2 1 4 2 6 1l4 2l6-1l6-3c-4-1-8 0-12 1z', BRONZE, 0.9)}
    ${ink('M14 56q5-2 10 0M30 55l6-2', 0.6, BRONZE2)}${blot(circ(15.6, 55.6, 0.5), INK)}
    ${ink('M25 40l-1 9l-1 5', 2.8, BRONZE)}${ink('M20 38l-8 4l-4-2', 2.6, BRONZE)}${ink('M42 40l8 4l4-3', 2.6, BRONZE)}${ink('M38 41l2 7l-4 4', 2.6, BRONZE)}
    ${solid('M18 34c1-6 8-9 16-8c6 1 9 3 11 2c2 4 1 10-3 13c-6 3-16 3-21 0c-2-1-3-4-3-7z', BRONZE)}
    ${wash('M18 34c1-6 8-9 16-8c6 1 9 3 11 2c2 4 1 10-3 13c-6 3-16 3-21 0c-2-1-3-4-3-7z', BRONZE, 0.95)}
    ${wash('M22 31c5-3 11-3 16-2', '#a9c9a4', 0.55, false)}
    ${solid('M42 29c2-5 4-10 8-13c2-2 5-2 7 0c2 2 2 4 1 6l-3 1c-2 1-3 3-4 6c-2 2-5 2-9 0z', BRONZE)}${wash('M42 29c2-5 4-10 8-13c2-2 5-2 7 0c2 2 2 4 1 6l-3 1c-2 1-3 3-4 6c-2 2-5 2-9 0z', BRONZE, 0.95)}
    ${ink('M18 34c1-6 8-9 16-8c6 1 9 3 11 2M42 29c2-5 4-10 8-13c2-2 5-2 7 0c2 2 2 4 1 6l-3 1c-2 1-3 3-4 6', 0.8, BRONZE2, 0.85)}
    ${wash('M50 14l1-4l2 4z', BRONZE, 0.95)}${blot(circ(53, 18, 0.8), INK)}${ink('M57 21.6l1.4.4', 0.7, INK)}
    ${washS('M47 18c-3 2-5 6-6 10', '#4f6e58', 2.2, 0.9)}${ink('M46 20l-2 1M45 23l-2 1M44 26l-2 1', 0.8, BRONZE2)}
    ${washS('M18 33c-6-2-10-7-11-13', BRONZE, 3, 0.9)}${ink('M7 20q2 3 5 4M9 24q2 2 4 2', 0.8, BRONZE2)}
    ${wash('M24 39c5 2 11 2 16-1', '#c08a4a', 0.35, false)}`,

  // Le lingot d'or (元宝), avec quelques pièces
  yuanbao: `${shadow(24, 56)}
    ${[[14, 50], [50, 51]].map(([x, y]) => `${solid(ell(x, y, 6, 2.6), GOLD)}${wash(ell(x, y, 6, 2.6), GOLD, 0.95)}${ink(ell(x, y, 6, 2.6), 0.6, GOLD3)}${ink(`M${x - 1.6} ${y - 0.8}h3.2v1.6h-3.2z`, 0.6, GOLD3)}`).join('')}
    ${solid('M8 30c6 4 10 6 24 6s18-2 24-6c-1 8-4 18-10 21c-4 2-10 3-14 3s-10-1-14-3c-6-3-9-13-10-21z', GOLD)}
    ${wash('M8 30c6 4 10 6 24 6s18-2 24-6c-1 8-4 18-10 21c-4 2-10 3-14 3s-10-1-14-3c-6-3-9-13-10-21z', GOLD, 0.95)}
    ${wash('M8 30c-2-6 0-12 4-12c2 4 4 8 6 12z', GOLD2, 0.95)}${wash('M56 30c2-6 0-12-4-12c-2 4-4 8-6 12z', GOLD2, 0.95)}
    ${solid(ell(32, 28, 11, 9), GOLD2)}${wash(ell(32, 28, 11, 9), GOLD2, 0.95)}${wash(ell(34, 30, 8, 6), GOLD, 0.55, false)}
    ${ink('M8 30c6 4 10 6 24 6s18-2 24-6c-1 8-4 18-10 21c-4 2-10 3-14 3s-10-1-14-3c-6-3-9-13-10-21zM8 30c-2-6 0-12 4-12c2 4 4 8 6 12M56 30c2-6 0-12-4-12c-2 4-4 8-6 12', 0.8, GOLD3, 0.9)}
    ${ink(ell(32, 28, 11, 9), 0.8, GOLD3, 0.9)}
    ${shine(27, 23, 3.4, 1.6, -30, 0.9)}${shine(16, 40, 1.4, 4, 10, 0.6)}
    ${ink('M10 12l1.4 3M10 15l3-1.4M52 10l1.4 3M52 13l3-1.4', 0.9, GOLD)}`,

  // Le dragon d'azur de l'Est (青龙)
  qinglong: `${wash(circ(32, 32, 27), INDIGO2, 0.22, false)}
    ${washS('M50 50c-8 6-20 4-22-4s8-12 6-20s-12-8-16-4', '#3f8f86', 6.4, 0.95)}
    ${ink('M50 50c-8 6-20 4-22-4s8-12 6-20s-12-8-16-4', 6.4, '#1f5a54', 0.2)}
    ${ink('M47 51l-1 2M40 53l-1 2M31 49l-2 1M28 41l-2-1M32 33l2-1M35 26l2 1M30 20l1-2M23 18l0-2', 1, VERM2)}
    ${ink('M48 50q-6 4-14 2M30 46q-2-6 4-10', 0.7, '#a8e0d4', 0.7)}
    ${washS('M50 50c3 2 6 1 7-2', '#3f8f86', 3, 0.9)}${wash('M57 48l4-2l-2 4l3 1l-5 1z', VERM2, 0.9)}
    ${solid('M18 22c-4-2-6-6-4-9c3-2 7-1 9 1c2 2 1 6-1 8z', '#3f8f86')}${wash('M18 22c-4-2-6-6-4-9c3-2 7-1 9 1c2 2 1 6-1 8z', '#3f8f86', 0.95)}
    ${ink('M16 13q-2-5 1-8M19 13q0-5 4-7', 1.2, GOLD3)}${blot(circ(16.8, 16, 0.9), INK)}<circle cx="17.1" cy="15.7" r=".35" fill="#fff"/>
    ${ink('M13 19q-6 2-8 8M14 20q-4 5-3 10', 0.8, '#1f5a54')}
    ${solid(circ(9, 34, 4), '#fff6d8')}${wash(circ(9, 34, 4), GOLD2, 0.7, false)}${flame(9, 31, 0.6)}`,

  // Le tigre blanc de l'Ouest (白虎)
  baihu: `${shadow(20, 58)}
    ${solid('M14 56c-2-10 2-20 10-24c-2-6 0-14 8-16c8-1 13 5 12 12c6 4 8 14 6 28z', WHITE)}${wash('M14 56c-2-10 2-20 10-24c-2-6 0-14 8-16c8-1 13 5 12 12c6 4 8 14 6 28z', '#f4f1ea', 0.95)}
    ${ink('M14 56c-2-10 2-20 10-24c-2-6 0-14 8-16c8-1 13 5 12 12c6 4 8 14 6 28', 0.9, INK, 0.65)}
    ${ink('M17 44q4-1 6 2M16 50q4-1 6 2M45 42q-4 0-6 3M47 48q-4 0-6 3M26 36q2 2 1 5M38 36q-2 2-1 5', 1.6, INK, 0.85)}
    ${ink('M50 52c6 0 9-4 8-10c-1 3-3 5-6 5', 3, WHITE)}${ink('M50 52c6 0 9-4 8-10M54 47q2-1 3 1M56 44q1 1 2 0', 0.8, INK, 0.7)}
    ${wash(circ(24, 18, 3) + circ(42, 18, 3), WHITE, 0.95)}${ink(circ(24, 18, 3) + circ(42, 18, 3), 0.7, INK, 0.7)}${wash(circ(24, 18, 1.4) + circ(42, 18, 1.4), PINK, 0.8, false)}
    ${ink('M29 18.4h8M30 20.4h6M29 22.4h8M33 18.4v4', 1, INK)}
    ${solid(ell(28.4, 26.6, 2.2, 2.4), '#9fd3f0')}${solid(ell(37.6, 26.6, 2.2, 2.4), '#9fd3f0')}${blot(ell(28.4, 27, 1, 1.6), INK)}${blot(ell(37.6, 27, 1, 1.6), INK)}
    <circle cx="29" cy="26" r=".5" fill="#fff"/><circle cx="38.2" cy="26" r=".5" fill="#fff"/>
    ${blot('M31.6 30.4h2.8l-1.4 1.6z', PINK)}${ink('M33 32v1.4M33 33.4q-2 1.4-3.6 0M33 33.4q2 1.4 3.6 0', 0.7, INK)}
    ${ink('M24 30h-5M24 31.6l-5 1M42 30h5M42 31.6l5 1', 0.5, INK, 0.6)}${ink('M24 24q2-2 3 0M39 24q1-2 3 0', 1.2, INK, 0.8)}
    ${ink('M20 56c0-4 2-6 5-6M46 56c0-4-2-6-5-6', 0.8, INK, 0.6)}`,

  // L'oiseau vermillon du Sud (朱雀), longues plumes de flamme
  zhuque: `${wash(circ(32, 32, 26), VERM2, 0.16, false)}
    ${washS('M30 40c-8 6-14 14-16 22', VERM, 3.6, 0.9)}${washS('M32 42c-2 8-2 14 2 20', GOLD, 3, 0.9)}${washS('M34 40c6 6 12 10 20 12', VERM2, 3, 0.9)}
    ${wash('M14 58c2-2 4-2 5 0c-2 1-4 1-5 0z', GOLD2, 0.95)}${wash('M33 60c2-2 4-1 4 1c-2 1-3 1-4-1z', VERM2, 0.95)}${wash('M52 51c2-1 4 0 4 2c-2 1-3 0-4-2z', GOLD2, 0.95)}
    ${solid('M22 34c0-8 6-12 12-12c6 0 9 4 9 10c0 6-5 10-11 10c-5 0-10-3-10-8z', VERM)}${wash('M22 34c0-8 6-12 12-12c6 0 9 4 9 10c0 6-5 10-11 10c-5 0-10-3-10-8z', VERM, 0.95)}
    ${wash('M26 34c0-4 4-7 8-7', GOLD2, 0.55, false)}
    ${wash('M24 30c-8-6-14-16-14-24c6 4 10 6 14 10c0-6 2-10 6-14c2 8 0 16-2 24z', VERM2, 0.92)}${ink('M24 30c-8-6-14-16-14-24c6 4 10 6 14 10c0-6 2-10 6-14c2 8 0 16-2 24', 0.7, '#8a2216', 0.8)}
    ${ink('M14 12l6 8M18 9l4 8M24 6l2 10', 0.6, GOLD, 0.8)}
    ${solid(circ(42, 22, 5), VERM)}${wash(circ(42, 22, 5), VERM, 0.95)}${blot('M46.6 22.4l5 1.4l-5 1.4z', GOLD)}
    ${blot(circ(43.4, 21.2, 1), INK)}<circle cx="43.8" cy="20.8" r=".4" fill="#fff"/>
    ${ink('M40 17q0-6 4-8M42 17q2-5 6-6', 1.2, GOLD)}${wash(circ(44, 9, 1.4) + circ(48.4, 11, 1.4), GOLD2, 0.95)}`,

  // La tortue noire du Nord (玄武), enlacée par un serpent
  xuanwu: `${shadow(24, 56)}
    ${blot('M14 48l-4 4M50 48l4 4M18 52l-3 4M46 52l3 4', '#2a3a3a', 0.9)}${ink('M14 48l-4 4M50 48l4 4M18 52l-3 4M46 52l3 4', 3, '#2f4848', 0.9)}
    ${solid('M12 46c0-12 9-20 20-20s20 8 20 20c-6 4-14 6-20 6s-14-2-20-6z', '#2f4848')}${wash('M12 46c0-12 9-20 20-20s20 8 20 20c-6 4-14 6-20 6s-14-2-20-6z', '#2f4848', 0.95)}
    ${ink('M32 28v20M22 31l4 7l-4 8M42 31l-4 7l4 8M26 38h12M18 42h8M38 42h8', 0.8, '#8fb3a8', 0.8)}
    ${wash('M20 34c4-4 8-6 12-6', '#8fb3a8', 0.4, false)}
    ${solid(ell(56, 42, 5, 4), '#3f5a5a')}${wash(ell(56, 42, 5, 4), '#3f5a5a', 0.95)}${blot(circ(58, 41, 0.8), '#e8c26a')}
    ${washS('M8 50c-4-8 0-16 8-18c10-3 18 4 26 2c6-1 8-6 6-12c-2-5-8-6-10-2', '#5b8566', 3.6, 0.95)}
    ${ink('M8 50c-4-8 0-16 8-18c10-3 18 4 26 2c6-1 8-6 6-12c-2-5-8-6-10-2', 0.6, LEAF, 0.8)}
    ${solid('M38 20c-2-3-1-6 2-6c3 0 4 3 3 5c-1 2-3 2-5 1z', '#5b8566')}${blot(circ(40.6, 16.6, 0.6), '#e8c26a')}${ink('M38 19l-3 1M35 20l-1-1M35 20l-1 1', 0.6, VERM)}
    ${ink('M12 40q2 2 4 1M20 34q2 2 4 1M30 36q2 2 4 1', 0.6, '#a8d0b0', 0.8)}`,

  // Le qilin, cerf-dragon aux écailles d'or, sabots dans les flammes
  qilin: `${shadow(20, 60)}
    ${flame(16, 59, 0.8)}${flame(24, 60, 0.8)}${flame(38, 60, 0.8)}${flame(46, 59, 0.8)}
    ${ink('M18 40l-2 18M24 41l0 18M38 41l0 18M45 40l1 18', 2.4, '#b8903a')}
    ${solid('M14 34c0-6 6-10 16-10c8 0 14 2 18 6c2 3 1 8-3 10c-6 3-20 3-26 1c-3-1-5-4-5-7z', '#d9b24a')}
    ${wash('M14 34c0-6 6-10 16-10c8 0 14 2 18 6c2 3 1 8-3 10c-6 3-20 3-26 1c-3-1-5-4-5-7z', '#d9b24a', 0.95)}
    ${ink([[19, 30], [25, 29], [31, 29], [37, 30], [22, 35], [28, 35], [34, 35], [40, 35]].map(([x, y]) => `M${x - 2.4} ${y}q2.4 2.4 4.8 0`).join(''), 0.75, '#5f8a4a', 0.9)}
    ${wash('M18 31c6-3 16-4 26-1', '#8fc07a', 0.4, false)}
    ${ink('M14 34c0-6 6-10 16-10c8 0 14 2 18 6c2 3 1 8-3 10c-6 3-20 3-26 1c-3-1-5-4-5-7z', 0.7, '#8a6a1a', 0.8)}
    ${solid('M42 28c1-6 3-12 7-15c3-2 7-1 9 2c1 2 0 4-2 5c-2 1-4 2-5 5l-2 5z', '#d9b24a')}${wash('M42 28c1-6 3-12 7-15c3-2 7-1 9 2c1 2 0 4-2 5c-2 1-4 2-5 5l-2 5z', '#d9b24a', 0.95)}
    ${ink('M42 28c1-6 3-12 7-15c3-2 7-1 9 2c1 2 0 4-2 5c-2 1-4 2-5 5', 0.7, '#8a6a1a', 0.85)}
    ${ink('M50 12q-2-5 1-9M53 12q2-4 6-5M51 7l-2-2M55 8l1-3', 1.2, '#8a6a1a')}
    ${blot(circ(53, 16, 0.9), INK)}<circle cx="53.3" cy="15.7" r=".35" fill="#fff"/>${ink('M58 19q2 2 2 5M57 19q0 3-2 5', 0.8, '#5f8a4a')}
    ${washS('M45 22c-3 2-5 5-5 9', '#7fb07a', 2.6, 0.85)}${washS('M14 32c-5-1-8 2-9 6', '#d9762a', 2.6, 0.9)}${flame(5, 39, 0.7)}`,

  // Le pixiu, gardien des trésors : lion ailé d'or assis sur des pièces
  pixiu: `${shadow(20, 58)}
    ${[[22, 56], [42, 56], [32, 57]].map(([x, y]) => `${solid(ell(x, y, 5, 2), GOLD)}${ink(ell(x, y, 5, 2), 0.5, GOLD3)}`).join('')}
    ${solid('M16 52c-2-8 0-16 6-20c4-3 10-3 14 0c6 2 10 8 10 16c0 2-1 4-2 4z', '#d9a440')}${wash('M16 52c-2-8 0-16 6-20c4-3 10-3 14 0c6 2 10 8 10 16c0 2-1 4-2 4z', '#d9a440', 0.95)}
    ${ink('M16 52c-2-8 0-16 6-20c4-3 10-3 14 0c6 2 10 8 10 16', 0.8, GOLD3, 0.85)}
    ${wash('M30 34c6-8 16-10 24-6c-6 1-10 4-12 8c-4-2-8-2-12-2z', GOLD2, 0.95)}${ink('M30 34c6-8 16-10 24-6c-6 1-10 4-12 8M36 32l4-3M40 33l5-2', 0.6, GOLD3, 0.85)}
    ${washS('M46 50c6 0 10-6 8-12', '#d9a440', 3, 0.9)}${ink('M54 38q-2-2-4 0M55 41q-2-1-3 1', 0.8, GOLD3)}
    ${solid(circ(20, 26, 9), '#e3b04a')}${wash(circ(20, 26, 9), '#e3b04a', 0.95)}
    ${ink('M12 24q-4-2-4-6M13 20q-2-4 0-7M17 17q0-4 3-6M22 17q2-3 5-3M27 20q3-1 5 1', 1.4, GOLD3, 0.9)}
    ${ink('M20 15q0-4 2-6', 1.2, GOLD3)}
    ${blot(circ(17, 25, 1.2) + circ(23.6, 25, 1.2), INK)}<circle cx="17.4" cy="24.6" r=".45" fill="#fff"/><circle cx="24" cy="24.6" r=".45" fill="#fff"/>
    ${ink('M17 30q3.4 2 6.8 0M18.6 30.4v1.4M21.4 30.4v1.4', 0.8, '#7a4a12')}${wash(circ(14.6, 28.4, 1.6) + circ(25.4, 28.4, 1.6), PINK, 0.4, false)}
    ${ink('M20 46v6M28 46v6', 2.4, '#c08a30')}`,

  // Le renard à neuf queues, en éventail
  jiuweihu: `${shadow(18, 58)}
    ${[-70, -52, -34, -16, 2, 20, 38, 56, 74].map((a, i) => { const r = a * Math.PI / 180, x = 32 + Math.sin(r) * 22, y = 40 - Math.cos(r) * 22; return `${washS(`M32 44Q${(32 + Math.sin(r) * 10).toFixed(1)} ${(42 - Math.cos(r) * 12).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`, i % 2 ? '#f0a45a' : '#e8903a', 5.4, 0.9)}${wash(circ(+x.toFixed(1), +y.toFixed(1), 3), WHITE, 0.95)}`; }).join('')}
    ${solid('M22 56c-2-8 2-16 10-16s12 8 10 16z', '#f0a45a')}${wash('M22 56c-2-8 2-16 10-16s12 8 10 16z', '#f0a45a', 0.95)}${wash('M27 56c0-6 2-10 5-10s5 4 5 10z', WHITE, 0.95)}
    ${solid('M24 36c0-6 4-9 8-9s8 3 8 9c0 4-4 7-8 7s-8-3-8-7z', '#f0a45a')}${wash('M24 36c0-6 4-9 8-9s8 3 8 9c0 4-4 7-8 7s-8-3-8-7z', '#f0a45a', 0.95)}
    ${wash('M27 38c1 3 3 5 5 5s4-2 5-5c-2 1-3 1-5 1s-3 0-5-1z', WHITE, 0.95)}
    ${wash('M24 32l-2-9l7 5z', '#f0a45a', 0.95)}${wash('M40 32l2-9l-7 5z', '#f0a45a', 0.95)}${wash('M24.6 30l-1-5l3.4 3z', PINK2, 0.9)}${wash('M39.4 30l1-5l-3.4 3z', PINK2, 0.9)}
    ${ink('M27.4 34.4q1.4-1.2 2.8 0M33.8 34.4q1.4-1.2 2.8 0', 0.9, INK)}${blot('M31 38h2l-1 1.2z', INK)}
    ${ink('M32 30v-2M30.6 29.4l1.4-1.4l1.4 1.4', 0.8, VERM)}${wash(circ(27, 37, 1.4) + circ(37, 37, 1.4), PINK, 0.45, false)}`,

  // Le phénix (凤凰), plumes ocellées et couronne d'or
  fenghuang: `${wash(circ(32, 32, 27), GOLD2, 0.18, false)}
    ${[[22, 60, '#3f8f86'], [30, 62, VERM], [40, 60, '#3f5f9a'], [48, 56, GOLD]].map(([x, y, c]) => `${washS(`M32 40Q${(32 + x) / 2} ${y - 10} ${x} ${y}`, c, 2.4, 0.9)}${wash(circ(x, y - 1, 2.6), c, 0.9)}${wash(circ(x, y - 1, 1.1), GOLD2, 0.95)}`).join('')}
    ${solid('M24 36c0-8 6-12 12-12c6 0 8 4 8 9c0 6-5 10-11 10c-5 0-9-3-9-7z', VERM2)}${wash('M24 36c0-8 6-12 12-12c6 0 8 4 8 9c0 6-5 10-11 10c-5 0-9-3-9-7z', VERM2, 0.95)}
    ${wash('M26 30c-6-10-6-20-2-26c4 6 6 10 8 14c2-6 6-10 10-12c0 8-4 16-10 22z', GOLD, 0.92)}${wash('M30 30c-2-6-2-12 0-16', '#3f8f86', 0.6, false)}
    ${ink('M26 30c-6-10-6-20-2-26c4 6 6 10 8 14c2-6 6-10 10-12c0 8-4 16-10 22', 0.6, GOLD3, 0.85)}
    ${ink('M24 8l4 8M30 6l1 9M40 8l-4 8', 0.5, VERM, 0.7)}
    ${solid(circ(44, 24, 4.6), VERM2)}${wash(circ(44, 24, 4.6), VERM2, 0.95)}${blot('M48.4 24.4l4.6 1.2l-4.6 1.2z', GOLD)}
    ${blot(circ(45.2, 23.2, 0.9), INK)}<circle cx="45.6" cy="22.8" r=".35" fill="#fff"/>
    ${ink('M42 20q-1-5 2-7M44 20q1-5 5-6M46 21q3-3 6-2', 1, GOLD)}${wash(circ(44, 12.6, 1.2) + circ(49.4, 13.6, 1.2) + circ(52.2, 18.6, 1.2), GOLD2, 0.95)}
    ${washS('M44 29c0 3-2 5-4 6', '#3f8f86', 1.6, 0.8)}`,

  // Le sceptre ruyi (如意) : jade et ruban de soie rouge
  ruyi: `${shadow(22)}
    ${solid('M8 44c8-2 12-12 20-18c6-4 14-4 18 0c3 3 1 8-3 8c-4 0-4-5-1-5', JADEST)}${washS('M10 44c8-3 12-12 20-18c6-4 12-3 15 0', JADEST, 5, 0.95)}
    ${washS('M10 44c8-3 12-12 20-18', '#cfeedd', 1.6, 0.9)}
    ${solid('M44 24c4-3 10-2 11 3c1 4-3 7-7 6c-3-1-4-4-2-6c1-1 3-1 3 1', JADEST)}${wash('M44 24c4-3 10-2 11 3c1 4-3 7-7 6c-3-1-4-4-2-6', JADEDK, 0.7)}
    ${ink('M44 24c4-3 10-2 11 3c1 4-3 7-7 6', 0.8, '#2c5a44', 0.85)}
    ${solid(circ(10, 44, 3.4), VERM)}${ink('M10 47c-2 5 1 8-2 11M10 47c2 5-1 8 2 11', 1.6, VERM2)}${wash('M8 50l-2 6M12 50l2 6', VERM2, 0.6, false)}
    ${shine(24, 30, 4, 1.4, -35, 0.8)}`,

  // La lanterne de palais (宫灯)
  gongdeng: `${shadow(14, 60)}
    ${ink('M32 6v7', 1.6, BROWN)}${solid('M24 13h16l2 4H22z', GOLD)}${ink('M24 13h16l2 4H22z', 0.8, GOLD3)}
    ${solid('M22 17h20l2 4v22l-2 4H22l-2-4V21z', VERM)}${wash('M22 17h20l2 4v22l-2 4H22l-2-4V21z', VERM2, 0.9)}
    ${solid('M26 21h12v22H26z', '#f9d98a', 0.7)}${wash('M26 21h12v22H26z', GOLD2, 0.7, false)}
    ${ink('M26 21v22M32 21v22M38 21v22M20 29h24M20 36h24', 0.7, GOLD3, 0.8)}
    ${solid('M22 47h20l-2 4H24z', GOLD)}${ink('M22 47h20l-2 4H24z', 0.8, GOLD3)}
    ${ink('M32 51v4M28 51l-1 5M36 51l1 5', 1.4, VERM2)}${solid(circ(32, 58, 1.6), VERM)}
    ${blot('M32 32c-2-1-2-3 0-5c2 2 2 4 0 5z', VERM2)}${shine(25, 25, 1.8, 4, 8, 0.6)}`,

  // Le boulier (算盘)
  suanpan: `${shadow(22, 56)}
    ${solid('M8 20h48v32H8z', BROWN)}${wash('M8 20h48v32H8z', '#9a6a3a', 0.9)}${solid('M12 24h40v24H12z', '#e2c48a')}
    ${ink('M12 31h40', 1.4, BROWN)}${ink('M8 20h48v32H8z', 1, '#5a3a1a', 0.9)}
    ${[16, 24, 32, 40, 48].map(x => `${ink(`M${x} 24v24`, 0.8, '#7a5a3a')}${solid(ell(x, 27, 2.4, 2), VERM)}${solid(ell(x, 36, 2.4, 2), '#2a2a2a')}${solid(ell(x, 40, 2.4, 2), '#2a2a2a')}${solid(ell(x, 44, 2.4, 2), '#2a2a2a')}`).join('')}
    ${solid(ell(24, 33.6, 2.4, 2), VERM)}${solid(ell(40, 33.6, 2.4, 2), VERM)}${shine(14, 22, 5, 1, 0, 0.5)}`,

  // Le sceau de lettré (印章) : pierre et empreinte rouge
  yinzhang: `${shadow(20, 58)}
    ${solid('M26 8h12c3 0 4 3 3 6c-1 3-1 6 0 9H23c1-3 1-6 0-9c-1-3 0-6 3-6z', '#d9b36a')}${wash('M26 8h12c3 0 4 3 3 6', GOLD2, 0.9)}${ink('M26 8h12c3 0 4 3 3 6c-1 3-1 6 0 9H23c1-3 1-6 0-9c-1-3 0-6 3-6z', 0.8, GOLD3, 0.8)}
    ${solid('M20 23h24v18H20z', '#efe2c4')}${wash('M20 23h24v18H20z', '#e8d6a8', 0.8, false)}${ink('M20 23h24v18H20z', 0.9, '#8a6a3a', 0.8)}
    ${solid('M16 46h32v10H16z', VERM)}${wash('M16 46h32v10H16z', VERM2, 0.85)}
    ${solid('M20 49h6v4h-6zM28 49h8v1.6h-8zM28 52h8v1.6h-8zM38 49h6v4h-6z', '#fbe4d8')}${ink('M16 46h32v10H16z', 0.8, '#7a1a14', 0.85)}
    ${shine(26, 12, 2, 1, -30, 0.7)}`,

  // Le miroir bagua (八卦镜)
  bagua: `${shadow(22, 58)}
    ${solid(circ(32, 32, 24), VERM)}${wash(circ(32, 32, 24), VERM2, 0.9)}${ink(circ(32, 32, 24), 1, '#7a1a14', 0.9)}
    ${solid(circ(32, 32, 10), '#dff1f0')}${wash(circ(32, 32, 10), '#9fd0d8', 0.7)}${ink(circ(32, 32, 10), 0.9, GOLD3)}${shine(28, 28, 3.4, 1.4, -40, 0.9)}
    ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a} 32 32)">${ink('M28 11h8M28 14h3.4M32.6 14h3.4M28 17h8', 1, GOLD2)}</g>`).join('')}
    ${solid(circ(32, 32, 0.1), GOLD)}`,

  // Le vase cloisonné (景泰蓝)
  jingtailan: `${shadow(16, 59)}
    ${solid('M26 8h12l-1 8c8 4 12 12 11 22c-1 8-6 14-16 14s-15-6-16-14c-1-10 3-18 11-22z', COBALT)}${wash('M26 8h12l-1 8c8 4 12 12 11 22c-1 8-6 14-16 14s-15-6-16-14c-1-10 3-18 11-22z', '#3f63a8', 0.9)}
    ${solid('M24 52h16v4H24z', GOLD)}${ink('M24 52h16v4H24zM26 8h12', 0.9, GOLD3)}
    ${[[26, 28], [38, 26], [32, 38], [24, 40], [40, 40]].map(([x, y]) => `${solid(circ(x, y, 3.4), GOLD2)}${ink(circ(x, y, 3.4), 0.7, GOLD3)}${blot(circ(x, y, 1.2), VERM)}`).join('')}
    ${ink('M20 22c8 3 16 3 24 0M18 46c9 3 19 3 28 0', 1, GOLD, 0.9)}
    ${wash('M22 28c-1 6 0 12 3 16', '#bcd0f0', 0.5, false)}${shine(24, 22, 1.6, 5, 8, 0.55)}`,

  // Les quatre trésors du lettré (文房四宝) : pinceau, bâton d'encre, pierre à encre, papier
  wenfang: `${wash(circ(32, 32, 27), GOLD2, 0.18, false)}${shadow(24, 58)}
    ${solid('M8 44l44-18l3 6l-44 18z', '#fffaf0')}${ink('M8 44l44-18l3 6l-44 18z', 0.8, '#a89878', 0.8)}${ink('M16 44l30-12M20 49l30-12', 0.5, '#c8b898', 0.7)}
    ${solid('M30 40h22v14H30z', '#5a5a64')}${wash('M30 40h22v14H30z', '#3a3a44', 0.9)}${solid(ell(41, 46, 7, 3.4), '#14141c')}${ink('M30 40h22v14H30z', 0.9, '#2a2a30')}
    ${solid('M10 28l16-10l3 5l-16 10z', '#1a1a22')}${ink('M10 28l16-10l3 5l-16 10z', 0.7, GOLD, 0.9)}${solid('M14 24l3-2', GOLD)}
    ${solid('M16 52l32-22', BROWN)}${ink('M16 52l30-21', 2.4, BROWN)}${solid('M46 31l8-5l-1 5z', '#2a2a30')}${ink('M52 27l5-3', 1.4, INK)}
    ${shine(36, 42, 3, 1.2, -20, 0.5)}`,

  // Le lapin de jade (玉兔) pilant l'élixir sous la lune
  yutu: `${wash(circ(32, 26, 22), '#fff6d0', 0.35, false)}${shadow(16, 59)}
    ${solid(circ(32, 26, 20), '#fffbe8', 0.5)}${ink(circ(32, 26, 20), 0.8, GOLD2, 0.7)}
    ${solid('M20 56c-4-10 0-20 8-22c6-1 12 2 14 8c2 6 0 12-2 14z', JADEST)}${wash('M20 56c-4-10 0-20 8-22c6-1 12 2 14 8c2 6 0 12-2 14z', '#a7d6bc', 0.9)}
    ${solid(circ(36, 32, 7), '#a7d6bc')}${wash(circ(36, 32, 7), JADEST, 0.8)}
    ${solid(ell(33, 17, 2.2, 8), '#a7d6bc')}${solid(ell(40, 18, 2.2, 8), '#a7d6bc')}${wash(ell(33, 17, 1, 5.4), PINK, 0.6, false)}${wash(ell(40, 18, 1, 5.4), PINK, 0.6, false)}
    ${ink('M31 10c-1 6 0 10 2 14M41 11c2 5 1 9-1 13', 0.8, JADEDK, 0.8)}
    ${blot(circ(38.6, 31, 1), INK)}<circle cx="38.9" cy="30.7" r=".35" fill="#fff"/>${ink('M40 35q1.4 1 2.6 0', 0.6, JADEDK)}
    ${solid('M44 38l8 14', BROWN)}${ink('M44 38l9 15', 2.2, BROWN)}${solid('M50 50h8v6h-8z', '#d9a440')}${ink('M50 50h8v6h-8z', 0.8, GOLD3)}${shine(33, 40, 2, 4, 10, 0.5)}`,

  // Le crapaud d'or (金蟾), une pièce dans la gueule
  jinchan: `${shadow(22, 58)}
    ${solid('M10 50c-2-12 6-22 22-22s24 10 22 22c0 4-8 6-22 6s-22-2-22-6z', GOLD)}${wash('M10 50c-2-12 6-22 22-22s24 10 22 22c0 4-8 6-22 6s-22-2-22-6z', '#e3b04a', 0.95)}
    ${ink('M10 50c-2-12 6-22 22-22s24 10 22 22', 0.9, GOLD3, 0.85)}
    ${solid(circ(22, 28, 5), GOLD2)}${solid(circ(42, 28, 5), GOLD2)}${ink(circ(22, 28, 5), 0.7, GOLD3)}${ink(circ(42, 28, 5), 0.7, GOLD3)}
    ${blot(circ(22, 28, 2), INK)}${blot(circ(42, 28, 2), INK)}<circle cx="22.6" cy="27.4" r=".7" fill="#fff"/><circle cx="42.6" cy="27.4" r=".7" fill="#fff"/>
    ${ink('M20 40q12 6 24 0', 1, '#7a4a12')}${solid(circ(32, 46, 4.4), GOLD2)}${ink(circ(32, 46, 4.4), 0.8, GOLD3)}${solid('M30.6 44.6h2.8v2.8h-2.8z', GOLD3)}
    ${[[18, 40], [46, 40], [26, 34], [38, 34], [32, 31]].map(([x, y]) => blot(circ(x, y, 1.2), GOLD3, 0.5)).join('')}${shine(24, 36, 4, 1.4, -30, 0.7)}`,

  // La gourde (葫芦), protectrice des maisons
  hulu: `${shadow(14, 59)}
    ${solid('M32 6c4 0 6 3 4 6c-2 0-4 0-4 0s-2 0-4 0c-2-3 0-6 4-6z', '#4aa56a')}${ink('M32 6c0-4 4-4 6-2', 1.4, '#3a7a4a')}
    ${solid('M32 12c8 0 12 5 11 11c-1 4-4 6-5 8c6 3 10 8 10 15c0 9-7 12-16 12s-16-3-16-12c0-7 4-12 10-15c-1-2-4-4-5-8c-1-6 3-11 11-11z', GOLD)}${wash('M32 12c8 0 12 5 11 11c-1 4-4 6-5 8c6 3 10 8 10 15c0 9-7 12-16 12s-16-3-16-12c0-7 4-12 10-15c-1-2-4-4-5-8c-1-6 3-11 11-11z', '#e3a73a', 0.95)}
    ${ink('M26 31c4 2 8 2 12 0', 1, GOLD3)}${ink('M32 12c8 0 12 5 11 11c-1 4-4 6-5 8', 0.8, GOLD3, 0.85)}
    ${ink('M28 6c-6-1-9 3-8 6', 1.2, '#4aa56a')}${solid('M22 12c4 1 6 0 6-2', '#5cba7a')}
    ${solid('M36 31l6 6M30 31l-6 6', VERM, 0)}${ink('M34 29l3 3M30 29l-3 3', 1.4, VERM2)}${shine(26, 46, 3, 7, 10, 0.55)}${shine(27, 20, 2.4, 1.2, -30, 0.7)}`,

  // Le champignon d'immortalité (灵芝)
  lingzhi: `${wash(circ(32, 30, 25), PINK, 0.14, false)}${shadow(14, 58)}
    ${solid('M30 56c0-8 1-14-1-20h6c-2 6-1 12 0 20z', '#c9a06a')}${ink('M30 56c0-8 1-14-1-20M35 36c-2 6-1 12 0 20', 0.8, BROWN, 0.8)}
    ${solid('M10 34c0-12 10-20 22-20s22 8 22 20c-6 4-14 4-22 2c-8 2-16 2-22-2z', VERM)}${wash('M10 34c0-12 10-20 22-20s22 8 22 20c-6 4-14 4-22 2c-8 2-16 2-22-2z', '#d94a3a', 0.9)}
    ${ink('M14 30c8-8 24-8 36 0M18 24c8-5 20-5 28 0M22 19c6-3 14-3 20 0', 0.9, '#8a1e18', 0.7)}
    ${wash('M6 40c-2-6 0-10 4-10c2 4 6 6 10 6c-4 4-10 6-14 4z', '#e8604c', 0.9)}${wash('M58 40c2-6 0-10-4-10c-2 4-6 6-10 6c4 4 10 6 14 4z', '#e8604c', 0.9)}
    ${ink('M14 36c6 2 12 2 18 0s12-2 18 0', 0.8, '#8a1e18', 0.7)}${shine(24, 22, 5, 1.6, -20, 0.6)}
    ${blossom ? '' : ''}`,
};

/* ---------- Accessoires portés par Bao (96 × 96, tête centrée en 48 ; 35) ---------- */

export const PORTES = {
  ...PORTES_PLUS,
  // Bonnet de tigre (虎头帽), oreilles rondes et 王 sur le front
  hutoumao: { dessus: `
    ${solid(circ(30, 12, 7), '#e8963a')}${solid(circ(66, 12, 7), '#e8963a')}${wash(circ(30, 12, 7) + circ(66, 12, 7), '#e8963a', 0.95)}
    ${wash(circ(30.6, 12.6, 3.6) + circ(65.4, 12.6, 3.6), PINK2, 0.95, false)}${ink(circ(30, 12, 7) + circ(66, 12, 7), 0.8, '#7a3a10', 0.8)}
    ${solid('M21 29c0-13 12-21 27-21s27 8 27 21c-7-3-16-4.6-27-4.6S28 26 21 29z', '#f0a040')}
    ${wash('M21 29c0-13 12-21 27-21s27 8 27 21c-7-3-16-4.6-27-4.6S28 26 21 29z', '#f0a040', 0.95)}
    ${ink('M25 20q4 2 5 6M30 14q3 3 3 7M66 14q-3 3-3 7M71 20q-4 2-5 6', 1.8, INK, 0.85)}
    ${ink('M43.6 13.4h8.8M44.4 17h7.2M43.6 20.6h8.8M48 13.4v7.2', 1.6, INK, 0.95)}
    ${ink('M21 29c0-13 12-21 27-21s27 8 27 21', 1, '#7a3a10', 0.75)}
    ${wash('M20.4 28.4q27.6-8.4 55.2 0l.6 3.6q-28.2-8-56.4 0z', VERM, 0.95)}${ink('M24 29.4l2 2M30 27.6l2 2M36 26.4l2 2M58 26.4l2 2M64 27.6l2 2M70 29.4l2 2', 0.6, GOLD2, 0.9)}
    ${wash(circ(39, 13, 2.2) + circ(57, 13, 2.2), WHITE, 0.95)}${blot(circ(39.2, 13.2, 1.1) + circ(57.2, 13.2, 1.1), INK)}` },

  // Bandeau rouge de kung-fu, noué sur le côté
  toujin: { dessus: `
    ${solid('M23.6 27.4c8-4.4 16.2-6 24.4-6s16.4 1.6 24.4 6l-.8 4.6c-7.8-4-15.6-5.4-23.6-5.4s-15.8 1.4-23.6 5.4z', VERM)}
    ${wash('M23.6 27.4c8-4.4 16.2-6 24.4-6s16.4 1.6 24.4 6l-.8 4.6c-7.8-4-15.6-5.4-23.6-5.4s-15.8 1.4-23.6 5.4z', VERM, 0.95)}
    ${ink('M24 29q24-10 48 0', 0.6, '#8a2216', 0.8)}${ink('M30 26.4l1 4M66 26.4l-1 4', 0.6, GOLD2, 0.8)}
    ${blot(circ(73, 30, 3), '#a8281c')}
    ${washS('M74 31c4 2 8 2 12 6', VERM, 3.4, 0.95)}${washS('M73 33c2 4 5 7 6 12', VERM2, 3, 0.95)}
    ${ink('M84 36l2 1M78 44l1 2', 1, '#8a2216', 0.8)}` },

  // Chapeau de paille conique (斗笠)
  douli: { dessus: `
    ${solid('M8 22c10-3 26-4 40-4s30 1 40 4c-6 4-22 6-40 6s-34-2-40-6z', '#d9b56a')}
    ${wash('M8 22c10-3 26-4 40-4s30 1 40 4c-6 4-22 6-40 6s-34-2-40-6z', '#d9b56a', 0.95)}
    ${solid('M20 21l28-19l28 19c-8 2-18 3-28 3s-20-1-28-3z', '#e6c47a')}${wash('M20 21l28-19l28 19c-8 2-18 3-28 3s-20-1-28-3z', '#e6c47a', 0.95)}
    ${ink('M48 2L30 22M48 2L38 23M48 2v22M48 2l10 21M48 2l18 20M48 2L24 21M48 2l24 19', 0.5, '#a8843a', 0.85)}
    ${ink('M26 17q22-4 44 0M33 12q15-3 30 0M39 8q9-2 18 0', 0.5, '#a8843a', 0.8)}
    ${ink('M8 22c10-3 26-4 40-4s30 1 40 4c-6 4-22 6-40 6s-34-2-40-6z', 0.8, '#7a5a1a', 0.8)}
    ${wash('M20 22c8 2 18 3 28 3s20-1 28-3', '#8a6a2a', 0.35, false)}${blot(circ(48, 2.6, 1.6), VERM)}` },

  // Couronne de fleurs de prunier
  meihuaguan: { dessus: `
    ${ink('M24 24c6-8 14-11 24-11s18 3 24 11', 1.6, BROWN)}
    ${ink('M30 18l-3-4M40 14l-1-4M56 14l1-4M66 18l3-4', 1, BROWN)}
    ${[[24, 24, 4.6, PINK], [29, 18.6, 4.2, PINK2], [35.4, 14.6, 4.4, PINK], [42, 12.6, 3.8, WHITE], [48, 12, 4.8, PINK], [54, 12.6, 3.8, WHITE], [60.6, 14.6, 4.4, PINK], [67, 18.6, 4.2, PINK2], [72, 24, 4.6, PINK]].map(([x, y, r, c]) => blossom(x, y, r, c)).join('')}
    ${leaf(26, 14, -40, 7, JADE)}${leaf(70, 14, 220, 7, JADE)}
    ${ink('M27 13l-1-2M69 13l1-2', 0.8, VERM)}` },

  // Chapeau de lettré noir (方巾), plaque de jade sur le front
  rujin: { dessus: `
    ${washS('M60 16c6 2 10 6 12 12', INK, 2.4, 0.9)}${washS('M62 14c8 0 12 4 15 9', '#2a2420', 2, 0.85)}
    ${solid('M31 22c0-10 7-16 17-16s17 6 17 16c-5-2-11-3-17-3s-12 1-17 3z', '#2a2420')}
    ${wash('M31 22c0-10 7-16 17-16s17 6 17 16c-5-2-11-3-17-3s-12 1-17 3z', '#2a2420', 0.95)}
    ${solid('M36 8h24l-2 8h-20z', '#3a322c')}${ink('M36 8h24l-2 8h-20zM48 8v8', 0.6, '#6a5a50', 0.8)}
    ${wash('M34 14q14-6 28 0', '#6a5a50', 0.4, false)}
    ${solid(ell(48, 19.4, 3.4, 2.2), '#bfe0cc')}${ink(ell(48, 19.4, 3.4, 2.2), 0.5, JADEDK)}${shine(47, 18.8, 1.4, 0.6, 0, 0.9)}` },

  // Lunettes rondes du sage
  yanjing: { dessus: `
    ${ink('M31.6 37.4h-7.2M64.4 37.4h7.2', 1, GOLD3, 0.9)}
    ${solid(circ(38.6, 38, 7), '#e8f2f6', 0.28)}${solid(circ(57.4, 38, 7), '#e8f2f6', 0.28)}
    ${ink(circ(38.6, 38, 7) + circ(57.4, 38, 7), 1.3, GOLD3)}${ink('M45.6 37q2.4-2.2 4.8 0', 1.1, GOLD3)}
    ${shine(35, 34.4, 2.4, 0.8, -35, 0.85)}${shine(53.8, 34.4, 2.4, 0.8, -35, 0.85)}` },

  // Petit nuage volant, sous les pieds de Bao
  yun: { dessous: `
    ${solid('M12 90c-6 0-8-6-4-9c-2-5 3-9 8-7c2-5 9-6 12-2c4-4 11-3 13 2c4-3 10-2 12 2c4-3 11-2 13 3c5-1 9 3 7 7c3 3 1 8-4 8z', WHITE)}
    ${wash('M12 90c-6 0-8-6-4-9c-2-5 3-9 8-7c2-5 9-6 12-2c4-4 11-3 13 2c4-3 10-2 12 2c4-3 11-2 13 3c5-1 9 3 7 7c3 3 1 8-4 8z', '#f4f6fb', 0.95)}
    ${wash('M12 90c20 3 48 3 64 0c-14-2-46-2-64 0z', INDIGO2, 0.35, false)}
    ${ink('M12 90c-6 0-8-6-4-9c-2-5 3-9 8-7c2-5 9-6 12-2c4-4 11-3 13 2c4-3 10-2 12 2c4-3 11-2 13 3c5-1 9 3 7 7c3 3 1 8-4 8z', 1, INDIGO, 0.6)}
    ${ink('M16 82c2-2 5-1 5 1c0 2-3 2-3 0M40 79c2-2 5-1 5 1c0 2-3 2-3 0M64 82c2-2 5-1 5 1c0 2-3 2-3 0', 0.9, INDIGO, 0.6)}
    ${washS('M84 86c4 0 8 2 10 4', INDIGO2, 2, 0.7)}${washS('M4 86c-2 1-3 3-3 5', INDIGO2, 2, 0.6)}` },

  // Aura dorée : rayons et halo derrière Bao
  jinguang: { dessous: `
    ${wash(circ(48, 46, 44), GOLD2, 0.28, false)}${wash(circ(48, 46, 30), GOLD2, 0.32, false)}
    ${[...Array(16).keys()].map(k => { const a = k * Math.PI / 8, b = a + 0.09; return `M48 46L${(48 + Math.cos(a) * 47).toFixed(1)} ${(46 + Math.sin(a) * 47).toFixed(1)}L${(48 + Math.cos(b) * 47).toFixed(1)} ${(46 + Math.sin(b) * 47).toFixed(1)}Z`; }).map(d => wash(d, GOLD, 0.35, false)).join('')}` },
};
