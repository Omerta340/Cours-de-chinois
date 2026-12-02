// Voile de nuages posé devant les éléments à débloquer (préparé en images : art/voiles/voile-1.webp et voile-2.webp).
// Carré de 100 × 100 : les nuages longent le bas et un coin, le centre reste dégagé pour qu'on voie l'élément.
import { DEFS, PAL, circ, wash, ink } from './art-encre.js';

const { INDIGO, INDIGO2 } = PAL;
const CLOUD = '#fffdf8', SHADE = '#dbe4ee';

// Un nuage : des boules qui se chevauchent, une ombre bleutée dessous, quelques volutes à l'encre claire
function cloud(x, y, s, flip = false) {
  const balls = [[-14, 2, 7], [-6, -3, 9], [5, -5, 10], [14, 0, 7.5], [0, 3, 9]];
  const shape = balls.map(([bx, by, r]) => circ(x + (flip ? -bx : bx) * s, y + by * s, r * s)).join('');
  const shade = balls.map(([bx, by, r]) => circ(x + (flip ? -bx : bx) * s, y + (by + 2.2) * s, r * s)).join('');
  const k = flip ? -1 : 1;
  return `${wash(shade, SHADE, 0.85, false)}${wash(shape, CLOUD, 0.97, false)}
    ${ink(`M${x - 13 * k * s} ${y + 2 * s}c${-3 * k * s} ${-4 * s} ${1 * k * s} ${-8 * s} ${5 * k * s} ${-6 * s}`, 0.7, INDIGO2, 0.8)}
    ${ink(`M${x + 2 * k * s} ${y - 8 * s}c${3 * k * s} ${-4 * s} ${10 * k * s} ${-3 * s} ${10 * k * s} ${3 * s}c0 ${3 * s} ${-4 * k * s} ${4 * s} ${-5 * k * s} ${1.5 * s}`, 0.75, INDIGO2, 0.85)}
    ${ink(`M${x - 16 * k * s} ${y + 8 * s}h${32 * k * s}`, 0.6, INDIGO2, 0.55)}
    ${ink(`M${x - 4 * k * s} ${y - 2 * s}c${1.5 * k * s} ${-2 * s} ${4 * k * s} ${-1.4 * s} ${3.6 * k * s} ${0.8 * s}`, 0.55, INDIGO, 0.35)}`;
}

const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${DEFS}${body}</svg>`;

export const VOILES = {
  // Une brume légère sur tout l'élément, un épais banc de nuages en bas, un nuage en haut à gauche
  1: () => svg(`<g filter="url(#aq)"><rect x="4" y="4" width="92" height="92" rx="30" fill="${CLOUD}" opacity=".38"/></g>
    ${cloud(16, 80, 1.15)}${cloud(50, 84, 1.35, true)}${cloud(86, 79, 1.1)}${cloud(30, 66, 0.85, true)}${cloud(72, 64, 0.8)}
    ${cloud(16, 18, 0.72)}`),
  // Des nuages sur les côtés et en haut à droite, qui ne laissent deviner que la forme
  2: () => svg(`${cloud(88, 46, 0.95, true)}${cloud(80, 14, 0.8)}${cloud(10, 48, 0.85)}${cloud(50, 26, 0.55, true)}`),
};
