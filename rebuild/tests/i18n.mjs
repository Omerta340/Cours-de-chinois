// Tests de tx() : node tests/i18n.mjs (depuis rebuild/)
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
globalThis.document = { documentElement: {} };

// Français : le texte source tel quel
const fr = await import('../js/i18n.js?fr');
assert.equal(fr.lang, 'fr');
assert.equal(fr.tx('Bonjour'), 'Bonjour');
assert.equal(fr.tx('Fermer#bouton'), 'Fermer'); // #contexte jamais affiché
assert.equal(fr.tx('Salut {nom}, {n} pièces', { nom: 'Bao', n: 3 }), 'Salut Bao, 3 pièces');
assert.equal(fr.tx('{x} inconnu', {}), '{x} inconnu'); // variable absente laissée telle quelle
assert.equal(fr.tx('{n} jour|{n} jours', { n: 0 }), '0 jour'); // en français, 0 et 1 au singulier
assert.equal(fr.tx('{n} jour|{n} jours', { n: 1 }), '1 jour');
assert.equal(fr.tx('{n} jour|{n} jours', { n: 2 }), '2 jours');

// Autre langue : une clé absente du dictionnaire retombe sur le français (les traductions elles-mêmes : tests/i18n-dicos.mjs)
mem.set('zhongwen_settings', JSON.stringify({ lang: 'en' }));
const en = await import('../js/i18n.js?en');
assert.equal(en.lang, 'en');
assert.equal(en.isFr, false);
assert.equal(en.tx('Clé absente'), 'Clé absente'); // clé absente → texte source
assert.equal(en.tx('Fermer#bouton'), 'Fermer');
assert.equal(en.tx('{n} zorg|{n} zorgs', { n: 0 }), '0 zorgs'); // hors français, seul 1 est singulier
assert.equal(en.tx('{n} zorg|{n} zorgs', { n: 1 }), '1 zorg');

// Langue inconnue ou réglage illisible : français
mem.set('zhongwen_settings', JSON.stringify({ lang: 'xx' }));
assert.equal((await import('../js/i18n.js?xx')).lang, 'fr');
mem.set('zhongwen_settings', '{pas du json');
assert.equal((await import('../js/i18n.js?casse')).lang, 'fr');

console.log('i18n : OK');
