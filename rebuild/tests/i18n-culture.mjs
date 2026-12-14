// Dictionnaires de culture (fêtes, histoire, mythes, superstitions, villes) : node tests/i18n-culture.mjs (depuis rebuild/)
// shortcut: les textes français de la culture (fetes.js, villes.js…) ne sont pas encore dans rebuild/ :
// on contrôle la forme des dictionnaires, pas leur couverture. À compléter quand ces modules arrivent (phase 11).
import assert from 'node:assert/strict';

const LANGS = ['en', 'es', 'de'];
const get = async f => (await import(`../js/i18n/${f}.js`)).default;
const culture = Object.fromEntries(await Promise.all(LANGS.map(async l => [l, await get(`${l}-culture`)])));

const cles = new Set(Object.keys(culture.en));
assert.ok(cles.size > 1000);
const vars = s => [...new Set(s.match(/\{\w+\}/g) || [])].sort().join();
for (const l of LANGS) {
  assert.deepEqual(Object.keys(culture[l]).filter(k => !cles.has(k)), [], `${l} : clés en trop`);
  assert.deepEqual([...cles].filter(k => !(k in culture[l])), [], `${l} : clés manquantes`);
  for (const [fr, tr] of Object.entries(culture[l])) {
    assert.ok(typeof tr === 'string' && tr.trim(), `${l} : traduction vide pour « ${fr.slice(0, 60)} »`);
    assert.equal(vars(tr), vars(fr), `${l} : variables différentes pour « ${fr.slice(0, 60)} »`);
    assert.ok(tr.split('|').length <= 2, `${l} : plus d'un « | » pour « ${fr.slice(0, 60)} »`);
  }
}

// Quelques clés sont traduites autrement dans la culture et dans le contenu ou l'interface (« piment »…) : la fusion
// de js/i18n.js garde l'interface, puis le contenu. On fige le nombre pour repérer tout nouveau conflit.
const CONFLITS = { en: 1, es: 1, de: 5 };
for (const l of LANGS) {
  const autres = { ...(await get(`${l}-contenu`)), ...(await get(l)) };
  const conflits = Object.keys(culture[l]).filter(k => k in autres && autres[k] !== culture[l][k]);
  assert.equal(conflits.length, CONFLITS[l], `${l} : conflits de traduction : ${conflits.slice(0, 5).join(', ')}`);
}

console.log('culture :', cles.size, 'clés en', LANGS.join('/'), ': OK');
