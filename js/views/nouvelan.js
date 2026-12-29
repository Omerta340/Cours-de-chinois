// Le grand Nouvel An : une façade de 22 portes, une par jour de fête. Derrière chacune, une tradition, une phrase, trois mots, une question et un cadeau.
import { load, save, esc, hz, showHz, sayBtn, pinyinHTML, icon, artURL, openSheet, toast } from '../core.js';
import { nouvelAn, frDay } from '../fetes.js';
import { JOURS } from '../nouvelan.js';
import { earnCoins } from '../game.js';
import { sfx, confetti } from '../fx.js';
import { tx } from '../i18n.js';

const img = e => (e.startsWith('na-') ? `art/hd/${e}.webp` : artURL(e));
const ouvertes = na => (na.essai ? essai : load('nouvelan', {})[na.an] || []);
const essai = []; // ?fete=nouvelan : tout est ouvert, rien n'est gardé
const CADEAUX = { [-1]: 100, 0: 100, 14: 100 }; // le réveillon, le jour de l'An et les Lanternes
const cadeau = j => CADEAUX[j] || 20;
const frText = s => esc(s).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${showHz(run)}</span>`);

function mur(na) {
  const O = ouvertes(na);
  openSheet(`<div class="sheet-list na">
    <h2>${tx('Le grand Nouvel An')}</h2>
    <p class="muted">${na.ouvert ? tx('Une porte par jour, jusqu’à la fête des Lanternes. Les portes manquées restent ouvertes.') : tx('La première porte s’ouvrira le {date}.', { date: frDay(na.jour0 - 7) })}</p>
    <div class="na-facade"><img class="na-toit" src="art/hd/na-toit.webp" alt="" width="1056" height="293">
      <div class="na-portes">${JOURS.map(o => {
        const faite = O.includes(o.j), libre = o.j <= na.j, date = frDay(na.jour0 + o.j);
        return `<button class="na-porte${faite ? ' faite' : libre ? ' libre' : ''}${o.j === na.j ? ' jour' : ''}" data-act="na-porte" data-j="${o.j}" aria-label="${esc(`${date} · ${o.fr}`)}${faite ? '' : libre ? ` · ${tx('à ouvrir')}` : ` · ${tx('fermée')}`}">
          <span class="na-baie"><img src="art/hd/na-${faite ? 'ouverte' : 'porte'}.webp" alt="" width="240" height="298">${faite ? `<img class="na-objet" src="${img(o.e)}" alt="">` : ''}</span>
          <b class="hz">${showHz(o.hz)}</b><small>${date}</small></button>`;
      }).join('')}</div></div>
    <p class="small muted center">${tx('<b>{k} / {n}</b> portes ouvertes', { k: O.length, n: JOURS.length })}</p></div>`);
}

// Une question sur un des trois mots, puis le cadeau du jour
function jour(na, o) {
  const fait = ouvertes(na).includes(o.j), q = Math.abs(o.j) % 3, ordre = [0, 1, 2].map(k => (k + Math.abs(o.j)) % 3);
  openSheet(`<div class="sheet-list na na-jour">
    <div class="lesson-head"><button class="ghost-x" data-act="na-open" aria-label="${tx('Retour aux portes')}">${icon('back')}</button>
      <div><small class="muted">${frDay(na.jour0 + o.j)} · <span class="hz">${hz(o.hz, o.py)}</span> ${pinyinHTML(o.py)}</small><h2>${esc(o.fr)}</h2></div></div>
    <div class="na-seuil"><img src="art/hd/na-ouverte.webp" alt="" width="240" height="298"><img class="na-objet" src="${img(o.e)}" alt=""></div>
    <p>${frText(o.text)}</p>
    <div class="card na-phrase"><p class="na-hz"><span class="hz">${hz(o.phrase[0], o.phrase[1])}</span> ${sayBtn(o.phrase[0])}</p><p>${pinyinHTML(o.phrase[1])}</p><p class="muted">${esc(o.phrase[2])}</p></div>
    <div class="ev-words">${o.mots.map(([h, py, fr]) => `<button class="ev-word" data-act="say" data-say="${esc(h)}"><span class="hz">${hz(h, py)}</span>
      <span class="ev-word-txt"><span class="small">${pinyinHTML(py)}</span><span class="small muted">${esc(fr)}</span></span><span class="ev-word-ic" aria-hidden="true">${icon('sound')}</span></button>`).join('')}</div>
    <div class="na-don">${fait ? pris(o) : `<h3>${tx('Que veut dire {mot} ?', { mot: `<span class="hz">${showHz(o.mots[q][0])}</span>` })}</h3>
      <div class="story-choices">${ordre.map(k => `<button class="opt small-opt" data-act="na-rep" data-j="${o.j}" data-ok="${+(k === q)}">${esc(o.mots[k][2])}</button>`).join('')}</div>`}</div></div>`);
}
const pris = o => `<p class="ok-text center">${tx('Cadeau du jour reçu : {n} pièces.', { n: cadeau(o.j) })}</p><button class="btn ghost wide" data-act="na-open">${tx('Retour aux portes')}</button>`;

export const nouvelanActions = {
  'na-open'() { const na = nouvelAn(); if (na) mur(na); },
  'na-porte'(el) {
    const na = nouvelAn(), o = JOURS.find(x => x.j === +el.dataset.j);
    if (o.j > na.j) { sfx('tap'); toast(tx('Cette porte s’ouvre le {date}.', { date: frDay(na.jour0 + o.j) })); return; }
    el.classList.add('ouvre'); // la lumière monte entre les battants
    setTimeout(() => el.isConnected && jour(na, o), ouvertes(na).includes(o.j) ? 0 : 520);
  },
  'na-rep'(el) {
    if (el.dataset.ok !== '1') { sfx('ko'); el.classList.add('wrong'); el.disabled = true; return; }
    const na = nouvelAn(), o = JOURS.find(x => x.j === +el.dataset.j), O = ouvertes(na);
    if (O.includes(o.j)) return;
    if (na.essai) essai.push(o.j);
    else { save('nouvelan', { ...load('nouvelan', {}), [na.an]: [...O, o.j] }); earnCoins(cadeau(o.j)); }
    sfx('ok'); confetti({ count: 45 });
    document.querySelector('.na-don').innerHTML = pris(o);
  },
};
