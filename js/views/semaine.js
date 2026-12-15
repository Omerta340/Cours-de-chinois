// Bilan de la semaine : chaque lundi, une carte sur l'Accueil résume la semaine passée.
// Au début de chaque semaine, on garde une photo des compteurs (XP, mots, parties…) ;
// la semaine suivante, la différence donne le bilan. Les jours actifs viennent du journal d'activité.
import { WORDS } from '../data.js';
import { load, save, hz, icon, art, openSheet, closeSheet, state, rerender } from '../core.js';
import { today, isSeen, isMastered, activityOn, goalReached, dueWords, hardWords, streak } from '../store.js';
import { xp, brevetCount } from '../game.js';
import { UNITS, partsDone, unitsDone, errorCount } from '../serie.js';
import { serieActions } from './serie.js';
import { startReview } from './mots.js';
import { locale, tx } from '../i18n.js';

const DAYS = tx('L M M J V S D').split(' ');
// Le lundi de la semaine d'un jour (jours comptés depuis 1970, lundi = début de semaine)
const mondayOf = d => d - ((new Date(d * 86400000).getUTCDay() + 6) % 7);
const totalsNow = () => ({
  xp: xp(), seen: WORDS.filter(isSeen).length, mastered: WORDS.filter(isMastered).length,
  parts: UNITS.reduce((a, u) => a + partsDone(u), 0), units: unitsDone(), brevets: brevetCount(),
});

function activityBetween(from, to) {
  const days = [];
  let n = 0, ok = 0, goal = 0;
  for (let d = from; d <= to; d++) {
    const a = activityOn(d);
    days.push(a.n > 0);
    n += a.n; ok += a.ok;
    if (goalReached(d)) goal++;
  }
  return { days, n, ok, goal };
}

// À l'ouverture de l'app : une nouvelle semaine a commencé ? On fait le bilan de la précédente.
export function trackWeek() {
  const week = mondayOf(today());
  const cur = load('semaine', null);
  if (cur?.week === week) return;
  const now = totalsNow();
  const bilans = load('bilans', []);
  const from = cur ? cur.week : week - 7;
  const act = activityBetween(from, week - 1);
  // Sans photo du début (première semaine avec cette version), le bilan se limite aux jours d'activité
  const diff = cur ? Object.fromEntries(Object.keys(now).map(k => [k, Math.max(0, now[k] - (cur.start[k] || 0))])) : null;
  if (act.n > 0 || (diff && diff.xp > 0)) {
    save('bilans', [{ from, to: week - 1, ...act, diff, read: false }, ...bilans].slice(0, 8));
  }
  save('semaine', { week, start: now });
}

const latest = () => {
  const b = load('bilans', []);
  return b[0] && b[0].to >= mondayOf(today()) - 1 ? b[0] : null;
};
const dateFr = (d, opts) => new Date(d * 86400000).toLocaleDateString(locale, { timeZone: 'UTC', ...opts });
const rangeText = b => (b.to - b.from > 6
  ? tx('depuis le {date}', { date: dateFr(b.from, { day: 'numeric', month: 'long' }) })
  : tx('du {debut} au {fin}', { debut: dateFr(b.from, { day: 'numeric' }), fin: dateFr(b.to, { day: 'numeric', month: 'long' }) }));

// Carte de l'Accueil : la semaine passée, jusqu'à ce qu'on l'ait lue
export function weekCardHTML() {
  const b = latest();
  if (!b || b.read) return '';
  const active = b.days.filter(Boolean).length;
  const words = ` · ${b.diff ? tx('{n} mot appris|{n} mots appris', { n: b.diff.seen }) : tx('{n} réponse|{n} réponses', { n: b.n })}`;
  return `
    <button class="card next-lesson week-card" data-act="semaine-open">
      <span class="lesson-seal"><span class="hz">${hz('周')}</span></span>
      <span class="lesson-meta"><small>${tx('Votre semaine')} · ${rangeText(b)}</small><b>${tx('{n} jour sur {total}|{n} jours sur {total}', { n: active, total: b.days.length })}${words}</b></span>
      <span class="go">${icon('play')}</span>
    </button>`;
}

