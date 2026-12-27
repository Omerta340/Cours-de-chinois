// Préparer mon voyage en Chine : compte à rebours, adresse de l'hôtel à montrer, liste de préparation,
// et phrases de survie par situation (à écouter, à montrer, à s'entraîner).
import { SITUATIONS, CHECKLIST } from '../voyage.js';
import { $, esc, icon, hz, sayBtn, pinyinHTML, speak, load, save, state, rerender, toast, openSheet, shuffle, art } from '../core.js';
import { reward, refreshUnlocks } from '../game.js';
import { logActivity } from '../store.js';
import { sfx } from '../fx.js';
import { packStatus, downloadPack, packRunning } from '../horsligne.js';
import { SANTE_TITRE, SANTE_INTRO, ALLERGIES, MALADIES, TRAITEMENTS, ENCEINTE, GROUPES,
  phraseAllergie, phraseMaladie, phraseTraitement, phraseSang } from '../sante.js';
import { tx } from '../i18n.js';
import { listenHTML, listenSource } from '../ecoute.js';
import { endroit } from './explorer.js';

// Écoute seule : les phrases d'une situation, l'une après l'autre
listenSource('voyage', id => { const s = SITUATIONS.find(x => x.id === id); return { texts: (s?.phrases || []).map(p => p[0]), row: (s?.phrases || []).map((_, i) => i), rows: '.voy-phrase' }; });

const data = { date: '', hotel: '', check: {}, known: {}, taux: 8, ...load('voyage', {}) };
const SANTE0 = { allergies: [], maladies: [], traitements: [], enceinte: false, sang: '', rh: '', autre: '', contact: '', assurance: '' };
data.sante = { ...SANTE0, ...(data.sante || {}) };
const persist = () => save('voyage', data);

const ALL = SITUATIONS.flatMap(s => s.phrases.map((p, i) => `${s.id}-${i}`));
const ITEMS = CHECKLIST.flatMap(c => c.items.map(i => i[0]));
const knownCount = () => ALL.filter(k => data.known[k]).length;
const checkedCount = () => ITEMS.filter(k => data.check[k]).length;
const sitOf = id => SITUATIONS.find(s => s.id === id);

function daysLeft() {
  if (!data.date) return null;
  const d = new Date(data.date + 'T00:00:00');
  const now = new Date(); now.setHours(0, 0, 0, 0);
  return Math.round((d - now) / 86400000);
}

function advice(n) {
  if (n === null) return tx('Indiquez votre date de départ : l’app vous dira quoi réviser au bon moment.');
  if (n < 0) return tx('Bon voyage ! Gardez les phrases de survie sous la main pendant votre séjour.');
  if (n === 0) return tx('C’est le grand jour ! Les phrases et l’adresse de votre hôtel sont prêtes à être montrées.');
  if (n <= 7) return tx('Dernière ligne droite : révisez les phrases de survie et vérifiez votre liste.');
  if (n <= 30) return tx('Un mois pour vous préparer : une situation de phrases par jour, et le jeu de rôle « Une journée en Chine ».');
  return tx('Vous avez le temps : une partie de la série par jour, et vous partirez avec de vraies bases.');
}

/* ---------- Préparation ---------- */

const fmtMoney = n => String(Math.round(n * 100) / 100).replace('.', ',');
const numOf = v => parseFloat(String(v).replace(',', '.'));
// Convertisseur : taper dans un champ met l'autre à jour, sans redessiner la page (le clavier reste ouvert).
document.addEventListener('input', e => {
  const id = e.target.id;
  if (!id?.startsWith('money-')) return;
  const eur = $('#money-eur'), cny = $('#money-cny'), rate = $('#money-rate');
  if (id === 'money-rate') {
    const r = numOf(rate.value);
    if (!(r > 0)) return;
    data.taux = r; persist();
    const x = numOf(eur.value);
    if (x >= 0) cny.value = fmtMoney(x * r);
    return;
  }
  const x = numOf(e.target.value);
  const other = id === 'money-eur' ? cny : eur;
  other.value = x >= 0 ? fmtMoney(id === 'money-eur' ? x * data.taux : x / data.taux) : '';
});

