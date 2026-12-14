// Tests de la feuille, du toast et de rerender : node rebuild/tests/ui.mjs
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
const mk = () => ({ innerHTML: '', textContent: '', scrollTop: 5, attrs: {}, set: new Set(),
  classList: { s: null, add(c) { this.s.add(c); }, remove(c) { this.s.delete(c); }, contains(c) { return this.s.has(c); } },
  setAttribute(k, v) { this.attrs[k] = v; } });
const els = { '#sheet': mk(), '#sheet-content': mk(), '.sheet-panel': mk(), '#toast': mk() };
for (const e of Object.values(els)) e.classList.s = e.set;
const root = mk(); root.classList.s = root.set;
globalThis.document = { documentElement: root, querySelector: s => els[s] };

const { openSheet, closeSheet, toast, hooks, rerender, sheetHooks } = await import('../js/core.js');

let n = 0; sheetHooks.push(() => n++);
openSheet('<p>Bonjour</p>');
assert.equal(els['#sheet-content'].innerHTML, '<p>Bonjour</p>');
assert.ok(els['#sheet'].set.has('open') && root.set.has('sheet-open'));
assert.equal(els['#sheet'].attrs['aria-hidden'], 'false');
assert.equal(els['.sheet-panel'].scrollTop, 0);
closeSheet();
assert.ok(!els['#sheet'].set.has('open') && !root.set.has('sheet-open'));
assert.equal(els['#sheet'].attrs['aria-hidden'], 'true');
assert.equal(n, 2);

toast('Salut');
assert.equal(els['#toast'].textContent, 'Salut');
assert.ok(els['#toast'].set.has('show'));
await new Promise(r => setTimeout(r, 4400));
assert.ok(!els['#toast'].set.has('show')); // masqué après le délai

const calls = [];
hooks.render = k => calls.push(k);
rerender(); rerender(false);
assert.deepEqual(calls, [true, false]);

console.log('feuille, toast, rerender : OK');
