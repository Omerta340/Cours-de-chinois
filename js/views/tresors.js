// Vitrine des trésors (Profil › Collection), fiche d'un trésor, révélation animée d'une découverte,
// trésor exposé sur la carte de lettré et accessoires portés par Bao.
import { esc, hz, sayBtn, pinyinHTML, openSheet, closeSheet, rerender, art, save } from '../core.js';
import { today } from '../store.js';
import { sfx, confetti } from '../fx.js';
import { TRESORS, COUCHES, RARETES, FAMILLES, tresorOf, ownsTresor, tresorCount, favTresor, setFavTresor, baoTenue, toggleBaoTenue, POSES_GROUPES, groupeDePose, baoPoseChoisie, setBaoPose, ANIMAUX, takeNewMascottes, mascotteChoisie, setMascotte, skinPossede, skinPorte, setSkin, mascotteArt,
  howText, exploitProgress, takeNewTresors, checkExploits } from '../tresors.js';
import { ownsAvatar } from '../game.js';
import { tx } from '../i18n.js';
import { start3d } from '../bao3d.js';
import { baoCel } from '../bao-fin.js';

start3d();

const img = (id, cls = '') => `<img class="${cls} tr-mv-${id}" src="art/tresors/${id}.webp" alt="" loading="lazy" decoding="async">`;
const rarTag = it => `<span class="tr-rar r-${it.rar}">${hz(RARETES[it.rar].hz)} ${RARETES[it.rar].fr}</span>`;

/* ---------- Bao et ses accessoires ---------- */

// Bao dans une pose donnée, avec ce qu'il porte (le chapeau suit l'inclinaison de sa tête)
const POSE = { epuise: 'rotate(9 48 46) translate(0 2)', dort: 'rotate(-7 48 44) translate(0 1.4)', pense: 'rotate(5 48 46)', somnole: 'rotate(9 48 46) translate(0 1)', ronfle: 'rotate(-4 48 44) translate(0 1.4)', accoude: 'rotate(13 48 46) translate(-2 2)', affale: 'rotate(16 48 46) translate(2 5)', eventail: 'rotate(6 48 46) translate(0 2)', ame: 'rotate(9 48 46) translate(0 2)' };
// yeux : un calque qui recouvre ses yeux (Accueil : il cligne et suit le doigt du regard)
export function baoFigure(artId, pose, tenue = baoTenue(), mascotte, yeux = '') {
  const t = tenue;
  const layer = (id, l) => {
    const s = `art/tresors/porte-${id}-${l}.webp`;
    const tr = l === 'dessus' && POSE[pose] ? ` transform="${POSE[pose]}"` : '';
    return `<svg class="bao-layer ${l} t-${id}" viewBox="0 0 96 96" aria-hidden="true"><image href="${s}" xlink:href="${s}" width="96" height="96"${tr}/></svg>`;
  };
  // Les couches sont empilées en profondeur : en bougeant, Bao tourne un peu et le décor se décale (js/bao3d.js)
  const L = c => (t[c] ? layer(t[c], c) : '');
  return `<span class="bao-fig ${t.dessous ? `sous-${t.dessous}` : ''}"><span class="bao-3d">${L('dessous')}${art(artId, '', '', mascotte)}${yeux}${L('cou')}${L('dessus')}${L('cote')}</span></span>`;
}

/* ---------- Garde-robe : en touchant Bao sur l'Accueil ---------- */

