// Mes listes : des mots rangés sous un nom choisi (« Mon voyage », « Mon cours du mardi »), à réviser à part.
// Chaque liste est un thème de plus dans la page Mots (views/mots.js) : liste, cartes et exercices marchent comme pour les autres.
import { WORDS, majPerso } from '../data.js';
import { $, esc, load, save, icon, art, hz, isHan, pinyinHTML, toast, state, rerender, openSheet, closeSheet, themeSeal } from '../core.js';
import { pinyinText } from '../pinyin.js';
import { sonsDe } from '../decoupe.js';
import { PERSO, motPerso } from '../perso.js';
import { lireListe, versCode, duLien } from '../liste-texte.js';
import { motsTrouves, oublieIndex } from './explorer.js';
import { colle } from './aide.js';
import { shareText, appUrl } from './partage.js';
import { isIOS, isStandalone } from './tons.js';
import { tx } from '../i18n.js';

const listes = load('listes', []); // { id: 'liste-…', nom, mots: [id de mot] }
const listeDe = id => listes.find(l => l.id === id);
export const listeThemes = () => listes.map(l => ({ id: l.id, name: esc(l.nom) }));
const motDe = id => WORDS.find(w => w.id === id);
// Un mot dont la fiche a changé depuis (pinyin corrigé, mot personnel entré dans l'app) se retrouve par ses caractères
listes.forEach(l => { l.mots = [...new Set(l.mots.map(m => (motDe(m) || WORDS.find(w => w.hanzi === m.split('|')[0]))?.id || m))]; });
function ouvre(l) {
  Object.assign(state, { tab: 'mots', vocabTheme: l.id, vocabMode: 'liste', vocabMore: 0, cards: null });
  closeSheet();
  rerender(false);
}
export const listeWords = id => (listeDe(id)?.mots || []).map(motDe).filter(Boolean);
// La page Mots, si elle montre cette liste
const redessine = id => { if (state.tab !== 'mots' || state.vocabTheme !== id) return; if (state.cards?.source === 'theme') state.cards = null; rerender(false); };

const champ = (nom, texte, plus = '') => `<label class="ex-search"><input data-input="${nom}" placeholder="${texte}" aria-label="${texte}" autocomplete="off" ${plus}></label>`;
const creerHTML = (mot = '') => `<div class="liste-creer">${champ('liste-nouveau', tx('Mon voyage, Mon cours du mardi…'), 'maxlength="30" enterkeyhint="done"')}<button class="btn small" data-act="liste-creer" data-mot="${esc(mot)}">${tx('Créer')}</button></div>`;

// Fiche d'un mot : les listes où le ranger, dépliées par un bouton
export const listeBtn = mot => `<button class="btn small ghost" data-act="liste-choix" data-mot="${esc(mot)}" aria-expanded="false">${tx('Mettre dans une liste')}</button>`;
const choixHTML = mot => `${listes.length ? `<div class="liste-puces">${listes.map(l => {
  const on = l.mots.includes(mot);
  return `<button class="chip ${on ? 'on' : ''}" data-act="liste-mot" data-id="${l.id}" data-mot="${esc(mot)}" aria-pressed="${on}">${on ? icon('check') : '+'} ${esc(l.nom)}</button>`;
}).join('')}</div>` : ''}${creerHTML(mot)}`;

// En haut d'une liste : son nom (à toucher pour le changer), ajouter, s'entraîner, supprimer
export function listeHTML(id, words) {
  return `<div class="card hard-card">
      ${champ('liste-nom', tx('Nom de la liste'), `maxlength="30" enterkeyhint="done" data-id="${id}" value="${esc(listeDe(id).nom)}"`)}
      ${words.length ? '' : `<p class="small muted">${tx('Cette liste est vide. Cherchez vos mots en chinois, en pinyin ou en français.')}</p>`}
      ${words.length >= 4 ? `<button class="btn wide" data-act="hard-quiz" data-t="${id}">${icon('play')} ${tx('S’entraîner sur ces {n} mots', { n: words.length })}</button>` : words.length ? `<p class="small muted">${tx('Encore {n} mot(s) et l’entraînement s’ouvre.', { n: 4 - words.length })}</p>` : ''}
      <div class="row-center"><button class="btn small ${words.length ? 'ghost' : ''}" data-act="liste-ajouter" data-id="${id}">${tx('Ajouter des mots')}</button>${words.length ? `<button class="btn small ghost" data-act="liste-envoyer" data-id="${id}">${tx('Envoyer')}</button>` : ''}<button class="btn small ghost" data-act="liste-supprimer" data-id="${id}">${tx('Supprimer la liste')}</button></div>
    </div>`;
}

