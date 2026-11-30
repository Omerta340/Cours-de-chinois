// Accueil vivant : la mascotte Bao, le coffre du jour, les fêtes chinoises.
import { LESSONS } from '../data.js';
import { esc, icon, hz, sayBtn, pinyinHTML, settings, openSheet, rerender } from '../core.js';
import { streak, todayCount, isLessonDone, dueWords } from '../store.js';
import { profile, chestReady, openChest, avatarHTML, coinIcon, claimFestival, festivalClaimed } from '../game.js';
import { currentFete, nextFete } from '../fetes.js';
import { sfx, confetti, firecrackers } from '../fx.js';

/* ---------- Mascotte : Bao le panda (宝宝) ---------- */

function mascotMessage() {
  const name = profile()?.name;
  const hi = name ? `${esc(name)}, ` : '';
  const h = new Date().getHours();
  const s = streak();
  const done = todayCount();
  const goal = settings.goal;
  const fete = currentFete();
  const next = LESSONS.find(l => !isLessonDone(l.id));
  if (fete) return { mood: '🥳', text: `${fete.wishFr} <span class="hz">${hz(fete.wish)}</span> C’est la ${fete.fr} : une récompense vous attend !` };
  if (!LESSONS.some(l => isLessonDone(l.id))) return { mood: '👋', text: `${hi || 'B'}${hi ? 'b' : ''}ienvenue ! Je suis Bao <span class="hz">${hz('宝宝')}</span>. On commence par les tons ?` };
  if (done >= goal) return { mood: '🤩', text: `${hi}objectif du jour atteint, bravo ! ${s > 1 ? `${s} jours d’affilée !` : 'Revenez demain pour lancer la série.'}` };
  if (s >= 3 && done < goal) return { mood: '🔥', text: `${hi}${s} jours de suite ! Encore ${goal - done} réponse${goal - done > 1 ? 's' : ''} pour garder la série.` };
  if (dueWords().length >= 5) return { mood: '📚', text: `${hi}${dueWords().length} mots vous attendent dans les révisions. Quelques minutes suffisent !` };
  if (next) return { mood: '😊', text: `${hi}prochaine étape : la leçon « ${next.title} ». On y va ?` };
  if (h < 11) return { mood: '☀️', text: `${hi}<span class="hz">${hz('早上好')}</span> ! Bonne journée de chinois.` };
  if (h >= 21) return { mood: '🌙', text: `${hi}<span class="hz">${hz('晚安')}</span> ! Une petite révision avant de dormir ?` };
  return { mood: '😊', text: `${hi}<span class="hz">${hz('加油')}</span> (jiāyóu) : courage, continuez comme ça !` };
}

export function mascotHTML() {
  const m = mascotMessage();
  return `
    <div class="mascot">
      <div class="mascot-panda" aria-hidden="true"><span class="panda">🐼</span><span class="mood">${m.mood}</span></div>
      <div class="mascot-bubble">${m.text}</div>
    </div>`;
}

/* ---------- Coffre du jour ---------- */

export function chestHTML() {
  if (!chestReady()) return '';
  return `
    <button class="card chest-card" data-act="chest-open">
      <span class="chest" aria-hidden="true">🎁</span>
      <span class="lesson-meta"><small>Coffre du jour</small><b>Une surprise vous attend</b></span>
      <span class="go">${icon('play')}</span>
    </button>`;
}

/* ---------- Fêtes ---------- */

export function feteHTML() {
  const f = currentFete();
  if (!f) {
    const n = nextFete();
    if (n && n.inDays <= 20) {
      return `<div class="fete-soon"><span class="hz">${hz(n.hz)}</span> ${n.fr} dans ${n.inDays} jour${n.inDays > 1 ? 's' : ''} : une récompense exclusive vous attendra !</div>`;
    }
    return '';
  }
  const claimed = festivalClaimed(f);
  return `
    <div class="card fete-card fete-${f.id}">
      <div class="fete-lanterns" aria-hidden="true">🏮🏮</div>
      <p class="eyebrow">Fête en cours</p>
      <h3><span class="hz">${hz(f.hz, f.py)}</span> ${f.fr}</h3>
      <p class="fete-wish"><span class="hz">${hz(f.wish, f.wishPy)}</span> ${sayBtn(f.wish)}<br><span class="small">${pinyinHTML(f.wishPy)} — ${f.wishFr}</span></p>
      <p class="small">${esc(f.text)}</p>
      ${claimed ? '<p class="small ok-text">✓ Récompense de fête récupérée</p>'
        : `<button class="btn" data-act="fete-claim">🧧 Ouvrir mon enveloppe rouge</button>`}
    </div>`;
}

// Décor de fête sur toute l'app
export function applyFeteDecor() {
  const f = currentFete();
  document.documentElement.dataset.fete = f ? f.id : '';
}

/* ---------- Actions ---------- */

function prizeSheet(title, prize) {
  openSheet(`
    <div class="sheet-body prize">
      <div class="prize-burst" aria-hidden="true">${prize.avatar ? '✨' : '🪙'}</div>
      <h2>${title}</h2>
      ${prize.avatar ? `${avatarHTML(prize.avatar.id, { size: 'big' })}
        <p><b>Image rare : ${prize.avatar.fr}</b><br><span class="hz">${hz(prize.avatar.hz, prize.avatar.py)}</span> ${pinyinHTML(prize.avatar.py)}</p>
        <p class="small muted">Elle est maintenant dans vos images de profil.</p>` : ''}
      <p class="prize-coins">${coinIcon()} +${prize.coins} pièces</p>
      <button class="btn" data-act="sheet-close">Merci !</button>
    </div>`);
}

export const extrasActions = {
  'chest-open'(el) {
    const c = el.querySelector('.chest');
    if (c) c.classList.add('opening');
    sfx('coin');
    setTimeout(() => {
      const prize = openChest();
      if (!prize) return;
      confetti({ count: prize.avatar ? 90 : 40 });
      sfx(prize.avatar ? 'chime' : 'coin');
      prizeSheet(prize.avatar ? 'Incroyable !' : 'Coffre ouvert !', prize);
      rerender();
    }, 450);
  },
  'fete-claim'() {
    const f = currentFete();
    const prize = f && claimFestival(f);
    if (!prize) return;
    firecrackers();
    prizeSheet(`${f.wishFr}`, prize);
    rerender();
  },
};
