// Graphiques de l'app : une seule teinte pour les valeurs, libellés sélectifs,
// infobulle au toucher ou au survol, et tableau de secours pour les lecteurs d'écran.
import { WORDS, THEMES } from './data.js';
import { esc } from './core.js';
import { isMastered, isSeen, today } from './store.js';
import { HSK, hskKey } from './hsk.js';
import { tx, dayText, DAY_WEEKDAY, DAY_SHORT } from './i18n.js';

const WEEK = tx('L M M J V S D').split(' '); // lundi → dimanche
const DAY_LETTER = [WEEK[6], ...WEEK.slice(0, 6)];
const dateLabel = day => dayText(day, DAY_WEEKDAY);
const shortDate = day => dayText(day, DAY_SHORT);
// Une seule teinte, du clair au foncé (s = pourcentage d'accent)
const ramp = s => `color-mix(in srgb, var(--accent) ${s}%, var(--surface-2))`;
const tipAttr = text => `data-tip="${esc(text)}" aria-label="${esc(text)}" role="img"`;

/* ---------- 1. Activité de la semaine : colonnes + objectif ---------- */

export function weekChart(days, goal) {
  const W = 300, H = 138, pl = 6, pr = 6, pt = 18, pb = 22;
  const ph = H - pt - pb;
  const max = Math.max(goal * 1.15, ...days.map(d => d.n), 1);
  const y = v => pt + ph * (1 - v / max);
  const slot = (W - pl - pr) / days.length;
  const bw = slot * 0.56;
  const todayDay = today();
  const bars = days.map((d, i) => {
    const x = pl + i * slot + (slot - bw) / 2;
    const reached = d.reached ?? d.n >= goal;
    const h = d.n ? Math.max(3, ph * (d.n / max)) : 0;
    const label = `${tx('{date} : {n} réponse|{date} : {n} réponses', { date: dateLabel(d.day), n: d.n })}${reached ? tx(', objectif atteint') : ''}`;
    const isToday = d.day === todayDay;
    return `
      <rect x="${x}" y="${pt + ph - 2}" width="${bw}" height="2" rx="1" style="fill:var(--line)"/>
      ${h ? `<rect class="cw-bar ${reached ? 'reached' : ''}" x="${x}" y="${pt + ph - h}" width="${bw}" height="${h}" rx="5"
        style="fill:${reached ? 'var(--accent)' : ramp(42)}" ${tipAttr(label)} data-tip="${esc(label)}"/>` : ''}
      ${isToday && d.n ? `<text class="cw-val" x="${x + bw / 2}" y="${y(d.n) - 5}" text-anchor="middle">${d.n}</text>` : ''}
      <text class="cw-x ${isToday ? 'today' : ''}" x="${x + bw / 2}" y="${H - 6}" text-anchor="middle">${DAY_LETTER[new Date(d.day * 86400000).getUTCDay()]}</text>`;
  }).join('');
  const gy = y(goal);
  return `
    <svg class="chart chart-week" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tx('Réponses des 7 derniers jours : {liste} ; objectif {n}', { liste: days.map(d => d.n).join(', '), n: goal })}">
      <line class="cg-grid" x1="${pl}" x2="${W - pr}" y1="${y(max / 2)}" y2="${y(max / 2)}"/>
      <line class="cg-goal" x1="${pl}" x2="${W - pr}" y1="${gy}" y2="${gy}"/>
      ${bars}
    </svg>
    ${dataTable([tx('Jour'), tx('Réponses')], days.map(d => [dateLabel(d.day), d.n]), tx('Voir les valeurs'))}`;
  // (la ligne d'objectif est expliquée sous le graphique, pas dans le graphique)
}

/* ---------- 2. Carte d'activité sur 5 semaines ---------- */

export function activityMap(stats, goal) {
  const t = today();
  const start = stats[0].day;
  const dow = day => (new Date(day * 86400000).getUTCDay() + 6) % 7; // lundi = 0
  const monday = start - dow(start);
  const cols = Math.floor((t - monday) / 7) + 1;
  const byDay = Object.fromEntries(stats.map(s => [s.day, s]));
  const level = n => (!n ? 0 : n < goal / 2 ? 1 : n < goal ? 2 : n < goal * 2 ? 3 : 4);
  const ALPHA = [0, 28, 48, 72, 100];
  let cells = '';
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < 7; r++) {
      const day = monday + c * 7 + r;
      if (day > t || day < start) { cells += '<i class="hm empty"></i>'; continue; }
      const n = byDay[day]?.n || 0;
      const l = level(n);
      const label = tx('{date} : {n} réponse|{date} : {n} réponses', { date: dateLabel(day), n });
      cells += `<i class="hm ${day === t ? 'today' : ''}" style="background:${l ? ramp(ALPHA[l]) : 'var(--surface-2)'}" data-tip="${esc(label)}" aria-label="${esc(label)}"></i>`;
    }
  }
  const legend = ALPHA.map(a => `<i style="background:${a ? ramp(a) : 'var(--surface-2)'}"></i>`).join('');
  return `
    <div class="hm-wrap" role="img" aria-label="${tx('Activité sur {n} jours : {k} jours actifs', { n: stats.length, k: stats.filter(s => s.n).length })}">
      <div class="hm-days"><span>${WEEK[0]}</span><span></span><span>${WEEK[2]}</span><span></span><span>${WEEK[4]}</span><span></span><span>${WEEK[6]}</span></div>
      <div class="hm-grid" style="grid-template-columns: repeat(${cols}, 1fr)">${cells}</div>
    </div>
    <div class="chart-legend small"><span>${tx('Moins')}</span><span class="swatches">${legend}</span><span>${tx('Plus')}</span></div>`;
}