// Une ligne du bilan, comparée à la semaine d'avant
function row(label, value, before, suffix = '') {
  const cmp = before === undefined || before === null ? ''
    : value > before ? `<em class="wk-up">↑ ${tx('{n} de plus que la semaine d’avant', { n: value - before })}</em>`
    : value < before ? `<em class="wk-down">↓ ${tx('{n} de moins', { n: before - value })}</em>` : `<em>${tx('comme la semaine d’avant')}</em>`;
  return `<div class="wk-row"><span>${label}</span><b>${value}${suffix}</b>${cmp}</div>`;
}

function sheetHTML(b, prev) {
  const active = b.days.filter(Boolean).length;
  const prevActive = prev?.days.filter(Boolean).length;
  const pct = b.n ? Math.round((b.ok / b.n) * 100) : 0;
  const prevPct = prev?.n ? Math.round((prev.ok / prev.n) * 100) : null;
  const d = b.diff, p = prev?.diff;
  const due = dueWords().length;
  const errs = errorCount();
  const praise = active >= 6 ? tx('Une semaine exemplaire, bravo !') : active >= 4 ? tx('Belle régularité, continuez !') : active >= 1 ? tx('Chaque jour compte : visez un jour de plus cette semaine.') : tx('Une nouvelle semaine commence : on s’y remet ensemble ?');
  return `
    <div class="sheet-list week-sheet">
      <h2>${tx('Votre semaine')} <span class="hz-inline">${hz('一周')}</span></h2>
      <p class="small muted">${rangeText(b).replace(/^./, c => c.toUpperCase())}</p>
      ${b.days.length === 7 ? `<div class="wk-days">${b.days.map((on, i) => `<span class="${on ? 'on' : ''}">${DAYS[i]}</span>`).join('')}</div>` : ''}
      <p class="wk-praise">${art('lanterne')} ${praise}</p>
      <div class="wk-grid">
        ${row(tx('Jours d’entraînement'), active, prevActive, ` / ${b.days.length}`)}
        ${row(tx('Objectif du jour atteint'), b.goal, prev?.goal, ` ${tx('j')}`)}
        ${d ? row(tx('Mots appris'), d.seen, p?.seen) : ''}
        ${d ? row(tx('Mots maîtrisés'), d.mastered, p?.mastered) : ''}
        ${d ? row(tx('Parties de la série'), d.parts, p?.parts) : ''}
        ${d && d.units ? row(tx('Unités terminées'), d.units, p?.units) : ''}
        ${d && d.brevets ? row(tx('Brevets'), d.brevets, p?.brevets) : ''}
        ${d ? row(tx('XP gagnés'), d.xp, p?.xp) : ''}
        ${row(tx('Réponses'), b.n, prev?.n)}
        ${b.n ? row(tx('Réponses justes'), pct, prevPct, ' %') : ''}
      </div>
      ${d ? '' : `<p class="small muted">${tx('Dès la semaine prochaine, le bilan comptera aussi les mots appris, les parties et l’XP.')}</p>`}
      ${due || errs ? `
        <h3 class="section-title">${tx('À revoir cette semaine')}</h3>
        <div class="slim-list">
          ${due ? `<button class="slim-row" data-act="semaine-review">${art('revision')}<span><b>${tx('{n} mot à réviser|{n} mots à réviser', { n: due })}</b> · ${tx('les révisions du jour')}</span>${icon('play')}</button>` : ''}
          ${errs ? `<button class="slim-row" data-act="semaine-erreurs">${hz('错')}<span><b>${tx('{n} erreur à retravailler|{n} erreurs à retravailler', { n: errs })}</b> · ${tx('Mes erreurs')}</span>${icon('play')}</button>` : ''}
        </div>` : ''}
    </div>`;
}

/* ---------- Bilan du mois : même principe, carte sur l'Accueil les 7 premiers jours du mois ---------- */

const ymd = d => new Date(d * 86400000);
const firstOfMonth = d => d - ymd(d).getUTCDate() + 1;
const hardIds = () => hardWords(1e6).map(w => w.id);

