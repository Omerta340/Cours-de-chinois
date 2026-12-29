// « Lire un texte » : on colle du chinois (message, menu, panneau copié d'une photo), l'app le découpe en mots,
// donne le pinyin, le sens et la voix, et ajoute les mots nouveaux aux révisions.
import { $, esc, hz, icon, art, sayBtn, isHan, speakAll, toast, state, rerender } from '../core.js';
import { pinyinText } from '../pinyin.js';
import { decoupe } from '../decoupe.js';
import { hskOf } from '../hsk.js';
import { isSeen, addToReview } from '../store.js';
import { wordList } from './mots.js';
import { opts, openPiece } from './lecture.js';
import { tx } from '../i18n.js';

const MAX = 2000;
let texte = '', lignes = null; // gardés tant que l'app est ouverte
let photo = null, choix = -1; // { url, l, h, R : lignes lues, pas : ce qui se passe } ; la ligne touchée
const phrase = l => l.map(m => m.t).join('');
// « acheter ; faire des achats (…) » → « acheter »
const court = fr => fr.replace(/\(.*?\)/g, '').split(/[;,]/)[0].trim();

// Les mots du texte jamais étudiés, les plus simples d'abord
const nouveaux = () => [...new Set(lignes.flat().map(m => m.w).filter(w => w?.id && !isSeen(w)))]
  .sort((a, b) => (hskOf(a.hanzi) || 9) - (hskOf(b.hanzi) || 9)).slice(0, 12);

function ligneHTML(l, i, tout) { // tout : pinyin et sens, quels que soient les réglages
  const sens = l.map(m => m.w && court(m.w.fr)).filter(Boolean).join(' · ');
  return `
    <div class="story-line" data-line="${i}">
      <p class="story-zh">${l.map((m, j) => (m.w ? `<button class="story-word" data-act="texte-mot" data-l="${i}" data-m="${j}">${opts.py || tout ? `<small>${esc(pinyinText(m.w.py)) || '?'}</small>` : ''}<span class="hz">${hz(m.t, m.w.py)}</span></button>`
        : `<span class="hz story-punct">${esc(m.t)}</span>`)).join('')}</p>
      ${l.some(m => m.w) ? `<div class="story-tools">${sayBtn(phrase(l))}</div>` : ''}
      ${(opts.fr || tout) && sens ? `<p class="story-fr">${esc(sens)}</p>` : ''}
    </div>`;
}

function luHTML() {
  const mots = nouveaux();
  return `
    <div class="story-bar">
      <button class="chip ${opts.py ? 'on' : ''}" data-act="story-opt" data-k="py">${tx('Pinyin')}</button>
      <button class="chip ${opts.fr ? 'on' : ''}" data-act="story-opt" data-k="fr">${tx('Mot à mot')}</button>
      <button class="chip" data-act="texte-ecoute">${icon('play')} ${tx('Tout écouter')}</button>
    </div>
    <div class="story-paper">${lignes.map((l, i) => ligneHTML(l, i)).join('')}</div>
    <p class="small muted center">${tx('Touchez un mot pour ouvrir sa fiche.')}</p>
    ${mots.length ? `<h3 class="section-title">${tx('Mots nouveaux pour vous')}</h3>${wordList(mots, true)}
      <button class="btn wide" data-act="texte-ajout">${tx('Ajouter ce mot à mes révisions|Ajouter ces {n} mots à mes révisions', { n: mots.length })}</button>` : ''}
    <p class="center"><button class="btn ghost" data-act="texte-autre">${tx('Lire un autre texte')}</button></p>`;
}

// La photo, un cadre à toucher sur chaque ligne lue ; sous elle, la ligne expliquée
const photoHTML = ({ url, l, h, R, pas }) => `
    <div class="ph-cadre"><img src="${url}" alt="${tx('Votre photo')}">${(R || []).map(({ texte: t, boite: [x, y, w, k, a] }, i) => `<button class="ph-ligne ${i === choix ? 'on' : ''}" data-act="photo-ligne" data-i="${i}" aria-label="${esc(t)}" style="left:${(x - w / 2) / l * 100}%;top:${(y - k / 2) / h * 100}%;width:${w / l * 100}%;height:${k / h * 100}%;transform:rotate(${a.toFixed(3)}rad)"></button>`).join('')}</div>
    ${pas ? `<p class="center" id="ph-pas" role="status">${pas}</p>` : lignes ? `<div class="story-paper">${lignes.map((l, i) => ligneHTML(l, i, true)).join('')}</div><p class="small muted center">${tx('Touchez un mot pour ouvrir sa fiche.')}</p>` : `<p class="center">${R.length ? tx('Touchez un texte sur la photo.') : tx('Aucun texte chinois trouvé. Approchez-vous, ou évitez les reflets.')}</p>`}
    ${pas ? '' : `<div class="row-center">${R.length > 1 ? `<button class="btn" data-act="photo-tout">${tx('Tout lire')}</button>` : ''}${prendreHTML(tx('Une autre photo'))}</div>`}`;