// Les vues peintes art/voyage/*.webp (tools/hd/encre.js) : une par situation, reprises en tête des pages
const vue = (id, dessus = '') => `<div class="voy-vue"><img src="art/voyage/${id}.webp" alt="" width="780" height="468">${dessus}</div>`;

// Mon départ : la carte d'embarquement, avec son talon à détacher
function billetHTML() {
  const n = daysLeft();
  return `
    <div class="card voy-billet">
      ${vue('aeroport', `<p class="bp-bande"><span class="hz">登机牌</span> ${tx('Carte d’embarquement')}</p>`)}
      <div class="bp-trajet">
        <span><b class="hz">家</b><small>${tx('Chez moi')}</small></span>
        <i aria-hidden="true">${art('avion')}</i>
        <span><b class="hz">中国</b><small>${tx('La Chine')}</small></span>
      </div>
      ${n > 0 ? `<p class="bp-jours">${tx('J-{n}', { n })}</p>` : ''}
      <p class="small center">${advice(n)}</p>
      <div class="bp-talon">
        <label class="small" for="voy-date">${tx('Date de départ')}</label>
        <div class="voy-date-row">
          <input class="text-input" id="voy-date" type="date" value="${esc(data.date)}">
          <button class="btn small" data-act="voy-date">${tx('Enregistrer')}</button>
        </div>
        <i class="bp-barres" aria-hidden="true"></i>
      </div>
    </div>`;
}

// Mon hôtel : la carte de l'hôtel, à montrer au chauffeur
const adresseHTML = () => `
    <div class="card voy-hotel">
      ${vue('hotel')}
      ${data.hotel ? `<div class="hotel-carte"><small><span class="hz">我的酒店</span> ${pinyinHTML('wo3 de5 jiu3 dian4')}</small><p class="hz voy-hotel-addr">${esc(data.hotel)}</p></div>
        <button class="btn wide" data-act="voy-show-hotel">${art('taxi')} ${tx('Montrer au chauffeur de taxi')}</button>` : ''}
      <p class="small muted">${tx('Copiez-la en chinois depuis votre réservation : l’app l’affichera en grand, avec « emmenez-moi à cette adresse ».')}</p>
      <textarea class="text-input" id="voy-hotel" rows="2" placeholder="例如：北京市东城区王府井大街 1 号" aria-label="${tx('Adresse de l’hôtel en chinois')}">${esc(data.hotel)}</textarea>
      <button class="btn ${data.hotel ? 'ghost small' : 'wide'}" data-act="voy-hotel">${tx('Enregistrer l’adresse')}</button>
    </div>`;

function listeHTML() {
  const done = checkedCount();
  return `
    <div class="planchette">
    <i class="pince" aria-hidden="true"></i>
    <div class="bar voy-bar"><i style="width:${Math.round(done / ITEMS.length * 100)}%"></i></div>
    <p class="small planchette-n">${done} / ${ITEMS.length}</p>
    ${CHECKLIST.map(c => `
      <div class="card voy-list">
        <h4>${art(c.art)} ${esc(c.title)}</h4>
        ${c.items.map(([id, text, detail, sit]) => `
          <label class="voy-item ${data.check[id] ? "checked" : ""}">
            <input type="checkbox" data-act="voy-check" data-id="${id}" ${data.check[id] ? 'checked' : ''}>
            <span><b>${esc(text)}</b><small class="muted">${esc(detail).replace(/\p{Script=Han}+/gu, m => `<span class="hz">${m}</span>`)}</small>
            ${sit ? `<button class="link small" data-act="voy-sit" data-id="${sit}">${tx('Voir les phrases')}</button>` : ''}</span>
          </label>`).join('')}
      </div>`).join('')}
    <p class="small muted center">${tx('Ces conseils sont généraux : vérifiez toujours les règles en vigueur avant de partir.')}</p>
    </div>`;
}

