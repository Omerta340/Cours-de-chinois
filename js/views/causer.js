// « Discuter avec Bao » : il pose des questions, on répond librement (voix, caractères ou pinyin). Voir js/causer.js.
import { $, esc, hz, icon, art, sayBtn, pinyinHTML, speakAll, settings, toast, load, save, state, rerender, glide } from '../core.js';
import { SUJETS, FIN, comprend, reponseDe, pasCompris, contient, corrige } from '../causer.js';
import { canListen, listen, recognitionUnavailable, speakErrorMessage } from '../speech.js';
import { countAnswer, reward } from '../game.js';
import { baoFin } from '../bao-fin.js';
import { starsHTML } from '../writer.js';
import { sfx } from '../fx.js';
import { tx } from '../i18n.js';

const faits = load('causer', {}); // sujet → étoiles
// La discussion en cours, gardée tant que l'app est ouverte : { s: sujet, n: question, log, aides, ecoute, texte, fini }
let c = null;

const tete = (act, titre, zh) => `
    <div class="lesson-head">
      <button class="ghost-x" data-act="${act}" aria-label="${tx('Retour')}">${icon('back')}</button>
      <div><h2>${titre} <span class="hz-inline">${hz(zh)}</span></h2></div>
    </div>`;

const listeHTML = () => `${tete('outil-quit', tx('Discuter avec Bao'), '聊天')}
    <p class="muted">${tx('Bao vous pose cinq questions. Répondez avec vos mots, à la voix ou au clavier : il n’y a pas de réponse unique.')}</p>
    <div class="rp-day">${SUJETS.map(s => `
      <button class="rp-stop ${faits[s.id] ? 'done' : ''}" data-act="causer-start" data-id="${s.id}">
        <span class="rp-decor" aria-hidden="true">${art(s.art)}</span>
        <span class="lesson-meta"><b>${s.titre}</b><small><span class="hz">${hz(s.zh)}</span> · HSK ${s.hsk}</small></span>
        ${faits[s.id] ? starsHTML(faits[s.id]) : `<span class="go">${icon('play')}</span>`}
      </button>`).join('')}</div>`;

const phraseHTML = ([h, py, fr]) => `<div class="sentence"><div><span class="hz">${hz(h, py)}</span><br>${pinyinHTML(py)}<br><span class="muted small">${esc(fr)}</span></div>${sayBtn(h)}</div>`;

function ligneHTML(l, i) {
  if (l.moi) return `<div class="rp-line me"><div class="bubble"><div class="bubble-zh">${/\p{Script=Han}/u.test(l.moi) ? `<span class="hz">${hz(l.moi)}</span>` : esc(l.moi)}</div></div></div>`;
  if (l.note) return `<div class="rp-note">${art('ampoule')} ${l.note}${l.zh ? `<div class="sentence"><span class="hz">${hz(l.zh)}</span>${sayBtn(l.zh)}</div>` : ''}${l.ex ? phraseHTML(l.ex) : ''}</div>`;
  const [h, py, fr] = l.bao;
  return `
    <div class="rp-line npc">
      <span class="rp-face" aria-hidden="true">${art('panda')}</span>
      <div class="bubble">
        <div class="bubble-zh"><span class="hz">${hz(h, py)}</span>${sayBtn(h)}</div>
        <div class="small">${pinyinHTML(py)}</div>
        ${l.vu ? `<div class="bubble-fr muted small">${esc(fr)}</div>` : `<button class="link small rp-reveal" data-act="causer-traduire" data-i="${i}">${tx('Traduire')}</button>`}
      </div>
    </div>`;
}

const etoiles = () => (c.aides === 0 ? 3 : c.aides <= 2 ? 2 : 1);

function discussionHTML() {
  const suivant = SUJETS[SUJETS.indexOf(c.s) + 1];
  return `${tete('causer-liste', c.s.titre, c.s.zh)}
    <div class="rp-chat" aria-live="polite">${c.log.map(ligneHTML).join('')}</div>
    ${c.fini ? `
    <div class="card done rp-end">
      <div class="done-emoji">${art(c.s.art)}</div>
      <h3>${tx('Belle discussion !')}</h3>
      ${starsHTML(etoiles())}
      <p class="small muted">${c.aides ? tx('Bao vous a aidé {n} fois.', { n: c.aides }) : tx('Bao a tout compris du premier coup !')}</p>
      <div class="row-center">
        ${suivant ? `<button class="btn" data-act="causer-start" data-id="${suivant.id}">${icon('play')} ${tx('Sujet suivant : {titre}', { titre: suivant.titre })}</button>` : ''}
        <button class="btn ghost" data-act="causer-start" data-id="${c.s.id}">${icon('redo')} ${tx('Recommencer')}</button>
      </div>
      <button class="link" data-act="causer-liste">${tx('Tous les sujets')}</button>
    </div>` : `
    <form class="dict-row" id="causer-form">
      <input class="text-input" id="causer-texte" maxlength="120" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" value="${esc(c.texte)}" placeholder="${c.ecoute ? tx('Je vous écoute…') : tx('En chinois ou en pinyin')}" aria-label="${tx('Votre réponse')}">
      ${canListen ? `<button class="mic-btn ${c.ecoute ? 'on' : ''}" type="button" data-act="causer-micro" aria-label="${tx('Répondre à la voix')}">${icon('mic')}</button>` : ''}
      <button class="btn" aria-label="${tx('Envoyer')}">${icon('play')}</button>
    </form>
    <p class="center small muted">${tx('Question {k} sur {n}', { k: c.n + 1, n: c.s.questions.length })} · <button class="link small" data-act="causer-aide">${tx('Un exemple')}</button> · <button class="link small" data-act="causer-passer">${tx('Passer')}</button></p>`}`;
}

