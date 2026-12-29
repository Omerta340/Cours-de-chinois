// Mon nom chinois : trois propositions à la fois, puis le nom choisi est gravé sur un sceau rouge.
import { save, esc, hz, sayBtn, openSheet, rerender } from '../core.js';
import { profile } from '../game.js';
import { pinyinHTML } from '../pinyin.js';
import { SENS, nomsPour, texteSceau } from '../nom.js';
import { tx } from '../i18n.js';

const q = { prenom: '', genre: 't', i: 0 };
const GENRES = [['t', tx('Pour tous')], ['f', tx('Féminin')], ['m', tx('Masculin')]];

// Le sceau, en image : caractères blancs creusés dans l'encre rouge, bords et creux irréguliers
async function graveSceau(nom) {
  const T = 220, c = document.createElement('canvas'), x = c.getContext('2d'), t = texteSceau(nom);
  c.width = c.height = T;
  await document.fonts.load('90px WenKai', t).catch(() => {});
  let g = 7; const r = () => (g = (g * 16807) % 2147483647) / 2147483647;
  x.fillStyle = '#c02b1d'; x.beginPath();
  for (let k = 0; k < 4; k++) for (let i = 0; i < 24; i++) { // un carré aux bords ébréchés
    const u = 10 + i * 200 / 24, v = 8 + r() * 3.4 + (r() < 0.07 ? 5 : 0), [px, py] = [[u, v], [T - v, u], [T - u, T - v], [v, T - u]][k];
    x.lineTo(px, py);
  }
  x.fill();
  x.strokeStyle = x.fillStyle = '#fff'; x.globalCompositeOperation = 'destination-out'; x.lineJoin = 'round';
  x.lineWidth = 3; x.strokeRect(20, 20, T - 40, T - 40);
  x.font = '88px WenKai, "Kaiti SC", serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 4;
  [...t].forEach((ch, i) => { const px = i < 2 ? 154 : 66, py = i % 2 ? 156 : 68; x.strokeText(ch, px, py); x.fillText(ch, px, py); });
  for (let i = 0; i < 90; i++) { x.beginPath(); x.arc(r() * T, r() * T, 0.4 + r() * r() * 2.2, 0, 7); x.fill(); } // l'encre qui a manqué
  return c.toDataURL('image/png');
}

const listeHTML = () => {
  const L = nomsPour(q.prenom, q.genre), n = L.length;
  return [0, 1, 2].map(k => L[(q.i + k) % n]).map(o => `
    <div class="card nom-carte">
      <div class="nom-tete"><b class="hz">${hz(o.hz)}</b> ${sayBtn(o.hz)}</div>
      <p class="nom-py">${pinyinHTML(o.py)}</p>
      <p class="muted">${[[o.nom, o.sens], ...[...o.prenom].map(c => [c, SENS[c]])].map(([c, s]) => `<span class="nom-sens"><span class="hz">${hz(c)}</span> ${esc(s)}</span>`).join(' ')}</p>
      ${o.proche && q.prenom ? `<p class="small muted">${tx('{nom} rappelle le début de {prenom}.', { nom: pinyinHTML(o.py.split('|')[0]), prenom: esc(q.prenom) })}</p>` : ''}
      <button class="btn small" data-act="nom-choix" data-hz="${o.hz}" data-py="${o.py}">${tx('Choisir ce nom')}</button>
    </div>`).join('');
};
const montre = () => { document.querySelector('#nom-liste').innerHTML = listeHTML(); };

function ouvre() {
  q.prenom = (profile()?.name || '').trim().split(/\s+/)[0]; q.i = 0;
  openSheet(`<div class="sheet-list nom">
    <h2>${tx('Mon nom chinois')}</h2>
    <p class="muted">${tx('En chinois, le nom de famille vient d’abord. Choisissez un vrai nom : il sera gravé sur votre sceau.')}</p>
    <label class="nom-champ">${tx('Votre prénom')}<input class="text-input" id="nom-prenom" type="text" maxlength="24" value="${esc(q.prenom)}" autocomplete="given-name"></label>
    <div class="nom-genres" role="group" aria-label="${tx('Type de prénom')}">${GENRES.map(([g, l]) => `<button class="chip${g === q.genre ? ' on' : ''}" data-act="nom-genre" data-g="${g}" aria-pressed="${g === q.genre}">${l}</button>`).join('')}</div>
    <div id="nom-liste" aria-live="polite">${listeHTML()}</div>
    <button class="btn ghost wide" data-act="nom-autres">${tx('D’autres noms')}</button></div>`);
  document.querySelector('#nom-prenom').addEventListener('input', e => { q.prenom = e.target.value.trim(); q.i = 0; montre(); });
}

export const nomActions = {
  'nom-open'() { ouvre(); },
  'nom-genre'(el) {
    q.genre = el.dataset.g; q.i = 0;
    document.querySelectorAll('.nom-genres .chip').forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    montre();
  },
  'nom-autres'() { q.i += 3; montre(); document.querySelector('#nom-liste').scrollIntoView({ block: 'nearest' }); },
  async 'nom-choix'(el) {
    const { hz: nom, py } = el.dataset, img = await graveSceau(nom);
    save('nomChinois', { hz: nom, py, img });
    rerender(false);
    openSheet(`<div class="sheet-body nom">
      <div class="nom-scene" aria-hidden="true"><img class="nom-empreinte" src="${img}" alt=""><i class="nom-pierre"></i></div>
      <h2 class="nom-tete"><b class="hz">${hz(nom)}</b> ${sayBtn(nom)}</h2>
      <p class="nom-py">${pinyinHTML(py)}</p>
      <p class="muted">${tx('Votre sceau signe maintenant votre carte de lettré et les cartes postales de votre jardin.')}</p>
      <button class="btn ghost" data-act="nom-open">${tx('Changer de nom')}</button></div>`);
  },
};