let wardrobeBao = ['bao-forme', 'forme'];
function wardrobeHTML() {
  const t = baoTenue();
  const g0 = groupeDePose(wardrobeBao[1]);
  const choix = g0 && baoPoseChoisie(g0);
  const items = TRESORS.filter(it => it.fam === 'bao');
  const n = items.filter(it => ownsTresor(it.id)).length;
  const card = it => {
    const own = ownsTresor(it.id);
    const worn = t[it.couche] === it.id;
    return `
      <button class="tr-card f-${it.fam} r-${it.rar} ${own ? 'own' : 'locked'} ${worn ? 'worn' : ''}" data-act="${own ? 'bao-porter' : 'tresor-open'}" data-id="${it.id}"
        aria-label="${esc(it.fr)} ${own ? (worn ? tx('(porté : toucher pour le retirer)') : tx('(toucher pour le mettre)')) : tx('(à découvrir)')}" ${own ? `aria-pressed="${worn}"` : ''}>
        <span class="tr-pic">${img(it.id)}${own ? '<i class="tr-glint" aria-hidden="true"></i>' : ''}</span>
        <b>${esc(it.fr)}</b>
        <small>${own ? (worn ? tx('Porté') : tx('Le mettre')) : (it.how[0] === 'exploit' ? tx('Exploit') : tx('Trouvaille rare'))}</small>
        ${worn ? `<em class="tr-flag">${tx('Porté')}</em>` : ''}
      </button>`;
  };
  return `
    <div class="sheet-body wardrobe">
      <p class="eyebrow">${tx('衣柜 · La garde-robe de Bao')}</p>
      <div class="wardrobe-bao" aria-hidden="true">${baoFigure(...(choix ? [`bao-${choix}`, choix] : wardrobeBao))}</div>
      <h3 class="section-title">${tx('Sa mascotte')}</h3>
      <div class="pose-row" role="group" aria-label="${tx('Sa mascotte')}">
        ${[{ id: 'bao', fr: 'Bao' }, ...ANIMAUX].map(a => { const own = a.id === 'bao' || ownsAvatar(a.id); return `<button class="pose-chip ${mascotteChoisie() === a.id ? 'on' : ''} ${own ? '' : 'locked'}" ${own ? `data-act="mascotte-choisir" data-id="${a.id}"` : 'disabled'} aria-pressed="${mascotteChoisie() === a.id}"><span aria-hidden="true">${art('bao-forme', '', '', a.id)}</span><b>${a.fr}</b></button>`; }).join('')}
      </div>
      <p class="small muted">${tx('Les 12 signes du zodiaque se débloquent en achetant leur image de profil dans la boutique.')}</p>
      ${(m => { if (m === 'bao') return ''; const it = tresorOf(`skin-${m}`), has = skinPossede(m), on = skinPorte(m);
        return `<h3 class="section-title">${tx('Son aspect')}</h3>
      <div class="pose-row" role="group" aria-label="${tx('Son aspect')}">
        <button class="pose-chip ${on ? '' : 'on'}" data-act="mascotte-skin" data-id="${m}" data-on="" aria-pressed="${!on}"><span aria-hidden="true">${art('bao-forme', '', '', m)}</span><b>${tx('Classique')}</b></button>
        <button class="pose-chip legend ${on ? 'on' : ''} ${has ? '' : 'locked'}" ${has ? `data-act="mascotte-skin" data-id="${m}" data-on="1"` : `data-act="tresor-open" data-id="${it.id}"`} aria-pressed="${on}"><span aria-hidden="true">${art('bao-forme', '', '', `${m}-legende`)}</span><b>${esc(it.fr)}</b></button>
      </div>
      ${has ? '' : `<p class="small muted">${esc(howText(it))}.</p>`}`; })(mascotteChoisie())}
      ${[['forme', 'Sa pose', wardrobeBao[0]], ['fatigue', 'Quand il est fatigué', 'bao-fatigue'], ['epuise', 'Quand il est épuisé', 'bao-epuise'], ['dort', 'Quand il dort', 'bao-dort']].map(([g, titre, base]) => {
        const c = baoPoseChoisie(g);
        return `<h3 class="section-title">${tx(titre)}</h3>
      <div class="pose-row" role="group" aria-label="${tx(titre)}">
        <button class="pose-chip ${c ? '' : 'on'}" data-act="bao-pose" data-g="${g}" data-id="" aria-pressed="${!c}"><span aria-hidden="true">${art(g === 'forme' ? (/^bao-(forme|las)$/.test(base) ? base : 'bao-forme') : base)}</span><b>${tx('Automatique')}</b></button>
        ${POSES_GROUPES[g].map(([id, fr]) => `<button class="pose-chip ${c === id ? 'on' : ''}" data-act="bao-pose" data-g="${g}" data-id="${id}" aria-pressed="${c === id}"><span aria-hidden="true">${art(`bao-${id}`)}</span><b>${tx(fr)}</b></button>`).join('')}
      </div>`; }).join('')}
      <p class="small muted">${tx('Choisissez sa pose pour chaque état. « Automatique » la change selon son message ou l’heure.')}</p>
      <p class="small muted">${n ? tx('{n} accessoire sur {total}. Touchez-en un pour le lui mettre ou le lui retirer.|{n} accessoires sur {total}. Touchez-en un pour le lui mettre ou le lui retirer.', { n, total: items.length }) : tx('Bao n’a pas encore d’accessoire.')}
        ${tx('Les autres se gagnent par un exploit ou se trouvent par chance : touchez-les pour savoir comment.')}</p>
      ${[['dessus', 'Sur la tête'], ['cou', 'Autour du cou'], ['cote', 'Qui flotte autour de lui'], ['dessous', 'Derrière lui']].map(([c, titre]) => `
      <h3 class="section-title">${tx(titre)}</h3>
      <div class="tr-grid">${items.filter(it => it.couche === c).map(card).join('')}</div>`).join('')}
      <div class="wardrobe-actions">
        ${COUCHES.some(c => t[c]) ? `<button class="btn ghost small" data-act="bao-retirer">${tx('Tout lui retirer')}</button>` : ''}
        <button class="link" data-act="bao-vitrine">${tx('Voir ma vitrine de trésors')}</button>
      </div>
    </div>`;
}
// Bao est dessiné dans sa pose du moment (selon son énergie)
let wardrobeStart = wardrobeBao;
export function openWardrobe(artId, pose) { wardrobeStart = wardrobeBao = [artId, pose]; openSheet(wardrobeHTML()); }
const refreshWardrobe = () => { const el = document.querySelector('#sheet-content .wardrobe'); if (el) el.outerHTML = wardrobeHTML(); };