export const viewCauser = () => (c ? discussionHTML() : listeHTML());

/* ---------- Déroulement ---------- */

const question = () => c.s.questions[c.n];
const dit = lignes => { if (settings.autoplay !== false) speakAll(lignes.map(l => l[0])); };
function montre() {
  rerender();
  setTimeout(() => ($('#causer-form') || $('.rp-end'))?.scrollIntoView({ behavior: glide(), block: 'center' }), 60);
}

// Bao dit ces phrases puis pose la question suivante (ou conclut)
function suite(...avant) {
  c.n++;
  c.fini = c.n >= c.s.questions.length;
  const tout = [...avant, c.fini ? FIN : question().q];
  c.log.push(...tout.map(bao => ({ bao })));
  if (c.fini) {
    const e = etoiles(), premiere = !faits[c.s.id];
    if (e > (faits[c.s.id] || 0)) { faits[c.s.id] = e; save('causer', faits); }
    baoFin(e / 3);
    reward('scene', { xp: 20 + e * 10 + (premiere ? 20 : 0) });
  }
  montre(); dit(tout);
}

function exemple(note) {
  if (c.log.at(-1).ex) return;
  c.aides++;
  c.log.push({ note, ex: question().ex });
  montre();
}

function repond(texte) {
  texte = texte.trim();
  if (!texte || !c || c.fini) return;
  const q = question();
  c.texte = '';
  c.log.push({ moi: texte });
  if (pasCompris(texte)) {
    const l = { bao: q.q, vu: true };
    c.log.push(l); montre(); dit([q.q]);
    return;
  }
  if (!comprend(texte, q)) {
    // « Et toi ? » seul : Bao répond, puis attend votre réponse à vous
    if (contient(texte, '你呢')) { c.log.push({ bao: q.moi }, { bao: q.q }); montre(); dit([q.moi, q.q]); return; }
    sfx('ko'); countAnswer(false);
    exemple(tx('Bao n’a pas compris. Répondez à sa question, par exemple :'));
    return;
  }
  const faute = corrige(texte);
  if (faute) c.log.push(faute);
  sfx('ok'); countAnswer(true);
  suite(reponseDe(texte, q));
}
document.addEventListener('submit', e => {
  if (e.target.id !== 'causer-form') return;
  e.preventDefault();
  repond($('#causer-texte').value);
});

export const causerActions = {
  'causer-start'(el) {
    const s = SUJETS.find(x => x.id === el.dataset.id);
    c = { s, n: 0, log: [{ bao: s.questions[0].q }], aides: 0, ecoute: false, texte: '', fini: false };
    rerender(false); dit([s.questions[0].q]);
  },
  'causer-liste'() { c = null; speakAll([]); rerender(false); },
  'causer-traduire'(el) { c.log[el.dataset.i].vu = true; rerender(); },
  'causer-aide'() { exemple(tx('Vous pouvez dire, par exemple :')); },
  'causer-passer'() { c.aides++; suite(); },
  async 'causer-micro'() {
    const ici = c;
    if (ici.ecoute) return;
    ici.texte = $('#causer-texte').value; ici.ecoute = true; speakAll([]); rerender();
    let entendu = '';
    try {
      entendu = (await listen('', '')).brut || '';
      if (!entendu) toast(tx('Je n’ai rien entendu. Réessayez en parlant près du micro.'));
    } catch (e) { toast(recognitionUnavailable(e) ? tx('L’écoute ne marche pas ici. Écrivez en pinyin, ou dictez avec le micro du clavier chinois.') : speakErrorMessage(e)); }
    ici.ecoute = false;
    if (c !== ici) return;
    if (entendu) repond(entendu); else if (state.outil === 'causer') rerender();
  },
};
