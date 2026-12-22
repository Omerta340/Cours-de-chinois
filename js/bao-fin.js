// Bao en fin de niveau : il surgit en bas de l'écran, commente le résultat (pose et mot selon le score), puis repart.
// Il fête aussi les séries et les paliers de mots ; ses bulles passent l'une après l'autre.
// Chaque catégorie de récompense a son Bao : une pose, un geste (css : .cel-…) et quelques objets de scène.
import { hz, pinyinHTML, art, artURL, autoSpeak, load, save } from './core.js';
import { tx } from './i18n.js';
import { sfx } from './fx.js';
import { today } from './store.js';

// Du meilleur au moins bon ; les phrases sont traduites à l'affichage (la langue a pu changer)
const NIVEAUX = [
  { pose: 'fete', zh: '太棒了！', py: 'tai4 bang4 le', dits: () => [tx('Sans faute ! Tu es un vrai lettré.'), tx('Parfait ! Même le dragon est jaloux.'), tx('Incroyable, tout est juste !'), tx('Un sans-faute : je danse de joie !')] },
  { pose: 'kungfu', zh: '很好！', py: 'hen3 hao3', dits: () => [tx('Très bien ! Encore un petit effort pour le sans-faute.'), tx('Bravo, tu progresses vite !'), tx('Superbe, presque parfait !'), tx('Tes efforts paient, continue !')] },
  { pose: 'salut', zh: '不错！', py: 'bu2 cuo4', dits: () => [tx('Pas mal du tout ! On continue ?'), tx('C’est bien, quelques mots à revoir.'), tx('Bon travail, la pratique fera le reste.'), tx('Tu avances, pas à pas.')] },
  { pose: 'etude', zh: '加油！', py: 'jia1 you2', dits: () => [tx('Courage ! On révise ensemble et on recommence.'), tx('Ce n’est qu’un début : chaque erreur t’apprend quelque chose.'), tx('Pas grave ! Reprends doucement, tu vas y arriver.'), tx('Respire, relis tes mots, et retente ta chance.')] },
];

// ratio : part de bonnes réponses (0 à 1), ou null si le jeu n'en a pas ; record : nouveau meilleur score
export const niveauDe = (ratio, record = false) => (ratio == null ? (record ? 0 : 2) : ratio >= 1 ? 0 : ratio >= 0.8 ? 1 : ratio >= 0.5 ? 2 : 3);

