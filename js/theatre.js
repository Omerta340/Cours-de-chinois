// Le théâtre des dialogues : un décor peint plein écran, deux personnages qui se regardent, une voix pour chacun.
// Sert au jeu de rôle (js/views/role.js) et aux dialogues des unités et des histoires (scène à regarder).
import { closeSheet, esc, icon, hz, sayBtn, pinyinHTML, speakThen, speakAll, settings, load, save, sheetHooks } from './core.js';
import { HAS_VOIX } from './audio-index.js';
import { OBJETS } from './pantin.js';
import { baoFigure } from './views/tresors.js';
import { mascotte, art } from './art.js';
import { mascotteArt } from './tresors.js';
import { DIALOGUES } from './data.js';
import { dialogueById } from './views/cours.js';
import { tx } from './i18n.js';

/* ---------- La troupe : qui joue, avec quelle tenue ---------- */

const tenue = (n, c = '') => { const [x, y, l, h] = OBJETS[n]; return `<img class="th-tenue" src="art/decors/tenue-${n}${c.replace('#', '-')}.webp" alt="" style="left:${x / 0.96}%;top:${y / 0.96}%;width:${l / 0.96}%;height:${h / 0.96}%">`; };
const TROUPE = {
  lea: ['lapin'], wang: ['chien'], passant: ['cochon'], prof: ['hibou'], mamie: ['tortue', { dessous: ['carapace'] }],
  accueil: ['rat', { dessus: ['groom', '#c7302a'] }], marchand: ['ours', { tablier: ['tablier', '#3f9a5a'] }], pharmacienne: ['chevre', { tablier: ['tablier', '#eef3f1'] }],
  serveur: ['singe', { tablier: ['tablier', '#c7302a'] }], chauffeur: ['cheval', { dessus: ['casquette', '#24354f'] }], vendeuse: ['chat', { tablier: ['tablier', '#e0407a'] }],
  guichetiere: ['pigeon', { tablier: ['tablier', '#24354f'], dessus: ['casquette', '#24354f'] }],
};
const VOIX_DE = { passant: 'chauffeur' };
// La phrase dite par ce personnage : sa voix à lui si elle a été enregistrée, sinon la voix habituelle
export const voixDe = (qui, h) => { const t = `${VOIX_DE[qui] || qui}@${h}`; return HAS_VOIX.has(t) ? t : h; };

// Les décors qui ont un premier plan (table, comptoir) devant les personnages
const DEVANT = new Set('restaurant hotel hotelsoir marche pharmacie taxi vetements the gare diner salon classe bureau cafe'.split(' '));

/* ---------- La scène ---------- */

// Un membre de la troupe, avec sa tenue (sert aussi au marchand de la boutique)
export const troupier = (qui, pose) => { const [m, t = {}] = TROUPE[qui]; return `<span class="bao-3d">${mascotte(pose, Object.fromEntries(Object.entries(t).map(([k, v]) => [k, tenue(...v)])), m === mascotteArt() ? `${m}-legende` : m)}</span>`; };
const acteur = (qui, cote) => {
  const pose = `scene-${cote}`;
  // « moi » : ma mascotte et ses accessoires. Si un personnage est le même animal qu'elle, il prend sa tenue de légende
  const corps = qui === 'moi' ? baoFigure(pose) : troupier(qui, pose);
  return `<div class="th-acteur ${cote}" data-cote="${cote}"><div class="th-corps">${corps}</div></div>`;
};
let film = null; // le dialogue qu'on regarde : { lignes: [[côté, qui, [h, py, fr]]], i, pause }
let attente = 0; // l'instant de silence avant la réplique suivante
let suite = null; // ce qui vient après la réplique en cours (toucher la scène y passe tout de suite)
export const opts = { py: load('rpPy', true), fr: load('rpFr', false) };

