// Bao le panda en entier, à l'encre et à l'aquarelle (source des images de art/bao/).
// Assis, en petit gilet chinois rouge à boutons noués ; sa pose suit son énergie :
// en forme il mâche du bambou, un peu las il boit son thé, fatigué il bâille, épuisé il s'affaisse, endormi il dort sur son coussin.
import { PAL, circ, ell, wash, ink, blot, leaf, baoInk, baoEyes, lidEyes } from './art-encre.js';

const { INK, VERM, PINK, PINK2, INDIGO, INDIGO2, OCHRE, JADE, PAPER, LEAF } = PAL;
const GOLD = '#d9a440', RED2 = '#9a2418';

// La tête (dessin de la tête de Bao, réduit et posé sur le corps)
const head = (o, dx = 0, dy = 0, rot = 0) => `<g transform="translate(${14.7 + dx} ${1.6 + dy}) rotate(${rot} 24 27) scale(.72)">${baoInk(o)}</g>`;

// Le corps assis : ventre blanc, jambes noires, gilet rouge à col montant et boutons noués
function body({ dy = 0, slump = 0 } = {}) {
  const y = v => v + dy;
  return `${wash(`M19 ${y(50)}c-2-9 2-16 13-16s15 7 13 16c-1 6-6 9-13 9s-12-3-13-9z`, PAPER, 0.98)}
    ${ink(`M19.4 ${y(50)}c-1.6-8 2-15.6 12.6-15.6s14.2 7.6 12.6 15.6`, 0.6, INK, 0.45)}
    ${blot(ell(22.5 - slump, y(55), 6.2, 4.3), INK, 0.9)}${blot(ell(41.5 + slump, y(55), 6.2, 4.3), INK, 0.9)}
    ${wash(ell(21.6 - slump, y(55.6), 2.6, 1.9), '#7a6f6a', 0.7, false)}${wash(ell(42.4 + slump, y(55.6), 2.6, 1.9), '#7a6f6a', 0.7, false)}
    ${wash(`M22.4 ${y(37)}q9.6-4.2 19.2 0l2 13.4q-11.6 3.4-23.2 0z`, VERM, 0.93)}
    ${ink(`M22.4 ${y(37)}q9.6-4.2 19.2 0l2 13.4q-11.6 3.4-23.2 0z`, 0.5, RED2, 0.7)}
    ${ink(`M22.8 ${y(49.6)}q9.2 2.6 18.4 0`, 0.9, GOLD, 0.9)}
    ${wash(`M27.4 ${y(35.2)}q4.6-1.8 9.2 0l-.4 2.2q-4.2-1.3-8.4 0z`, RED2, 0.95)}
    ${ink(`M32 ${y(36.4)}v13.6`, 0.6, RED2, 0.8)}
    ${[40, 43.8, 47.6].map(b => `${ink(`M30.2 ${y(b)}h3.6`, 0.8, GOLD)}${blot(circ(32, y(b), 0.9), GOLD, 0.95)}`).join('')}`;
}

// Bras noirs (traits épais au pinceau)
const arm = d => `${ink(d, 5.2, INK, 0.9)}`;
const paw = (x, y) => blot(circ(x, y, 2.8), INK, 0.92);
const sweat = (x, y) => wash(`M${x} ${y}c1.6 2.2 2.4 3.4 2.4 4.4a2.4 2.4 0 0 1-4.8 0c0-1 .8-2.2 2.4-4.4z`, INDIGO2, 0.85);

// Une tige de bambou avec ses feuilles
const bamboo = `${wash('M46.2 60.6l3.4-40.4l2.4.2l-3.4 40.4z', '#86ad6c', 0.92)}${ink('M47.4 50.6l2.6.2M48.2 40.6l2.6.2M49 30.6l2.6.2', 1.1, LEAF, 0.85)}
  ${leaf(50.4, 22, -60, 9, LEAF)}${leaf(50.8, 24, -20, 8, '#3f6b45')}${leaf(49.4, 33, 200, 8, LEAF)}`;

