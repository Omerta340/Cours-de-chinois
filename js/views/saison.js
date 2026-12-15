// Le temps chinois sur l'Accueil : les 24 termes solaires (节气) et leur couleur, qui teinte la barre du haut,
// et le mot du jour, à garder en fond d'écran.
import { WORDS } from '../data.js';
import { esc, hz, icon, art, openSheet, pinyinHTML, pinyinText, sayBtn, showHz, shareImage, toast } from '../core.js';
import { today, isSeen } from '../store.js';
import { tx } from '../i18n.js';

/* ---------- Les 24 termes solaires ---------- */

// [mois, jour de début (à un jour près selon l'année), caractères, pinyin, nom, couleur traditionnelle]
const TERMES = [
  [1, 5, '小寒', 'xiao3 han2', tx('Petit froid'), '#6f8aa8'],
  [1, 20, '大寒', 'da4 han2', tx('Grand froid'), '#4f6a8c'],
  [2, 4, '立春', 'li4 chun1', tx('Début du printemps'), '#8fbf6a'],
  [2, 19, '雨水', 'yu3 shui3', tx('Eau de pluie'), '#7fb7c9'],
  [3, 5, '惊蛰', 'jing1 zhe2', tx('Réveil des insectes'), '#9bc47a'],
  [3, 20, '春分', 'chun1 fen1', tx('Équinoxe de printemps'), '#f2a7b8'],
  [4, 4, '清明', 'qing1 ming2', tx('Clarté pure'), '#6fbf96'],
  [4, 20, '谷雨', 'gu3 yu3', tx('Pluie des céréales'), '#a8bf5a'],
  [5, 5, '立夏', 'li4 xia4', tx('Début de l’été'), '#5fae96'],
  [5, 21, '小满', 'xiao3 man3', tx('Petite abondance'), '#e0bf4c'],
  [6, 5, '芒种', 'mang2 zhong4', tx('Grain en épi'), '#d9a441'],
  [6, 21, '夏至', 'xia4 zhi4', tx('Solstice d’été'), '#e0703c'],
  [7, 7, '小暑', 'xiao3 shu3', tx('Petite chaleur'), '#e8925a'],
  [7, 22, '大暑', 'da4 shu3', tx('Grande chaleur'), '#d9534f'],
  [8, 7, '立秋', 'li4 qiu1', tx('Début de l’automne'), '#d8a24a'],
  [8, 23, '处暑', 'chu3 shu3', tx('Fin des chaleurs'), '#c98f4b'],
  [9, 7, '白露', 'bai2 lu4', tx('Rosée blanche'), '#9fb6c6'],
  [9, 23, '秋分', 'qiu1 fen1', tx('Équinoxe d’automne'), '#c9873b'],
  [10, 8, '寒露', 'han2 lu4', tx('Rosée froide'), '#9a8fbf'],
  [10, 23, '霜降', 'shuang1 jiang4', tx('Descente du givre'), '#b88a6e'],
  [11, 7, '立冬', 'li4 dong1', tx('Début de l’hiver'), '#7a8fa6'],
  [11, 22, '小雪', 'xiao3 xue3', tx('Petite neige'), '#8fb0c9'],
  [12, 7, '大雪', 'da4 xue3', tx('Grande neige'), '#7a9cbc'],
  [12, 21, '冬至', 'dong1 zhi4', tx('Solstice d’hiver'), '#5b6f9a'],
];
// Le terme en cours : le dernier commencé (avant le 5 janvier, c'est encore le solstice d'hiver)
export function termeNow(d = new Date()) {
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  let i = TERMES.length - 1;
  TERMES.forEach(([m, j], k) => { if (m * 100 + j <= md) i = k; });
  return { i, t: TERMES[i] };
}
// La couleur du terme teinte le liseré de la barre du haut
export function applyTermeColor() {
  document.documentElement.style.setProperty('--term', termeNow().t[5]);
}
const dateOf = ([m, j]) => new Date(2026, m - 1, j).toLocaleDateString(document.documentElement.lang || 'fr', { day: 'numeric', month: 'long' });

export function termeRowHTML() {
  const [, , h, py, fr, c] = termeNow().t;
  return `<button class="slim-row terme-row" data-act="terme-open"><span class="terme-dot" style="--c:${c}"><span class="hz">${hz(h[1])}</span></span>
    <span><b>${tx('Terme solaire')}</b> · <span class="hz">${hz(h, py)}</span> ${esc(fr)}</span>${icon('play')}</button>`;
}
function openTermes() {
  const { i } = termeNow();
  openSheet(`
    <div class="sheet-body termes-sheet">
      <p class="eyebrow">二十四节气</p>
      <h2>${tx('Les 24 termes solaires')}</h2>
      <p class="small muted">${tx('L’ancien calendrier agricole chinois coupe l’année en 24 périodes d’environ quinze jours. Chacune a son nom et sa couleur : celle du moment teinte le haut de l’app.')}</p>
      <div class="termes-grid">${TERMES.map((t, k) => `
        <div class="terme ${k === i ? 'now' : ''}" style="--c:${t[5]}">
          <span class="terme-sw"><span class="hz">${hz(t[2])}</span></span>
          <b>${esc(t[4])}</b><small>${pinyinHTML(t[3])} · ${esc(dateOf(t))}</small>
          ${k === i ? `<span class="tag">${tx('En ce moment')}</span>` : ''}
        </div>`).join('')}</div>
    </div>`);
}

