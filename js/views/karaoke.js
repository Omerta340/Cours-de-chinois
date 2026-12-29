// Le karaoké : la voix de l'app dit les paroles, puis le guzheng joue seul et les mots s'allument à leur note. C'est l'utilisateur qui chante.
import { esc, hz, showHz, icon, sayBtn, pinyinHTML, speakAll, load, save, state, rerender, toast } from '../core.js';
import { reward } from '../game.js';
import { audioCtx, confetti } from '../fx.js';
import { compose } from '../musiques.js';
import { musiqueCheck } from '../musique.js';
import { roomEcho } from '../cordes.js';
import { CHANSONS, moments, partition } from '../chansons.js';
import { sceneHTML, carteHTML } from './poemes.js';
import { tx } from '../i18n.js';

const chantees = load('chansons', []); // chansons déjà chantées jusqu'au bout
let ouvert = null, mode = 'lire', lu = -1, etat = '', joue = null, buf = {}; // etat : '' | 'accorde' | 'chante' | 'fini'
const chanson = () => CHANSONS.find(c => c.id === ouvert), paroles = c => c.v.filter((v, i) => c.v.findIndex(x => x[0] === v[0]) === i); // sans les refrains

function arrete() {
  speakAll([]); lu = -1; etat = '';
  if (joue) { const { src, gain, ac } = joue; joue = null; gain.gain.setTargetAtTime(0, ac.currentTime, 0.08); setTimeout(() => { src.stop(); gain.disconnect(); }, 500); }
}
const versHTML = ([h, py, fr], i) => `<div class="po-vers ${lu === i ? 'lu' : ''}"><div class="sentence"><div><span class="hz">${hz(h, py)}</span><br>${pinyinHTML(py)}<small class="muted">${esc(fr)}</small></div>${sayBtn(h)}</div></div>`;
// Un vers à chanter : un bloc par morceau de phrase, un caractère et son pinyin par note
const ligneHTML = ([h, py]) => { const P = py.split(/[ |]/); let k = 0; return h.split(/(?<=\p{P})/u).map(m => `<span>${[...m.replace(/\P{Script=Han}/gu, '')].map(c => `<i class="ka-s"><b class="hz">${showHz(c)}</b>${pinyinHTML(P[k++].replace(/\W/g, ''))}</i>`).join('')}</span>`).join(''); };
const chanteHTML = () => (etat === 'chante' || etat === 'accorde' ? `
    <div class="ka-chante card"><div class="ka-ligne"><p class="muted">${tx('On accorde le guzheng…')}</p></div><p class="ka-fr muted"></p><p class="ka-suite hz"></p><div class="ka-barre"><i></i></div>
      <button class="btn small ghost" data-act="ka-joue">${icon('stop')} ${tx('Arrêter')}</button></div>`
  : `${etat === 'fini' ? `<p class="pass center">${tx('Bravo, vous avez chanté toute la chanson !')}</p>` : ''}
    <button class="btn wide" data-act="ka-joue">${icon('play')} ${etat === 'fini' ? tx('Chanter encore') : tx('Lancer la musique')}</button>
    <p class="muted">${tx('Chaque mot s’allume au moment de le chanter. Le guzheng joue l’air avec vous.')}</p>`);
const chansonHTML = c => `
    ${sceneHTML(c)}
    <div class="subnav"><div class="seg">${[['lire', tx('Les paroles')], ['chante', tx('Chanter')]].map(([id, l]) => `<button class="${mode === id ? 'on' : ''}" data-act="ka-mode" data-id="${id}">${l}</button>`).join('')}</div></div>
    ${mode === 'chante' ? chanteHTML() : `
    <button class="btn wide" data-act="ka-ecoute">${icon(lu < 0 ? 'play' : 'stop')} ${lu < 0 ? tx('Écouter les paroles') : tx('Arrêter')}</button>
    ${paroles(c).map(versHTML).join('')}
    <p class="muted">${esc(c.note)}</p>`}`;

