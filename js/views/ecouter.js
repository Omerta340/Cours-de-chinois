// Écouter sans lire : un dialogue joué sans aucun texte (js/theatre.js), trois questions, et le texte seulement après.
import { DIALOGUES, LESSONS } from '../data.js';
import { esc, hz, icon, load, save, state, rerender, shuffle } from '../core.js';
import { isLessonDone } from '../store.js';
import { reward, countAnswer } from '../game.js';
import { sfx } from '../fx.js';
import { baoFin } from '../bao-fin.js';
import { OU, regarde, panneau } from '../theatre.js';
import { cours, dialogueById } from './cours.js';
import { tx } from '../i18n.js';

const scores = load('ecoutes', {}); // dialogue → meilleur score sur 3

/* ---------- Les questions ---------- */

// Trois questions [question, bonne réponse, [mauvaises]] : écrites pour les dialogues de js/cours.js,
// tirées du dialogue pour ceux des unités (une phrase entendue, puis deux réponses à retrouver)
export function questionsDe(id) {
  const d = DIALOGUES[id];
  if (!d) return dialogueById(id).quiz;
  const francais = x => x.lines.map(l => l[3]), fr = francais(d), voix = d.lines.map(l => l[0]), seule = t => fr.filter(x => x === t).length === 1;
  const paires = shuffle(fr.slice(1).map((r, i) => [fr[i], r, voix[i] !== voix[i + 1]]).filter(([q, r, autre]) => autre && seule(q) && seule(r))).slice(0, 2);
  const prises = new Set(paires.flat()), entendue = shuffle(fr.filter(t => seule(t) && !prises.has(t)))[0] || paires[0][1];
  const ids = Object.keys(DIALOGUES), ici = ids.indexOf(id); // les intrus viennent des dialogues voisins, du même niveau
  const voisins = [1, 2, 3, 4].map(k => ids[ici + k] || ids[ici - k]).flatMap(k => francais(DIALOGUES[k])).filter(t => t.length > 12 && !fr.includes(t));
  return [
    [tx('Quelle phrase avez-vous entendue ?'), entendue, shuffle([...new Set(voisins)]).slice(0, 2)],
    ...paires.map(([q, r]) => [tx('Quelle est la réponse à « {phrase} » ?', { phrase: q }), r, shuffle([...new Set(fr)].filter(t => t !== q && t !== r)).slice(0, 2)]),
  ];
}

/* ---------- L'exercice, dans le théâtre ---------- */

let e = null; // { id, questions: [[question, bonne, choix]], n, justes, choisi }
function lance(id) {
  e = { id, questions: questionsDe(id).map(([q, bonne, faux]) => [q, bonne, shuffle([bonne, ...faux])]), n: 0, justes: 0, choisi: null };
  joue();
}
const ferme = () => { e = null; if (state.outil === 'ecouter' || state.runOpen) rerender(); }; // la liste, ou la séance du jour, montre le nouveau score
const joue = () => regarde(e.id, { sansTexte: questionHTML, ferme });

function questionHTML() {
  if (!e) return;
  if (e.n === e.questions.length) { finHTML(); return; }
  const [q, bonne, choix] = e.questions[e.n], fait = e.choisi !== null;
  panneau(`<div>
      <p class="small muted">${tx('Question {k} sur {n}', { k: e.n + 1, n: e.questions.length })}</p>
      <b>${esc(q)}</b>
      <div class="story-choices ec-choix">${choix.map(c => `<button class="opt small-opt ${fait && c === bonne ? 'right' : e.choisi === c ? 'wrong' : ''}" data-act="ecoute-repond" data-c="${esc(c)}" ${fait ? 'disabled' : ''}>${esc(c)}</button>`).join('')}</div>
      <div class="th-boutons"><button class="btn ghost" data-act="ecoute-encore">${icon('redo')} ${tx('Réécouter')}</button>
        ${fait ? `<button class="btn" data-act="ecoute-suite">${e.n + 1 < e.questions.length ? tx('Question suivante') : tx('Voir le résultat')}</button>` : ''}</div>
    </div>`);
}

