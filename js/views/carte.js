// Carte de la série : chaque unité est une ville de Chine, avec une anecdote culturelle.
import { LESSONS } from '../data.js';
import { esc, icon, hz, sayBtn, pinyinHTML, openSheet, closeSheet, state, rerender } from '../core.js';
import { isLessonDone } from '../store.js';

// [unité, caractères, pinyin, nom, x, y, anecdote] — x, y en % (carte stylisée, sans frontières)
export const CITIES = [
  ['tons', '北京', 'Bei3 jing1', 'Pékin', 64, 19, 'Le chinois standard, le 普通话 (pǔtōnghuà), se base sur la prononciation de Pékin. Votre voyage commence ici !'],
  ['saluer', '天津', 'Tian1 jin1', 'Tianjin', 82, 25, 'Grand port voisin de Pékin, célèbre pour ses petits pains farcis à la vapeur, les 包子 (bāozi).'],
  ['presenter', '南京', 'Nan2 jing1', 'Nankin', 68, 41, 'Son nom veut dire « capitale du Sud », comme 北京 veut dire « capitale du Nord ».'],
  ['compter', '苏州', 'Su1 zhou1', 'Suzhou', 86, 43, 'La « Venise de l’Orient » : canaux et jardins classiques, inscrits au patrimoine mondial.'],
  ['famille', '上海', 'Shang4 hai3', 'Shanghai', 84, 56, 'La plus grande ville de Chine. Son nom veut dire « sur la mer ».'],
  ['temps', '杭州', 'Hang2 zhou1', 'Hangzhou', 69, 58, 'Ville du lac de l’Ouest et du thé vert 龙井 (lóngjǐng), le « puits du dragon ».'],
  ['manger', '香港', 'Xiang1 gang3', 'Hong Kong', 78, 89, 'Son nom veut dire « port parfumé ». On y parle surtout cantonais, une autre langue chinoise.'],
  ['lieux', '广州', 'Guang3 zhou1', 'Canton', 60, 84, 'Berceau des 点心 (diǎnxīn), les dim sum, petites bouchées servies avec le thé.'],
  ['verbes', '桂林', 'Gui4 lin2', 'Guilin', 48, 74, 'Ses pics de calcaire au bord de la rivière Li figurent au dos du billet de 20 yuans.'],
  ['questions', '昆明', 'Kun1 ming2', 'Kunming', 29, 80, 'Surnommée la « ville du printemps éternel » (春城) pour son climat doux toute l’année.'],
  ['decrire', '拉萨', 'La1 sa4', 'Lhassa', 12, 50, 'Perchée à plus de 3 600 m d’altitude, au pied du palais du Potala.'],
  ['corps', '成都', 'Cheng2 du1', 'Chengdu', 28, 60, 'La ville des pandas géants et de la cuisine pimentée du Sichuan.'],
  ['couleurs', '重庆', 'Chong2 qing4', 'Chongqing', 41, 66, 'Ville de montagnes et de brouillard, patrie de la fondue épicée, le 火锅 (huǒguō).'],
  ['transports', '西安', 'Xi1 an1', 'Xi’an', 38, 40, 'Ancienne capitale et départ de la route de la Soie. Près d’ici dort l’armée de terre cuite.'],
  ['loisirs', '洛阳', 'Luo4 yang2', 'Luoyang', 53, 34, 'Une des plus anciennes capitales de Chine, célèbre pour ses pivoines, les 牡丹 (mǔdan).'],
  ['travail', '哈尔滨', 'Ha1 er3 bin1', 'Harbin', 82, 7, 'Ville du grand nord : chaque hiver, son festival de glace et de neige sculpte de vrais palais de glace.'],
];

const cityOf = id => CITIES.find(c => c[0] === id);

export function mapHTML() {
  const next = LESSONS.find(l => !isLessonDone(l.id));
  const pts = LESSONS.map(l => cityOf(l.id));
  const path = pts.map(([, , , , x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const doneCount = LESSONS.filter(l => isLessonDone(l.id)).length;
  const donePath = pts.slice(0, Math.max(1, doneCount + (next ? 1 : 0))).map(([, , , , x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  return `
    <div class="map-wrap">
      <svg class="map" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <radialGradient id="paper" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#fbf3df"/><stop offset="1" stop-color="#ead7ad"/></radialGradient>
        </defs>
        <rect width="100" height="100" fill="url(#paper)"/>
        <!-- montagnes à l'ouest -->
        <g class="map-mountains">
          <path d="M4 70 L10 60 L14 66 L19 54 L25 64 L30 57 L36 68 Z"/>
          <path d="M8 46 L13 39 L17 44 L22 36 L28 45 Z"/>
          <path d="M44 88 L49 80 L53 86 L57 79 L62 88 Z"/>
        </g>
        <!-- fleuve Jaune et Yangzi -->
        <path class="map-river" d="M14 30 C24 24, 32 44, 46 34 S 58 24, 62 30 S 72 34, 80 30"/>
        <path class="map-river" d="M6 58 C16 52, 22 66, 34 62 S 50 52, 60 52 S 74 48, 92 50"/>
        <!-- mer -->
        <path class="map-sea" d="M95 12 C98 40, 93 66, 97 82 L100 82 L100 12 Z"/>
        <path class="map-route" d="${path}"/>
        <path class="map-route done" d="${donePath}"/>
      </svg>
      ${pts.map((c, i) => {
        const l = LESSONS[i];
        const done = isLessonDone(l.id);
        const isNext = next && l.id === next.id;
        return `<button class="city ${done ? 'done' : ''} ${isNext ? 'next' : ''} ${!done && !isNext ? 'locked' : ''}" style="left:${c[4]}%; top:${c[5]}%"
          data-act="city-open" data-id="${l.id}" aria-label="${c[3]}">
          <span class="city-dot">${done ? '✓' : i + 1}</span>
          <span class="city-name"><span class="hz">${hz(c[1])}</span></span>
        </button>`;
      }).join('')}
      <span class="map-compass" aria-hidden="true">北<br>↑</span>
    </div>
    <p class="muted small center">Touchez une ville : chaque unité terminée vous fait avancer sur la route.</p>`;
}

function citySheet(id) {
  const c = cityOf(id);
  const l = LESSONS.find(x => x.id === id);
  const i = LESSONS.indexOf(l);
  const done = isLessonDone(id);
  const next = LESSONS.find(x => !isLessonDone(x.id));
  const open = done || (next && next.id === id);
  openSheet(`
    <div class="sheet-body city-sheet">
      <span class="muted small">Unité ${i + 1} · « ${l.title} »</span>
      <div class="hz giant">${hz(c[1], c[2])}</div>
      <div class="py-big">${pinyinHTML(c[2])} ${sayBtn(c[1])}</div>
      <div class="fr-big">${esc(c[3])}</div>
      <p class="note city-fact">${esc(c[6])}</p>
      ${open ? `<button class="btn" data-act="city-lesson" data-id="${id}">${icon('play')} ${done ? 'Revoir l’unité' : 'Ouvrir l’unité'}</button>`
        : '<p class="muted small">Terminez les étapes précédentes pour atteindre cette ville.</p>'}
    </div>`);
}

export const carteActions = {
  'city-open'(el) { citySheet(el.dataset.id); },
  'city-lesson'(el) {
    closeSheet();
    state.tab = 'apprendre';
    state.runOpen = false;
    state.serieOpen = el.dataset.id;
    rerender(false);
    setTimeout(() => document.getElementById(`unit-${el.dataset.id}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60);
  },
};
