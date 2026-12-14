// Tests du pinyin : node tests/pinyin.mjs (depuis rebuild/)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pinyinText, pinyinHTML } from '../js/pinyin.js';

// Convention : espace = entre syllabes d'un même mot (collées à l'affichage), « | » = entre mots
// ma1…ma5 : diacritiques exacts, ton neutre sans marque
assert.equal(pinyinText('ma1|ma2|ma3|ma4|ma5'), 'mā má mǎ mà ma');
assert.equal(pinyinHTML('ma1|ma2|ma3|ma4|ma5'),
  '<span class="py"><span class="t1">mā</span> <span class="t2">má</span> <span class="t3">mǎ</span> <span class="t4">mà</span> <span class="t5">ma</span></span>');

// Place de la marque : a, sinon e, sinon o de « ou », sinon la dernière voyelle
assert.equal(pinyinText('ni3 hao3'), 'nǐhǎo');
assert.equal(pinyinText('xue2|liu2|hui4|gou3'), 'xué liú huì gǒu');
assert.equal(pinyinText('lv4|nv3|nu:3'), 'lǜ nǚ nǚ'); // v et u: = ü
assert.equal(pinyinText('ng4'), 'ǹg'); // syllabe sans voyelle

// « | » sépare les mots, apostrophe devant une voyelle, majuscule gardée, ponctuation gardée
assert.equal(pinyinText('bu2|ke4 qi5'), 'bú kèqi');
assert.equal(pinyinText('xi1 an1'), "xī'ān");
assert.equal(pinyinText('Zhong1 guo2'), 'Zhōngguó');
assert.equal(pinyinText('ni3 hao3|ma5?'), 'nǐhǎo ma?');

// Les cinq classes de ton ont une couleur dans la feuille de style
const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
for (let t = 1; t <= 5; t++) assert.match(css, new RegExp(`\\.t${t} \\{ color: var\\(--t${t}\\); \\}`));

console.log('pinyin : OK');
