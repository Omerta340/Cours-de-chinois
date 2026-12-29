// Les poèmes vivants : dix poèmes des Tang, chacun dans son paysage animé (js/paysages.js). On écoute, on lit, puis on récite vers par vers.
import { esc, hz, showHz, icon, sayBtn, pinyinHTML, speakAll, load, save, state, rerender, toast } from '../core.js';
import { canPractiseSpeaking, canAnalyse, checkWord, stopVoice, speakErrorMessage } from '../speech.js';
import { isRecordingVoice } from '../tons-voix.js';
import { speakResultHTML, micLevel } from './record.js';
import { reward } from '../game.js';
import { confetti, sfx } from '../fx.js';
import { POEMES } from '../poemes.js';
import { PAYSAGES } from '../paysages.js'; // déclare aussi <paysage-vif>
import { tx } from '../i18n.js';

const recites = load('poemes', {}); // poème → vers déjà récités
const nb = p => (recites[p.id] || []).length, su = p => nb(p) === p.v.length;
let ouvert = null, mode = 'lire', lu = -1, vus = {}, res = {}, ecoute = -1; // vus : caractères dévoilés par vers, quand on récite

const nouveau = () => { stopVoice(); speakAll([]); lu = -1; vus = {}; res = {}; ecoute = -1; };
export const sceneHTML = p => `<div class="po-scene"><img src="art/poemes/${p.id}.webp" alt="" width="1014" height="780">${PAYSAGES.includes(p.id) ? `<paysage-vif data-id="${p.id}"></paysage-vif>` : ''}</div>`;

export const carteHTML = (p, act, coche) => `
      <button class="po-carte" data-act="${act}" data-id="${p.id}"><img src="art/poemes/p-${p.id}.webp" alt="" loading="lazy" width="429" height="330">
        <span class="po-nom"><b class="hz">${showHz(p.hz)}</b><small>${esc(p.fr)}</small></span>${coche ? `<i class="cr-lu" role="img" aria-label="${coche}">✓</i>` : ''}</button>`;

const listeHTML = () => `
    <p class="muted">${tx('Dix poèmes que tous les Chinois connaissent par cœur. Écoutez, lisez, puis récitez-les.')}</p>
    <div class="po-liste">${POEMES.map(p => carteHTML(p, 'po-ouvre', su(p) && tx('Su par cœur'))).join('')}</div>`;

// Un vers caché : ses premiers caractères, puis un rond par caractère à retrouver
const cache = (h, n) => { let k = 0; return [...h].map(c => (/\p{Script=Han}/u.test(c) ? (k++ < n ? showHz(c) : '○') : c)).join(''); };
function versHTML(p, [h, py, fr], i) {
  const dit = mode === 'dire', fait = (recites[p.id] || []).includes(i), ouvre = !dit || res[i]?.ok || (vus[i] || 1) >= h.replace(/\P{Script=Han}/gu, '').length;
  return `<div class="po-vers ${lu === i ? 'lu' : ''}">
      <div class="sentence"><div><span class="hz">${ouvre ? hz(h, py) : cache(h, vus[i] || 1)}</span><br>${ouvre ? pinyinHTML(py) : ''}<small class="muted">${esc(fr)}</small></div>
        ${ouvre ? sayBtn(h) : `<button class="btn small ghost" data-act="po-indice" data-i="${i}">${tx('Indice')}</button>`}
        ${dit && canPractiseSpeaking ? `<button class="mic-btn vire-mic ${ecoute === i ? 'on' : ''}" data-act="po-dit" data-i="${i}" aria-label="${ecoute === i ? tx('J’ai fini') : tx('Réciter ce vers')}">${icon(ecoute === i ? 'stop' : 'mic')}</button>` : ''}
        ${dit && !canPractiseSpeaking && !fait ? `<button class="btn small" data-act="po-su" data-i="${i}">${tx('Je l’ai dit')}</button>` : ''}
        ${dit && fait ? `<i class="cr-lu" role="img" aria-label="${tx('Récité')}">✓</i>` : ''}</div>
      ${res[i] ? speakResultHTML(res[i], { hanzi: h, py }) : ''}</div>`;
}
const poemeHTML = p => `
    ${sceneHTML(p)}
    <p class="po-qui"><span class="hz">${hz(...p.qui)}</span> ${pinyinHTML(p.qui[1])}</p>
    <div class="subnav"><div class="seg">${[['lire', tx('Écouter et lire')], ['dire', tx('Réciter')]].map(([id, l]) => `<button class="${mode === id ? 'on' : ''}" data-act="po-mode" data-id="${id}">${l}</button>`).join('')}</div></div>
    ${mode === 'lire' ? `<button class="btn wide" data-act="po-ecoute">${icon(lu < 0 ? 'play' : 'stop')} ${lu < 0 ? tx('Écouter le poème') : tx('Arrêter')}</button>`
      : `<p class="muted">${tx('Dites chaque vers de mémoire. Un indice montre un caractère de plus.')}</p>`}
    ${p.v.map((v, i) => versHTML(p, v, i)).join('')}
    ${mode === 'dire' && su(p) ? `<p class="pass center">${tx('Vous savez ce poème par cœur !')}</p>` : `<p class="muted">${esc(p.note)}</p>`}`;

