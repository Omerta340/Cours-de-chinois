// Tests de la logique qui ne doit jamais casser : sauvegarde chiffrée, codes d'ami, série de jours.
// Lancer depuis le dépôt : node tests/logique.mjs (Node 20+, sans dépendance)
import fs from 'node:fs';
import assert from 'node:assert/strict';

// Un faux navigateur, juste assez pour charger les modules de l'app
const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k), key: i => [...mem.keys()][i], get length() { return mem.size; } };
const noop = () => {};
const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'baseURI' ? 'http://localhost/' : any), apply: () => any, set: () => true });
Object.assign(globalThis, { document: any, window: globalThis, scrollTo: noop, location: { search: '', hostname: 'localhost', origin: 'http://localhost', pathname: '/', href: 'http://localhost/' }, matchMedia: () => ({ matches: false, addEventListener: noop }), addEventListener: noop, Audio: function () { return any; }, speechSynthesis: any, requestAnimationFrame: noop });
Object.defineProperty(globalThis, 'navigator', { value: { language: 'fr-FR', languages: ['fr-FR'] } });

// Progression de départ : 30 jours passés à 20 réponses (objectif 20), enregistrés avant que l'objectif ne soit gardé par jour
const day0 = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
const past = {}; for (let i = 1; i <= 30; i++) past[day0 - i] = { n: 20, ok: 18 };
const put = (k, v) => localStorage.setItem('zhongwen_' + k, JSON.stringify(v));
put('settings', { goal: 20 }); put('activity', past); put('compte', { id: 'ABCD2345', created: day0 });
put('village', { chaguan: 1, mianguan: 1, shuiguo: 1 }); // trois boutiques, pour les missions du village

const { settings } = await import('../js/core.js');
const store = await import('../js/store.js');
const { findCard } = await import('../js/views/amis.js');
const compte = await import('../js/views/compte.js');
let failed = 0;
const test = async (name, fn) => { try { await fn(); console.log('ok  ', name); } catch (e) { failed++; console.log('ÉCHEC', name, '\n     ', e.message); } };

await test('série : changer l’objectif ne la casse pas', () => {
  assert.equal(store.today(), day0);
  assert.equal(store.streak(), 30);
  settings.goal = 50;
  assert.equal(store.streak(), 30, 'les jours passés gardent leur objectif de 20');
  for (let i = 0; i < 50; i++) store.logActivity(true);
  assert.equal(store.streak(), 31, 'aujourd’hui compte avec le nouvel objectif');
  assert.equal(JSON.parse(localStorage.getItem('zhongwen_activity'))[day0].g, 50);
  settings.goal = 20;
});

await test('codes d’ami : un code trafiqué est refusé ou borné', () => {
  const code = o => '?ami=' + Buffer.from(JSON.stringify(o)).toString('base64url');
  assert.equal(findCard(code({ v: 1, i: 'bad', n: 'x' })), null, 'numéro invalide');
  assert.equal(findCard(code({ v: 2, i: 'ABCD2345' })), null, 'version inconnue');
  assert.equal(findCard('pas un code'), null);
  const c = findCard(code({ v: 1, i: 'ABCD2345', n: 'A\u0000'.repeat(40), x: 1e12, s: -5, a: 'pirate', d: 9e9 }));
  assert.equal(c.x, 1e8); assert.equal(c.s, 0); assert.equal(c.a, 'panda');
  assert.ok(c.n.length <= 24 && !/\u0000/.test(c.n)); assert.ok(c.d <= day0);
  const b = findCard(code({ v: 1, i: 'ABCD2345', p: 'robot', h: ['pirate', 'hutoumao', 'douli', 'yanjing'] }));
  assert.equal(b.p, null, 'pose inconnue refusée');
  assert.deepEqual(b.h, { dessus: 'hutoumao' }, 'accessoires inventés refusés, un seul par couche');
  assert.equal(findCard(code({ v: 1, i: 'ABCD2345', p: 'ronfle' })).p, 'ronfle');
  assert.equal(findCard(code({ v: 1, i: 'ABCD2345', m: 'tigre' })).m, 'tigre'); assert.equal(findCard(code({ v: 1, i: 'ABCD2345', m: 'licorne' })).m, null, 'mascotte inconnue refusée');
  assert.equal(findCard(code({ v: 1, i: 'ABCD2345', m: 'tigre-legende' })).m, 'tigre-legende');
});

await test('sauvegarde : chiffrée puis relue, les données reviennent à l’identique', async () => {
  await compte.enableCloud('mot-de-passe-1');
  const before = {}; for (const [k, v] of mem) if (k.startsWith('zhongwen_')) before[k] = v;
  const blob = await compte.sealCloud();
  assert.match(blob, /^ZWC1\./);
  assert.ok(!blob.includes('activity'), 'rien de lisible en clair');
  const obj = await compte.openKey(blob, 'mot-de-passe-1');
  assert.equal(obj.id, 'ABCD2345');
  assert.deepEqual(obj.data, before);
  await assert.rejects(compte.openKey(blob, 'mauvais-mot'), 'un mauvais mot de passe ne l’ouvre pas');
});

await test('mots difficiles : deux erreurs de plus que de réussites, et le mot sort quand on le sait', async () => {
  const { WORDS } = await import('../js/data.js');
  const w = WORDS[3];
  store.review(w, false); assert.ok(!store.hardWords().includes(w), 'une erreur ne suffit pas');
  store.review(w, false); assert.ok(store.hardWords().includes(w), 'deux erreurs : difficile');
  store.review(w, true); assert.ok(!store.hardWords().includes(w), 'une bonne réponse le fait sortir');
  // Un mot difficile revient vite et passe en tête des révisions
  const v = WORDS[4];
  for (let i = 0; i < 4; i++) store.review(v, false);
  assert.equal(store.reviewQueue()[0], v, 'difficile : en tête des révisions');
  store.review(v, true); store.review(v, true);
  assert.ok(store.hardWords().includes(v), 'encore difficile');
  assert.equal(store.dueWords().includes(v), false);
  const { near } = await import('../js/views/explorer.js');
  assert.equal(near('pekn', 'pekin', 1), 1, 'une lettre oubliée');
  assert.equal(near('nihoa', 'nihao', 1), 1, 'deux lettres inversées');
  assert.equal(near('canrad', 'chameau', 2), 3, 'trop loin');
});

await test('e-mail : la progression est empaquetée puis relue, sans les clés propres à l’appareil', async () => {
  const mail = await import('../js/mail.js');
  mem.set('zhongwen_mailSess', '{"x":1}'); mem.set('zhongwen_cloud', '{"key":"secret"}');
  const text = await mail.pack();
  const obj = await mail.unpack(text);
  assert.equal(obj.data.zhongwen_compte, mem.get('zhongwen_compte'));
  assert.ok(!('zhongwen_cloud' in obj.data) && !('zhongwen_mailSess' in obj.data), 'ni session ni clé de chiffrement envoyées');
  mem.delete('zhongwen_mailSess'); mem.delete('zhongwen_cloud');
});