const prendreHTML = (l, c = 'ghost') => `<label class="btn ${c}">${art('photo')} ${l}<input class="ph-fichier" type="file" accept="image/*" id="photo-choix"></label>`;

const saisieHTML = () => `
    ${prendreHTML(tx('Lire une photo'), 'wide')}
    <p class="small muted center ph-note">${tx('Un menu, une enseigne, un panneau. La photo reste sur votre téléphone. La première fois, l’app télécharge son lecteur (11 Mo).')}</p>
    <p>${tx('Ou collez un message, un menu ou un panneau : l’app le découpe en mots et vous donne le pinyin et le sens.')}</p>
    <textarea class="text-input" id="texte-zh" rows="6" maxlength="${MAX}" lang="zh-CN" placeholder="${tx('Texte en chinois')}" aria-label="${tx('Texte en chinois')}">${esc(texte)}</textarea>
    <div class="row-center">
      ${navigator.clipboard?.readText ? `<button class="btn ghost" data-act="texte-coller">${art('coller')} ${tx('Coller')}</button>` : ''}
      <button class="btn" data-act="texte-lire">${tx('Lire le texte')}</button>
    </div>`;

export const viewTexte = () => `
    <div class="lesson-head">
      <button class="ghost-x" data-act="${photo ? 'photo-quitte' : 'outil-quit'}" aria-label="${tx('Retour')}">${icon('back')}</button>
      <div><h2>${tx('Lire un texte')} <span class="hz-inline">${hz('读中文')}</span></h2></div>
    </div>
    ${photo ? photoHTML(photo) : lignes ? luHTML() : saisieHTML()}`;

function lire() {
  if (![...texte].some(isHan)) { toast(tx('Il n’y a pas de caractère chinois dans ce texte.')); return; }
  lignes = decoupe(texte.slice(0, MAX));
  rerender(false);
}

// La photo choisie, réduite à 1 600 points, puis lue sur place
async function lisPhoto(f) {
  if (photo) URL.revokeObjectURL(photo.url);
  speakAll([]); const p = photo = { url: URL.createObjectURL(f), l: 1, h: 1, R: null, pas: tx('Je prépare la photo…') }; lignes = null; choix = -1; rerender(false);
  const dis = t => { p.pas = t; if (photo === p && $('#ph-pas')) $('#ph-pas').textContent = t; };
  try {
    const im = new Image(); im.src = p.url; await im.decode();
    const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); p.l = c.width = Math.round(im.width * k); p.h = c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, p.l, p.h);
    const { charge, lis } = await import('../lecteur-photo.js');
    await charge(v => dis(tx('Je télécharge le lecteur : {n} %', { n: Math.round(v * 100) }))); dis(tx('Je cherche le texte…')); await new Promise(r => setTimeout(r, 60)); // laisse l'écran se mettre à jour
    p.R = await lis(c, (n, t) => dis(tx('Je lis : {n} sur {t}', { n, t })));
  } catch (e) {
    console.warn(e); if (photo !== p) return; URL.revokeObjectURL(p.url); photo = null; rerender(false);
    toast(navigator.onLine === false ? tx('Il faut une connexion la première fois.') : tx('Je n’ai pas pu lire cette photo. Dans Photos, gardez le doigt sur le texte, touchez « Copier », puis collez-le ici.')); return;
  }
  p.pas = ''; if (photo !== p) return;
  if (p.R.length === 1) texteActions['photo-ligne']({ dataset: { i: 0 } }); else rerender();
}
document.addEventListener('change', e => { if (e.target.id === 'photo-choix' && e.target.files[0]) lisPhoto(e.target.files[0]); });

export const texteActions = {
  'photo-ligne'(el) { choix = Number(el.dataset.i); lignes = decoupe(photo.R[choix].texte); rerender(); speakAll(lignes.map(phrase)); },
  'photo-tout'() { texte = photo.R.map(r => r.texte).join('\n'); URL.revokeObjectURL(photo.url); photo = null; lire(); },
  'photo-quitte'() { URL.revokeObjectURL(photo.url); photo = lignes = null; speakAll([]); rerender(false); },
  'texte-lire'() { texte = $('#texte-zh').value; lire(); },
  async 'texte-coller'() {
    try { texte = await navigator.clipboard.readText(); } catch { toast(tx('Collez le texte dans la case (appui long › Coller).')); return; }
    if ($('#texte-zh')) $('#texte-zh').value = texte;
    lire();
  },
  'texte-autre'() { texte = ''; lignes = null; speakAll([]); rerender(false); },
  'texte-mot'(el) { const { w } = lignes[el.dataset.l][el.dataset.m]; openPiece(w.hanzi, w.py, '', w.fr); },
  'texte-ecoute'() {
    speakAll(lignes.map(phrase), i => document.querySelectorAll('.story-line').forEach(r => r.classList.toggle('speaking', Number(r.dataset.line) === i)));
  },
  'texte-ajout'() {
    const mots = nouveaux();
    mots.forEach(addToReview);
    toast(tx('{n} mot ajouté à vos révisions.|{n} mots ajoutés à vos révisions.', { n: mots.length }));
    rerender();
  },
};
