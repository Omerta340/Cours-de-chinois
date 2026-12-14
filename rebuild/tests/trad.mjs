// Tests du chinois traditionnel : node tests/trad.mjs (depuis rebuild/)
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
const { toTrad } = await import('../js/trad.js');
const { showHz, settings } = await import('../js/core.js');

assert.equal(toTrad('汉语'), '漢語');
assert.equal(toTrad('你好，谢谢！'), '你好，謝謝！'); // caractères communs et ponctuation inchangés
assert.equal(toTrad('abc 123'), 'abc 123');
assert.equal(toTrad(''), '');
assert.equal(toTrad('里程碑'), '里程碑'); // les expressions connues passent avant le caractère par caractère
assert.equal(toTrad('头发'), '頭髮'); // 发 → 髮 dans cette expression, mais 發 seul (出发)
assert.equal(toTrad('出发'), '出發');

settings.trad = false;
assert.equal(showHz('汉语'), '汉语');
settings.trad = true;
assert.equal(showHz('汉语'), '漢語');

console.log('trad : OK');
