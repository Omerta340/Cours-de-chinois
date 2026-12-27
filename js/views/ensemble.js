// Parler en même temps (跟着说) : la voix lit une phrase, on la dit par-dessus, à trois vitesses. Noté sur le rythme et les tons.
import { esc, icon, art, pinyinText, load, save, state, rerender, toast, musiqueBas, recordingOf, speakPace, speakAll } from '../core.js';
import { canAnalyse, recordVoice, stopVoice, analyseTones, calage } from '../tons-voix.js';
import { primeMyVoice, gardeVoix, playMyVoice, speakErrorMessage } from '../speech.js';
import { tonesOf } from '../pinyin.js';
import { starsHTML } from '../writer.js';
import { reward } from '../game.js';
import { baoFin } from '../bao-fin.js';
import { OU, repliques, voixDe, ouvreTheatre, dit, panneau } from '../theatre.js';
import { DIALOGUES } from '../data.js';
import { dialogueById } from './cours.js';
import { choixHTML } from './ecouter.js';
import { micLevel } from './record.js';
import { tx } from '../i18n.js';

const VITESSES = [[0.75, tx('Lentement')], [1, tx('Normal')], [1.25, tx('Vite')]];
const scores = load('ensemble', {}); // dialogue → meilleure moyenne d'étoiles, sur 3
const pause = ms => new Promise(r => setTimeout(r, ms));

// Les phrases d'un dialogue : celles d'un seul personnage (celui qui en a le plus), les cinq plus courtes, dans l'ordre
export function phrasesDe(id) {
  const vues = new Set(), L = repliques(id).filter(([, , [h, py]]) => { const n = tonesOf(py).length; return n > 1 && n < 15 && !vues.has(h) && vues.add(h); });
  const par = [...new Set(L.map(l => l[1]))].map(qui => L.filter(l => l[1] === qui)).sort((a, b) => b.length - a.length)[0];
  const courtes = new Set([...par].sort((a, b) => a[2][0].length - b[2][0].length).slice(0, 5));
  return par.filter(l => courtes.has(l));
}

let e = null; // { id, phrases, i, pas (vitesse), etoiles: { 'phrase-vitesse': n } }
let tour = 0; // l'essai en cours : ce qui revient d'un essai abandonné est ignoré
let maVoix = null; // en train d'être réécoutée
const nouveau = () => { maVoix?.stop(); maVoix = null; speakAll([]); return ++tour; }; // rien ne joue encore quand le micro s'ouvre
const fini = () => e.pas === VITESSES.length - 1;
const ferme = () => { nouveau(); stopVoice(); e = null; if (state.outil === 'ensemble' || state.runOpen) rerender(); };

/* ---------- Le panneau, sous la scène ---------- */

const cadre = html => panneau(`<div class="center">
    <div class="th-fil" role="progressbar" aria-valuemin="0" aria-valuemax="${e.phrases.length * 3}" aria-valuenow="${e.i * 3 + e.pas}"><i style="width:${(e.i * 3 + e.pas) / (e.phrases.length * 3) * 100}%"></i></div>
    <div class="ens-pas">${VITESSES.map(([, nom], k) => `<span class="${k === e.pas ? 'on' : ''}">${nom}${e.etoiles[`${e.i}-${k}`] ? ` ${icon('check')}` : ''}</span>`).join('')}</div>${html}</div>`);

function pret() {
  nouveau();
  const [, qui, l] = e.phrases[e.i];
  dit('d', qui, l, null, { muet: true });
  cadre(`<button class="btn wide" data-act="ens-parle">${icon('mic')} ${tx('Parler avec la voix')}</button>
    <button class="btn ghost wide" data-act="ens-ecoute">${icon('sound')} ${tx('Écouter d’abord')}</button>
    <p class="small muted">${art('casque')} ${tx('Mettez des écouteurs : le micro n’entendra que vous.')}</p>`);
}

/* ---------- Un essai ---------- */

// La voix modèle : ses syllabes, pour suivre le texte et comparer le rythme
const modeles = {};
async function modeleDe(texte, tons, mots) {
  if (!modeles[texte]) {
    const son = await primeMyVoice().decodeAudioData(await (await fetch(recordingOf(texte))).arrayBuffer());
    modeles[texte] = { ...analyseTones(son.getChannelData(0), son.sampleRate, tons, { words: mots }).voix, duree: son.duration };
  }
  return modeles[texte];
}

