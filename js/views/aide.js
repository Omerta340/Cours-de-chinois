// Aide (Réglages › Aide) : les problèmes qu'on peut rencontrer, et comment les régler.
// Un problème : [question, [étapes], [[texte du bouton, action, attributs]]] ; les boutons mènent au bon réglage.
import { art, icon } from '../core.js';
import { tx } from '../i18n.js';

const reglage = (label, cat) => [label, 'set-open', `data-cat="${cat}"`];
const compte = reglage(tx('Ouvrir Compte'), 'compte');

const THEMES = [
  { ico: 'son', title: tx('Son et voix'), pb: [
    [tx('Je n’entends rien'), [
      tx('Montez le volume pendant qu’une voix parle, et vérifiez qu’aucun casque Bluetooth n’est connecté.'),
      tx('Désactivez le mode Silencieux de l’iPhone : il peut couper la musique et les sons du jeu.'),
      tx('Vérifiez que les sons sont activés dans Réglages › Son.'),
      tx('Toujours rien ? Fermez l’app complètement, puis rouvrez-la.'),
    ], [[tx('Tester le son'), 'say', 'data-say="你好"'], reglage(tx('Ouvrir Son'), 'son')]],
    [tx('La voix est robotique'), [
      tx('Presque tous les textes ont une voix enregistrée. Celle du téléphone ne sert qu’en secours.'),
      tx('Vous pouvez installer gratuitement une meilleure voix chinoise sur l’iPhone : les étapes sont dans Voix et vitesse.'),
    ], [reglage(tx('Ouvrir Voix et vitesse'), 'voix')]],
    [tx('La voix parle trop vite'), [
      tx('Baissez la vitesse dans Voix et vitesse : elle change pour toutes les voix.'),
    ], [reglage(tx('Ouvrir Voix et vitesse'), 'voix')]],
  ] },
  { ico: 'tons', title: tx('Micro et prononciation'), pb: [
    [tx('Le micro ne marche pas'), [
      tx('Quand le téléphone demande l’accès au micro, touchez « Autoriser ».'),
      tx('Refusé par erreur ? Réglages de l’iPhone › Apps › Safari › Micro : choisissez « Autoriser », puis rouvrez l’app.'),
      tx('Terminez les appels et fermez les autres apps qui utilisent le micro.'),
    ]],
    [tx('L’app vérifie mes tons, mais pas les mots'), [
      tx('C’est normal dans l’app installée sur iPhone : le téléphone n’y permet pas la reconnaissance des mots. L’app écoute la mélodie de votre voix et juge les tons.'),
      tx('Dans Safari, la reconnaissance des mots peut marcher. Attention : votre progression y est séparée de celle de l’app installée.'),
    ]],
    [tx('Mes tons sont toujours comptés faux'), [
      tx('Parlez dans un endroit calme, à environ 20 cm du micro, d’une voix normale.'),
      tx('Écoutez le modèle, puis exagérez la mélodie : le 1er ton reste haut, le 2e monte, le 3e reste bas, le 4e tombe.'),
      tx('Commencez par des mots courts : plus un mot est long, plus il est difficile à juger.'),
      tx('L’app se trompe parfois. Si votre voix ressemble au modèle, continuez !'),
    ]],
  ] },
  { ico: 'coffre', title: tx('Compte et progression'), pb: [
    [tx('J’ai changé de téléphone, ou effacé l’app'), [
      tx('Sur le nouvel appareil, ouvrez Réglages › Compte › « J’ai déjà un compte ».'),
      tx('Tapez votre numéro de compte et votre mot de passe : votre progression revient.'),
      tx('Vous aviez ajouté votre e-mail ? Un code reçu par e-mail suffit.'),
      tx('Sans compte ni copie, une progression effacée ne peut pas être récupérée. Créez un compte dès aujourd’hui.'),
    ], [compte]],
    [tx('J’ai oublié mon mot de passe'), [
      tx('Personne ne peut le retrouver : il protège votre progression.'),
      tx('Si l’app marche encore sur votre appareil, ouvrez Compte › « Mot de passe oublié ? » et choisissez-en un nouveau.'),
      tx('Pour éviter ce problème, ajoutez votre e-mail dans Compte.'),
    ], [compte]],
    [tx('Je ne reçois pas le code par e-mail'), [
      tx('Regardez dans les courriers indésirables, et vérifiez l’adresse.'),
      tx('Attendez quelques minutes avant d’en demander un autre. Seul le dernier code reçu fonctionne.'),
    ], [compte]],
    [tx('Ma progression n’est pas la même dans Safari et dans l’app'), [
      tx('C’est normal : l’iPhone garde deux mémoires séparées. Utilisez toujours l’icône de l’écran d’accueil.'),
      tx('Pour reprendre dans l’app ce que vous avez fait dans Safari, créez un compte dans Safari, puis récupérez-le dans l’app. La progression de l’app sera remplacée.'),
    ], [compte]],
    [tx('Ma sauvegarde est en pause'), [
      tx('Un autre appareil a sauvegardé une progression plus récente.'),
      tx('Dans Compte, choisissez celle à garder. L’autre sera remplacée.'),
    ], [compte]],
  ] },
  { ico: 'calendrier', title: tx('Rappel quotidien'), pb: [
    [tx('Je ne reçois pas le rappel'), [
      tx('Sur iPhone, l’app doit être sur l’écran d’accueil, et ouverte depuis son icône.'),
      tx('Réglages de l’iPhone › Notifications › Zhōngwén : activez « Autoriser les notifications ».'),
      tx('Vérifiez que le mode Ne pas déranger ou un mode Concentration ne les bloque pas.'),
      tx('Les jours où votre objectif est déjà atteint, il n’y a pas de rappel : c’est normal.'),
    ], [reglage(tx('Ouvrir Apprentissage'), 'apprentissage')]],
  ] },
  { ico: 'palette', title: tx('Affichage et lenteur'), pb: [
    [tx('Le jardin ou le village saccade'), [
      tx('Attendez quelques secondes : si le téléphone peine, l’app allège le décor toute seule.'),
      tx('Désactivez le mode économie d’énergie du téléphone.'),
      tx('Sinon, coupez « Animations du jardin et du village » dans Affichage.'),
    ], [reglage(tx('Ouvrir Affichage'), 'affichage')]],
    [tx('L’app est bloquée, ou un écran reste vide'), [
      tx('Fermez l’app complètement, puis rouvrez-la. Votre progression n’est pas effacée.'),
      tx('Vérifiez votre connexion : la première ouverture et les mises à jour ont besoin d’Internet.'),
    ]],
    [tx('Je n’ai pas la dernière version'), [
      tx('Ouvrez l’app avec Internet et attendez un peu. Quand le bandeau « Nouvelle version de l’app prête » apparaît, touchez « Relancer ».'),
      tx('Pas de bandeau ? Fermez l’app complètement, puis rouvrez-la.'),
    ]],
    [tx('Le texte est trop petit'), [
      tx('Dans Affichage, agrandissez tout le texte, ou seulement les caractères chinois.'),
    ], [reglage(tx('Ouvrir Affichage'), 'affichage')]],
    [tx('Je n’ai pas Internet'), [
      tx('Les cours marchent sans Internet. Pour avoir aussi tous les sons, téléchargez-les avant : Découvrir › Préparer mon voyage › Hors ligne pour le voyage.'),
      tx('Les amis, les duels et la sauvegarde en ligne reprennent au retour de la connexion.'),
    ]],
  ] },
  { ico: 'lanterne', title: tx('Jeux, série et amis'), pb: [
    [tx('Bao dort'), [
      tx('Vous pouvez toujours jouer, mais les jeux rapportent moitié moins.'),
      tx('Bao récupère tout seul en 4 heures. Pour aller plus vite, offrez-lui un thé ou des raviolis.'),
      tx('Les révisions, l’entraînement et les histoires ne le fatiguent jamais.'),
    ], [[tx('Voir l’énergie de Bao'), 'energy-open', '']]],
    [tx('J’ai perdu ma série de jours'), [
      tx('La série continue si vous atteignez votre objectif du jour avant minuit.'),
      tx('Une lanterne de série (dans la boutique) sauve un jour oublié. On peut en garder 2.'),
      tx('Objectif trop haut ? Baissez-le dans Apprentissage.'),
    ], [reglage(tx('Ouvrir Apprentissage'), 'apprentissage')]],
    [tx('Je ne vois pas mon ami, ou le duel ne part pas'), [
      tx('Chacun doit ajouter le code de l’autre : envoyez le vôtre, puis collez le sien.'),
      tx('Vérifiez votre connexion : les amis et les duels passent par Internet.'),
    ]],
    [tx('Un mot ou une traduction est faux'), [
      tx('Touchez « Signaler une erreur » sur le mot, le dialogue ou l’histoire, puis « Envoyer ».'),
    ], [[tx('Voir les erreurs et pannes'), 'open-reports', '']]],
  ] },
];

// Les guillemets et la ponctuation double restent collés à leur mot en fin de ligne
export const colle = t => t.replace(/« | (?=[»:?!›])/g, m => m.replace(' ', '\u00a0'));

// Une question qui se déplie (aussi pour views/confidentialite.js)
export const pli = ([q, etapes, boutons = []]) => `
      <details class="aide-q"><summary><b>${colle(q)}</b>${icon('play')}</summary>
        ${etapes.length > 1 ? `<ol>${etapes.map(e => `<li>${colle(e)}</li>`).join('')}</ol>` : `<p>${colle(etapes[0])}</p>`}
        ${boutons.length ? `<div class="aide-btns">${boutons.map(([l, act, plus]) => `<button class="btn small ghost" data-act="${act}" ${plus}>${l}</button>`).join('')}</div>` : ''}
      </details>`;

export const aidePage = () => `
  <p class="muted small set-note">${tx('Touchez votre problème pour voir quoi faire.')}</p>
  ${THEMES.map(t => `<h3 class="section-title aide-titre">${art(t.ico)} ${t.title}</h3>
    <div class="set-card">${t.pb.map(pli).join('')}</div>`).join('')}`;