export function trackMonth() {
  const month = firstOfMonth(today());
  const cur = load('mois', null);
  if (cur?.month === month) return;
  const now = totalsNow();
  const from = cur ? cur.month : firstOfMonth(month - 1);
  const act = activityBetween(from, month - 1);
  const diff = cur ? Object.fromEntries(Object.keys(now).map(k => [k, Math.max(0, now[k] - (cur.start[k] || 0))])) : null;
  const still = new Set(hardIds());
  const beaten = cur?.hard ? cur.hard.filter(id => !still.has(id)).length : null;
  if (act.n > 0) save('bilanMois', { from, to: month - 1, ...act, diff, beaten, streak: streak(), read: false });
  save('mois', { month, start: now, hard: [...still] });
}

const monthName = b => dateFr(b.from, { month: 'long', year: 'numeric' });
const monthBilan = () => {
  const b = load('bilanMois', null);
  return b && b.to === firstOfMonth(today()) - 1 ? b : null;
};

export function monthCardHTML() {
  const b = monthBilan();
  if (!b || b.read || ymd(today()).getUTCDate() > 7) return '';
  return `
    <button class="card next-lesson week-card month-card" data-act="mois-open">
      <span class="lesson-seal"><span class="hz">${hz('月')}</span></span>
      <span class="lesson-meta"><small>${tx('Votre mois')} · ${monthName(b)}</small><b>${tx('{n} jour actif|{n} jours actifs', { n: b.days.filter(Boolean).length })}${b.diff ? ` · ${tx('{n} mot appris|{n} mots appris', { n: b.diff.seen })}` : ''}</b></span>
      <span class="go">${icon('play')}</span>
    </button>`;
}

function monthSheetHTML(b) {
  const active = b.days.filter(Boolean).length;
  const pct = b.n ? Math.round((b.ok / b.n) * 100) : 0;
  const d = b.diff;
  const line = (label, value) => `<div class="wk-row"><span>${label}</span><b>${value}</b></div>`;
  return `
    <div class="sheet-list week-sheet">
      <h2>${tx('Votre mois')} <span class="hz-inline">${hz('一个月')}</span></h2>
      <p class="small muted">${monthName(b).replace(/^./, c => c.toUpperCase())}</p>
      <div class="wk-grid">
        ${line(tx('Jours d’entraînement'), `${active} / ${b.days.length}`)}
        ${line(tx('Série en fin de mois'), tx('{n} jour|{n} jours', { n: b.streak }))}
        ${d ? line(tx('Mots appris'), d.seen) : ''}
        ${d ? line(tx('Mots maîtrisés'), d.mastered) : ''}
        ${b.beaten !== null ? line(tx('Mots difficiles vaincus'), b.beaten) : ''}
        ${d ? line(tx('XP gagnés'), d.xp) : ''}
        ${line(tx('Réponses'), b.n)}
        ${b.n ? line(tx('Réponses justes'), `${pct} %`) : ''}
      </div>
      ${d ? '' : `<p class="small muted">${tx('Dès le mois prochain, le bilan comptera aussi les mots appris et les mots difficiles vaincus.')}</p>`}
      <button class="btn wide" data-act="share-progress">${art('photo')} ${tx('Partager ma carte de progrès')}</button>
    </div>`;
}

export const semaineActions = {
  'mois-open'() {
    const b = load('bilanMois', null);
    if (!b) return;
    openSheet(monthSheetHTML(b));
    save('bilanMois', { ...b, read: true });
    document.querySelector('.month-card')?.remove();
  },
  'semaine-open'() {
    const all = load('bilans', []);
    const b = all[0];
    if (!b) return;
    openSheet(sheetHTML(b, all[1]));
    // Lue : la carte quitte l'Accueil
    b.read = true;
    save('bilans', all);
    document.querySelector('.week-card')?.remove();
  },
  'semaine-review'() { closeSheet(); state.tab = 'accueil'; startReview(); rerender(false); window.scrollTo(0, 0); },
  'semaine-erreurs'() { closeSheet(); serieActions['serie-erreurs'](); },
};
