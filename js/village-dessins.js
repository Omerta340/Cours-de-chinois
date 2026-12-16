// Le village (小镇), dessiné dans le style vif du jardin : une rue de 13 boutiques au pied des montagnes.
// Chaque boutique est dessinée autour du milieu de sa façade, au pied (0, 0) ; son marchand, un animal, se tient devant.
import { W, H, Y0, Y1, LOIN, at, toit, vent, oiseauPose, PIGEON } from './jardin-dessins.js';

const f = n => +n.toFixed(2);
const HZ = 'style="font-family:var(--hz-font)"';
const txt = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${fill}" ${HZ} ${extra}>${s}</text>`;
export const SLOT = i => 74 + i * 132; // milieu de la façade de la boutique n° i
export const VW = W + 132; // la rue a une place de plus que le jardin (13 boutiques)
export const BASE = 198; // pied des façades
export const KEEPER_Y = 228; // pied des marchands, sur la chaussée

/* ---------- La rue : mur blanc aux tuiles grises derrière, trottoir et pavés devant ---------- */

export function street(season) {
  const snow = season === 'hiver';
  const tree = (x, k) => at(x, 160, `<g class="gd-wind" style="--delay:-${x % 7}s"><path d="M0 0v-20" stroke="#7a4a2a" stroke-width="3"/>${snow
    ? '<ellipse cx="0" cy="-26" rx="12" ry="9" fill="#eef3f8"/><ellipse cx="-3" cy="-30" rx="7" ry="5" fill="#fff"/>'
    : `<circle cx="0" cy="-26" r="12" fill="${season === 'automne' ? '#e0902e' : '#3f9a4c'}"/><circle cx="-4" cy="-30" r="7" fill="${season === 'automne' ? '#f4c04a' : '#6cc455'}"/>`}</g>`, k);
  let s = '';
  for (let i = 0; i < 14; i++) s += tree(SLOT(i) - 66, 0.9 + (i % 3) * 0.1);
  s += `<rect y="150" width="${VW}" height="${BASE - 150}" fill="#f7f1e6"/><rect y="150" width="${VW}" height="6" fill="#56627a"/><path d="M0 150H${VW}" stroke="#3c475a" stroke-width="2"/>
    <path d="M0 157H${VW}" stroke="#000" stroke-width="2" opacity=".06"/>`;
  s += `<rect y="${BASE - 2}" width="${VW}" height="${240 - BASE + 2}" fill="${snow ? '#e9eff5' : '#d6c6a8'}"/>
    <rect y="${BASE - 2}" width="${VW}" height="12" fill="${snow ? '#fff' : '#ecdfc4'}"/><path d="M0 ${BASE + 10}H${VW}" stroke="#b49e78" stroke-width="1.6"/>`;
  for (let x = 13; x < VW; x += 26) s += `<path d="M${x} ${BASE + 11}l-5 29" stroke="${snow ? '#d4dee8' : '#c4b08c'}" stroke-width=".8"/>`;
  s += `<path d="M0 ${BASE + 26}H${VW}" stroke="${snow ? '#d4dee8' : '#c4b08c'}" stroke-width=".8"/>`;
  return s;
}

/* ---------- Devant la rue (la scène agrandie) : la chaussée qui vient vers nous, la bordure, le trottoir d'en face ---------- */

const POTS = [90, 520, 950, 1380], REVERBERES = [300, 740, 1170, 1600];
// lumieres : les lanternes des réverbères, pour leur lueur (posée par-dessus la teinte du soir)
export function rueAvant(season, w, lit) {
  const snow = season === 'hiver', joint = snow ? '#d4dee8' : '#c4b08c';
  let s = `<rect y="238" width="${w}" height="64" fill="${snow ? '#e9eff5' : '#d6c6a8'}"/>`;
  // Pavés : des rangs de plus en plus larges à mesure qu'ils approchent
  [[238, 252, 30], [252, 268, 36], [268, 286, 44], [286, 302, 52]].forEach(([a, b, pas], r) => {
    s += `<path d="M0 ${b}H${w}" stroke="${joint}" stroke-width="${f(0.8 + r * 0.25)}"/>`;
    for (let x = (r % 2) * pas / 2; x < w; x += pas) s += `<path d="M${f(x)} ${a}l-${f(2 + r)} ${b - a}" stroke="${joint}" stroke-width="${f(0.8 + r * 0.25)}"/>`;
  });
  // Bordure de granit, puis le trottoir de notre côté, en grandes dalles
  s += `<rect y="302" width="${w}" height="9" fill="#c9ccd0"/><rect y="302" width="${w}" height="2.4" fill="${snow ? '#fff' : '#e4e7ea'}"/>`;
  for (let x = 40; x < w; x += 70) s += `<path d="M${x} 302v9" stroke="#a9adb3" stroke-width="1"/>`;
  s += `<rect y="311" width="${w}" height="${Y1 - 311}" fill="${snow ? '#f2f6fa' : '#b9ad94'}"/><path d="M0 334H${w}" stroke="${snow ? '#dbe4ec' : '#a39678'}" stroke-width="1.4"/>`;
  for (let x = 0; x < w; x += 90) s += `<path d="M${x + 45} 311v23M${x} 334v${Y1 - 334}" stroke="${snow ? '#dbe4ec' : '#a39678'}" stroke-width="1.4"/>`;
  // Grands pots vernissés avec un bambou nain, et réverbères en bois à lanterne rouge
  const feuille = snow ? '#e8f0f6' : '#4fa64a', feuille2 = snow ? '#fff' : '#7ccf5c';
  s += POTS.filter(x => x < w).map((x, i) => at(x, 352, `<ellipse cx="0" cy="2" rx="26" ry="4" fill="url(#gv-ombre)"/>
    <g class="gd-wind" style="--delay:-${i * 1.3}s">${[-10, -2, 7].map((dx, j) => `<path d="M${dx} -30q${-dx * 0.2} -24 ${dx * 0.6} -${40 + j * 8}" stroke="#6aa84a" stroke-width="2" fill="none"/>${[0, 1, 2].map(k => `<path d="M${f(dx + dx * 0.3 * k / 2)} -${44 + k * 9 + j * 3}l${j % 2 ? 12 : -12} -3l${j % 2 ? -10 : 10} 4z" fill="${k % 2 ? feuille2 : feuille}"/>`).join('')}`).join('')}</g>
    <path d="M-20 -34h40l-5 34h-30z" fill="#2f6f9a"/><path d="M-21 -36h42v5h-42z" fill="#3f86b8"/><path d="M-12 -22q12 6 24 0" stroke="#e7f2fa" stroke-width="1.6" fill="none" opacity=".8"/>`)).join('');
  const lumieres = [];
  s += REVERBERES.filter(x => x < w).map(x => { lumieres.push([x + 12, 278]); return at(x, 356, `<ellipse cx="0" cy="2" rx="12" ry="2.6" fill="url(#gv-ombre)"/><rect x="-3" y="-82" width="6" height="82" fill="#6e4020"/><path d="M-3 -80h18" stroke="#6e4020" stroke-width="3"/>
    <g class="gd-wind-hang"><path d="M12 -80v4" stroke="#3a2a1a" stroke-width="1"/><ellipse cx="12" cy="-68" rx="8" ry="9" fill="${lit ? '#ff5a3a' : '#d8342a'}"/><path d="M6 -76h12M6 -60h12" stroke="#e8b84a" stroke-width="2"/></g>
    ${snow ? '<path d="M-4 -82h22v-2h-22z" fill="#fff"/>' : ''}`); }).join('');
  return { body: `<g class="vg-avant">${s}</g>`, lumieres };
}

// La mini-carte de la rue (ou du marché de nuit) : à-plats, sans rien qui bouge
export const rueCarteFond = (season, time, w) => `<svg viewBox="0 ${Y0} ${w} ${Y1 - Y0}" preserveAspectRatio="none" aria-hidden="true">
  <rect y="${Y0}" width="${w}" height="${1 - Y0}" fill="url(#gv-zenith-${time})"/><rect width="${w}" height="${H}" fill="url(#gv-ciel-${time})"/>
  <path d="${LOIN}" fill="url(#gv-mont-loin)" transform="scale(${f(w / W)} 1)"/><rect y="150" width="${w}" height="48" fill="#f7f1e6"/><rect y="150" width="${w}" height="6" fill="#56627a"/>
  <rect y="196" width="${w}" height="106" fill="${season === 'hiver' ? '#e9eff5' : '#d6c6a8'}"/><rect y="302" width="${w}" height="9" fill="#c9ccd0"/><rect y="311" width="${w}" height="${Y1 - 311}" fill="${season === 'hiver' ? '#f2f6fa' : '#b9ad94'}"/>${time === 'nuit' ? `<rect y="${Y0}" width="${w}" height="${Y1 - Y0}" fill="#0d1640" opacity=".42"/>` : ''}</svg>`;