/* ---------- Hors ligne pour le voyage ---------- */

function packHTML() {
  setTimeout(refreshPack, 0);
  return `
    <div class="card voy-pack">
      <div class="tel" id="voy-pack-tel"><i class="tel-encoche" aria-hidden="true"></i><b id="voy-pack-pct"></b><small class="hz" aria-hidden="true">没有网络</small></div>
      <p class="small">${tx('En Chine, la connexion à l’app peut être lente ou filtrée. Téléchargez une fois tous les sons et les tracés des caractères (environ 145 Mo, de préférence en Wi-Fi) : tout marchera ensuite sans Internet.')}</p>
      <p class="small muted" id="voy-pack-state" aria-live="polite">${tx('Vérification…')}</p>
      <button class="btn wide" id="voy-pack-btn" data-act="voy-pack">${tx('Tout télécharger')}</button>
    </div>`;
}
function showPack(have, total, running) {
  const tel = document.getElementById('voy-pack-tel'), st = document.getElementById('voy-pack-state'), btn = document.getElementById('voy-pack-btn');
  if (!st) return;
  const pct = total ? Math.round((have / total) * 100) : 0;
  tel.style.setProperty('--p', pct + '%'); document.getElementById('voy-pack-pct').textContent = pct + ' %';
  if (running) { st.textContent = tx('Téléchargement… {pct} % ({have} / {total})', { pct, have, total }); btn.disabled = true; return; }
  btn.disabled = false;
  if (total && have >= total) {
    st.innerHTML = `<b class="ok-text">${tx('Tout est prêt : l’app marche sans Internet.')}</b>`;
    btn.textContent = tx('Mettre à jour'); btn.classList.add('ghost'); btn.dataset.refresh = '1';
  } else {
    st.textContent = have ? tx('{have} fichiers sur {total} déjà téléchargés.', { have, total }) : tx('{n} sons et tracés à télécharger.', { n: total });
    btn.textContent = have ? tx('Terminer le téléchargement') : tx('Tout télécharger'); btn.classList.remove('ghost'); delete btn.dataset.refresh;
  }
}
async function refreshPack() {
  if (!document.getElementById('voy-pack-state') || packRunning()) return;
  const r = await packStatus();
  if (r.unsupported) { document.getElementById('voy-pack-state').textContent = tx('Ce navigateur ne permet pas le téléchargement.'); return; }
  showPack(r.have, r.total, false);
}

/* ---------- Carte « Santé et urgences » ---------- */

const santeFilled = () => { const d = data.sante; return !!(d.allergies.length || d.maladies.length || d.traitements.length || d.enceinte || d.sang || d.autre || d.contact || d.assurance); };

// Ce que la carte contient déjà, en français, d'un coup d'œil
function santeResume() {
  const d = data.sante, noms = (L, ids) => L.filter(x => ids.includes(x[0])).map(x => x[3]).join(', ');
  return [['nouilles', noms(ALLERGIES, d.allergies)], ['coeur', d.sang && `${d.sang}${d.rh === '-' ? '−' : d.rh}`], ['pharmacie', noms(MALADIES, d.maladies)], ['pousse', d.enceinte && tx('Je suis enceinte')],
    ['pharmacie', [noms(TRAITEMENTS, d.traitements), d.autre].filter(Boolean).join(', ')], ['gens', d.contact], ['lettre', d.assurance]].filter(([, t]) => t);
}

