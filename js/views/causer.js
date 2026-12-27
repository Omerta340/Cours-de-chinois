// « Discuter avec Bao » : il pose des questions, on répond librement (voix, caractères ou pinyin). Voir js/causer.js.
import { $, esc, hz, icon, art, sayBtn, pinyinHTML, speakAll, toast, load, save, state, rerender } from '../core.js';
import { ouvreTheatre, dit, panneau, theatreActions } from '../theatre.js';
import { SUJETS, FIN, comprend, reponseDe, pasCompris, contient, corrige } from '../causer.js';
import { canListen, listen, recognitionUnavailable, speakErrorMessage } from '../speech.js';
import { countAnswer, reward } from '../game.js';
import { baoFin } from '../bao-fin.js';
import { starsHTML } from '../writer.js';
import { sfx } from '../fx.js';
import { tx } from '../i18n.js';

const faits = load('causer', {}); // sujet → étoiles
// La discussion en cours, dans le théâtre (js/theatre.js) : { s: sujet, n: question, log, aides, ecoute, texte, fini }
let c = null;

/* ---------- La liste des sujets ---------- */

export const viewCauser = () => `
    <p class="muted">${tx('Bao vous pose cinq questions. Répondez avec vos mots, à la voix ou au clavier : il n’y a pas de réponse unique.')}</p>
    <div class="rp-day">${SUJETS.map(s => `
      <button class="rp-stop ${faits[s.id] ? 'done' : ''}" data-act="causer-start" data-id="${s.id}">
        <span class="rp-decor ec-lieu" style="background-image:url(art/decors/${s.lieu}.webp)" aria-hidden="true"></span>
        <span class="lesson-meta"><b>${s.titre}</b><small><span class="hz">${hz(s.zh)}</span> · HSK ${s.hsk}</small></span>
        ${faits[s.id] ? starsHTML(faits[s.id]) : `<span class="go">${icon('play')}</span>`}
      </button>`).join('')}</div>`;

/* ---------- Le panneau, sous Bao ---------- */

const phraseHTML = ([h, py, fr]) => `<div class="sentence"><div><span class="hz">${hz(h, py)}</span><br>${pinyinHTML(py)}<br><span class="muted small">${esc(fr)}</span></div>${sayBtn(h)}</div>`;

function ligneHTML(l) {
  if (l.moi) return `<div class="rp-line me"><div class="bubble"><div class="bubble-zh">${/\p{Script=Han}/u.test(l.moi) ? `<span class="hz">${hz(l.moi)}</span>` : esc(l.moi)}</div></div></div>`;
  if (l.note) return `<div class="rp-note">${art('ampoule')} ${l.note}${l.zh ? `<div class="sentence"><span class="hz">${hz(l.zh)}</span>${sayBtn(l.zh)}</div>` : ''}${l.ex ? phraseHTML(l.ex) : ''}</div>`;
  return phraseHTML(l.bao);
}

const etoiles = () => (c.aides === 0 ? 3 : c.aides <= 2 ? 2 : 1);

// Pendant la discussion : ma dernière réponse et la remarque de Bao, puis de quoi répondre. À la fin : les étoiles, et tout ce qui s'est dit
function montre() {
  const suivant = SUJETS[SUJETS.indexOf(c.s) + 1], depuis = c.log.findLastIndex(l => l.moi);
  panneau(c.fini ? `<div class="center">
      <h3>${tx('Belle discussion !')}</h3>
      ${starsHTML(etoiles())}
      <p class="small muted">${c.aides ? tx('Bao vous a aidé {n} fois.', { n: c.aides }) : tx('Bao a tout compris du premier coup !')}</p>
      <div class="row-center">
        ${suivant ? `<button class="btn" data-act="causer-start" data-id="${suivant.id}">${icon('play')} ${tx('Sujet suivant : {titre}', { titre: suivant.titre })}</button>` : ''}
        <button class="btn ghost" data-act="causer-start" data-id="${c.s.id}">${icon('redo')} ${tx('Recommencer')}</button>
      </div></div>
      <h4>${tx('Votre discussion')}</h4>
      <div class="rp-chat">${c.log.map(ligneHTML).join('')}</div>` : `<div>
      <div class="th-fil" role="progressbar" aria-label="${tx('Question {k} sur {n}', { k: c.n + 1, n: c.s.questions.length })}" aria-valuemin="0" aria-valuemax="${c.s.questions.length}" aria-valuenow="${c.n}"><i style="width:${c.n / c.s.questions.length * 100}%"></i></div>
      <div class="rp-chat" aria-live="polite">${c.log.slice(depuis < 0 ? 0 : depuis).filter(l => !l.bao).map(ligneHTML).join('')}</div>
      <form class="dict-row" id="causer-form">
        <input class="text-input" id="causer-texte" maxlength="120" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" value="${esc(c.texte)}" placeholder="${c.ecoute ? tx('Je vous écoute…') : tx('En chinois ou en pinyin')}" aria-label="${tx('Votre réponse')}">
        ${canListen ? `<button class="mic-btn ${c.ecoute ? 'on' : ''}" type="button" data-act="causer-micro" aria-label="${tx('Répondre à la voix')}">${icon('mic')}</button>` : ''}
        <button class="btn" aria-label="${tx('Envoyer')}">${icon('play')}</button>
      </form>
      <p class="center small muted"><button class="link small" data-act="causer-aide">${tx('Un exemple')}</button> · <button class="link small" data-act="causer-passer">${tx('Passer')}</button></p></div>`);
}