// Les gestes de Bao, un par catégorie : pose, objets de scène p (contenu, position en % de Bao, délai),
// ce qu'il dit (chinois, pinyin, traduction), les sons calés sur son geste (nom, secondes) et l'objet qu'il garde (ic)
const P = (contenu, x, y, d = 0, cls = '') => `<i class="cel-p ${cls}" style="left:${x}%;top:${y}%;--d:${d}s">${contenu}</i>`;
const CEL = {
  serie: { pose: 'kungfu', ic: 'flamme', dit: () => ['加油！', 'jia1 you2', tx('Allez, on continue !')], son: [['tambour', 0.86], ['tambour', 1.22], ['tambour', 1.79]],
    p: () => [12, 50, 88].map((x, i) => P(art('flamme'), x, 92, i * 0.12)).join('') },      // la danse du feu : trois bonds
  mots: { pose: 'etude', ic: 'livre', dit: () => ['学无止境', 'xue2 wu2 zhi3 jing4', tx('On n’a jamais fini d’apprendre.')], son: [['pinceau', 0.65], ['pinceau', 1.05], ['pinceau', 1.45]],
    p: () => ['学', '字', '词'].map((c, i) => P(c, 28 + i * 22, 38, 0.3 + i * 0.4, 'hz')).join('') }, // les caractères s'envolent du livre
  niveau: { pose: 'salut', ic: 'lanterne', dit: () => ['步步高升！', 'bu4 bu4 gao1 sheng1', tx('Toujours plus haut !')], son: [['pose-salut', 0.5], ['clochette', 1.45]],
    p: () => P('升', 50, 4, 1.1, 'hz or') },                                                   // il salue (鞠躬), « monter » s'élève
  trophee: { pose: 'fete', ic: 'trophee', dit: () => ['太棒了！', 'tai4 bang4 le', tx('Génial !')], son: [['cymbale', 0.9]],
    p: () => [[6, 16], [90, 26], [72, -4]].map(([x, y], i) => P(art('etoile'), x, y, 0.7 + i * 0.2)).join('') }, // il brandit la coupe
  badge: { pose: 'kungfu', ic: 'medaille1', dit: () => ['厉害！', 'li4 hai', tx('Trop fort !')], son: [['pose-kungfu', 0.55], ['tampon', 1.04]],
    p: () => '' },                                                                           // un coup de poing : le sceau du badge tombe (css)
  tresor: { pose: 'pense', ic: 'cadeau', dit: () => ['咦，这是什么？', 'yi2, zhe4 shi4 shen2 me', tx('Tiens, qu’est-ce que c’est ?')], son: [['pose-pense', 0.6], ['hop', 1.4]],
    p: () => P('!', 74, 0, 0.9, 'exclam') + P(art('etincelles'), 18, 8, 1) },                  // il s'approche, curieux, et sursaute
  creature: { pose: 'eventail', ic: 'etincelles', dit: () => ['哇，好神奇！', 'wa1, hao3 shen2 qi2', tx('Waouh, c’est magique !')], son: [['wa', 0.45], ['pose-eventail', 1.1]],
    p: () => P('哇', 80, 2, 0.2, 'hz') },                                                 // il recule, surpris, et s'évente
  accessoire: { pose: 'forme', ic: 'etoile', dit: () => ['好看吗？', 'hao3 kan4 ma', tx('Ça me va bien ?')], son: [['pinceau', 0.5], ['pinceau', 0.9], ['pop', 2.3]],
    p: () => P(art('etoile'), 80, 18, 1.5) },                                              // il tourne sur lui-même, l'accessoire lui tombe dessus
  skin: { pose: 'fete', ic: 'palette', dit: () => ['变！', 'bian4', tx('Transformation !')], son: [['magie', 0.35]],
    p: () => P(art('palette'), 88, 62, 0.4) },                                                    // il tourne et change de couleurs
  mascotte: { pose: 'salut', ic: 'coeur', dit: () => ['欢迎你！', 'huan1 ying2 ni3', tx('Bienvenue !')], son: [['pose-salut', 0.5], ['pose-salut', 1.4]],
    p: () => P(art('coeur'), 82, 4, 0.6) },                                                  // il fait signe à la nouvelle venue
};
const NOMS = { serie: () => tx('Série'), mots: () => tx('Mots appris'), niveau: () => tx('Niveau'), trophee: () => tx('Trophée'), badge: () => tx('Badge'),
  tresor: () => tx('Trésor'), creature: () => tx('Créature'), accessoire: () => tx('Accessoire'), skin: () => tx('Couleur'), mascotte: () => tx('Mascotte') };
// Les gestes secrets : une fois sur vingt, Bao fait autre chose ; on les collectionne dans son album
const SECRETS = {
  dragon: { ch: '龙', pose: 'kungfu', dit: () => ['龙！', 'long2', tx('Le dragon !')], son: [['cri-dragon', 0.4], ['pose-kungfu', 1.3]], p: () => P(art('dragon'), 50, 45, 0.1, 'orbite') },
  lanterne: { ch: '灯', pose: 'salut', dit: () => ['灯笼飞走了！', 'deng1 long2 fei1 zou3 le', tx('La lanterne s’envole !')], son: [['clochette', 0.6]], p: () => P(art('lanterne'), 72, 40, 0.3, 'monte') },
  feux: { ch: '烟花', pose: 'fete', dit: () => ['烟花！', 'yan1 hua1', tx('Un feu d’artifice !')], son: [['firecracker', 0.7], ['firecracker', 1.4]],
    p: () => [[16, 2], [84, 10], [50, -18]].map(([x, y], i) => P(art('feuxartifice'), x, y, 0.5 + i * 0.35, 'eclate')).join('') },
  cerfvolant: { ch: '风筝', pose: 'salut', dit: () => ['放风筝！', 'fang4 feng1 zheng1', tx('Un cerf-volant !')], son: [['pinceau', 0.4], ['pinceau', 1.3], ['pinceau', 2.2]], p: () => P(art('cerfvolant'), 70, 20, 0.2, 'zigzag') },
};
const bulle = ([zh, py, fr], kicker = '') => `<span class="cel-bulle">${kicker ? `<em>${kicker}</em>` : ''}<span class="hz">${hz(zh, py)}</span> ${pinyinHTML(py)}<small>${fr}</small></span>`;

