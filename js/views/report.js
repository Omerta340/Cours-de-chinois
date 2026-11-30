// Signaler une erreur dans le contenu (traduction, pinyin, son…) et partager la liste.
import { $, esc, icon, hz, toast, load, save, openSheet, closeSheet } from '../core.js';

const reports = load('reports', []);
let draft = null;

export const reportCount = () => reports.length;

// Petit lien « Signaler » ; ref identifie l'élément, text est ce qu'on affiche dans la liste
export function reportLink(ref, text, iconOnly = false) {
  return `<button class="report-link ${iconOnly ? 'icon-only' : ''}" data-act="report" data-ref="${esc(ref)}" data-text="${esc(text)}" aria-label="Signaler une erreur">${icon('flag')}${iconOnly ? '' : ' Signaler une erreur'}</button>`;
}

const KINDS = ['Traduction', 'Pinyin ou ton', 'Prononciation', 'Caractère', 'Autre'];

function formHTML() {
  return `
    <div class="sheet-list">
      <h2>Signaler une erreur</h2>
      <p class="report-target"><span class="hz">${hz(draft.text)}</span></p>
      <p class="small muted">Qu’est-ce qui ne va pas ?</p>
      <div class="report-kinds">${KINDS.map(k =>
        `<button class="chip ${draft.kind === k ? 'on' : ''}" data-act="report-kind" data-k="${k}">${k}</button>`).join('')}</div>
      <textarea class="text-input report-note" id="report-note" rows="3" placeholder="Précisez si vous voulez (facultatif)"></textarea>
      <button class="btn wide" data-act="report-send">Enregistrer le signalement</button>
      <p class="small muted center">Les signalements restent sur votre iPhone. Vous pourrez envoyer la liste depuis les Réglages.</p>
    </div>`;
}

function listHTML() {
  return `
    <div class="sheet-list">
      <h2>Erreurs signalées <span class="muted small">${reports.length}</span></h2>
      ${reports.length ? `
        <p class="small muted">Envoyez cette liste à une personne qui parle chinois pour qu’elle vérifie, ou recopiez-la à Claude pour faire corriger l’app.</p>
        <div class="row-center"><button class="btn small" data-act="report-share">Partager la liste</button></div>
        <ul class="report-list">${reports.map((r, i) => `
          <li><div><span class="hz">${hz(r.text)}</span><small>${esc(r.kind)}${r.note ? ` · ${esc(r.note)}` : ''}</small></div>
          <button class="ghost-x" data-act="report-delete" data-i="${i}" aria-label="Supprimer">${icon('close')}</button></li>`).join('')}
        </ul>` : '<p class="muted">Aucune erreur signalée pour l’instant. Le lien « Signaler une erreur » se trouve sur chaque mot, dialogue et histoire.</p>'}
    </div>`;
}

export const openReports = () => openSheet(listHTML());

function reportsText() {
  return 'Erreurs signalées dans l’app Zhōngwén :\n\n' + reports.map((r, i) =>
    `${i + 1}. ${r.text} — ${r.kind}${r.note ? ` : ${r.note}` : ''} [${r.ref}]`).join('\n');
}

export const reportActions = {
  report(el) {
    draft = { ref: el.dataset.ref, text: el.dataset.text, kind: 'Traduction' };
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
    toast('Merci ! Erreur notée.');
  },
  'open-reports'() { openReports(); },
  'report-delete'(el) {
    reports.splice(Number(el.dataset.i), 1);
    save('reports', reports);
    $('#sheet-content').innerHTML = listHTML();
  },
  async 'report-share'() {
    const text = reportsText();
    try {
      if (navigator.share) await navigator.share({ title: 'Erreurs signalées', text });
      else { await navigator.clipboard.writeText(text); toast('Liste copiée !'); }
    } catch { /* partage annulé */ }
  },
};
