import { TONES, SANDHI, SOUNDS, DRILL } from '../data.js';
import { $, pick, load, save, icon, sayBtn, contourSVG, speak, hz, pinyinHTML, pinyinText, state, rerender, closeSheet } from '../core.js';
import { tonesOf } from '../pinyin.js';
import { logTone } from '../store.js';
import { reward } from '../game.js';
import { tx, isFr } from '../i18n.js';

export function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
export function isStandalone() { return window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; }

// Android et ordinateur (Chrome, Edge, Samsung) : l'installation gardée par index.html
export const installButton = () => (window.installation ? `<button class="btn small" data-act="install-go">${tx('Installer')}</button>` : '');
document.addEventListener('installable', () => { if (state.tab === 'accueil') rerender(false); });

export function installBanner() {
  if (!(isIOS() || window.installation) || isStandalone() || load('installDismissed', false)) return '';
  return `
    <div class="banner">
      ${window.installation ? `<div><strong>${tx('Installer l’app')}</strong><br>${tx('Une icône sur votre écran d’accueil, et l’app en plein écran.')}</div>
      ${installButton()}` : `<div>${tx('<strong>Installer l’app</strong><br>Touchez <b>Partager</b> puis <b>« Sur l’écran d’accueil »</b>.')}</div>`}
      <button class="ghost-x" data-act="install-dismiss" aria-label="${tx('Fermer')}">${icon('close')}</button>
    </div>`;
}

export function toneCardsHTML() {
  return `<div class="tone-grid">${TONES.map(toneCardHTML).join('')}</div>`;
}

// Une carte de ton (aussi utilisée dans la série)
export function toneCardHTML(t) {
  return `
    <button class="tone-card t${t.n}" data-act="say" data-say="${t.say}">
      <div class="tone-top">
        <span class="tone-num">${t.n === 5 ? '·' : t.n}</span>
        <span class="tone-name">${t.name}<small>${t.label}</small></span>
      </div>
      ${contourSVG(t.contour, t.n)}
      <div class="tone-ex">
        <span class="tone-py">${pinyinHTML(t.py)}</span>
        <span class="tone-hz">${hz(t.hanzi)}</span>
        <span class="tone-fr">${t.fr}</span>
      </div>
      <p class="tone-desc">${t.desc}</p>
    </button>`;
}

export function viewTons() {
  const sandhi = SANDHI.map(s => `
    <div class="card">
      <h4>${s.title}</h4>
      <p class="muted">${s.rule}</p>
      ${s.ex.map(([h, from, to, fr]) => `
        <div class="sandhi-row">
          <span class="hz">${hz(h, to)}</span>
          <span><s class="muted pyt">${pinyinText(from)}</s> → ${pinyinHTML(to)}</span>
          <span class="muted small">${fr}</span>
          ${sayBtn(h)}
        </div>`).join('')}
    </div>`).join('');

  const sounds = SOUNDS.map(([py, how, h, ex]) => `
    <tr>
      <td class="snd">${py}</td>
      <td>${how}</td>
      <td class="nowrap"><button class="chip-say" data-act="say" data-say="${h}"><span class="hz">${hz(h, ex)}</span> ${pinyinHTML(ex)}</button></td>
    </tr>`).join('');

  const jump = [['t-tons', tx('Les tons')], ['t-oreille', tx('Oreille')], ['t-changements', tx('Changements')], ['t-sons', tx('Sons')]];
  return `
    <div class="subnav"><div class="seg">${jump.map(([id, label]) =>
      `<button data-act="jump" data-to="${id}">${label}</button>`).join('')}</div></div>
    <section class="hero" id="t-tons">
      <p class="eyebrow">${tx('Les tons')}</p>
      <h2>${tx('Une syllabe, quatre sens')}</h2>
      <p>${tx('En mandarin, la mélodie de la voix change le sens : <b>mā</b>, c’est « maman », <b>mǎ</b>, c’est « cheval ». Touchez une carte pour écouter.')}</p>
      <button class="btn" data-act="tone-sequence">${icon('play')} ${tx('Écouter les 4 tons à la suite')}</button>
    </section>

    ${toneCardsHTML()}

    <section id="t-oreille">
      <h3 class="section-title">${tx('Entraîner son oreille')}</h3>
      <div id="drill">${drillHTML()}</div>
    </section>

    <section id="t-changements">
      <h3 class="section-title">${tx('Quand les tons changent')}</h3>
      <p class="muted section-sub">${tx('Trois règles automatiques, très fréquentes à l’oral.')}</p>
      <div class="stack">${sandhi}</div>
    </section>

    <section id="t-sons">
      <h3 class="section-title">${tx('Les sons pièges pour un francophone')}</h3>
      <div class="card table-card"><table class="sounds">${sounds}</table></div>
    </section>`;
}