/* ---------- Le mot du jour, en fond d'écran ---------- */

// Un mot déjà rencontré si possible (sinon un mot du début), le même toute la journée
export function motDuJour() {
  const seen = WORDS.filter(isSeen);
  const pool = seen.length >= 10 ? seen : WORDS.filter(w => !w.lv || w.lv <= 1);
  return pool[today() % pool.length];
}
export function motRowHTML() {
  const w = motDuJour();
  return `<button class="slim-row" data-act="mot-jour">${art('photo')}
    <span><b>${tx('Mot du jour')}</b> · <span class="hz">${hz(w.hanzi, w.py)}</span> ${esc(w.fr)}</span>${icon('play')}</button>`;
}
function openMot() {
  const w = motDuJour();
  const c = termeNow().t[5];
  openSheet(`
    <div class="sheet-body mot-jour" style="--c:${c}">
      <p class="eyebrow">${tx('Mot du jour')}</p>
      <div class="mot-jour-card"><div class="hz giant">${hz(w.hanzi, w.py)}</div><div class="py-big">${pinyinHTML(w.py)}</div><div class="fr-big">${esc(w.fr)}</div></div>
      <div class="row-center">${sayBtn(w.hanzi)}<button class="btn" data-act="mot-fond">${icon('brush')} ${tx('Fond d’écran')}</button>
        <button class="btn ghost" data-act="word" data-id="${esc(w.id)}">${tx('Sa fiche')}</button></div>
      <p class="small muted">${tx('Une image aux dimensions de l’iPhone : enregistrez-la, puis Réglages › Fond d’écran. Le mot change chaque jour.')}</p>
      <button class="btn ghost wide" data-act="mot-raccourci">${icon('pin')} ${tx('Sur l’écran d’accueil')}</button>
      <p class="small muted">${tx('Copiez le lien, collez-le dans Safari, puis Partager › Sur l’écran d’accueil : une icône « Mot du jour » s’ouvre directement sur un mot de base, avec sa phrase et sa voix.')}</p>
    </div>`);
}

// L'image : la couleur du terme solaire, le mot en grand, son pinyin et son sens
async function wallpaper() {
  const w = motDuJour();
  const [, , th, , tfr, c] = termeNow().t;
  const W = 1179, H = 2556;
  const shown = showHz(w.hanzi);
  await document.fonts?.load(`400 100px WenKai`, shown + th).catch(() => {});
  await document.fonts?.load('64px "Hoshiko Satsuki"').catch(() => {});
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, c); grad.addColorStop(0.55, '#fbf6ec'); grad.addColorStop(1, '#f4ecdc');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  g.textAlign = 'center';
  const kai = '"WenKai", "Kaiti SC", "STKaiti", serif';
  const size = Math.min(520, Math.floor((W * 0.86) / [...shown].length));
  g.fillStyle = '#1f2430';
  g.font = `400 ${size}px ${kai}`;
  g.fillText(shown, W / 2, 1180 + size * 0.35);
  g.font = '600 92px system-ui, -apple-system, sans-serif';
  g.fillStyle = '#3a3f4a';
  g.fillText(pinyinText(w.py), W / 2, 1180 + size * 0.35 + 170);
  g.font = '64px "Hoshiko Satsuki", Inter, sans-serif';
  g.fillStyle = '#5a5f6a';
  g.fillText(w.fr.length > 34 ? `${w.fr.slice(0, 33)}…` : w.fr, W / 2, 1180 + size * 0.35 + 270);
  // En bas : le terme solaire, comme un sceau
  g.fillStyle = '#c23a2c';
  g.beginPath(); g.roundRect?.(W / 2 - 70, H - 470, 140, 140, 18); g.fill();
  g.fillStyle = '#fff'; g.font = `400 64px ${kai}`;
  g.fillText(th[0], W / 2, H - 405); g.fillText(th[1], W / 2, H - 345);
  g.fillStyle = '#5a5f6a'; g.font = '500 44px system-ui, -apple-system, sans-serif';
  g.fillText(`${tfr} · Zhōngwén`, W / 2, H - 260);
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  shareImage(blob, `mot-du-jour-${today()}.png`);
}

export const saisonActions = {
  'terme-open'() { openTermes(); },
  'mot-jour'() { openMot(); },
  'mot-fond'() { wallpaper(); },
  async 'mot-raccourci'() {
    const url = new URL('jour.html', location.href).href;
    try { await navigator.clipboard.writeText(url); toast(tx('Lien copié : collez-le dans Safari.')); } catch { toast(url); }
  },
};