// La dernière fête : Bao la rejoue sur l'Accueil (une fois), quand plus rien ne la cache
let aFeter = null;
export function prendreFete() {
  if (!aFeter || document.querySelector('#reward.open, .tr-reveal.open')) return null;
  const c = aFeter;
  aFeter = null;
  return { cat: c, pose: CEL[c].pose };
}
// Remplit el avec Bao qui fête la catégorie cat. o : tenue (ce qu'il porte), neuf (l'accessoire qui lui tombe dessus),
// bulle (il dit sa phrase dans une bulle), zh (ce qu'il dit, sinon sa phrase), obj (l'objet qu'il promène au jardin),
// rejoue (une photo de l'album : rien n'est enregistré) et secret (le geste secret de cette photo)
export function baoCel(el, cat, o = {}) {
  const c = CEL[cat];
  if (!el || !c) return;
  const sid = o.rejoue ? o.secret : Math.random() < 0.05 ? Object.keys(SECRETS)[Math.floor(Math.random() * 4)] : null;
  const g = SECRETS[sid] || c, dit = g.dit();
  if (!o.rejoue) {
    aFeter = cat;
    save('baoAlbum', [{ c: cat, d: today(), s: sid || undefined }, ...load('baoAlbum', [])].slice(0, 60));
    if (sid && !load('baoSecrets', []).includes(sid)) save('baoSecrets', [...load('baoSecrets', []), sid]);
    save('baoPromenade', { d: today(), img: o.obj || artURL(c.ic) });
  }
  el.className = el.className.replace(/\b(cel|sec)-\S+/g, '').trim();
  el.classList.add('bao-cel', sid ? 'cel-secret' : `cel-${cat}`, ...(sid ? [`sec-${sid}`] : []));
  import('./views/tresors.js').then(({ baoFigure }) => {
    el.innerHTML = `<span class="bao-ombre" aria-hidden="true"></span><span class="panda">${baoFigure(g.pose, o.tenue)}</span>${g.p()}${o.bulle || (sid && !o.rejoue) ? bulle(dit, sid ? tx('Geste secret !') : '') : ''}`;
    if (o.neuf && !sid) el.querySelector(`.bao-layer.t-${o.neuf}`)?.classList.add('cel-neuf');
  });
  // Ses sons suivent son geste ; il parle après (tant que la fête est à l'écran)
  const tant = f => () => { if (el.isConnected) f(); };
  g.son.forEach(([s, t]) => setTimeout(tant(() => sfx(s)), t * 1000));
  setTimeout(tant(() => { el.classList.add('parle'); autoSpeak(o.zh || dit[0]); }), 2100);
}
// L'album de Bao (Profil) : une photo par fête, la plus récente d'abord ; la toucher la rejoue
export function albumHTML(fig, date) {
  const album = load('baoAlbum', []), vus = load('baoSecrets', []);
  const photos = album.map((e, i) => {
    const g = SECRETS[e.s] || CEL[e.c];
    if (!g) return '';
    const [zh, , fr] = g.dit();
    return `<button class="album-photo" data-act="album-rejouer" data-i="${i}" aria-label="${tx('Revoir la fête')} : ${zh} ${fr} (${date(e.d)})"><span class="album-cadre"><span class="bao-cel album-bao"><span class="bao-ombre" aria-hidden="true"></span><span class="panda">${fig(g.pose)}</span></span></span>
      <span class="hz">${hz(zh)}</span><small>${fr}</small><em>${e.s ? tx('Geste secret !') : NOMS[e.c]()} · ${date(e.d)}</em></button>`;
  }).join('');
  const secrets = Object.keys(SECRETS).map(id => `<span class="album-secret ${vus.includes(id) ? 'vu' : ''}">${vus.includes(id) ? hz(SECRETS[id].ch) : '?'}</span>`).join('');
  return `<p class="small muted">${tx('Chaque fête laisse une photo. Touchez-en une pour la revoir.')}</p>
    <p class="album-secrets"><b>${tx('Gestes secrets')}</b> ${secrets} <small>${vus.length}/${Object.keys(SECRETS).length}</small></p>
    ${photos ? `<div class="album-grid">${photos}</div>` : `<p class="muted">${tx('Pas encore de photo : gagnez une récompense !')}</p>`}`;
}
export function rejouerPhoto(btn) {
  const e = load('baoAlbum', [])[btn.dataset.i];
  if (e) { btn.querySelector('.album-bao').classList.add('bao-joue'); baoCel(btn.querySelector('.album-bao'), e.c, { rejoue: true, secret: e.s }); }
}