const rangee = (l, w) => {
  const on = l.mots.includes(w.id);
  return `<button class="ex-res" data-act="liste-mot" data-id="${l.id}" data-mot="${esc(w.id)}" aria-pressed="${on}"><span class="ex-res-img ex-res-hz hz">${hz(w.hanzi)}</span><span class="ex-res-txt"><b>${pinyinHTML(w.py)}</b><small>${esc(w.fr)}</small></span><span class="liste-etat">${on ? icon('check') : '+'}</span></button>`;
};
export function onListeInput(el) {
  const l = listeDe(el.dataset.id), q = el.value.trim();
  if (el.dataset.input === 'liste-nom') { if (l && q) { l.nom = q; save('listes', listes); } else if (l) el.value = l.nom; redessine(l?.id); return; }
  const mots = motsTrouves(q), han = [...q].filter(isHan).join('');
  $('#liste-res').innerHTML = (q ? '' : collerBtn(l.id)) + mots.slice(0, 12).map(w => rangee(l, w)).join('')
    + (han && !WORDS.some(w => w.hanzi === han) ? `<button class="btn ghost wide" data-act="perso-form" data-id="${l.id}" data-h="${han}">${tx('Ajouter « {mot} » comme nouveau mot', { mot: han })}</button>`
      : !mots.length && q.length > 1 ? `<p class="muted small center">${tx('Aucun résultat pour « {q} ».', { q: esc(q) })}<br>${tx('Pour ajouter un mot que l’app ne connaît pas, tapez-le en chinois.')}</p>` : '');
}

/* ---------- Mes propres mots, listes collées et listes reçues ---------- */

const collerBtn = id => `<button class="btn ghost wide" data-act="liste-coller" data-id="${id}">${art('coller')} ${tx('Coller une liste ou un texte')}</button>`;
export const persoBtn = w => (w.theme === 'perso' ? `<button class="btn small ghost" data-act="perso-form" data-h="${w.hanzi}">${tx('Modifier')}</button>` : '');
const gardePerso = () => { save('perso', PERSO); majPerso(); oublieIndex(); };
// Un mot personnel déjà là garde son pinyin et son sens, sauf si on le modifie
function notePerso(mot, change) {
  const i = PERSO.findIndex(m => m.hanzi === mot.hanzi);
  if (i < 0) PERSO.push(mot); else if (change) PERSO[i] = mot;
}
let collage = null; // la liste collée en cours : { id, mots: [id de mot], incomplets: ['王丽'] }

function remplir(l, { mots, neufs, incomplets }) {
  neufs.forEach(m => notePerso(m));
  if (neufs.length) gardePerso();
  const ids = [...mots.map(w => w.id), ...neufs.map(m => m.hanzi + '|perso')];
  l.mots = [...new Set([...l.mots, ...ids])];
  save('listes', listes);
  collage = { id: l.id, mots: ids, incomplets };
}
function collageHTML() {
  const l = listeDe(collage.id), { mots, incomplets } = collage;
  return `<div class="sheet-list"><h2>${tx('{n} mot ajouté|{n} mots ajoutés', { n: mots.length })}</h2>
      ${incomplets.length ? `<p class="muted small">${tx('L’app ne connaît pas ces mots. Touchez-les pour donner leur sens :')}</p>
        <div class="liste-puces">${incomplets.map(h => `<button class="chip" data-act="perso-form" data-id="${l.id}" data-h="${h}">+ <span class="hz">${hz(h)}</span></button>`).join('')}</div>` : ''}
      ${mots.length ? `<p class="muted small">${tx('Touchez un mot pour l’enlever.')}</p>` : ''}
      <div id="liste-res">${mots.map(motDe).filter(Boolean).map(w => rangee(l, w)).join('')}</div>
      <button class="btn wide" data-act="sheet-close">${tx('Terminé')}</button></div>`;
}

