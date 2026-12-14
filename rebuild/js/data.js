// Données pédagogiques : vocabulaire et leçons.
// Pinyin numéroté : 1-4 = tons, 5 = ton neutre. Espace entre syllabes, "|" entre mots.
// Les textes sont écrits en français.

// Un thème = une liste de mots [hanzi, pinyin numéroté, français, note facultative].
// shortcut: quelques mots d'exemple seulement, les 604 mots sont saisis à la tâche 2.2.
export const THEMES = [
  { id: 'salut', name: 'Saluer', words: [
    ['你好', 'ni3 hao3', 'bonjour', 'Deux 3e tons qui se suivent : le premier se prononce au 2e ton → ní hǎo.'],
    ['谢谢', 'xie4 xie5', 'merci'],
    ['再见', 'zai4 jian4', 'au revoir'],
    ['对不起', 'dui4 bu5 qi3', 'pardon, désolé'],
    ['不客气', 'bu2|ke4 qi5', 'de rien', '不 (bù) devient bú devant un 4e ton.'],
  ]},
];

// Liste à plat de tous les mots
export const WORDS = THEMES.flatMap(t => t.words.map(([hanzi, py, fr, note]) => ({
  id: hanzi + '|' + py, hanzi, py, fr, note, theme: t.id,
})));

// La série : une unité par thème
// shortcut: une seule unité d'exemple, les 16 unités sont saisies à la tâche 2.3.
export const LESSONS = [
  { id: 'saluer', title: 'Saluer', zh: '问好', theme: 'salut' },
];