function santeCardHTML() {
  return `
    <div class="card voy-sante">
      ${vue('urgences')}
      ${santeFilled() ? `<ul class="sante-resume">${santeResume().map(([a, t]) => `<li>${art(a)} ${esc(t)}</li>`).join('')}</ul>` : ''}
      <p class="small muted">${tx('Allergies, groupe sanguin, maladies, traitement, contact : remplissez-la une fois, elle s’affiche en chinois pour un médecin ou un secouriste.')}</p>
      ${santeFilled()
        ? `<button class="btn wide" data-act="voy-sante-show">${art('coeur')} ${tx('Montrer ma carte')}</button>
           <button class="btn ghost small" data-act="voy-sante-edit">${tx('Modifier')}</button>`
        : `<button class="btn wide" data-act="voy-sante-edit">${art('coeur')} ${tx('Remplir ma carte')}</button>`}
      <h3 class="voy-sos-t">${tx('Urgences en Chine')}</h3>
      <ul class="voy-sos">${[['120', '急救', tx('Ambulance')], ['110', '报警', tx('Police')], ['119', '火警', tx('Pompiers')]].map(([n, h, t]) => `<li><b>${n}</b><span class="hz">${h}</span><small>${t}</small></li>`).join('')}</ul>
    </div>`;
}

function santeEditHTML() {
  const d = data.sante;
  const chips = (k, list) => `<div class="sante-chips">${list.map(([id, h, , fr]) =>
    `<button class="chip ${d[k].includes(id) ? 'on' : ''}" data-act="voy-sante-toggle" data-k="${k}" data-id="${id}" aria-pressed="${d[k].includes(id)}">${esc(fr)} <span class="hz">${h}</span></button>`).join('')}</div>`;
  const seg = (k, vals, labels) => `<div class="seg sante-seg">${vals.map((v, i) =>
    `<button class="${d[k] === v ? 'on' : ''}" data-act="voy-sante-set" data-k="${k}" data-v="${v}">${labels[i]}</button>`).join('')}</div>`;
  return `
    <div class="sheet-body sante-edit">
      <h2>${tx('Ma carte santé')}</h2>
      <p class="small muted">${tx('Tout reste sur votre téléphone. Cochez ce qui vous concerne.')}</p>
      <h4>${tx('Allergies')}</h4>${chips('allergies', ALLERGIES)}
      <h4>${tx('Groupe sanguin')}</h4>
      ${seg('sang', ['', ...GROUPES], ['?', ...GROUPES])}
      ${seg('rh', ['', '+', '-'], [tx('Rhésus ?'), tx('Positif'), tx('Négatif')])}
      <h4>${tx('Maladies')}</h4>${chips('maladies', MALADIES)}
      <label class="sante-check"><input type="checkbox" data-act="voy-sante-enceinte" ${d.enceinte ? 'checked' : ''}> ${tx('Je suis enceinte')} <span class="hz">我怀孕了</span></label>
      <h4>${tx('Traitement')}</h4>${chips('traitements', TRAITEMENTS)}
      <input class="text-input" id="sante-autre" value="${esc(d.autre)}" placeholder="${tx('Autre médicament (nom en lettres latines)')}" aria-label="${tx('Autre médicament')}">
      <h4>${tx('Contact d’urgence')}</h4>
      <input class="text-input" id="sante-contact" value="${esc(d.contact)}" placeholder="${tx('Nom et téléphone (avec +33)')}" aria-label="${tx('Contact d’urgence')}">
      <h4>${tx('Assurance voyage')}</h4>
      <input class="text-input" id="sante-assurance" value="${esc(d.assurance)}" placeholder="${tx('Nom de l’assurance et numéro de contrat')}" aria-label="${tx('Assurance voyage')}">
      <button class="btn wide" data-act="voy-sante-save">${tx('Enregistrer et voir ma carte')}</button>
    </div>`;
}

