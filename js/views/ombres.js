// Le théâtre d'ombres : on compose sa pièce (décor, deux marionnettes, répliques du cours), puis on la regarde dans le noir, chacune avec sa voix.
import { esc, hz, icon, pinyinHTML, speakAll, speakThen, load, save, rerender, openSheet, closeSheet, toast } from '../core.js';
import { scene, finesse, borne, toile, halo, CHAUD } from '../vif.js';
import { TROUPE, DECORS, PHRASES, EXEMPLES, phrase } from '../ombres.js';
import { voixDe } from '../theatre.js';
import { image } from '../paysages.js';
import { musiqueCheck } from '../musique.js';
import { reward } from '../game.js';
import { confetti, sfx } from '../fx.js';
import { tx } from '../i18n.js';

/* ---------- Les marionnettes en mouvement, dans le repère des décors : 340 × 250, le sol à 222 ---------- */

const { sin, cos, abs, round } = Math, CADRE = { corps: [-52, -112, 104, 116], tete: [-46, -76, 92, 104], bras: [-14, -10, 28, 44], main: [-34, -64, 78, 104] }, K = 0.85;
// Une pose : avance, saut, penché du corps, de la tête, épaule, coude
const REPOS = [0, 0, 0, 0, -0.5, -1.1], GESTES = { salue: [2, 0, 0.2, 0.24, -0.9, -1.5], montre: [8, 0, 0.05, -0.06, -1.35, -1.55], saute: [0, 17, 0, -0.08, -2.1, -2.5], coeur: [0, 0, -0.05, 0.15, -0.15, -2.2], colere: [14, 0, 0.1, -0.05, -1.7, -2.2] };
let jeu = { cote: '', geste: '' }, entree = { g: ['', 0], d: ['', 0] }; // qui joue ('g', 'd', 'gd' au salut) ; qui est entré, et quand

function marionnette({ g, t }, P, v, x, sens, joue, venue) {
  const e = 1 - (1 - borne((t - venue) / 1.1)) ** 3, but = joue ? GESTES[joue] : REPOS;
  but.forEach((b, i) => { v[i] += (b - v[i]) * 0.2; });
  const p = joue ? 1 : 0, c = v[2] + 0.014 * sin(t * 1.3 + x) + p * 0.03 * sin(t * 6), tete = v[3] + 0.03 * sin(t * 1.7 + x) + p * 0.07 * sin(t * 7.3), a = v[4] + 0.05 * sin(t * 1.5 + x) + p * 0.2 * sin(t * 5.2), b = v[5] + 0.06 * sin(t * 1.9 + x) + p * 0.28 * sin(t * 5.2 - 0.6);
  g.save(); g.globalAlpha = e; g.translate(x + sens * (v[0] - 120 * (1 - e)), 222 - v[1] * abs(sin(t * 6)) - 1.2 * abs(sin(t * 1.3 + x))); g.scale(sens * K * (1.25 - 0.25 * e), K * (1.25 - 0.25 * e)); g.rotate(c);
  const pose = (i, n, X, Y, r) => { g.save(); g.translate(X, Y); g.rotate(r); g.drawImage(P[i], ...CADRE[n]); g.restore(); }, X = -26 * sin(a), Y = -92 + 26 * cos(a);
  g.strokeStyle = 'rgba(52,26,12,.55)'; g.lineWidth = 1.5; g.lineCap = 'round'; for (const [x0, y0, x1] of [[-2, -98, -16], [X - 26 * sin(b), Y + 26 * cos(b), 34]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, 50); g.stroke(); } // les tiges du montreur
  pose(1, 'corps', 0, 0, 0); pose(0, 'tete', 0, -103, tete); pose(2, 'bras', 0, -92, a); pose(3, 'main', X, Y, b); g.restore();
}
scene('ombres-vives', (el, S, montre) => {
  const w = el.clientWidth, hh = el.clientHeight, Q = [el.dataset.g, el.dataset.d]; if (!w) return;
  Promise.all(Q.flatMap(q => ['tete', 'corps', 'bras', 'main'].map(n => image(`ombres/${q}-${n}`)))).then(P => {
    const k = w / 340 * finesse(), c = S.toile || toile(1, 1)[0], g = c.getContext('2d'), V = [[...REPOS], [...REPOS]]; c.width = round(w * finesse()); c.height = round(hh * finesse());
    Object.assign(S, { toile: c, g, dessine(t) {
      S.t = t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, 0, 0); g.save(); g.beginPath(); g.rect(15, 23, 310, 206); g.clip();
      halo(g, CHAUD, 170, 120, 150, 0.12 + 0.05 * sin(t * 5.1) + 0.04 * sin(t * 8.3)); // la flamme de la lampe
      ['g', 'd'].forEach((s, i) => { if (entree[s][0] !== Q[i]) entree[s] = [Q[i], t || -9]; marionnette(S, P.slice(i * 4, i * 4 + 4), V[i], i ? 244 : 96, i ? -1 : 1, jeu.cote.includes(s) && jeu.geste, entree[s][1]); }); g.restore();
    } });
    if (el.isConnected) montre();
  }).catch(() => {});
}, true);