// Lien reçu (?liste=…) : on montre ce qu'il contient avant d'ajouter quoi que ce soit
let recue = null;
export function readListe() {
  const code = new URLSearchParams(location.search).get('liste');
  if (!code) return;
  const lien = location.href;
  history.replaceState(null, '', appUrl());
  recue = duLien(code);
  if (!recue) { toast(tx('Ce lien de liste est abîmé : demandez-en un nouveau.')); return; }
  recue.lien = lien;
  const h = [...recue.mots, ...recue.neufs].map(m => m.hanzi);
  setTimeout(() => openSheet(`<div class="sheet-body">
      <p class="eyebrow">${tx('Liste reçue')}</p>
      <h2>${esc(recue.nom) || tx('Nouvelle liste')}</h2>
      <p class="hz liste-apercu">${hz(h.slice(0, 24).join('、'))}${h.length > 24 ? '…' : ''}</p>
      <p class="muted small">${tx('{n} mot|{n} mots', { n: h.length })}</p>
      <button class="btn" data-act="liste-recevoir">${tx('Ajouter à mes listes')}</button>
      ${isIOS() && !isStandalone() ? `<p class="muted small">${colle(tx('L’app est déjà sur votre écran d’accueil ? Copiez ce lien, ouvrez l’app, puis collez-le dans une liste : « Ajouter des mots », « Coller une liste ».'))}</p>
        <button class="btn small ghost" data-act="liste-copier">${tx('Copier le lien')}</button>` : ''}
    </div>`), 600);
}

