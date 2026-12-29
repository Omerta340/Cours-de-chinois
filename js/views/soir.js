// Le mode du soir : lumière basse, pluie douce, trois mots dits lentement. Rien à répondre, et le son s'éteint tout seul, même écran verrouillé.
import { esc, icon, hz, pinyinHTML, speakAll, load, save } from '../core.js';
import { WORDS } from '../data.js';
import { isSeen, reviewQueue } from '../store.js';
import { musiqueCheck } from '../musique.js';
import '../paysages.js'; // déclare <paysage-vif>
import { tx } from '../i18n.js';

const DUREES = [5, 10, 20], SR = 12000, NUIT = ['晚安', 'wan3 an1', tx('bonne nuit')];
let minutes = load('soir', 10), son = null, url = '';

// Trois mots déjà vus, les plus difficiles d'abord ; au tout début, les premiers du cours
export const motsDuSoir = () => [...new Set([...reviewQueue().filter(isSeen), ...WORDS.filter(isSeen), ...WORDS])].slice(0, 3);
// La pluie : un bruit adouci, des gouttes, et une fin en fondu. Un vrai fichier son, car l'iPhone coupe le reste écran verrouillé et ignore le volume.
export function pluie(min) {
  const n = min * 60 * SR, B = SR * 16, X = SR, base = new Float32Array(B + X), v = new Int16Array(n);
  let a = 0, b = 0, c = 0;
  for (let k = 0; k < base.length; k++) { a += (Math.random() * 2 - 1 - a) * 0.5; b += (a - b) * 0.34; c += (b - c) * 0.12; base[k] = b - 0.8 * c; }
  for (let i = 0; i < 150; i++) { const p = Math.floor(Math.random() * B), w = (700 + 1100 * Math.random()) * 2 * Math.PI / SR, g = 0.05 + 0.12 * Math.random() ** 3; for (let k = 0; k < 500 && p + k < base.length; k++) base[p + k] += g * Math.sin(w * k * (1 + k / 4000)) * Math.exp(-k / 90); }
  for (let k = 0; k < X; k++) { const g = k / X; base[k] = base[k] * Math.sqrt(g) + base[B + k] * Math.sqrt(1 - g); } // la boucle se referme sans couture
  const debut = n * 0.6;
  for (let k = 0; k < n; k += 256) { // le volume, par petits blocs : naissance, houle, fondu de fin
    const g = 9000 * Math.min(1, k / (4 * SR)) * (k > debut ? ((n - k) / (n - debut)) ** 1.6 : 1) * (0.88 + 0.12 * Math.sin(k / SR / 5));
    for (let i = k, z = Math.min(n, k + 256), q = k % B; i < z; i++) { v[i] = base[q] * g; if (++q === B) q = 0; }
  }
  return new Blob([new Uint32Array([0x46464952, n * 2 + 36, 0x45564157, 0x20746d66, 16, 0x10001, SR, SR * 2, 0x100002, 0x61746164, n * 2]), v], { type: 'audio/wav' });
}

export function viewSoir() {
  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="outil-quit" aria-label="${tx('Retour')}">${icon('back')}</button><div><h2>${tx('Le mode du soir')}</h2></div>
    </div>
    <div class="po-scene"><img src="art/poemes/lune.webp" alt="" width="1014" height="780"><paysage-vif data-id="soir"></paysage-vif></div>
    <p class="soir-txt">${tx('Lumière basse, pluie douce, et trois mots à revoir, dits lentement. Il n’y a rien à répondre : le son s’éteint tout seul.')}</p>
    <div class="subnav"><div class="seg" role="group" aria-label="${tx('Durée de la pluie')}">${DUREES.map(d => `<button class="${d === minutes ? 'on' : ''}" data-act="soir-duree" data-n="${d}">${tx('{n} min', { n: d })}</button>`).join('')}</div></div>
    <button class="btn wide" data-act="soir-va">${icon('play')} ${tx('Commencer')}</button>`;
}
const motHTML = ([h, py, fr], pas) => `<span class="hz">${hz(h, py)}</span><p>${pinyinHTML(py)}</p><p class="soir-sens">${esc(fr)}</p><small>${pas}</small>`;

function ferme() {
  speakAll([]); if (son) { son.onpause = son.onended = null; son.pause(); son = null; URL.revokeObjectURL(url); }
  document.querySelector('.soir')?.remove(); musiqueCheck();
}
export const soirActions = {
  'soir-duree'(el) { minutes = Number(el.dataset.n); save('soir', minutes); for (const b of el.parentNode.children) b.classList.toggle('on', b === el); },
  'soir-stop': ferme,
  'soir-va'() {
    if (document.querySelector('.soir')) return;
    const L = motsDuSoir(), s = document.createElement('div'); s.className = 'soir'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', tx('Le mode du soir'));
    s.innerHTML = `<div class="po-scene"><img src="art/poemes/lune.webp" alt=""><paysage-vif data-id="soir"></paysage-vif></div><div class="soir-mot" aria-live="polite"></div><button class="btn ghost" data-act="soir-stop">${tx('Arrêter')}</button>`;
    document.body.append(s); musiqueCheck();
    const M = s.querySelector('.soir-mot'), montre = (m, pas) => { M.innerHTML = motHTML(m, pas); };
    son = new Audio(url = URL.createObjectURL(pluie(minutes))); son.play().catch(() => {});
    son.onpause = () => { if (son && !son.ended) son.play().catch(() => {}); }; // la voix qui commence peut couper la pluie
    son.onended = () => { M.innerHTML = ''; s.classList.add('noir'); };
    speakAll([...L.flatMap(w => [w.hanzi, w.hanzi, w.hanzi]), NUIT[0]], i => {
      if (i < 0) { s.classList.add('dort'); return; }
      if (i === 9) montre(NUIT, ''); else if (i % 3 === 0) montre([L[i / 3].hanzi, L[i / 3].py, L[i / 3].fr], `${i / 3 + 1} / 3`);
    }, { gap: () => 4500, fond: true, vitesse: 0.78 });
  },
};
