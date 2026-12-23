// Confidentialité (Réglages › Confidentialité) : ce que l'app garde, où, et comment l'effacer.
// À tenir à jour avec ce que l'app envoie vraiment : amis.js, compte.js, mail.js, rappel.js, report.js, speech.js.
import { tx } from '../i18n.js';
import { pli, colle } from './aide.js';

const CE_QUI_PART = [
  [tx('Votre compte et sa sauvegarde'), [tx('Votre progression est chiffrée sur votre téléphone avec votre mot de passe, puis envoyée. Personne d’autre ne peut la lire, même pas nous.')]],
  [tx('Votre e-mail'), [tx('Il sert seulement à vous envoyer un code pour retrouver votre progression. Votre adresse et une copie de votre progression sont gardées en ligne. Cette copie n’est pas chiffrée par un mot de passe.')]],
  [tx('Vos amis et vos duels'), [tx('Dès que vous ouvrez la page Amis, votre pseudo, votre image, vos chiffres de progrès et votre jardin sont mis en ligne. Ceux qui ont votre numéro d’ami peuvent les voir. Les scores de vos duels sont gardés aussi.')]],
  [tx('Le rappel quotidien'), [tx('L’heure choisie, votre langue, un mot à revoir et l’adresse technique que votre téléphone donne pour recevoir la notification. Tout s’efface quand vous coupez le rappel.')]],
  [tx('Les erreurs et les pannes'), [tx('Elles partent quand vous touchez « Envoyer », avec le modèle du téléphone, la version de l’app, l’écran ouvert et le dernier bouton touché, sans votre nom. Elles sont effacées après 90 jours.')]],
  [tx('Le micro'), [tx('L’app écoute vos tons sur votre téléphone : cet enregistrement n’est ni gardé ni envoyé. Quand elle doit reconnaître des mots, c’est le service vocal du téléphone qui s’en charge, et Apple ou Google peut recevoir votre voix.')]],
];

export const confidentialitePage = () => `
  <p class="set-note">${tx('Pas de publicité, pas de pistage. Votre progression reste sur votre téléphone, sauf si vous utilisez ce qui suit.')}</p>
  <div class="set-card">${CE_QUI_PART.map(pli).join('')}</div>
  <h3 class="section-title">${tx('Où et combien de temps ?')}</h3>
  <p class="muted small set-note">${tx('Les données en ligne sont en Irlande, chez Supabase. Elles y restent jusqu’à ce que vous les effaciez. Les codes par e-mail passent par Brevo. L’app elle-même est hébergée par GitHub. Comme tout site, ces services voient votre adresse Internet.')}</p>
  <h3 class="section-title">${tx('Une question ?')}</h3>
  <p class="muted small set-note">${colle(tx('Écrivez-nous sur la page GitHub du projet, dans « Issues ». Il faut un compte GitHub, et tout le monde peut lire votre message : n’y mettez rien de personnel.'))}</p>
  <div class="row-center"><a class="btn small ghost" href="https://github.com/Omerta340/Cours-de-chinois" target="_blank" rel="noopener">${tx('Page GitHub du projet')}</a></div>
  <h3 class="section-title">${tx('Tout effacer en ligne')}</h3>
  <p class="muted small set-note">${tx('Compte, sauvegardes, e-mail, carte d’ami, duels et rappel. Votre progression reste sur cet appareil.')}</p>
  <div class="row-center"><button class="btn danger" data-act="acct-erase">${tx('Supprimer mon compte')}</button></div>`;
