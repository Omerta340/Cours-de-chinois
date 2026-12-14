// Contrôle des phrases d'exemple : node tests/exemples.mjs (depuis rebuild/)
import assert from 'node:assert/strict';
import { PROPRES } from '../js/exemples.js';
import { HSK } from '../js/hsk.js';

const han = s => [...s].filter(c => /\p{Script=Han}/u.test(c)).length;
// Une syllabe finissant en « r » (nar, huar…) note un 儿 de plus dans la phrase
const erhua = s => s.length > 2 && s.endsWith('r') && s !== 'er';

for (const [mot, [phrase, py, fr]] of Object.entries(PROPRES)) {
  assert.ok(phrase && py && fr, `phrase incomplète pour ${mot}`);
  assert.ok(phrase.includes(mot), `la phrase de ${mot} ne contient pas le mot : ${phrase}`);
  const syll = py.replace(/[,.?!:;]/g, ' ').split(/[\s|]+/).filter(Boolean);
  const attendu = syll.length + syll.filter(s => erhua(s.replace(/[1-5]$/, '').toLowerCase())).length;
  assert.equal(han(phrase), attendu, `pinyin et caractères différents pour ${mot} : ${phrase} / ${py}`);
}

// Combien de mots de chaque niveau ont leur phrase ici (les autres ont déjà une phrase dans un dialogue, une histoire…)
const parNiveau = lv => HSK[lv].flatMap(e => e.split('……').filter(Boolean)).filter(m => PROPRES[m]).length;
assert.equal(parNiveau(3), 264);
assert.equal(parNiveau(4), 589);

console.log('exemples :', Object.keys(PROPRES).length, 'phrases dont', parNiveau(3), 'HSK 3 et', parNiveau(4), 'HSK 4 : OK');
