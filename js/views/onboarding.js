// Premier lancement : quatre écrans pour découvrir l'app, puis directement l'unité 1 (ou le test de placement).
import { $, icon, hz, load, save, contourSVG, pinyinHTML, state, rerender, art } from '../core.js';
import { TONES } from '../data.js';
import { AVATARS, ownsAvatar, avatarHTML, register, profile } from '../game.js';
import { serieActions } from './serie.js';
import { tx } from '../i18n.js';

let step = 0;
let avatar = 'panda';

export function isNewUser() {
  if (load('onboarded', false)) return false;
  const used = ['progress', 'game', 'lessons', 'activity'].some(k => {
    try { return !!localStorage.getItem('zhongwen_' + k); } catch { return false; }
  });
  if (used) { save('onboarded', true); return false; }
  return true;
}

const STEPS = [
  () => `
    <img class="ob-logo" src="icons/logo.svg" alt="">
    <h2>${tx('Bienvenue !')} <span class="hz">${hz('欢迎')}</span></h2>
    <p>${tx('Apprenez le mandarin pas à pas, depuis le français.')}</p>
    <ul class="ob-list">
      <li><span>${art('casque')}</span> ${tx('Des mots prononcés par de vrais Chinois')}</li>
      <li><span>${art('ecrire')}</span> ${tx('Les caractères expliqués et tracés au doigt')}</li>
      <li><span>${art('lanterne')}</span> ${tx('Un jeu pour progresser chaque jour')}</li>
    </ul>`,
  () => `
    <h2>${tx('Une langue qui chante')}</h2>
    <p>${tx('En chinois, la mélodie de la voix change le sens. Chaque ton a sa couleur dans l’app.')}</p>
    <div class="ob-tones">${TONES.slice(0, 4).map(t => `
      <button class="ob-tone t${t.n}" data-act="say" data-say="${t.say}">
        ${contourSVG(t.contour, t.n)}<span>${pinyinHTML(t.py)}</span><small>${t.fr}</small>
      </button>`).join('')}</div>
    <p class="small muted">${tx('Touchez pour écouter.')}</p>`,
  () => `
    <h2>${tx('Quelques minutes par jour')}</h2>
    <ol class="ob-steps">
      <li><b>${tx('Une partie de la série')}</b><span>${tx('Quelques minutes d’exercices mélangés : écouter, lire, tracer, parler.')}</span></li>
      <li><b>${tx('Les révisions du jour')}</b><span>${tx('L’app vous redonne les mots au bon moment.')}</span></li>
      <li><b>${tx('Des grades impériaux')}</b><span>${tx('De candidat à Grand Secrétaire !')}</span></li>
    </ol>`,
  () => `
    <h2>${tx('Votre nom de lettré')}</h2>
    <p>${tx('Pour le registre impérial. Il reste sur votre téléphone, sauf si vous utilisez les amis.')}</p>
    <input class="text-input" id="ob-name" type="text" maxlength="24" placeholder="${tx('Votre pseudo')}" autocomplete="nickname">
    <div class="register-avatars ob-avatars">${AVATARS.filter(a => ownsAvatar(a.id)).map(a => `
      <button class="reg-av ${a.id === avatar ? 'on' : ''}" data-act="ob-avatar" data-id="${a.id}" aria-label="${a.fr}">${avatarHTML(a.id)}</button>`).join('')}
    </div>`,
];

function html() {
  const last = step === STEPS.length - 1;
  return `
    <div class="ob-card">
      <div class="ob-body">${STEPS[step]()}</div>
      <div class="ob-dots">${STEPS.map((_, i) => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>
      <div class="ob-actions">
        ${step ? `<button class="btn ghost" data-act="ob-prev">${tx('Retour')}</button>` : `<button class="btn ghost" data-act="ob-skip">${tx('Passer')}</button>`}
        <button class="btn" data-act="${last ? 'ob-start' : 'ob-next'}">${last ? `${icon('play')} ${tx('Commencer l’unité 1')}` : tx('Suivant')}</button>
      </div>
      ${last ? `<button class="link ob-placement" data-act="ob-placement">${tx('Je connais déjà un peu le chinois : test de placement (2 min)')}</button>` : ''}
    </div>`;
}

function show() {
  let el = $('#onboard');
  if (!el) {
    el = document.createElement('div');
    el.id = 'onboard';
    el.className = 'onboard';
    document.body.appendChild(el);
  }
  el.innerHTML = html();
}

function close() {
  save('onboarded', true);
  $('#onboard')?.remove();
}

export function startOnboarding() { if (isNewUser()) show(); }

export const onboardingActions = {
  'ob-next'() { step++; show(); },
  'ob-prev'() { step--; show(); },
  'ob-skip'() { close(); rerender(); },
  'ob-avatar'(el) {
    avatar = el.dataset.id;
    document.querySelectorAll('.ob-avatars .reg-av').forEach(b => b.classList.toggle('on', b === el));
  },
  'ob-start'() {
    const name = $('#ob-name')?.value.trim();
    if (name && !profile()) register(name, avatar);
    close();
    // Directement la première partie de la série
    serieActions['part-start']({ dataset: { id: 'tons', p: '0' } });
  },
  'ob-placement'() {
    const name = $('#ob-name')?.value.trim();
    if (name && !profile()) register(name, avatar);
    close();
    serieActions['serie-placement']();
  },
};

