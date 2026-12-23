// Une liste collée (celle du professeur, un message, un texte chinois) ou un lien reçu → des mots pour une liste personnelle.
import { WORDS } from './data.js';
import { decoupe } from './decoupe.js';
import { motPerso } from './perso.js';
import { pinyinSaisi } from './pinyin.js';

const MAX = 6000, MAX_MOTS = 200;
const HAN = /\p{Script=Han}+/gu, LATIN = /\p{Script=Latin}/u, BORDS = /^[\s\d.)(:;,=–—\-•*/|]+|[\s(:;,=–—\-•*/|]+$/g;
const morceaux = h => decoupe(h).flat().filter(m => m.w).map(m => m.w);
const sansTon = s => s.replace(/\d/g, '');

// Range chaque mot : connu de l'app, nouveau (avec pinyin et sens), ou incomplet (sans sens)
function trieur() {
  const mots = new Map(), neufs = new Map(), incomplets = new Set();
  const plein = () => mots.size + neufs.size + incomplets.size >= MAX_MOTS;
  const ajoute = (h, py = '', fr = '') => {
    if (plein()) return;
    const m = morceaux(h), hanzi = m.length === 1 ? m[0].hanzi : h, app = WORDS.find(w => w.hanzi === hanzi);
    if (app) { mots.set(app.id, app); return; }
    const neuf = motPerso(hanzi, py || m.map(w => w.py).join(' '), fr || (m.length === 1 ? m[0].fr : ''));
    if (neuf) neufs.set(neuf.hanzi, neuf);
    else if (!fr && m.length > 1 && m.every(w => w.fr)) m.forEach(w => ajoute(w.hanzi));
    else incomplets.add(hanzi);
  };
  return { ajoute, fini: () => ({ mots: [...mots.values()], neufs: [...neufs.values()], incomplets: [...incomplets] }) };
}

// « (wáng lì) : prénom » → le pinyin de ce mot, et le reste. Un mot français accentué (« été ») n'est pas pris pour du pinyin :
// il faut que les sons ressemblent à ceux des caractères.
function separe(reste, h) {
  const prevu = morceaux(h).map(w => w.py).join(' ').toLowerCase().split(/\s+/), jetons = [...reste.matchAll(/[^\s()[\]/:;=,.–—]+/gu)];
  for (let i = 0; i < jetons.length; i++) for (let n = Math.min(jetons.length - i, [...h].length); n; n--) {
    const de = jetons[i].index, fin = jetons[i + n - 1], a = fin.index + fin[0].length, brut = reste.slice(de, a), p = pinyinSaisi(brut, h);
    if (!p) continue;
    const s = p.split(' '), pareil = s.filter((x, k) => sansTon(x) === sansTon(prevu[k] || '')).length, tons = /[1-4]/.test(p);
    if (tons ? pareil * 2 >= s.length : s.length > 1 && pareil === s.length) return { py: tons ? p : '', fr: reste.slice(0, de) + reste.slice(a) };
  }
  return { py: '', fr: reste };
}

export function lireListe(texte) {
  const lien = texte.match(/[?&]liste=([\w-]+)/);
  if (lien) return duLien(lien[1]);
  const { ajoute, fini } = trieur();
  for (const ligne of texte.slice(0, MAX).split('\n')) {
    const suites = ligne.match(HAN);
    if (!suites) continue;
    const phrase = /[。！？]/.test(ligne), latin = ligne.search(LATIN);
    if (latin >= 0 && !phrase) {
      // « 你好 / 您好 nǐ hǎo : bonjour », ou le français d'abord
      const reste = ligne.replace(HAN, ' ');
      for (const h of ligne.slice(0, latin).match(HAN) || [suites[0]]) {
        const { py, fr } = separe(reste, h);
        ajoute(h, py, fr.replace(/[([]\s*[)\]]/g, ' ').replace(BORDS, ''));
      }
    } else for (const h of suites) {
      if (phrase || [...h].length > 4) morceaux(h).filter(w => w.fr).forEach(w => ajoute(w.hanzi)); else ajoute(h);
    }
  }
  return fini();
}

/* ---------- Envoyer une liste par lien ---------- */

export const versCode = (nom, mots) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([nom, ...mots.map(w => (w.theme === 'perso' ? [w.hanzi, w.py, w.fr] : w.hanzi))]))))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// Le contenu vient de quelqu'un d'autre : tout est vérifié, et null si le lien est abîmé
export function duLien(code) {
  try {
    const [nom, ...L] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    const { ajoute, fini } = trieur();
    L.forEach(x => { const [h, py = '', fr = ''] = Array.isArray(x) ? x.map(String) : [String(x)], han = h.match(HAN)?.[0]; if (han) ajoute(han, py, fr); });
    const r = fini();
    return r.mots.length + r.neufs.length ? { nom: String(nom).trim().slice(0, 30), ...r } : null;
  } catch { return null; }
}