await test('e-mail : une sauvegarde faite ailleurs n’est pas écrasée sans demander', async () => {
  const mail = await import('../js/mail.js');
  let remote = '2026-01-02T00:00:00Z', writes = 0; const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, o) => { if (o.method === 'GET') return new Response(JSON.stringify([{ maj: remote }])); writes++; remote = JSON.parse(o.body).maj; return new Response(''); };
  put('mailSess', { access: 'a', exp: Date.now() + 3600000, uid: 'u', email: 'e', maj: '2026-01-01T00:00:00Z' });
  await mail.uploadNow();
  assert.equal(writes, 0, 'rien envoyé'); assert.equal(mail.mailSession().err, 'conflit');
  await mail.uploadNow({ replace: true });
  assert.equal(writes, 1); assert.equal(mail.mailSession().err, null);
  await mail.uploadNow();
  assert.equal(writes, 2, 'ensuite, ses propres envois passent');
  mem.delete('zhongwen_mailSess'); globalThis.fetch = realFetch;
});

await test('village : les prix proposés se prononcent et la monnaie est juste', async () => {
  const v = await import('../js/views/village.js');
  const { zhPrice } = await import('../js/views/jeux.js');
  const { HAS_VOIX } = await import('../js/audio-index.js');
  for (const p of [1, 2, 9, 10, 15, 48, 99, 100, 105, 360, 990, 995]) {
    const c = v.priceChoices(p);
    assert.equal(new Set(c).size, 3, `3 prix différents pour ${p}`);
    assert.ok(c.includes(p), `le bon prix ${p} est proposé`);
    for (const x of c) assert.ok(HAS_VOIX.has(zhPrice(x).hz), `${x} ¥ a sa voix`);
  }
  for (let i = 0; i < 20; i++) {
    const t = v.MAKE.courses(), last = t.steps.at(-1);
    const total = t.list.reduce((n, it) => n + it[3], 0);
    assert.equal(last.choices[last.ok].price, 100 - total);
    const h = v.MAKE.haggle(), [, low] = h.steps;
    assert.ok(HAS_VOIX.has(zhPrice(low.choices[low.ok].price).hz), 'le prix baissé a sa voix');
  }
});

await test('année en chinois : une case par jour, la plus longue suite, douze rameaux quel que soit le premier jour', async () => {
  const { bilan, rameaux, anneeDuMoment } = await import('../js/annee.js');
  const j = (m, d, an = 2026) => Date.UTC(an, m, d) / 86400000, actifs = new Set([j(10, 30), j(11, 1), j(11, 2), j(11, 5)]), a = d => ({ n: actifs.has(d) ? 10 : 0, ok: 8 });
  const b = bilan(2026, j(11, 29), a);
  assert.deepEqual([b.jours, b.n, b.serie, b.meilleur], [4, 40, 3, 11]);
  assert.equal(b.mois.flat().length, 363, 'les jours à venir ne comptent pas');
  const { L, parMois } = rameaux(b);
  assert.deepEqual([L.length, L.flat().length, L.flat().filter(Boolean).length, parMois], [12, 30, 4, false]);
  actifs.add(j(0, 3)); assert.equal(rameaux(bilan(2026, j(11, 29), a)).parMois, true);
  assert.deepEqual([j(11, 14), j(11, 15), j(0, 20, 2027), j(0, 21, 2027)].map(anneeDuMoment), [0, 2026, 2026, 0]);
});

await test('nom chinois : un nom par famille et par genre, celui qui sonne comme le prénom d’abord, un sens et une voix pour chacun', async () => {
  const { NOMS, SENS, nomsPour, texteSceau } = await import('../js/nom.js'), { HAS_VOIX, HAS_AUDIO } = await import('../js/audio-index.js');
  assert.ok(['f', 'm', 't'].every(g => nomsPour('Zoé', g).length === NOMS.length));
  assert.equal(nomsPour('Philippe', 'm')[0].nom, '方'); assert.equal(nomsPour('Élodie', 't')[0].nom, '叶');
  assert.ok(!nomsPour('', 't').some(o => o.proche) && !nomsPour('Юрий', 't').some(o => o.proche));
  for (const g of 'fmt') for (const o of nomsPour('', g)) assert.ok(o.sens && (HAS_VOIX.has(o.hz) || HAS_AUDIO.has(o.hz)) && [...o.prenom].every(c => SENS[c]) && o.py.split(/[ |]/).length === o.hz.length && texteSceau(o.hz).length === 4, o.hz);
});

await test('grand Nouvel An : 22 portes à l’heure, un dessin, une phrase et trois mots avec voix ; le village se prépare un mois avant', async () => {
  const { JOURS } = await import('../js/nouvelan.js'), { nouvelAn } = await import('../js/fetes.js'), { HAS_VOIX, HAS_AUDIO } = await import('../js/audio-index.js');
  assert.deepEqual(JOURS.map(o => o.j), Array.from({ length: 22 }, (_, i) => i - 7));
  const voix = t => assert.ok(HAS_VOIX.has(t) || HAS_AUDIO.has(t), t);
  for (const o of JOURS) {
    assert.ok(fs.existsSync(`art/${o.e.startsWith('na-') ? 'hd/' : ''}${o.e}.webp`), o.e);
    assert.equal(new Set(o.mots.map(m => m[2])).size, 3, o.hz);
    voix(o.phrase[0]); o.mots.forEach(m => voix(m[0]));
  }
  const le = (m, d) => nouvelAn(new Date(2027, m - 1, d, 12));
  assert.deepEqual([[1, 1], [1, 10], [1, 25], [1, 30], [2, 3], [2, 20]].map(([m, d]) => le(m, d).prepare), [0, 1, 2, 3, 4, 4]);
  assert.deepEqual([le(1, 29).ouvert, le(1, 30).ouvert, le(1, 30).j, le(2, 6).j, le(2, 20).j, le(2, 23).an, le(2, 24).an], [false, true, -7, 0, 14, '2027', '2028']);
});

await test('poèmes : quatre vers justes, un pinyin par caractère, une voix, un paysage peint et animé', async () => {
  const { POEMES } = await import('../js/poemes.js'), { HAS_VOIX } = await import('../js/audio-index.js');
  const scenes = fs.readFileSync('js/paysages.js', 'utf8'), han = t => t.replace(/\P{Script=Han}/gu, '').length;
  assert.equal(POEMES.length, 10);
  for (const p of POEMES) {
    assert.equal(p.v.length, 4); assert.ok(new Set(p.v.map(v => han(v[0]))).size === 1 || p.id === 'oie', p.id);
    for (const [h, py] of [[p.hz, p.py], p.qui, ...p.v]) assert.equal(py.replace(/[，。？！,.?!]/g, '').split(/[ |]/).filter(Boolean).length, han(h), h);
    for (const [h] of p.v) assert.ok(HAS_VOIX.has(h), h);
    assert.ok(fs.existsSync(`art/poemes/${p.id}.webp`) && fs.existsSync(`art/poemes/p-${p.id}.webp`) && scenes.includes(`\n  ${p.id}: [[`), p.id);
  }
});

