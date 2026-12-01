// Résultat d'une prononciation (exercice « Prononcer » et fiche d'un mot), noté automatiquement.
import { esc, hz, pinyinHTML } from '../core.js';
import { TONE_SHAPE_FR } from '../tons-voix.js';

const nth = n => `${n}<sup>${n === 1 ? 'er' : 'e'}</sup> ton`;

// res : { method, ok, heard?, reason?, sylls? } ; w : le mot prononcé
export function speakResultHTML(res, w) {
  if (!res) return '';
  if (res.method === 'auto') {
    return res.ok
      ? '<div class="quiz-fb ok">Parfait, c’est bien prononcé !</div>'
      : `<div class="quiz-fb ko column"><span>Pas tout à fait${res.heard ? ` : j’ai entendu <b class="hz">${hz(res.heard)}</b>` : ''}.</span><span class="small muted">Écoutez le modèle, puis réessayez.</span></div>`;
  }
  if (res.reason === 'silence') {
    return '<div class="quiz-fb ko column"><span>Je n’ai rien entendu.</span><span class="small muted">Parlez près du micro, juste après l’avoir touché.</span></div>';
  }
  // Analyse des tons : une pastille par syllabe
  const sylls = w.py.split(/[\s|]+/).filter(Boolean);
  const chips = [], tips = [];
  (res.sylls || []).forEach((x, i) => {
    const syl = sylls[i] || '';
    if (x.expected === 5) { chips.push(`<span class="syl">${pinyinHTML(syl)}<small>ton neutre</small></span>`); return; }
    const say = x.ok ? `${nth(x.expected)} ✓` : x.heard ? `entendu : ${nth(x.heard)}` : 'pas assez net';
    chips.push(`<span class="syl ${x.ok ? 'ok' : 'ko'}">${pinyinHTML(syl)}<small>${say}</small></span>`);
    const sandhi = syl.endsWith('3') && x.expected === 2 ? ' (devant un 3e ton)' : '';
    if (!x.ok) tips.push(`${pinyinHTML(syl)} : il faut un ${nth(x.expected)}${sandhi}, ${esc(TONE_SHAPE_FR[x.expected])}.`);
  });
  return `
    <div class="quiz-fb ${res.ok ? 'ok' : 'ko'} column">
      <span>${res.ok ? 'Bravo, les tons sont justes !' : 'Pas tout à fait : écoutez le modèle, puis réessayez.'}</span>
      <div class="syls">${chips.join('')}</div>
      ${tips.length ? `<span class="small">${tips.join('<br>')}</span>` : ''}
    </div>`;
}