function santeShowHTML() {
  const d = data.sante;
  const lines = [
    ...ALLERGIES.filter(a => d.allergies.includes(a[0])).map(phraseAllergie),
    ...(d.sang ? [phraseSang(d.sang, d.rh)] : []),
    ...MALADIES.filter(m => d.maladies.includes(m[0])).map(phraseMaladie),
    ...(d.enceinte ? [ENCEINTE] : []),
    ...TRAITEMENTS.filter(t => d.traitements.includes(t[0])).map(phraseTraitement),
  ];
  const free = [['其他药物', 'qi2 ta1|yao4 wu4', tx('Autre médicament'), d.autre], ['紧急联系人', 'jin3 ji2|lian2 xi4 ren2', tx('Contact d’urgence'), d.contact],
    ['保险', 'bao3 xian3', tx('Assurance'), d.assurance]].filter(x => x[3]);
  return `
    <div class="sheet-body sante-show">
      <p class="small muted center">${tx('Tournez l’écran vers votre interlocuteur')}</p>
      <p class="hz sante-titre center">${SANTE_TITRE[0]}</p>
      <p class="hz sante-intro center">${SANTE_INTRO[0]}</p>
      <ul class="sante-lines">
        ${lines.map(([h, py, fr]) => `<li><span class="sante-row"><span class="hz sante-zh">${h}</span>${/[A-Za-z]/.test(h) ? '' : sayBtn(h)}</span><small>${pinyinHTML(py)} · ${esc(fr)}</small></li>`).join('')}
        ${free.map(([h, py, fr, v]) => `<li><span class="hz sante-zh">${h}：</span><b class="sante-val">${esc(v)}</b><small>${pinyinHTML(py)} · ${esc(fr)}</small></li>`).join('')}
      </ul>
      ${lines.length || free.length ? '' : `<p class="muted center">${tx('Votre carte est vide : touchez « Modifier » pour la remplir.')}</p>`}
      <p class="center sante-sos"><span class="hz">急救</span> <b>120</b> · <span class="hz">报警</span> <b>110</b> · <span class="hz">火警</span> <b>119</b></p>
      <button class="btn ghost small" data-act="voy-sante-edit">${tx('Modifier')}</button>
    </div>`;
}

/* ---------- Argent : le convertisseur, avec son décor ---------- */

function moneyHTML() {
  return `
    <div class="argent-hero" aria-hidden="true">
      ${['hongbao', 'piece', 'boulier', 'fudai', 'piece'].map((a, i) => `<span class="argent-art a${i + 1}">${art(a)}</span>`).join('')}
    </div>
    <div class="card voy-money argent-cadre">
      ${['c1', 'c2', 'c3', 'c4'].map(c => `<i class="argent-coin ${c}" aria-hidden="true">${art('piece')}</i>`).join('')}
      <p class="argent-titre"><span class="hz">人民币</span> ${pinyinHTML('ren2 min2 bi4')}</p>
      <p class="eyebrow">${tx('Convertisseur euro · yuan')}</p>
      <div class="voy-money-row">
        <label>€ <input class="text-input" id="money-eur" type="text" inputmode="decimal" value="1" aria-label="${tx('Euros')}"></label>
        <span aria-hidden="true">=</span>
        <label>¥ <input class="text-input" id="money-cny" type="text" inputmode="decimal" value="${fmtMoney(data.taux)}" aria-label="${tx('Yuans')}"></label>
      </div>
      <div class="voy-money-row">
        <label class="small muted">${tx('Taux : 1 € =')} <input class="text-input" id="money-rate" type="text" inputmode="decimal" value="${fmtMoney(data.taux)}" aria-label="${tx('Taux de change')}"> ¥</label>
      </div>
      <p class="small muted">${tx('Taux approximatif, modifiable : vérifiez le taux du jour avant de partir.')}</p>
    </div>`;
}

/* ---------- Phrases de survie ---------- */

function sitsHTML() {
  const k = knownCount();
  return `
    <div class="card voy-kit">
      <b>${tx('{k} / {n} phrases connues', { k, n: ALL.length })}</b>
      <div class="bar"><i style="width:${Math.round(k / ALL.length * 100)}%"></i></div>
      <p class="small muted">${tx('Pour chaque phrase : écoutez-la, montrez-la en grand à votre interlocuteur, et cochez-la quand vous la savez.')}</p>
    </div>
    <div class="voy-sits">${SITUATIONS.map(s => {
      const n = s.phrases.filter((p, i) => data.known[`${s.id}-${i}`]).length;
      return `<button class="voy-sit" data-act="voy-sit" data-id="${s.id}">
        <img src="art/voyage/${s.id}.webp" alt="" width="780" height="468" loading="lazy">
        ${n === s.phrases.length ? `<i class="voy-pret" role="img" aria-label="${tx('Prêt')}">✓</i>` : ''}<b>${esc(s.title)}</b><small><span class="hz">${hz(s.zh)}</span> · ${n} / ${s.phrases.length}</small>
      </button>`;
    }).join('')}</div>`;
}