await test('karaoké : une syllabe, un pinyin et une note par caractère, accords et mélodie de même durée, une voix par vers', async () => {
  const { CHANSONS, moments, partition } = await import('../js/chansons.js'), { air, accords } = await import('../js/musiques.js'), { HAS_VOIX } = await import('../js/audio-index.js');
  const scenes = fs.readFileSync('js/paysages.js', 'utf8'), han = t => t.replace(/\P{Script=Han}/gu, '').length, total = L => L.reduce((t, x) => t + x[1], 0);
  for (const c of CHANSONS) {
    const p = partition(c), M = moments(c);
    for (const v of p.voix) assert.ok(Math.abs(total(accords(p.accords)) - total(air(v.notes))) < 0.01, c.id);
    c.v.forEach(([h, py], i) => { assert.equal(M[i].length, han(h), h); assert.equal(py.split(/[ |]/).length, han(h), h); assert.ok(HAS_VOIX.has(h), h); });
    assert.ok(fs.existsSync(`art/poemes/${c.id}.webp`) && fs.existsSync(`art/poemes/p-${c.id}.webp`) && scenes.includes(`\n  ${c.id}: [[`), c.id);
  }
});

await test('théâtre d’ombres : une voix par marionnette et par phrase, des pièces d’exemple jouables, des images peintes', async () => {
  const { TROUPE, DECORS, PHRASES, EXEMPLES, phrase } = await import('../js/ombres.js'), { HAS_VOIX } = await import('../js/audio-index.js'), L = PHRASES.flatMap(p => p[1]);
  assert.equal(new Set(L.map(p => p[0])).size, L.length);
  for (const [h, py] of L) { assert.equal(h.replace(/\P{Script=Han}/gu, '').length, py.split(/[ |]/).length, h); for (const q of TROUPE) { assert.ok(HAS_VOIX.has(`${q.id}@${h}`), `${q.id}@${h}`); assert.ok(fs.existsSync(`voix/${q.id}@${h}.mp3`)); } }
  for (const e of EXEMPLES) { assert.ok(e.l.every(([c, h]) => 'gd'.includes(c) && phrase(h))); assert.ok(DECORS.some(d => d[0] === e.decor)); }
  for (const n of [...TROUPE.flatMap(q => ['p-' + q.id, ...['tete', 'corps', 'bras', 'main'].map(m => `${q.id}-${m}`)]), ...DECORS.flatMap(([d]) => [d, 'p-d-' + d])]) assert.ok(fs.existsSync(`art/ombres/${n}.webp`), n);
});

await test('lire une photo : les lignes dans l’ordre, le poids annoncé, les fichiers du lecteur hors de la mise à jour', async () => {
  const { range, POIDS } = await import('../js/lecteur-photo.js'), b = (texte, x, y) => ({ texte, boite: [x, y, 80, 20, 0] });
  assert.equal(range([b('d', 90, 62), b('b', 200, 12), b('c', 20, 60), b('a', 30, 10)]).map(r => r.texte).join(''), 'abcd');
  const L = ['moteur.bin', 'trouve.bin', 'lit.bin', 'mots.txt', 'ort.wasm.min.mjs', 'ort-wasm-simd-threaded.mjs'], p = L.reduce((n, f) => n + fs.statSync(`ocr/${f}`).size, 0);
  assert.ok(Math.abs(p - POIDS) < 2e5, String(p)); assert.ok(!fs.readFileSync('versions.json', 'utf8').includes('/ocr/'));
});

await test('mode du soir : trois mots avec voix, et une pluie qui finit en silence', async () => {
  globalThis.IntersectionObserver ??= class { observe() {} }; globalThis.HTMLElement ??= class {}; globalThis.customElements ??= { define() {} };
  const { motsDuSoir, pluie } = await import('../js/views/soir.js'), { hasRecording } = await import('../js/core.js'), L = motsDuSoir();
  assert.equal(new Set(L).size, 3); for (const t of [...L.map(w => w.hanzi), '晚安']) assert.ok(hasRecording(t), t);
  const b = new DataView(await pluie(1).arrayBuffer()), n = (b.byteLength - 44) / 2, force = (a, z) => { let e = 0; for (let k = Math.floor(a * n); k < z * n; k++) e += b.getInt16(44 + k * 2, true) ** 2; return Math.sqrt(e / ((z - a) * n)); };
  assert.equal(n, 60 * 12000); assert.ok(force(0.2, 0.5) > 500); assert.ok(force(0.99, 1) < 10);
});

await test('restaurant du village : 12 plats par semaine, les 48 en 4 semaines, prix et noms avec voix', async () => {
  const v = await import('../js/views/village.js');
  const { PLATS } = await import('../js/cuisine.js');
  const { zhPrice } = await import('../js/views/jeux.js');
  const { HAS_VOIX } = await import('../js/audio-index.js');
  const lundi = day0 - ((day0 + 3) % 7), seen = new Set();
  for (let k = 0; k < 4; k++) {
    const m = v.menuOfWeek(lundi + 7 * k);
    assert.equal(m.length, 12);
    assert.deepEqual(v.menuOfWeek(lundi + 7 * k + 6), m, 'la même carte toute la semaine');
    for (const [h, , , p] of m) { seen.add(h); assert.ok(HAS_VOIX.has(h), `${h} a sa voix`); assert.ok(HAS_VOIX.has(zhPrice(p).hz), `${p} ¥ a sa voix`); }
  }
  assert.equal(seen.size, PLATS.length, 'tous les plats passent à la carte');
});

await test('HSK : 150 + 149 + 298 + 600 + 1300 + 2500 entrées, tout le HSK 1 à 6 dans l’app, avec voix et tracés ; 这儿 et 一点 reconnus ; « Nouveau » vise de vrais contenus', async () => {
  const { HSK, hskOf, hskKey } = await import('../js/hsk.js');
  const { HAS_VOIX, HAS_AUDIO } = await import('../js/audio-index.js');
  const { toTrad } = await import('../js/trad.js');
  const fs = await import('node:fs');
  const { WORDS, STORIES, isNew } = await import('../js/data.js');
  const { SCENES } = await import('../js/scenes.js');
  assert.equal(HSK[1].length, 150);
  assert.equal(HSK[2].length, 149);
  assert.equal(HSK[3].length, 298);
  assert.equal(HSK[4].length, 600);
  assert.equal(HSK[5].length, 1300);
  assert.equal(HSK[6].length, 2500);
  assert.deepEqual(['女儿', '这儿', '一点', '因为', '熊猫', '老虎', '火锅'].map(hskOf), [1, 1, 1, 2, 3, 4, 0]);
  const lv1 = new Set(WORDS.filter(w => hskOf(w.hanzi) === 1).map(w => w.hanzi.replace(/儿$/, '')));
  assert.ok(HSK[1].every(e => lv1.has(e.replace(/儿$/, ''))), 'chaque mot du HSK 1 est enseigné');
  const keys = new Set(WORDS.map(w => hskKey(w.hanzi)));
  const absents = [...HSK[2], ...HSK[3], ...HSK[4], ...HSK[5], ...HSK[6]].filter(e => !e.split('……').filter(Boolean).every(p => keys.has(p)));
  assert.deepEqual(absents, [], 'chaque mot des HSK 2 à 6 est enseigné');
  assert.equal(hskOf('地'), 3);
  for (const w of WORDS.filter(x => hskOf(x.hanzi) >= 2)) {
    assert.ok(HAS_VOIX.has(w.hanzi) || HAS_AUDIO.has(w.hanzi), `${w.hanzi} a sa voix`);
    for (const c of new Set([...w.hanzi, ...toTrad(w.hanzi)])) assert.ok(fs.existsSync(`strokes/${c}.json`), `${c} a son tracé`);
  }
  const ids = new Set([...STORIES, ...SCENES].map(x => x.id));
  const nouveaux = [...ids].filter(isNew);
  assert.equal(nouveaux.length, Date.now() < Date.UTC(2027, 1, 1) ? 11 : 0, '8 histoires + 3 scènes');
});

