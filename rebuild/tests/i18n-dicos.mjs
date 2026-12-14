// Dictionnaires d'interface en/es/de : node tests/i18n-dicos.mjs (depuis rebuild/)
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
globalThis.document = { documentElement: {} };

const LANGS = ['en', 'es', 'de'];
const dicos = Object.fromEntries(await Promise.all(LANGS.map(async l => [l, (await import(`../js/i18n/${l}.js`)).default])));

// Mêmes clés dans les trois langues, aucune traduction vide
const cles = new Set(Object.keys(dicos.en));
assert.ok(cles.size > 2000);
const marques = s => ({ vars: [...new Set(s.match(/\{\w+\}/g) || [])].sort().join(), pluriel: s.includes('|') });
for (const l of LANGS) {
  const k = Object.keys(dicos[l]);
  assert.deepEqual(k.filter(x => !cles.has(x)), [], `${l} : clés en trop`);
  assert.deepEqual([...cles].filter(x => !(x in dicos[l])), [], `${l} : clés manquantes`);
  for (const [fr, tr] of Object.entries(dicos[l])) {
    assert.ok(typeof tr === 'string' && tr.trim(), `${l} : traduction vide pour « ${fr} »`);
    // Les {variables} du français se retrouvent dans la traduction. Un pluriel « a|b » peut disparaître (même mot
    // au singulier et au pluriel) ou apparaître (« {n} unités » → « {n} unit|{n} units »), mais seulement avec un {n}
    // à compter, et une seule fois : tx() coupe en deux sur « | ».
    assert.equal(marques(tr).vars, marques(fr).vars, `${l} : variables différentes pour « ${fr} »`);
    if (marques(tr).pluriel && !marques(fr).pluriel) assert.ok(fr.includes('{n}'), `${l} : pluriel sans {n} pour « ${fr} »`);
    assert.ok(tr.split('|').length <= 2, `${l} : plus d'un « | » pour « ${fr} »`);
  }
}

// tx() va chercher la traduction dans le dictionnaire de la langue choisie
for (const [l, attendu] of [['en', 'Home'], ['es', dicos.es['Accueil']], ['de', dicos.de['Accueil']]]) {
  mem.set('zhongwen_settings', JSON.stringify({ lang: l }));
  const { tx } = await import(`../js/i18n.js?${l}`);
  assert.equal(tx('Accueil'), attendu);
  assert.equal(tx('Texte absent des dictionnaires'), 'Texte absent des dictionnaires');
}
assert.equal(dicos.en['Accueil'], 'Home');

console.log('dictionnaires :', cles.size, 'clés en', LANGS.join('/'), ': OK');