/* ---------- Vitrine ---------- */

function cardHTML(it) {
  const own = ownsTresor(it.id);
  const fav = favTresor() === it.id;
  const worn = (it.fam === 'bao' && Object.values(baoTenue()).includes(it.id)) || (it.fam === 'skin' && mascotteArt() === `${it.animal}-legende`);
  return `
    <button class="tr-card f-${it.fam} r-${it.rar} ${own ? 'own' : 'locked'}" data-act="tresor-open" data-id="${it.id}" aria-label="${esc(it.fr)}${own ? '' : ` ${tx('(à découvrir)')}`}">
      <span class="tr-pic">${img(it.id)}${own ? '<i class="tr-glint" aria-hidden="true"></i>' : ''}</span>
      <b>${own ? esc(it.fr) : esc(it.fr)}</b>
      <small>${own ? `<span class="hz">${hz(it.hz)}</span>` : (it.how[0] === 'exploit' ? tx('Exploit') : tx('Trouvaille rare'))}</small>
      ${fav ? `<em class="tr-flag">${tx('Exposé')}</em>` : worn ? `<em class="tr-flag">${tx('Porté')}</em>` : ''}
    </button>`;
}

export function vitrineHTML() {
  const n = tresorCount();
  return `
    <div class="vitrine">
      <p class="small muted">${tx('{n} trésor sur {total}. Certains récompensent un exploit, d’autres se trouvent par chance après une partie sans faute ou dans le coffre du jour. Touchez-en un pour le voir de près.|{n} trésors sur {total}. Certains récompensent un exploit, d’autres se trouvent par chance après une partie sans faute ou dans le coffre du jour. Touchez-en un pour le voir de près.', { n, total: TRESORS.length })}</p>
      ${Object.entries(FAMILLES).map(([fam, f]) => {
        const list = TRESORS.filter(t => t.fam === fam);
        return `<h3 class="section-title tr-fam">${f.fr} <span class="muted small">${list.filter(t => ownsTresor(t.id)).length} / ${list.length}</span></h3>
          <div class="tr-grid">${list.map(cardHTML).join('')}</div>`;
      }).join('')}
    </div>`;
}

/* ---------- Fiche d'un trésor ---------- */

