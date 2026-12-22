// Les virelangues (绕口令) : écouter lentement puis vite, et dire chaque morceau, noté sur les tons.
import { esc, hz, icon, art, sayBtn, pinyinHTML, speak, load, save, state, rerender, toast } from '../core.js';
import { canPractiseSpeaking, canAnalyse, checkWord, stopVoice, speakErrorMessage } from '../speech.js';
import { isRecordingVoice } from '../tons-voix.js';
import { speakResultHTML, micLevel } from './record.js';
import { reward } from '../game.js';
import { tx } from '../i18n.js';

// Du plus facile au plus difficile. morceaux : ce qu'on répète d'un souffle
export const VIRELANGUES = [
  { id: 'zhidao', art: 'reflexion', son: 'zh · sh', fr: tx('Si tu sais, dis que tu sais ; si tu ne sais pas, dis que tu ne sais pas.'),
    morceaux: [['知道就说知道，', 'zhi1 dao4|jiu4|shuo1|zhi1 dao4,'], ['不知道就说不知道。', 'bu4|zhi1 dao4|jiu4|shuo1|bu4|zhi1 dao4.']] },
  { id: 'mama', art: 'cheval', son: 'mā · mǎ · mà', fr: tx('Maman monte à cheval, le cheval est lent, maman gronde le cheval.'),
    morceaux: [['妈妈骑马，', 'ma1 ma5|qi2|ma3,'], ['马慢，', 'ma3|man4,'], ['妈妈骂马。', 'ma1 ma5|ma4|ma3.']] },
  { id: 'shi', art: 'boulier', son: 's · sh', fr: tx('4, c’est 4 ; 10, c’est 10 ; 14, c’est 14 ; 40, c’est 40.'),
    morceaux: [['四是四，', 'si4|shi4|si4,'], ['十是十，', 'shi2|shi4|shi2,'], ['十四是十四，', 'shi2 si4|shi4|shi2 si4,'], ['四十是四十。', 'si4 shi2|shi4|si4 shi2.']] },
  { id: 'niulang', art: 'boeuf', son: 'n · l', fr: tx('Le bouvier aime la demoiselle Liu, la demoiselle Liu pense au bouvier.'),
    morceaux: [['牛郎恋刘娘，', 'niu2 lang2|lian4|Liu2|niang2,'], ['刘娘念牛郎。', 'Liu2|niang2|nian4|niu2 lang2.']] },
  { id: 'bandeng', art: 'baguettes', son: 'b · an · ang', fr: tx('La palanche est longue, le banc est large ; la palanche est moins large que le banc, le banc est moins long que la palanche.'),
    morceaux: [['扁担长，', 'bian3 dan5|chang2,'], ['板凳宽，', 'ban3 deng4|kuan1,'], ['扁担没有板凳宽，', 'bian3 dan5|mei2 you3|ban3 deng4|kuan1,'], ['板凳没有扁担长。', 'ban3 deng4|mei2 you3|bian3 dan5|chang2.']] },
  { id: 'putao', art: 'panier', son: 'p · t', fr: tx('On mange du raisin sans recracher la peau ; sans manger de raisin, on en recrache la peau !'),
    morceaux: [['吃葡萄不吐葡萄皮，', 'chi1|pu2 tao5|bu4|tu3|pu2 tao5|pi2,'], ['不吃葡萄倒吐葡萄皮。', 'bu4|chi1|pu2 tao5|dao4|tu3|pu2 tao5|pi2.']] },
  { id: 'tangta', art: 'the', son: 't · ang', fr: tx('Un moine monte à la tour avec une soupe ; la tour glisse, la soupe se renverse et brûle la tour.'),
    morceaux: [['和尚端汤上塔，', 'he2 shang5|duan1|tang1|shang4|ta3,'], ['塔滑汤洒汤烫塔。', 'ta3|hua2|tang1|sa3|tang1|tang4|ta3.']] },
  { id: 'huafei', art: 'pousse', son: 'h · f', fr: tx('L’engrais noir devient gris, l’engrais gris devient noir.'),
    morceaux: [['黑化肥发灰，', 'hei1|hua4 fei2|fa1|hui1,'], ['灰化肥发黑。', 'hui1|hua4 fei2|fa1|hei1.']] },
  { id: 'fenghuang', art: 'paon', son: 'f · h', fr: tx('Phénix rouge, phénix rose, phénix rouge et rose, phénix fleuri.'),
    morceaux: [['红凤凰，', 'hong2|feng4 huang2,'], ['粉凤凰，', 'fen3|feng4 huang2,'], ['红粉凤凰花凤凰。', 'hong2|fen3|feng4 huang2|hua1|feng4 huang2.']] },
  { id: 'shizi', art: 'lion', son: 's · sh · z', fr: tx('Devant le temple du Lion de pierre, il y a quarante-quatre lions de pierre.'),
    morceaux: [['石狮寺前，', 'shi2 shi1|si4|qian2,'], ['有四十四个石狮子。', 'you3|si4 shi2 si4|ge4|shi2|shi1 zi5.']] },
];
const texteDe = v => v.morceaux.map(m => m[0]).join('');
const reussis = load('virelangues', {}); // virelangue → morceaux déjà réussis
const nb = v => (reussis[v.id] || []).length;

