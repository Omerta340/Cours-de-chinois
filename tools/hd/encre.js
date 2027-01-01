// Toutes les images de art/ (sauf le jardin et le village, liste.js) : nom → [peintre, qualité, qualité de la transparence]. Appelé par tools/build-hd.js --encre.
import { peinsPose } from './encre-pose.js';
import { DECOR_MOUNTAINS } from '../../js/art-encre.js';
import { RECITS } from '../../js/recits-encre.js';
import { PORTES } from '../../js/tresors-encre.js';
import { ICONES, peinsIcone } from './icones.js';
import { PLATS_PEINTS, MOTS_PLATS } from './plats.js';
import { RECITS_PEINTS, MOTS_RECITS, recit } from './recits.js';
import { TRESORS, CADRES_PEINTS, MOTS_TRESORS, peinsSvg } from './tresors.js';
import { gongbi } from './gongbi.js';
import { peinsVille } from './villes.js';
import { OUVERTURE, peinsOuverture } from './ouverture.js';
import { POSE_ACCESSOIRE } from '../../js/pantin.js';
import { ANIMAUX, VILLAGEOIS, objet, planche, posePlate } from './pantin.js';
import { DECORS } from './decors.js';
import { ROULEAU } from './rouleau.js';
import { POEMES_PEINTS } from './poemes.js';
import { OMBRES_PEINTES } from './ombres.js';
import { LIEUX } from './lieux.js';
import { TROPHEES } from './vases.js';
import { VILLES_DESSINS, LANGUES_DESSINS, VOYAGE_DESSINS } from '../../js/villes-encre.js';
import { PETITS } from './petits.js';
import { CARTE_FOND } from '../../js/carte-encre.js';

/* ---------- Toutes les images : nom dans art/ → réglages ---------- */

// Icônes, plats, récits, trésors et cadres : peints pièce par pièce (les 59 images de art/ absentes d'ici viennent de Canva, elles ne se refont pas)
const MOTS = MOTS_RECITS + MOTS_PLATS + MOTS_TRESORS;
export const IMAGES = {}, net = new Set(), peinte = (n, f, px, q, o) => { IMAGES[n] = [() => peinsIcone(f, px, o), q]; net.add(n); }; // net : la finition est déjà faite
for (const k in ICONES) peinte(k, ICONES[k], 448, 0.78);
for (const k in PLATS_PEINTS) peinte(`plats/${k}`, PLATS_PEINTS[k], 300, 0.78, { mots: MOTS });
const platCanva = async k => { const i = new Image(); i.src = `/art/plats/${k}.webp`; await i.decode(); return i; };
for (const k in RECITS) { IMAGES[`recits/${k}`] = [async () => peinsIcone(recit(k, RECITS[k].match(/fill="(#\w+)"/)[1], RECITS_PEINTS[k] ? 0 : PLATS_PEINTS[k] || await platCanva(k)), 448, { mots: MOTS }), 0.78]; net.add(`recits/${k}`); }
for (const k in TRESORS) peinte(`tresors/${k}`, TRESORS[k], 448, 0.78, { mots: MOTS });
for (const k in CADRES_PEINTS) peinte(`cadres/${k}`, CADRES_PEINTS[k], 480, 0.8);
const porte = (k, l) => peinsSvg(PORTES[k][l], 96, 448);
for (const k in PORTES) for (const l in PORTES[k]) IMAGES[`tresors/porte-${k}-${l}`] = [() => porte(k, l), 0.78];
// Les mascottes : la planche de leurs pièces (et sa petite version, pour les vignettes et le jardin), leur image à plat, la vignette des skins et chaque accessoire porté par Bao
for (const a in ANIMAUX) for (const m of a === 'bao' ? [a] : [a, `${a}-legende`]) {
  IMAGES[`mascotte/${m}`] = [() => planche(m), 0.8, 0.95];
  IMAGES[`mascotte/${m}-mini`] = [() => planche(m, 3), 0.72, 0.8];
  IMAGES[`mascotte/${m}-forme`] = [() => posePlate('forme', m, 448), 0.76, 0.9];
  if (m !== a) IMAGES[`tresors/skin-${a}`] = [() => posePlate('forme', m, 448), 0.76, 0.9];
}
for (const k in PORTES) IMAGES[`tresors/${k}`] = [async () => { const L = {}; for (const l in PORTES[k]) L[l] = porte(k, l); return posePlate(POSE_ACCESSOIRE[k] || 'forme', 'bao', 448, L); }, 0.78];
// Les autres habitants du village (petite planche seulement), et ce que tous portent, dans la couleur de leur boutique
for (const m in VILLAGEOIS) IMAGES[`mascotte/${m}-mini`] = [() => planche(m, 3), 0.72, 0.8];
for (const [n, ...C] of [['toque', ''], ['carapace', ''], ['corps', ''], ['patte', ''], ['casquette', '#2f9a5a', '#24354f'], ['groom', '#c7302a'], ['parapluie', '#4a8a5a', '#c0583a', '#7a5ac0'],
  ['tablier', '#3f9a5a', '#d33a2c', '#ff9a2e', '#2f7fc1', '#ff7ab0', '#6a4aa0', '#2f9a5a', '#2f8a5a', '#c7302a', '#24354f', '#f29a3a', '#2b2b2b', '#e8322c', '#ffd257', '#e8913a', '#e0407a']])
  for (const c of C) IMAGES[`hd/habit-${n}${c.replace('#', '-')}`] = [() => objet(n, c), 0.8, 0.9];
