// Bao en ligne : « Parler avec Bao » (conversation libre) et « L'œil de Bao » (une photo lue et traduite).
// Les réponses viennent d'une IA (supabase/functions/bao) : il faut Internet et un compte e-mail, avec une limite par jour.
import { WORDS } from '../data.js';
import { $, esc, hz, icon, art, sayBtn, pinyinHTML, speak, toast, state, rerender, glide } from '../core.js';
import { tonesOf } from '../pinyin.js';
import { isSeen, addToReview, isLessonDone } from '../store.js';
import { UNITS, unitsDone } from '../serie.js';
import { canListen, listen, recognitionUnavailable, speakErrorMessage } from '../speech.js';
import { mailSession, demandeBao } from '../mail.js';
import { mailBox } from './compte.js';
import { lang, tx } from '../i18n.js';

const DEBUT = { qui: 'bao', zh: '你好！你今天怎么样？', py: 'ni3 hao3 | ni3 | jin1 tian1 | zen3 me5 yang4', tr: tx('Bonjour ! Comment allez-vous aujourd’hui ?') };
// Gardés tant que l'app est ouverte : quitter l'écran et y revenir ne perd rien
const chat = { log: [], reste: null, attend: false, ecoute: false, texte: '' };
const oeil = { image: '', res: null, reste: null, attend: false };

/* ---------- Ce qui revient du serveur ---------- */

const han = s => [...s].filter(c => /\p{Script=Han}/u.test(c));
// Le pinyin est affiché tel quel par pinyinHTML : on n'y laisse passer que des lettres, des chiffres et les séparateurs
export const ligneSure = x => ({ zh: String(x?.zh ?? ''), py: String(x?.py ?? '').replace(/[^a-zü0-9 |]/gi, '').trim(), tr: String(x?.tr ?? '') });
// Couleurs des tons seulement si le pinyin a bien une syllabe par caractère (儿 peut se coller à la précédente)
const zhHTML = ({ zh, py }) => {
  const c = han(zh), n = py ? tonesOf(py).length : 0;
  return `<span class="hz">${n && (n === c.length || n === c.filter(x => x !== '儿').length) ? hz(zh, py) : hz(zh)}</span>`;
};
const pyHTML = py => (py ? pinyinHTML(py) : '');

// Le niveau HSK de la personne : ses unités finies, ou le plus haut niveau dont elle a déjà vu 20 mots
export const niveauHSK = () => Math.max(unitsDone() >= 8 ? 2 : 1, ...UNITS.filter(u => u.hsk && isLessonDone(u.id)).map(u => u.hsk),
  ...[3, 4, 5, 6].filter(lv => WORDS.filter(w => w.lv === lv && isSeen(w)).length >= 20));

const ERREURS = {
  session: () => tx('Connexion expirée : reconnectez-vous.'),
  refus: () => tx('Bao ne peut pas répondre à cela. Essayez autrement.'),
  reseau: () => tx('Bao a besoin d’Internet. Vérifiez votre connexion, puis réessayez.'),
};
const erreur = code => (ERREURS[code] || (() => tx('Bao ne répond pas pour le moment. Réessayez plus tard, rien n’a été compté.')))();

/* ---------- Affichage ---------- */

const tete = (titre, zh) => `
    <div class="lesson-head">
      <button class="ghost-x" data-act="bao-quit" aria-label="${tx('Retour')}">${icon('back')}</button>
      <div><h2>${titre} <span class="hz-inline">${hz(zh)}</span></h2></div>
    </div>`;
const ia = txt => `<p class="small muted center">${txt} ${tx('Bao est une IA en ligne (Anthropic) : il peut se tromper.')}</p>`;
const compteHTML = () => `<div class="card"><p>${tx('Bao répond en ligne : il faut un compte avec votre e-mail. C’est gratuit, dans la limite de {n} messages et {p} photos par jour.', { n: 20, p: 3 })}</p></div>${mailBox()}`;
const resteHTML = (n, txt) => (n === null ? '' : `<p class="small muted center">${txt}</p>`);

