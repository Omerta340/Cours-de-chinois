import { CHAR_TYPES, RADICALS, GRAMMAR } from '../data.js';
import { esc, sayBtn, hz, showHz, pinyinHTML, pinyinText, state, rerender, save } from '../core.js';
import { viewPinceau } from './pinceau.js';
import { tx } from '../i18n.js';

export function viewLogique() {
  const secs = [['construction', tx('Construction')], ['cles', tx('Les clés')], ['grammaire', tx('Grammaire')], ['pinceau', tx('Pinceau')]];
  const seg = `<div class="subnav"><div class="seg">${secs.map(([id, label]) =>
    `<button class="${state.logicSec === id ? 'on' : ''}" data-act="logic-sec" data-id="${id}">${label}</button>`).join('')}</div></div>`;
  let body;
  if (state.logicSec === 'construction') {
    body = `
      <section class="hero">
        <p class="eyebrow">${tx('La logique de l’écriture')}</p>
        <h2>${tx('Les caractères ne sont pas des dessins au hasard')}</h2>
        <p>${tx('Chaque caractère suit l’un de ces 4 principes. Touchez-en un pour l’écouter et le voir s’écrire.')}</p>
      </section>
      ${CHAR_TYPES.map((t, i) => `
        <section>
          <h3 class="section-title"><span class="step">${i + 1}</span>${t.title} <span class="hz-inline">${showHz(t.zh)}</span></h3>
          <p class="muted section-sub">${t.intro}</p>
          <div class="char-grid ${t.id === 'agreg' || t.id === 'phono' ? 'wide' : ''}">
            ${t.items.map(([ch, py, fr, how]) => `
              <button class="char-card" data-act="char" data-ch="${ch}" data-py="${py}" data-fr="${esc(fr)}" data-how="${esc(how)}">
                <span class="hz">${hz(ch)}</span>
                <span class="char-info">${pinyinHTML(py)} <b>${fr}</b><small>${how}</small></span>
              </button>`).join('')}
          </div>
        </section>`).join('')}`;
  } else if (state.logicSec === 'cles') {
    body = `
      <section class="hero">
        <p class="eyebrow">${tx('Les clés (radicaux)')}</p>
        <h2>${tx('Le sens se cache dans les morceaux')}</h2>
        <p>${tx('La <b>clé</b> est la partie d’un caractère qui indique sa famille de sens. 氵 parle d’eau, 口 de la bouche…')}</p>
      </section>
      <div class="radical-grid">
        ${RADICALS.map(([r, fr, ex]) => `
          <div class="card radical">
            <div class="radical-head"><span class="hz">${r}</span><span>${fr}</span></div>
            <div class="radical-ex">${ex.map(([ch, py, m]) => `
              <button data-act="char" data-ch="${ch}" data-py="${py}" data-fr="${esc(m)}" data-how="${esc(tx('Clé {r} : {sens}', { r, sens: fr }))}"><span class="hz">${hz(ch)}</span><small class="pyt">${pinyinText(py)}</small><small class="muted">${m}</small></button>`).join('')}
            </div>
          </div>`).join('')}
      </div>`;
  } else if (state.logicSec === 'pinceau') {
    body = viewPinceau();
  } else {
    body = `
      <section class="hero">
        <p class="eyebrow">${tx('La logique de la phrase')}</p>
        <h2>${tx('Une grammaire étonnamment simple')}</h2>
        <p>${tx('Ni conjugaison, ni accord, ni genre : l’ordre des mots fait presque tout.')}</p>
      </section>
      <div class="stack">
        ${GRAMMAR.map((g, i) => `
          <div class="card grammar">
            <h4><span class="step">${i + 1}</span>${g.title}</h4>
            <p>${g.text}</p>
            ${g.ex.map(([h, py, fr]) => `
              <div class="sentence">
                <div><span class="hz">${hz(h, py)}</span><br>${pinyinHTML(py)}<br><span class="muted small">${fr}</span></div>
                ${sayBtn(h)}
              </div>`).join('')}
          </div>`).join('')}
      </div>`;
  }
  return seg + body;
}

export const logiqueActions = {
  'logic-sec'(el) { state.logicSec = el.dataset.id; save('logicSec', el.dataset.id); rerender(false); },
};