/* ---------- La rue vivante ---------- */

// Derrière les façades : fumée des cuisines, drapeaux sur les toits, linge entre deux maisons
// bat[i] : l'id de la boutique n° i si elle est construite, sinon false
export function rueFond(bat, lit) {
  const top = i => BASE - shopSize(bat[i]).h;
  const puff = (x, y) => [0, 2, 4].map(d => `<circle class="vg-fumee" style="--delay:-${d + x % 3}s" cx="${x}" cy="${y}" r="6" fill="${lit ? '#8f93a3' : '#cfcac2'}"/>`).join('');
  const flag = (x, y, d) => at(x, y, `<path d="M0 6V-36" stroke="#6a4a2a" stroke-width="1.6"/><circle cy="-37" r="1.8" fill="#e8b84a"/>
    <g class="vg-drapeau" style="--delay:-${d}s"><path d="M.8 -35c7 -3 14 3 21 0v13c-7 3-14 -3-21 0z" fill="#d8342a"/><path d="M9 -28.5l2.4 -3l2.4 3l-2.4 3z" fill="#ffd257"/></g>`);
  const hang = (x, c, d) => at(x, 0, `<g class="gd-wind-hang" style="--delay:-${d}s">${c}</g>`);
  const linge = (l, r) => `<path d="M${l - 8} 138H${r + 8}" stroke="#8a6a3a" stroke-width="1.2"/>${at(0, 138,
    hang(l + 9, '<path d="M-5 0h10l3 4l-2 1.4l-1 -1v9h-10v-9l-1 1l-2 -1.4z" fill="#5a9ad8"/>', 0.4)
    + hang(r - 9, '<path d="M-4 0h8v12h-3l-1 -7l-1 7h-3z" fill="#3a4a7a"/>', 1.9))}`;
  let s = '';
  for (const i of [0, 1, 3, 11]) if (bat[i]) s += puff(SLOT(i) + shopSize(bat[i]).w * 0.28, top(i) + 10);
  for (const i of [6, 8, 10]) if (bat[i]) s += flag(SLOT(i), top(i), i % 4);
  for (const i of [2, 5]) if (bat[i] && bat[i + 1]) s += linge(SLOT(i) + shopSize(bat[i]).w / 2, SLOT(i + 1) - shopSize(bat[i + 1]).w / 2);
  return s;
}

// Devant : passants, vélos, pousse-pousse et chat qui traversent ; pigeons qui se posent, vol d'oiseaux le jour
const sansOmbre = s => s.replace(/^<ellipse[^>]*\/>/, '');
const pieds = c => `<ellipse class="vg-pied" cx="-4" cy="0" rx="3" ry="1.5" fill="${c}"/><ellipse class="vg-pied" style="--p:-.6s" cx="4" cy="0" rx="3" ry="1.5" fill="${c}"/>`;
// Les jours de pluie, les passants marchent sous un parapluie
const parapluie = c => at(12, -40, `<path d="M0 0v22q0 3 -3 3" stroke="#4a3a2a" stroke-width="1.2" fill="none"/><path d="M-17 0c1 -12 33 -12 34 0c-2 -2.4 -6.5 -2.4 -8.5 0c-2 -2.4 -6.5 -2.4 -8.5 0c-2 -2.4 -6.5 -2.4 -8.5 0c-2 -2.4 -6.5 -2.4 -8.5 0z" fill="${c}"/>`);
const marcheur = (kind, apron, pluie = false) => `<g class="vg-marche">${keeper(kind, apron)}${pluie ? parapluie(apron) : ''}</g>${pieds('#5a3a2a')}`;
// tour : durée d'un tour de roue (s), accordée à la vitesse du véhicule pour que la roue ne glisse pas
const roue = (x, r, tour) => `<g transform="translate(${x} -${r})"><circle r="${r}" fill="none" stroke="#2b2b2b" stroke-width="1.6"/><g class="vg-roue" style="animation-duration:${tour}s"><path d="M-${r} 0H${r}M0 -${r}V${r}M-${f(r * .7)} -${f(r * .7)}L${f(r * .7)} ${f(r * .7)}M-${f(r * .7)} ${f(r * .7)}L${f(r * .7)} -${f(r * .7)}" stroke="#8a8a8a" stroke-width=".6"/></g></g>`;
const velo = (kind, c, tour) => `<ellipse cx="0" cy="1" rx="17" ry="2" fill="url(#gv-ombre)"/>${roue(-11, 7, tour)}${roue(11, 7, tour)}
  <path d="M-11 -7H-3L5 -17H-6L-3 -7M11 -7L6 -21M3 -21h6" stroke="${c}" stroke-width="1.6" fill="none" stroke-linejoin="round"/>${at(-5, -17, sansOmbre(keeper(kind, c)), 0.7)}`;
const pousse = (kind, tireur) => `<ellipse cx="2" cy="1" rx="34" ry="2.4" fill="url(#gv-ombre)"/><path d="M2 -14L30 -10" stroke="#6a4a2a" stroke-width="1.6"/>
  <path d="M-22 -14c-2 -22 8 -34 22 -30c-10 4 -14 14 -12 30z" fill="#3a2a2a"/>${at(-6, -12, sansOmbre(keeper(kind, '#d86a8a')), 0.72)}<path d="M-18 -10h22v-6h-22z" fill="#b8322a"/>${roue(-6, 11, 2.44)}
  ${at(36, 0, marcheur(tireur, '#f4efe6'), 0.88)}`;
const chat = `<ellipse cx="0" cy="1" rx="10" ry="1.6" fill="url(#gv-ombre)"/><path class="gd-tail" d="M-8 -6c-5 -2 -6 -8 -3 -11" stroke="#f0a040" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path class="vg-pied" d="M-6 -4v4M5 -4v4" stroke="#e0903a" stroke-width="2" stroke-linecap="round"/><path class="vg-pied" style="--p:-.6s" d="M-3 -4v4M8 -4v4" stroke="#f5a94a" stroke-width="2" stroke-linecap="round"/>
  <ellipse cx="0" cy="-6" rx="9" ry="4.2" fill="#f5a94a"/><path d="M-3 -9.6v3M0 -10v3M3 -9.6v3" stroke="#d9822a" stroke-width="1"/>
  <circle cx="8.6" cy="-10" r="4.2" fill="#f5a94a"/><path d="M5.6 -12.6l.4 -4l2.6 2.4zM9.4 -13.4l2.6 -3l.6 3.6z" fill="#f5a94a"/><circle cx="10.6" cy="-10.6" r=".8" fill="#2b2b2b"/><path d="M12.4 -9l.6 .4" stroke="#ff8fa8"/>`;
