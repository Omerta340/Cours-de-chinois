// Signaler une erreur dans le contenu (traduction, pinyin, son…), voir les pannes notées par l'app, et envoyer la liste.
import { $, esc, icon, hz, toast, load, save, openSheet, closeSheet, state, rerender, art } from '../core.js';
import { rpc, syncOn } from '../amis-sync.js';
import { tx, lang } from '../i18n.js';

const reports = load('reports', []);
let draft = null;

// Écrites par index.html, qui écoute les pannes avant même le démarrage de l'app
const PANNES = 'pannes_zhongwen';
const pannes = () => { try { return JSON.parse(localStorage.getItem(PANNES)) || []; } catch { return []; } };

export const reportCount = () => reports.length + pannes().length;

// Accueil : une ligne, seulement s'il y a une panne à envoyer
export const panneRowHTML = () => (pannes().length ? `<button class="slim-row" data-act="open-reports">${art('question')}
    <span>${tx('<b>L’app a eu un souci</b> · envoyez le rapport')}</span>${icon('play')}</button>` : '');

// Petit lien « Signaler » ; ref identifie l'élément, text est ce qu'on affiche dans la liste
export function reportLink(ref, text, iconOnly = false) {
  return `<button class="report-link ${iconOnly ? 'icon-only' : ''}" data-act="report" data-ref="${esc(ref)}" data-text="${esc(text)}" aria-label="${tx('Signaler une erreur')}">${icon('flag')}${iconOnly ? '' : ' ' + tx('Signaler une erreur')}</button>`;
}

const KINDS = [tx('Traduction'), tx('Pinyin ou ton'), tx('Prononciation'), tx('Caractère'), tx('Autre')];

const VIE_PRIVEE = tx('L’envoi contient le modèle du téléphone, la version de l’app et les pannes notées. Jamais votre nom ni votre progression.');

function formHTML() {
  return `
    <div class="sheet-list">
      <h2>${tx('Signaler une erreur')}</h2>
      <p class="report-target"><span class="hz">${hz(draft.text)}</span></p>
      <p class="small muted">${tx('Qu’est-ce qui ne va pas ?')}</p>
      <div class="report-kinds">${KINDS.map(k =>
        `<button class="chip ${draft.kind === k ? 'on' : ''}" data-act="report-kind" data-k="${k}">${k}</button>`).join('')}</div>
      <textarea class="text-input report-note" id="report-note" rows="3" placeholder="${tx('Précisez si vous voulez (facultatif)')}"></textarea>
      <button class="btn wide" data-act="report-send">${syncOn() ? tx('Envoyer') : tx('Enregistrer le signalement')}</button>
      <p class="small muted center">${VIE_PRIVEE}</p>
    </div>`;
}

function listHTML() {
  const P = pannes(), n = reports.length + P.length;
  const ligne = (html, k, i) => `<li><div>${html}</div>
          <button class="ghost-x" data-act="report-delete" data-k="${k}" data-i="${i}" aria-label="${tx('Supprimer')}">${icon('close')}</button></li>`;
  return `
    <div class="sheet-list">
      <h2>${tx('Erreurs et pannes')} <span class="muted small">${n}</span></h2>
      ${n ? `
        <p class="small muted">${tx('Envoyez cette liste pour faire corriger l’app.')} ${VIE_PRIVEE}</p>
        <div class="row-center">${syncOn() ? `<button class="btn small" data-act="report-envoyer">${tx('Envoyer')}</button>` : ''}
          <button class="btn small ghost" data-act="report-share">${tx('Partager la liste')}</button></div>
        <ul class="report-list">${reports.map((r, i) => ligne(`<span class="hz">${hz(r.text)}</span><small>${esc(r.kind)}${r.note ? ` · ${esc(r.note)}` : ''}</small>`, 'r', i)).join('')}
          ${P.map((p, i) => ligne(`<b>${tx('Panne')}${p.e ? ` · ${esc(p.e)}` : ''}</b><small>${esc(p.m)}${p.n > 1 ? ` (×${p.n})` : ''}</small>`, 'p', i)).join('')}
        </ul>` : `<p class="muted">${tx('Aucune erreur signalée pour l’instant. Le lien « Signaler une erreur » se trouve sur chaque mot, dialogue et histoire.')}</p>`}
    </div>`;
}

export const openReports = () => openSheet(listHTML());

function reportsText() {
  return [tx('Erreurs signalées dans l’app Zhōngwén :'), '',
    ...reports.map((r, i) => `${i + 1}. ${r.text} — ${r.kind}${r.note ? ` : ${r.note}` : ''} [${r.ref}]`),
    ...pannes().map(p => `[panne ×${p.n}, ${p.d}, ${p.e}] ${p.m}\n${p.p}`)].join('\n');
}

// Au serveur (docs/serveur-sauvegarde-duels.sql), seulement sur un appui ; ce qui est parti quitte la liste
async function envoyer() {
  const n = reports.length;
  const version = (await window.caches?.keys())?.find(k => /^zhongwen-(?!voyage)/.test(k)) || '';
  const texte = `${reportsText()}\n\n${navigator.userAgent} · ${lang} · ${version}`;
  try {
    for (let i = 0; i < texte.length; i += 8000) await rpc('signaler', { p_texte: texte.slice(i, i + 8000) });
  } catch { toast(tx('Pas de connexion : la liste est gardée dans Réglages › Mes données.')); return; }
  reports.splice(0, n);
  save('reports', reports);
  localStorage.removeItem(PANNES);
  toast(tx('Merci ! C’est envoyé.'));
}

export const reportActions = {
  report(el) {
    draft = { ref: el.dataset.ref, text: el.dataset.text, kind: tx('Traduction') };
    openSheet(formHTML());
  },
  'report-kind'(el) {
    draft.kind = el.dataset.k;
    document.querySelectorAll('.report-kinds .chip').forEach(b => b.classList.toggle('on', b === el));
  },
  'report-send'() {
    reports.push({ ...draft, note: $('#report-note')?.value.trim() || '', date: new Date().toISOString().slice(0, 10) });
    save('reports', reports);
    closeSheet();
    if (syncOn()) envoyer(); else toast(tx('Merci ! Erreur notée.'));
  },
  async 'report-envoyer'(el) {
    el.disabled = true;
    await envoyer();
    closeSheet();
    if (state.tab === 'accueil') rerender(false);
  },
  'open-reports'() { openReports(); },
  'report-delete'(el) {
    const L = el.dataset.k === 'p' ? pannes() : reports;
    L.splice(Number(el.dataset.i), 1);
    if (L === reports) save('reports', reports); else localStorage.setItem(PANNES, JSON.stringify(L));
    $('#sheet-content').innerHTML = listHTML();
  },
  async 'report-share'() {
    const text = reportsText();
    try {
      if (navigator.share) await navigator.share({ title: tx('Erreurs et pannes'), text });
      else { await navigator.clipboard.writeText(text); toast(tx('Liste copiée !')); }
    } catch { /* partage annulé */ }
  },
};