let auRetour = null, auChoix = null; // ce que fait la page quand on ferme la scène, ou quand on change les aides
// Sans personnage à gauche, l'autre est seul au milieu, face à nous
export function ouvreTheatre({ lieu, gauche, droite, titre, sous, aide = true, sans = tx('Sans aide'), ferme = null, change = null, film: regarder = false }) {
  closeSheet(); // une fiche ouverte (unité, « Quoi de neuf ») passerait devant la scène
  auRetour = null; fermeTheatre(); auRetour = ferme; auChoix = change;
  document.body.insertAdjacentHTML('beforeend', `<section class="th${regarder ? ' th-film' : ''}${gauche ? '' : ' th-seul'}" data-lieu="${lieu}" role="dialog" aria-modal="true" aria-label="${esc(titre)}">
    <div class="th-vue" data-act="th-passe"><div class="th-cadre">
      <img class="th-plan" src="art/decors/${lieu}.webp" alt="">${gauche ? acteur(gauche, 'g') : ''}${acteur(droite, 'd')}${DEVANT.has(lieu) ? `<img class="th-plan" src="art/decors/${lieu}-devant.webp" alt="">` : ''}
    </div><div class="th-bulle" aria-live="polite" hidden></div></div>
    <header class="th-haut"><button class="ghost-x" data-act="th-ferme" aria-label="${tx('Fermer')}">${icon('back')}</button><div><b>${esc(titre)}</b><small>${sous}</small></div>
      ${aide ? ['py', 'fr'].map(k => `<button class="chip ${opts[k] ? 'on' : ''}" data-act="th-opt" data-k="${k}" aria-pressed="${opts[k]}">${k === 'py' ? tx('Pinyin') : tx('Traduction')}</button>`).join('') : `<span class="chip on">${sans}</span>`}</header>
    <div class="th-panneau"></div>
  </section>`);
  document.documentElement.classList.add('th-ouvert');
  sheetHooks.forEach(f => f());
}
const th = () => document.querySelector('.th');
export function fermeTheatre() {
  if (!th()) return;
  clearTimeout(attente); suite = film = null; speakAll([]);
  th().remove(); document.documentElement.classList.remove('th-ouvert');
  sheetHooks.forEach(f => f());
  auRetour?.();
}
export const panneau = html => { const p = th()?.querySelector('.th-panneau'); if (p) { p.innerHTML = html; p.scrollTop = 0; } };

let ligne = null; // la réplique affichée : [côté, hanzi, pinyin, français], et si sa traduction a été demandée
function bulle() {
  const b = th()?.querySelector('.th-bulle'); if (!b || !ligne) return;
  const { cote, h, py, fr, dit, aide, traduit, cache } = ligne;
  b.className = `th-bulle ${cote}`; b.hidden = false;
  if (cache) { b.innerHTML = `<div class="bubble-zh"><span class="th-ondes" aria-hidden="true">${'<i></i>'.repeat(5)}</span>${sayBtn(dit)}</div>`; return; } // écouter sans lire
  b.innerHTML = `<div class="bubble-zh"><span class="hz">${aide ? hz(h, py) : hz(h)}</span>${sayBtn(dit)}</div>${aide && opts.py ? `<div class="small">${pinyinHTML(py)}</div>` : ''}
    ${aide ? opts.fr || traduit ? `<div class="muted small">${esc(fr)}</div>` : `<button class="link small" data-act="th-traduit">${tx('Traduire')}</button>` : ''}`;
}
// Un personnage dit sa réplique, puis apres() ; gene : l'autre l'a mal compris ; parler : une autre façon de la lire, où les deux parlent ensemble (js/views/ensemble.js)
export function dit(cote, qui, [h, py, fr], apres, { gene = false, aide = true, cache = false, parler = null, muet = !parler && settings.autoplay === false } = {}) {
  const s = th(); if (!s) return;
  ligne = { cote, h, py, fr, dit: qui === 'moi' ? h : voixDe(qui, h), aide, cache }; bulle();
  s.querySelectorAll('.th-acteur').forEach(a => { a.classList.toggle('parle', !!parler || a.dataset.cote === cote); a.classList.toggle('gene', gene && a.dataset.cote === cote); });
  const fin = suite = () => { if (suite !== fin || th() !== s) return; suite = null; s.querySelectorAll('.parle').forEach(a => a.classList.remove('parle')); apres?.(); };
  if (muet) setTimeout(fin, 500 + 170 * h.length); else (parler || speakThen)(ligne.dit, fin);
}

