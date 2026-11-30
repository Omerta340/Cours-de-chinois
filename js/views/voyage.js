// Préparer mon voyage en Chine : compte à rebours, adresse de l'hôtel à montrer, liste de préparation,
// et phrases de survie par situation (à écouter, à montrer, à s'entraîner).
import { SITUATIONS, CHECKLIST } from '../voyage.js';
import { $, esc, icon, hz, sayBtn, pinyinHTML, speak, load, save, state, rerender, toast, openSheet, shuffle, art } from '../core.js';
import { reward } from '../game.js';
import { sfx } from '../fx.js';

const data = { date: '', hotel: '', check: {}, known: {}, ...load('voyage', {}) };
const persist = () => save('voyage', data);

const ALL = SITUATIONS.flatMap(s => s.phrases.map((p, i) => `${s.id}-${i}`));
const ITEMS = CHECKLIST.flatMap(c => c.items.map(i => i[0]));
const knownCount = () => ALL.filter(k => data.known[k]).length;
const checkedCount = () => ITEMS.filter(k => data.check[k]).length;
const sitOf = id => SITUATIONS.find(s => s.id === id);

function daysLeft() {
  if (!data.date) return null;
  const d = new Date(data.date + 'T00:00:00');
  const now = new Date(); now.setHours(0, 0, 0, 0);
  return Math.round((d - now) / 86400000);
}

function advice(n) {
  if (n === null) return 'Indiquez votre date de départ : l’app vous dira quoi réviser au bon moment.';
  if (n < 0) return 'Bon voyage ! Gardez les phrases de survie sous la main pendant votre séjour.';
  if (n === 0) return 'C’est le grand jour ! Les phrases et l’adresse de votre hôtel sont prêtes à être montrées.';
  if (n <= 7) return 'Dernière ligne droite : révisez les phrases de survie et vérifiez votre liste.';
  if (n <= 30) return 'Un mois pour vous préparer : une situation de phrases par jour, et le jeu de rôle « Une journée en Chine ».';
  return 'Vous avez le temps : suivez une leçon par jour, vous partirez avec de vraies bases.';
}

/* ---------- Carte de l'accueil ---------- */

export function voyageCardHTML() {
  const n = daysLeft();
  const title = n === null ? 'Préparer mon voyage en Chine' : n > 0 ? `Plus que ${n} jour${n > 1 ? 's' : ''} avant la Chine` : n === 0 ? 'Départ aujourd’hui !' : 'Bon séjour en Chine !';
  return `
    <button class="card voyage-card" data-act="voy-open" data-sec="prep">
      <span class="voyage-ic" aria-hidden="true">${art('valise')}</span>
      <span class="lesson-meta"><small>Voyage</small><b>${title}</b>
        <small>${knownCount()} / ${ALL.length} phrases de survie · ${checkedCount()} / ${ITEMS.length} préparatifs</small></span>
      <span class="go">${icon('play')}</span>
    </button>`;
}

/* ---------- Préparation ---------- */

function prepHTML() {
  const n = daysLeft();
  const done = checkedCount();
  return `
    <div class="card voy-count">
      <div class="voy-count-big">${n === null ? art('avion') : n > 0 ? `<b>J-${n}</b>` : art('avion')}</div>
      <div>
        <p class="eyebrow">Mon départ</p>
        <p class="small">${advice(n)}</p>
        <div class="voy-date-row">
          <input class="text-input" id="voy-date" type="date" value="${esc(data.date)}" aria-label="Date de départ">
          <button class="btn small" data-act="voy-date">Enregistrer</button>
        </div>
      </div>
    </div>

    <div class="card voy-hotel">
      <p class="eyebrow">L’adresse de mon hôtel</p>
      ${data.hotel ? `<p class="hz voy-hotel-addr">${esc(data.hotel)}</p>
        <button class="btn wide" data-act="voy-show-hotel">${art('taxi')} Montrer au chauffeur de taxi</button>` : ''}
      <p class="small muted">Copiez-la en chinois depuis votre réservation : l’app l’affichera en grand, avec « emmenez-moi à cette adresse ».</p>
      <textarea class="text-input" id="voy-hotel" rows="2" placeholder="例如：北京市东城区王府井大街 1 号" aria-label="Adresse de l’hôtel en chinois">${esc(data.hotel)}</textarea>
      <button class="btn ghost small" data-act="voy-hotel">Enregistrer l’adresse</button>
    </div>

    <h3 class="section-title">Ma liste de préparation <span class="muted small">${done} / ${ITEMS.length}</span></h3>
    <div class="bar voy-bar"><i style="width:${Math.round(done / ITEMS.length * 100)}%"></i></div>
    ${CHECKLIST.map(c => `
      <div class="card voy-list">
        <h4>${art(c.art)} ${esc(c.title)}</h4>
        ${c.items.map(([id, text, detail, sit]) => `
          <label class="voy-item ${data.check[id] ? "checked" : ""}">
            <input type="checkbox" data-act="voy-check" data-id="${id}" ${data.check[id] ? 'checked' : ''}>
            <span><b>${esc(text)}</b><small class="muted">${esc(detail).replace(/\p{Script=Han}+/gu, m => `<span class="hz">${m}</span>`)}</small>
            ${sit ? `<button class="link small" data-act="voy-sit" data-id="${sit}">Voir les phrases</button>` : ''}</span>
          </label>`).join('')}
      </div>`).join('')}
    <p class="small muted center">Ces conseils sont généraux : vérifiez toujours les règles en vigueur avant de partir.</p>`;
}

