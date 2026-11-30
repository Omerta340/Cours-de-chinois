// Partager : défier un ami sur un mini-jeu, et une jolie carte de progrès en image.
import { WORDS } from '../data.js';
import { esc, toast, openSheet, closeSheet, showHz, state, rerender, art, artURL } from '../core.js';
import { isMastered, streak } from '../store.js';
import { profile, avatarOf, levelInfo, gradeOf, brevetCount, badgeCount } from '../game.js';
import { GAMES } from './jeux.js';

const appUrl = () => location.origin + location.pathname;
const gameOf = id => GAMES.find(g => g.id === id);
const fmtScore = (id, s) => (id === 'paires' ? `${s} secondes` : `${s} point${s > 1 ? 's' : ''}`);

async function shareText(title, text, url) {
  try {
    if (navigator.share) { await navigator.share({ title, text, url }); return; }
    await navigator.clipboard.writeText(`${text} ${url}`);
    toast('Lien copié : collez-le dans un message !');
  } catch { /* partage annulé */ }
}

/* ---------- Défi entre amis ---------- */

export function challengeButton(id, score) {
  return `<button class="btn ghost" data-act="defi-send" data-id="${id}" data-score="${score}">${art('epees')} Défier un ami</button>`;
}

// Résultat face au défi reçu (si on rejoue au même jeu)
export function challengeResult(id, score) {
  const d = state.defi;
  if (!d || d.game !== id) return '';
  const win = id === 'paires' ? score < d.score : score > d.score;
  const tie = score === d.score;
  return `<p class="defi-result ${win ? 'ok-text' : ''}">${tie ? `Égalité avec ${esc(d.name)} !` : win ? `${art('trophee')} Vous avez battu ${esc(d.name)} (${fmtScore(id, d.score)}) !` : `${esc(d.name)} reste devant avec ${fmtScore(id, d.score)}. Retentez !`}</p>`;
}

// Lecture d'un défi reçu par lien (?defi=jeu.score.nom)
export function readChallenge() {
  try {
    const raw = new URLSearchParams(location.search).get('defi');
    if (!raw) return;
    const [game, score, ...name] = raw.split('.');
    if (!gameOf(game) || Number.isNaN(Number(score))) return;
    state.defi = { game, score: Number(score), name: decodeURIComponent(name.join('.')) || 'Un ami' };
    history.replaceState(null, '', appUrl());
    const g = gameOf(game);
    setTimeout(() => openSheet(`
      <div class="sheet-body">
        <div class="prize-burst">${art('epees')}</div>
        <h2>${esc(state.defi.name)} vous défie !</h2>
        <p>Au jeu <b>${art(g.icon)} ${g.title}</b>, son score est de <b>${fmtScore(game, state.defi.score)}</b>.</p>
        <p class="muted small">${game === 'paires' ? 'Faites moins de temps pour gagner.' : 'Faites mieux pour gagner.'}</p>
        <button class="btn" data-act="defi-accept">Relever le défi</button>
      </div>`), 600);
  } catch { /* lien invalide */ }
}

/* ---------- Carte de progrès (image) ---------- */

