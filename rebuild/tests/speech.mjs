// Tests du choix de voix : node tests/speech.mjs (depuis rebuild/). Fausse synthèse vocale, pas de vrai navigateur.
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
const toasts = [];
const el = { classList: { add() {}, remove() {} }, set textContent(t) { toasts.push(t); } };
globalThis.document = { documentElement: { classList: { toggle() {} }, dataset: {}, style: { setProperty() {} } }, querySelector: () => el };
globalThis.window = globalThis;
globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
// Faux lecteur audio : garde le dernier fichier demandé
const joues = [];
globalThis.Audio = class { constructor() { this.muted = false; } pause() { this.paused = true; } play() { this.paused = false; joues.push({ src: this.src, rate: this.playbackRate, muted: this.muted }); return Promise.resolve(); } };
const gestes = [];
globalThis.addEventListener = (e, f) => gestes.push(e);
globalThis.removeEventListener = () => {};

const v = (name, lang) => ({ name, lang, voiceURI: name });
const VOIX = [v('Thomas', 'fr-FR'), v('Sinji', 'zh-HK'), v('Ting-Ting', 'zh-CN'), v('Lili (Premium)', 'zh-CN'), v('Meijia', 'zh-TW'), v('Cantonese', 'yue-HK')];
function fakeSynth(voices) {
  const listeners = {}, said = [];
  return { voices, said, getVoices() { return this.voices; }, cancel() {}, speak(u) { said.push(u); },
    addEventListener(e, f) { listeners[e] = f; }, emit(e) { listeners[e]?.(); } };
}

// Des voix chinoises : la plus naturelle d'abord, ni cantonais ni autres langues
globalThis.speechSynthesis = fakeSynth(VOIX);
const A = await import('../js/speech.js?a');
assert.deepEqual(A.chineseVoices().map(x => x.name), ['Lili (Premium)', 'Ting-Ting', 'Meijia']);
assert.equal(A.currentVoice().name, 'Lili (Premium)'); // une voix zh est sélectionnée

// Choix de l'utilisateur : gardé dans les réglages et appliqué
A.setVoice('Meijia');
assert.equal(A.currentVoice().name, 'Meijia');
assert.equal(JSON.parse(mem.get('zhongwen_settings')).voice, 'Meijia');
A.setVoice('voix-disparue'); // voix qui n'existe plus : retour à la meilleure
assert.equal(A.currentVoice().name, 'Lili (Premium)');

// Lecture : langue zh-CN, voix choisie, vitesse des réglages
A.speakDevice('你好');
const u = speechSynthesis.said[0];
assert.deepEqual([u.text, u.lang, u.voice.name, u.rate], ['你好', 'zh-CN', 'Lili (Premium)', 0.75]);
A.speakDevice('你好', 0.5);
assert.equal(speechSynthesis.said[1].rate, 0.5);

// Enregistrement d'un locuteur natif : le fichier du dossier audio/ est lu, la synthèse reste muette
assert.ok(gestes.includes('pointerdown')); // déblocage du son sur iOS au premier toucher
assert.ok(A.hasRecording('谢谢') && A.hasRecording(' 谢谢 '));
assert.ok(!A.hasRecording('你好吗，我很好')); // pas d'enregistrement : voix de l'appareil
speechSynthesis.said.length = 0; joues.length = 0;
A.speak('谢谢');
assert.deepEqual(joues[0], { src: 'audio/' + encodeURIComponent('谢谢') + '.mp3', rate: 1, muted: false }); // 0,75 = vitesse normale
assert.equal(speechSynthesis.said.length, 0);
A.speak('谢谢', 0.5); // « lentement »

assert.equal(joues[1].rate, 0.7); // « lentement » : au plus 70 % de la vitesse normale
A.speak('你好吗，我很好');
assert.equal(joues.length, 2);
assert.equal(speechSynthesis.said[0].text, '你好吗，我很好');
{
  const { settings } = await import('../js/core.js');
  settings.human = false; // réglage « voix humaine » coupé : la voix de l'appareil lit tout
  A.speak('谢谢');
  assert.equal(joues.length, 2);
  assert.equal(speechSynthesis.said.at(-1).text, '谢谢');
  settings.human = true;
}

// Les voix arrivent après le chargement (événement voiceschanged)
mem.clear();
globalThis.speechSynthesis = fakeSynth([]);
const B = await import('../js/speech.js?b');
assert.equal(B.currentVoice(), null);
speechSynthesis.voices = VOIX; speechSynthesis.emit('voiceschanged');
assert.equal(B.currentVoice().name, 'Lili (Premium)');

// Aucune voix chinoise : pas de plantage, un message une seule fois, lecture quand même
mem.clear(); toasts.length = 0;
globalThis.speechSynthesis = fakeSynth([VOIX[0]]);
const C = await import('../js/speech.js?c');
assert.equal(C.currentVoice(), null);
C.speakDevice('你好'); C.speakDevice('你好');
assert.equal(toasts.length, 1);
assert.match(toasts[0], /voix chinoise/);
assert.equal(speechSynthesis.said.length, 2);

// Pas de synthèse vocale du tout : liste vide et message, sans plantage
delete globalThis.speechSynthesis;
toasts.length = 0;
const D = await import('../js/speech.js?d');
assert.deepEqual(D.chineseVoices(), []);
D.speakDevice('你好');
assert.match(toasts[0], /synthèse vocale/);

console.log('speech : OK');
