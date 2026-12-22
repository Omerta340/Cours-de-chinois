// Touche un mot chinois n'importe où : une bulle donne le pinyin et le sens en français.
// Marche aussi sur le chinois des boutons (l'action du bouton a lieu en même temps).
// Désactivé pendant les exercices, jeux, examens et cartes mémoire (sinon on lirait la réponse).
import { state } from './core.js';
import { WORDS } from './data.js';
import { toTrad } from './trad.js';
import { pinyinText } from './pinyin.js';

const MAX = 6;
const HAN = /[㐀-鿿]/;
let index = null;

// Le dictionnaire par mot, en écriture simplifiée et traditionnelle
export function dico() {
  if (index) return index;
  index = new Map();
  for (const w of WORDS) {
    if (!index.has(w.hanzi)) index.set(w.hanzi, w);
    const t = toTrad(w.hanzi);
    if (!index.has(t)) index.set(t, w);
  }
  return index;
}

const enExercice = () => !!(state.game || state.quiz?.session || state.drill || state.cards || state.hsk
  || (state.run && state.runOpen) || state.rp?.id || state.voyage?.quiz);

function caretAt(x, y) {
  if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); return r && { node: r.startContainer, off: r.startOffset }; }
  const p = document.caretPositionFromPoint?.(x, y);
  return p && { node: p.offsetNode, off: p.offset };
}

// Le plus long mot du dictionnaire qui couvre le caractère touché
function motAuCaret(text, o) {
  for (let len = Math.min(MAX, text.length); len >= 1; len--) {
    for (let s = Math.max(0, o - len + 1); s <= o && s + len <= text.length; s++) {
      const w = index.get(text.slice(s, s + len));
      if (w) return { w, s, len };
    }
  }
  return null;
}

let tip = null;
const fermer = () => { tip?.remove(); tip = null; };

function montrer(w, rect) {
  fermer();
  tip = document.createElement('div');
  tip.id = 'zh-tip';
  tip.setAttribute('role', 'status');
  const h = document.createElement('b'); h.textContent = w.hanzi;
  const p = document.createElement('span'); p.textContent = pinyinText(w.py);
  const f = document.createElement('em'); f.textContent = w.fr;
  tip.append(h, p, f);
  document.body.append(tip);
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  const left = Math.min(Math.max(8, rect.left + rect.width / 2 - tw / 2), innerWidth - tw - 8);
  const top = rect.top - th - 8 > 8 ? rect.top - th - 8 : rect.bottom + 8;
  tip.style.left = left + 'px'; tip.style.top = top + 'px';
  setTimeout(fermer, 5000);
}

document.addEventListener('click', e => {
  if (tip && !tip.contains(e.target)) fermer();
  if (enExercice() || e.target.closest('input, textarea, select, #zh-tip, .say, [data-act="say"]')) return;
  const c = caretAt(e.clientX, e.clientY);
  if (!c || c.node?.nodeType !== 3 || !HAN.test(c.node.data)) return;
  const o = Math.min(c.off, c.node.data.length - 1);
  // le doigt doit être sur un caractère chinois (ou juste à son bord)
  const i = HAN.test(c.node.data[o]) ? o : (o > 0 && HAN.test(c.node.data[o - 1]) ? o - 1 : -1);
  if (i < 0) return;
  dico();
  const m = motAuCaret(c.node.data, i);
  if (!m) return;
  const r = document.createRange(); r.setStart(c.node, m.s); r.setEnd(c.node, m.s + m.len);
  montrer(m.w, r.getBoundingClientRect());
}, true);
window.addEventListener('scroll', fermer, { passive: true });
