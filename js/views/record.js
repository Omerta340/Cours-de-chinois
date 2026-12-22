// Résultat d'une prononciation (exercice « Prononcer » et fiche d'un mot), noté automatiquement.
// Avec l'analyse des tons : la courbe de la voix par-dessus la mélodie attendue, et la voix à réécouter.
import { esc, hz, icon, pinyinHTML, pinyinText, contourSVG, speakThen } from '../core.js';
import { TONE_SHAPE_FR, expectedTones } from '../tons-voix.js';
import { tonesOf } from '../pinyin.js';
import { hasVoiceOf, playMyVoice, primeMyVoice } from '../speech.js';
import { starsHTML } from '../writer.js';
import { tx } from '../i18n.js';

const nth = n => tx('{n}<sup>er</sup> ton|{n}<sup>e</sup> ton', { n });
const syllsOf = w => w.py.split(/[\s|]+/).filter(Boolean);

/* ---------- La mélodie attendue (indice) ---------- */

// La forme de chaque ton sur l'échelle de 1 (grave) à 5 (aigu) ; au milieu d'un mot, le 3e ton reste bas
const CHAO = { 1: [5, 5], 2: [3, 5], 3: [2, 1, 4], 4: [5, 1], 5: [3] };
const HALF_THIRD = [2, 1];

// Une pastille par syllabe : le pinyin et la courbe du ton à faire (avec la règle 3e + 3e ton)
export function toneGuideHTML(w, { tips = false } = {}) {
  const sylls = syllsOf(w);
  const want = expectedTones(tonesOf(w.py));
  const chips = want.map((t, i) => {
    const last = i === want.length - 1;
    const half = t === 3 && !last;
    const sandhi = tonesOf(w.py)[i] === 3 && t === 2;
    const label = t === 5 ? tx('ton neutre') : sandhi ? tx('2<sup>e</sup> ton (3 + 3)') : half ? tx('3<sup>e</sup> ton, bas') : nth(t);
    return `<span class="tg-syl t${t}">${pinyinHTML(sylls[i] || '')}${contourSVG(half ? HALF_THIRD : CHAO[t], t)}<small>${label}</small></span>`;
  });
  const lines = tips ? want.map((t, i) => {
    if (t === 5) return tx('{syl} : léger et court, sans forcer.', { syl: pinyinHTML(sylls[i] || '') });
    const half = t === 3 && i < want.length - 1;
    const sandhi = tonesOf(w.py)[i] === 3 && t === 2;
    const how = half ? tx('restez bas, sans remonter (le mot continue)') : esc(TONE_SHAPE_FR[t]);
    return tx('{syl} : {txt}.', { syl: pinyinHTML(sylls[i] || ''), txt: sandhi ? tx('se dit comme un 2e ton, car un 3e ton suit') : `${nth(t)}, ${how}` });
  }) : [];
  return `
    <div class="tone-guide">
      <div class="tg-row">${chips.join('')}</div>
      ${lines.length ? `<p class="small tg-tips">${lines.join('<br>')}</p>` : ''}
    </div>`;
}

/* ---------- La courbe de la voix ---------- */