let ouvert = null, res = {}, ecoute = -1; // virelangue ouvert, résultats de l'essai, morceau en cours d'enregistrement

const listeHTML = () => `
    <p class="muted">${tx('Des phrases faites pour emmêler la langue. Écoutez lentement, répétez morceau par morceau, puis accélérez.')}</p>
    <div class="rp-day">${VIRELANGUES.map(v => `
      <button class="rp-stop ${nb(v) === v.morceaux.length ? 'done' : ''}" data-act="vire-ouvre" data-id="${v.id}">
        <span class="rp-decor" aria-hidden="true">${art(v.art)}</span>
        <span class="lesson-meta"><b class="hz">${hz(texteDe(v).split('，')[0])}</b><small>${v.son}${nb(v) ? ` · ${nb(v)} / ${v.morceaux.length}` : ''}</small></span>
        <span class="go">${icon(nb(v) === v.morceaux.length ? 'check' : 'play')}</span>
      </button>`).join('')}</div>`;

function vireHTML(v) {
  const t = esc(texteDe(v));
  return `
    <div class="card center">
      <p class="muted">${esc(v.fr)}</p>
      <div class="row-center">
        <button class="btn small ghost" data-act="say-slow" data-say="${t}">${tx('Lentement')}</button>
        <button class="btn small" data-act="say" data-say="${t}">${icon('sound')} ${tx('Normal')}</button>
        <button class="btn small ghost" data-act="vire-vite" data-say="${t}">${tx('Vite')}</button>
      </div>
    </div>
    ${v.morceaux.map(([h, py], i) => `
    <div class="vire-part">
      <div class="sentence"><div><span class="hz">${hz(h, py)}</span><br>${pinyinHTML(py)}</div>${sayBtn(h)}
        ${canPractiseSpeaking ? `<button class="mic-btn vire-mic ${ecoute === i ? 'on' : ''}" data-act="vire-dit" data-i="${i}" aria-label="${ecoute === i ? tx('J’ai fini') : tx('Répéter ce morceau')}">${icon(ecoute === i ? 'stop' : 'mic')}</button>` : ''}</div>
      ${res[i] ? speakResultHTML(res[i], { hanzi: h, py }) : ''}
    </div>`).join('')}
    ${nb(v) === v.morceaux.length ? `<p class="pass center">${art('lanterne')} ${tx('Virelangue réussi ! Essayez maintenant de le dire d’un seul souffle.')}</p>` : ''}`;
}

export function viewVirelangues() {
  const v = VIRELANGUES.find(x => x.id === ouvert);
  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="${v ? 'vire-liste' : 'outil-quit'}" aria-label="${tx('Retour')}">${icon('back')}</button>
      <div>${v ? `<small class="muted">${v.son}</small>` : ''}<h2>${tx('Virelangues')} <span class="hz-inline">${hz('绕口令')}</span></h2></div>
    </div>
    ${v ? vireHTML(v) : listeHTML()}`;
}

export const vireActions = {
  'vire-ouvre'(el) { ouvert = el.dataset.id; res = {}; rerender(false); },
  'vire-liste'() { stopVoice(); ouvert = null; rerender(false); },
  'vire-vite'(el) { speak(el.dataset.say, 1.2); },
  async 'vire-dit'(el) {
    if (isRecordingVoice()) { stopVoice(); return; }
    if (ecoute >= 0) return;
    const i = Number(el.dataset.i), v = VIRELANGUES.find(x => x.id === ouvert), [hanzi, py] = v.morceaux[i];
    delete res[i]; ecoute = i; rerender();
    try { res[i] = await checkWord({ hanzi, py }, canAnalyse ? 'tons' : 'auto', { onLevel: micLevel(document.querySelector('.vire-mic.on')), phrase: true }); } catch (e) { toast(speakErrorMessage(e)); }
    ecoute = -1;
    if (res[i]?.ok) {
      reward('speak-ok');
      const l = new Set(reussis[v.id]); l.add(i);
      if (l.size > nb(v)) { reussis[v.id] = [...l]; save('virelangues', reussis); if (l.size === v.morceaux.length) reward('scene', { xp: 40 }); }
    }
    if (state.outil === 'virelangues') rerender();
  },
};
