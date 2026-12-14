// Langues de l'app. Le français est la langue source : chaque texte est écrit en français dans le code,
// et tx('Texte français') le renvoie traduit dans la langue choisie (dictionnaires du dossier js/i18n/).
// La langue se choisit dans les Réglages ; l'écran se réaffiche aussitôt dans la nouvelle langue (setLang).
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
// lang, locale et isFr changent quand on change de langue (setLang) : les autres modules les lisent par liaison vivante
export let lang, locale, isFr;
function apply(id) {
  lang = id;
  locale = LANGS.find(l => l.id === id).locale;
  isFr = id === 'fr';
  document.documentElement.lang = id;
}

// Trois dictionnaires : l'interface (js/i18n/en.js…), les contenus des leçons (js/i18n/en-contenu.js…)
// et la culture : fêtes, histoire, mythes, superstitions, villes (js/i18n/en-culture.js…)
let dict = {};
async function load(id) {
  if (id === 'fr') return {};
  const part = async f => { try { return (await import(`./i18n/${f}.js`)).default; } catch { return {}; } };
  const [ui, contenu, culture] = await Promise.all([part(id), part(`${id}-contenu`), part(`${id}-culture`)]);
  return { ...culture, ...contenu, ...ui };
}
apply(LANGS.some(l => l.id === saved) ? saved : 'fr');
dict = await load(lang);

// Change de langue sans recharger : le dictionnaire est chargé avant le changement, l'appelant réaffiche ensuite l'écran.
// Ne mémorise rien : c'est le réglage « lang » (core.js) qui garde le choix.
export async function setLang(id) {
  if (!LANGS.some(l => l.id === id)) return false;
  dict = await load(id);
  apply(id);
  return true;
}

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