/* ---------- Phrases de survie ---------- */

function sitsHTML() {
  const k = knownCount();
  return `
    <div class="card voy-kit">
      <p class="eyebrow">Mon kit de survie</p>
      <b>${k} / ${ALL.length} phrases connues</b>
      <div class="bar"><i style="width:${Math.round(k / ALL.length * 100)}%"></i></div>
      <p class="small muted">Pour chaque phrase : écoutez-la, montrez-la en grand à votre interlocuteur, et cochez-la quand vous la savez.</p>
    </div>
    <div class="voy-sits">${SITUATIONS.map(s => {
      const n = s.phrases.filter((p, i) => data.known[`${s.id}-${i}`]).length;
      return `<button class="voy-sit" data-act="voy-sit" data-id="${s.id}">
        <span class="voy-sit-ic" aria-hidden="true">${art(s.art)}</span>
        <b>${esc(s.title)}</b><small><span class="hz">${hz(s.zh)}</span> · ${n} / ${s.phrases.length}</small>
      </button>`;
    }).join('')}</div>`;
}

function sitHTML(s) {
  return `
    <div class="voy-sit-head">
      <button class="link" data-act="voy-sec" data-sec="phrases">${icon('back')} Toutes les situations</button>
      <h3>${art(s.art)} ${esc(s.title)} <span class="hz-inline">${hz(s.zh)}</span></h3>
      <button class="btn wide" data-act="voy-quiz" data-id="${s.id}">${icon('play')} S’entraîner sur ces phrases</button>
    </div>
    <div class="voy-phrases">${s.phrases.map(([h, py, fr], i) => {
      const known = !!data.known[`${s.id}-${i}`];
      return `
        <div class="card voy-phrase ${known ? 'known' : ''}">
          <div class="voy-ph-main">
            <span class="hz voy-ph-hz">${hz(h, py)}</span>
            <span class="small">${pinyinHTML(py)}</span>
            <span class="muted small">${esc(fr)}</span>
          </div>
          <div class="voy-ph-actions">
            ${sayBtn(h)}
            <button class="chip" data-act="voy-show" data-sit="${s.id}" data-i="${i}">Montrer</button>
            <button class="chip voy-known ${known ? 'on' : ''}" data-act="voy-known" data-sit="${s.id}" data-i="${i}" aria-pressed="${known}">${known ? '✓ Je la sais' : 'Je la sais'}</button>
          </div>
        </div>`;
    }).join('')}</div>`;
}

/* ---------- Petit entraînement ---------- */

function newQuiz(s) {
  const items = shuffle(s.phrases.map((p, i) => ({ p, i }))).slice(0, Math.min(6, s.phrases.length));
  return { sit: s.id, items: items.map(it => ({ ...it, options: shuffle([it, ...shuffle(s.phrases.map((p, i) => ({ p, i })).filter(o => o.i !== it.i)).slice(0, 2)]), picked: null })), pos: 0, score: 0 };
}

function quizHTML(q) {
  const s = sitOf(q.sit);
  if (q.pos >= q.items.length) {
    return `
      <div class="card done">
        <div class="done-emoji">${art(q.score === q.items.length ? 'trophee' : 'lanterne')}</div>
        <h3>${q.score} / ${q.items.length}</h3>
        <p class="small muted">${q.score === q.items.length ? 'Parfait, vous êtes prêt(e) pour cette situation !' : 'Les phrases réussies sont cochées « Je la sais ». Réessayez pour les autres !'}</p>
        <div class="row-center">
          <button class="btn" data-act="voy-quiz" data-id="${s.id}">${icon('redo')} Rejouer</button>
          <button class="btn ghost" data-act="voy-sit" data-id="${s.id}">Revoir les phrases</button>
        </div>
      </div>`;
  }
  const it = q.items[q.pos];
  const answered = it.picked !== null;
  return `
    <div class="quiz-top">
      <button class="ghost-x" data-act="voy-sit" data-id="${s.id}" aria-label="Quitter">${icon('close')}</button>
      <div class="bar"><i style="width:${(q.pos / q.items.length) * 100}%"></i></div>
      <span class="small">${q.pos + 1}/${q.items.length}</span>
    </div>
    <div class="card prompt small-prompt"><span class="muted small">Comment dit-on…</span><span class="fr-big">${esc(it.p[2])}</span></div>
    <div class="opts text voy-opts">${it.options.map((o, k) => {
      const cls = answered ? (o.i === it.i ? 'right' : k === it.picked ? 'wrong' : '') : '';
      return `<button class="opt small-opt ${cls}" data-act="voy-ans" data-k="${k}" ${answered ? 'disabled' : ''}>
        <span class="hz">${hz(o.p[0], o.p[1])}</span><small class="opt-py">${pinyinHTML(o.p[1])}</small></button>`;
    }).join('')}</div>
    ${answered ? `<div class="row-center">${sayBtn(it.p[0])}<button class="btn" data-act="voy-next">${q.pos + 1 < q.items.length ? 'Suivant' : 'Résultat'}</button></div>` : ''}`;
}

