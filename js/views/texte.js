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
const phrase = l => l.map(m => m.t).join('');
// « acheter ; faire des achats (…) » → « acheter »
const court = fr => fr.replace(/\(.*?\)/g, '').split(/[;,]/)[0].trim();

// Les mots du texte jamais étudiés, les plus simples d'abord
const nouveaux = () => [...new Set(lignes.flat().map(m => m.w).filter(w => w?.id && !isSeen(w)))]
  .sort((a, b) => (hskOf(a.hanzi) || 9) - (hskOf(b.hanzi) || 9)).slice(0, 12);

function ligneHTML(l, i) {
  const sens = l.map(m => m.w && court(m.w.fr)).filter(Boolean).join(' · ');
  return `
    <div class="story-line" data-line="${i}">
      <p class="story-zh">${l.map((m, j) => (m.w ? `<button class="story-word" data-act="texte-mot" data-l="${i}" data-m="${j}">${opts.py ? `<small>${esc(pinyinText(m.w.py)) || '?'}</small>` : ''}<span class="hz">${hz(m.t, m.w.py)}</span></button>`
        : `<span class="hz story-punct">${esc(m.t)}</span>`)).join('')}</p>
      ${l.some(m => m.w) ? `<div class="story-tools">${sayBtn(phrase(l))}</div>` : ''}
      ${opts.fr && sens ? `<p class="story-fr">${esc(sens)}</p>` : ''}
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
    <div class="story-paper">${lignes.map(ligneHTML).join('')}</div>
    <p class="small muted center">${tx('Touchez un mot pour ouvrir sa fiche.')}</p>
    ${mots.length ? `<h3 class="section-title">${tx('Mots nouveaux pour vous')}</h3>${wordList(mots, true)}
      <button class="btn wide" data-act="texte-ajout">${tx('Ajouter ce mot à mes révisions|Ajouter ces {n} mots à mes révisions', { n: mots.length })}</button>` : ''}
    <p class="center"><button class="btn ghost" data-act="texte-autre">${tx('Lire un autre texte')}</button></p>`;
}

const saisieHTML = () => `
    <p>${tx('Collez un message, un menu ou un panneau : l’app le découpe en mots et vous donne le pinyin et le sens.')}</p>
    <textarea class="text-input" id="texte-zh" rows="6" maxlength="${MAX}" lang="zh-CN" placeholder="${tx('Texte en chinois')}" aria-label="${tx('Texte en chinois')}">${esc(texte)}</textarea>
    <div class="row-center">
      ${navigator.clipboard?.readText ? `<button class="btn ghost" data-act="texte-coller">${art('coller')} ${tx('Coller')}</button>` : ''}
      <button class="btn" data-act="texte-lire">${tx('Lire le texte')}</button>
    </div>
    <p class="note">${art('photo')} ${tx('Une photo ? Sur iPhone, ouvrez-la dans Photos, gardez le doigt sur le texte, touchez « Copier », puis collez-le ici.')}</p>`;

export const viewTexte = () => `
    <div class="lesson-head">
      <button class="ghost-x" data-act="outil-quit" aria-label="${tx('Retour')}">${icon('back')}</button>
      <div><h2>${tx('Lire un texte')} <span class="hz-inline">${hz('读中文')}</span></h2></div>
    </div>
    ${lignes ? luHTML() : saisieHTML()}`;

function lire() {
  if (![...texte].some(isHan)) { toast(tx('Il n’y a pas de caractère chinois dans ce texte.')); return; }
  lignes = decoupe(texte.slice(0, MAX));
  rerender(false);
}

export const texteActions = {
  'outil-quit'() { state.outil = null; rerender(false); },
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