function newDrill(prev) {
  let d;
  do { d = pick(DRILL); } while (prev && d[0] === prev.hz && DRILL.length > 1);
  return { hz: d[0], py: d[1], tone: tonesOf(d[1])[0], picked: null, score: prev?.score || 0, total: prev?.total || 0 };
}

export function drillHTML() {
  if (!state.drill) state.drill = newDrill();
  const d = state.drill;
  const answered = d.picked !== null;
  const buttons = [1, 2, 3, 4].map(n => {
    let cls = '';
    if (answered && n === d.tone) cls = 'right';
    else if (answered && n === d.picked) cls = 'wrong';
    return `<button class="drill-opt t${n} ${cls}" data-act="drill-answer" data-n="${n}" ${answered ? 'disabled' : ''}>
      ${contourSVG(TONES[n - 1].contour, n)}<span>${isFr ? `${n}<sup>${n === 1 ? 'er' : 'e'}</sup>` : tx(n === 1 ? '1er' : `${n}e`)}</span></button>`;
  }).join('');
  const feedback = answered
    ? `<div class="drill-fb ${d.picked === d.tone ? 'ok' : 'ko'}">
        <span class="hz big">${hz(d.hz, d.py)}</span>
        <span>${pinyinHTML(d.py)} — ${d.picked === d.tone ? tx('Bravo !') : tx('C’était le {n}<sup>er</sup> ton.|C’était le {n}<sup>e</sup> ton.', { n: d.tone })}</span>
        <button class="btn small" data-act="drill-next">${tx('Suivant')}</button>
      </div>`
    : `<p class="muted center">${tx('Écoutez, puis choisissez le ton entendu.')}</p>`;
  return `
    <div class="card drill">
      <div class="drill-head">
        <button class="play-big" data-act="drill-play" aria-label="${tx('Écouter')}">${icon('sound')}</button>
        <div class="score">${tx('Score')}<br><b>${d.score} / ${d.total}</b></div>
      </div>
      <div class="drill-opts">${buttons}</div>
      ${feedback}
    </div>`;
}

function refreshDrill() {
  const el = $('#drill');
  if (el) el.innerHTML = drillHTML();
  else rerender();
}

export const tonsActions = {
  // La demande du navigateur ne sert qu'une fois
  async 'install-go'() {
    const demande = window.installation;
    if (!demande) return;
    window.installation = null;
    demande.prompt();
    await demande.userChoice;
    closeSheet();
    rerender();
  },
  'install-dismiss'() { save('installDismissed', true); rerender(); },
  'tone-sequence'() {
    TONES.slice(0, 4).forEach((t, i) => setTimeout(() => {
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
    logTone(d.tone, d.picked);
    reward(d.picked === d.tone ? 'tone-ok' : 'tone-ko');
    refreshDrill();
  },
  'drill-next'() {
    state.drill = newDrill(state.drill);
    refreshDrill();
    speak(state.drill.hz);
  },
};