export const BAO = {
  // En pleine forme : il salue d'une patte et tient sa tige de bambou de l'autre
  'bao-forme': `${wash(ell(32, 60.4, 18, 2.4), INK, 0.12, false)}
    ${bamboo}${body()}
    ${arm('M41.6 39.6q4 1.6 6 1.2')}${paw(47.6, 40.4)}
    ${arm('M22.4 39q-5.4-3-7.2-9.4')}${paw(15, 28.4)}
    ${head({ eyes: baoEyes(), mouth: ink('M21.4 34.2q1.3 1.4 2.6 0q1.3 1.4 2.6 0', 0.8) })}
    ${leaf(36.4, 27.8, -10, 6, JADE)}
    ${ink('M8.6 22.6l-1.6-1.6M10.6 20.4l-.4-2.4M12.4 21.8l1.4-1.8', 0.8, OCHRE)}`,

  // Un peu las : une tasse de thé chaud entre les pattes
  'bao-las': `${wash(ell(32, 60.4, 18, 2.4), INK, 0.12, false)}
    ${body()}
    ${arm('M22.8 40q-2 4.4 2.4 6.4')}${arm('M41.2 40q2 4.4-2.4 6.4')}
    ${wash('M25.6 42.4h12.8l-1.8 7.6q-4.6 2-9.2 0z', PAPER, 0.98)}${ink('M25.6 42.4h12.8l-1.8 7.6q-4.6 2-9.2 0z', 0.6, INDIGO, 0.9)}
    ${wash(ell(32, 42.4, 6.4, 1.3), '#b98a55', 0.9, false)}${ink('M27.4 45.6q2.4-1.6 4.6 0t4.6 0', 0.8, VERM)}
    ${paw(25.4, 46.4)}${paw(38.6, 46.4)}
    ${ink('M29.6 40.4q-1.6-2.4.4-4.6M33 40.4q-1.6-2.4.4-4.6M36.2 40.6q-1.2-2 .4-3.8', 0.7, INDIGO2, 0.95)}
    ${head({ eyes: `${baoEyes(0.9)}${ink('M15.4 23.4h4M28.6 23.4h4', 0.8, INK)}`, mouth: ink('M22 34.4h4', 0.8) })}`,

  // Fatigué : il bâille et se frotte l'œil
  'bao-fatigue': `${wash(ell(32, 60.4, 18, 2.4), INK, 0.12, false)}
    ${body({ dy: 0.6 })}
    ${arm('M22.6 40q-3.4 6 0 11')}${paw(23.6, 51.4)}
    ${arm('M41.6 39.6q3 -6 -1.6-10.6')}${paw(39.6, 28.6)}
    ${head({ droop: 2, eyes: lidEyes, mouth: `${wash(ell(24, 34.6, 2.4, 2.2), INK, 0.88, false)}${wash(ell(24, 35.6, 1.4, 0.9), PINK, 0.9, false)}` }, 0, 0.6, -4)}
    ${sweat(13, 14)}`,

  // Épuisé : affaissé, les bras ballants
  'bao-epuise': `${wash(ell(32, 60.4, 19, 2.4), INK, 0.12, false)}
    ${body({ dy: 1.4, slump: 1.6 })}
    ${arm('M22.4 40.6q-4 5-3.4 12')}${paw(19.2, 53)}${arm('M41.6 40.6q4 5 3.4 12')}${paw(44.8, 53)}
    ${head({ droop: 3.5, eyes: `${ink('M15.6 23.2l3.6 3.2M19.2 23.2l-3.6 3.2M28.8 23.2l3.6 3.2M32.4 23.2l-3.6 3.2', 0.8, PAPER)}`, mouth: ink('M21.6 35.2q1.2-1.2 2.4 0q1.2 1.2 2.4 0', 0.8) }, 0, 2, 8)}
    ${sweat(48, 12)}${sweat(52.4, 20)}`,

  // Endormi : roulé sur son coussin rouge, sous la lune
  'bao-dort': `${wash(ell(32, 57.6, 23, 5.4), VERM, 0.92)}${ink(ell(32, 57.6, 23, 5.4), 0.6, RED2, 0.7)}
    ${ink('M12 59.4q20 4 40 0', 0.8, GOLD, 0.9)}${ink('M9.4 57.6l-2 5M54.6 57.6l2 5', 1.2, GOLD)}
    <g transform="translate(0 -3)">${body()}</g>
    ${arm('M22.8 39.4q.6 4.4 6.2 5.6')}${arm('M41.2 39.4q-.6 4.4-6.2 5.6')}${paw(29.6, 45.2)}${paw(34.4, 45.2)}
    ${head({ droop: 2, eyes: lidEyes, mouth: `<ellipse cx="24" cy="35" rx="1.2" ry=".9" fill="${INK}" opacity=".8"/>` }, -1, -1, 12)}
    ${wash('M52 6a6 6 0 1 0 4 10a5 5 0 1 1-4-10z', '#f3e3b0', 0.95)}
    ${ink('M44 16h4.4l-4.4 4.4h4.4M50.4 24h3.2l-3.2 3.2h3.2', 0.9, INDIGO)}`,
};
