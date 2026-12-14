// Contrôle des données : node tests/data.mjs (depuis rebuild/). Ids uniques, champs obligatoires, pinyin bien formé.
import assert from 'node:assert/strict';
import { THEMES, WORDS, LESSONS, PARTS, UNIT_SIZE, unitWords, partWords } from '../js/data.js';

assert.equal(THEMES.length, 19);
assert.equal(WORDS.length, 622); // le README annonce 604 : chiffre périmé, l'app existante en compte 622 dans ces 19 thèmes
assert.equal(LESSONS.length, 16);
assert.equal(PARTS, 4);

const ids = new Set();
for (const w of WORDS) {
  assert.ok(!ids.has(w.id), 'id en double : ' + w.id);
  ids.add(w.id);
  for (const k of ['hanzi', 'py', 'fr', 'theme']) assert.ok(typeof w[k] === 'string' && w[k].trim(), `${k} vide pour ${w.id}`);
  // chaque syllabe = lettres + un ton de 1 à 5 ; « | » sépare les mots
  assert.match(w.py, /^[a-zA-Zv]+[1-5]([ |][a-zA-Zv]+[1-5])*$/, 'pinyin mal formé : ' + w.py);
  assert.ok(THEMES.some(t => t.id === w.theme), 'thème inconnu : ' + w.theme);
}

const lessons = new Set();
for (const l of LESSONS) {
  assert.ok(!lessons.has(l.id), 'unité en double : ' + l.id);
  lessons.add(l.id);
  for (const k of ['id', 'title', 'zh']) assert.ok(l[k], `${k} manquant pour l'unité ${l.id}`);
  if (l.kind === 'tones') continue; // « Les tons » : pas de mots, des exercices d'écoute
  assert.ok(THEMES.some(t => t.id === l.theme), `thème inconnu pour l'unité ${l.id} : ${l.theme}`);

  // Les 3 parties d'exercices (la 4e est le brevet) : mots existants, tous répartis, sans doublon
  const parts = [0, 1, 2].map(p => partWords(l, p));
  parts.forEach((ws, p) => assert.ok(ws.length >= 4 && ws.length <= 5, `partie ${p + 1} de ${l.id} : ${ws.length} mot(s)`));
  const all = parts.flat();
  assert.deepEqual(all, unitWords(l));
  assert.equal(all.length, UNIT_SIZE);
  assert.ok(all.every(w => ids.has(w.id)));
  assert.equal(new Set(all.map(w => w.id)).size, all.length);
  (l.keyParts || []).forEach(k => assert.ok(k >= 0 && k <= 2, `keyParts hors des 3 parties : ${l.id}`));
}

// Le contrôle lui-même doit détecter les erreurs
assert.throws(() => assert.match('ni hao', /^[a-zA-Zv]+[1-5]([ |][a-zA-Zv]+[1-5])*$/));
console.log('données :', WORDS.length, 'mots,', LESSONS.length, 'unité(s) : OK');