function ligneHTML(l, i) {
  if (l.qui === 'moi') return `
    <div class="rp-line me"><div class="bubble"><div class="bubble-zh"><span class="hz">${hz(l.zh)}</span></div></div></div>
    ${l.corr ? `<div class="rp-note">${art('ampoule')} ${esc(l.corr.note)}<div class="sentence"><div>${zhHTML(l.corr)}<br>${pyHTML(l.corr.py)}</div>${sayBtn(l.corr.zh)}</div></div>` : ''}`;
  return `
    <div class="rp-line npc">
      <span class="rp-face" aria-hidden="true">${art('panda')}</span>
      <div class="bubble">
        <div class="bubble-zh">${zhHTML(l)}${sayBtn(l.zh)}</div>
        <div class="small">${pyHTML(l.py)}</div>
        ${l.vu ? `<div class="bubble-fr muted small">${esc(l.tr)}</div>` : `<button class="link small rp-reveal" data-act="bao-traduire" data-i="${i}">${tx('Traduire')}</button>`}
      </div>
    </div>`;
}

function parlerHTML() {
  const log = [DEBUT, ...chat.log];
  return `${tete(tx('Parler avec Bao'), '和宝宝聊天')}
    ${!mailSession() ? compteHTML() : `
    <div class="rp-chat" aria-live="polite">${log.map((l, i) => ligneHTML(l, i)).join('')}
      ${chat.attend ? `<div class="rp-line npc fresh"><span class="rp-face" aria-hidden="true">${art('panda')}</span><div class="bubble muted">${tx('Bao réfléchit…')}</div></div>` : ''}</div>
    <form class="dict-row" id="bao-form">
      <input class="text-input" id="bao-texte" maxlength="300" autocomplete="off" autocapitalize="off" enterkeyhint="send" value="${esc(chat.texte)}" placeholder="${chat.ecoute ? tx('Je vous écoute…') : tx('En chinois, ou dans votre langue')}" aria-label="${tx('Votre message')}">
      ${canListen ? `<button class="mic-btn ${chat.ecoute ? 'on' : ''}" type="button" data-act="bao-micro" aria-label="${tx('Parler')}">${icon('mic')}</button>` : ''}
      <button class="btn" aria-label="${tx('Envoyer')}" ${chat.attend ? 'disabled' : ''}>${icon('play')}</button>
    </form>
    ${resteHTML(chat.reste, tx('Encore {n} message aujourd’hui.|Encore {n} messages aujourd’hui.', { n: chat.reste }))}
    ${chat.log.length && !chat.attend ? `<p class="center"><button class="link small" data-act="bao-neuf">${tx('Nouvelle conversation')}</button></p>` : ''}
    ${ia(tx('Vos messages lui sont envoyés, l’app ne les garde pas. N’écrivez rien de privé.'))}`}`;
}

const BY_HANZI = new Map(WORDS.map(w => [w.hanzi, w]).reverse()); // un mot présent deux fois : le premier l'emporte
const aAjouter = () => oeil.res.mots.map(m => BY_HANZI.get(m.zh)).filter(w => w && !isSeen(w));

function oeilHTML() {
  const r = oeil.res;
  const rangee = l => `<div class="sentence"><div>${zhHTML(l)}<br>${pyHTML(l.py)}<br><span class="muted small">${esc(l.tr)}</span></div>${sayBtn(l.zh)}</div>`;
  const n = r ? aAjouter().length : 0;
  return `${tete(tx('L’œil de Bao'), '宝宝的眼睛')}
    ${!mailSession() ? compteHTML() : `
    ${oeil.image ? `<img class="bao-photo" src="${oeil.image}" alt="${tx('Votre photo')}">` : `<p>${tx('Photographiez un menu, un panneau ou une étiquette. Bao lit le chinois et le traduit.')}</p>`}
    ${oeil.attend ? `<p class="center muted" role="status">${tx('Bao lit votre photo…')}</p>` : `
    ${r ? `<p><b>${esc(r.resume)}</b></p>
      ${r.lignes.length ? `<div class="card">${r.lignes.map(rangee).join('')}</div>` : ''}
      ${r.mots.length ? `<h3>${tx('Mots à retenir')}</h3><div class="card">${r.mots.map(rangee).join('')}
        ${n ? `<button class="btn wide" data-act="bao-mots">${tx('Ajouter {n} mot à mes révisions|Ajouter {n} mots à mes révisions', { n })}</button>` : ''}</div>` : ''}` : ''}
    <label class="btn wide ${r ? 'ghost' : ''}">${art('photo')} ${r ? tx('Une autre photo') : tx('Prendre ou choisir une photo')}<input type="file" accept="image/*" data-input="bao-photo" hidden></label>`}
    ${resteHTML(oeil.reste, tx('Encore {n} photo aujourd’hui.|Encore {n} photos aujourd’hui.', { n: oeil.reste }))}
    ${ia(tx('Votre photo lui est envoyée, l’app ne la garde pas.'))}`}`;
}