/* ---------- 3. Précision sur 14 jours : courbe ---------- */

export function accuracyChart(stats) {
  const withData = stats.filter(s => s.n > 0);
  if (!withData.length) return `<p class="muted small chart-empty">${tx('Pas encore de réponses sur ces 14 derniers jours.')}</p>`;
  const W = 300, H = 140, pl = 30, pr = 10, pt = 10, pb = 22;
  const pw = W - pl - pr, ph = H - pt - pb;
  const x = i => pl + (stats.length === 1 ? pw / 2 : (i * pw) / (stats.length - 1));
  const y = p => pt + ph * (1 - p);
  let d = '', open = false;
  const dots = [];
  stats.forEach((s, i) => {
    if (!s.n) { open = false; return; }
    const p = s.ok / s.n;
    d += `${open ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p).toFixed(1)} `;
    open = true;
    const label = tx('{date} : {pct} % de bonnes réponses ({n} réponse)|{date} : {pct} % de bonnes réponses ({n} réponses)', { date: shortDate(s.day), pct: Math.round(p * 100), n: s.n });
    dots.push(`<circle class="ac-dot" cx="${x(i).toFixed(1)}" cy="${y(p).toFixed(1)}" r="4" data-tip="${esc(label)}" aria-label="${esc(label)}" role="img"/>`);
  });
  const last = [...stats].reverse().find(s => s.n);
  const lastP = last ? Math.round((last.ok / last.n) * 100) : null;
  return `
    <svg class="chart chart-line" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tx('Pourcentage de bonnes réponses sur 14 jours, dernier : {n} %', { n: lastP })}">
      ${[1, 0.5, 0].map(p => `<line class="cg-grid" x1="${pl}" x2="${W - pr}" y1="${y(p)}" y2="${y(p)}"/>
        <text class="cg-lbl" x="${pl - 6}" y="${y(p) + 4}" text-anchor="end">${p * 100} %</text>`).join('')}
      <path class="ac-line" d="${d.trim()}"/>
      ${dots.join('')}
      ${lastP !== null ? `<text class="cw-val" x="${x(stats.indexOf(last)) - 4}" y="${y(last.ok / last.n) - 9}" text-anchor="end">${lastP} %</text>` : ''}
      <text class="cg-lbl" x="${pl}" y="${H - 6}">${shortDate(stats[0].day)}</text>
      <text class="cg-lbl" x="${W - pr}" y="${H - 6}" text-anchor="end">${tx('aujourd’hui')}</text>
    </svg>`;
}

/* ---------- 4. Mots par thème : barres empilées (maîtrisés / en cours) ---------- */

export function themeBars() {
  // Les thèmes des HSK 4 à 6 n'apparaissent qu'une fois commencés
  return THEMES.filter(t => !t.lv || WORDS.some(w => w.theme === t.id && isSeen(w))).map(t => {
    const ws = WORDS.filter(w => w.theme === t.id);
    const total = ws.length;
    const m = ws.filter(isMastered).length;
    const s = ws.filter(w => isSeen(w) && !isMastered(w)).length;
    const pm = (m / total) * 100, ps = (s / total) * 100;
    const label = tx('{theme} : {m} maîtrisé, {s} en cours, sur {total}|{theme} : {m} maîtrisés, {s} en cours, sur {total}', { theme: t.name, n: m, m, s, total });
    return `
      <div class="theme-stat" data-tip="${esc(label)}" aria-label="${esc(label)}" role="img">
        <span class="ts-name">${t.name}</span>
        <div class="tbar"><i class="m" style="width:${pm}%"></i><i class="s" style="width:${ps}%"></i></div>
        <span class="num">${m}<small>/${total}</small></span>
      </div>`;
  }).join('');
}

/* ---------- 4 bis. Niveaux HSK (examen officiel) : mêmes barres, sur les mots de la liste que l'app enseigne ---------- */

