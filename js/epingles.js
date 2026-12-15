// Mes épingles : les mots, plats et villes qu'on garde de côté (bouton sur leur fiche), retrouvés dans Explorer.
// Et « Reprendre » : la dernière chose ouverte dans Explorer, à rouvrir d'un geste depuis l'Accueil.
import { esc, load, save, icon, state, rerender } from './core.js';
import { tx } from './i18n.js';

const KINDS = ['mots', 'plats', 'villes'];
const pins = load('pins', {});
export const pinsOf = k => (Array.isArray(pins[k]) ? pins[k] : []);
export const pinCount = () => KINDS.reduce((n, k) => n + pinsOf(k).length, 0);
const isPinned = (k, id) => pinsOf(k).includes(id);
const pinLabel = on => (on ? tx('Épinglé') : tx('Épingler'));

export const pinBtn = (k, id) => {
  const on = isPinned(k, id);
  return `<button class="btn small ghost pin-btn ${on ? 'on' : ''}" data-act="pin-toggle" data-k="${k}" data-id="${esc(id)}" aria-pressed="${on}">${icon('pin')} <span>${pinLabel(on)}</span></button>`;
};

/* ---------- Reprendre ---------- */

// Ce qui se rouvre : ville, plat, histoire, mythe, superstition, fiche d'histoire, histoire à lire, mots d'un niveau HSK
const RESUMABLE = new Set(['city-open', 'cui-open', 'hist-open', 'myth-open', 'sup-open', 'story-open', 'hsk-words']);
export function noteResume(el) {
  const act = el.dataset.act;
  if (!RESUMABLE.has(act)) return;
  const label = (el.getAttribute('aria-label') || el.querySelector('b')?.textContent || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 48);
  if (label) save('resume', { act, data: { ...el.dataset }, label });
}
export const resumeData = () => { const r = load('resume', null); return r && RESUMABLE.has(r.act) ? r : null; };
// La pastille, au-dessus de la barre du bas (seulement sur l'Accueil)
export function resumeHTML(inline = false) {
  const r = resumeData();
  if (!r) return '';
  return `<div class="resume-pill${inline ? ' inline' : ''}"><button class="resume-go" data-act="resume-go">${icon('play')} <span><small>${tx('Reprendre')}</small> ${esc(r.label)}</span></button>
    <button class="resume-x" data-act="resume-off" aria-label="${tx('Fermer')}">${icon('close')}</button></div>`;
}

export const epinglesActions = {
  'pin-toggle'(el) {
    const { k, id } = el.dataset;
    if (!KINDS.includes(k)) return;
    const list = pinsOf(k).filter(x => x !== id);
    const on = !isPinned(k, id);
    if (on) list.unshift(id);
    pins[k] = list;
    save('pins', pins);
    el.classList.toggle('on', on);
    el.setAttribute('aria-pressed', on);
    el.querySelector('span').textContent = pinLabel(on);
    if (k === 'mots' && state.tab === 'mots' && state.vocabTheme === 'mesmots') rerender(false);
  },
  'resume-off'(el) { save('resume', null); el.closest('.resume-pill')?.remove(); },
};