export function viewPoemes() {
  const p = POEMES.find(x => x.id === ouvert);
  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="${p ? 'po-liste' : 'outil-quit'}" aria-label="${tx('Retour')}">${icon('back')}</button>
      <div>${p ? `<small class="muted"><span class="hz">${hz(p.hz, p.py)}</span> ${pinyinHTML(p.py)}</small><h2>${esc(p.fr)}</h2>` : `<h2>${tx('Poèmes')}</h2>`}</div>
    </div>
    ${p ? poemeHTML(p) : listeHTML()}`;
}

function sais(p, i) {
  const l = new Set(recites[p.id]);
  if (l.has(i)) return;
  recites[p.id] = [...l, i]; save('poemes', recites);
  if (su(p)) { reward('scene', { xp: 40, titre: tx('Poème récité !') }); confetti({ count: 60 }); }
}
export const poemesActions = {
  'po-ouvre'(el) { nouveau(); ouvert = el.dataset.id; mode = 'lire'; rerender(false); window.scrollTo(0, 0); },
  'po-liste'() { nouveau(); ouvert = null; rerender(false); },
  'po-mode'(el) { nouveau(); mode = el.dataset.id; rerender(); },
  'po-ecoute'() {
    if (lu >= 0) { nouveau(); rerender(); return; }
    const p = POEMES.find(x => x.id === ouvert);
    speakAll(p.v.map(v => v[0]), i => { if (ouvert !== p.id || state.outil !== 'poemes') { speakAll([]); lu = -1; return; } lu = i; rerender(); }, { gap: () => 700 });
  },
  'po-indice'(el) { const i = +el.dataset.i; vus[i] = (vus[i] || 1) + 1; sfx('tap'); rerender(); },
  'po-su'(el) { const i = +el.dataset.i; vus[i] = 99; sais(POEMES.find(x => x.id === ouvert), i); sfx('ok'); rerender(); },
  async 'po-dit'(el) {
    if (isRecordingVoice()) { stopVoice(); return; }
    if (ecoute >= 0) return;
    const i = +el.dataset.i, p = POEMES.find(x => x.id === ouvert), [hanzi, py] = p.v[i];
    delete res[i]; ecoute = i; rerender();
    let r; try { r = await checkWord({ hanzi, py }, canAnalyse ? 'tons' : 'auto', { onLevel: micLevel(document.querySelector('.vire-mic.on')), phrase: true }); } catch (e) { toast(speakErrorMessage(e)); }
    if (ouvert !== p.id || mode !== 'dire') return;
    ecoute = -1; if (r) res[i] = r;
    if (r?.ok) { reward('speak-ok'); sais(p, i); }
    if (state.outil === 'poemes') rerender();
  },
};