/* ---------- Vue ---------- */

export function viewVoyage() {
  const v = state.voyage;
  const seg = `<div class="seg voy-seg">
    <button class="${v.sec === 'prep' ? 'on' : ''}" data-act="voy-sec" data-sec="prep">Préparation</button>
    <button class="${v.sec === 'phrases' ? 'on' : ''}" data-act="voy-sec" data-sec="phrases">Phrases de survie</button>
  </div>`;
  let body;
  if (v.quiz) body = quizHTML(v.quiz);
  else if (v.sec === 'phrases') body = v.sit ? sitHTML(sitOf(v.sit)) : sitsHTML();
  else body = prepHTML();
  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="voy-quit" aria-label="Retour">${icon('back')}</button>
      <div><small class="muted">Voyager en Chine</small><h2>Mon voyage <span class="hz-inline">${hz('旅行')}</span></h2></div>
    </div>
    ${v.quiz ? '' : seg}
    ${body}`;
}

/* ---------- Actions ---------- */

function showCard(h, py, fr, lead = '') {
  openSheet(`
    <div class="sheet-body show-card">
      <p class="small muted">Tournez l’écran vers votre interlocuteur</p>
      ${lead ? `<p class="hz show-lead">${lead}</p>` : ''}
      <p class="hz show-hz">${h}</p>
      ${py ? `<p class="show-py">${pinyinHTML(py)}</p>` : ''}
      ${fr ? `<p class="muted">${esc(fr)}</p>` : ''}
    </div>`);
}

const goVoyage = v => {
  state.tab = 'accueil'; save('tab', 'accueil');
  state.lesson = null; state.fiche = null; state.rp = null; state.ev = null; state.amis = null;
  state.voyage = v;
  rerender(false); window.scrollTo(0, 0);
};

export const voyageActions = {
  'voy-open'(el) { goVoyage({ sec: el.dataset.sec || 'prep', sit: null, quiz: null }); },
  'voy-quit'() { state.voyage = null; rerender(false); },
  'voy-sec'(el) { state.voyage = { sec: el.dataset.sec, sit: null, quiz: null }; rerender(false); window.scrollTo(0, 0); },
  'voy-sit'(el) { goVoyage({ sec: 'phrases', sit: el.dataset.id, quiz: null }); },
  'voy-date'() {
    data.date = $('#voy-date')?.value || '';
    persist();
    toast(data.date ? 'Date de départ enregistrée.' : 'Date effacée.');
    rerender();
  },
  'voy-hotel'() {
    data.hotel = ($('#voy-hotel')?.value || '').trim().slice(0, 200);
    persist();
    if (data.hotel && !data.check.adresse) data.check.adresse = true;
    persist();
    toast(data.hotel ? 'Adresse enregistrée.' : 'Adresse effacée.');
    rerender();
  },
  'voy-show-hotel'() { showCard(esc(data.hotel), '', 'Emmenez-moi à cette adresse, s’il vous plaît.', hz('请带我去这个地址：')); speak('请带我去这个地址'); },
  'voy-check'(el) { data.check[el.dataset.id] = el.checked; persist(); if (el.checked) sfx('ok'); rerender(); },
  'voy-show'(el) {
    const [h, py, fr] = sitOf(el.dataset.sit).phrases[Number(el.dataset.i)];
    showCard(hz(h), py, fr);
    speak(h);
  },
  'voy-known'(el) {
    const k = `${el.dataset.sit}-${el.dataset.i}`;
    data.known[k] = !data.known[k];
    persist();
    if (data.known[k]) sfx('ok');
    rerender();
  },
  'voy-quiz'(el) { goVoyage({ sec: 'phrases', sit: el.dataset.id, quiz: newQuiz(sitOf(el.dataset.id)) }); },
  'voy-ans'(el) {
    const q = state.voyage?.quiz;
    const it = q?.items[q.pos];
    if (!it || it.picked !== null) return;
    it.picked = Number(el.dataset.k);
    const ok = it.options[it.picked].i === it.i;
    if (ok) { q.score++; data.known[`${q.sit}-${it.i}`] = true; persist(); }
    reward(ok ? 'quiz-ok' : 'quiz-ko');
    speak(it.p[0]);
    rerender();
  },
  'voy-next'() { const q = state.voyage?.quiz; if (!q) return; q.pos++; rerender(false); window.scrollTo(0, 0); },
};
