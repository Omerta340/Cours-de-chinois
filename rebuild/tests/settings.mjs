// Tests des réglages : node rebuild/tests/settings.mjs
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
const root = { classList: { on: new Set(), toggle(c, f) { f ? this.on.add(c) : this.on.delete(c); } }, dataset: {}, style: { v: {}, setProperty(k, x) { this.v[k] = x; } } };
globalThis.document = { documentElement: root };

const A = await import('../js/core.js?a');
assert.equal(A.settings.goal, 20); // valeurs par défaut
assert.equal(A.settings.lang, 'fr');

A.settings.goal = 35; A.settings.theme = 'dark'; A.settings.colors = false; A.settings.zoom = 1.2;
A.saveSettings();
assert.equal(root.dataset.theme, 'dark');
assert.ok(root.classList.on.has('no-colors'));
assert.equal(root.style.v['--zoom'], 1.2);

const B = await import('../js/core.js?b'); // « rechargement » : nouveau module, même stockage
assert.equal(B.settings.goal, 35);
assert.equal(B.settings.theme, 'dark');
assert.equal(B.settings.rate, 0.75); // les réglages non touchés gardent leur défaut

B.settings.theme = 'auto'; B.settings.colors = true; B.saveSettings();
assert.equal(root.dataset.theme, undefined);
assert.ok(!root.classList.on.has('no-colors'));

console.log('réglages : OK');
