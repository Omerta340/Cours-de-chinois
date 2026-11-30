import { THEMES, WORDS, TONES, SANDHI, SOUNDS, DRILL, CHAR_TYPES, RADICALS, GRAMMAR } from './data.js';
import { pinyinHTML, pinyinText, hanziHTML, tonesOf } from './pinyin.js';

/* ---------- Utilitaires ---------- */

const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

function load(key, fallback) {
  try { const v = localStorage.getItem('zhongwen_' + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem('zhongwen_' + key, JSON.stringify(value)); } catch { /* stockage indisponible */ }
}

/* ---------- Voix chinoise (synthèse vocale d'iOS) ---------- */

let zhVoice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const voices = speechSynthesis.getVoices();
  zhVoice = voices.find(v => /zh[-_]CN/i.test(v.lang)) || voices.find(v => /^zh/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}

let warnedVoice = false;
function speak(text, rate = 0.75) {
  if (!('speechSynthesis' in window)) { toast('La synthèse vocale n’est pas disponible sur cet appareil.'); return; }
  if (!zhVoice) pickVoice();
  if (!zhVoice && !warnedVoice && speechSynthesis.getVoices().length) {
    warnedVoice = true;
    toast('Aucune voix chinoise trouvée. Sur iPhone : Réglages › Accessibilité › Contenu énoncé › Voix › Chinois.');
  }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN';
  if (zhVoice) u.voice = zhVoice;
  u.rate = rate;
  speechSynthesis.speak(u);
}

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 4200);
}

/* ---------- Progression (répétition espacée simple) ---------- */

const progress = load('progress', {});
const levelOf = w => progress[w.id] || 0;
const isMastered = w => levelOf(w) >= 3;
function bump(w, ok) {
  progress[w.id] = ok ? Math.min(levelOf(w) + 1, 5) : 0;
  save('progress', progress);
}
const themeWords = id => (id === 'all' ? WORDS : WORDS.filter(w => w.theme === id));

/* ---------- État de l'application ---------- */

const state = {
  tab: load('tab', 'tons'),
  vocabTheme: 'all',
  vocabMode: 'liste',
  cards: null,
  logicSec: 'construction',
  drill: null,
  quiz: { mode: 'hanzi-fr', theme: 'all', session: null },
  sheet: null,
};

/* ---------- Icônes ---------- */