/* ---------- Un dialogue à regarder ---------- */

// Où se passe chaque dialogue (unités de js/data.js, dialogues de js/cours.js)
export const OU = {};
for (const [lieu, ids] of Object.entries({
  hutong: 'saluer chemin hsk5-ville hsk6-fetes d-chemin d-hutong', marche: 'acheter hsk5-objets', restaurant: 'restaurant hsk4-table', vetements: 'vetements hsk3-achats hsk5-affaires', gare: 'metro hsk4-voyage hsk4-heure d-train',
  classe: 'presenter temps questions ecole hsk3-etudes hsk3-idees hsk4-caractere hsk4-diplome hsk5-courage hsk5-societe hsk6-emotions d-malade', parc: 'projets weekend hsk3-nature hsk3-saisons hsk4-actualite hsk4-decrire hsk5-forme', montagne: 'hsk4-planete hsk5-paysage hsk6-montagne',
  salon: 'famille medecin hsk3-logement hsk3-quotidien hsk3-emotions hsk4-medecin hsk4-agir hsk5-cuisine hsk5-gestes hsk6-saveurs hsk6-caractere hsk6-enquete hsk6-route hsk6-gestes d-cinema d-telephone', diner: 'hsk5-loisirs hsk5-generations hsk6-famille',
  cafe: 'decrire hsk3-relations hsk4-amis hsk4-travail hsk5-coeur hsk5-obstacles hsk5-debat hsk5-aisance hsk6-malentendu d-cafe d-appartement', the: 'hsk3-raconter hsk4-nuances hsk5-ensemble hsk5-epoques hsk5-symboles hsk6-recevoir hsk6-entreprise hsk6-chengyu d-campagne',
  bureau: 'hsk4-avis hsk5-bureau hsk6-sante hsk6-carriere hsk6-liens d-entretien d-traduction', musee: 'hsk5-culture hsk6-scene hsk6-univers d-encre', palais: 'hsk6-empire', quai: 'hsk6-decrire',
})) for (const id of ids.split(' ')) OU[id] = lieu;
const QUI = { acheter: ['marchand', 'lea'], restaurant: ['serveur', 'lea'], chemin: ['passant', 'lea'], vetements: ['vendeuse', 'lea'], metro: ['guichetiere', 'lea'], ecole: ['wang', 'prof'] };
const roles = id => QUI[id] || ['wang', 'lea']; // [A, B]
const dialogue = id => DIALOGUES[id] || dialogueById(id);
// Ses répliques, avec la voix de chacun. js/data.js : [qui, hanzi, pinyin, français] ; js/cours.js : [hanzi, pinyin, français, qui]
export const repliques = id => (dialogue(id)?.lines || []).map(l => { const [qui, ...r] = DIALOGUES[id] ? l : [l[3], ...l], a = qui === 'A'; return [a ? 'd' : 'g', roles(id)[a ? 0 : 1], r]; });
export const textesDits = id => repliques(id).map(([, qui, [h]]) => voixDe(qui, h));
// L'affiche d'un dialogue : on la touche pour voir la scène, ou pour l'écouter sans texte
export const afficheHTML = id => (OU[id] ? `<div class="th-affiches no-print"><button class="th-affiche" data-act="scene-voir" data-id="${id}" style="background-image:url(art/decors/${OU[id]}.webp)"><span class="part-ic">${icon('play')}</span><span><b>${tx('Voir la scène')}</b><small>${esc(dialogue(id).title)}</small></span></button>
    <button class="th-oreille" data-act="ecoute-lance" data-id="${id}">${art('casque')}<b>${tx('Sans texte')}</b></button></div>` : '');

