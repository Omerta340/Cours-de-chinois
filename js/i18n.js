// Langues de l'app. Le français est la langue source : chaque texte est écrit en français dans le code,
// et tx('Texte français') le renvoie traduit dans la langue choisie (dictionnaires du dossier js/i18n/).
// La langue se choisit dans les Réglages ; l'app redémarre alors dans la nouvelle langue.
// Ce module ne dépend d'aucun autre : il est prêt (dictionnaire chargé) avant tous ceux qui l'importent.

export const LANGS = [
  { id: 'fr', name: 'Français', locale: 'fr-FR' },
  { id: 'en', name: 'English', locale: 'en-GB' },
  { id: 'es', name: 'Español', locale: 'es-ES' },
  { id: 'de', name: 'Deutsch', locale: 'de-DE' },
];

const saved = (() => {
  try { return JSON.parse(localStorage.getItem('zhongwen_settings') || '{}').lang; } catch { return null; }
})();
export const lang = LANGS.some(l => l.id === saved) ? saved : 'fr';
export const locale = LANGS.find(l => l.id === lang).locale;
export const isFr = lang === 'fr';

// Trois dictionnaires : l'interface (js/i18n/en.js…), les contenus des leçons (js/i18n/en-contenu.js…)
// et la culture : fêtes, histoire, mythes, superstitions, villes (js/i18n/en-culture.js…)
let dict = {};
if (!isFr) {
  const part = async f => { try { return (await import(`./i18n/${f}.js`)).default; } catch { return {}; } };
  const [ui, contenu, culture] = await Promise.all([part(lang), part(`${lang}-contenu`), part(`${lang}-culture`)]);
  dict = { ...culture, ...contenu, ...ui };
}
document.documentElement.lang = lang;

// Pluriel : en français, 0 et 1 sont au singulier ; dans les autres langues, seulement 1
const isOne = n => (isFr ? Math.abs(n) < 2 : Math.abs(n) === 1);

/* tx('Texte', { n: 3, nom: 'Bao' })
   - remplace {n}, {nom}… par les valeurs données (déjà échappées si elles viennent de l'utilisateur) ;
   - 'singulier|pluriel' : choisit la forme selon vars.n ;
   - 'Texte#contexte' : distingue deux sens d'un même texte français (le #contexte n'est jamais affiché). */
export function tx(fr, vars) {
  let s = dict[fr] ?? fr.replace(/#[a-z]+$/, '');
  if (vars && 'n' in vars && s.includes('|')) {
    const [one, other] = s.split('|');
    s = isOne(vars.n) ? one : other;
  }
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s;
}

// Un nombre écrit à la façon de la langue (espaces ou points des milliers, virgule décimale…)
export const num = (n, opts) => Number(n).toLocaleString(locale, opts);
// En minuscules au milieu d'une phrase (sauf en allemand, où les noms gardent leur majuscule)
export const lower = s => (lang === 'de' ? s : s.toLowerCase());
// Une date à la façon de la langue
export const dateText = (d, opts) => new Date(d).toLocaleDateString(locale, opts);
// Un jour (numéro de jour depuis 1970) écrit à la façon de la langue. Les formats sont gardés en mémoire :
// en créer un coûte cher la première fois (ils sont préparés au repos, juste après le lancement).
const fmts = new Map();
export function dayText(day, opts) {
  const k = JSON.stringify(opts);
  if (!fmts.has(k)) fmts.set(k, new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...opts }));
  return fmts.get(k).format(new Date(day * 86400000));
}
export const DAY_LONG = { day: 'numeric', month: 'long', year: 'numeric' };
export const DAY_SHORT = { day: 'numeric', month: 'short' };
export const DAY_WEEKDAY = { weekday: 'long', day: 'numeric', month: 'long' };
