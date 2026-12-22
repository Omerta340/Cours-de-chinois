// Cours par niveau HSK : la grammaire (rubrique Grammaire) et les dialogues (rubrique Histoires).
// Leur contenu (js/cours.js) n'est chargé qu'à l'ouverture de ces rubriques.
import { GRAMMAR } from '../data.js';
import { esc, icon, sayBtn, hz, pinyinHTML, state, rerender, load, save, toast, shuffle } from '../core.js';
import { sealHTML } from '../game.js';
import { sessionHTML, newSession, orderable, orderQuestion, hzText } from './quiz.js';
import { tx, lang, isFr } from '../i18n.js';

const NIVEAUX = [1, 2, 3, 4, 5, 6];

let COURS = null, attente = null;
async function charge() {
  const [c, d] = await Promise.all([import('../cours.js'), isFr ? null : import(`../i18n/${lang}-cours.js`)]);
  if (d) {
    const T = s => d.default[s] ?? s;
    for (const g of Object.values(c.GRAMMAIRE).flat()) { g.title = T(g.title); g.f = T(g.f); g.text = T(g.text); for (const e of g.ex) e[2] = T(e[2]); }
    for (const x of c.DIALOGUES_HSK) { x.title = T(x.title); for (const l of x.lines) l[2] = T(l[2]); x.quiz = x.quiz.map(([q, bon, faux]) => [T(q), T(bon), faux.map(T)]); }
  }
  return c;
}
// Le contenu, ou null le temps du chargement (l'écran se redessine quand il arrive)
export function cours() {
  if (!COURS) attente ||= charge().then(c => { COURS = c; rerender(); }, () => { attente = null; toast(tx('Connectez-vous pour ouvrir cette rubrique la première fois.')); });
  return COURS;
}
const charger = () => `<p class="muted center">${tx('Chargement…')}</p>`;

const segHTML = (n, act) => `<div class="seg niv-seg" role="group" aria-label="${tx('Niveau HSK')}">${NIVEAUX.map(k =>
  `<button class="${k === n ? 'on' : ''}" data-act="${act}" data-n="${k}" aria-pressed="${k === n}">HSK ${k}</button>`).join('')}</div>`;

/* ---------- Grammaire ---------- */

const niveau = () => load('gramNiv', 1);
// Les bases (js/data.js, liées aux unités de la série) ouvrent le niveau 1
const points = n => [...(n === 1 ? GRAMMAR : []), ...COURS.GRAMMAIRE[n]];

function pointHTML(g, i) {
  const [k, faux] = g.faux || [];
  return `<details class="card grammar gram" ${i ? '' : 'open'}>
    <summary><span class="step">${i + 1}</span><span class="gram-t"><b>${hzText(g.title)}</b>${g.f ? `<small>${hzText(g.f)}</small>` : ''}</span></summary>
    <p>${hzText(g.text)}</p>
    ${g.ex.map(([h, py, fr]) => `
      <div class="sentence">
        <div><span class="hz">${hz(h, py)}</span><br>${pinyinHTML(py)}<br><span class="muted small">${fr}</span></div>
        ${sayBtn(h)}
      </div>`).join('')}
    ${faux ? `<div class="gram-err"><b>${tx('Erreur fréquente')}</b><span class="ko-text">✗ <s class="hz">${hz(faux)}</s></span><span class="ok-text">✓ <span class="hz">${hz(g.ex[k][0], g.ex[k][1])}</span></span></div>` : ''}
  </details>`;
}

export function viewGrammaire() {
  const s = state.quiz.session;
  if (s?.gram) return sessionHTML(s, GRAM_OPTS);
  const n = niveau(), best = load('gram', {})[n];
  return `
    <section class="hero">
      <p class="eyebrow">${tx('La logique de la phrase')}</p>
      <h2>${tx('Une grammaire étonnamment simple')}</h2>
      <p>${tx('Ni conjugaison, ni accord, ni genre : l’ordre des mots fait presque tout.')}</p>
    </section>
    ${segHTML(n, 'gram-niv')}
    ${cours() ? `
    <button class="btn wide" data-act="gram-start">${icon('play')} ${tx('S’entraîner : 10 questions')}</button>
    ${best ? `<p class="center small muted">${tx('Meilleur résultat à ce niveau : {n} %', { n: best })}</p>` : ''}
    <p class="muted small">${tx('S = sujet, V = verbe, O = objet, N = nom, Adj = adjectif, L = lieu, T = temps.')}</p>
    <div class="stack">${points(n).map(pointHTML).join('')}</div>` : charger()}`;
}

export const GRAM_OPTS = { onQuit: 'gram-quit', onRestart: 'gram-start' };

// Dix questions sur les points du niveau : phrase à trou, phrase juste à reconnaître, mots à remettre dans l'ordre
export function questionsGram(n) {
  const pts = points(n), neufs = COURS.GRAMMAIRE[n];
  const trous = neufs.map(g => { const [i, trou, mots] = g.trou, [h, py, fr] = g.ex[i]; return { mode: 'choix', cours: true, trou, h, py, fr, regle: g, options: shuffle(mots), good: mots[0][0], picked: null }; });
  const justes = neufs.map(g => { const [i, faux] = g.faux, [h, py, fr] = g.ex[i]; return { mode: 'choix', cours: true, h, py, fr, regle: g, options: shuffle([[h], [faux]]), good: h, picked: null }; });
  // Le jour ou une virgule peuvent changer de place : ces phrases ont plusieurs ordres justes
  const ordres = pts.flatMap(g => g.ex.map(([h, py, fr]) => (/[，天]/.test(h) ? null : orderable({ h, py, fr })))).filter(Boolean).map(s => ({ ...orderQuestion(s), cours: true }));
  const choisis = [...shuffle(ordres).slice(0, 3), ...shuffle(justes).slice(0, 3)];
  return shuffle([...choisis, ...shuffle(trous).slice(0, 10 - choisis.length)]).slice(0, 10);
}

/* ---------- Dialogues ---------- */

export const dialogueById = id => COURS?.DIALOGUES_HSK.find(d => d.id === id);

export function viewDialogues(done) {
  if (!cours()) return charger();
  return NIVEAUX.map(n => `
    <h3 class="section-title">HSK ${n}</h3>
    <div class="story-list">${COURS.DIALOGUES_HSK.filter(d => d.hsk === n).map(d => `
      <button class="story-row ${done[d.id] ? 'done' : ''}" data-act="story-open" data-id="${d.id}">
        ${sealHTML(d.zh.slice(0, 2))}
        <span class="lesson-meta"><small>${tx('{n} répliques', { n: d.lines.length })}${done[d.id] ? ` · <b class="ok-text">${tx('lu ✓')}</b>` : ''}</small><b>${esc(d.title)}</b></span>
        ${icon('play')}
      </button>`).join('')}</div>`).join('');
}

export const coursActions = {
  'gram-niv'(el) { save('gramNiv', Number(el.dataset.n)); rerender(); },
  'gram-start'() {
    if (!cours()) return;
    const gram = niveau(), questions = questionsGram(gram);
    state.quiz.session = newSession([], 'ordre', { questions, base: questions.length, gram, diff: load('diff', 'facile') });
    rerender(false);
    window.scrollTo(0, 0);
  },
  'gram-quit'() { state.quiz.session = null; rerender(false); },
};
