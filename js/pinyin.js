// Conversion du pinyin numéroté (ni3 hao3) en pinyin accentué (nǐ hǎo)
// Convention des données : espace = entre syllabes d'un même mot, "|" = entre mots.

const MARKS = {
  a: ['ā', 'á', 'ǎ', 'à'],
  e: ['ē', 'é', 'ě', 'è'],
  i: ['ī', 'í', 'ǐ', 'ì'],
  o: ['ō', 'ó', 'ǒ', 'ò'],
  u: ['ū', 'ú', 'ǔ', 'ù'],
  'ü': ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
  n: ['n̄', 'ń', 'ň', 'ǹ'], // 嗯 ng4 : syllabe sans voyelle
};

function parseSyllable(raw) {
  const m = raw.match(/^([a-zü:]+?)([1-5]?)([?!.,:]*)$/i);
  if (!m) return { text: raw, tone: 0, punct: '' };
  const base = m[1].toLowerCase().replace(/u:|v/g, 'ü');
  const tone = m[2] ? Number(m[2]) : 5;
  const cap = /^[A-Z]/.test(raw);
  const res = (text) => ({ text: cap ? text[0].toUpperCase() + text.slice(1) : text, tone, punct: m[3], base });
  if (tone === 5) return res(base);
  let idx = -1;
  if (base.includes('a')) idx = base.indexOf('a');
  else if (base.includes('e')) idx = base.indexOf('e');
  else if (base.includes('ou')) idx = base.indexOf('o');
  else {
    for (let i = base.length - 1; i >= 0; i--) {
      if ('iouü'.includes(base[i])) { idx = i; break; }
    }
  }
  if (idx < 0 && base[0] === 'n') idx = 0;
  if (idx < 0) return res(base);
  return res(base.slice(0, idx) + MARKS[base[idx]][tone - 1] + base.slice(idx + 1));
}

// Retourne une liste de mots, chaque mot = liste de syllabes {text, tone, punct, base}
function parsePinyin(p) {
  return p.split('|').map(word => word.trim().split(/\s+/).filter(Boolean).map(parseSyllable));
}

function joinWord(sylls, html) {
  return sylls.map((s, i) => {
    const apos = i > 0 && /^[aeoāáǎàēéěèōóǒò]/i.test(s.text) ? "'" : '';
    const t = apos + s.text;
    return (html ? `<span class="t${s.tone}">${t}</span>` : t) + s.punct;
  }).join('');
}

export function pinyinText(p) {
  return parsePinyin(p).map(w => joinWord(w, false)).join(' ');
}

export function pinyinHTML(p) {
  return `<span class="py">${parsePinyin(p).map(w => joinWord(w, true)).join(' ')}</span>`;
}

// Pinyin tapé à la main (« wáng lì », « wánglì », « wang2 li4 ») → « wang2 li4 » ; null s'il n'y a pas une syllabe par caractère (儿 peut se fondre dans la précédente)
const SYLLABE = /(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[aeiouü]+\d?[aeiouü]*(?:ng|n|r)?(?![aeiouü])\d?/g;
const TONS = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 };
export function pinyinSaisi(texte, hanzi) {
  const t = texte.toLowerCase().normalize('NFD').replace(/u\u0308|u:|v/g, 'ü').replace(/[\u0304\u0301\u030c\u0300]/g, m => TONS[m]);
  const s = t.match(SYLLABE) || [], n = [...hanzi].length;
  if (t.replace(SYLLABE, '').replace(/[\s'’|-]/g, '') || !(s.length === n || (s.length === n - 1 && /.[儿兒]/u.test(hanzi)))) return null;
  return s.map(x => x.replace(/\d/g, '') + (x.match(/[1-5]/)?.[0] || 5)).join(' ');
}

// Liste des tons, une entrée par syllabe
export function tonesOf(p) {
  return parsePinyin(p).flat().map(s => s.tone);
}

// Colore chaque caractère chinois selon le ton de sa syllabe
export function hanziHTML(hanzi, p) {
  const sylls = parsePinyin(p).flat();
  let k = 0;
  let prevErhua = false;
  let out = '';
  for (const ch of hanzi) {
    if (!/\p{Script=Han}/u.test(ch)) { out += ch; continue; }
    if ((ch === '儿' || ch === '兒') && prevErhua) {
      out += `<span class="t${sylls[k - 1].tone}">${ch}</span>`;
      prevErhua = false;
      continue;
    }
    const s = sylls[k++];
    if (!s) { out += ch; continue; }
    prevErhua = s.base && s.base.length > 2 && s.base.endsWith('r') && s.base !== 'er';
    out += `<span class="t${s.tone}">${ch}</span>`;
  }
  return out;
}

const isErhua = s => s.base && s.base.length > 2 && s.base.endsWith('r') && s.base !== 'er';

// Découpe une phrase en mots : [{ hz, py }] (la ponctuation est ignorée)
export function segment(hanzi, p) {
  const chars = [...hanzi].filter(ch => /\p{Script=Han}/u.test(ch));
  let k = 0;
  return parsePinyin(p).map(word => {
    let hz = '';
    for (const s of word) {
      hz += chars[k++] || '';
      if (isErhua(s) && (chars[k] === '儿' || chars[k] === '兒')) hz += chars[k++];
    }
    return { hz, py: joinWord(word.map(s => ({ ...s, punct: '' })), false) };
  });
}