// Lit la phrase à la vitesse choisie, le texte s'encre syllabe par syllabe ; renvoie l'heure où la voix a commencé
function lis(m, essai) {
  const [, qui, l] = e.phrases[e.i], [v] = VITESSES[e.pas];
  return new Promise(ok => {
    let lecteur, debut = 0;
    dit('d', qui, l, () => ok(debut), { parler: (texte, fin) => { lecteur = speakPace(texte, v, fin); setTimeout(fin, 2500 + m.duree / v * 1000); } }); // au cas où la fin n'est jamais signalée
    musiqueBas(20000, 0); // rien d'autre que les deux voix dans le micro
    const b = document.querySelector('.th-bulle'), suis = () => {
      if (essai !== tour || !b.isConnected) return;
      const t = lecteur.currentTime;
      if (t > 0.05 && !debut) debut = performance.now() - t / v * 1000;
      b.classList.add('ens-suit');
      b.querySelectorAll('.hz > span').forEach((s, k) => s.classList.toggle('dite', !m.segs?.[k] || t * 100 >= m.segs[k][0]));
      requestAnimationFrame(suis);
    };
    suis();
  });
}

async function essaie(avecMicro) {
  const essai = nouveau(), [, qui, [h, py]] = e.phrases[e.i], [v] = VITESSES[e.pas], tons = tonesOf(py), mots = py.split('|').map(x => tonesOf(x).length).filter(Boolean);
  const encore = () => essai === tour && !!e;
  primeMyVoice(); // iOS : le son s'ouvre pendant l'appui
  cadre(`<div class="ens-compte" aria-live="assertive"></div>${avecMicro ? `<span class="mic-btn on">${icon('mic')}</span>` : ''}`);
  try {
    let voix = null;
    if (avecMicro) await new Promise((ouvert, refus) => { // attend que le micro écoute vraiment
      const niveau = micLevel(document.querySelector('.th-panneau .mic-btn'));
      voix = recordVoice(20000, x => { ouvert(); niveau(x); }, { silence: Infinity, echo: true });
      voix.catch(refus);
    });
    const m = await modeleDe(voixDe(qui, h), tons, mots);
    if (avecMicro) for (const c of '三二一') {
      if (!encore()) return;
      document.querySelector('.ens-compte').innerHTML = `<b class="hz">${c}</b>`;
      await pause(450);
    }
    if (!encore()) return;
    document.querySelector('.ens-compte').innerHTML = `<p><b>${avecMicro ? tx('Parlez !') : tx('Écoutez')}</b></p>`;
    const debut = await lis(m, essai);
    if (!encore()) return;
    if (!avecMicro) { pret(); return; }
    await pause(700); // la fin de votre voix, un peu après la sienne
    if (!encore()) return;
    stopVoice();
    const r = await voix; gardeVoix(r.samples, r.rate, h);
    const a = analyseTones(r.samples, r.rate, tons, { words: mots });
    resultat(a, a.voix && calage(a.voix, m, v, (debut - r.debut) / 1000), m, py);
  } catch (err) {
    stopVoice(); if (!encore()) return;
    toast(speakErrorMessage(err)); pret();
  }
}

/* ---------- Le résultat ---------- */

// Le rythme : une bonne réplique suit la voix de près (jusqu'à 0,6 s) et dure à peu près autant qu'elle
export const rythme = c => (c.duree > 1.3 ? tx('Vous finissez après la voix : liez les syllabes, sans pause.') : c.duree < 0.75 ? tx('Il manque des syllabes : allez jusqu’au bout de la phrase.')
  : c.retard > 0.6 ? tx('Vous partez en retard : parlez dès la première syllabe.') : c.retard < -0.3 ? tx('Vous partez avant la voix : attendez-la.') : '');

// Les deux voix l'une sous l'autre : une barre par syllabe, au moment où elle est dite
function friseHTML(c, a, m, py) {
  const [v] = VITESSES[e.pas], noms = py.split(/[\s|]+/).filter(Boolean), z = m.segs[0][0], moi = a.voix.segs, d0 = moi[0][0];
  const haut = m.segs.map(([x, y]) => [(x - z) / v, (y - z) / v]), bas = moi.map(([x, y]) => [x - d0 + c.retard * 100, y - d0 + c.retard * 100]);
  const g = Math.min(0, bas[0][0]), W = Math.max(haut[haut.length - 1][1], bas[bas.length - 1][1]) - g, x = t => ((t - g) / W * 320).toFixed(1);
  const rang = (L, y, cl) => L.map(([p, q], k) => `<rect x="${x(p)}" y="${y}" width="${Math.max(3, (q - p) / W * 320 - 2).toFixed(1)}" height="16" rx="5" class="${cl(k)}"/>`).join('');
  return `<figure class="ens-frise"><svg viewBox="0 0 320 62" aria-hidden="true">${haut.length > 9 ? '' : haut.map(([p, q], k) => `<text x="${((+x(p) + +x(q)) / 2).toFixed(1)}" y="11">${esc(pinyinText(noms[k] || '').replace(/[^\p{L}\p{M}]/gu, ''))}</text>`).join('')}
    ${rang(haut, 17, () => 'm')}${rang(bas, 40, k => (a.sylls[k]?.ok ? 'ok' : 'ko'))}</svg><figcaption class="small muted">${tx('En haut la voix, en bas vous')}</figcaption></figure>`;
}