export const listesActions = {
  'liste-choix'(el) {
    const box = $('#liste-choix'), ouvre = !box.innerHTML;
    box.innerHTML = ouvre ? choixHTML(el.dataset.mot) : '';
    el.setAttribute('aria-expanded', ouvre);
  },
  'liste-nouvelle'() {
    openSheet(`<div class="sheet-list"><h2>${tx('Nouvelle liste')}</h2>${creerHTML()}</div>`);
    $('[data-input="liste-nouveau"]').focus();
  },
  'liste-creer'(el) {
    const input = $('[data-input="liste-nouveau"]'), nom = input.value.trim(), mot = el.dataset.mot;
    if (!nom) { input.focus(); return; }
    const l = { id: `liste-${Date.now().toString(36)}`, nom, mots: mot ? [mot] : [] };
    listes.push(l);
    save('listes', listes);
    if (mot) { $('#liste-choix').innerHTML = choixHTML(mot); return; }
    ouvre(l);
  },
  // Ajoute le mot à la liste, ou l'enlève (fiche d'un mot, recherche)
  'liste-mot'(el) {
    const l = listeDe(el.dataset.id), { mot } = el.dataset, on = !l.mots.includes(mot);
    l.mots = on ? [...l.mots, mot] : l.mots.filter(m => m !== mot);
    save('listes', listes);
    el.outerHTML = el.closest('#liste-res') ? rangee(l, WORDS.find(w => w.id === mot)) : '';
    if ($('#liste-choix')?.innerHTML) $('#liste-choix').innerHTML = choixHTML(mot);
    redessine(l.id);
  },
  'liste-ajouter'(el) {
    openSheet(`<div class="gsearch">${champ('liste-cherche', tx('Chinois, pinyin ou français'), `type="search" autocapitalize="off" spellcheck="false" enterkeyhint="search" data-id="${el.dataset.id}"`)}<div id="liste-res">${collerBtn(el.dataset.id)}</div></div>`);
    $('[data-input="liste-cherche"]').focus();
  },
  'liste-coller'(el) {
    openSheet(`<div class="sheet-list"><h2>${tx('Coller une liste')}</h2>
      <p class="muted small">${tx('La liste de votre professeur, un texte en chinois, ou le lien d’une liste reçue. Un mot par ligne, avec ou sans pinyin et français.')}</p>
      <textarea class="text-input" id="liste-texte" rows="7" maxlength="6000" placeholder="你好 nǐ hǎo bonjour" aria-label="${tx('Coller une liste')}"></textarea>
      <button class="btn wide" data-act="liste-lire" data-id="${el.dataset.id}">${tx('Ajouter à la liste')}</button></div>`);
    $('#liste-texte').focus();
  },
  'liste-lire'(el) {
    const r = lireListe($('#liste-texte').value);
    if (!r || !(r.mots.length + r.neufs.length + r.incomplets.length)) { toast(tx('Il n’y a pas de caractère chinois dans ce texte.')); return; }
    remplir(listeDe(el.dataset.id), r);
    openSheet(collageHTML());
    redessine(el.dataset.id);
  },
  'liste-recevoir'() {
    const l = { id: `liste-${Date.now().toString(36)}`, nom: recue.nom || tx('Nouvelle liste'), mots: [] };
    listes.push(l);
    remplir(l, recue);
    ouvre(l);
  },
  async 'liste-copier'() { try { await navigator.clipboard.writeText(recue.lien); toast(tx('Lien copié.')); } catch { /* refusé */ } },
  'liste-envoyer'(el) {
    const l = listeDe(el.dataset.id);
    shareText(l.nom, tx('Ma liste de mots chinois « {nom} » :', { nom: l.nom }), `${appUrl()}?liste=${versCode(l.nom, listeWords(l.id))}`);
  },
  // Un mot à soi : pinyin proposé, sens à donner
  'perso-form'(el) {
    const { h, id = '' } = el.dataset, mot = PERSO.find(m => m.hanzi === h), py = mot?.py.split(' ') || sonsDe(h);
    openSheet(`<div class="sheet-list liste-perso"><h2>${mot ? tx('Modifier') : tx('Nouveau mot')}</h2>
      <p class="hz giant">${hz(h)}</p>
      <label>${tx('Pinyin')}<input class="text-input" id="perso-py" value="${esc(py.map(pinyinText).join(' '))}" placeholder="wáng lì" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      <p class="muted small">${colle(tx('Vérifiez les accents : un caractère peut se lire de plusieurs façons. « wang2 li4 » marche aussi.'))}</p>
      <label>${tx('Sens')}<input class="text-input" id="perso-fr" value="${esc(mot?.fr || '')}" maxlength="80" autocomplete="off"></label>
      <button class="btn wide" data-act="perso-garder" data-h="${h}" data-id="${id}">${tx('Enregistrer')}</button>
      ${mot ? `<button class="btn small ghost" data-act="perso-supprimer" data-h="${h}">${tx('Supprimer ce mot')}</button>` : ''}</div>`);
    $('#perso-fr').focus();
  },
  'perso-garder'(el) {
    const { h, id } = el.dataset, fr = $('#perso-fr').value.trim(), mot = motPerso(h, $('#perso-py').value, fr || '?'), l = listeDe(id);
    if (!mot) { toast(colle(tx('Le pinyin doit avoir une syllabe par caractère : « wáng lì » pour 王丽.'))); $('#perso-py').focus(); return; }
    if (!fr) { toast(tx('Donnez le sens du mot.')); $('#perso-fr').focus(); return; }
    notePerso(mot, true);
    gardePerso();
    if (l) { l.mots = [...new Set([...l.mots, h + '|perso'])]; save('listes', listes); }
    const suite = l && collage?.id === id && collage.incomplets.includes(h);
    if (suite) { collage.incomplets = collage.incomplets.filter(x => x !== h); collage.mots.push(h + '|perso'); openSheet(collageHTML()); } else { closeSheet(); toast(tx('Mot enregistré.')); }
    if (l) redessine(id); else rerender();
  },
  'perso-supprimer'(el) {
    const { h } = el.dataset;
    if (!confirm(tx('Supprimer ce mot de l’app et de vos listes ?'))) return;
    PERSO.splice(PERSO.findIndex(m => m.hanzi === h), 1);
    gardePerso();
    listes.forEach(l => { l.mots = l.mots.filter(m => m !== h + '|perso'); });
    save('listes', listes);
    if (state.cards?.source === 'theme') state.cards = null;
    if (state.vocabTheme === 'perso' && !PERSO.length) state.vocabTheme = 'mesmots';
    closeSheet();
    rerender(false);
  },
  'liste-supprimer'(el) {
    const l = listeDe(el.dataset.id);
    if (!confirm(tx('Supprimer la liste « {nom} » ? Les mots restent dans l’app.', { nom: l.nom }))) return;
    listes.splice(listes.indexOf(l), 1);
    save('listes', listes);
    state.vocabTheme = 'mesmots'; state.cards = null;
    rerender(false);
  },
};
export const nouvelleListeTile = () => `<button class="theme-tile" data-act="liste-nouvelle">${themeSeal('liste-', 'tt-icon')}<b>+ ${tx('Nouvelle liste')}</b><small>${tx('Vos mots, sous le nom de votre choix')}</small></button>`;
