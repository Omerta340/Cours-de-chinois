// Tests de la logique qui ne doit jamais casser. Lancer : node tests/logique.mjs (depuis rebuild/, Node 20+, sans dépendance)
import assert from 'node:assert/strict';

// Un faux navigateur, juste assez pour charger les modules de l'app
const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : any), apply: () => any, set: () => true });
Object.assign(globalThis, { document: any, window: globalThis });

const { load, save } = await import('../js/core.js');

// load/save : aller-retour, préfixe, défaut si absent ou corrompu
assert.equal(load('rien', 'defaut'), 'defaut');
save('progress', { a: { l: 2, d: 5 } });
assert.ok(mem.has('zhongwen_progress'));
assert.deepEqual(load('progress', null), { a: { l: 2, d: 5 } });
mem.set('zhongwen_casse', '{pas du json');
assert.equal(load('casse', 'defaut'), 'defaut');

console.log('logique : OK');