function resultat(a, c, m, py) {
  let n = 0, html;
  if (!c || a.reason) html = `<p><b>${tx('Je n’ai rien entendu.')}</b><br><span class="small muted">${tx('Parlez en même temps que la voix, près du micro.')}</span></p>`;
  else if (c.echo) html = `<p><b>${tx('Le micro n’a entendu que la voix du téléphone.')}</b><br><span class="small muted">${tx('Mettez des écouteurs, ou parlez plus fort qu’elle.')}</span></p>`;
  else {
    const notes = a.sylls.filter(s => s.expected !== 5), justes = notes.filter(s => s.ok).length, tonsBons = justes * 3 >= notes.length * 2, conseil = rythme(c);
    n = 1 + !conseil + tonsBons;
    html = `<div class="voice-head">${starsHTML(n)}<button class="btn small ghost" data-act="ens-compare">${icon('sound')} ${tx('Modèle puis ma voix')}</button></div><p><b>${conseil || tx('Vous parlez en même temps que la voix !')}</b><br><span class="small">${tx('Tons justes : {k} sur {n}', { k: justes, n: notes.length })}</span></p>${friseHTML(c, a, m, py)}`;
  }
  const cle = `${e.i}-${e.pas}`;
  if (n > 1 && !(e.etoiles[cle] > 1)) reward('speak-ok');
  e.etoiles[cle] = Math.max(n, e.etoiles[cle] || 0) || undefined;
  cadre(`${html}<div class="th-boutons"><button class="btn ${n ? 'ghost' : ''}" data-act="ens-parle">${icon('redo')} ${tx('Encore')}</button>
    <button class="btn ${n ? '' : 'ghost'}" data-act="ens-suite">${!fini() ? tx('Plus vite') : e.i + 1 < e.phrases.length ? tx('Phrase suivante') : tx('Voir le résultat')}</button></div>`);
}

function bilan() {
  const { id, etoiles, phrases } = e, moyenne = Math.round(Object.values(etoiles).reduce((s, n) => s + (n || 0), 0) / (phrases.length * VITESSES.length)), avant = scores[id] ?? 0;
  if (moyenne > avant) { scores[id] = moyenne; save('ensemble', scores); }
  if (moyenne === 3 && avant < 3) reward('scene', { xp: 40 });
  baoFin(moyenne / 3);
  panneau(`<div class="center"><div class="voice-head">${starsHTML(moyenne)}</div>
      <p><b>${moyenne === 3 ? tx('Bravo, votre voix se fond dans la sienne !') : tx('Refaites les phrases les plus rapides, le rythme vient en répétant.')}</b></p>
      <button class="btn ghost wide" data-act="ens-lance" data-id="${id}">${icon('redo')} ${tx('Recommencer')}</button>
      <button class="link" data-act="th-ferme">${tx('Fermer')}</button></div>`);
}

export const viewEnsemble = () => (canAnalyse
  ? choixHTML(tx('La voix dit une phrase, vous la dites par-dessus : lentement, normalement, puis vite.'), 'ens-lance', tx('Parler : {titre}'), id => scores[id])
  : `<p class="muted">${tx('Le micro n’est pas disponible sur cet appareil.')}</p>`);

export const ensembleActions = {
  'ens-lance'({ dataset: { id } }) {
    const phrases = phrasesDe(id), d = DIALOGUES[id] || dialogueById(id);
    ouvreTheatre({ lieu: OU[id], gauche: 'moi', droite: phrases[0][1], titre: d.title, sous: d.hsk ? `HSK ${d.hsk}` : tx('Dialogue'), ferme });
    e = { id, phrases, i: 0, pas: 0, etoiles: {} };
    pret();
  },
  'ens-parle'() { essaie(true); },
  'ens-ecoute'() { essaie(false); },
  // La voix modèle, à la même vitesse, puis l'enregistrement : la rangée qui parle s'allume dans la frise
  'ens-compare'(el) {
    const [, qui, [h]] = e.phrases[e.i], essai = nouveau(), frise = document.querySelector('.ens-frise');
    const parle = rang => { frise.dataset.parle = rang; el.classList.toggle('on', !!rang); };
    primeMyVoice(); // iOS : le son s'ouvre pendant l'appui
    parle('m');
    speakPace(voixDe(qui, h), VITESSES[e.pas][0], () => { if (essai !== tour) { parle(''); return; } parle('moi'); maVoix = playMyVoice(() => { if (essai === tour) parle(''); }); });
  },
  'ens-suite'() {
    if (!fini()) e.pas++; else if (e.i + 1 < e.phrases.length) { e.i++; e.pas = 0; } else { bilan(); return; }
    pret();
  },
};