/* ---------- Les pièces ---------- */

const MAX = 12, pieces = load('ombres', []), nom = id => TROUPE.find(q => q.id === id);
let ouvert = -1, onglet = 'decor';
const garde = () => save('ombres', pieces), piece = () => pieces[ouvert];
const sceneHTML = p => `<div class="po-scene om-scene"><img src="art/ombres/${p.decor}.webp" alt="" width="1020" height="750"><ombres-vives data-g="${p.g}" data-d="${p.d}"></ombres-vives></div>`;
const carteHTML = (p, act, i) => `<button class="po-carte om-carte" data-act="${act}" data-i="${i}"><img src="art/ombres/p-d-${p.decor}.webp" alt="" loading="lazy" width="347" height="255"><img class="om-q" src="art/ombres/p-${p.g}.webp" alt=""><img class="om-q d" src="art/ombres/p-${p.d}.webp" alt=""><span class="po-nom"><b>${esc(p.titre)}</b></span></button>`;
const listeHTML = () => `
    <p class="muted">${tx('Choisissez un décor, deux marionnettes et des phrases du cours. Elles jouent votre pièce avec leur voix.')}</p>
    <button class="btn wide" data-act="om-cree">+ ${tx('Créer une pièce')}</button>
    ${pieces.length ? `<h3 class="om-t">${tx('Vos pièces')}</h3><div class="po-liste">${pieces.map((p, i) => carteHTML(p, 'om-ouvre', i)).join('')}</div>` : ''}
    <h3 class="om-t">${tx('Pour commencer')}</h3><div class="po-liste">${EXEMPLES.map((p, i) => carteHTML(p, 'om-exemple', i)).join('')}</div>`;

const troupeHTML = s => `<h4>${s === 'g' ? tx('À gauche') : tx('À droite')}</h4><div class="om-choix">${TROUPE.map(q => `<button class="om-vig ${piece()[s] === q.id ? 'on' : ''}" data-act="om-qui" data-s="${s}" data-id="${q.id}" aria-pressed="${piece()[s] === q.id}"><img src="art/ombres/p-${q.id}.webp" alt=""><small>${q.fr}</small></button>`).join('')}</div>`;
const ONGLETS = {
  decor: [tx('Décor'), () => `<div class="om-choix om-decors">${DECORS.map(([id, l]) => `<button class="om-vig ${piece().decor === id ? 'on' : ''}" data-act="om-decor" data-id="${id}" aria-pressed="${piece().decor === id}"><img src="art/ombres/p-d-${id}.webp" alt=""><small>${l}</small></button>`).join('')}</div>`],
  troupe: [tx('Marionnettes'), () => troupeHTML('g') + troupeHTML('d')],
  texte: [tx('Répliques'), () => `${piece().l.map(([s, h], i) => { const [, py, fr] = phrase(h); return `<div class="om-ligne ${s}"><button data-act="om-dit" data-i="${i}"><span class="hz">${hz(h, py)}</span><small class="muted">${esc(fr)}</small></button><button class="ghost-x" data-act="om-ote" data-i="${i}" aria-label="${tx('Retirer')}">${icon('close')}</button></div>`; }).join('') || `<p class="muted center">${tx('Qui parle en premier ?')}</p>`}
    <div class="om-ajoute">${['g', 'd'].map(s => `<button class="btn small ghost" data-act="om-ajoute" data-s="${s}">+ ${nom(piece()[s]).fr}</button>`).join('')}</div>`],
};
const atelierHTML = p => `
    ${sceneHTML(p)}
    <div class="subnav"><div class="seg">${Object.entries(ONGLETS).map(([id, [l]]) => `<button class="${onglet === id ? 'on' : ''}" data-act="om-onglet" data-id="${id}">${l}</button>`).join('')}</div></div>
    ${ONGLETS[onglet][1]()}
    ${p.l.length ? `<button class="btn wide" data-act="om-joue">${icon('play')} ${tx('Jouer la pièce')}</button>` : ''}
    <button class="link small om-jette" data-act="om-jette">${tx('Supprimer cette pièce')}</button>`;