/* ---------- Déroulement ---------- */

const question = () => c.s.questions[c.n];
// Bao dit ces phrases l'une après l'autre ; la dernière reste dans sa bulle
const parle = ([l, ...reste], o) => dit('d', 'moi', l, reste.length ? () => parle(reste, o) : null, o);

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
  montre(); parle(tout);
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
    montre(); parle([q.q]); theatreActions['th-traduit']();
    return;
  }
  if (!comprend(texte, q)) {
    // « Et toi ? » seul : Bao répond, puis attend votre réponse à vous
    if (contient(texte, '你呢')) { c.log.push({ bao: q.moi }, { bao: q.q }); montre(); parle([q.moi, q.q]); return; }
    sfx('ko'); countAnswer(false);
    exemple(tx('Bao n’a pas compris. Répondez à sa question, par exemple :'));
    parle([q.q], { gene: true });
    return;
  }
  const faute = corrige(texte);
  if (faute) c.log.push(faute);
  sfx('ok'); countAnswer(true);
  suite(reponseDe(texte, q));
}
// iPhone : le clavier passe par-dessus la page sans la rétrécir ; la scène se cale dans ce qui reste visible
const cale = () => {
  const t = $('.th-seul'), v = window.visualViewport, bas = Math.max(0, innerHeight - v.height - v.offsetTop);
  if (t) { t.style.top = `${v.offsetTop}px`; t.style.bottom = `${bas}px`; t.classList.toggle('th-clavier', bas > 100); }
};
for (const quoi of ['resize', 'scroll']) window.visualViewport?.addEventListener(quoi, cale);
document.addEventListener('submit', e => {
  if (e.target.id !== 'causer-form') return;
  e.preventDefault();
  repond($('#causer-texte').value);
});

export const causerActions = {
  'causer-start'(el) {
    const s = SUJETS.find(x => x.id === el.dataset.id);
    ouvreTheatre({ lieu: s.lieu, droite: 'moi', titre: s.titre, sous: `HSK ${s.hsk}`, ferme() { c = null; if (state.outil === 'causer') rerender(); } });
    c = { s, n: 0, log: [{ bao: s.questions[0].q }], aides: 0, ecoute: false, texte: '', fini: false };
    montre(); parle([s.questions[0].q]);
  },
  'causer-aide'() { exemple(tx('Vous pouvez dire, par exemple :')); },
  'causer-passer'() { c.aides++; suite(); },
  async 'causer-micro'() {
    const ici = c;
    if (ici.ecoute) return;
    ici.texte = $('#causer-texte').value; ici.ecoute = true; speakAll([]); parle([question().q], { muet: true }); montre(); // Bao se tait : la question reste écrite
    let entendu = '';
    try {
      entendu = (await listen('', '')).brut || '';
      if (!entendu) toast(tx('Je n’ai rien entendu. Réessayez en parlant près du micro.'));
    } catch (e) { toast(recognitionUnavailable(e) ? tx('L’écoute ne marche pas ici. Écrivez en pinyin, ou dictez avec le micro du clavier chinois.') : speakErrorMessage(e)); }
    ici.ecoute = false;
    if (c !== ici) return;
    if (entendu) repond(entendu); else montre();
  },
};
