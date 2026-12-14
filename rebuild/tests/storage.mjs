// Tests de load/save/onSave : node rebuild/tests/storage.mjs
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
const { load, save, onSave } = await import('../js/core.js');

assert.deepEqual(load('absent', { a: 1 }), { a: 1 }); // clé absente → défaut

save('progress', { x: { l: 2 } });
assert.equal(mem.has('zhongwen_progress'), true); // préfixe
assert.deepEqual(load('progress', null), { x: { l: 2 } });

mem.set('zhongwen_casse', '{pas du json');
assert.equal(load('casse', 'defaut'), 'defaut'); // valeur corrompue → défaut

const vus = [];
onSave(k => vus.push(k));
save('settings', {});
assert.deepEqual(vus, ['settings']);

globalThis.localStorage = { getItem() { throw new Error('indisponible'); }, setItem() { throw new Error('plein'); } };
assert.equal(load('x', 7), 7);
assert.doesNotThrow(() => save('x', 1)); // stockage plein : pas de plantage
assert.equal(vus.length, 2);

console.log('load/save/onSave : OK');