// Le haut d'une page : son retour (repris par la barre du haut) remonte d'un niveau
const teteHTML = (petit, titre) => `
    <div class="lesson-head">
      <button class="ghost-x" data-act="voy-retour" aria-label="${tx('Retour')}">${icon('back')}</button>
      <div><small class="muted">${petit}</small><h2>${titre}</h2></div>
    </div>`;

function sitHTML(s) {
  return `
    ${teteHTML(tx('Phrases de survie'), `${art(s.art)} ${esc(s.title)} <span class="hz-inline">${hz(s.zh)}</span>`)}
    ${vue(s.id)}
    <div class="voy-sit-head">
      <button class="btn wide" data-act="voy-quiz" data-id="${s.id}">${icon('play')} ${tx('S’entraîner sur ces phrases')}</button>
      ${listenHTML(`voyage:${s.id}`, tx('Écouter toutes les phrases'))}
    </div>
    <div class="voy-phrases">${s.phrases.map(([h, py, fr], i) => {
      const known = !!data.known[`${s.id}-${i}`];
      return `
        <div class="card voy-phrase ${known ? 'known' : ''}">
          <div class="voy-ph-main">
            <span class="hz voy-ph-hz">${hz(h, py)}</span>
            <span class="small">${pinyinHTML(py)}</span>
            <span class="muted small">${esc(fr)}</span>
          </div>
          <div class="voy-ph-actions">
            ${sayBtn(h)}
            <button class="chip" data-act="voy-show" data-sit="${s.id}" data-i="${i}">${tx('Montrer')}</button>
            <button class="chip voy-known ${known ? 'on' : ''}" data-act="voy-known" data-sit="${s.id}" data-i="${i}" aria-pressed="${known}">${known ? tx('✓ Je la sais') : tx('Je la sais')}</button>
          </div>
        </div>`;
    }).join('')}</div>`;
}

/* ---------- Petit entraînement ---------- */

function newQuiz(s) {
  const items = shuffle(s.phrases.map((p, i) => ({ p, i }))).slice(0, Math.min(6, s.phrases.length));
  return { sit: s.id, items: items.map(it => ({ ...it, options: shuffle([it, ...shuffle(s.phrases.map((p, i) => ({ p, i })).filter(o => o.i !== it.i)).slice(0, 2)]), picked: null })), pos: 0, score: 0 };
}

function quizHTML(q) {
  const s = sitOf(q.sit);
  if (q.pos >= q.items.length) {
    return `
      <div class="card done">
        <div class="done-emoji">${art(q.score === q.items.length ? 'trophee' : 'lanterne')}</div>
        <h3>${q.score} / ${q.items.length}</h3>
        <p class="small muted">${q.score === q.items.length ? tx('Parfait, vous êtes prêt(e) pour cette situation !') : tx('Les phrases réussies sont cochées « Je la sais ». Réessayez pour les autres !')}</p>
        <div class="row-center">
          <button class="btn" data-act="voy-quiz" data-id="${s.id}">${icon('redo')} ${tx('Rejouer')}</button>
          <button class="btn ghost" data-act="voy-sit" data-id="${s.id}">${tx('Revoir les phrases')}</button>
        </div>
      </div>`;
  }
  const it = q.items[q.pos];
  const answered = it.picked !== null;
  return `
    <div class="quiz-top">
      <button class="ghost-x" data-act="voy-sit" data-id="${s.id}" aria-label="${tx('Quitter')}">${icon('close')}</button>
      <div class="bar"><i style="width:${(q.pos / q.items.length) * 100}%"></i></div>
      <span class="small">${q.pos + 1}/${q.items.length}</span>
    </div>
    <div class="card prompt small-prompt"><span class="muted small">${tx('Comment dit-on…')}</span><span class="fr-big">${esc(it.p[2])}</span></div>
    <div class="opts text voy-opts">${it.options.map((o, k) => {
      const cls = answered ? (o.i === it.i ? 'right' : k === it.picked ? 'wrong' : '') : '';
      return `<button class="opt small-opt ${cls}" data-act="voy-ans" data-k="${k}" ${answered ? 'disabled' : ''}>
        <span class="hz">${hz(o.p[0], o.p[1])}</span><small class="opt-py">${pinyinHTML(o.p[1])}</small></button>`;
    }).join('')}</div>
    ${answered ? `<div class="row-center">${sayBtn(it.p[0])}<button class="btn" data-act="voy-next">${q.pos + 1 < q.items.length ? tx('Suivant') : tx('Résultat')}</button></div>` : ''}`;
}