await test('histoires : 只, 把 et 过 gardent le sens qu’ils ont dans la phrase', async () => {
  const { otherSense } = await import('../js/views/lecture.js');
  assert.match(otherSense('只', 'zhī', '一'), /animaux/);
  assert.match(otherSense('把', 'bǎ', '一'), /poignée/);
  assert.equal(otherSense('把', 'bǎ', '我'), '', '把 particule : la fiche du mot');
  assert.match(otherSense('过', 'guò', '北京'), /fêter/);
  assert.equal(otherSense('过', 'guo', '去'), '', '过 d’expérience : la fiche du mot');
});

await test('jardin d’ami : seulement des éléments connus, à des places permises', async () => {
  const { cleanGardenView } = await import('../js/views/jardin.js');
  const { placeOk } = await import('../js/jardin-dessins.js');
  assert.equal(cleanGardenView(null), null);
  assert.equal(cleanGardenView({ i: 'carpes' }), null, 'liste attendue');
  const v = cleanGardenView({ i: ['carpes', 'panda', 'pirate', '__proto__'], d: 'atlantide', p: { carpes: [604, 208], panda: [604, 200], toString: [1, 2], pont: [300, 200], lotus: ['x', 1] } });
  assert.ok(v.ids.includes('carpes') && !v.ids.includes('pirate') && !v.ids.includes('__proto__'), 'pas d’élément inconnu');
  assert.equal(v.decor, 'lettre', 'décor inconnu → jardin du lettré');
  assert.deepEqual(v.pos.carpes, [604, 208], 'carpe dans l’étang : gardée');
  assert.ok(!('panda' in v.pos), 'panda dans l’étang : refusé');
  assert.ok(!('pont' in v.pos) && !('lotus' in v.pos) && !Object.hasOwn(v.pos, 'toString'));
  assert.ok(placeOk('panda', 300, 200) && !placeOk('carpes', 300, 200), 'panda sur la terre, carpe hors de l’eau');
});

await test('mise à jour : le code d’abord, les images ensuite, reprises là où elles se sont arrêtées ; l’ancienne version reste en secours jusqu’au bout', async () => {
  const fs = await import('node:fs'), vm = await import('node:vm'), C = new Map(), url = f => new URL(f.url || f, 'https://x/').href;
  const ouvre = k => { if (!C.has(k)) C.set(k, new Map()); const m = C.get(k); return { match: async f => m.get(url(f))?.clone(), put: async (f, r) => { m.set(url(f), r); }, delete: async f => m.delete(url(f)) }; };
  const caches = { open: async k => ouvre(k), keys: async () => [...C.keys()], delete: async k => C.delete(k) };
  let serveur, demandes, permis;
  const fetch = async u => { if (permis-- <= 0) throw new Error('coupé'); demandes.push(u); return new Response(u === './versions.json' ? JSON.stringify(serveur) : serveur[u]); };
  const lance = async (nom, ev, data) => { // un service worker tout neuf à chaque fois, comme après une fermeture de l'app
    const on = {}, self = { addEventListener: (t, fn) => { on[t] = fn; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
    vm.runInNewContext(fs.readFileSync('sw.js', 'utf8').replace(/const CACHE = '[^']*'/, `const CACHE = '${nom}'`), { self, caches, fetch, URL, Response, location: 'https://x/sw.js?lang=fr', setTimeout });
    let p; demandes = []; on[ev]({ data, waitUntil: x => { p = x; } }); await p; return demandes.join(' ');
  };
  const lu = async (k, f) => (await (await ouvre(k).match(f))?.text()) || '', images = n => Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`./art/${i}.webp`, i ? n : 'pareil']));
  permis = 1e9; serveur = { './js/app.js': 'a1', ...images('v1') };
  await lance('v1', 'install'); await lance('v1', 'message', 'images'); assert.equal(C.get('v1').size, 42);
  serveur = { './js/app.js': 'a2', ...images('v2') };
  assert.equal(await lance('v2', 'install'), './versions.json ./js/app.js', 'le code seul'); assert.equal(await lu('v2', './art/0.webp'), 'pareil', 'image inchangée recopiée');
  permis = 10; await lance('v2', 'message', 'images'); assert.ok(C.has('v1') && C.get('v2').size === 13, 'coupé à la dixième : gardées, avec l’ancienne version');
  serveur = { ...serveur, './js/app.js': 'a3' }; permis = 1e9;
  await lance('v3', 'install'); assert.equal(C.get('v3').size, 13, 'les dix images de v2 servent à v3');
  const suite = await lance('v2', 'message', 'images'); assert.equal(suite.split(' ').length, 29, 'seulement celles qui manquaient'); assert.ok(!C.has('v1') && C.has('v3'), 'la version plus neuve n’est pas touchée');
  assert.equal(await lance('v3', 'message', 'images'), '', 'tout est déjà là'); assert.deepEqual([...C.keys(), await lu('v3', './art/7.webp')], ['v3', 'v2']);
});

await test('mise à jour : versions.json et le cache de sw.js sont à jour', async () => {
  const { execFileSync } = await import('node:child_process');
  execFileSync('node', ['tools/versions.js', '--check'], { stdio: 'pipe' }); // sinon : lancer node tools/versions.js
});

await test('mascottes : 25 planches de pièces, leur petite version, une image à plat et 17 poses chacune, vignettes des skins, tous dans la liste hors ligne', async () => {
  const fs = await import('node:fs');
  const { TRESORS, ANIMAUX } = await import('../js/tresors.js');
  const { POSES, PIECES, PLANCHE, POSE_ACCESSOIRE, pantin, pantinSVG } = await import('../js/pantin.js');
  const index = JSON.parse(fs.readFileSync('art/index.json', 'utf8')), skins = TRESORS.filter(t => t.fam === 'skin');
  assert.equal(skins.length, 12);
  assert.equal(Object.keys(POSES).length, 17);
  for (const s of skins) assert.ok(index.includes(`tresors/${s.id}.webp`), `vignette ${s.id}`);
  for (const m of ['bao', ...ANIMAUX.flatMap(a => [a.id, `${a.id}-legende`])]) {
    for (const f of [m, `${m}-mini`, `${m}-forme`]) assert.ok(index.includes(`mascotte/${f}.webp`) && fs.existsSync(`art/mascotte/${f}.webp`), f);
    for (const p in POSES) assert.ok(!/undefined|NaN/.test(pantin(p, m)), `${m} ${p}`);
    for (const p of ['marche', 'peche', 'nuit']) assert.ok(!/undefined|NaN/.test(pantinSVG(p, m, 0, 0, 44)), `jardin ${m} ${p}`);
  }
  for (const k in POSE_ACCESSOIRE) assert.ok(POSES[POSE_ACCESSOIRE[k]] && TRESORS.some(t => t.id === k), `pose de ${k}`);
  for (const k in PIECES) assert.ok(PLANCHE.place[k], `pièce ${k}`);
});