// Une courbe lisse qui passe par tous les points (Catmull-Rom)
function smooth(P) {
  if (P.length < 2) return '';
  let d = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

// plot : { pts (demi-tons trame par trame, null = silence), segs, model } ; sylls : le résultat par syllabe
function pitchPlotSVG(plot, sylls, labels) {
  const pts = plot?.pts || [];
  if (pts.filter(v => v !== null).length < 6) return '';
  const W = 320, H = 132, L = 6, R = 6, T = 22, B = 8;
  const n = pts.length;
  const x = i => L + (i * (W - L - R)) / Math.max(1, n - 1);
  const vals = pts.filter(v => v !== null);
  (plot.model || []).forEach(m => m && vals.push(...m.ys));
  const lo = Math.max(-12, Math.min(-4, ...vals) - 1), hi = Math.min(12, Math.max(4, ...vals) + 1);
  const y = v => T + ((hi - Math.max(lo, Math.min(hi, v))) * (H - T - B)) / (hi - lo);
  // Les syllabes : une bande chacune, bonne ou à reprendre, et son pinyin au-dessus
  const bands = (plot.segs || []).map(([a, b], k) => {
    const r = sylls[k];
    if (!r) return '';
    const cls = r.expected === 5 ? 'n' : r.ok ? 'ok' : 'ko';
    const x0 = x(Math.max(0, a)), x1 = x(Math.min(n - 1, b));
    return `<rect class="pb ${cls}" x="${x0.toFixed(1)}" y="${T - 2}" width="${Math.max(4, x1 - x0).toFixed(1)}" height="${H - T - B + 4}" rx="8"/>
      <text class="pl t${r.expected}" x="${((x0 + x1) / 2).toFixed(1)}" y="${T - 7}">${esc(labels[k] || '')}</text>`;
  }).join('');
  // La mélodie attendue de chaque ton, à l'endroit de sa syllabe
  const model = (plot.model || []).map(m => {
    if (!m) return '';
    const P = m.ys.map((v, k) => [x(m.from + (0.12 + (0.76 * (k + 0.5)) / 5) * (m.to - m.from)), y(v)]);
    return `<path class="pm t${m.tone}" d="${smooth(P)}"/>`;
  }).join('');
  // La voix : une ligne, coupée pendant les silences
  let d = '', pen = false;
  pts.forEach((v, i) => {
    if (v === null) { pen = false; return; }
    d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
    pen = true;
  });
  return `
    <figure class="pitch-plot">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${tx('La courbe de votre voix comparée à la mélodie attendue de chaque ton')}">
        <line class="pg" x1="${L}" x2="${W - R}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}"/>
        ${bands}${model}
        <path class="pv" d="${d}"/>
      </svg>
      <figcaption class="small muted"><i class="lg-v"></i> ${tx('votre voix')} <i class="lg-m"></i> ${tx('la mélodie attendue')}</figcaption>
    </figure>`;
}

// Réécouter sa voix, ou l'entendre juste après le modèle
const voiceToolsHTML = w => (hasVoiceOf(w.hanzi) ? `
  <div class="voice-tools">
    <button class="btn small ghost" data-act="voice-mine">${icon('play')} ${tx('Ma voix')}</button>
    <button class="btn small ghost" data-act="voice-compare" data-hz="${esc(w.hanzi)}">${icon('sound')} ${tx('Modèle puis ma voix')}</button>
  </div>` : '');

/* ---------- Le résultat ---------- */

// Ce qu'il faut changer : CONSEIL[ton attendu][ton entendu]
const CONSEIL = {
  1: { 2: tx('Votre voix monte : tenez la même note, haute, du début à la fin.'), 3: tx('Votre voix est trop basse : montez d’un cran et tenez la note.'), 4: tx('Votre voix redescend : gardez-la haute jusqu’au bout.') },
  2: { 1: tx('Votre voix reste plate : faites-la grimper, comme pour dire « hein ? ».'), 3: tx('Votre voix descend trop longtemps : montez plus tôt.'), 4: tx('Votre voix descend : faites l’inverse, partez du milieu et montez.') },
  3: { 1: tx('Votre voix est trop haute : descendez dans le grave et restez-y.'), 2: tx('Vous montez trop tôt : descendez d’abord bien bas.'), 4: tx('Vous partez de trop haut : commencez au milieu, puis restez dans le grave.') },
  4: { 1: tx('Votre voix reste plate : laissez-la tomber d’un coup, comme un ordre.'), 2: tx('Votre voix monte : partez du plus haut et laissez-la tomber.'), 3: tx('Vous partez trop bas : attaquez haut, puis tombez d’un coup sec.') },
};

// res : { method, ok, heard?, reason?, sylls?, plot? } ; w : le mot prononcé
export function speakResultHTML(res, w) {
  if (!res) return '';
  if (res.method === 'auto') {
    return res.ok
      ? `<div class="quiz-fb ok">${tx('Parfait, c’est bien prononcé !')}</div>`
      : `<div class="quiz-fb ko column"><span>${res.heard ? tx('Pas tout à fait : j’ai entendu {hz}.', { hz: `<b class="hz">${hz(res.heard)}</b>` }) : tx('Pas tout à fait.')}</span><span class="small muted">${tx('Écoutez le modèle, puis réessayez.')}</span></div>`;
  }
  if (res.reason === 'silence') {
    return `<div class="quiz-fb ko column"><span>${tx('Je n’ai rien entendu.')}</span><span class="small muted">${tx('Parlez près du micro, juste après l’avoir touché.')}</span>${voiceToolsHTML(w)}</div>`;
  }
  // Analyse des tons : une pastille par syllabe
  const sylls = syllsOf(w);
  const chips = [], tips = [];
  const all = res.sylls || [];
  all.forEach((x, i) => {
    const syl = sylls[i] || '';
    if (x.expected === 5) { chips.push(`<span class="syl">${pinyinHTML(syl)}<small>${tx('ton neutre')}</small></span>`); return; }
    const say = x.ok ? `${nth(x.expected)} ✓` : x.heard ? tx('entendu : {ton}', { ton: nth(x.heard) }) : tx('pas assez net');
    chips.push(`<span class="syl ${x.ok ? 'ok' : 'ko'}">${pinyinHTML(syl)}<small>${say}</small></span>`);
    const sandhi = syl.endsWith('3') && x.expected === 2 ? ' ' + tx('(devant un 3e ton)') : '';
    if (!x.ok) tips.push(tx('{syl} : il faut un {ton}{sandhi}, {forme}.', { syl: pinyinHTML(syl), ton: nth(x.expected), sandhi, forme: esc(TONE_SHAPE_FR[x.expected]) }) + (x.heard ? ` ${esc(CONSEIL[x.expected][x.heard])}` : ''));
  });
  // Les étoiles de l'essai : toutes les syllabes justes, la moitié, ou moins
  const scored = all.filter(x => x.expected !== 5);
  const good = scored.filter(x => x.ok).length;
  const stars = !scored.length ? 0 : good === scored.length ? 3 : good * 2 >= scored.length ? 2 : 1;
  return `
    <div class="quiz-fb ${res.ok ? 'ok' : 'ko'} column">
      <span class="voice-head">${stars ? starsHTML(stars) : ''}<span>${res.partial ? tx('Phrase réussie ! Les syllabes en rouge sont à reprendre.') : res.ok ? tx('Bravo, les tons sont justes !') : tx('Pas tout à fait : écoutez le modèle, puis réessayez.')}</span></span>
      ${pitchPlotSVG(res.plot, all, sylls.map(pinyinText))}
      <div class="syls">${chips.join('')}</div>
      ${tips.length ? `<span class="small">${tips.join('<br>')}</span>` : ''}
      ${voiceToolsHTML(w)}
    </div>`;
}

/* ---------- Le niveau du micro ---------- */

// Le bouton du micro grossit avec la voix (sans redessiner la page)
export function micLevel(el) {
  if (!el) return () => {};
  el.classList.add('lvl');
  return v => el.style.setProperty('--lvl', v.toFixed(2));
}

export const recordActions = {
  'voice-mine'(el) {
    el.classList.add('on');
    playMyVoice(() => el.classList.remove('on'));
  },
  'voice-compare'(el) {
    el.classList.add('on');
    primeMyVoice(); // iOS : le son de la voix doit s'ouvrir pendant l'appui
    speakThen(el.dataset.hz, () => playMyVoice(() => el.classList.remove('on')));
  },
};