function joue() {
  clearTimeout(attente);
  const f = film; if (!f) return;
  const [cote, qui, l] = f.lignes[f.i], fin = f.i === f.lignes.length - 1;
  panneau(`<div><div class="th-fil" role="progressbar" aria-valuemin="1" aria-valuemax="${f.lignes.length}" aria-valuenow="${f.i + 1}"><i style="width:${(f.i + 1) / f.lignes.length * 100}%"></i></div>
    <div class="th-boutons"><button class="ghost-x" data-act="th-saute" data-d="-1" ${f.i ? '' : 'disabled'} aria-label="${tx('Phrase précédente')}">${icon('back')}</button>
    <button class="btn" data-act="th-pause">${icon(f.pause ? 'play' : 'stop')} ${f.pause ? tx('Reprendre') : tx('Pause')}</button>
    <button class="ghost-x th-suiv" data-act="th-saute" data-d="1" ${fin ? 'disabled' : ''} aria-label="${tx('Phrase suivante')}">${icon('back')}</button></div></div>`);
  dit(cote, qui, l, () => { if (film !== f || f.pause) return; if (fin && f.sansTexte) { th().querySelector('.th-bulle').hidden = true; f.sansTexte(); } else if (fin) { f.pause = true; f.i = 0; panneau(`<div><p class="center"><b>${tx('Fin de la scène')}</b></p><div class="th-boutons"><button class="btn ghost" data-act="th-ferme">${tx('Fermer')}</button><button class="btn" data-act="th-pause">${icon('redo')} ${tx('Revoir')}</button></div></div>`); } else attente = setTimeout(() => { if (film === f && !f.pause) { f.i++; joue(); } }, 350); }, { muet: false, cache: !!f.sansTexte });
}

// Léa est à gauche, comme « moi » dans le jeu de rôle. sansTexte : rien n'est écrit, et c'est elle qui prend la suite à la fin
export function regarde(id, { sansTexte = null, ferme = null } = {}) {
  const [a, b] = roles(id), d = dialogue(id);
  ouvreTheatre({ lieu: OU[id], gauche: b, droite: a, titre: d.title, sous: d.hsk ? `HSK ${d.hsk}` : tx('Dialogue'), film: true, aide: !sansTexte, sans: tx('Sans texte'), ferme });
  film = { lignes: repliques(id), i: 0, pause: false, sansTexte }; joue();
}

export const theatreActions = {
  'scene-voir'({ dataset: { id } }) { regarde(id); },
  'th-ferme': fermeTheatre,
  'th-passe'() { if (film) return; const f = suite; if (f) { speakAll([]); f(); } },
  'th-traduit'() { if (ligne) { ligne.traduit = true; bulle(); } },
  'th-opt'(el) { const k = el.dataset.k; opts[k] = !opts[k]; save(k === 'py' ? 'rpPy' : 'rpFr', opts[k]); el.classList.toggle('on', opts[k]); el.setAttribute('aria-pressed', opts[k]); bulle(); auChoix?.(); },
  'th-pause'() { film.pause = !film.pause; if (film.pause) speakAll([]); joueOuAttend(); },
  'th-saute'(el) { film.i = Math.min(film.lignes.length - 1, Math.max(0, film.i + Number(el.dataset.d))); film.pause = false; joue(); },
};
function joueOuAttend() {
  if (!film.pause) { joue(); return; }
  clearTimeout(attente); suite = null; th()?.querySelectorAll('.parle').forEach(a => a.classList.remove('parle'));
  const b = th()?.querySelector('[data-act="th-pause"]'); if (b) b.innerHTML = `${icon('play')} ${tx('Reprendre')}`;
}