export function viewOmbres() {
  const p = piece();
  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="${p ? 'om-liste' : 'outil-quit'}" aria-label="${tx('Retour')}">${icon('back')}</button>
      <div>${p ? `<input class="text-input om-titre" id="om-titre" maxlength="30" value="${esc(p.titre)}" aria-label="${tx('Titre de la pièce')}" autocomplete="off" enterkeyhint="done">` : `<h2>${tx('Le théâtre d’ombres')}</h2>`}</div>
    </div>
    ${p ? atelierHTML(p) : listeHTML()}`;
}
document.addEventListener('input', e => { if (e.target.id === 'om-titre' && piece()) { piece().titre = e.target.value.trim() || tx('Ma pièce'); garde(); } });

/* ---------- La représentation, dans le noir ---------- */

const salle = () => document.querySelector('.om-salle');
function ferme() { speakAll([]); jeu = { cote: '', geste: '' }; salle()?.remove(); musiqueCheck(); }
function represente(p, sienne) {
  ferme(); entree = { g: ['', 0], d: ['', 0] };
  document.body.insertAdjacentHTML('beforeend', `<section class="om-salle" role="dialog" aria-modal="true" aria-label="${esc(p.titre)}">
    <header><button class="ghost-x" data-act="om-ferme" aria-label="${tx('Fermer')}">${icon('back')}</button><b>${esc(p.titre)}</b></header>
    ${sceneHTML(p).replace('</div>', '<i class="om-rideau"></i><i class="om-rideau d"></i></div>')}
    <div class="om-dit" aria-live="polite"></div></section>`);
  const s = salle(), D = s.querySelector('.om-dit'); musiqueCheck(); sfx('gong');
  setTimeout(() => { if (salle() !== s) return; s.classList.add('ouvert'); }, 350);
  setTimeout(() => {
    if (salle() !== s) return;
    speakAll(p.l.map(([c, h]) => voixDe(p[c], h)), i => {
      if (salle() !== s) return;
      if (i >= 0) { const [c, h] = p.l[i], [, py, fr, geste] = phrase(h); jeu = { cote: c, geste }; D.innerHTML = `<small>${nom(p[c]).fr}</small><span class="hz">${hz(h, py)}</span>${pinyinHTML(py)}<p>${esc(fr)}</p>`; return; }
      jeu = { cote: 'gd', geste: 'salue' }; confetti({ count: 50 });
      if (sienne && !load('ombresVu', false)) { save('ombresVu', true); reward('scene', { xp: 40 }); }
      D.innerHTML = `<span class="hz">${hz('谢谢大家！', 'xie4 xie5|da4 jia1!')}</span><p>${tx('Merci à tous !')}</p><button class="btn" data-act="om-encore">${icon('play')} ${tx('Rejouer')}</button>`;
      s.encore = () => represente(p, sienne); setTimeout(() => { if (salle() === s) { jeu = { cote: '', geste: '' }; s.classList.remove('ouvert'); } }, 2600);
    }, { gap: () => 650 });
  }, 1500);
}
const change = f => el => { f(piece(), el); garde(); rerender(); };
export const ombresActions = {
  'om-cree'() {
    if (pieces.length >= MAX) { toast(tx('Vous avez déjà {n} pièces : supprimez-en une pour en créer une autre.', { n: MAX })); return; }
    ouvert = pieces.push({ titre: tx('Ma pièce'), decor: 'pont', g: 'lettre', d: 'demoiselle', l: [] }) - 1; onglet = 'decor'; garde(); rerender(false); window.scrollTo(0, 0);
  },
  'om-ouvre'(el) { ouvert = Number(el.dataset.i); onglet = 'texte'; rerender(false); window.scrollTo(0, 0); },
  'om-exemple'(el) { represente(EXEMPLES[el.dataset.i]); },
  'om-liste'() { if (piece() && !piece().l.length) { pieces.splice(ouvert, 1); garde(); } ouvert = -1; rerender(false); }, // une pièce sans réplique n'est pas gardée
  'om-jette'() { if (piece().l.length && !confirm(tx('Supprimer cette pièce ?'))) return; pieces.splice(ouvert, 1); garde(); ouvert = -1; rerender(false); },
  'om-onglet'(el) { onglet = el.dataset.id; rerender(); },
  'om-decor': change((p, el) => { p.decor = el.dataset.id; }),
  'om-qui': change((p, el) => { p[el.dataset.s] = el.dataset.id; }),
  'om-ote': change((p, el) => { p.l.splice(el.dataset.i, 1); }),
  'om-dit'(el) { const [c, h] = piece().l[el.dataset.i]; jeu = { cote: c, geste: phrase(h)[3] }; speakThen(voixDe(piece()[c], h), () => { jeu = { cote: '', geste: '' }; }); },
  'om-ajoute'({ dataset: { s } }) {
    if (piece().l.length >= 20) { toast(tx('Votre pièce est complète : 20 répliques.')); return; }
    openSheet(`<h3>${nom(piece()[s]).fr}</h3>${PHRASES.map(([t, L]) => `<h4>${t}</h4>${L.map(([h, py, fr]) => `<button class="om-phrase" data-act="om-prend" data-s="${s}" data-h="${h}"><span class="hz">${hz(h, py)}</span><small class="muted">${esc(fr)}</small></button>`).join('')}`).join('')}`);
  },
  'om-prend'(el) { const { s, h } = el.dataset; piece().l.push([s, h]); garde(); closeSheet(); rerender(); ombresActions['om-dit']({ dataset: { i: piece().l.length - 1 } }); },
  'om-joue'() { represente(piece(), true); },
  'om-encore'() { salle()?.encore?.(); },
  'om-ferme': ferme,
};