export function viewKaraoke() {
  const c = chanson();
  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="${c ? 'ka-liste' : 'outil-quit'}" aria-label="${tx('Retour')}">${icon('back')}</button>
      <div>${c ? `<small class="muted"><span class="hz">${hz(c.hz, c.py)}</span> ${pinyinHTML(c.py)}</small><h2>${esc(c.fr)}</h2>` : `<h2>${tx('Karaoké')}</h2>`}</div>
    </div>
    ${c ? chansonHTML(c) : `<p class="muted">${tx('Apprenez les paroles, puis chantez sur le guzheng.')}</p><div class="po-liste">${CHANSONS.map(x => carteHTML(x, 'ka-ouvre', chantees.includes(x.id) && tx('Chantée'))).join('')}</div>`}`;
}

// Suit la musique : le vers en cours, le caractère qui se remplit, et trois temps comptés avant le premier mot
function suit() {
  if (!joue) return;
  const P = document.querySelector('.ka-chante'), { ac, t0, M, c, fin } = joue, t = ac.currentTime - t0 - (ac.outputLatency || 0);
  if (!P || document.hidden) { arrete(); if (P) rerender(); return; }
  if (t >= fin) {
    arrete(); etat = 'fini'; confetti({ count: 60 });
    if (!chantees.includes(c.id)) { chantees.push(c.id); save('chansons', chantees); reward('scene', { xp: 40, titre: tx('Chanson chantée !') }); }
    rerender(); musiqueCheck(); return;
  }
  const temps = 60 / c.bpm, premier = M[0][0][0], i = M.findIndex(m => m.at(-1)[1] > t), compte = Math.ceil((premier - t) / temps);
  const cle = t < premier - 0.6 * temps ? `c${Math.min(compte, 4)}` : i < 0 ? 'fin' : i;
  if (cle !== joue.cle) {
    joue.cle = cle; const L = P.querySelector('.ka-ligne'), v = c.v[i < 0 ? c.v.length : i];
    L.innerHTML = cle === 'fin' ? '' : typeof cle === 'string' ? `<b class="ka-compte">${compte > 3 ? '♪' : compte}</b>` : ligneHTML(v); joue.S = typeof cle === 'number' ? [...L.querySelectorAll('.ka-s')] : [];
    P.querySelector('.ka-fr').textContent = v && cle !== 'fin' ? v[2] : ''; P.querySelector('.ka-suite').innerHTML = typeof cle === 'string' ? (v ? showHz(v[0]) : '') : c.v[i + 1] ? showHz(c.v[i + 1][0]) : '';
  }
  joue.S.forEach((s, k) => { const [a, b] = M[i][k], p = Math.min(1, Math.max(0, (t - a) / Math.min(b - a, 1.2))); s.style.setProperty('--p', p.toFixed(3)); s.classList.toggle('on', t >= a && t < b); });
  P.querySelector('.ka-barre i').style.transform = `scaleX(${Math.max(0, t / fin)})`;
  requestAnimationFrame(suit);
}
async function lance() {
  const c = chanson(), ac = audioCtx(); if (!ac) { toast(tx('Le son n’est pas disponible ici.')); return; }
  speakAll([]); etat = 'accorde'; rerender(); musiqueCheck(); document.querySelector('.ka-chante')?.scrollIntoView({ block: 'end' });
  buf = { [c.id]: buf[c.id] || compose(ac, c.id, partition(c)) }; // une seule chanson en mémoire
  const b = await buf[c.id]; if (etat !== 'accorde' || ouvert !== c.id) return;
  const src = ac.createBufferSource(), gain = ac.createGain(), wet = ac.createGain(), echo = roomEcho(ac); src.buffer = b; gain.gain.value = 3; wet.gain.value = 0.3;
  src.connect(gain); src.connect(echo).connect(wet).connect(gain); gain.connect(ac.destination);
  joue = { ac, src, gain, c, M: moments(c), t0: ac.currentTime + 0.1, fin: b.duration, cle: '', S: [] }; src.start(joue.t0); etat = 'chante'; suit();
}
export const karaokeActions = {
  'ka-ouvre'(el) { arrete(); ouvert = el.dataset.id; mode = 'lire'; rerender(false); window.scrollTo(0, 0); },
  'ka-liste'() { arrete(); ouvert = null; rerender(false); },
  'ka-mode'(el) { arrete(); mode = el.dataset.id; rerender(); },
  'ka-ecoute'() {
    if (lu >= 0) { arrete(); rerender(); return; }
    const c = chanson();
    speakAll(paroles(c).map(v => v[0]), i => { if (ouvert !== c.id || mode !== 'lire' || state.outil !== 'karaoke') { speakAll([]); lu = -1; return; } lu = i; rerender(); }, { gap: () => 700 });
  },
  'ka-joue'() { if (etat === 'chante' || etat === 'accorde') { arrete(); rerender(); musiqueCheck(); } else lance(); },
};