export const viewBao = () => (state.bao === 'oeil' ? oeilHTML() : parlerHTML());

/* ---------- Déroulement ---------- */

const descendre = () => setTimeout(() => $('#bao-form')?.scrollIntoView({ behavior: glide(), block: 'center' }), 60);

async function envoyer(texte) {
  texte = texte.trim();
  if (!texte || chat.attend) return;
  const moi = { qui: 'moi', zh: texte }, log = chat.log;
  log.push(moi);
  Object.assign(chat, { attend: true, texte: '' });
  rerender(); descendre();
  const r = await demandeBao({ type: 'message', langue: lang, niveau: niveauHSK(), messages: log.map(l => ({ role: l.qui === 'moi' ? 'user' : 'assistant', content: l.zh })) });
  chat.attend = false;
  if (Number.isInteger(r.reste)) chat.reste = r.reste;
  if (r.erreur) {
    // Le message revient dans la case : rien à retaper
    log.pop(); chat.texte = texte;
    toast(r.erreur === 'limite' ? tx('Vos {n} messages du jour sont utilisés. Bao se repose, à demain !', { n: 20 }) : erreur(r.erreur));
  } else {
    if (r.correction?.zh) moi.corr = { ...ligneSure(r.correction), note: String(r.correction.note ?? '') };
    log.push({ qui: 'bao', ...ligneSure(r) });
  }
  if (state.bao !== 'parler') return;
  rerender(); descendre();
  if (!r.erreur) speak(log.at(-1).zh);
}
document.addEventListener('submit', e => {
  if (e.target.id !== 'bao-form') return;
  e.preventDefault();
  envoyer($('#bao-texte').value);
});

// Une photo d'iPhone pèse plusieurs Mo : réduite à 1568 points, assez pour lire un menu
async function reduire(file) {
  const img = new Image();
  img.src = URL.createObjectURL(file);
  try {
    await img.decode();
    const k = Math.min(1, 1568 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); // une image transparente deviendrait noire
    g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.82);
  } finally { URL.revokeObjectURL(img.src); }
}

export async function lirePhoto(input) {
  const file = input.files?.[0];
  if (!file || oeil.attend) return;
  try { oeil.image = await reduire(file); } catch { toast(tx('Cette image ne peut pas être lue.')); return; }
  Object.assign(oeil, { attend: true, res: null });
  rerender(false);
  const r = await demandeBao({ type: 'photo', langue: lang, niveau: niveauHSK(), image: oeil.image.split(',')[1] });
  oeil.attend = false;
  if (Number.isInteger(r.reste)) oeil.reste = r.reste;
  if (r.erreur) toast(r.erreur === 'limite' ? tx('Vos {n} photos du jour sont utilisées. À demain !', { n: 3 }) : erreur(r.erreur));
  else oeil.res = { resume: String(r.resume ?? ''), lignes: (r.lignes || []).map(ligneSure), mots: (r.mots || []).map(ligneSure) };
  if (state.bao === 'oeil') rerender();
}

export const baoActions = {
  'bao-quit'() { state.bao = null; rerender(false); },
  'bao-traduire'(el) { [DEBUT, ...chat.log][Number(el.dataset.i)].vu = true; rerender(); },
  'bao-neuf'() { Object.assign(chat, { log: [], texte: '' }); rerender(false); },
  async 'bao-micro'() {
    if (chat.ecoute || chat.attend) return;
    chat.texte = $('#bao-texte').value; chat.ecoute = true; rerender();
    let dit = '';
    try {
      dit = (await listen('', '')).brut;
      if (!dit) toast(tx('Je n’ai rien entendu. Réessayez en parlant près du micro.'));
    } catch (e) { toast(recognitionUnavailable(e) ? tx('L’écoute ne marche pas ici. Écrivez, ou dictez avec le micro du clavier chinois.') : speakErrorMessage(e)); }
    chat.ecoute = false;
    if (dit) envoyer(dit); else if (state.bao === 'parler') rerender();
  },
  'bao-mots'() {
    const mots = aAjouter();
    mots.forEach(addToReview);
    toast(tx('{n} mot ajouté à vos révisions.|{n} mots ajoutés à vos révisions.', { n: mots.length }));
    rerender();
  },
};