for (const k in VILLES_DESSINS) IMAGES[`villes/${k}`] = [() => peinsVille(VILLES_DESSINS[k]()), 0.74];
for (const k in LANGUES_DESSINS) IMAGES[`langues/${k}`] = [() => peinsVille(LANGUES_DESSINS[k]()), 0.74];
// Préparer mon voyage : une vue 5:3 par situation (js/voyage.js) — l'aéroport, sinon un morceau du décor des dialogues, à partir de la ligne y
const vue = (c, y) => { const o = document.createElement('canvas'); o.width = 780; o.height = 468; for (const i of c) { const h = i.width * 0.6; o.getContext('2d').drawImage(i, 0, y * i.width / 390, i.width, h, 0, 0, 780, 468); } return o; };
IMAGES['voyage/aeroport'] = [async () => vue([await peinsVille(VOYAGE_DESSINS.aeroport())], 0), 0.74];
for (const [k, id, y] of [['politesse', 'palais', 110], ['transports', 'gare', 235], ['hotel', 'hotel', 170], ['restaurant', 'restaurant', 130], ['achats', 'marche', 150], ['orientation', 'hutong', 160], ['urgences', 'pharmacie', 170]])
  IMAGES[`voyage/${k}`] = [async () => vue([await DECORS[`decors/${id}`][0](), ...(DECORS[`decors/${id}-devant`] ? [await DECORS[`decors/${id}-devant`][0]()] : [])], y), 0.74];
for (const n in OUVERTURE) IMAGES[`ouverture/${n}`] = [() => peinsOuverture(n), 0.82, 0.9];
IMAGES['encre-pose'] = [peinsPose, 0.6, 0.8];
IMAGES['carte/fond'] = [() => peinsVille(CARTE_FOND), 0.76];
IMAGES['decor-montagnes'] = [() => peinsVille(DECOR_MOUNTAINS), 0.76];
// Les dialogues : les décors, les villageois en grand et leurs tenues plus fines (js/theatre.js)
Object.assign(IMAGES, DECORS, ROULEAU, POEMES_PEINTS, OMBRES_PEINTES, LIEUX, TROPHEES);
for (const m of ['chat', 'hibou', 'pigeon', 'ours', 'tortue']) IMAGES[`mascotte/${m}`] = [() => planche(m), 0.8, 0.95];
for (const [n, c] of [['groom', '#c7302a'], ['casquette', '#24354f'], ['carapace', ''], ['tablier', '#3f9a5a'], ['tablier', '#eef3f1'], ['tablier', '#c7302a'], ['tablier', '#e0407a'], ['tablier', '#24354f']]) IMAGES[`decors/tenue-${n}${c.replace('#', '-')}`] = [() => objet(n, c, 6), 0.8, 0.9];
Object.assign(IMAGES, PETITS); for (const n in PETITS) net.add(n);
// La finition de tout le reste (gongbi.js). Les pièces qui se touchent (membres, tenues, calques d'un décor) n'ont pas de trait sur leur tour.
for (const n in IMAGES) if (!net.has(n) && n !== 'encre-pose') { const [f, q, qa] = IMAGES[n], scene = /^(decors|lieux|villes|langues|voyage|poemes|carte|rouleau)/.test(n); IMAGES[n] = [async () => gongbi(await f(), { t: /-mini$/.test(n) ? 0.8 : 1.5, bord: /^(mascotte|ombres|hd\/habit|decors\/tenue|ouverture|tresors\/porte)/.test(n) ? 0 : 0.7 }), scene ? q * 0.87 : q, qa]; } // une grande scène supporte une qualité un peu plus basse