const ICONS = {
  tons: '<path d="M3 17c3-9 5-9 7-3s4 6 6-2 3-8 5-6" />',
  mots: '<rect x="4" y="3" width="13" height="17" rx="2.5"/><path d="M8 8h5M8 12h5M8 16h3"/><path d="M20 7v13a1 1 0 0 1-1 1H8"/>',
  logique: '<path d="M12 3v18M4 7h16M6 7l-2 6h4zM18 7l-2 6h4z"/><path d="M8 21h8"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
  play: '<path d="M8 5.5v13l10-6.5z" fill="currentColor" stroke="none"/>',
  sound: '<path d="M4 10v4h3l5 4V6L7 10z" fill="currentColor" stroke="none"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  redo: '<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/>',
};
const icon = (name, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

// Courbe de hauteur d'un ton (échelle de Chao 1-5)
function contourSVG(contour, tone) {
  const y = l => 54 - (l - 1) * 11;
  const grid = [1, 2, 3, 4, 5].map(l => `<line x1="6" x2="94" y1="${y(l)}" y2="${y(l)}" class="grid"/>`).join('');
  let path, end;
  if (contour.length === 1) {
    path = `<circle cx="50" cy="${y(contour[0])}" r="6" class="dot"/>`;
  } else if (contour.length === 2) {
    const [a, b] = contour;
    const cx = tone === 2 ? 62 : 34;
    path = `<path d="M12,${y(a)} Q${cx},${y(a)} 88,${y(b)}" class="curve"/>`;
    end = [88, y(b)];
  } else {
    const [a, b, c] = contour;
    const cy = (y(b) - 0.25 * y(a) - 0.25 * y(c)) / 0.5;
    path = `<path d="M12,${y(a)} Q46,${cy} 88,${y(c)}" class="curve"/>`;
    end = [88, y(c)];
  }
  const endDot = end ? `<circle cx="${end[0]}" cy="${end[1]}" r="3.6" class="dot"/>` : '';
  return `<svg class="contour t${tone}" viewBox="0 0 100 64" aria-hidden="true">${grid}${path}${endDot}</svg>`;
}

const sayBtn = (text, label = 'Écouter', extra = '') =>
  `<button class="say ${extra}" data-act="say" data-say="${esc(text)}" aria-label="${label}">${icon('sound')}</button>`;

/* ---------- Vue : Tons ---------- */

function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function isStandalone() { return window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; }

function viewTons() {
  const install = isIOS() && !isStandalone() && !load('installDismissed', false) ? `
    <div class="banner">
      <div><strong>Installer l’app</strong><br>Touchez <b>Partager</b> puis <b>« Sur l’écran d’accueil »</b>.</div>
      <button class="ghost-x" data-act="install-dismiss" aria-label="Fermer">${icon('close')}</button>
    </div>` : '';

  const toneCards = TONES.map(t => `
    <button class="tone-card t${t.n}" data-act="say" data-say="${t.say}">
      <div class="tone-top">
        <span class="tone-num">${t.n === 5 ? '·' : t.n}</span>
        <span class="tone-name">${t.name}<small>${t.label}</small></span>
      </div>
      ${contourSVG(t.contour, t.n)}
      <div class="tone-ex">
        <span class="tone-py">${pinyinHTML(t.py)}</span>
        <span class="tone-hz">${t.hanzi}</span>
        <span class="tone-fr">${t.fr}</span>
      </div>
      <p class="tone-desc">${t.desc}</p>
    </button>`).join('');

  const sandhi = SANDHI.map(s => `
    <div class="card">
      <h4>${s.title}</h4>
      <p class="muted">${s.rule}</p>
      ${s.ex.map(([hz, from, to, fr]) => `
        <div class="sandhi-row">
          <span class="hz">${hanziHTML(hz, to)}</span>
          <span><s class="muted">${pinyinText(from)}</s> → ${pinyinHTML(to)}</span>
          <span class="muted small">${fr}</span>
          ${sayBtn(hz)}
        </div>`).join('')}
    </div>`).join('');

  const sounds = SOUNDS.map(([py, how, hz, ex]) => `
    <tr>
      <td class="snd">${py}</td>
      <td>${how}</td>
      <td class="nowrap"><button class="chip-say" data-act="say" data-say="${hz}"><span class="hz">${hanziHTML(hz, ex)}</span> ${pinyinHTML(ex)}</button></td>
    </tr>`).join('');

  return `
    ${install}
    <section class="hero">
      <p class="eyebrow">Leçon 1</p>
      <h2>Une syllabe, quatre sens</h2>
      <p>Le mandarin est une langue <b>tonale</b> : la mélodie de la voix change le sens du mot. <b>mā</b> (maman) et <b>mǎ</b> (cheval) ne sont pas le même mot ! Touchez une carte pour l’écouter.</p>
      <button class="btn" data-act="tone-sequence">${icon('play')} Écouter les 4 tons à la suite</button>
    </section>

    <div class="tone-grid">${toneCards}</div>

    <section>
      <h3 class="section-title">Entraîner son oreille</h3>
      <div id="drill">${drillHTML()}</div>
    </section>

    <section>
      <h3 class="section-title">Quand les tons changent</h3>
      <p class="muted section-sub">Trois règles automatiques, très fréquentes à l’oral.</p>
      <div class="stack">${sandhi}</div>
    </section>

    <section>
      <h3 class="section-title">Les sons pièges pour un francophone</h3>
      <div class="card table-card"><table class="sounds">${sounds}</table></div>
    </section>`;
}

function newDrill(prev) {
  let d;
  do { d = pick(DRILL); } while (prev && d[0] === prev.hz && DRILL.length > 1);
  return { hz: d[0], py: d[1], tone: tonesOf(d[1])[0], picked: null, score: prev?.score || 0, total: prev?.total || 0 };
}

function drillHTML() {
  if (!state.drill) state.drill = newDrill();
  const d = state.drill;
  const answered = d.picked !== null;
  const buttons = [1, 2, 3, 4].map(n => {
    let cls = '';
    if (answered && n === d.tone) cls = 'right';
    else if (answered && n === d.picked) cls = 'wrong';
    return `<button class="drill-opt t${n} ${cls}" data-act="drill-answer" data-n="${n}" ${answered ? 'disabled' : ''}>
      ${contourSVG(TONES[n - 1].contour, n)}<span>${n}<sup>${n === 1 ? 'er' : 'e'}</sup></span></button>`;
  }).join('');
  const feedback = answered
    ? `<div class="drill-fb ${d.picked === d.tone ? 'ok' : 'ko'}">
        <span class="hz big">${hanziHTML(d.hz, d.py)}</span>
        <span>${pinyinHTML(d.py)} — ${d.picked === d.tone ? 'Bravo !' : `C’était le ${d.tone}<sup>${d.tone === 1 ? 'er' : 'e'}</sup> ton.`}</span>
        <button class="btn small" data-act="drill-next">Suivant</button>
      </div>`
    : `<p class="muted center">Écoutez, puis choisissez le ton entendu.</p>`;
  return `
    <div class="card drill">
      <div class="drill-head">
        <button class="play-big" data-act="drill-play" aria-label="Écouter">${icon('sound')}</button>
        <div class="score">Score<br><b>${d.score} / ${d.total}</b></div>
      </div>
      <div class="drill-opts">${buttons}</div>
      ${feedback}
    </div>`;
}

/* ---------- Vue : Vocabulaire ---------- */

function themeChips(current, act) {
  const all = [{ id: 'all', name: 'Tous', icon: '✦' }, ...THEMES];
  return `<div class="chips" role="tablist">${all.map(t => {
    const ws = themeWords(t.id);
    const m = ws.filter(isMastered).length;
    return `<button class="chip ${t.id === current ? 'on' : ''}" data-act="${act}" data-id="${t.id}">
      <span>${t.icon}</span> ${t.name} <small>${m}/${ws.length}</small></button>`;
  }).join('')}</div>`;
}

function viewMots() {
  const words = themeWords(state.vocabTheme);
  const mastered = words.filter(isMastered).length;
  const pct = Math.round((mastered / words.length) * 100);
  const seg = `
    <div class="seg">
      <button class="${state.vocabMode === 'liste' ? 'on' : ''}" data-act="vmode" data-mode="liste">Liste</button>
      <button class="${state.vocabMode === 'cartes' ? 'on' : ''}" data-act="vmode" data-mode="cartes">Cartes</button>
    </div>`;
  const head = `
    <div class="progress-line">
      <div class="bar"><i style="width:${pct}%"></i></div>
      <span>${mastered} / ${words.length} maîtrisés</span>
    </div>`;
  const body = state.vocabMode === 'liste' ? vocabList(words) : flashcardHTML();
  return `${seg}${themeChips(state.vocabTheme, 'theme')}${head}${body}`;
}

function vocabList(words) {
  return `<ul class="word-list">${words.map(w => `
    <li>
      <button class="word-row" data-act="word" data-id="${esc(w.id)}">
        <span class="hz">${hanziHTML(w.hanzi, w.py)}</span>
        <span class="word-meta">${pinyinHTML(w.py)}<span class="fr">${esc(w.fr)}</span></span>
        ${isMastered(w) ? `<span class="badge" title="Maîtrisé">${icon('check')}</span>` : ''}
      </button>
      ${sayBtn(w.hanzi)}
    </li>`).join('')}</ul>`;
}

function buildCards() {
  const words = themeWords(state.vocabTheme);
  const byLevel = {};
  for (const w of shuffle(words)) (byLevel[levelOf(w)] ||= []).push(w);
  const queue = Object.keys(byLevel).sort((a, b) => a - b).flatMap(k => byLevel[k]).slice(0, 20);
  state.cards = { theme: state.vocabTheme, queue, pos: 0, flipped: false, known: 0, again: 0 };
}

function flashcardHTML() {
  if (!state.cards || state.cards.theme !== state.vocabTheme) buildCards();
  const c = state.cards;
  if (c.pos >= c.queue.length) {
    return `
      <div class="card done">
        <div class="done-emoji">🎉</div>
        <h3>Série terminée !</h3>
        <p><b>${c.known}</b> connus · <b>${c.again}</b> à revoir</p>
        <button class="btn" data-act="cards-restart">${icon('redo')} Nouvelle série</button>
      </div>`;
  }
  const w = c.queue[c.pos];
  return `
    <p class="muted center small">Carte ${c.pos + 1} / ${c.queue.length} — touchez la carte pour la retourner</p>
    <div class="flash ${c.flipped ? 'flipped' : ''}" data-act="card-flip">
      <div class="flash-inner">
        <div class="face front">
          <span class="hz huge">${esc(w.hanzi)}</span>
          <span class="muted small">Que signifie ce mot ?</span>
        </div>
        <div class="face back">
          <span class="hz huge">${hanziHTML(w.hanzi, w.py)}</span>
          <span class="py-big">${pinyinHTML(w.py)}</span>
          <span class="fr-big">${esc(w.fr)}</span>
          ${w.note ? `<span class="note">${esc(w.note)}</span>` : ''}
        </div>
      </div>
    </div>
    <div class="card-actions ${c.flipped ? '' : 'hidden'}">
      <button class="btn again" data-act="card-again">À revoir</button>
      ${sayBtn(w.hanzi, 'Écouter', 'mid')}
      <button class="btn know" data-act="card-know">Je sais</button>
    </div>`;
}

function wordSheet(w) {
  const theme = THEMES.find(t => t.id === w.theme);
  const chars = [...w.hanzi].filter(ch => /\p{Script=Han}/u.test(ch));
  const explained = chars.map(ch => {
    for (const t of CHAR_TYPES) {
      const it = t.items.find(i => i[0] === ch);
      if (it) return `<li><span class="hz">${ch}</span> <span>${it[3]}</span></li>`;
    }
    return '';
  }).join('');
  return `
    <div class="sheet-body">
      <span class="muted small">${theme.icon} ${theme.name}</span>
      <div class="hz giant">${hanziHTML(w.hanzi, w.py)}</div>
      <div class="py-big">${pinyinHTML(w.py)}</div>
      <div class="fr-big">${esc(w.fr)}</div>
      ${w.note ? `<p class="note">${esc(w.note)}</p>` : ''}
      ${explained ? `<div class="card"><h4>Comment c’est construit</h4><ul class="explain">${explained}</ul></div>` : ''}
      <div class="row-center">
        <button class="btn" data-act="say" data-say="${esc(w.hanzi)}">${icon('sound')} Écouter</button>
        <button class="btn ghost" data-act="say-slow" data-say="${esc(w.hanzi)}">Lentement</button>
      </div>
    </div>`;
}

/* ---------- Vue : Logique ---------- */

function viewLogique() {
  const secs = [['construction', 'Construction'], ['cles', 'Les clés'], ['grammaire', 'Grammaire']];
  const seg = `<div class="seg">${secs.map(([id, label]) =>
    `<button class="${state.logicSec === id ? 'on' : ''}" data-act="logic-sec" data-id="${id}">${label}</button>`).join('')}</div>`;
  let body;
  if (state.logicSec === 'construction') {
    body = `
      <section class="hero">
        <p class="eyebrow">La logique de l’écriture</p>
        <h2>Les caractères ne sont pas des dessins au hasard</h2>
        <p>Chaque caractère est construit selon l’un de ces 4 principes. Les reconnaître rend la mémorisation beaucoup plus facile.</p>
      </section>
      ${CHAR_TYPES.map((t, i) => `
        <section>
          <h3 class="section-title"><span class="step">${i + 1}</span>${t.title} <span class="hz-inline">${t.zh}</span></h3>
          <p class="muted section-sub">${t.intro}</p>
          <div class="char-grid ${t.id === 'agreg' || t.id === 'phono' ? 'wide' : ''}">
            ${t.items.map(([hz, py, fr, how]) => `
              <button class="char-card" data-act="say" data-say="${hz}">
                <span class="hz">${hz}</span>
                <span class="char-info">${pinyinHTML(py)} <b>${fr}</b><small>${how}</small></span>
              </button>`).join('')}
          </div>
        </section>`).join('')}`;
  } else if (state.logicSec === 'cles') {
    body = `
      <section class="hero">
        <p class="eyebrow">Les clés (radicaux)</p>
        <h2>Le sens se cache dans les morceaux</h2>
        <p>La <b>clé</b> est la partie d’un caractère qui indique sa famille de sens. Tout ce qui contient 氵 parle d’eau, tout ce qui contient 口 parle de la bouche…</p>
      </section>
      <div class="radical-grid">
        ${RADICALS.map(([r, fr, ex]) => `
          <div class="card radical">
            <div class="radical-head"><span class="hz">${r}</span><span>${fr}</span></div>
            <div class="radical-ex">${ex.map(([hz, py, m]) => `
              <button data-act="say" data-say="${hz}"><span class="hz">${hz}</span><small>${pinyinText(py)}</small><small class="muted">${m}</small></button>`).join('')}
            </div>
          </div>`).join('')}
      </div>`;
  } else {
    body = `
      <section class="hero">
        <p class="eyebrow">La logique de la phrase</p>
        <h2>Une grammaire étonnamment simple</h2>
        <p>Pas de conjugaison, pas d’accord, pas de genre. L’ordre des mots fait presque tout le travail.</p>
      </section>
      <div class="stack">
        ${GRAMMAR.map((g, i) => `
          <div class="card grammar">
            <h4><span class="step">${i + 1}</span>${g.title}</h4>
            <p>${g.text}</p>
            ${g.ex.map(([hz, py, fr]) => `
              <div class="sentence">
                <div><span class="hz">${hanziHTML(hz, py)}</span><br>${pinyinHTML(py)}<br><span class="muted small">${fr}</span></div>
                ${sayBtn(hz)}
              </div>`).join('')}
          </div>`).join('')}
      </div>`;
  }
  return seg + body;
}

/* ---------- Vue : Quiz ---------- */

const QUIZ_MODES = [
  { id: 'hanzi-fr', title: 'Caractère → Français', desc: 'Lire le chinois' },
  { id: 'fr-hanzi', title: 'Français → Caractère', desc: 'Retrouver le caractère' },
  { id: 'py-hanzi', title: 'Pinyin → Caractère', desc: 'Relier son et écriture' },
  { id: 'audio-hanzi', title: 'Écoute → Caractère', desc: 'Comprendre à l’oral' },
];

function viewQuiz() {
  const q = state.quiz;
  if (!q.session) {
    return `
      <section class="hero">
        <p class="eyebrow">Quiz</p>
        <h2>Testez-vous</h2>
        <p>10 questions. Vos réponses font progresser votre niveau sur chaque mot.</p>
      </section>
      <h3 class="section-title">Type d’exercice</h3>
      <div class="mode-grid">${QUIZ_MODES.map(m => `
        <button class="mode ${q.mode === m.id ? 'on' : ''}" data-act="quiz-mode" data-id="${m.id}">
          <b>${m.title}</b><small>${m.desc}</small></button>`).join('')}
      </div>
      <h3 class="section-title">Thème</h3>
      ${themeChips(q.theme, 'quiz-theme')}
      <button class="btn wide" data-act="quiz-start">Commencer</button>`;
  }
  const s = q.session;
  if (s.pos >= s.questions.length) {
    const pct = Math.round((s.score / s.questions.length) * 100);
    const msg = pct === 100 ? 'Parfait ! 太好了！' : pct >= 70 ? 'Très bien, continuez !' : pct >= 40 ? 'Pas mal, encore un effort.' : 'Courage, la répétition paie !';
    return `
      <div class="card done">
        <div class="ring" style="--p:${pct}"><span>${s.score}/${s.questions.length}</span></div>
        <h3>${msg}</h3>
        ${s.errors.length ? `<h4 class="left">À revoir</h4><ul class="word-list compact">${s.errors.map(w => `
          <li><button class="word-row" data-act="word" data-id="${esc(w.id)}"><span class="hz">${hanziHTML(w.hanzi, w.py)}</span>
          <span class="word-meta">${pinyinHTML(w.py)}<span class="fr">${esc(w.fr)}</span></span></button>${sayBtn(w.hanzi)}</li>`).join('')}</ul>` : ''}
        <div class="row-center">
          <button class="btn" data-act="quiz-start">${icon('redo')} Rejouer</button>
          <button class="btn ghost" data-act="quiz-quit">Changer</button>
        </div>
      </div>`;
  }
  const item = s.questions[s.pos];
  const w = item.word;
  const answered = item.picked !== null;
  const mode = q.mode;
  let prompt;
  if (mode === 'hanzi-fr') prompt = `<span class="hz huge">${esc(w.hanzi)}</span>`;
  else if (mode === 'fr-hanzi') prompt = `<span class="fr-big">${esc(w.fr)}</span>`;
  else if (mode === 'py-hanzi') prompt = `<span class="py-huge">${pinyinHTML(w.py)}</span>`;
  else prompt = `<button class="play-big" data-act="say" data-say="${esc(w.hanzi)}" aria-label="Écouter">${icon('sound')}</button>`;

  const opts = item.options.map((o, i) => {
    let cls = '';
    if (answered && o === w) cls = 'right';
    else if (answered && i === item.picked) cls = 'wrong';
    const label = mode === 'hanzi-fr' ? `<span>${esc(o.fr)}</span>` : `<span class="hz">${esc(o.hanzi)}</span>`;
    return `<button class="opt ${cls}" data-act="quiz-answer" data-i="${i}" ${answered ? 'disabled' : ''}>${label}</button>`;
  }).join('');

  const fb = answered ? `
    <div class="quiz-fb ${item.options[item.picked] === w ? 'ok' : 'ko'}">
      <span class="hz big">${hanziHTML(w.hanzi, w.py)}</span>
      <span>${pinyinHTML(w.py)} — ${esc(w.fr)}</span>
      ${sayBtn(w.hanzi)}
    </div>
    <button class="btn wide" data-act="quiz-next">${s.pos + 1 < s.questions.length ? 'Question suivante' : 'Voir le résultat'}</button>` : '';

  return `
    <div class="quiz-top">
      <button class="ghost-x" data-act="quiz-quit" aria-label="Quitter">${icon('close')}</button>
      <div class="bar"><i style="width:${(s.pos / s.questions.length) * 100}%"></i></div>
      <span class="small">${s.pos + 1}/${s.questions.length}</span>
    </div>
    <div class="card prompt">${prompt}</div>
    <div class="opts ${mode === 'hanzi-fr' ? 'text' : ''}">${opts}</div>
    ${fb}`;
}

function startQuiz() {
  const q = state.quiz;
  let pool = themeWords(q.theme);
  if (pool.length < 4) pool = WORDS;
  const key = { 'hanzi-fr': w => w.fr, 'fr-hanzi': w => w.fr, 'py-hanzi': w => pinyinText(w.py), 'audio-hanzi': w => pinyinText(w.py) }[q.mode];
  // On privilégie les mots les moins bien connus
  const ordered = shuffle(pool).sort((a, b) => levelOf(a) - levelOf(b));
  const targets = shuffle(ordered.slice(0, Math.min(10, pool.length)));
  const questions = targets.map(word => {
    const others = shuffle(pool.filter(o => o !== word && key(o) !== key(word) && o.hanzi !== word.hanzi));
    const distractors = [];
    for (const o of others) {
      if (distractors.length === 3) break;
      if (!distractors.some(d => key(d) === key(o))) distractors.push(o);
    }
    return { word, options: shuffle([word, ...distractors]), picked: null };
  });
  q.session = { questions, pos: 0, score: 0, errors: [] };
  if (q.mode === 'audio-hanzi') setTimeout(() => speak(questions[0].word.hanzi), 250);
}

/* ---------- Rendu principal ---------- */

const TABS = [
  ['tons', 'Tons', '声调'],
  ['mots', 'Mots', '词汇'],
  ['logique', 'Logique', '汉字'],
  ['quiz', 'Quiz', '练习'],
];
const VIEWS = { tons: viewTons, mots: viewMots, logique: viewLogique, quiz: viewQuiz };

function render(keepScroll = true) {
  const main = $('#view');
  const y = window.scrollY;
  const tab = TABS.find(t => t[0] === state.tab) || TABS[0];
  $('#title').innerHTML = `${tab[1]} <span class="hz-inline">${tab[2]}</span>`;
  main.innerHTML = VIEWS[state.tab]();
  document.querySelectorAll('.tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === state.tab));
  if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
}

function openSheet(html) {
  $('#sheet-content').innerHTML = html;
  $('#sheet').classList.add('open');
  $('#sheet').setAttribute('aria-hidden', 'false');
}
function closeSheet() {
  $('#sheet').classList.remove('open');
  $('#sheet').setAttribute('aria-hidden', 'true');
}

/* ---------- Actions ---------- */

const ACTIONS = {
  tab(el) { state.tab = el.dataset.tab; save('tab', state.tab); render(false); },
  say(el) { speak(el.dataset.say); },
  'say-slow'(el) { speak(el.dataset.say, 0.45); },
  'install-dismiss'() { save('installDismissed', true); render(); },
  'tone-sequence'() {
    const seq = TONES.slice(0, 4);
    seq.forEach((t, i) => setTimeout(() => {
      speak(t.say);
      const card = document.querySelector(`.tone-card.t${t.n}`);
      if (card) { card.classList.add('pulse'); setTimeout(() => card.classList.remove('pulse'), 900); }
    }, i * 1100));
  },
  'drill-play'() { speak(state.drill.hz); },
  'drill-answer'(el) {
    const d = state.drill;
    if (d.picked !== null) return;
    d.picked = Number(el.dataset.n);
    d.total++;
    if (d.picked === d.tone) d.score++;
    $('#drill').innerHTML = drillHTML();
  },
  'drill-next'() {
    state.drill = newDrill(state.drill);
    $('#drill').innerHTML = drillHTML();
    speak(state.drill.hz);
  },
  theme(el) { state.vocabTheme = el.dataset.id; render(); },
  vmode(el) { state.vocabMode = el.dataset.mode; render(); },
  word(el) {
    const w = WORDS.find(x => x.id === el.dataset.id);
    if (w) { openSheet(wordSheet(w)); speak(w.hanzi); }
  },
  'card-flip'() {
    const c = state.cards;
    c.flipped = !c.flipped;
    $('.flash').classList.toggle('flipped', c.flipped);
    $('.card-actions').classList.toggle('hidden', !c.flipped);
    if (c.flipped) speak(c.queue[c.pos].hanzi);
  },
  'card-know'() { const c = state.cards; bump(c.queue[c.pos], true); c.known++; c.pos++; c.flipped = false; render(); },
  'card-again'() { const c = state.cards; bump(c.queue[c.pos], false); c.again++; c.pos++; c.flipped = false; render(); },
  'cards-restart'() { buildCards(); render(); },
  'logic-sec'(el) { state.logicSec = el.dataset.id; render(false); },
  'quiz-mode'(el) { state.quiz.mode = el.dataset.id; render(); },
  'quiz-theme'(el) { state.quiz.theme = el.dataset.id; render(); },
  'quiz-start'() { startQuiz(); render(false); },
  'quiz-quit'() { state.quiz.session = null; render(false); },
  'quiz-answer'(el) {
    const s = state.quiz.session;
    const item = s.questions[s.pos];
    if (item.picked !== null) return;
    item.picked = Number(el.dataset.i);
    const ok = item.options[item.picked] === item.word;
    if (ok) s.score++; else s.errors.push(item.word);
    bump(item.word, ok);
    render();
    if (state.quiz.mode !== 'audio-hanzi') speak(item.word.hanzi);
  },
  'quiz-next'() {
    const s = state.quiz.session;
    s.pos++;
    render(false);
    if (state.quiz.mode === 'audio-hanzi' && s.pos < s.questions.length) speak(s.questions[s.pos].word.hanzi);
  },
  'sheet-close'() { closeSheet(); },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = ACTIONS[el.dataset.act];
  if (!fn) return;
  // Un bouton « écouter » dans une carte ne doit pas retourner la carte
  e.stopPropagation();
  fn(el);
});

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

/* ---------- Démarrage ---------- */

$('.tabbar').innerHTML = `<div class="fret" aria-hidden="true"></div>` + TABS.map(([id, label, zh]) =>
  `<button data-act="tab" data-tab="${id}" class="${id === state.tab ? 'on' : ''}">
    <span class="tab-ic">${icon(id)}</span><span class="tab-fr">${label}</span><span class="tab-zh">${zh}</span>
  </button>`).join('');
if (!VIEWS[state.tab]) state.tab = 'tons';
render(false);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