// Bao calligraphe : il trace un caractère appris, trait après trait (données de traits : strokes/<car>.json)
function calligraphie(box, ch) {
  fetch(`strokes/${ch}.json`).then(r => r.json()).then(({ strokes, medians }) => {
    if (!box.isConnected) return;
    const id = `cg${Date.now() % 1e6}`, pas = Math.min(0.45, 3.6 / strokes.length);
    box.innerHTML = `<svg viewBox="0 0 1024 1024" aria-hidden="true"><g transform="scale(1,-1) translate(0,-900)">${strokes.map((s, i) =>
      `<clipPath id="${id}-${i}"><path d="${s}"/></clipPath><path class="cg-fond" d="${s}"/><path class="cg-trait" clip-path="url(#${id}-${i})" d="M${medians[i].join('L')}" pathLength="1" style="--d:${(0.3 + i * pas).toFixed(2)}s"/>`).join('')}</g></svg>`;
    strokes.slice(0, 12).forEach((_, i) => setTimeout(() => { if (box.isConnected) sfx('pinceau'); }, (0.3 + i * pas) * 1000));
  }).catch(() => box.remove());
}

// Les bulles attendent leur tour : aucune ne chasse la précédente
const file = [];
let actif = false;
function suivant() {
  const b = file.shift();
  actif = !!b;
  if (!b) return;
  const el = document.createElement('div');
  el.className = `bao-fin ${b.cls}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `<div class="bao-fin-fig ${b.cat ? '' : 'parle'}" aria-hidden="true"></div><div class="bao-fin-bulle">${b.html}</div>`;
  // Chargé à la demande : views/tresors.js importe game.js, qui importe ce module
  if (!b.cat) import('./views/tresors.js').then(({ baoFigure }) => { el.firstElementChild.innerHTML = baoFigure(b.pose); });
  let parti = false;
  const partir = () => { if (parti) return; parti = true; el.classList.add('part'); setTimeout(() => { el.remove(); suivant(); }, 400); };
  el.addEventListener('click', partir);
  // Après la musique et les confettis de fin ; il repart seul (ou dès qu'on le touche). Son geste part quand il arrive.
  setTimeout(() => {
    document.body.appendChild(el);
    if (b.cat) baoCel(el.firstElementChild, b.cat, { zh: b.zh });
    const cg = el.querySelector('.cel-callig');
    if (cg) calligraphie(cg, cg.dataset.ch);
  }, 700);
  setTimeout(partir, b.duree);
}
function montre(b) { file.push(b); if (!actif) suivant(); }
const titre = (zh, py) => `<span class="hz">${hz(zh, py)}</span> ${pinyinHTML(py)}<br>`;

// revoir : un bouton relance les mots ratés (quiz, séries, brevets)
export function baoFin(ratio, record = false, revoir = false) {
  const n = niveauDe(ratio, record), t = NIVEAUX[n], dits = t.dits();
  const bouton = revoir && n ? `<br><button class="btn small" data-act="quiz-fautes">${tx('Revoir mes fautes')}</button>` : '';
  montre({ pose: t.pose, cls: `n${n}`, duree: bouton ? 9000 : 7000,
    html: `${titre(t.zh, t.py)}${record ? `<b>${tx('Nouveau record !')}</b> ` : ''}${dits[Math.floor(Math.random() * dits.length)]}${bouton}` });
}

// Une fête : série de jours, record (cat 'serie'), palier de mots (cat 'mots', ch : le caractère que Bao calligraphie)
export const baoFete = (zh, py, texte, cat, ch) => montre({ pose: 'fete', cat, zh, cls: 'n0', duree: ch ? 8000 : 7000,
  html: `${ch ? `<span class="cel-callig" data-ch="${ch}"></span>` : ''}${titre(zh, py)}<b>${texte}</b>` });