/* ---------- Vue ---------- */

// Les objets de la valise (tools/hd/lieux.js), dans l'ordre du dessin : [partie, nom sur l'étiquette, titre de la page, contenu, ce qui est prêt ou où on en est]
const OBJETS = [
  ['billet', tx('Mon départ'), tx('Mon départ'), billetHTML, () => { const n = daysLeft(); return n > 0 ? tx('J-{n}', { n }) : n !== null; }],
  ['adresse', tx('Mon hôtel'), tx('L’adresse de mon hôtel'), adresseHTML, () => !!data.hotel],
  ['sante', tx('Ma santé'), tx('Ma carte santé et urgences'), santeCardHTML, santeFilled],
  ['argent', tx('Argent#monnaie'), tx('Argent#monnaie'), moneyHTML, () => false],
  ['horsligne', tx('Hors ligne'), tx('Hors ligne pour le voyage'), packHTML, () => !!data.check.horsligne],
  ['phrases', tx('Phrases de survie'), tx('Phrases de survie'), sitsHTML, () => `${knownCount()} / ${ALL.length}`],
  ['liste', tx('Ma liste'), tx('Ma liste de préparation'), listeHTML, () => `${checkedCount()} / ${ITEMS.length}`],
];
const valiseHTML = () => `
    <p class="muted">${advice(daysLeft())}</p>
    <div class="lieu lieu-valise">${OBJETS.map(([sec, nom, , , etat]) => {
      const e = etat();
      return endroit('', `data-act="voy-sec" data-sec="${sec}"`, `${esc(nom)}${e === true ? ` <i class="voy-pret" role="img" aria-label="${tx('Prêt')}">✓</i>` : ''}`, e === true ? '' : e);
    }).join('')}</div>`;

// Page « Voyage » (onglet Découvrir) : la valise ouverte, et la partie de chaque objet
export function viewVoyage() {
  const v = state.voyage ||= { sec: '', sit: null, quiz: null };
  if (v.quiz) return quizHTML(v.quiz);
  if (v.sit) return sitHTML(sitOf(v.sit));
  const objet = OBJETS.find(o => o[0] === v.sec);
  if (!objet) return valiseHTML();
  return teteHTML(tx('Préparer mon voyage'), objet[2]) + objet[3]();
}

/* ---------- Actions ---------- */

function showCard(h, py, fr, lead = '') {
  openSheet(`
    <div class="sheet-body show-card">
      <p class="small muted">${tx('Tournez l’écran vers votre interlocuteur')}</p>
      ${lead ? `<p class="hz show-lead">${lead}</p>` : ''}
      <p class="hz show-hz">${h}</p>
      ${py ? `<p class="show-py">${pinyinHTML(py)}</p>` : ''}
      ${fr ? `<p class="muted">${esc(fr)}</p>` : ''}
    </div>`);
}

const goVoyage = v => {
  state.tab = 'voyage';
  state.voyage = v;
  rerender(false); window.scrollTo(0, 0);
};

const santeSheet = () => { $('#sheet-content').innerHTML = santeEditHTML(); };