const vol = '<path class="gd-flap" d="M-4 0q2 -2 4 0q2 -2 4 0" stroke="#4a4a5a" stroke-width="1.2" fill="none"/>';
// (une fonction : les marchands sont définis plus bas) [dessin, y, échelle, durée (s), retard (s), vers la gauche]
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
// Les flaques des jours de pluie (la première reçoit les ronds de pluie)
export const FLAQUES = [[560, 234, 34, 4], [1240, 236, 40, 4.4], [150, 233, 26, 3.4]];
export function rueVivante(time, weather) {
  const pluie = weather === 'pluie', jour = time !== 'nuit' && !pluie;
  const passe = ([g, y, k, d, delay, gauche], i) => `<g class="vg-passe${gauche ? ' vg-gauche' : ''}" style="--d:${d}s;--delay:-${delay}s"${i == null ? ' pointer-events="none"' : ` data-act="village-passant" data-p="${i}" role="button"`}>${at(0, y, gauche ? `<g transform="scale(-1 1)">${g}</g>` : g, k)}</g>`;
  const flaque = ([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
  // Flaques : reflet des boutiques (#vg-boutiques, retourné au pied des façades) et des passants (retournés à leurs pieds)
  const flaques = pluie ? `<clipPath id="vg-flaques">${FLAQUES.map(flaque).join('')}</clipPath><g fill="#8fa6bd" opacity=".55">${FLAQUES.map(flaque).join('')}</g>
    <g clip-path="url(#vg-flaques)" opacity=".4" aria-hidden="true"><use href="#vg-boutiques" transform="translate(0 ${2 * BASE}) scale(1 -1)"/>${PASSAGES(pluie).map(([g, ...r]) => passe([`<g transform="scale(1 -1)">${g}</g>`, ...r], null)).join('')}</g>
    ${FLAQUES.map(([x, y, rx, ry]) => `<ellipse cx="${x - 4}" cy="${y - 0.6}" rx="${f(rx * 0.55)}" ry="${f(ry * 0.4)}" fill="#e4eef8" opacity=".4"/>`).join('')}` : '';
  return `<g pointer-events="none">${flaques}</g>${PASSAGES(pluie).map(passe).join('')}${jour ? passe([[0, 9, 20, 26, 33].map((x, i) => at(x, i % 2 * 6, vol, 1.2)).join(''), 46, 1, 44, 8, false]) : ''}
    ${jour ? oiseauPose(470, 222, PIGEON, 1.4, 36, -4) + oiseauPose(1010, 224, PIGEON, 1.4, 43, -25) : ''}`;
}

/* ---------- Une façade de boutique ---------- */

const lanterne = (x, y, lit) => `<g><path d="M${x} ${y}v4" stroke="#7a3a2a" stroke-width=".8"/>${at(x, y + 4, `<ellipse cx="0" cy="5" rx="4.4" ry="5.2" fill="${lit ? '#ffb03a' : '#e8322c'}"/><path d="M-2.6 5h5.2M0 .2v9.6" stroke="#ffcf3a" stroke-width=".6"/><rect x="-1.6" y="-.4" width="3.2" height="1.2" fill="#ffcf3a"/><path d="M0 10v4" stroke="#ffcf3a" stroke-width="1"/>`)}${vent(x, y, 8)}</g>`;
// Fenêtre à croisillons (ou vitrine) ; la nuit, une lumière chaude derrière
const fenetre = (x, y, w, h, wood, lit) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" fill="${lit ? '#ffd98a' : '#bfe3f1'}"/>
  <path d="M${x - w / 2} ${y + h / 2}h${w}M${x} ${y}v${h}M${x - w / 2} ${y + h / 4}h${w}M${x - w / 2} ${y + h * 0.75}h${w}M${x - w / 4} ${y}v${h}M${x + w / 4} ${y}v${h}" stroke="${wood}" stroke-width="1.1"/>
  <rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${wood}" stroke-width="2"/>`;
const enseigne = (y, s, bg, ink, size = 11) => {
  const w = s.length * (size + 1) + 12;
  return `<rect x="${-w / 2}" y="${y}" width="${w}" height="${size + 6}" rx="2" fill="${bg}" stroke="${ink}" stroke-width="1"/>${txt(0, y + size + 1.5, s, size, ink, 'font-weight="700"')}`;
};

function facade(o, { season, lit }) {
  const { w, h, wall = '#fff6e6', pillar = '#c7302a', roof = ['#4a5d7c', '#2f3f5a'], sign, signBg = '#24354f', ink = '#ffd257', curtain = '#2f7fc1', mark = '', wood = '#8a4b2a', windows = true, roofH = 24 } = o;
  const hw = w / 2;
  return `<ellipse cx="0" cy="3" rx="${hw + 12}" ry="4" fill="url(#gv-ombre)"/>
    <rect x="${-hw}" y="${-h}" width="${w}" height="${h}" fill="${wall}"/><rect x="${-hw}" y="${-h}" width="${w}" height="7" fill="#000" opacity=".1"/>
    <rect x="${-hw}" y="${-h}" width="6" height="${h}" fill="${pillar}"/><rect x="${hw - 6}" y="${-h}" width="6" height="${h}" fill="${pillar}"/>
    <rect x="${-hw - 3}" y="-6" width="${w + 6}" height="7" rx="1" fill="#bba98a"/><path d="M${-hw - 3} -6h${w + 6}" stroke="#ded0b4" stroke-width="1.2"/>
    <rect x="-14" y="-48" width="28" height="42" fill="${lit ? '#ffcf7a' : '#3a2418'}"/><rect x="-14" y="-48" width="28" height="42" fill="none" stroke="${wood}" stroke-width="2"/>
    <g class="gd-wind-hang" style="animation-duration:5s"><path d="M-13 -47h26v23c-4.5 2-8.5 2-13 0c-4.5 2-8.5 2-13 0z" fill="${curtain}"/><path d="M0 -47v23" stroke="#000" stroke-width=".8" opacity=".25"/></g>
    ${mark ? txt(0, -32, mark, 10, '#fff') : ''}
    ${windows ? fenetre(-hw + 22, -46, 24, 24, wood, lit) + fenetre(hw - 22, -46, 24, 24, wood, lit) : ''}
    ${sign ? enseigne(-h + 10, sign, signBg, ink) : ''}
    ${at(0, -h + 1, toit(hw + 12, roofH, roof[0], roof[1], season === 'hiver'))}
    ${lanterne(-hw - 4, -h + 2, lit)}${lanterne(hw + 4, -h + 2, lit)}`;
}

/* ---------- Les 13 boutiques ---------- */
// Chacune : w (largeur), h (hauteur de la façade), draw(ctx) ; ctx = { season, time, lit }

const vapeur = (x, y) => `<path class="vg-steam" d="M${x} ${y}c-3-4 3-6 0-10c-3-4 3-6 0-10M${x + 6} ${y + 1}c-3-4 3-6 0-10" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/>`;
const theiere = '<ellipse cx="0" cy="0" rx="9" ry="7" fill="#c0583a"/><path d="M-4 -6.6h8l-1 -2h-6z" fill="#a8452a"/><circle cx="0" cy="-9.4" r="1.4" fill="#a8452a"/><path d="M8 -2c4 -1 6 -4 7 -7" stroke="#c0583a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-8 -3c-5 -1 -5 6 0 5" stroke="#a8452a" stroke-width="1.8" fill="none"/><path d="M-6 0h12" stroke="#ffd257" stroke-width="1"/>';
const bol = (k = 1) => at(0, 0, '<path d="M-10 -6h20c0 7-4 10-10 10s-10-3-10-10z" fill="#fff"/><path d="M-10 -6h20" stroke="#2f6fb3" stroke-width="1.6"/><path d="M-7 -1h14" stroke="#2f6fb3" stroke-width=".8"/><path d="M-7 -6c2-2 4 1 6-1s4 1 6-1" stroke="#f0c050" stroke-width="1.4" fill="none"/><path d="M2 -14l10 6M4 -15l10 6" stroke="#8a5a2a" stroke-width="1"/>', k);
const etal = (x, fruits) => at(x, 0, `<rect x="-14" y="-12" width="28" height="12" fill="#c98a4a"/><path d="M-14 -6h28M-7 -12v12M7 -12v12" stroke="#8a5a2a" stroke-width=".8"/>${fruits}`);
const fruits = (c, r = 3.2) => [-9, -3, 3, 9, -6, 0, 6].map((x, i) => `<circle cx="${x}" cy="${i < 4 ? -14 : -19}" r="${r}" fill="${c}"/>`).join('');

// Étal du marché de nuit : bâche rayée, ampoules, enseigne, le marchand derrière le comptoir et ses marchandises dessus
function stall({ cloth, sign, signBg = '#24354f', ink = '#ffd257', who, goods }) {
  const w = 96, h = 76, hw = w / 2;
  return { w, h, night: true, draw: ({ season, lit }) => `<ellipse cx="0" cy="3" rx="${hw + 10}" ry="4" fill="url(#gv-ombre)"/>
    <path d="M${-hw + 4} 0v-64M${hw - 4} 0v-64" stroke="#6e4020" stroke-width="3"/>
    ${at(0, -24, keeper(...who))}
    <rect x="${-hw}" y="-24" width="${w}" height="24" fill="#a8703f"/><path d="M${-hw} -12h${w}" stroke="#8a5a2a" stroke-width="1"/><rect x="${-hw - 2}" y="-27" width="${w + 4}" height="4" rx="1" fill="#c98a4a"/>
    ${goods}
    <path d="M${-hw - 6} -64h${w + 12}l-8 -12h${-(w - 4)}z" fill="${cloth[0]}"/>${[...Array(7)].map((_, i) => `<path d="M${-hw - 6 + (i * 2 + 1) * (w + 12) / 14} -64l${(i - 3) * -1.2} -12h${(w - 4) / 14}l${(i - 3) * 1.2} 12z" fill="${cloth[1]}"/>`).join('')}
    <path d="M${-hw - 6} -64${[...Array(8)].map(() => `q${(w + 12) / 16} 6 ${(w + 12) / 8} 0`).join('')}" fill="${cloth[0]}"/>
    ${[...Array(9)].map((_, i) => `<circle${lit ? ` class="gd-star" style="--delay:-${i * 0.4}s"` : ''} cx="${-hw + i * w / 8}" cy="-58" r="1.6" fill="${lit ? '#fff2a8' : '#f3ead0'}"/>`).join('')}
    ${enseigne(-94, sign, signBg, ink, 11)}${season === 'hiver' ? `<path d="M${-hw + 2} -76h${w - 4}" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` : ''}
    ${lanterne(-hw - 4, -h + 2, lit)}${lanterne(hw + 4, -h + 2, lit)}` };
}

// Lanternes (haut du cordon) des boutiques qui ne suivent pas la façade commune : deux aux coins du toit
const LANTERNS = { jiudian: [[-64, -70], [64, -70], [-22, -52], [22, -52]], simiao: [[-70, -74], [70, -74]], yinhang: [], huochezhan: [] };

const SHOPS_ART = {
  chaguan: { w: 104, h: 92, draw: c => `${facade({ w: 104, h: 92, wall: '#fff6e6', pillar: '#8a4b2a', roof: ['#2a8f86', '#155c57'], sign: '茶馆', curtain: '#3f9a5a', mark: '茶' }, c)}
    <path d="M58 -78h14M70 -78v8" stroke="#8a4b2a" stroke-width="2"/><g>${at(70, -58, theiere, 1.1)}${vent(70, -70, 7)}</g>${at(-58, 0, '<path d="M-6 0h12l-2 -9h-8z" fill="#c0583a"/><path d="M-2 -9c-3-14 -1-22 1-28M1 -9c2-12 5-18 8-22M-1 -9c-6-8 -9-14 -10-20" stroke="#3f9a4c" stroke-width="1.6" fill="none"/><path d="M-1 -30l-4-3M8 -28l4-2M-10 -27l-3 1" stroke="#6cc455" stroke-width="2.4" stroke-linecap="round"/>')}` },
  mianguan: { w: 100, h: 86, draw: c => `${facade({ w: 100, h: 86, roof: ['#5d6b80', '#3c475a'], sign: '面馆', curtain: '#d33a2c', mark: '面' }, c)}
    ${at(-60, -2, `<rect x="-12" y="-14" width="24" height="14" fill="#a8703f"/><path d="M-12 -14h24" stroke="#6e4020" stroke-width="1.4"/>${at(0, -14, bol())}${vapeur(-3, -26)}`)}` },
  jiaozi: { w: 100, h: 84, draw: c => `${facade({ w: 100, h: 84, wall: '#fffaf0', roof: ['#5d6b80', '#3c475a'], sign: '饺子馆', curtain: '#2f7fc1', mark: '饺' }, c)}
    ${at(60, -2, `<rect x="-12" y="-12" width="24" height="12" fill="#a8703f"/>${[0, 1, 2].map(i => `<rect x="-10" y="${-20 - i * 7}" width="20" height="7" rx="2" fill="${i % 2 ? '#e8c98a' : '#d9b46a'}"/><path d="M-10 ${-16.5 - i * 7}h20" stroke="#b08a4a" stroke-width=".7"/>`).join('')}<path d="M-11 -35c4-4 18-4 22 0z" fill="#e8c98a"/>${vapeur(-3, -36)}`)}` },
  shuiguo: { w: 102, h: 80, draw: c => `${facade({ w: 102, h: 80, wall: '#fff3d6', pillar: '#e07a2e', roof: ['#e8913a', '#b8652a'], sign: '水果店', signBg: '#e8322c', ink: '#fff', curtain: '#ff9a2e', mark: '果', windows: false }, c)}
    <path d="M-51 -58h102l6 12h-114z" fill="#fff"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${-51 + i * 12.75} -58h6.4l${i < 4 ? -1.6 : 1.6} 12h-6.4z" fill="#e8322c"/>`).join('')}<path d="M-57 -46c4 4 8 4 12 0c4 4 8 4 12 0c4 4 8 4 12 0c4 4 8 4 12 0c4 4 8 4 12 0c4 4 8 4 12 0c4 4 8 4 12 0c4 4 8 4 12 0c4 4 8 4 12 0" fill="#fff" stroke="#e8322c" stroke-width="1"/>
    ${etal(-33, fruits('#ff8a1f'))}${etal(33, fruits('#e8322c'))}${at(-58, 0, '<ellipse cx="0" cy="-7" rx="9" ry="7" fill="#3f9a4c"/><path d="M-8 -7c4-3 12-3 16 0M-7 -3c4-2 10-2 14 0M-6 -11c4-2 8-2 12 0" stroke="#2a6e36" stroke-width="1.2" fill="none"/>')}${at(58, 0, '<path d="M-8 -2c2-8 10-12 16-12c-2 4-8 10-16 12z" fill="#ffd83a"/><path d="M-6 -1c3-6 9-9 14-10" stroke="#e8b828" stroke-width="1" fill="none"/>')}` },
  naicha: { w: 96, h: 90, draw: c => `${facade({ w: 96, h: 90, wall: '#ffe0ea', pillar: '#ff7ab0', roof: ['#ff9cc2', '#e0609a'], sign: '奶茶店', signBg: '#fff', ink: '#e0407a', curtain: '#ff9cc2', mark: '奶', wood: '#e0609a' }, c)}
    ${at(-62, 0, '<path d="M-9 -38h18l-3 38h-12z" fill="#fff" opacity=".9"/><path d="M-8.4 -30h16.8l-2.4 30h-12z" fill="#d9a066"/>' + [[-3, -4], [2, -3], [-1, -8], [4, -9], [-4, -11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#3a2418"/>`).join('') + '<ellipse cx="0" cy="-38" rx="10" ry="2.4" fill="#ffb3d0"/><path d="M2 -38l5 -14" stroke="#e0407a" stroke-width="2.4" stroke-linecap="round"/>', 1.05)}` },
  shudian: { w: 100, h: 96, draw: c => `${facade({ w: 100, h: 96, wall: '#f3dcb4', pillar: '#7a4a2a', roof: ['#2a8f86', '#155c57'], sign: '书店', curtain: '#6a4aa0', mark: '书', windows: false, wood: '#7a4a2a' }, c)}
    ${[-28, 28].map(x => `<rect x="${x - 13}" y="-48" width="26" height="28" fill="#6e4020"/>${[0, 1, 2].map(r => [0, 1, 2, 3, 4].map(i => `<rect x="${x - 11 + i * 4.4}" y="${-46 + r * 9}" width="3.6" height="7.4" fill="${['#e8322c', '#2f7fc1', '#f2b632', '#3f9a4c', '#8a5ac9'][(i + r * 2) % 5]}"/>`).join('')).join('')}`).join('')}
    ${at(62, 0, '<rect x="-9" y="-6" width="18" height="6" fill="#2f7fc1"/><rect x="-8" y="-11" width="16" height="5" fill="#e8322c"/><rect x="-9" y="-16" width="18" height="5" fill="#3f9a4c"/><path d="M-9 -16c3-3 6-3 9 0c3-3 6-3 9 0v-2c-3-3-6-3-9 0c-3-3-6-3-9 0z" fill="#fff"/>')}` },
  yaodian: { w: 98, h: 90, draw: c => `${facade({ w: 98, h: 90, wall: '#f4fbf6', pillar: '#2f8a5a', roof: ['#3f7a5a', '#24553c'], sign: '药店', signBg: '#2f8a5a', ink: '#fff', curtain: '#e8f4ee', mark: '', wood: '#2f8a5a' }, c)}
    ${txt(0, -32, '药', 10, '#2f8a5a')}<path d="M49 -70h12" stroke="#5a6b7a" stroke-width="1.6"/><g>${at(64, -62, '<rect x="-8" y="-8" width="16" height="16" rx="2" fill="#fff" stroke="#2f8a5a" stroke-width="1.2"/><path d="M-2.4 -6h4.8v3.6h3.6v4.8h-3.6v3.6h-4.8v-3.6h-3.6v-4.8h3.6z" fill="#3fbf6a"/>')}${vent(64, -70, 6)}</g>
    <g>${at(-60, -54, '<path d="M0 -12v4" stroke="#7a3a2a" stroke-width="1"/><circle cx="0" cy="-5" r="3.4" fill="#e0a83a"/><ellipse cx="0" cy="3" rx="5.4" ry="6" fill="#e0a83a"/><path d="M-3.4 -3h6.8" stroke="#e8322c" stroke-width="1.4"/><path d="M0 -3l-3 5M0 -3l3 5" stroke="#e8322c" stroke-width=".8"/>')}${vent(-60, -66, 9)}</g>` },
  youju: { w: 100, h: 84, draw: c => `${facade({ w: 100, h: 84, wall: '#43ad68', pillar: '#2a7a46', roof: ['#2f6a48', '#1f4a32'], sign: '邮局', signBg: '#ffd83a', ink: '#1f6a3a', curtain: '#ffd83a', mark: '', wood: '#2a7a46' }, c)}
    ${txt(0, -32, '邮', 10, '#1f6a3a')}${at(62, 0, '<rect x="-8" y="-30" width="16" height="30" rx="2" fill="#2f9a5a"/><path d="M-8 -26a8 6 0 0 1 16 0z" fill="#2a7a46"/><rect x="-5" y="-20" width="10" height="2" fill="#1f4a32"/><rect x="-8" y="-14" width="16" height="3" fill="#ffd83a"/><rect x="-2" y="0" width="4" height="0"/>')}` },
  yinhang: { w: 112, h: 96, draw: ({ season, lit }) => `<ellipse cx="0" cy="3" rx="66" ry="4" fill="url(#gv-ombre)"/>
    <rect x="-56" y="-86" width="112" height="86" fill="#efe6d2"/><rect x="-60" y="-8" width="120" height="8" fill="#c9bea8"/><rect x="-64" y="-3" width="128" height="4" fill="#b8ad96"/>
    ${[-44, -20, 20, 44].map(x => `<rect x="${x - 5}" y="-78" width="10" height="70" fill="#fbf7ee"/><rect x="${x - 6.5}" y="-80" width="13" height="4" fill="#d8ceb8"/><rect x="${x - 6.5}" y="-12" width="13" height="4" fill="#d8ceb8"/><path d="M${x - 2} -76v66M${x + 2} -76v66" stroke="#e2dacb" stroke-width="1"/>`).join('')}
    <rect x="-12" y="-52" width="24" height="44" rx="1" fill="${lit ? '#ffcf7a' : '#5a4630'}"/><path d="M0 -52v44" stroke="#c9a54a" stroke-width="1.4"/><circle cx="-3" cy="-30" r="1.2" fill="#ffd257"/><circle cx="3" cy="-30" r="1.2" fill="#ffd257"/>
    <path d="M-62 -86h124l-6 -8h-112z" fill="#d8ceb8"/><path d="M-50 -94h100l-50 -16z" fill="#e9dfca" stroke="#c9bea8" stroke-width="1.5"/>
    ${enseigne(-74, '银行', '#c7302a', '#ffd257', 10)}
    ${at(0, -110, '<g class="gd-float"><path d="M-10 0c0-4 4-6 10-6s10 2 10 6c-3 2-17 2-20 0z" fill="url(#gv-or)"/><ellipse cx="0" cy="-5" rx="5" ry="3.6" fill="#ffd257"/><path d="M-10 0c-2-2-2-5 0-6M10 0c2-2 2-5 0-6" stroke="#e9a92c" stroke-width="1.6" fill="none"/></g>', 1.2)}
    ${season === 'hiver' ? '<path d="M-58 -96h116" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' : ''}` },
  jiudian: { w: 116, h: 140, draw: ({ season, lit }) => {
    const snow = season === 'hiver';
    return `<ellipse cx="0" cy="3" rx="70" ry="4" fill="url(#gv-ombre)"/>
    <rect x="-52" y="-136" width="104" height="66" fill="#fff6e6"/><rect x="-58" y="-70" width="116" height="70" fill="#fff6e6"/>
    ${[-58, 52].map(x => `<rect x="${x}" y="-70" width="6" height="70" fill="#c7302a"/>`).join('')}${[-52, 46].map(x => `<rect x="${x}" y="-136" width="6" height="66" fill="#c7302a"/>`).join('')}
    ${[-30, 0, 30].map(x => fenetre(x, -124, 18, 22, '#8a4b2a', lit) + `<rect x="${x - 12}" y="-100" width="24" height="3" fill="#8a4b2a"/><path d="M${x - 11} -100v-6M${x - 5} -100v-6M${x + 1} -100v-6M${x + 7} -100v-6M${x - 12} -106h24" stroke="#8a4b2a" stroke-width="1"/>`).join('')}
    ${at(0, -70, toit(64, 10, '#c7302a', '#8f1f1a', snow))}
    ${enseigne(-66, '酒店', '#c7302a', '#ffd257', 11)}
    <rect x="-16" y="-48" width="32" height="42" fill="${lit ? '#ffcf7a' : '#3a2418'}"/><path d="M0 -48v42" stroke="#c9a54a" stroke-width="1.4"/><rect x="-16" y="-48" width="32" height="42" fill="none" stroke="#8a4b2a" stroke-width="2"/>
    ${fenetre(-38, -46, 22, 24, '#8a4b2a', lit)}${fenetre(38, -46, 22, 24, '#8a4b2a', lit)}
    <rect x="-61" y="-6" width="122" height="7" rx="1" fill="#bba98a"/>
    ${at(0, -135, toit(60, 26, '#c7302a', '#8f1f1a', snow))}
    ${LANTERNS.jiudian.map(([x, y]) => lanterne(x, y, lit)).join('')}`;
  } },
  huochezhan: { w: 124, h: 100, draw: ({ season, lit }) => `<ellipse cx="0" cy="3" rx="72" ry="4" fill="url(#gv-ombre)"/>
    <rect x="-62" y="-80" width="124" height="80" fill="#f2e6d0"/><rect x="-62" y="-80" width="124" height="8" fill="#d8c7a8"/>
    <rect x="-18" y="-118" width="36" height="40" fill="#e9dcc2"/><path d="M-22 -118h44l-22 -12z" fill="#4a5d7c"/>
    <circle cx="0" cy="-100" r="11" fill="#fff" stroke="#4a5d7c" stroke-width="2"/><path class="vg-min" d="M0 -100v-7" stroke="#2b2b2b" stroke-width="1.4" stroke-linecap="round"/><path class="vg-heure" d="M0 -100l5 3" stroke="#2b2b2b" stroke-width="1.4" stroke-linecap="round"/>
    ${txt(0, -64, '火车站', 14, '#c7302a', 'font-weight="700"')}
    ${[-38, 0, 38].map(x => `<path d="M${x - 13} -6v-30a13 13 0 0 1 26 0v30z" fill="${lit ? '#ffcf7a' : '#5a7088'}"/><path d="M${x - 13} -6v-30a13 13 0 0 1 26 0v30" fill="none" stroke="#d8c7a8" stroke-width="2.4"/><path d="M${x} -49v43" stroke="#d8c7a8" stroke-width="1"/>`).join('')}
    <rect x="-65" y="-6" width="130" height="7" rx="1" fill="#bba98a"/>
    ${season === 'hiver' ? '<path d="M-60 -80h120M-20 -118h40" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' : ''}` },
  jiulou: { w: 108, h: 94, draw: c => `${facade({ w: 108, h: 94, wall: '#fff3e0', roof: ['#c7302a', '#8f1f1a'], sign: '酒楼', signBg: '#c7302a', curtain: '#e8a33a', mark: '菜' }, c)}
    ${at(-60, 0, '<path d="M-8 0l3 -24M8 0l-3 -24" stroke="#6e4020" stroke-width="1.6"/><rect x="-11" y="-40" width="22" height="20" rx="1.5" fill="#2b2b2b" stroke="#a8703f" stroke-width="1.4"/><path d="M-7 -35h14M-7 -30h10M-7 -25h12" stroke="#f3ead0" stroke-width="1.2"/>')}` },
  simiao: { w: 116, h: 100, draw: ({ season, lit }) => {
    const snow = season === 'hiver';
    return `<ellipse cx="0" cy="3" rx="70" ry="4" fill="url(#gv-ombre)"/>
    <rect x="-58" y="-74" width="116" height="74" fill="#c7302a"/><rect x="-58" y="-74" width="116" height="7" fill="#000" opacity=".12"/>
    <path d="M-20 -6v-40a20 20 0 0 1 40 0v40z" fill="${lit ? '#ffcf7a' : '#7a1a16'}"/><path d="M-20 -6v-40a20 20 0 0 1 40 0v40" fill="none" stroke="#ffcf3a" stroke-width="2"/>
    <path d="M0 -66v60" stroke="#a8221c" stroke-width="1.4"/>${[-12, -6, 6, 12].flatMap(x => [-40, -30, -20].map(y => `<circle cx="${x}" cy="${y}" r="1.4" fill="#ffcf3a"/>`)).join('')}
    ${[-42, 42].map(x => `<circle cx="${x}" cy="-40" r="9" fill="#ffd98a" stroke="#ffcf3a" stroke-width="2"/><path d="M${x - 9} -40h18M${x} -49v18" stroke="#c7302a" stroke-width="1.4"/>`).join('')}
    <path d="M-64 -6h128v6h-128z" fill="#bba98a"/><path d="M-30 0h60v-3h-60z" fill="#d8c7a8"/>
    ${at(0, -73, toit(68, 14, '#f2b632', '#c98a1e', snow))}
    <rect x="-44" y="-100" width="88" height="20" fill="#c7302a"/>${enseigne(-98, '寺庙', '#24354f', '#ffd257', 10)}
    ${at(0, -99, toit(54, 24, '#f2b632', '#c98a1e', snow))}
    <path d="M0 -122v-6" stroke="#f2b632" stroke-width="2"/><circle cx="0" cy="-130" r="2.4" fill="#ffd257"/>
    ${LANTERNS.simiao.map(([x, y]) => lanterne(x, y, lit)).join('')}`;
  } },
  // Marché de nuit (夜市) : des étals, le marchand derrière son comptoir
  kaochuan: stall({ cloth: ['#c7302a', '#ffd257'], sign: '烤串', who: ['ours', '#2b2b2b'], goods: `<rect x="-30" y="-30" width="44" height="5" fill="#3a3a3a"/>${[-26, -19, -12, -5, 2, 9].map(x => `<path d="M${x} -31l3 -10" stroke="#c9a46a" stroke-width=".8"/><circle cx="${x + 1}" cy="-34" r="2" fill="#a8452a"/><circle cx="${x + 2}" cy="-38" r="2" fill="#c0583a"/>`).join('')}<path class="vg-steam" d="M-10 -44c-3-4 3-6 0-10" stroke="#ddd" stroke-width="1.4" fill="none"/>${at(28, -26, '<ellipse cx="0" cy="-4" rx="4" ry="6" fill="#ffd83a"/><path d="M-3 -6h6M-3 -3h6" stroke="#e0b020" stroke-width=".6"/>')}` }),
  choudoufu: stall({ cloth: ['#2f7fc1', '#fff'], sign: '臭豆腐', signBg: '#fff', ink: '#2f6fb3', who: ['cochon', '#e8913a'], goods: `<rect x="-32" y="-34" width="30" height="8" rx="2" fill="#9a9a9a"/>${[-29, -22, -15, -8].map(x => `<rect x="${x}" y="-39" width="5" height="5" rx="1" fill="#c98a3a"/>`).join('')}<path class="vg-steam" d="M-18 -42c-3-4 3-6 0-10" stroke="#cfe" stroke-width="1.4" fill="none"/>${[8, 18, 28].map(x => `<ellipse cx="${x}" cy="-29" rx="3.6" ry="3" fill="#a8703f"/><path d="M${x - 2} -30q2 -1 4 0" stroke="#6e4020" stroke-width=".6" fill="none"/>`).join('')}` }),
  tanghulu: stall({ cloth: ['#e0407a', '#fff'], sign: '糖葫芦', signBg: '#fff', ink: '#c7302a', who: ['lapin', '#e8322c'], goods: `${at(-26, 0, `<rect x="-5" y="-58" width="10" height="32" rx="4" fill="#f3d2a8"/>${[-12, -7, 7, 12].map((x, i) => `<path d="M0 -52l${x} ${-12 - (i % 2) * 6}" stroke="#c9a46a" stroke-width=".9"/>${[0.55, 0.8, 1.05].map(t => `<circle cx="${f(x * t)}" cy="${f(-52 - (12 + (i % 2) * 6) * t)}" r="2.4" fill="#e8322c"/>`).join('')}`).join('')}`)}${at(26, -26, '<path d="M0 0v-14" stroke="#c9a46a" stroke-width=".8"/><circle cx="0" cy="-18" r="6" fill="#ffd6ec"/><circle cx="2" cy="-20" r="4" fill="#fff0f8"/>')}` }),
  jianbing: stall({ cloth: ['#3f9a5a', '#ffd257'], sign: '煎饼', who: ['chien', '#ffd257'], goods: `<ellipse cx="-12" cy="-28" rx="18" ry="3.6" fill="#3a3a3a"/><ellipse cx="-12" cy="-29" rx="14" ry="2.6" fill="#f0c060"/><circle cx="-16" cy="-29.4" r="2.4" fill="#fff"/><circle cx="-16" cy="-29.4" r="1" fill="#ffb020"/><path d="M-6 -30l2 -.6M-10 -28.6l2 .4" stroke="#3f9a4c" stroke-width="1"/>${vapeur(-14, -32)}${at(22, -26, '<rect x="-7" y="-6" width="14" height="6" rx="1" fill="#fff"/><rect x="-6" y="-12" width="12" height="6" rx="1" fill="#f0c060"/>')}` }),
  xiaolongxia: stall({ cloth: ['#e8913a', '#fff'], sign: '小龙虾', signBg: '#c7302a', ink: '#fff', who: ['tigre', '#c7302a', 'toque'], goods: `<path d="M-30 -30h30c0 6-6 9-15 9s-15-3-15-9z" fill="#c0583a"/>${[-24, -18, -12, -6].map((x, i) => `<path d="M${x} -31c-2 -4 2 -6 4 -3" stroke="#e8322c" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="${x + 3}" cy="${-35 - (i % 2)}" r="1.6" fill="#e8322c"/>`).join('')}${vapeur(-17, -34)}${at(20, -26, '<path d="M-6 0v-10h12v10z" fill="#5ab88a"/><path d="M-6 -6h12" stroke="#3f8a5a" stroke-width=".6"/>' + [-3, 0, 3].map(x => `<ellipse cx="${x}" cy="-12" rx="1.6" ry="3" fill="#6cc455"/>`).join(''))}` }),
  wanju: stall({ cloth: ['#6a4aa0', '#ffd257'], sign: '玩具', who: ['singe', '#6a4aa0'], goods: `<g>${at(-22, -26, '<path d="M0 0v-24" stroke="#8a5a2a" stroke-width=".8"/><path d="M0 -34l7 7l-7 7l-7 -7z" fill="#ff7ab0"/><path d="M0 -34v14M-7 -27h14" stroke="#fff" stroke-width=".6"/>')}${vent(-22, -26, 8)}</g><g>${at(-6, -26, '<path d="M0 0v-18" stroke="#ccc" stroke-width=".6"/><ellipse cx="0" cy="-23" rx="5" ry="6" fill="#2f9ae0"/><ellipse cx="-1.6" cy="-25" rx="1.4" ry="2.4" fill="#fff" opacity=".4"/>')}${vent(-6, -26, 7)}</g>${at(10, -26, '<path d="M-7 0c0 -10 14 -10 14 0z" fill="#ffd257"/><path d="M-7 0l7 -9l7 9" stroke="#e8913a" stroke-width=".6" fill="none"/><circle cx="0" cy="0" r="1.4" fill="#c7302a"/>')}${at(26, -26, '<ellipse cx="0" cy="-7" rx="6" ry="7" fill="#fff"/><path d="M-5 -9q2 -2 4 0M1 -9q2 -2 4 0" stroke="#c7302a" stroke-width="1.2" fill="none"/><path d="M-2 -3q2 1.6 4 0" stroke="#c7302a" stroke-width="1" fill="none"/><path d="M-6 -12q6 -6 12 0" stroke="#2f7fc1" stroke-width="2" fill="none"/>')}` }),
};
export const shopArt = (id, ctx) => SHOPS_ART[id].draw(ctx);
export const shopSize = id => ({ w: SHOPS_ART[id].w, h: SHOPS_ART[id].h, night: !!SHOPS_ART[id].night });
// Milieu de chaque lanterne, pour poser sa lueur la nuit
export const shopLights = id => {
  const { w, h } = SHOPS_ART[id];
  return (LANTERNS[id] || [[-w / 2 - 4, -h + 2], [w / 2 + 4, -h + 2]]).map(([x, y]) => [x, y + 9]);
};

// Brûle-parfum devant le temple, et sa fumée
export const encensoir = () => `<path d="M-9 0l2 -10h14l2 10z" fill="#8a6a3a"/><ellipse cx="0" cy="-10" rx="10" ry="2.6" fill="#a88050"/><path d="M-10 -10c0 -5 20 -5 20 0" fill="#6e5028"/>
  <path d="M-2 -14v-6M0 -14v-7M2 -14v-6" stroke="#c7302a" stroke-width=".8"/><path class="vg-steam" d="M0 -22c-3-4 3-6 0-10c-3-4 3-6 0-10" stroke="#e8e8e8" stroke-width="1.4" fill="none" opacity=".8"/>`;

/* ---------- Décorations devant une boutique : pot de fleurs, lanterne sur pied, lion de pierre ---------- */

export const DECO_ART = {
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
export const DECO_X = { pen: 6, shi: 22, deng: 38 }; // depuis le bord gauche de la façade, devant le marchand
export const DECO_LIGHT = [0, -29]; // la lanterne sur pied, pour sa lueur

/* ---------- La danse du dragon (舞龙), pour le Nouvel An et la fête des Lanternes ---------- */

export function dragon() {
  const pts = [...Array(10)].map((_, i) => [-14 - i * 16, f(-30 - Math.sin(i * 0.9) * 7)]);
  const line = `M0 -32${pts.map(([x, y]) => `L${x} ${y}`).join('')}`;
  return `${pts.filter((_, i) => i % 2 === 0).map(([x, y]) => `<path d="M${x} ${y}V-8" stroke="#8a5a2a" stroke-width="1.4"/><path d="M${x - 3} 0l3 -9l3 9" stroke="#2b2b2b" stroke-width="2.2" fill="none" stroke-linecap="round"/><rect x="${x - 3}" y="-14" width="6" height="7" rx="2" fill="#ffd257"/>`).join('')}
    <path d="${line}" stroke="#e8322c" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${line}" stroke="#ffd257" stroke-width="3" stroke-dasharray="2 5" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -3)"/>
    <path d="${line}" stroke="#ff9a2e" stroke-width="2.4" fill="none" transform="translate(0 4)"/>
    ${at(pts[9][0], pts[9][1], '<path d="M-2 0l-12 -8l4 8l-4 8z" fill="#ffd257"/>')}
    <path d="M0 -32V-8" stroke="#8a5a2a" stroke-width="1.4"/><path d="M-3 0l3 -9l3 9" stroke="#2b2b2b" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    ${at(4, -34, `<path d="M-8 -6c4 -6 14 -7 20 -2l6 4l-4 3l-8 1c-6 3-13 2-15 -2z" fill="#e8322c"/><path d="M4 2l12 -1l-2 4l-10 1z" fill="#c7302a"/><path d="M5 1l10 -.6" stroke="#fff" stroke-width="1" stroke-dasharray="1.4 1.4"/>
      <path d="M-4 -8l-4 -8M0 -9l1 -9" stroke="#ffd257" stroke-width="2" stroke-linecap="round"/><circle cx="4" cy="-4" r="2.8" fill="#fff"/><circle cx="5" cy="-4" r="1.4" fill="#2b2b2b"/>
      <path d="M14 -2c4 2 8 0 10 -4M12 3c4 3 9 3 12 0" stroke="#ffd257" stroke-width=".9" fill="none"/><path d="M-8 -2c-3 2-5 6-4 9" stroke="#ffd257" stroke-width="2" fill="none" stroke-linecap="round"/>`)}
    ${at(46, -8, '<path d="M0 8v-22" stroke="#8a5a2a" stroke-width="1.4"/><circle cx="0" cy="-18" r="5" fill="#ffd257"/><circle cx="-1.4" cy="-19.4" r="1.6" fill="#fff" opacity=".6"/><path d="M-3 16l3 -9l3 9" stroke="#2b2b2b" stroke-width="2.2" fill="none" stroke-linecap="round"/>')}`;
}

/* ---------- Un terrain à bâtir : palissade, tas de briques et panneau avec le nom de la future boutique ---------- */

export function lot(hzName, ready) {
  return `<ellipse cx="0" cy="3" rx="58" ry="4" fill="url(#gv-ombre)"/><path d="M-52 0h104v-6h-104z" fill="#cdb48a"/>
    ${[-50, -38, -26, 26, 38, 50].map(x => `<path d="M${x} 0v-18" stroke="#c9a46a" stroke-width="3.4" stroke-linecap="round"/>`).join('')}<path d="M-52 -12h30M22 -12h30" stroke="#a8803a" stroke-width="1.6"/>
    ${at(-34, 0, '<rect x="-8" y="-5" width="8" height="5" fill="#c96a4a"/><rect x="0" y="-5" width="8" height="5" fill="#b85a3a"/><rect x="-4" y="-10" width="8" height="5" fill="#d97a5a"/>')}
    <path d="M0 0v-34" stroke="#8a5a2a" stroke-width="3"/><rect x="${-hzName.length * 7 - 6}" y="-56" width="${hzName.length * 14 + 12}" height="22" rx="2" fill="${ready ? '#ffe9a0' : '#f3e6cc'}" stroke="#8a5a2a" stroke-width="1.6"/>
    ${txt(0, -40, hzName, 13, ready ? '#c7302a' : '#8a7a62', 'font-weight="700"')}
    ${ready ? '<g class="vg-ready"><circle cx="0" cy="-70" r="8" fill="#ffd257" stroke="#e9a92c" stroke-width="1.4"/><path d="M0 -74v8M-4 -70h8" stroke="#c7302a" stroke-width="2" stroke-linecap="round"/></g>' : ''}`;
}

/* ---------- Les marchands : 12 animaux en tablier ---------- */

const yeux = (dy = 0, r = 1.6, gap = 3.6) => `<circle cx="${-gap}" cy="${dy}" r="${r}" fill="#2b2b2b"/><circle cx="${gap}" cy="${dy}" r="${r}" fill="#2b2b2b"/><circle cx="${-gap + 0.5}" cy="${dy - 0.6}" r=".55" fill="#fff"/><circle cx="${gap + 0.5}" cy="${dy - 0.6}" r=".55" fill="#fff"/>`;
const joues = (dy = 3.4, gap = 6.4) => `<circle cx="${-gap}" cy="${dy}" r="1.7" fill="#ff8fa8" opacity=".55"/><circle cx="${gap}" cy="${dy}" r="1.7" fill="#ff8fa8" opacity=".55"/>`;
const sourire = (dy = 5.6) => `<path d="M-2 ${dy}q2 1.6 4 0" stroke="#2b2b2b" stroke-width=".8" fill="none" stroke-linecap="round"/>`;
const sym = s => s + `<g transform="scale(-1 1)">${s}</g>`;

const HEADS = {
  chat: ['#f2a04a', `${sym('<path d="M-9 -3l1 -11l7 6z" fill="#f2a04a"/><path d="M-7.6 -5l.8 -6l3.8 3.4z" fill="#ffb3c4"/>')}<circle r="10" fill="#f2a04a"/><path d="M-3 -9.6v4M0 -10v5M3 -9.6v4" stroke="#c96f1e" stroke-width="1.2" stroke-linecap="round"/>
    <ellipse cx="0" cy="4" rx="5.4" ry="3.8" fill="#fff"/>${yeux(-1)}<path d="M-1.2 2.4h2.4l-1.2 1.4z" fill="#ff7a9a"/>${sourire()}${sym('<path d="M-4 4h-8M-4 5.4l-7 2" stroke="#c96f1e" stroke-width=".5"/>')}`],
  chien: ['#d9a066', `<circle r="10" fill="#d9a066"/>${sym('<ellipse cx="-9.6" cy="-1" rx="3.6" ry="7" fill="#8a5a30" transform="rotate(18 -9.6 -1)"/>')}<ellipse cx="0" cy="4.4" rx="6.4" ry="4.6" fill="#f6e2c4"/>
    ${yeux(-2)}<ellipse cx="0" cy="2.4" rx="2" ry="1.4" fill="#2b2b2b"/>${sourire(6)}<path d="M-1 6.6q1 3 2 0" fill="#ff7a9a"/>`],
  lapin: ['#ffffff', `${sym('<ellipse cx="-4" cy="-15" rx="3.4" ry="9.4" fill="#fff" stroke="#e6e0e8" stroke-width=".6"/><ellipse cx="-4" cy="-15" rx="1.6" ry="7" fill="#ffc2d4"/>')}<circle r="10" fill="#fff" stroke="#e6e0e8" stroke-width=".6"/>
    ${yeux(-1)}${joues()}<path d="M-1.2 2.4h2.4l-1.2 1.4z" fill="#ff7a9a"/><rect x="-1.6" y="4.4" width="3.2" height="2.6" rx=".6" fill="#fff" stroke="#ccc" stroke-width=".5"/>`],
  singe: ['#9a6a3a', `${sym('<circle cx="-10.4" cy="0" r="3.6" fill="#f3d2a8" stroke="#9a6a3a" stroke-width="1.6"/>')}<circle r="10" fill="#9a6a3a"/><path d="M0 -4c-3-4 -9-3 -8 3c-2 5 3 10 8 10s10-5 8-10c1-6 -5-7 -8-3z" fill="#f3d2a8"/>
    ${yeux(-1, 1.5, 3.2)}<path d="M-1 3h2" stroke="#7a4a2a" stroke-width="1" stroke-linecap="round"/>${sourire(6)}`],
  canard: ['#ffd83a', `<circle r="10" fill="#ffd83a"/><path d="M-1 -10c-2-4 1-6 3-4c0-3 4-2 3 1" fill="#ffd83a" stroke="#f0b820" stroke-width=".6"/>${yeux(-2, 1.6, 4)}
    <ellipse cx="0" cy="3.6" rx="6.4" ry="2.6" fill="#ff9a2e"/><path d="M-5 3.8h10" stroke="#e07a1e" stroke-width=".7"/>${joues(1.6, 7)}`],
  hibou: ['#a87850', `${sym('<path d="M-9 -5l-2 -9l6 5z" fill="#8a5a30"/>')}<circle r="10" fill="#a87850"/><circle cx="-4.2" cy="-.6" r="4.6" fill="#f3e1c2"/><circle cx="4.2" cy="-.6" r="4.6" fill="#f3e1c2"/>
    <circle cx="-4.2" cy="-.6" r="2.4" fill="#ffd257"/><circle cx="4.2" cy="-.6" r="2.4" fill="#ffd257"/>${yeux(-.6, 1.3, 4.2)}<circle cx="-4.2" cy="-.6" r="4.6" fill="none" stroke="#3a2418" stroke-width=".9"/><circle cx="4.2" cy="-.6" r="4.6" fill="none" stroke="#3a2418" stroke-width=".9"/><path d="M-.4 -1h.8" stroke="#3a2418" stroke-width=".9"/>
    <path d="M-1.6 3l1.6 3l1.6 -3z" fill="#e8a23a"/>`],
  chevre: ['#f4efe6', `${sym('<path d="M-6 -8c-4 -4 -9 -4 -10 0c3 -1 6 0 7 3z" fill="#c9a777"/><ellipse cx="-11" cy="-1" rx="4" ry="1.8" fill="#f4efe6" stroke="#ddd3c2" stroke-width=".6" transform="rotate(-15 -11 -1)"/>')}<ellipse cx="0" cy="0" rx="8.6" ry="10" fill="#f4efe6" stroke="#ddd3c2" stroke-width=".6"/>
    ${yeux(-2, 1.5, 3.4)}<ellipse cx="0" cy="4.6" rx="3.4" ry="2.4" fill="#f9d6d0"/><path d="M-2 9c0 4 1 6 2 7c1-1 2-3 2-7z" fill="#e9e1d2"/>`],
  pigeon: ['#a9b8c8', `<circle r="9.6" fill="#a9b8c8"/>${yeux(-2, 1.4, 3.6)}<circle cx="-3.6" cy="-2" r="2.2" fill="none" stroke="#e86a3a" stroke-width=".7"/><circle cx="3.6" cy="-2" r="2.2" fill="none" stroke="#e86a3a" stroke-width=".7"/>
    <path d="M-2.4 1.6l2.4 4l2.4 -4z" fill="#e8c08a"/><path d="M-8 6c5 3 11 3 16 0" stroke="#5ab88a" stroke-width="2.4" fill="none"/><path d="M-8 7.6c5 3 11 3 16 0" stroke="#9a6ac9" stroke-width="1.4" fill="none"/>`],
  cochon: ['#ffb6c8', `${sym('<path d="M-9 -4l-1 -8l6 4z" fill="#ff9ab3"/>')}<circle r="10" fill="#ffb6c8"/>${yeux(-2.4)}${joues(2, 7)}<ellipse cx="0" cy="3.4" rx="4.4" ry="3.2" fill="#ff9ab3"/>
    <ellipse cx="-1.4" cy="3.4" rx=".8" ry="1.2" fill="#d96a8a"/><ellipse cx="1.4" cy="3.4" rx=".8" ry="1.2" fill="#d96a8a"/>`],
  ours: ['#8a5a3a', `${sym('<circle cx="-7.6" cy="-7.6" r="3.8" fill="#8a5a3a"/><circle cx="-7.6" cy="-7.6" r="2" fill="#c98a5a"/>')}<circle r="10" fill="#8a5a3a"/><ellipse cx="0" cy="4" rx="5.6" ry="4.2" fill="#e2c39a"/>
    ${yeux(-2)}<ellipse cx="0" cy="2.2" rx="1.8" ry="1.3" fill="#2b2b2b"/>${sourire(5.6)}`],
  tigre: ['#f59a2e', `${sym('<circle cx="-7.6" cy="-7.6" r="3.6" fill="#f59a2e"/><circle cx="-7.6" cy="-7.6" r="1.8" fill="#fff"/><path d="M-10 -1h-4M-10 2l-3 1" stroke="#2b2b2b" stroke-width="1.2" stroke-linecap="round"/>')}<circle r="10" fill="#f59a2e"/>
    <path d="M-3 -8.4h6M-3 -6.4h6M-3 -4.4h6M0 -8.4v4" stroke="#2b2b2b" stroke-width=".9"/><ellipse cx="0" cy="4.2" rx="5.6" ry="4" fill="#fff"/>${yeux(-1.4)}<path d="M-1.2 2.2h2.4l-1.2 1.4z" fill="#ff7a9a"/>${sourire(5.4)}`],
  panda: ['#f7f5ef', `${sym('<circle cx="-7.6" cy="-7.6" r="3.8" fill="#2b2b2b"/>')}<circle r="10" fill="#f7f5ef" stroke="#d8d2c4" stroke-width=".6"/>
    ${sym('<ellipse cx="-3.8" cy="-1.8" rx="2.6" ry="3.2" fill="#2b2b2b" transform="rotate(25 -3.8 -1.8)"/><circle cx="-3.6" cy="-2.2" r="1.1" fill="#fff"/><circle cx="-3.3" cy="-2.3" r=".6" fill="#2b2b2b"/>')}
    <ellipse cx="0" cy="2.4" rx="1.8" ry="1.3" fill="#2b2b2b"/>${sourire(5.4)}${joues(3.6, 7)}`],
  tortue: ['#7fbf5a', `<ellipse cx="0" cy="1" rx="8" ry="8.6" fill="#7fbf5a"/>${yeux(-1, 1.4, 3.2)}${joues(3, 5.4)}${sourire(4.6)}<path d="M-5 -5.4q2 -1.4 3.4 0M1.6 -5.4q2 -1.4 3.4 0" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <path d="M-2.6 7c0 4 1.4 6 2.6 7c1.2-1 2.6-3 2.6-7" fill="#fff"/>`],
};
// Ce qu'ils portent : tablier (couleur de la boutique), casquette, nœud papillon…
const HATS = {
  casquette: c => `<path d="M-10 -7c0 -7 4 -11 10 -11s10 4 10 11z" fill="${c}"/><path d="M-11 -7h22l3 2h-25z" fill="#24354f"/><circle cx="0" cy="-12" r="2" fill="#ffd257"/>`,
  groom: c => `<rect x="-6" y="-17" width="12" height="7" rx="1" fill="${c}"/><path d="M-6 -11h12" stroke="#ffd257" stroke-width="1.2"/>`,
  toque: () => '<path d="M-7 -8c-4 0-5-6-1-7c0-4 6-5 8-2c2-3 8-2 8 2c4 1 3 7-1 7z" fill="#fff" stroke="#ddd" stroke-width=".6"/>',
};
export function keeper(kind, apron = '#2f7fc1', hat = '') {
  const [fur, head] = HEADS[kind];
  const shell = kind === 'tortue';
  const body = shell
    ? '<path d="M-11 0c-1 -10 4 -18 11 -18s12 8 11 18z" fill="#5a8a3a"/><path d="M-6 -2l2 -7l4 -3l4 3l2 7M-8 -10h16M0 -16v4" stroke="#3f6a28" stroke-width="1" fill="none"/><path d="M-7 -1v-8h14v8z" fill="#f29a3a" opacity=".9"/>'
    : `<path d="M-9 0c-1 -9 1 -17 9 -17s10 8 9 17z" fill="${fur}"/><path d="M-6.4 0v-11c4 -2 8.8 -2 12.8 0v11z" fill="${apron}"/><path d="M-4 -12l-2 -5M4 -12l2 -5" stroke="${apron}" stroke-width="1.2"/><rect x="-3" y="-7" width="6" height="3.6" rx=".8" fill="#fff" opacity=".7"/>`;
  return `<ellipse cx="0" cy="1.2" rx="11" ry="2.6" fill="url(#gv-ombre)"/><g class="vg-idle" style="--delay:-${kind.length * 0.7}s">${body}
    <ellipse cx="-9.6" cy="-9" rx="2.6" ry="4.6" fill="${shell ? '#7fbf5a' : fur}" transform="rotate(20 -9.6 -9)"/><ellipse cx="9.6" cy="-9" rx="2.6" ry="4.6" fill="${shell ? '#7fbf5a' : fur}" transform="rotate(-20 9.6 -9)"/>
    ${at(0, -26, `<g class="vg-tete" style="--delay:-${kind.length * 1.1}s">${head}${hat ? HATS[hat](apron) : ''}</g>`)}</g>`;
}
