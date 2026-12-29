// Le village (小镇), dessiné dans le style vif du jardin : une rue de 13 boutiques au pied des montagnes.
// Chaque boutique est dessinée autour du milieu de sa façade, au pied (0, 0) ; son marchand, un animal, se tient devant.
import { W, H, Y0, Y1, LOIN, at, vent, oiseauPose, PIGEON } from './jardin-dessins.js';
import { hd, image, piece, CADRES, neige, bete, bouge, onde } from './hd.js';
import { pantinSVG, OBJETS } from './pantin.js';
import { mascotteSVG } from './art.js';

const f = n => +n.toFixed(2);
const HZ = 'style="font-family:var(--hz-font)"';
const txt = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${fill}" ${HZ} ${extra}>${s}</text>`;
export const SLOT = i => 74 + i * 132; // milieu de la façade de la boutique n° i
export const VW = W + 132; // la rue a une place de plus que le jardin (13 boutiques)
export const BASE = 198; // pied des façades
export const KEEPER_Y = 228; // pied des marchands, sur la chaussée
export const QUAI = 262, EAU = 291; // le bord du quai, et l'eau du canal à son pied

/* ---------- La rue : mur blanc aux tuiles grises derrière, trottoir et pavés devant ---------- */

export function street(season) {
  let s = '';
  for (let i = 0; i < 14; i++) { const x = SLOT(i) - 66; s += at(x, 160, `<g class="gd-wind" style="--delay:-${x % 7}s">${piece('rue', `-${season}`)}</g>`, 1.05 + (i % 3) * 0.12); }
  return `${image(`toits${neige(season)}`, ...CADRES.toits)}${s}<rect y="150" width="${VW}" height="${Y1 - 150}" fill="${season === 'hiver' ? '#e9eff5' : '#cbbb9c'}"/>${image(`rue-sol${neige(season)}-0`, 0, 144, 867, 216)}${image(`rue-sol${neige(season)}-1`, 866, 144, 867, 216)}`;
}

/* ---------- Le canal devant la rue : reflets, rides, barques, réverbères du quai ---------- */

const REVERBERES = [8, 272, 536, 800, 1064, 1328, 1592];
// Une boutique retournée dans l'eau : sa lumière et sa façade seules (rien qui bouge), un peu tassées
const reflet = (id, season, lit) => { const { w, h } = SHOPS_ART[id]; return SHOPS_ART[id].night ? '' : maison(id, w, h, season, lit, (OUVERT[id] || []).join('')); };
const barque = (n, dessus = '') => `<g transform="translate(0 2) scale(1 -.8)" opacity=".3">${piece(n)}</g>${dessus}${piece(n)}`;
// bat[i] : l'id de la boutique n° i si elle est construite ; lumieres : les lanternes, pour leur lueur (posée par-dessus la nuit)
export function rueAvant(season, w, lit, bat = [], place = SLOT) {
  const snow = season === 'hiver';
  const eau = `<clipPath id="vg-eau"><rect y="${EAU}" width="${w}" height="${Y1 - EAU}"/></clipPath><g clip-path="url(#vg-eau)" pointer-events="none" aria-hidden="true"><g opacity="${lit ? 0.62 : 0.46}">${bat.map((id, i) => (id ? `<g transform="translate(${place(i)} ${EAU + 5}) scale(1 -.62)">${reflet(id, season, lit)}</g>` : '')).join('')}</g>
    ${[0, 1, 2, 3, 4].map(i => `<g class="vg-rides" style="--delay:-${i * 1.7}s">${at(i * 400 - 20, EAU, image('rides', ...CADRES.rides))}</g>`).join('')}</g>`;
  const lanterneBarque = `<path d="M-33 -12v-12" stroke="#4a3324" stroke-width="1"/><ellipse cx="-33" cy="-20" rx="3.4" ry="4" fill="${lit ? '#ffb03a' : '#e8322c'}"/>`;
  const barques = `${at(690, 316, `<g class="gd-bob-soft">${barque('barque-fruits')}</g>`, 0.8)}<g class="vg-passe" style="--d:190s;--delay:-70s">${at(0, 334, `<g class="gd-bob-soft">${barque('barque', at(36, -7, habitant('accueil', 'canard', {}, 34)) + lanterneBarque)}</g>`, 1.1)}</g>`;
  const lumieres = [], poteaux = REVERBERES.filter(x => x < w).map(x => { lumieres.push([x + 12, QUAI - 74]); return at(x, QUAI - 2, `<ellipse cx="0" cy="1" rx="9" ry="2" fill="url(#gv-ombre)"/><rect x="-2.4" y="-88" width="4.8" height="88" fill="#6e4020"/><path d="M-3 -85h18" stroke="#6e4020" stroke-width="2.6"/><rect x="-4" y="-5" width="8" height="5" fill="#8a8a86"/>
    <g class="gd-wind-hang"><path d="M12 -85v4" stroke="#3a2a1a" stroke-width="1"/><ellipse cx="12" cy="-74" rx="6.6" ry="7.4" fill="${lit ? '#ffb03a' : '#d8342a'}"/><path d="M7 -80.6h10M7 -67.4h10" stroke="#e8b84a" stroke-width="1.6"/></g>${snow ? '<path d="M-4 -87h21v-2h-21z" fill="#fff"/>' : ''}`); }).join('');
  return { eau: hd(eau + barques), body: hd(`<g class="vg-avant">${poteaux}</g>`), lumieres };
}

// La mini-carte de la rue (ou du marché de nuit) : à-plats, sans rien qui bouge
export const rueCarteFond = (season, time, w) => `<svg viewBox="0 ${Y0} ${w} ${Y1 - Y0}" preserveAspectRatio="none" aria-hidden="true">
  <rect y="${Y0}" width="${w}" height="${1 - Y0}" fill="url(#gv-zenith-${time})"/><rect width="${w}" height="${H}" fill="url(#gv-ciel-${time})"/>
  <path d="${LOIN}" fill="url(#gv-mont-loin)" transform="scale(${f(w / W)} 1)"/><rect y="150" width="${w}" height="48" fill="#f7f1e6"/><rect y="150" width="${w}" height="6" fill="#56627a"/>
  <rect y="196" width="${w}" height="106" fill="${season === 'hiver' ? '#e9eff5' : '#d6c6a8'}"/><rect y="${QUAI - 6}" width="${w}" height="${EAU - QUAI + 6}" fill="#8d8f86"/><rect y="${EAU}" width="${w}" height="${Y1 - EAU}" fill="${season === 'hiver' ? '#a9c6d8' : '#3f8a82'}"/>${time === 'nuit' ? `<rect y="${Y0}" width="${w}" height="${Y1 - Y0}" fill="#0d1640" opacity=".42"/>` : ''}</svg>`;

