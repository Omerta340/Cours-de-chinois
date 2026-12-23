// Mes propres mots : ceux que l'app ne connaît pas (un nom, un terme de métier), ajoutés à la main ou reçus par lien.
// Lus ici sans passer par core.js : data.js en a besoin tout au début, pour les mettre avec les autres mots.
import { pinyinSaisi } from './pinyin.js';

// Un mot valable, ou null. Le texte peut venir d'un lien reçu : rien qui puisse passer pour du HTML n'est gardé.
export function motPerso(hanzi, py, fr) {
  const h = (String(hanzi).match(/\p{Script=Han}/gu) || []).slice(0, 12).join('');
  const f = String(fr).replace(/[<>&"`]/g, ' ').replace(/'/g, '’').replace(/\s+/g, ' ').trim().slice(0, 80), p = h && pinyinSaisi(String(py), h);
  return f && p ? { hanzi: h, py: p, fr: f } : null;
}

export const PERSO = (() => {
  try { return JSON.parse(localStorage.getItem('zhongwen_perso')).map(m => motPerso(m.hanzi, m.py, m.fr)).filter(Boolean); } catch { return []; }
})();