await test('village : chaque marchand, passant et client a sa planche, son tablier et son chapeau, dans la liste hors ligne', async () => {
  const fs = await import('node:fs'), { SHOPS, NIGHT } = await import('../js/views/village.js'), V = await import('../js/village-dessins.js');
  const index = JSON.parse(fs.readFileSync('art/index.json', 'utf8')), gens = SHOPS.filter(s => s.k);
  const clients = gens.flatMap(s => ['#2f7fc1', '#e8913a', '#3f9a5a', '#6a4aa0', '#e0407a'].map(c => V.keeper(s.k[0], c)));
  const svg = [...gens.map(s => V.keeper(...s.k)), ...clients, ...NIGHT.map(s => V.shopArt(s.id, { season: 'hiver', time: 'nuit', lit: true })), V.rueVivante('jour', 'pluie'), V.rueVivante('nuit', 'clair')].join('');
  assert.equal(gens.length, 13); assert.ok(!/undefined|NaN/.test(svg));
  const images = new Set([...svg.matchAll(/art\/((?:mascotte|hd)\/[^"]+\.webp)/g)].map(m => m[1]));
  assert.ok(images.size > 30);
  for (const i of images) assert.ok(index.includes(i) && fs.existsSync(`art/${i}`), i);
});

await test('tons : chaque ton d’une voix de synthèse est reconnu, seul ou dans un mot, et un autre ton attendu est refusé', async () => {
  const { analyseTones } = await import('../js/tons-voix.js');
  // Courbes natives (demi-tons) : syllabe seule, début de mot, fin de mot
  const FORME = {
    seule: { 1: [5, 5.3, 5.3, 5.3, 5.4], 2: [-2.3, -2.4, -2, -0.9, 2.7], 3: [-2.7, -5.6, -7.7, -6.6, -2.1], 4: [6.1, 5.8, 1.9, -3.4, -4.3] },
    debut: { 1: [5.8, 5.7, 5.7, 6, 5.7], 2: [-1, -1.9, -1.4, 1.1, 4.3], 3: [-0.4, -1.8, -3.3, -4.2, -4.4], 4: [5.4, 4.5, 1.9, -2.4, -3.4] },
    fin: { 1: [3.4, 3.4, 3.3, 3.2, 3.2], 2: [-3.2, -4.2, -4.1, -2.5, 1], 3: [-2.6, -4.9, -5.2, -5.1, -1.8], 4: [3.1, 2.1, 0, -2.6, -3] },
  }, R = 48000;
  // Voix : 8 harmoniques qui suivent la courbe (autour de 220 Hz), un creux d'énergie entre deux syllabes
  const voix = tons => {
    const D = tons.length > 1 ? 0.32 : { 1: 0.56, 2: 0.39, 3: 0.61, 4: 0.44 }[tons[0]]; // durées natives
    const out = new Float32Array(Math.round(R * (0.4 + (D + 0.04) * tons.length)));
    let ph = 0;
    tons.forEach((t, k) => { for (let i = 0; i < D * R; i++) {
      const u = i / (D * R), f = FORME[tons.length === 1 ? 'seule' : k ? 'fin' : 'debut'][t], q = Math.min(3, Math.floor(4 * u)), s = f[q] + (f[q + 1] - f[q]) * (4 * u - q);
      ph += (2 * Math.PI * 220 * 2 ** (s / 12)) / R;
      let x = 0;
      for (let h = 1; h <= 8; h++) x += Math.sin(h * ph) / h;
      out[Math.round(R * (0.2 + (D + 0.04) * k)) + i] = 0.15 * x * (1 - 0.6 * u) * Math.min(1, 12 * u, 12 * (1 - u)); // la voix faiblit vers la fin
    } });
    return out;
  };
  for (const t of [1, 2, 3, 4]) for (const u of [1, 2, 3, 4]) assert.equal(analyseTones(voix([t]), R, [u]).ok, t === u, `ton ${t} dit, ton ${u} attendu`);
  for (const a of [1, 2, 3, 4]) for (const b of [1, 2, 3, 4]) {
    const dit = voix(a === 3 && b === 3 ? [2, 3] : [a, b]); // 3e + 3e ton se dit 2e + 3e
    assert.ok(analyseTones(dit, R, [a, b]).ok, `${a}+${b}`);
    if (a !== b) assert.ok(!analyseTones(dit, R, [b, a]).ok, `${a}+${b} dit, ${b}+${a} attendu`);
  }
  assert.equal(analyseTones(new Float32Array(R), R, [1]).reason, 'silence');
});

await test('cours par niveau : pinyin, exercices, voix et traductions de chaque phrase', async () => {
  const fs = await import('node:fs'), { GRAMMAIRE, DIALOGUES_HSK } = await import('../js/cours.js'), { segment } = await import('../js/pinyin.js'), { HAS_VOIX, HAS_AUDIO } = await import('../js/audio-index.js');
  const pts = Object.values(GRAMMAIRE).flat(), textes = [], han = t => [...t].filter(c => /\p{Script=Han}/u.test(c)).join('');
  const phrases = [...pts.flatMap(g => g.ex), ...DIALOGUES_HSK.flatMap(d => d.lines)];
  assert.ok(pts.length >= 60 && DIALOGUES_HSK.length === 12);
  for (const [h, py, fr] of phrases) {
    assert.equal(segment(h, py).map(w => w.hz).join(''), han(h), `pinyin de ${h}`);
    assert.ok(HAS_VOIX.has(h) || HAS_AUDIO.has(h), `voix de ${h}`);
    textes.push(fr);
  }
  for (const g of pts) {
    const [i, trou, mots] = g.trou, [k, faux] = g.faux;
    assert.equal(trou.replaceAll('＿', mots[0][0]), g.ex[i][0], g.title);
    assert.equal(new Set(mots.map(m => m[0])).size, 3); assert.ok(faux && faux !== g.ex[k][0], g.title);
    textes.push(g.title, g.text);
  }
  for (const d of DIALOGUES_HSK) { assert.ok(d.lines.length >= 10); textes.push(d.title, ...d.quiz.flatMap(([q, bon, mauvais]) => { assert.equal(new Set([bon, ...mauvais]).size, 3); return [q, bon, ...mauvais]; })); }
  for (const l of ['en', 'es', 'de']) { const dico = (await import(`../js/i18n/${l}-cours.js`)).default; assert.deepEqual(textes.filter(t => !dico[t]), [], l); }
});

await test('chaque mascotte a son cri', async () => {
  const fx = (await import('node:fs')).readFileSync('js/fx.js', 'utf8');
  const { ANIMAUX } = await import('../js/tresors.js');
  for (const id of ['bao', ...ANIMAUX.map(a => a.id)]) assert.ok(fx.includes(`'cri-${id}'()`), id);
});

await test('chaque musique a sa partition, et chaque voix dure exactement la boucle', async () => {
  const { COMPOSE, fautes } = await import('../js/musiques.js'), { MUSIQUES } = await import('../js/game.js');
  assert.deepEqual(MUSIQUES.map(m => m.id).filter(id => !COMPOSE[id]), []);
  assert.deepEqual(fautes(), []);
});

await test('récits en mouvement : chaque scène a son image, et au plus 6 déformations', async () => {
  const { existsSync, readFileSync } = await import('node:fs'), code = readFileSync('js/recits-vifs.js', 'utf8'), ids = [...code.matchAll(/^  (\w+): \[\[(.*)$/gm)];
  assert.ok(ids.length > 40);
  for (const [, id, l] of ids) { assert.ok(existsSync(`art/recits/${id}.webp`), id); assert.ok((l.split(']],')[0].match(/(onde|tour|souffle|flotte)\(/g) || []).length <= 6, id); }
});

await test('séance du jour : mots à revoir, oreille, erreurs, suite du parcours, sans mot demandé deux fois à l’échauffement', async () => {
  const { serieActions } = await import('../js/views/serie.js'), { state } = await import('../js/core.js'), { WORDS } = await import('../js/data.js'), serie = await import('../js/serie.js');
  store.completeLesson('tons'); serie.markBrevetTried(serie.unitOf('tons'));
  const mots = serie.unitWords(serie.unitOf('saluer')).slice(0, 5); mots.forEach(w => store.addToReview(w)); serie.noteError(mots[0].id);
  serieActions['seance-start']();
  const q = state.run.questions, etapes = [...new Set(q.map(x => x.etape))], echauffement = q.filter(x => x.etape === 'Échauffement').map(x => x.word.id);
  assert.deepEqual(etapes.slice(0, 4), ['Échauffement', 'L’oreille', 'Nouveauté', 'Mes erreurs']);
  assert.deepEqual(echauffement.sort(), mots.slice(1).map(w => w.id).sort());
  assert.deepEqual(state.run.serie.neuf, { unit: 'saluer', part: 0 });
  assert.ok(q.length >= 18 && q.length <= 45, String(q.length));
  assert.ok(q.every(x => !x.options || x.options.length >= 2) && WORDS.length > 100);
  // Deux tons confondus (2 et 3) : la séance les oppose ; une fois bien reconnus, elle revient à l'oreille
  assert.equal(store.toneMixup(), null);
  store.countTone(3, 2); store.countTone(2, 3); store.countTone(1, 1);
  assert.deepEqual([store.toneMixup().a, store.toneMixup().b], [2, 3]);
  state.run = null; serie.clearRun(); serieActions['seance-start']();
  const tons = state.run.questions.filter(x => x.etape === 'Les tons que vous confondez'), ton = o => o.py.replace(/[^1-5]/g, '');
  assert.equal(tons.length, 4);
  assert.ok(tons.every(x => (x.options ? x.options.map(ton).sort().join('') === '23' : [2, 3].includes(x.tone))));
  for (let i = 0; i < 12; i++) store.countTone(2 + (i % 2), 2 + (i % 2));
  assert.equal(store.toneMixup(), null);
});

await test('ouverture progressive : tout reste ouvert à qui avait déjà commencé, le reste s’ouvre au fil des unités', async () => {
  const { ouvert, seuilDe } = await import('../js/ouvertures.js'), { GAMES, MORE } = await import('../js/views/jeux.js'), { unitsDone } = await import('../js/serie.js');
  assert.equal(JSON.parse(localStorage.getItem('zhongwen_toutOuvert')), true); // des réponses étaient déjà enregistrées
  assert.ok(ouvert('village') && GAMES.every(g => ouvert(g.id)));
  put('toutOuvert', false);
  for (const g of [...GAMES, ...MORE, { id: 'village' }]) assert.equal(ouvert(g.id), seuilDe(g.id) <= unitsDone(), g.id);
  assert.ok(!ouvert('village') && ouvert('paires') && ouvert('course'));
  put('toutOuvert', true);
});

await test('parler en même temps : deux à cinq phrases par dialogue, d’une seule voix ; en rythme, en retard, trop lent ou simple écho', async () => {
  const { phrasesDe, rythme } = await import('../js/views/ensemble.js'), { calage } = await import('../js/tons-voix.js'), { DIALOGUES } = await import('../js/data.js'), { hasRecording } = await import('../js/core.js');
  const { cours } = await import('../js/views/cours.js'); while (!cours()) await new Promise(r => setTimeout(r, 5));
  for (const id of [...Object.keys(DIALOGUES), ...cours().DIALOGUES_HSK.map(d => d.id)]) {
    const L = phrasesDe(id);
    assert.ok(L.length >= 2 && L.length <= 5, `${id} : ${L.length} phrases`); assert.equal(new Set(L.map(l => l[1])).size, 1, id);
    for (const [, , [h]] of L) assert.ok(hasRecording(h), h);
  }
  // Une voix de 4 syllabes de 0,2 s ; g : la hauteur, d : la seconde où elle commence, k : sa lenteur
  const voix = (g, d = 0, k = 1) => { const a = Math.round(d * 100), v = [...Array(a).fill(0), ...Array.from({ length: Math.round(80 * k) }, (_, i) => g + 20 * Math.sin(i / k / 9))]; return { v, segs: [0, 1, 2, 3].map(n => [a + Math.round(n * 20 * k), a + Math.round((n + 1) * 20 * k) - 1]) }; };
  const m = voix(200), bon = calage(voix(130, 1.3), m, 1, 1), vite = calage(voix(130, 1.2, 0.8), m, 1.25, 1);
  assert.ok(Math.abs(bon.retard - 0.3) < 0.02 && !bon.echo && !rythme(bon), JSON.stringify(bon));
  assert.ok(Math.abs(vite.duree - 1) < 0.05 && !rythme(vite), JSON.stringify(vite));
  assert.ok(calage(voix(200, 1.1), m, 1, 1).echo, 'la voix du téléphone seule');
  assert.equal(new Set([[1.9, 1], [1.2, 1.6], [1.2, 0.6], [0.4, 1]].map(([d, k]) => rythme(calage(voix(130, d, k), m, 1, 1))).filter(Boolean)).size, 4);
  assert.equal(calage({ v: [], segs: [] }, m, 1, 1), null);
});

await test('écouter sans lire : trois questions par dialogue, une seule bonne réponse, jamais la même deux fois', async () => {
  const { questionsDe } = await import('../js/views/ecouter.js'), { DIALOGUES } = await import('../js/data.js'), { DIALOGUES_HSK } = await import('../js/cours.js'), { OU } = await import('../js/theatre.js');
  for (const id of Object.keys(DIALOGUES)) for (let tour = 0; tour < 8; tour++) {
    const Q = questionsDe(id), dites = DIALOGUES[id].lines.map(l => l[3]);
    assert.equal(Q.length, 3, id); assert.equal(new Set(Q.map(q => q[0])).size, 3, id);
    for (const [q, bon, faux] of Q) assert.ok(bon && faux.length === 2 && new Set([bon, ...faux]).size === 3 && dites.includes(bon), `${id} : ${q} ${bon} ${faux}`);
    assert.ok(Q[0][2].every(f => !dites.includes(f)), id);
  }
  for (const d of DIALOGUES_HSK) assert.equal(d.quiz.length, 3, d.id);
  for (const id of [...Object.keys(DIALOGUES), ...DIALOGUES_HSK.map(d => d.id)]) assert.ok(OU[id], `${id} n’a pas de décor`);
});

await test('lire un texte : découpé en mots, rien de perdu, 不 et 一 au bon ton', async () => {
  const { decoupe } = await import('../js/decoupe.js');
  const mots = t => decoupe(t).map(l => l.map(m => m.t));
  assert.deepEqual(mots('研究生命的起源。明天见！'), [['研究', '生命', '的', '起源', '。'], ['明天见', '！']]);
  assert.deepEqual(mots('麻婆豆腐 22元\n請勿吸烟'), [['麻婆豆腐', ' 22', '元'], ['請勿', '吸烟']]);
  const py = t => decoupe(t)[0].map(m => m.w?.py).join('|');
  assert.equal(py('不去'), 'bu2|qu4');
  assert.equal(py('一碗'), 'yi4|wan3');
  assert.equal(mots('他说：“好！”\n\n<b>我</b>').flat().join(''), '他说：“好！”<b>我</b>');
  assert.deepEqual(decoupe('   \n'), []);
});

await test('mes propres mots : liste collée ou reçue bien lue, sans faux pinyin ni HTML', async () => {
  const { lireListe, versCode, duLien } = await import('../js/liste-texte.js'), { motPerso } = await import('../js/perso.js'), { pinyinSaisi } = await import('../js/pinyin.js');
  for (const [t, h, p] of [['wáng lì', '王丽', 'wang2 li4'], ['Wánglì', '王丽', 'wang2 li4'], ['wang2 li4', '王丽', 'wang2 li4'], ['nǚ’ér', '女儿', 'nü3 er2'], ['huār', '花儿', 'huar1'], ['xī’ān', '西安', 'xi1 an1'], ['wáng', '王丽', null], ['<b>', '王丽', null]]) assert.equal(pinyinSaisi(t, h), p, t);
  const r = lireListe('1. 你好 (nǐ hǎo) : bonjour\n王丽 wáng lì - prénom de la prof\n夏天\tété\n年假 : congés payés\n學習\n张伟\n谢谢、再见\n我是法国人！');
  assert.deepEqual(r.mots.map(w => w.hanzi), ['你好', '夏天', '学习', '谢谢', '再见', '我', '是', '法国人']);
  assert.deepEqual(r.neufs, [{ hanzi: '王丽', py: 'wang2 li4', fr: 'prénom de la prof' }, { hanzi: '年假', py: 'nian2 jia3', fr: 'congés payés' }]);
  assert.deepEqual(r.incomplets, ['张伟']);
  const envoi = versCode('Mardi é', [...r.mots, ...r.neufs.map(m => ({ ...m, theme: 'perso' }))]), recu = lireListe(`Ma liste : https://exemple.fr/?liste=${envoi}`);
  assert.deepEqual([recu.nom, recu.mots.length, recu.neufs], ['Mardi é', 8, r.neufs]);
  assert.equal(duLien('abc'), null);
  assert.ok(!/[<>&"`']/.test(motPerso('王丽', 'wáng lì', `l'amie <img src=x onerror="a">`).fr));
  assert.equal(motPerso('<b>', 'wáng', 'x'), null);
});

await test('discuter avec Bao : chaque exemple est compris, les fautes sont repérées sans fausse alerte', async () => {
  const { SUJETS, comprend, reponseDe, pasCompris, corrige } = await import('../js/causer.js');
  const { pinyinText } = await import('../js/pinyin.js');
  for (const s of SUJETS) for (const q of s.questions) {
    assert.ok(comprend(q.ex[0], q), q.ex[0]);
    if (!/\d/.test(q.mots)) assert.ok(comprend(pinyinText(q.ex[1]), q), pinyinText(q.ex[1]));
    assert.equal(corrige(q.ex[0]), null, q.ex[0]);
    assert.ok(!comprend('Bonjour', q), q.q[0]);
  }
  const cuisine = SUJETS.find(s => s.id === 'manger').questions[2];
  assert.deepEqual(reponseDe('我不会', cuisine), reponseDe('wo bu hui', cuisine));
  assert.notEqual(reponseDe('我不会', cuisine), cuisine.moi);
  assert.equal(reponseDe('会，不过做得不好', cuisine), cuisine.moi);
  assert.ok(pasCompris('我听不懂'));
  for (const [faux, bon] of [['我是很高兴', '我很高兴'], ['我不有狗', '我没有狗'], ['二个人', '两个人'], ['我法国人', '我是法国人'], ['我有一姐姐', '我有一个姐姐']]) assert.equal(corrige(faux).zh, bon);
  for (const juste of ['十二个', '周二天气很好', '真是太好了', '他是很好的老师', '我有一个姐姐']) assert.equal(corrige(juste), null, juste);
});

await test('les jumeaux : presque chaque caractère a un mot simple à compléter', async () => {
  const { JUMEAUX } = await import('../js/jumeaux.js'), { WORDS } = await import('../js/data.js');
  for (const [cs] of JUMEAUX) assert.ok([...cs].some(c => WORDS.some(w => w.hanzi.includes(c) && [...w.hanzi].length <= 3)), cs);
});

await test('mots de mesure : chaque nom a le sien, son pinyin tombe juste, et assez de mauvaises réponses', async () => {
  const { MESURES, mesureDe, piegesDe } = await import('../js/mesure.js'), { WORDS } = await import('../js/data.js'), { tonesOf } = await import('../js/pinyin.js');
  const de = h => WORDS.find(w => w.hanzi === h), noms = MESURES.flatMap(m => m[3].split(' '));
  assert.equal(new Set(noms).size, noms.length);
  for (const n of noms) {
    const w = de(n), m = mesureDe(w);
    assert.equal(tonesOf(m.zhPy).length, [...m.zh].length, m.zh);
    assert.ok(piegesDe(w).length >= 3 && !piegesDe(w).includes(m.c) && !piegesDe(w).includes('个'), n);
  }
  assert.deepEqual([mesureDe(de('书')).zhPy, mesureDe(de('朋友')).zhPy], ['yi4|ben3|shu1', 'yi2|ge5|peng2 you5']);
  assert.ok(!piegesDe(de('狗')).includes('条'));
  assert.equal(mesureDe(de('漂亮')), null);
});

await test('villes en mouvement : les calques suivent les dessins (sinon : node tools/build-villes.js)', async () => {
  const { VILLES_DESSINS } = await import('../js/villes-encre.js'), { CALQUES } = await import('../js/villes-calques.js'), { existsSync, readFileSync } = await import('node:fs');
  const moteur = readFileSync('js/villes-vives.js', 'utf8');
  for (const [id, f] of Object.entries(VILLES_DESSINS)) {
    const L = CALQUES[id].L, vifs = [...f().matchAll(/data-vif="(\w+)"/g)].map(m => m[1]);
    assert.deepEqual(L.map(l => l[0]).filter(n => n !== 'fond'), vifs, id);
    for (const n of new Set(L.map(l => l[0]))) assert.match(moteur, new RegExp(`^  ${n}\\(S`, 'm'), n);
    for (const n of ['c', ...L.filter(l => l[0] === 'fond').map((_, i) => i), ...(L.some(l => l[3]) ? ['p'] : [])]) assert.ok(existsSync(`art/villes/vif/${id}-${n}.webp`), `${id}-${n}`);
  }
});

await test('série HSK 3 à 6 : 15 mots par unité, deux phrases par partie, pinyin et voix de chaque réplique', async () => {
  const { LESSONS, ROUTE, DIALOGUES, THEMES } = await import('../js/data.js'), { unitWords, partSentences } = await import('../js/serie.js');
  const { HAS_VOIX } = await import('../js/audio-index.js'), { CITIES } = await import('../js/views/carte.js');
  assert.deepEqual(ROUTE.map(l => l.id), CITIES.map(c => c[0])); // une ville par unité de la route
  // Chaque liste HSK 4 à 6 est rattachée à une unité : ses mots arrivent ensuite dans les révisions
  assert.deepEqual(LESSONS.filter(l => l.hsk > 3).flatMap(l => [l.theme, ...(l.plus || [])]).sort(), THEMES.map(t => t.id).filter(id => /^h[456]-/.test(id)).sort());
  for (const u of LESSONS.filter(l => l.hsk)) {
    assert.equal(new Set(unitWords(u).map(w => w.id)).size, 15, u.id);
    partSentences(u).forEach((p, i) => assert.ok(p.phrase && p.ordre, `${u.id}, partie ${i + 1}`));
    for (const [, h, py] of DIALOGUES[u.dialogue].lines) {
      assert.equal((py.match(/[a-z]+[1-5]/gi) || []).join(' ').replace(/(?<=[a-z]{2})r([1-5])/g, '$1 er').split(' ').length, h.match(/\p{Script=Han}/gu).length, h);
      assert.ok(HAS_VOIX.has(h), h);
    }
  }
});

await test('grand rouleau : chaque unité a son paysage', async () => {
  const fs = await import('node:fs'), { ETAPES } = await import('../js/serie.js'), { tronconArt } = await import('../js/views/serie.js');
  for (const u of ETAPES.flat()) assert.ok(fs.existsSync(new URL('../' + tronconArt(u), import.meta.url)), u.id);
});

await test('vrais instruments : chaque fichier est là et gardé hors ligne', async () => {
  const fs = await import('node:fs'), lis = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  const noms = [...lis('js/musiques.js').matchAll(/^  (\w+): \[\d/gm)].map(m => `ins/${m[1]}`).concat('juste', 'faux', 'piece', 'onglet');
  assert.ok(noms.length === 20, noms.length);
  for (const n of noms) assert.ok(fs.existsSync(new URL(`../sons/${n}.mp3`, import.meta.url)) && lis('tools/versions.js').includes(`./sons/${n}.mp3`), n);
});

await test('dialogues vivants : chaque voix a son fichier et sa réplique, chaque scène son décor', async () => {
  const fs = await import('node:fs'), { OU, textesDits, afficheHTML } = await import('../js/theatre.js');
  const { HAS_VOIX } = await import('../js/audio-index.js'), { DIALOGUES } = await import('../js/data.js'), { SCENES } = await import('../js/scenes.js'), { DIALOGUES_HSK } = await import('../js/cours.js'), { phrase } = await import('../js/ombres.js');
  const la = f => fs.existsSync(new URL('../' + f, import.meta.url)), code = fs.readFileSync(new URL('../js/theatre.js', import.meta.url), 'utf8'), devant = code.match(/DEVANT = new Set\('([^']+)'/)[1].split(' ');
  const voix = [...HAS_VOIX].filter(t => t.includes('@')), dites = Object.keys(DIALOGUES).flatMap(textesDits), pnj = SCENES.flatMap(s => Object.values(s.nodes).flatMap(n => [n.say, ...(n.choices || []).map(c => c.reply)].filter(Boolean).map(l => l[0])));
  assert.ok(voix.length > 100);
  for (const t of voix) { assert.ok(la(`voix/${t}.mp3`), t); assert.ok(dites.includes(t) || pnj.includes(t.split('@')[1]) || phrase(t.split('@')[1]), `${t} : plus jamais dit`); }
  const lieux = [...SCENES.map(s => s.id), ...Object.keys(DIALOGUES).map(id => OU[id]), ...DIALOGUES_HSK.map(d => OU[d.id])];
  assert.ok(lieux.every(Boolean), 'un dialogue sans décor');
  for (const l of new Set(lieux)) assert.ok(la(`art/decors/${l}.webp`) && devant.includes(l) === la(`art/decors/${l}-devant.webp`), l);
  assert.match(afficheHTML('metro'), /scene-voir/);
});

await test('téléchargement du voyage : le poids annoncé est le vrai (à 10 % près)', async () => {
  const fs = await import('node:fs'), dir = new URL('../', import.meta.url);
  const mo = ['audio', 'voix', 'strokes'].reduce((t, d) => t + fs.readdirSync(new URL(d, dir)).reduce((n, f) => n + fs.statSync(new URL(`${d}/${encodeURIComponent(f)}`, dir)).size, 0), 0) / 1e6;
  const dit = Number(fs.readFileSync(new URL('js/views/voyage.js', dir), 'utf8').match(/environ (\d+) Mo/)[1]);
  assert.ok(Math.abs(dit - mo) < mo * 0.1, `${dit} annoncés, ${Math.round(mo)} réels`);
});

await test('séance du jour : deux sur trois finissent par un dialogue d’une unité terminée, le moins réussi', async () => {
  const { serieActions } = await import('../js/views/serie.js'), { state } = await import('../js/core.js'), serie = await import('../js/serie.js');
  store.completeLesson('saluer'); store.completeLesson('presenter');
  put('ecoutes', { presenter: 3, saluer: 1 });
  const scene = n => { state.run = null; serie.clearRun(); put('seance', { d: store.today(), n }); serieActions['seance-start'](); return state.run.questions.filter((q, i, L) => q.mode === 'scene' && i === L.length - 1).map(q => q.id); };
  const vues = [0, 1, 2].flatMap(scene); // sans micro ici : toujours l'écoute
  assert.equal(vues.length, 2);
  assert.ok(vues.every(id => id !== 'presenter' && serie.UNITS.some(u => u.dialogue === id && store.isLessonDone(u.id))), String(vues));
  put('seance', {}); state.run = null; serie.clearRun();
});

console.log(failed ? `${failed} test(s) en échec` : 'Tous les tests passent.');
process.exit(failed ? 1 : 0);