export function hskBars() {
  const byKey = new Map();
  for (const w of WORDS) { const k = hskKey(w.hanzi); if (k) byKey.set(k, [...(byKey.get(k) || []), w]); }
  // Une entrée compte quand chacune de ses parties (因为……所以……) a un mot qui remplit la condition
  const every = (e, ok) => e.split('……').filter(Boolean).every(p => (byKey.get(p) || []).some(ok));
  return Object.keys(HSK).map(lv => {
    const taught = HSK[lv].filter(e => every(e, () => true));
    const total = taught.length;
    const m = taught.filter(e => every(e, isMastered)).length;
    const s = taught.filter(e => every(e, isSeen)).length - m;
    const label = tx('HSK {lv} : {m} maîtrisé, {s} en cours, sur {total}|HSK {lv} : {m} maîtrisés, {s} en cours, sur {total}', { lv, n: m, m, s, total });
    return `
      <div class="theme-stat" data-tip="${esc(label)}" aria-label="${esc(label)}" role="img">
        <span class="ts-name">HSK ${lv}</span>
        <div class="tbar"><i class="m" style="width:${(m / total) * 100}%"></i><i class="s" style="width:${(s / total) * 100}%"></i></div>
        <span class="num">${m}<small>/${total}</small></span>
      </div>${total < HSK[lv].length ? `<p class="muted small">${tx('L’app enseigne {k} des {n} mots du HSK {lv}.', { k: total, n: HSK[lv].length, lv })}</p>` : ''}`;
  }).join('');
}

/* ---------- 5. Tons confondus : matrice (ligne = entendu, colonne = choisi) ---------- */

export function toneMatrix(count) {
  let worst = null;
  const rows = [1, 2, 3, 4].map(a => {
    const rowTotal = [1, 2, 3, 4].reduce((s, b) => s + count(a, b), 0);
    const cells = [1, 2, 3, 4].map(b => {
      const c = count(a, b);
      const share = rowTotal ? c / rowTotal : 0;
      const diag = a === b;
      if (!diag && c && (!worst || c > worst.c)) worst = { a, b, c };
      const label = tx('Ton {a} entendu, ton {b} choisi : {c} fois', { a, b, c }) + (rowTotal ? ` (${tx('{pct} % des réponses au ton {a}', { pct: Math.round(share * 100), a })})` : '');
      const bg = diag ? 'transparent' : ramp(Math.round(Math.min(share, 0.75) * 100));
      return `<td class="${diag ? 'diag' : ''} ${worst && worst.a === a && worst.b === b ? 'worst' : ''}" style="background:${bg}" data-tip="${esc(label)}" aria-label="${esc(label)}" role="img">
        ${rowTotal ? `<b>${Math.round(share * 100)}</b><small>%</small>` : '<span class="muted">·</span>'}</td>`;
    }).join('');
    return `<tr><th class="t${a}" scope="row">${a}</th>${cells}<td class="rowN">${rowTotal}</td></tr>`;
  }).join('');
  return `
    <table class="tone-matrix chart-matrix" aria-label="${tx('Tons entendus et tons choisis')}">
      <thead><tr><th></th><th colspan="4" class="axis">${tx('ton choisi →')}</th><th></th></tr>
      <tr><th class="axis">${tx('entendu ↓')}</th>${[1, 2, 3, 4].map(b => `<th class="t${b}" scope="col">${b}</th>`).join('')}<th class="rowN-h">n</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="chart-legend small"><span class="diag-key"></span> ${tx('bonne réponse')} <span class="swatches">${[0, 25, 50, 75].map(p => `<i style="background:${ramp(p)}"></i>`).join('')}</span> ${tx('erreur plus fréquente')}</div>`;
}

/* ---------- Tableau de secours (lecteurs d'écran, lecture détaillée) ---------- */

export function dataTable(head, rows, summary = tx('Voir les valeurs')) {
  return `<details class="chart-table"><summary class="small">${summary}</summary>
    <table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></details>`;
}

/* ---------- Infobulles : au toucher ou au survol ---------- */

let tipEl = null, tipTimer = null;
export function initChartTips() {
  tipEl = document.createElement('div');
  tipEl.className = 'chart-tip';
  tipEl.setAttribute('role', 'status');
  document.body.appendChild(tipEl);
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest?.('[data-tip]');
    if (!el) { hideTip(); return; }
    showTip(el, el.dataset.tip);
  });
}
function showTip(el, text) {
  const r = el.getBoundingClientRect();
  const w = Math.min(260, window.innerWidth - 24);
  const cx = Math.min(Math.max(r.left + r.width / 2, w / 2 + 12), window.innerWidth - w / 2 - 12);
  tipEl.textContent = text;
  tipEl.style.maxWidth = `${w}px`;
  tipEl.style.left = `${cx}px`;
  tipEl.style.top = `${Math.max(12, r.top - 10)}px`;
  tipEl.classList.add('show');
  clearTimeout(tipTimer);
  tipTimer = setTimeout(hideTip, 2600);
}
function hideTip() { tipEl?.classList.remove('show'); }