function sheetHTML(id) {
  const it = tresorOf(id);
  const own = ownsTresor(id);
  const fam = FAMILLES[it.fam];
  let actions = '';
  if (own) {
    const fav = favTresor() === id;
    actions += `<button class="btn ${fav ? 'ghost' : ''} wide" data-act="tresor-fav" data-id="${id}">${fav ? tx('Ne plus l’exposer sur ma carte') : `${art('carte')} ${tx('Exposer sur ma carte de lettré')}`}</button>`;
    if (it.fam === 'bao') {
      const worn = Object.values(baoTenue()).includes(id);
      actions += `<button class="btn ${worn ? 'ghost' : ''} wide" data-act="tresor-porter" data-id="${id}">${worn ? tx('Le retirer à Bao') : `${art('panda')} ${tx('Le faire porter à Bao')}`}</button>`;
    }
    if (it.fam === 'skin') {
      const worn = mascotteArt() === `${it.animal}-legende`;
      actions += ownsAvatar(it.animal)
        ? `<button class="btn ${worn ? 'ghost' : ''} wide" data-act="tresor-skin" data-id="${id}" data-animal="${it.animal}">${worn ? tx('Reprendre l’aspect classique') : tx('Choisir cet aspect pour ma mascotte')}</button>`
        : `<p class="small muted">${tx('Achetez d’abord l’image de profil de cet animal dans la boutique.')}</p>`;
    }
  }
  const prog = !own && it.how[0] === 'exploit' ? exploitProgress(it) : null;
  return `
    <div class="sheet-body tr-sheet r-${it.rar} ${own ? 'own' : 'locked'}">
      <p class="eyebrow">${fam.fr}</p>
      <div class="tr-stage">${own ? '<span class="tr-rays" aria-hidden="true"></span>' : ''}${img(id, 'tr-big')}${own ? '<i class="tr-glint" aria-hidden="true"></i>' : ''}</div>
      ${rarTag(it)}
      ${own ? `<div class="tr-zh"><span class="hz">${hz(it.hz, it.py)}</span></div><div class="py-big">${pinyinHTML(it.py)} ${sayBtn(it.hz)}</div>` : ''}
      <h2>${esc(it.fr)}</h2>
      ${own ? `<p class="tr-text">${esc(it.text)}</p>` : `<p class="tr-how">${esc(howText(it))}.</p>`}
      ${prog ? `<div class="tr-prog"><span class="bar"><i style="width:${Math.round((prog[0] / prog[1]) * 100)}%"></i></span><small>${prog[0]} / ${prog[1]}</small></div>` : ''}
      ${actions}
    </div>`;
}
export const openTresor = id => openSheet(sheetHTML(id));

/* ---------- Révélation d'une découverte ---------- */

