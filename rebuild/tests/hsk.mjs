// Contrôle du vocabulaire HSK : node tests/hsk.mjs (depuis rebuild/)
import assert from 'node:assert/strict';
import { HSK, hskOf } from '../js/hsk.js';
import HSK_PLUS from '../js/hsk-plus.js';
import { WORDS } from '../js/data.js';

// Niveaux 1 à 6 : non vides, sans doublon dans un même niveau.
// Six mots figurent à deux niveaux dans la liste officielle (autre sens ou autre lecture) : on les fige ici.
assert.deepEqual(Object.keys(HSK), ['1', '2', '3', '4', '5', '6']);
const DEUX_NIVEAUX = new Set(['过', '还', '长', '得', '等', '喂']);
const seen = new Map();
for (const [lv, list] of Object.entries(HSK)) {
  assert.ok(list.length > 100, `niveau ${lv} trop court : ${list.length}`);
  assert.equal(new Set(list).size, list.length, `doublon dans le niveau ${lv}`);
  for (const e of list) {
    assert.ok(e.trim(), `entrée vide au niveau ${lv}`);
    if (seen.has(e)) assert.ok(DEUX_NIVEAUX.has(e), `${e} au niveau ${lv} et au niveau ${seen.get(e)}`);
    seen.set(e, lv);
  }
}
assert.equal(hskOf('学习'), 1);
assert.equal(hskOf('这儿'), 1); // 儿 final ignoré
assert.equal(hskOf('一帆风顺'), 6);
assert.equal(hskOf('zzz'), 0);

// Thèmes HSK 4 à 6 : ids de thème et de mot uniques, mots absents des 19 thèmes de data.js
const own = new Set(WORDS.map(w => w.id));
const themes = new Set(), words = new Set();
assert.ok(HSK_PLUS.length > 0);
for (const t of HSK_PLUS) {
  assert.ok(!themes.has(t.id), 'thème en double : ' + t.id);
  themes.add(t.id);
  assert.ok([4, 5, 6].includes(t.lv), `niveau inattendu pour ${t.id}`);
  assert.ok(t.words.length > 0 && t.words.length <= 30, `${t.id} : ${t.words.length} mots`);
  for (const [hanzi, py, fr] of t.words) {
    assert.ok(hanzi && py && fr, `mot incomplet dans ${t.id}`);
    const id = hanzi + '|' + py;
    assert.ok(!words.has(id) && !own.has(id), 'mot en double : ' + id);
    words.add(id);
  }
}

console.log('hsk :', Object.values(HSK).map(l => l.length).join('/'), 'mots par niveau,', HSK_PLUS.length, 'thèmes,', words.size, 'mots HSK 4-6 : OK');