/* ---------- La rue vivante ---------- */

const LAMPIONS = [-52, -32, -11, 11, 32, 52], creux = x => f(20 * (1 - (x / 66) ** 2)); // le fil pend au milieu
const guirlande = lit => `<path d="M-66 0V106M66 0V106" stroke="#6a4a2a" stroke-width="1.8"/><path d="M-66 0Q0 40 66 0" stroke="#5a3a22" stroke-width=".9" fill="none"/>${LAMPIONS.map((x, i) => `<g class="gd-wind-hang" style="--delay:-${f(i * 0.6)}s">${at(x, creux(x), `<path d="M0 0v2" stroke="#5a3a22" stroke-width=".7"/><ellipse cx="0" cy="6.4" rx="4.2" ry="4.6" fill="${lit ? '#ffb03a' : i % 2 ? '#e8322c' : '#f0932c'}"/><path d="M-2.4 2h4.8M-2.4 10.8h4.8" stroke="#e8b84a" stroke-width="1"/><path d="M0 11v3.4" stroke="#e8b84a" stroke-width=".8"/>`)}</g>`).join('')}`;
export const guirlandeLumieres = bat => bat.flatMap((id, i) => (id && bat[i + 1] ? LAMPIONS.map(x => [SLOT(i) + 66 + x, 98 + creux(x)]) : []));
// Derrière les façades : fumée des cuisines, drapeaux sur les toits, linge et lampions entre deux maisons
// bat[i] : l'id de la boutique n° i si elle est construite, sinon false
export function rueFond(bat, lit) {
  const top = i => BASE - shopSize(bat[i]).h;
  const puff = (x, y) => [0, 2, 4].map(d => `<circle class="vg-fumee" style="--delay:-${d + x % 3}s" cx="${x}" cy="${y}" r="8" fill="url(#gv-brume-r)"/>`).join('');
  const flag = (x, y, d) => at(x, y, `<path d="M0 6V-36" stroke="#6a4a2a" stroke-width="1.6"/><circle cy="-37" r="1.8" fill="#e8b84a"/>
    <g class="vg-drapeau" style="--delay:-${d}s"><path d="M.8 -35c7 -3 14 3 21 0v13c-7 3-14 -3-21 0z" fill="#d8342a"/><path d="M9 -28.5l2.4 -3l2.4 3l-2.4 3z" fill="#ffd257"/></g>`);
  const hang = (x, c, d) => at(x, 0, `<g class="gd-wind-hang" style="--delay:-${d}s">${c}</g>`);
  const linge = (l, r) => `<path d="M${l - 8} 138H${r + 8}" stroke="#8a6a3a" stroke-width="1.2"/>${at(0, 138,
    hang(l + 9, '<path d="M-5 0h10l3 4l-2 1.4l-1 -1v9h-10v-9l-1 1l-2 -1.4z" fill="#5a9ad8"/>', 0.4)
    + hang(r - 9, '<path d="M-4 0h8v12h-3l-1 -7l-1 7h-3z" fill="#3a4a7a"/>', 1.9))}`;
  let s = '';
  for (const [i, x, y] of [[0, 22, -140], [1, 31, -119], [3, -30, -98], [11, 26, -172]]) if (bat[i]) s += puff(SLOT(i) + x, BASE + y);
  for (const i of [6, 8, 10]) if (bat[i]) s += flag(SLOT(i), top(i), i % 4);
  // Guirlandes de lampions entre deux maisons voisines, au-dessus des ruelles
  for (let i = 0; i < bat.length - 1; i++) if (bat[i] && bat[i + 1]) s += at(SLOT(i) + 66, 92, guirlande(lit));
  for (const i of [2, 5]) if (bat[i] && bat[i + 1]) s += linge(SLOT(i) + shopSize(bat[i]).w / 2, SLOT(i + 1) - shopSize(bat[i + 1]).w / 2);
  return hd(s);
}

/* ---------- Les habitants : 13 animaux peints, en pièces animées (js/pantin.js) ---------- */

// Le geste de chaque marchand
const GESTES = { chat: 'bol', chevre: 'bol', hibou: 'livre', pigeon: 'salue', cochon: 'salue', tigre: 'salue', tortue: 'prie', singe: 'appelle', canard: 'appelle' };
// Ce qu'ils portent, peint par tools/hd (art/hd/habit-…) ; c : sa couleur
const habit = (n, c = '') => image(`habit-${n}${c.replace('#', '-')}`, ...OBJETS[n]);
// Debout au pied (0, 0) ; t : la taille du carré de 96 × 96 où il est peint
const habitant = (pose, kind, places = {}, t = 50) => `<g class="vg-gens" style="--d:-${f(kind.length * 0.7 + pose.length * 0.9)}s">${pantinSVG(pose, kind === 'panda' ? 'bao' : kind, -t / 2, f(-t * 0.95), t, { dessous: kind === 'tortue' ? habit('carapace') : '', ...places })}</g>`;
const ombre = '<ellipse cx="0" cy="1" rx="14" ry="2.6" fill="url(#gv-ombre)"/>';
export const keeper = (kind, apron = '#2f7fc1', hat = '') => ombre + habitant(GESTES[kind] || 'accueil', kind, { tablier: habit('tablier', apron), dessus: hat && habit(hat, hat === 'toque' ? '' : apron) });

// Devant : passants, vélos, pousse-pousse et chat qui traversent ; pigeons qui se posent, vol d'oiseaux le jour
// Les jours de pluie, les passants marchent sous un parapluie de papier huilé (c : sa couleur)
const marcheur = (kind, c, pluie = false) => ombre + (pluie ? habitant('pluie', kind, { parapluie: habit('parapluie', c) }) : habitant('balade', kind));
// tour : durée d'un tour de roue (s), accordée à la vitesse du véhicule pour que la roue ne glisse pas
const roue = (x, r, tour) => `<g transform="translate(${x} -${r})"><circle r="${r}" fill="none" stroke="#2b2b2b" stroke-width="1.6"/><g class="vg-roue" style="animation-duration:${tour}s"><path d="M-${r} 0H${r}M0 -${r}V${r}M-${f(r * .7)} -${f(r * .7)}L${f(r * .7)} ${f(r * .7)}M-${f(r * .7)} ${f(r * .7)}L${f(r * .7)} -${f(r * .7)}" stroke="#8a8a8a" stroke-width=".6"/></g></g>`;
const velo = (kind, c, tour) => `<ellipse cx="0" cy="1" rx="17" ry="2" fill="url(#gv-ombre)"/>${roue(-11, 7, tour)}${roue(11, 7, tour)}
  <path d="M-11 -7H-3L5 -17H-6L-3 -7M11 -7L6 -21M3 -21h6" stroke="${c}" stroke-width="1.6" fill="none" stroke-linejoin="round"/>${at(-3, -4, habitant('velo', kind, {}, 38))}`;