function finHTML() {
  const { id, justes, questions: { length: n } } = e, avant = scores[id] ?? -1;
  if (justes > avant) { scores[id] = justes; save('ecoutes', scores); }
  baoFin(justes / n);
  if (justes === n && avant < n) reward('story');
  panneau(`<div class="center">
      <p><b>${justes === n ? tx('Bravo, tout compris à l’oreille !') : tx('{k} sur {n} : réécoutez, puis lisez le texte.', { k: justes, n })}</b></p>
      <button class="btn wide" data-act="ecoute-texte" data-id="${id}">${icon('play')} ${tx('Revoir avec le texte')}</button>
      <button class="btn ghost wide" data-act="ecoute-lance" data-id="${id}">${icon('redo')} ${tx('Recommencer')}</button>
      <button class="link" data-act="th-ferme">${tx('Fermer')}</button>
    </div>`);
}

/* ---------- La liste ---------- */

const NIVEAUX = [[0, tx('Débutant')], [3, 'HSK 3'], [4, 'HSK 4'], [5, 'HSK 5'], [6, 'HSK 6']];
// Les dialogues d'un niveau qu'on peut écouter : ceux des unités terminées (toujours le tout premier), et ceux par niveau HSK
const ouverts = niv => [
  ...LESSONS.filter(l => OU[l.dialogue] && (l.hsk || 0) === niv && (isLessonDone(l.id) || l.id === 'saluer')).map(l => [l.dialogue, DIALOGUES[l.dialogue].title, l.zh]),
  ...(cours()?.DIALOGUES_HSK || []).filter(d => (d.hsk < 3 ? 0 : d.hsk) === niv).map(d => [d.id, d.title, d.zh]),
];

export const viewEcouter = () => choixHTML(tx('Un dialogue joué sans texte, puis trois questions. Le texte n’apparaît qu’à la fin.'), 'ecoute-lance', tx('Écouter : {titre}'), id => scores[id]);

// Choisir un dialogue, par niveau (aussi pour js/views/ensemble.js). verbe : le grand bouton ; score(id) : sur 3, ou rien
export function choixHTML(intro, act, verbe, score) {
  const niv = load('ecouteNiv', 0), liste = ouverts(niv), suivant = liste.find(([id]) => score(id) !== 3) || liste[0];
  return `
    <p class="muted">${intro}</p>
    <div class="seg niv-seg" role="group" aria-label="${tx('Niveau HSK')}">${NIVEAUX.map(([k, nom]) => `<button class="${k === niv ? 'on' : ''}" data-act="ecoute-niv" data-n="${k}" aria-pressed="${k === niv}">${nom}</button>`).join('')}</div>
    ${suivant ? `<button class="btn wide" data-act="${act}" data-id="${suivant[0]}">${icon('play')} ${verbe.replace('{titre}', () => esc(suivant[1]))}</button>` : ''}
    <div class="rp-day">${liste.map(([id, titre, zh]) => `
      <button class="rp-stop ${score(id) === 3 ? 'done' : ''}" data-act="${act}" data-id="${id}">
        <span class="rp-decor ec-lieu" style="background-image:url(art/decors/${OU[id]}.webp)" aria-hidden="true"></span>
        <span class="lesson-meta"><b>${esc(titre)}</b><small><span class="hz">${hz(zh)}</span>${score(id) === undefined ? '' : ` · ${score(id)} / 3`}</small></span>
        <span class="go">${icon(score(id) === 3 ? 'check' : 'play')}</span>
      </button>`).join('')}</div>`;
}

export const ecouterActions = {
  'ecoute-niv'(el) { save('ecouteNiv', Number(el.dataset.n)); rerender(); },
  'ecoute-lance'({ dataset: { id } }) { lance(id); },
  'ecoute-texte'({ dataset: { id } }) { regarde(id, { ferme }); },
  'ecoute-encore'() { joue(); },
  'ecoute-repond'(el) {
    if (!e || e.choisi !== null) return;
    e.choisi = el.dataset.c;
    const ok = e.choisi === e.questions[e.n][1];
    if (ok) e.justes++;
    countAnswer(ok); sfx(ok ? 'ok' : 'ko');
    questionHTML();
  },
  'ecoute-suite'() { e.n++; e.choisi = null; questionHTML(); },
};
