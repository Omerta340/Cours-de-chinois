// Tests des utilitaires de core.js : node rebuild/tests/core.mjs
import assert from 'node:assert/strict';
import { $, esc, shuffle, pick, isHan } from '../js/core.js';

assert.equal(esc('<a href="x">&\'</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
assert.equal(esc(42), '42');

const src = [1, 2, 3, 4, 5, 6, 7, 8];
const mixed = shuffle(src);
assert.deepEqual([...mixed].sort(), src);
assert.notEqual(mixed, src); // copie : l'original n'est pas modifié
assert.deepEqual(src, [1, 2, 3, 4, 5, 6, 7, 8]);
assert.deepEqual(shuffle([]), []);

for (let i = 0; i < 50; i++) assert.ok(src.includes(pick(src)));
assert.equal(pick([]), undefined);

assert.ok(isHan('汉'));
assert.ok(!isHan('a') && !isHan('ā') && !isHan('1') && !isHan('。'));

assert.equal($('p', { querySelector: s => 'trouvé ' + s }), 'trouvé p');

console.log('core.js : OK');