let showing = false;
// Montre une à une les découvertes en attente : rayons, étincelles, l'objet qui apparaît
export function flushReveals() {
  // Une récompense à la fois : on attend que la fenêtre du badge ou du niveau soit fermée
  if (showing || document.querySelector('#reward.open')) return;
  checkExploits();
  // Une nouvelle mascotte passe comme un trésor légendaire, avec sa propre animation
  const next = [...takeNewMascottes().map(a => [{ ...a, id: a.id, rar: 'legendaire', mascotte: true, text: tx('Elle rejoint Bao ! Choisissez-la comme mascotte, puis habillez-la dans la garde-robe.') }, 'mascotte']), ...takeNewTresors()];
  if (!next.length) return;
  const queue = [...next];
  const show = () => {
    const [it, why] = queue.shift();
    showing = true;
    const legend = it.rar === 'legendaire';
    sfx(legend ? 'gong' : 'chime');
    if (it.mascotte) { setTimeout(() => sfx(`cri-${it.id}`), 900); setTimeout(() => sfx(`cri-${it.id}`), 2700); }
    if (legend) confetti({ count: 80, y: 0.3 });
    const sparks = Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2, d = 90 + (i % 5) * 26;
      return `<i style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d).toFixed(0)}px;--d:${(i % 7) * 0.09}s"></i>`;
    }).join('');
    const el = document.createElement('div');
    el.className = `tr-reveal r-${it.rar}`;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', it.mascotte ? tx('Nouvelle mascotte : {nom}', { nom: it.fr }) : tx('Nouveau trésor : {nom}', { nom: it.fr }));
    el.innerHTML = `
      <div class="tr-reveal-box">
        <p class="tr-reveal-kicker">${why === 'mascotte' ? tx('Nouvelle mascotte !') : why === 'exploit' ? tx('Exploit accompli !') : tx('Trouvaille rare !')}</p>
        <div class="tr-reveal-stage"><span class="tr-rays" aria-hidden="true"></span><span class="tr-sparks" aria-hidden="true">${sparks}</span>${it.mascotte ? `<span class="tr-big mascotte-hop"><span class="panda anim-fete mv m-${it.id}">${art('bao-fete', '', '', it.id)}</span></span>` : img(it.id, 'tr-big')}<span class="tr-bao" aria-hidden="true"></span></div>
        ${rarTag(it)}
        <div class="tr-zh"><span class="hz">${hz(it.hz, it.py)}</span></div>
        <div class="py-big">${pinyinHTML(it.py)}</div>
        <h2>${esc(it.fr)}</h2>
        <p class="tr-text">${esc(it.text)}</p>
        ${it.mascotte ? `<button class="btn wide" data-tr-pick="${it.id}">${tx('La choisir comme mascotte')}</button>` : ''}
        <button class="btn ${it.mascotte ? 'ghost' : ''} wide" data-tr-close>${queue.length ? tx('Suivant') : it.mascotte ? tx('Plus tard') : tx('Magnifique !')}</button>
        ${it.mascotte ? '' : `<button class="link" data-tr-see="${it.id}">${tx('Voir ma vitrine')}</button>`}
      </div>`;
    // Bao réagit à sa façon : trésor, créature, accessoire (qu'il essaie aussitôt), skin ou nouvelle mascotte
    const cat = it.mascotte ? 'mascotte' : { creature: 'creature', bao: 'accessoire', skin: 'skin' }[it.fam] || 'tresor';
    // Un nouvel accessoire : il le garde sur lui à l'Accueil toute la journée
    const acc = cat === 'accessoire' && it.couche;
    if (acc) save('baoNeuf', { d: today(), c: it.couche, id: it.id });
    baoCel(el.querySelector('.tr-bao'), cat, { tenue: acc ? { ...baoTenue(), [it.couche]: it.id } : undefined, neuf: acc && it.id, bulle: true,
      obj: it.mascotte ? `art/mascotte/${it.id}-forme.webp` : `art/tresors/${it.id}.webp` });
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('open'));
    const close = goSee => {
      el.classList.remove('open');
      setTimeout(() => el.remove(), 300);
      showing = false;
      if (goSee) { openVitrine(); return; }
      if (queue.length) setTimeout(show, 350);
      else rerender(); // sur l'Accueil, Bao rejoue la fête
    };
    el.querySelector('[data-tr-close]').addEventListener('click', () => close(false));
    el.querySelector('[data-tr-see]')?.addEventListener('click', () => { queue.length = 0; close(true); });
    el.querySelector('[data-tr-pick]')?.addEventListener('click', e => { setMascotte(e.currentTarget.dataset.trPick); sfx(`cri-${e.currentTarget.dataset.trPick}`); rerender(); close(false); });
  };
  show();
}

// Ouvre la vitrine dans Profil › Collection
let openVitrine = () => {};
export const setVitrineOpener = fn => { openVitrine = fn; };

export const tresorsActions = {
  'tresor-open'(el) { openTresor(el.dataset.id); },
  'tresor-fav'(el) {
    const id = el.dataset.id;
    setFavTresor(favTresor() === id ? null : id);
    openTresor(id);
    rerender();
  },
  'tresor-porter'(el) {
    toggleBaoTenue(el.dataset.id);
    save('baoNeuf', null);
    openTresor(el.dataset.id);
    rerender();
  },
  'tresor-close'() { closeSheet(); },
  'bao-porter'(el) { toggleBaoTenue(el.dataset.id); save('baoNeuf', null); refreshWardrobe(); rerender(); },
  'bao-pose'(el) {
    const { id, g } = el.dataset;
    setBaoPose(id, g);
    // L'aperçu montre la pose touchée ; « Automatique » revient à la pose du moment (ou à la pose de base de l'état)
    const base = POSES_GROUPES[g][0][0];
    wardrobeBao = id ? [`bao-${id}`, id] : groupeDePose(wardrobeStart[1]) === g ? wardrobeStart : [`bao-${base}`, base]; refreshWardrobe(); rerender(); },
  'mascotte-skin'(el) { setSkin(el.dataset.id, !!el.dataset.on); refreshWardrobe(); rerender(); },
  'tresor-skin'(el) { const a = el.dataset.animal; setMascotte(a); setSkin(a, !skinPorte(a)); openTresor(el.dataset.id); rerender(); },
  'mascotte-choisir'(el) { setMascotte(el.dataset.id); sfx(`cri-${el.dataset.id}`); refreshWardrobe(); rerender(); },
  'bao-retirer'() { save('baoTenue', {}); refreshWardrobe(); rerender(); },
  'bao-vitrine'() { closeSheet(); openVitrine(); },
};
