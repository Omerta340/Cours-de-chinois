// Bao en fin de niveau : il surgit en bas de l'écran, commente le résultat (pose et mot selon le score), puis repart
import { hz, pinyinHTML } from './core.js';
import { tx } from './i18n.js';
import { baoFigure } from './views/tresors.js';

// Du meilleur au moins bon ; les phrases sont traduites à l'affichage (la langue a pu changer)
const NIVEAUX = [
  { pose: 'fete', zh: '太棒了！', py: 'tai4 bang4 le', dits: () => [tx('Sans faute ! Tu es un vrai lettré.'), tx('Parfait ! Même le dragon est jaloux.'), tx('Incroyable, tout est juste !'), tx('Un sans-faute : je danse de joie !')] },
  { pose: 'kungfu', zh: '很好！', py: 'hen3 hao3', dits: () => [tx('Très bien ! Encore un petit effort pour le sans-faute.'), tx('Bravo, tu progresses vite !'), tx('Superbe, presque parfait !'), tx('Tes efforts paient, continue !')] },
  { pose: 'salut', zh: '不错！', py: 'bu2 cuo4', dits: () => [tx('Pas mal du tout ! On continue ?'), tx('C’est bien, quelques mots à revoir.'), tx('Bon travail, la pratique fera le reste.'), tx('Tu avances, pas à pas.')] },
  { pose: 'etude', zh: '加油！', py: 'jia1 you2', dits: () => [tx('Courage ! On révise ensemble et on recommence.'), tx('Ce n’est qu’un début : chaque erreur t’apprend quelque chose.'), tx('Pas grave ! Reprends doucement, tu vas y arriver.'), tx('Respire, relis tes mots, et retente ta chance.')] },
];

// ratio : part de bonnes réponses (0 à 1), ou null si le jeu n'en a pas ; record : nouveau meilleur score
export const niveauDe = (ratio, record = false) => (ratio == null ? (record ? 0 : 2) : ratio >= 1 ? 0 : ratio >= 0.8 ? 1 : ratio >= 0.5 ? 2 : 3);

let minuteurs = [];
export function baoFin(ratio, record = false) {
  minuteurs.forEach(clearTimeout);
  document.querySelector('.bao-fin')?.remove();
  const n = niveauDe(ratio, record), t = NIVEAUX[n], dits = t.dits();
  const el = document.createElement('div');
  el.className = `bao-fin n${n}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `<div class="bao-fin-fig" aria-hidden="true">${baoFigure(`bao-${t.pose}`, t.pose)}</div>
    <div class="bao-fin-bulle"><span class="hz">${hz(t.zh, t.py)}</span> ${pinyinHTML(t.py)}<br>${record ? `<b>${tx('Nouveau record !')}</b> ` : ''}${dits[Math.floor(Math.random() * dits.length)]}</div>`;
  const partir = () => { el.classList.add('part'); minuteurs.push(setTimeout(() => el.remove(), 400)); };
  el.addEventListener('click', partir);
  // Après la musique et les confettis de fin ; il repart seul (ou dès qu'on le touche)
  minuteurs = [setTimeout(() => document.body.appendChild(el), 700), setTimeout(partir, 7000)];
}
