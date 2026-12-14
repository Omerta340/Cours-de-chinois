// Couverture des traductions du contenu : node tests/i18n-contenu.mjs (depuis rebuild/)
import assert from 'node:assert/strict';
import { WORDS, THEMES, LESSONS } from '../js/data.js';
import HSK_PLUS from '../js/hsk-plus.js';
import { PROPRES } from '../js/exemples.js';

const LANGS = ['en', 'es', 'de'];
const get = async f => (await import(`../js/i18n/${f}.js`)).default;

// Les textes à traduire : sens et notes des mots, thèmes, unités (titre, introduction, astuces), phrases d'exemple
const textes = {
  'sens des mots': WORDS.map(w => w.fr),
  'notes des mots': WORDS.map(w => w.note).filter(Boolean),
  'thèmes': THEMES.map(t => t.name),
  'unités': LESSONS.flatMap(l => [l.title, l.intro, ...(l.keys || [])]).filter(Boolean),
  'phrases d\'exemple': Object.values(PROPRES).map(p => p[2]),
  'mots HSK 4 à 6': HSK_PLUS.flatMap(t => [t.name, ...t.words.flatMap(w => [w[2], w[3]])]).filter(Boolean),
};

for (const l of LANGS) {
  // Comme à l'exécution (js/i18n.js) : le dictionnaire du contenu, complété par celui de l'interface
  const contenu = await get(`${l}-contenu`), ui = await get(l);
  const dico = { ...contenu, ...ui };
  for (const [quoi, liste] of Object.entries(textes)) {
    const manquants = [...new Set(liste)].filter(t => !(t in dico));
    assert.deepEqual(manquants.slice(0, 5), [], `${l} : ${manquants.length} texte(s) sans traduction (${quoi})`);
  }
  for (const [fr, tr] of Object.entries(contenu)) assert.ok(typeof tr === 'string' && tr.trim(), `${l} : traduction vide pour « ${fr} »`);
}

console.log('contenu traduit : ' + Object.entries(textes).map(([q, a]) => `${new Set(a).size} ${q}`).join(', ') + ' en ' + LANGS.join('/') + ' : OK');