export const voyageActions = {
  async 'voy-pack'(el) {
    if (packRunning()) return;
    const r = await downloadPack((have, total) => showPack(have, total, true), !!el.dataset.refresh);
    if (!r) return;
    if (r.failed) toast(tx('{n} fichiers n’ont pas pu être téléchargés : réessayez avec une meilleure connexion.', { n: r.failed }));
    else { toast(tx('Tout est prêt pour le voyage !')); data.check.horsligne = true; persist(); }
    refreshPack();
  },
  'voy-sante-edit'() { openSheet(santeEditHTML()); },
  'voy-sante-show'() { openSheet(santeShowHTML()); },
  'voy-sante-toggle'(el) {
    const list = data.sante[el.dataset.k];
    const i = list.indexOf(el.dataset.id);
    if (i >= 0) list.splice(i, 1); else list.push(el.dataset.id);
    persist(); santeSheet();
  },
  'voy-sante-set'(el) { data.sante[el.dataset.k] = el.dataset.v; persist(); santeSheet(); },
  'voy-sante-enceinte'(el) { data.sante.enceinte = el.checked; persist(); },
  'voy-sante-save'() {
    for (const k of ['autre', 'contact', 'assurance']) data.sante[k] = ($('#sante-' + k)?.value || '').trim();
    if (santeFilled()) data.check['carte-sante'] = true;
    persist();
    openSheet(santeShowHTML());
    rerender();
  },
  'voy-sec'(el) { state.voyage = { sec: el.dataset.sec, sit: null, quiz: null }; rerender(false); window.scrollTo(0, 0); },
  'voy-retour'() { goVoyage({ sec: state.voyage.sit ? 'phrases' : '', sit: null, quiz: null }); },
  'voy-sit'(el) { goVoyage({ sec: 'phrases', sit: el.dataset.id, quiz: null }); },
  'voy-date'() {
    data.date = $('#voy-date')?.value || '';
    persist();
    toast(data.date ? tx('Date de départ enregistrée.') : tx('Date effacée.'));
    rerender();
  },
  'voy-hotel'() {
    data.hotel = ($('#voy-hotel')?.value || '').trim().slice(0, 200);
    persist();
    if (data.hotel && !data.check.adresse) data.check.adresse = true;
    persist();
    toast(data.hotel ? tx('Adresse enregistrée.') : tx('Adresse effacée.'));
    rerender();
  },
  'voy-show-hotel'() { showCard(esc(data.hotel), '', tx('Emmenez-moi à cette adresse, s’il vous plaît.'), hz('请带我去这个地址：')); speak('请带我去这个地址'); },
  'voy-check'(el) { data.check[el.dataset.id] = el.checked; persist(); if (el.checked) sfx('ok'); rerender(); },
  'voy-show'(el) {
    const [h, py, fr] = sitOf(el.dataset.sit).phrases[Number(el.dataset.i)];
    showCard(hz(h), py, fr);
    speak(h);
  },
  'voy-known'(el) {
    const k = `${el.dataset.sit}-${el.dataset.i}`;
    data.known[k] = !data.known[k];
    persist();
    if (data.known[k]) { sfx('ok'); refreshUnlocks(); }
    rerender();
  },
  'voy-quiz'(el) { goVoyage({ sec: 'phrases', sit: el.dataset.id, quiz: newQuiz(sitOf(el.dataset.id)) }); },
  'voy-ans'(el) {
    const q = state.voyage?.quiz;
    const it = q?.items[q.pos];
    if (!it || it.picked !== null) return;
    it.picked = Number(el.dataset.k);
    const ok = it.options[it.picked].i === it.i;
    if (ok) { q.score++; data.known[`${q.sit}-${it.i}`] = true; persist(); }
    logActivity(ok);
    reward(ok ? 'quiz-ok' : 'quiz-ko');
    speak(it.p[0]);
    rerender();
  },
  'voy-next'() { const q = state.voyage?.quiz; if (!q) return; q.pos++; rerender(false); window.scrollTo(0, 0); },
};