async function drawCard() {
  const W = 1080, H = 1350;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  try { await document.fonts.ready; await document.fonts.load('80px WenKai', '学汉语中文'); await document.fonts.load('600 60px Lora'); } catch { /* polices système */ }
  const p = profile();
  const { lv } = levelInfo();
  const gr = gradeOf(lv);
  // fond papier de riz
  const bg = x.createRadialGradient(W / 2, 400, 100, W / 2, 600, 900);
  bg.addColorStop(0, '#fffaf0'); bg.addColorStop(1, '#eedcb4');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  // cadre rouge et or
  x.strokeStyle = '#b8301c'; x.lineWidth = 28; x.strokeRect(14, 14, W - 28, H - 28);
  x.strokeStyle = '#c98b1c'; x.lineWidth = 4; x.strokeRect(46, 46, W - 92, H - 92);
  // logo
  const logo = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'icons/logo.svg'; });
  if (logo) x.drawImage(logo, W / 2 - 110, 90, 220, 220);
  x.textAlign = 'center';
  x.fillStyle = '#8a4b22'; x.font = '600 34px Inter, sans-serif';
  x.fillText('ZHŌNGWÉN · MON CHINOIS', W / 2, 370);
  // avatar + nom
  const av = avatarOf(p?.avatar || 'panda');
  const avImg = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = artURL(av.id, 320); });
  if (avImg) x.drawImage(avImg, W / 2 - 90, 410, 180, 180);
  x.fillStyle = '#2b2118'; x.font = '600 72px Lora, Georgia, serif';
  x.fillText(p?.name || 'Lettré anonyme', W / 2, 670);
  // grade (sceau)
  x.fillStyle = '#b8301c';
  const sw = 200, sx = W / 2 - sw / 2, sy = 710;
  x.beginPath(); x.roundRect ? x.roundRect(sx, sy, sw, 120, 18) : x.rect(sx, sy, sw, 120); x.fill();
  x.fillStyle = '#f8e3b0'; x.font = '78px WenKai, serif'; x.fillText(showHz(gr.hz), W / 2, sy + 90);
  x.fillStyle = '#2b2118'; x.font = '600 44px Inter, sans-serif';
  x.fillText(`${gr.fr} · niveau ${lv}`, W / 2, 900);
  // chiffres
  const stats = [[streak(), 'jours de série'], [WORDS.filter(isMastered).length, 'mots maîtrisés'], [brevetCount(), 'brevets'], [badgeCount(), 'badges']];
  stats.forEach(([n, label], i) => {
    const cx = 170 + i * 247, cy = 1010;
    x.fillStyle = 'rgba(201,139,28,.15)';
    x.beginPath(); x.roundRect ? x.roundRect(cx - 105, cy, 210, 170, 24) : x.rect(cx - 105, cy, 210, 170); x.fill();
    x.fillStyle = '#b8301c'; x.font = '700 72px Inter, sans-serif'; x.fillText(String(n), cx, cy + 90);
    x.fillStyle = '#5b4a36'; x.font = '500 26px Inter, sans-serif'; x.fillText(label, cx, cy + 140);
  });
  x.fillStyle = '#8a4b22'; x.font = '46px WenKai, serif'; x.fillText(showHz('加油！学中文'), W / 2, 1270);
  return new Promise(res => c.toBlob(res, 'image/png'));
}

export async function shareProgress() {
  toast('Préparation de votre carte…');
  const blob = await drawCard();
  const file = new File([blob], 'mon-chinois.png', { type: 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Mes progrès en chinois', text: `J’apprends le chinois avec Zhōngwén ! ${appUrl()}` });
      return;
    }
  } catch (e) { if (e?.name === 'AbortError') return; }
  const url = URL.createObjectURL(blob);
  openSheet(`<div class="sheet-body"><h2>Ma carte de progrès</h2>
    <img class="share-img" src="${url}" alt="Carte de progrès">
    <p class="small muted">Appuyez longuement sur l’image pour l’enregistrer ou la partager.</p></div>`);
}

export const partageActions = {
  'share-progress'() { shareProgress(); },
  'defi-send'(el) {
    const id = el.dataset.id;
    const score = el.dataset.score;
    const name = profile()?.name || 'Un ami';
    const url = `${appUrl()}?defi=${id}.${score}.${encodeURIComponent(name)}`;
    const g = gameOf(id);
    shareText('Défi chinois', `⚔️ ${name} te défie à « ${g.title} » : ${fmtScore(id, Number(score))}. Sauras-tu faire mieux ?`, url);
  },
  'defi-accept'() {
    closeSheet();
    state.tab = 'quiz';
    state.quizSec = 'jeux';
    state.quiz.session = null;
    rerender(false);
    document.querySelector(`[data-act="game-start"][data-id="${state.defi.game}"]`)?.click();
  },
};