const pousse = (kind, tireur) => `<ellipse cx="2" cy="1" rx="34" ry="2.4" fill="url(#gv-ombre)"/><path d="M2 -14L30 -10" stroke="#6a4a2a" stroke-width="1.6"/>
  <path d="M-22 -14c-2 -22 8 -34 22 -30c-10 4 -14 14 -12 30z" fill="#3a2a2a"/>${at(-6, -9, habitant('passager', kind, {}, 38))}<path d="M-18 -10h22v-6h-22z" fill="#b8322a"/>${roue(-6, 11, 2.44)}
  ${ombre.replace('cx="0"', 'cx="38"')}${at(38, 0, habitant('tire', tireur, {}, 46))}`;
const chat = `<ellipse cx="1" cy="1" rx="14" ry="1.8" fill="url(#gv-ombre)"/>${habitant('minou', 'chat', { corps: habit('corps'), patte: habit('patte') }, 38)}`;
const vol = '<path class="gd-flap" d="M-4 0q2 -2 4 0q2 -2 4 0" stroke="#4a4a5a" stroke-width="1.2" fill="none"/>';
// [dessin, y, échelle, durée (s), retard (s), vers la gauche]
// L'ordre compte : chacun a sa phrase (PASSANTS dans views/village.js)
const PASSAGES = pluie => [
  [marcheur('chien', '#4a8a5a', pluie), 232, 0.8, 96, 10, false],
  [marcheur('lapin', '#c0583a', pluie), 233, 0.8, 104, 62, true],
  [velo('canard', '#2f7fc1', 0.72), 235, 0.9, 34, 5, false],
  [marcheur('cochon', '#7a5ac0', pluie), 236, 0.9, 90, 40, true],
  [pousse('chevre', 'ours'), 238, 0.95, 70, 22, false],
  [velo('singe', '#d8342a', 0.84), 239, 0.95, 38, 24, true],
  [chat, 239, 1, 80, 52, false],
];
// La mascotte choisie se promène, avec ses accessoires (tenue : { couche: id }) : elle marche, s'arrête, dit un mot, repart, et fait demi-tour au bout.
// Trois dessins superposés, montrés tour à tour (css/style.css, .vg-mascotte)
const bulle = (h, l = h.length * 9 + 10) => `<g transform="translate(26 -58)"><path d="M${f(-l / 2 + 6)} -7H${f(l / 2 - 6)}a6 6 0 0 1 0 14H-10l-7 5l1.4 -5H${f(-l / 2 + 6)}a6 6 0 0 1 0 -14z" fill="#fffdf6" stroke="#c8102e" stroke-width=".9"/><text y="3.2" text-anchor="middle" font-size="9" font-weight="700" fill="#7a1a12" ${HZ}>${h}</text></g>`;
export function mascotteRue(tenue, time, pluie, y) {
  const places = Object.fromEntries(Object.entries(tenue).filter(([, id]) => id).map(([l, id]) => [l, `<image href="art/tresors/porte-${id}-${l}.webp" width="96" height="96"/>`]));
  if (pluie) places.parapluie = habit('parapluie', '#c0583a');
  const dans = (cls, pose, mot) => `<g class="vgm ${cls}"><g class="vg-gens">${mascotteSVG(pose, -29, -55, 58, places)}</g>${mot ? bulle(mot) : ''}</g>`;
  return `<g class="vg-mascotte" data-act="village-mascotte" role="button">${at(0, y, `<ellipse cx="0" cy="1" rx="16" ry="3" fill="url(#gv-ombre)"/><rect x="-22" y="-56" width="44" height="60" fill="transparent"/>
    ${dans('marche', pluie ? 'averse' : 'marche')}${dans('halte', pluie ? 'abri' : 'salut', '你好！')}${pluie ? dans('halte2', 'abri', '好大的雨！') : time === 'nuit' ? dans('halte2', 'fete', '真漂亮！') : dans('halte2', 'etude', '真好看！')}`)}</g>`;
}
// Les flaques des jours de pluie (la première reçoit les ronds de pluie)
export const FLAQUES = [[560, 234, 34, 4], [1240, 236, 40, 4.4], [150, 233, 26, 3.4]];
export function rueVivante(time, weather) {
  const pluie = weather === 'pluie', jour = time !== 'nuit' && !pluie;
  const passe = ([g, y, k, d, delay, gauche], i) => `<g class="vg-passe${gauche ? ' vg-gauche' : ''}" style="--d:${d}s;--delay:-${delay}s"${i == null ? ' pointer-events="none"' : ` data-act="village-passant" data-p="${i}" role="button"`}>${at(0, y, `${i == null ? '' : '<rect x="-22" y="-46" width="44" height="50" fill="transparent"/>'}${gauche ? `<g transform="scale(-1 1)">${g}</g>` : g}`, k)}</g>`; // le rectangle : où toucher (les pièces des mascottes ne se touchent pas)
  const flaque = ([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
  // Flaques : reflet des boutiques (#vg-boutiques, retourné au pied des façades) et des passants (retournés à leurs pieds)
  const flaques = pluie ? `<clipPath id="vg-flaques">${FLAQUES.map(flaque).join('')}</clipPath><g fill="#8fa6bd" opacity=".55">${FLAQUES.map(flaque).join('')}</g>
    <g class="vg-reflet" clip-path="url(#vg-flaques)" opacity=".4" aria-hidden="true"><use href="#vg-boutiques" transform="translate(0 ${2 * BASE}) scale(1 -1)"/>${PASSAGES(pluie).map(([g, ...r]) => passe([`<g transform="scale(1 -1)">${g}</g>`, ...r], null)).join('')}</g>
    ${FLAQUES.map(([x, y, rx, ry]) => `<ellipse cx="${x - 4}" cy="${y - 0.6}" rx="${f(rx * 0.55)}" ry="${f(ry * 0.4)}" fill="#e4eef8" opacity=".4"/>`).join('')}` : '';
  return hd(`<g pointer-events="none">${flaques}</g>${PASSAGES(pluie).map(passe).join('')}${jour ? passe([[0, 9, 20, 26, 33].map((x, i) => at(x, i % 2 * 6, vol, 1.2)).join(''), 46, 1, 44, 8, false]) : ''}
    ${jour ? oiseauPose(470, 222, PIGEON, 1.4, 36, -4) + oiseauPose(1010, 224, PIGEON, 1.4, 43, -25) : ''}`);
}

/* ---------- Une façade de boutique ---------- */

const lanterne = (x, y, lit) => `<g><path d="M${x} ${y}v4" stroke="#7a3a2a" stroke-width=".8"/>${at(x, y + 4, `<ellipse cx="0" cy="5" rx="4.4" ry="5.2" fill="${lit ? '#ffb03a' : '#e8322c'}"/><path d="M-2.6 5h5.2M0 .2v9.6" stroke="#ffcf3a" stroke-width=".6"/><rect x="-1.6" y="-.4" width="3.2" height="1.2" fill="#ffcf3a"/><path d="M0 10v4" stroke="#ffcf3a" stroke-width="1"/>`)}${vent(x, y, 8)}</g>`;
const enseigne = (y, s, bg, ink, size = 11) => {
  const w = s.length * (size + 1) + 12;
  return `<rect x="${-w / 2}" y="${y}" width="${w}" height="${size + 6}" rx="2" fill="${bg}" stroke="${ink}" stroke-width="1"/>${txt(0, y + size + 1.5, s, size, ink, 'font-weight="700"')}`;
};

// Le cadre de l'image d'une maison (tools/hd/village.js la peint), et la maison : la lumière derrière ses ouvertures, puis elle
export const cadreMaison = (w, h, roofH = 24) => [-w / 2 - 22, -h - roofH - 14, w + 44, h + roofH + 22];
const maison = (id, w, h, season, lit, ouvertures, roofH) => `<path d="${ouvertures}" fill="url(#gv-${lit ? 'chaud' : 'vitre'})"/>${image(`maison-${id}${neige(season)}`, ...cadreMaison(w, h, roofH))}${lit ? `<path d="${ouvertures}" fill="#ffa53a" opacity=".3"/>` : ''}`; // la nuit, la lumière dore aussi ce qu'on voit dedans
const ouvre = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;

// Neuf boutiques, chacune avec son architecture (peintes par tools/hd/boutiques.js).
// Leurs ouvertures, depuis le pied de la façade : la lumière du jour ou de la nuit passe derrière les marchandises.
const baie = (x, r, y, bas) => `M${x - r} ${bas}V${y}a${r} ${r} 0 0 1 ${2 * r} 0V${bas}z`;
export const OUVERT = {
  chaguan: [ouvre(-15, -48, 30, 42), ouvre(-46, -115, 92, 47), ouvre(-46, -46, 22, 20), ouvre(24, -46, 22, 20)],
  mianguan: [ouvre(-44, -58, 60, 40), ouvre(21, -50, 24, 44)],
  jiaozi: ['M-42 -36a20 20 0 1 0 40 0a20 20 0 1 0 -40 0z', ouvre(16, -48, 22, 42)],
  shuiguo: [ouvre(-48, -60, 96, 42)],
  naicha: ['M-42 -24V-54a5 5 0 0 1 5 -5H8a5 5 0 0 1 5 5V-24z', baie(29, 11, -46, -6)],
  shudian: [ouvre(-13, -50, 26, 44), ouvre(-46, -47, 25, 27), ouvre(21, -47, 25, 27), ouvre(-34, -76, 8, 9), ouvre(26, -76, 8, 9)],
  yaodian: [ouvre(-42, -54, 84, 48)],
  youju: [baie(0, 13, -40, -6), baie(-34, 11, -38, -20), baie(34, 11, -38, -20)],
  jiulou: [ouvre(-15, -48, 30, 42), ouvre(-44, -105, 88, 37), ouvre(-33, -151, 66, 33), ouvre(-46, -46, 22, 24), ouvre(24, -46, 22, 24)],
};
// Le rideau d'une porte (门帘) : milieu, largeur, couleur, caractère
const rideau = (x, w, c, mark) => `<g class="gd-wind-hang" style="animation-duration:5s">${at(x, 0, `<path d="M${-w / 2} -47h${w}v21c-${f(w * 0.17)} 2-${f(w * 0.33)} 2-${w / 2} 0c-${f(w * 0.17)} 2-${f(w * 0.33)} 2-${w / 2} 0z" fill="${c}"/><path d="M0 -47v21M${-w / 4} -47v21M${w / 4} -47v21" stroke="#000" stroke-width=".8" opacity=".25"/>${txt(0, -33, mark, 10, '#fff')}`)}</g>`;
const facade = (id, { season, lit }, y, sign, signBg = '#24354f', ink = '#ffd257', porte = '') => `${maison(id, SHOPS_ART[id].w, SHOPS_ART[id].h, season, lit, OUVERT[id].join(''))}${porte}${enseigne(y, sign, signBg, ink)}${LANTERNS[id].map(([x, y]) => lanterne(x, y, lit)).join('')}`;

/* ---------- Les 13 boutiques ---------- */
// Chacune : w (largeur), h (hauteur de la façade), draw(ctx) ; ctx = { season, time, lit }

const vapeur = (x, y) => `<path class="vg-steam" d="M${x} ${y}c-3-4 3-6 0-10c-3-4 3-6 0-10M${x + 6} ${y + 1}c-3-4 3-6 0-10" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/>`;
const theiere = '<ellipse cx="0" cy="0" rx="9" ry="7" fill="#c0583a"/><path d="M-4 -6.6h8l-1 -2h-6z" fill="#a8452a"/><circle cx="0" cy="-9.4" r="1.4" fill="#a8452a"/><path d="M8 -2c4 -1 6 -4 7 -7" stroke="#c0583a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-8 -3c-5 -1 -5 6 0 5" stroke="#a8452a" stroke-width="1.8" fill="none"/><path d="M-6 0h12" stroke="#ffd257" stroke-width="1"/>';
const bol = (k = 1) => at(0, 0, '<path d="M-10 -6h20c0 7-4 10-10 10s-10-3-10-10z" fill="#fff"/><path d="M-10 -6h20" stroke="#2f6fb3" stroke-width="1.6"/><path d="M-7 -1h14" stroke="#2f6fb3" stroke-width=".8"/><path d="M-7 -6c2-2 4 1 6-1s4 1 6-1" stroke="#f0c050" stroke-width="1.4" fill="none"/><path d="M2 -14l10 6M4 -15l10 6" stroke="#8a5a2a" stroke-width="1"/>', k);

// Étal du marché de nuit : bâche rayée, ampoules, enseigne, le marchand derrière le comptoir et ses marchandises dessus
function stall({ cloth, sign, signBg = '#24354f', ink = '#ffd257', who, goods }) {
  const w = 96, h = 76, hw = w / 2;
  return { w, h, night: true, draw: ({ season, lit }) => `${at(0, -24, keeper(...who))}${piece('etal')}
    ${goods}
    <path d="M${-hw - 6} -64h${w + 12}l-8 -12h${-(w - 4)}z" fill="${cloth[0]}"/>${[...Array(7)].map((_, i) => `<path d="M${-hw - 6 + (i * 2 + 1) * (w + 12) / 14} -64l${(i - 3) * -1.2} -12h${(w - 4) / 14}l${(i - 3) * 1.2} 12z" fill="${cloth[1]}"/>`).join('')}
    <path d="M${-hw - 6} -64${[...Array(8)].map(() => `q${(w + 12) / 16} 6 ${(w + 12) / 8} 0`).join('')}" fill="${cloth[0]}"/>
    ${[...Array(9)].map((_, i) => `<circle${lit ? ` class="gd-star" style="--delay:-${i * 0.4}s"` : ''} cx="${-hw + i * w / 8}" cy="-58" r="1.6" fill="${lit ? '#fff2a8' : '#f3ead0'}"/>`).join('')}
    ${enseigne(-94, sign, signBg, ink, 11)}${season === 'hiver' ? `<path d="M${-hw + 2} -76h${w - 4}" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` : ''}
    ${lanterne(-hw - 4, -h + 2, lit)}${lanterne(hw + 4, -h + 2, lit)}` };
}

// Lanternes (haut du cordon) des boutiques ; les étals du marché de nuit en ont une à chaque bout
const LANTERNS = {
  chaguan: [[-60, -118], [60, -118], [-62, -62], [62, -62]], mianguan: [[-61, -80], [61, -80]], jiaozi: [[-58, -82], [58, -82]], shuiguo: [[-61, -72], [61, -72]], naicha: [[-52, -78], [52, -78]],
  shudian: [[-24, -56], [24, -56]], yaodian: [[-62, -85], [62, -85]], youju: [[-60, -82], [60, -82]], jiulou: [[-46, -154], [46, -154], [-55, -108], [55, -108], [-63, -60], [63, -60]],
  jiudian: [[-64, -70], [64, -70], [-22, -52], [22, -52]], simiao: [[-70, -74], [70, -74]], yinhang: [], huochezhan: [],
};

const SHOPS_ART = {
  chaguan: { w: 104, h: 122, draw: c => `${facade('chaguan', c, -83, '茶馆', '#8a4b2a', '#ffd257', rideau(0, 26, '#3f9a5a', '茶'))}
    ${at(-10, -26, `<path d="M54 -78h18M70 -78v8" stroke="#8a4b2a" stroke-width="2"/><g>${at(70, -58, theiere, 1.1)}${vent(70, -70, 7)}</g>`)}${at(-58, 0, '<path d="M-6 0h12l-2 -9h-8z" fill="#c0583a"/><path d="M-2 -9c-3-14 -1-22 1-28M1 -9c2-12 5-18 8-22M-1 -9c-6-8 -9-14 -10-20" stroke="#3f9a4c" stroke-width="1.6" fill="none"/><path d="M-1 -30l-4-3M8 -28l4-2M-10 -27l-3 1" stroke="#6cc455" stroke-width="2.4" stroke-linecap="round"/>')}` },
  mianguan: { w: 100, h: 88, draw: c => `${facade('mianguan', c, -80, '面馆', undefined, undefined, rideau(33, 22, '#d33a2c', '面'))}
    ${at(-60, -2, `<rect x="-12" y="-14" width="24" height="14" fill="#a8703f"/><path d="M-12 -14h24" stroke="#6e4020" stroke-width="1.4"/>${at(0, -14, bol())}${vapeur(-3, -26)}`)}` },
  jiaozi: { w: 100, h: 96, draw: c => `${facade('jiaozi', c, -80, '饺子馆', undefined, undefined, rideau(27, 20, '#2f7fc1', '饺'))}
    ${at(60, -2, `<rect x="-12" y="-12" width="24" height="12" fill="#a8703f"/>${[0, 1, 2].map(i => `<rect x="-10" y="${-20 - i * 7}" width="20" height="7" rx="2" fill="${i % 2 ? '#e8c98a' : '#d9b46a'}"/><path d="M-10 ${-16.5 - i * 7}h20" stroke="#b08a4a" stroke-width=".7"/>`).join('')}<path d="M-11 -35c4-4 18-4 22 0z" fill="#e8c98a"/>${vapeur(-3, -36)}`)}` },
  shuiguo: { w: 102, h: 80, draw: c => `${facade('shuiguo', c, -77, '水果店', '#e8322c', '#fff')}
    ${at(-58, 0, '<ellipse cx="0" cy="-7" rx="9" ry="7" fill="#3f9a4c"/><path d="M-8 -7c4-3 12-3 16 0M-7 -3c4-2 10-2 14 0M-6 -11c4-2 8-2 12 0" stroke="#2a6e36" stroke-width="1.2" fill="none"/>')}${at(58, 0, '<path d="M-8 -2c2-8 10-12 16-12c-2 4-8 10-16 12z" fill="#ffd83a"/><path d="M-6 -1c3-6 9-9 14-10" stroke="#e8b828" stroke-width="1" fill="none"/>')}` },
  naicha: { w: 96, h: 92, draw: c => `${facade('naicha', c, -89, '奶茶店', '#fff', '#e0407a')}
    ${at(-62, 0, '<path d="M-9 -38h18l-3 38h-12z" fill="#fff" opacity=".9"/><path d="M-8.4 -30h16.8l-2.4 30h-12z" fill="#d9a066"/>' + [[-3, -4], [2, -3], [-1, -8], [4, -9], [-4, -11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#3a2418"/>`).join('') + '<ellipse cx="0" cy="-38" rx="10" ry="2.4" fill="#ffb3d0"/><path d="M2 -38l5 -14" stroke="#e0407a" stroke-width="2.4" stroke-linecap="round"/>', 1.05)}` },
  shudian: { w: 100, h: 98, draw: c => `${facade('shudian', c, -83, '书店')}
    ${at(62, 0, '<rect x="-9" y="-6" width="18" height="6" fill="#2f7fc1"/><rect x="-8" y="-11" width="16" height="5" fill="#e8322c"/><rect x="-9" y="-16" width="18" height="5" fill="#3f9a4c"/><path d="M-9 -16c3-3 6-3 9 0c3-3 6-3 9 0v-2c-3-3-6-3-9 0c-3-3-6-3-9 0z" fill="#fff"/>')}` },
  yaodian: { w: 98, h: 98, draw: c => `${facade('yaodian', c, -83, '药店', '#2f8a5a', '#fff')}
    <path d="M49 -70h12" stroke="#5a6b7a" stroke-width="1.6"/><g>${at(64, -62, '<rect x="-8" y="-8" width="16" height="16" rx="2" fill="#fff" stroke="#2f8a5a" stroke-width="1.2"/><path d="M-2.4 -6h4.8v3.6h3.6v4.8h-3.6v3.6h-4.8v-3.6h-3.6v-4.8h3.6z" fill="#3fbf6a"/>')}${vent(64, -70, 6)}</g>
    <g>${at(-60, -54, '<path d="M0 -12v4" stroke="#7a3a2a" stroke-width="1"/><circle cx="0" cy="-5" r="3.4" fill="#e0a83a"/><ellipse cx="0" cy="3" rx="5.4" ry="6" fill="#e0a83a"/><path d="M-3.4 -3h6.8" stroke="#e8322c" stroke-width="1.4"/><path d="M0 -3l-3 5M0 -3l3 5" stroke="#e8322c" stroke-width=".8"/>')}${vent(-60, -66, 9)}</g>` },
  youju: { w: 100, h: 92, draw: c => `${facade('youju', c, -84, '邮局', '#ffd83a', '#1f6a3a')}
    ${at(62, 0, '<rect x="-8" y="-30" width="16" height="30" rx="2" fill="#2f9a5a"/><path d="M-8 -26a8 6 0 0 1 16 0z" fill="#2a7a46"/><rect x="-5" y="-20" width="10" height="2" fill="#1f4a32"/><rect x="-8" y="-14" width="16" height="3" fill="#ffd83a"/><rect x="-2" y="0" width="4" height="0"/>')}` },
  yinhang: { w: 112, h: 96, draw: ({ season, lit }) => `${maison('yinhang', 112, 96, season, lit, 'M-12 -52h24v44h-24z')}<path d="M0 -52v44" stroke="#c9a54a" stroke-width="1.4"/><circle cx="-3" cy="-30" r="1.2" fill="#ffd257"/><circle cx="3" cy="-30" r="1.2" fill="#ffd257"/>
    ${enseigne(-74, '银行', '#c7302a', '#ffd257', 10)}
    ${at(0, -110, '<g class="gd-float"><path d="M-10 0c0-4 4-6 10-6s10 2 10 6c-3 2-17 2-20 0z" fill="url(#gv-or)"/><ellipse cx="0" cy="-5" rx="5" ry="3.6" fill="#ffd257"/><path d="M-10 0c-2-2-2-5 0-6M10 0c2-2 2-5 0-6" stroke="#e9a92c" stroke-width="1.6" fill="none"/></g>', 1.2)}` },
  jiudian: { w: 116, h: 140, draw: ({ season, lit }) => `${maison('jiudian', 116, 140, season, lit, `M-16 -48h32v42h-32z${[-30, 0, 30].map(x => ouvre(x - 9, -124, 18, 21)).join('')}${ouvre(-49, -46, 22, 24)}${ouvre(27, -46, 22, 24)}`)}<path d="M0 -48v42" stroke="#c9a54a" stroke-width="1.4"/>
    ${enseigne(-66, '酒店', '#c7302a', '#ffd257', 11)}
    ${LANTERNS.jiudian.map(([x, y]) => lanterne(x, y, lit)).join('')}` },
  huochezhan: { w: 124, h: 100, draw: ({ season, lit }) => `${maison('huochezhan', 124, 100, season, lit, [-38, 0, 38].map(x => ouvre(x - 13, -49, 26, 43)).join(''))}
    <path class="vg-min" d="M0 -100v-7" stroke="#2b2b2b" stroke-width="1.4" stroke-linecap="round"/><path class="vg-heure" d="M0 -100l5 3" stroke="#2b2b2b" stroke-width="1.4" stroke-linecap="round"/>
    ${txt(0, -62.6, '火车站', 14, '#c7302a', 'font-weight="700"')}` },
  jiulou: { w: 108, h: 156, draw: c => `${facade('jiulou', c, -83, '酒楼', '#c7302a', '#ffd257', rideau(0, 26, '#e8a33a', '菜'))}
    ${at(-60, 0, '<path d="M-8 0l3 -24M8 0l-3 -24" stroke="#6e4020" stroke-width="1.6"/><rect x="-11" y="-40" width="22" height="20" rx="1.5" fill="#2b2b2b" stroke="#a8703f" stroke-width="1.4"/><path d="M-7 -35h14M-7 -30h10M-7 -25h12" stroke="#f3ead0" stroke-width="1.2"/>')}` },
  simiao: { w: 116, h: 100, draw: ({ season, lit }) => `${maison('simiao', 116, 100, season, lit, 'M-20 -66h40v60h-40zM-52 -50h20v20h-20zM32 -50h20v20h-20z')}
    ${enseigne(-98, '寺庙', '#24354f', '#ffd257', 10)}
    ${LANTERNS.simiao.map(([x, y]) => lanterne(x, y, lit)).join('')}` },
  // Marché de nuit (夜市) : des étals, le marchand derrière son comptoir
  kaochuan: stall({ cloth: ['#c7302a', '#ffd257'], sign: '烤串', who: ['ours', '#2b2b2b'], goods: `<rect x="-30" y="-30" width="44" height="5" fill="#3a3a3a"/>${[-26, -19, -12, -5, 2, 9].map(x => `<path d="M${x} -31l3 -10" stroke="#c9a46a" stroke-width=".8"/><circle cx="${x + 1}" cy="-34" r="2" fill="#a8452a"/><circle cx="${x + 2}" cy="-38" r="2" fill="#c0583a"/>`).join('')}<path class="vg-steam" d="M-10 -44c-3-4 3-6 0-10" stroke="#ddd" stroke-width="1.4" fill="none"/>${at(28, -26, '<ellipse cx="0" cy="-4" rx="4" ry="6" fill="#ffd83a"/><path d="M-3 -6h6M-3 -3h6" stroke="#e0b020" stroke-width=".6"/>')}` }),
  choudoufu: stall({ cloth: ['#2f7fc1', '#fff'], sign: '臭豆腐', signBg: '#fff', ink: '#2f6fb3', who: ['cochon', '#e8913a'], goods: `<rect x="-32" y="-34" width="30" height="8" rx="2" fill="#9a9a9a"/>${[-29, -22, -15, -8].map(x => `<rect x="${x}" y="-39" width="5" height="5" rx="1" fill="#c98a3a"/>`).join('')}<path class="vg-steam" d="M-18 -42c-3-4 3-6 0-10" stroke="#cfe" stroke-width="1.4" fill="none"/>${[8, 18, 28].map(x => `<ellipse cx="${x}" cy="-29" rx="3.6" ry="3" fill="#a8703f"/><path d="M${x - 2} -30q2 -1 4 0" stroke="#6e4020" stroke-width=".6" fill="none"/>`).join('')}` }),
  tanghulu: stall({ cloth: ['#e0407a', '#fff'], sign: '糖葫芦', signBg: '#fff', ink: '#c7302a', who: ['lapin', '#e8322c'], goods: `${at(-26, 0, `<rect x="-5" y="-58" width="10" height="32" rx="4" fill="#f3d2a8"/>${[-12, -7, 7, 12].map((x, i) => `<path d="M0 -52l${x} ${-12 - (i % 2) * 6}" stroke="#c9a46a" stroke-width=".9"/>${[0.55, 0.8, 1.05].map(t => `<circle cx="${f(x * t)}" cy="${f(-52 - (12 + (i % 2) * 6) * t)}" r="2.4" fill="#e8322c"/>`).join('')}`).join('')}`)}${at(26, -26, '<path d="M0 0v-14" stroke="#c9a46a" stroke-width=".8"/><circle cx="0" cy="-18" r="6" fill="#ffd6ec"/><circle cx="2" cy="-20" r="4" fill="#fff0f8"/>')}` }),
  jianbing: stall({ cloth: ['#3f9a5a', '#ffd257'], sign: '煎饼', who: ['chien', '#ffd257'], goods: `<ellipse cx="-12" cy="-28" rx="18" ry="3.6" fill="#3a3a3a"/><ellipse cx="-12" cy="-29" rx="14" ry="2.6" fill="#f0c060"/><circle cx="-16" cy="-29.4" r="2.4" fill="#fff"/><circle cx="-16" cy="-29.4" r="1" fill="#ffb020"/><path d="M-6 -30l2 -.6M-10 -28.6l2 .4" stroke="#3f9a4c" stroke-width="1"/>${vapeur(-14, -32)}${at(22, -26, '<rect x="-7" y="-6" width="14" height="6" rx="1" fill="#fff"/><rect x="-6" y="-12" width="12" height="6" rx="1" fill="#f0c060"/>')}` }),
  xiaolongxia: stall({ cloth: ['#e8913a', '#fff'], sign: '小龙虾', signBg: '#c7302a', ink: '#fff', who: ['tigre', '#c7302a', 'toque'], goods: `<path d="M-30 -30h30c0 6-6 9-15 9s-15-3-15-9z" fill="#c0583a"/>${[-24, -18, -12, -6].map((x, i) => `<path d="M${x} -31c-2 -4 2 -6 4 -3" stroke="#e8322c" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="${x + 3}" cy="${-35 - (i % 2)}" r="1.6" fill="#e8322c"/>`).join('')}${vapeur(-17, -34)}${at(20, -26, '<path d="M-6 0v-10h12v10z" fill="#5ab88a"/><path d="M-6 -6h12" stroke="#3f8a5a" stroke-width=".6"/>' + [-3, 0, 3].map(x => `<ellipse cx="${x}" cy="-12" rx="1.6" ry="3" fill="#6cc455"/>`).join(''))}` }),
  wanju: stall({ cloth: ['#6a4aa0', '#ffd257'], sign: '玩具', who: ['singe', '#6a4aa0'], goods: `<g>${at(-22, -26, '<path d="M0 0v-24" stroke="#8a5a2a" stroke-width=".8"/><path d="M0 -34l7 7l-7 7l-7 -7z" fill="#ff7ab0"/><path d="M0 -34v14M-7 -27h14" stroke="#fff" stroke-width=".6"/>')}${vent(-22, -26, 8)}</g><g>${at(-6, -26, '<path d="M0 0v-18" stroke="#ccc" stroke-width=".6"/><ellipse cx="0" cy="-23" rx="5" ry="6" fill="#2f9ae0"/><ellipse cx="-1.6" cy="-25" rx="1.4" ry="2.4" fill="#fff" opacity=".4"/>')}${vent(-6, -26, 7)}</g>${at(10, -26, '<path d="M-7 0c0 -10 14 -10 14 0z" fill="#ffd257"/><path d="M-7 0l7 -9l7 9" stroke="#e8913a" stroke-width=".6" fill="none"/><circle cx="0" cy="0" r="1.4" fill="#c7302a"/>')}${at(26, -26, '<ellipse cx="0" cy="-7" rx="6" ry="7" fill="#fff"/><path d="M-5 -9q2 -2 4 0M1 -9q2 -2 4 0" stroke="#c7302a" stroke-width="1.2" fill="none"/><path d="M-2 -3q2 1.6 4 0" stroke="#c7302a" stroke-width="1" fill="none"/><path d="M-6 -12q6 -6 12 0" stroke="#2f7fc1" stroke-width="2" fill="none"/>')}` }),
};
export const shopArt = (id, ctx) => hd(SHOPS_ART[id].draw({ ...ctx, id }));
export const shopSize = id => ({ w: SHOPS_ART[id].w, h: SHOPS_ART[id].h, night: !!SHOPS_ART[id].night });
// Milieu de chaque lanterne, pour poser sa lueur la nuit
export const shopLights = id => {
  const { w, h } = SHOPS_ART[id];
  return (LANTERNS[id] || [[-w / 2 - 4, -h + 2], [w / 2 + 4, -h + 2]]).map(([x, y]) => [x, y + 9]);
};

// Brûle-parfum devant le temple, et sa fumée
export const encensoir = () => hd(`<path d="M-9 0l2 -10h14l2 10z" fill="#8a6a3a"/><ellipse cx="0" cy="-10" rx="10" ry="2.6" fill="#a88050"/><path d="M-10 -10c0 -5 20 -5 20 0" fill="#6e5028"/>
  <path d="M-2 -14v-6M0 -14v-7M2 -14v-6" stroke="#c7302a" stroke-width=".8"/><path class="vg-steam" d="M0 -22c-3-4 3-6 0-10c-3-4 3-6 0-10" stroke="#e8e8e8" stroke-width="1.4" fill="none" opacity=".8"/>`);

/* ---------- Décorations devant une boutique : pot de fleurs, lanterne sur pied, lion de pierre ---------- */

const DECO = {
  pen: () => `<ellipse cx="0" cy="1" rx="9" ry="2.2" fill="url(#gv-ombre)"/><path d="M-6 0l-1.6 -10h15.2l-1.6 10z" fill="#c0583a"/><rect x="-8.4" y="-12" width="16.8" height="3" rx="1" fill="#a8452a"/>
    <g class="gd-wind" style="animation-duration:3.4s"><circle cx="-5" cy="-16" r="5" fill="#3f9a4c"/><circle cx="4" cy="-17" r="5.6" fill="#4fae55"/><circle cx="0" cy="-21" r="4.6" fill="#6cc455"/>
    ${[[-6, -18, '#ff7ab0'], [3, -21, '#ffd257'], [6, -14, '#e8322c'], [-1, -15, '#fff']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2" fill="${c}"/><circle cx="${x}" cy="${y}" r=".7" fill="#e9a92c"/>`).join('')}</g>`,
  deng: lit => `<ellipse cx="0" cy="1" rx="6" ry="1.8" fill="url(#gv-ombre)"/><rect x="-4" y="-3" width="8" height="3" fill="#6e4020"/><path d="M0 -3v-20" stroke="#8a4b2a" stroke-width="2"/><path d="M-3 -23h6" stroke="#6e4020" stroke-width="1.6"/>
    <ellipse cx="0" cy="-29" rx="5" ry="6" fill="${lit ? '#ffb03a' : '#e8322c'}"/><path d="M-3 -29h6M0 -35v12" stroke="#ffcf3a" stroke-width=".6"/><rect x="-2" y="-36" width="4" height="1.6" fill="#ffcf3a"/>`,
  shi: () => `<ellipse cx="0" cy="1" rx="10" ry="2.2" fill="url(#gv-ombre)"/><rect x="-9" y="-5" width="18" height="5" fill="#9a9a94"/><rect x="-10" y="-7" width="20" height="2.4" fill="#b8b8b0"/>
    <path d="M-7 -7c-1 -8 1 -13 5 -14h6c3 2 4 7 3 14z" fill="#c8c6bc"/><rect x="3" y="-14" width="3" height="7" rx="1.2" fill="#d4d2c8"/><circle cx="7.4" cy="-9.4" r="2.6" fill="#b0aea4"/>
    ${[[-4, -22], [-1, -26], [3, -27], [7, -25], [8, -20], [-5, -18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#a8a69c"/>`).join('')}
    <circle cx="2" cy="-21" r="4.4" fill="#d4d2c8"/><circle cx=".6" cy="-22" r=".8" fill="#4a4a46"/><circle cx="3.8" cy="-22" r=".8" fill="#4a4a46"/><path d="M1 -18.6q1.2 1 2.4 0" stroke="#4a4a46" stroke-width=".6" fill="none"/>
    <path d="M-7 -12c-3 -2 -4 -5 -2 -7" stroke="#a8a69c" stroke-width="2" fill="none" stroke-linecap="round"/>`,
};
export const DECO_ART = Object.fromEntries(Object.entries(DECO).map(([id, d]) => [id, lit => hd(d(lit))]));
export const DECO_X = { pen: 6, shi: 22, deng: 38 }; // depuis le bord gauche de la façade, devant le marchand
export const DECO_LIGHT = [0, -29]; // la lanterne sur pied, pour sa lueur

/* ---------- La danse du dragon (舞龙), pour le Nouvel An et la fête des Lanternes ---------- */

// Six danseurs costumés : chacun tient son bâton, la tête mène vers la droite derrière la perle de feu. Le corps ondule, les bâtons le suivent.
const DANSEURS = ['singe', 'lapin', 'chien', 'cochon', 'coq'], BATONS = [3, 40, 77, 114, 151], MAIN = 11.2; // la main qui tient, à droite du danseur
const danseur = (m, x, i) => at(x - MAIN, 0, `<ellipse cx="0" cy="1" rx="12" ry="2.2" fill="url(#gv-ombre)"/><g class="gd-trot" style="animation-delay:-${i * 0.17}s"><g class="dg-pas" style="--delay:-${i * 0.11}s">${bete(`danseur-${m}1`)}${bete(`danseur-${m}2`)}</g></g>`);
const perche = (y, h) => `<rect x="-1" y="${y}" width="2" height="${h}" rx="1" fill="url(#gv-bois)" stroke="#4a2c14" stroke-width=".3"/>`;
export function dragon() {
  const tete = bouge('gd-tete', 'danseh-fils', -34, -4, 'animation-duration:1.8s') + bete('danseh-tete');
  return `${at(66, 0, `${perche(-64, 44)}<g class="gd-perle">${at(0, -68, bete('danse-perle'))}</g>`)}${danseur('tigre', 66, 5)}
    ${at(0, -58, `<g transform="scale(-1 1)">${onde('danse-corps', tete, { nb: 13, a: 6.5, o: 84, t: 2.8, avec: BATONS.map(x => [x, 0, perche(0, 40)]) })}</g>`)}${DANSEURS.map((m, i) => danseur(m, -BATONS[i], i)).join('')}`;
}

/* ---------- Un terrain à bâtir : palissade, tas de briques et panneau avec le nom de la future boutique ---------- */

export function lot(hzName, ready) {
  return hd(`<ellipse cx="0" cy="3" rx="58" ry="4" fill="url(#gv-ombre)"/><path d="M-52 0h104v-6h-104z" fill="#cdb48a"/>
    ${[-50, -38, -26, 26, 38, 50].map(x => `<path d="M${x} 0v-18" stroke="#c9a46a" stroke-width="3.4" stroke-linecap="round"/>`).join('')}<path d="M-52 -12h30M22 -12h30" stroke="#a8803a" stroke-width="1.6"/>
    ${at(-34, 0, '<rect x="-8" y="-5" width="8" height="5" fill="#c96a4a"/><rect x="0" y="-5" width="8" height="5" fill="#b85a3a"/><rect x="-4" y="-10" width="8" height="5" fill="#d97a5a"/>')}
    <path d="M0 0v-34" stroke="#8a5a2a" stroke-width="3"/><rect x="${-hzName.length * 7 - 6}" y="-56" width="${hzName.length * 14 + 12}" height="22" rx="2" fill="${ready ? '#ffe9a0' : '#f3e6cc'}" stroke="#8a5a2a" stroke-width="1.6"/>
    ${txt(0, -40, hzName, 13, ready ? '#c7302a' : '#8a7a62', 'font-weight="700"')}
    ${ready ? '<g class="vg-ready"><circle cx="0" cy="-70" r="8" fill="#ffd257" stroke="#e9a92c" stroke-width="1.4"/><path d="M0 -74v8M-4 -70h8" stroke="#c7302a" stroke-width="2" stroke-linecap="round"/></g>' : ''}`);
}
