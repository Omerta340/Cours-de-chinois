# Zhōngwén · 学中文 — Plan de développement

Découpage de `docs/SPEC.md` en étapes atomiques. Chaque case = une étape livrable seule, avec sa vérification (**Test**). Ordre à respecter : chaque phase s'appuie sur la précédente.

Règle de fin d'étape : le **Test** passe, puis `node tools/versions.js` si un fichier gardé hors ligne a changé.

## Phase 0 — Socle

- [ ] 0.1 Créer `index.html` minimal (en-tête, `<main id="view">`, `<nav class="tabbar">`, `#sheet`, `#toast`, `#xp-pop`, `#reward`, `<script type="module" src="js/app.js">`). **Test** : la page s'ouvre sans erreur console.
- [ ] 0.2 Créer `css/style.css` (variables de couleurs, mise en page mobile, zoom désactivé via `meta viewport`). **Test** : rendu correct à 375 px de large.
- [ ] 0.3 Créer `fonts/fonts.css` avec polices locales (aucune requête externe). **Test** : onglet Réseau sans domaine tiers.
- [ ] 0.4 Créer `manifest.webmanifest` + icônes 192/512 + `apple-touch-icon`. **Test** : Lighthouse/DevTools reconnaît la PWA installable.
- [ ] 0.5 `core.js` : `$`, `esc`, `shuffle`, `pick`, `isHan`. **Test** : mini-tests Node (`esc('<')`, `shuffle` garde les éléments).
- [ ] 0.6 `core.js` : `load/save` (`localStorage`, préfixe `zhongwen_`, JSON, repli si invalide) et `onSave`. **Test** : écrire, relire, valeur corrompue → défaut.
- [ ] 0.7 `core.js` : `DEFAULT_SETTINGS`, `settings`, `saveSettings`, `applySettings`. **Test** : un réglage survit au rechargement.
- [ ] 0.8 `core.js` : `openSheet/closeSheet`, `toast`, `hooks.render/rerender`. **Test** : ouvrir/fermer la feuille, toast affiché puis masqué.
- [ ] 0.9 `app.js` : routeur à cinq onglets (Accueil, Apprendre, Jouer, Explorer, Profil), démarrage sur Accueil, délégation `data-act`. **Test** : chaque onglet affiche son écran vide.
- [ ] 0.10 `tests/logique.mjs` : faux navigateur (localStorage, document) et premier test de `load/save`. **Test** : `node tests/logique.mjs` passe.
- [ ] 0.11 `tools/versions.js` : génère `versions.json` et le nom du cache dans `sw.js`, option `--check`. **Test** : `--check` échoue si un fichier change sans régénération.

## Phase 1 — Hors ligne (PWA)

- [ ] 1.1 `sw.js` : installation, cache `zhongwen-<empreinte>` rempli depuis `versions.json`. **Test** : mode avion après une ouverture, l'app charge.
- [ ] 1.2 `sw.js` : mise à jour différentielle (copie des fichiers à empreinte inchangée depuis l'ancien cache). **Test** : changer un fichier, seul celui-ci est retéléchargé.
- [ ] 1.3 `sw.js` : activation, suppression des anciens caches sauf `zhongwen-voyage`. **Test** : le cache voyage survit à une mise à jour.
- [ ] 1.4 `sw.js` : stratégie de requête (même origine → réseau `no-cache`, repli cache ; réseau lent → copie locale). **Test** : réseau bridé, l'app reste fluide.
- [ ] 1.5 Enregistrer le service worker dans `app.js`. **Test** : `navigator.serviceWorker.ready` résout.

## Phase 2 — Contenu et i18n

- [ ] 2.1 `data.js` : structure `WORDS` et `LESSONS` (id, hanzi, pinyin, sens, thème). **Test** : script Node vérifie ids uniques et champs obligatoires.
- [ ] 2.2 Saisir les 604 mots, 19 thèmes. **Test** : compte = 604, aucun pinyin vide.
- [ ] 2.3 Saisir les 16 unités × 4 parties. **Test** : chaque partie référence des mots existants.
- [ ] 2.4 `pinyin.js` : `pinyinText`, `pinyinHTML`, couleurs des tons. **Test** : `ma1…ma5` → diacritiques et classes de ton exacts.
- [ ] 2.5 `trad.js` : conversion en traditionnel, `showHz`. **Test** : 汉语 → 漢語 quand `trad` est activé.
- [ ] 2.6 `hsk.js` / `hsk-plus.js` : vocabulaire HSK 1 à 6. **Test** : chaque niveau non vide, pas de doublon d'id.
- [ ] 2.7 `exemples.js` : phrase d'exemple par mot HSK 3 et 4. **Test** : 262 et 588 entrées, chacune avec traductions en/es/de.
- [ ] 2.8 `js/i18n.js` : `tx()` avec repli sur le français. **Test** : clé absente → texte source.
- [ ] 2.9 Dictionnaires `en`, `es`, `de` (interface). **Test** : script compare les clés, aucune manquante.
- [ ] 2.10 Dictionnaires `*-contenu` (mots, dialogues, exercices). **Test** : couverture 100 % des 604 mots.
- [ ] 2.11 Dictionnaires `*-culture` (fêtes, histoire, mythes, villes). **Test** : couverture 100 % des entrées culturelles.
- [ ] 2.12 Préchargement de la langue choisie dans `index.html`. **Test** : seule la langue active est demandée au réseau.
- [ ] 2.13 Sélecteur de langue en haut des Réglages. **Test** : changer de langue traduit tout l'écran sans recharger.

## Phase 3 — Audio

- [ ] 3.1 `speech.js` : synthèse de l'appareil, choix de voix chinoise (`chineseVoices`, `setVoice`). **Test** : une voix zh est sélectionnée si disponible.
- [ ] 3.2 `audio-index.js` + lecture d'un enregistrement humain (`audio/`). **Test** : un mot enregistré joue le fichier.
- [ ] 3.3 Voix naturelle pré-générée (`voix/`) en second choix. **Test** : mot sans enregistrement → fichier `voix/`.
- [ ] 3.4 Repli final sur la synthèse de l'appareil. **Test** : texte sans fichier → synthèse.
- [ ] 3.5 Réglage vitesse (défaut 0,75) et lecture automatique (`autoplay`). **Test** : la vitesse s'applique à toutes les voix.
- [ ] 3.6 `speakThen` / `speakAll` : lecture enchaînée avec rappel. **Test** : callback appelé une fois à la fin.
- [ ] 3.7 `musique.js` + `cordes.js` : jingles guzheng/flûte/tambour (Web Audio). **Test** : un son joue sur réussite, silence si « Son » coupé.

## Phase 4 — Progression

- [ ] 4.1 `store.js` : `today()` (jours depuis 1970, fuseau local). **Test** : changement de fuseau et minuit.
- [ ] 4.2 `review(w, ok)` : niveaux 0–6, intervalles `[0,1,2,4,7,15,30]`. **Test** : juste → +1, faux → 0, plafond 6.
- [ ] 4.3 Migration de l'ancien format numérique de `progress`. **Test** : `{id: 3}` devient `{l:3, d:aujourd'hui}`.
- [ ] 4.4 `isSeen`, `isMastered` (niveau ≥ 3), `levelOf`, `addToReview`. **Test** : cas limites 0, 2, 3.
- [ ] 4.5 File de révisions du jour et limite de nouveaux mots (`newPerDay`). **Test** : jamais plus de N nouveaux.
- [ ] 4.6 Activité quotidienne `{n, ok}`, objectif du jour. **Test** : l'anneau se remplit à n/objectif.
- [ ] 4.7 Série de jours (incrément, rupture, lanterne de protection). **Test** : un jour manqué casse la série, avec lanterne elle tient.
- [ ] 4.8 XP, pièces, énergie de Bao (`MAX_ENERGY`). **Test** : bornes et dépenses refusées si solde insuffisant.
- [ ] 4.9 Barre du haut : série (anneau) et pièces. **Test** : valeurs à jour après une réponse.

## Phase 5 — Moteur d'exercices

- [ ] 5.1 Générateur de questions : sens (QCM) avec distracteurs. **Test** : bonne réponse toujours présente et unique.
- [ ] 5.2 Écoute (audio → sens). **Test** : l'audio correspond au mot.
- [ ] 5.3 Reconnaissance caractère/ton. **Test** : distracteurs de ton différent.
- [ ] 5.4 Paires minimales (买/卖). **Test** : paires issues de la liste de confusions.
- [ ] 5.5 Compréhension de phrase. **Test** : phrase et réponse cohérentes.
- [ ] 5.6 Remise en ordre d'une phrase. **Test** : ordre valide accepté, autre refusé.
- [ ] 5.7 Découvrir un mot (fiche + audio). **Test** : le mot est marqué vu.
- [ ] 5.8 Système d'indices (−40 %, −65 %, −80 % d'XP), absent en Expert et examens. **Test** : XP attendus après 1, 2, 3 indices.
- [ ] 5.9 Écran de partie : progression, correction, fin avec bilan. **Test** : une partie complète met à jour `progress`.
- [ ] 5.10 Sauvegarde après chaque réponse et reprise exacte. **Test** : recharger au milieu → même question.
- [ ] 5.11 Partie « Mes erreurs ». **Test** : une erreur y apparaît, la corriger la retire.

## Phase 6 — Série d'apprentissage

- [ ] 6.1 `serie.js` : liste des unités, déblocage progressif. **Test** : unité N+1 verrouillée tant que N non finie.
- [ ] 6.2 Parties 1–3 : mélange d'exercices par unité. **Test** : chaque partie a le bon nombre de questions.
- [ ] 6.3 Brevet (partie 4) et validation d'unité. **Test** : seuil de réussite requis.
- [ ] 6.4 Test de placement de 2 minutes (validation directe d'unités). **Test** : réussir valide les unités visées.
- [ ] 6.5 Vue Apprendre : unités en cours + liste compacte des verrouillées. **Test** : une ligne par unité verrouillée.

## Phase 7 — Prononciation et écriture

- [ ] 7.1 `record.js` : accès micro et enregistrement. **Test** : permission refusée → message clair, pas de crash.
- [ ] 7.2 Extraction de la courbe de hauteur de la voix. **Test** : signal synthétique de fréquence connue.
- [ ] 7.3 Comparaison à la mélodie attendue par syllabe, 1 à 3 étoiles. **Test** : courbes de test → étoiles attendues.
- [ ] 7.4 Phrase réussie à 2 syllabes justes sur 3, rouge pour les autres. **Test** : cas 1/3, 2/3, 3/3.
- [ ] 7.5 Réécoute de sa voix, du modèle puis de sa voix. **Test** : enchaînement correct.
- [ ] 7.6 Indice : mélodie du ton affichée avant de parler (`contourSVG`). **Test** : 4 tons dessinés.
- [ ] 7.7 `writer.js` + `vendor/hanzi-writer` : étape « regarder l'ordre des traits ». **Test** : animation d'un caractère.
- [ ] 7.8 Étape « suivre la flèche » avec noms des traits. **Test** : trait faux signalé.
- [ ] 7.9 Étape « de mémoire » et étoiles (20 XP modèle, 30 XP mémoire, réduction par erreur). **Test** : XP selon erreurs.
- [ ] 7.10 `pinceau.js` : calligraphie au pinceau notée. **Test** : tracé de référence → note haute.

## Phase 8 — Bibliothèque et Explorer

- [ ] 8.1 Vue Tons avec exercice d'écoute. **Test** : 4 tons jouables.
- [ ] 8.2 Liste des mots par thème (liste et cartes). **Test** : filtre par thème correct.
- [ ] 8.3 Parcours des 4 thèmes hors série (3 parties chacun). **Test** : mots vus entrent en révision.
- [ ] 8.4 Caractères (construction) et grammaire. **Test** : chaque fiche s'ouvre.
- [ ] 8.5 Histoires courtes (`recits.js`) et fiche de révision par unité. **Test** : lecture audio phrase par phrase.
- [ ] 8.6 Rubrique HSK 1 à 6. **Test** : 6 niveaux listés.
- [ ] 8.7 Explorer en mosaïque avec recherche. **Test** : recherche par hanzi, pinyin et sens.

## Phase 9 — Jouer

- [ ] 9.1 Entraînement rapide : 10 questions, 4 niveaux, mot raté revient en fin. **Test** : un raté réapparaît.
- [ ] 9.2 Mini-jeu Paires. **Test** : toutes les paires validées → fin.
- [ ] 9.3 Mini-jeu Pluie de caractères. **Test** : score et fin de partie.
- [ ] 9.4 Mini-jeu Course de tons. **Test** : bonne/mauvaise réponse.
- [ ] 9.5 Mini-jeu Assembleur de caractères. **Test** : composants corrects acceptés.
- [ ] 9.6 « Quel est le sens ? » (proverbes du recueil). **Test** : seuls les proverbes ouverts sont proposés.
- [ ] 9.7 Dictée (mot en pinyin, phrase à remettre en ordre). **Test** : tolérance aux tons/espaces selon règle.
- [ ] 9.8 « Comprendre les prix » (3,5 ¥ à 995 ¥, pièges 十四/四十). **Test** : nombre entendu = montant correct.
- [ ] 9.9 Examens impériaux et examens HSK. **Test** : seuil et résultat enregistrés.

## Phase 10 — Voyage

- [ ] 10.1 Phrases de survie par situation (8 catégories), coche « je la sais ». **Test** : coche persistée.
- [ ] 10.2 Affichage en grand « à montrer ». **Test** : plein écran lisible, retour possible.
- [ ] 10.3 Adresse de l'hôtel en chinois (saisie + affichage). **Test** : persistée, affichée en grand.
- [ ] 10.4 Liste de préparation cochable. **Test** : état conservé.
- [ ] 10.5 `sante.js` : carte santé et urgences, phrases chinoises générées, audio. **Test** : chaque choix produit la bonne phrase.
- [ ] 10.6 Compte à rebours avant départ et conseils selon le temps restant. **Test** : paliers de dates.
- [ ] 10.7 Jeu de rôle : 6 scènes (`scenes.js`), choix de répliques, réponses à voix haute. **Test** : parcours complet de chaque scène.
- [ ] 10.8 `pack.json` + `horsligne.js` : téléchargement du paquet voyage (~25 Mo) dans `zhongwen-voyage`. **Test** : mode avion, tous les sons et tracés jouent.
- [ ] 10.9 Contrôle d'intégrité par empreinte SHA-1 du paquet. **Test** : fichier altéré détecté et retéléchargé.

## Phase 11 — Culture

- [ ] 11.1 Les 9 fêtes (`fetes.js`) : événements datés avec vocabulaire, quiz, récompense. **Test** : l'événement s'active à la bonne date.
- [ ] 11.2 Zodiaque : animal et élément selon le vrai Nouvel An chinois. **Test** : dates limites de janvier/février.
- [ ] 11.3 Proverbes 成语 : proverbe du jour, recueil. **Test** : un proverbe ouvert rejoint le recueil.
- [ ] 11.4 Histoire : frise de 15 étapes avec fiches. **Test** : 15 fiches ouvrables.
- [ ] 11.5 12 mythes. **Test** : chaque mythe s'ouvre, audio si prévu.
- [ ] 11.6 18 superstitions en 6 thèmes avec jeux de sons. **Test** : audio des homophones.
- [ ] 11.7 Carte de la série : 16 villes, Muraille, route de la soie, Grand Canal. **Test** : ville cliquable ouvre sa fiche.
- [ ] 11.8 « Voyage dans le temps » : capitales par époque. **Test** : une époque allume les bonnes villes.

## Phase 12 — Jeu et récompenses

- [ ] 12.1 Bao : énergie, humeur, accueil. **Test** : énergie décroît et se restaure.
- [ ] 12.2 Boutique : rayons Bao, objets, images, couleurs, cadres. **Test** : achat débite les pièces, refus si solde insuffisant.
- [ ] 12.3 Marchand parlant et marchandage à l'oral (−20 %). **Test** : bon nombre → réduction, mauvais → prix plein.
- [ ] 12.4 Promo du jour (−30 %), aperçu avant achat, « Mon envie ». **Test** : promo change chaque jour.
- [ ] 12.5 Objets : lanterne de série, encens (XP ×2 pendant 30 min), sac surprise. **Test** : expiration de l'encens à 30 min.
- [ ] 12.6 24 trésors (3 raretés), exploits et trouvailles. **Test** : chaque exploit débloque son trésor une seule fois.
- [ ] 12.7 Accessoires de Bao et garde-robe. **Test** : mettre/retirer, persistance.
- [ ] 12.8 Cadres prestigieux (16 unités, 60 jours, 250 mots maîtrisés). **Test** : seuils exacts.
- [ ] 12.9 Trophées, brevets, grades, passeport. **Test** : attribution aux seuils.
- [ ] 12.10 Jardin du lettré : croissance, heure/saison, aménagement, koï. **Test** : l'état évolue avec la progression.
- [ ] 12.11 Ambiance du jardin (guzheng, eau, oiseaux) avec bouton muet mémorisé. **Test** : le choix survit au rechargement.
- [ ] 12.12 Carte postale du jardin et mot du jour en fond d'écran. **Test** : image exportée.
- [ ] 12.13 Bilan hebdomadaire (lundi) et défis du jour. **Test** : affichage le lundi, compteurs justes.
- [ ] 12.14 Coffre du jour. **Test** : une ouverture par jour.

## Phase 13 — Réglages et données

- [ ] 13.1 Réglages : sept catégories avec résumé. **Test** : chaque résumé reflète les choix.
- [ ] 13.2 Affichage : taille du texte (aperçu), thème, couleurs des tons, traditionnel. **Test** : appliqué en direct.
- [ ] 13.3 Apprentissage : objectif quotidien, nouveaux mots par jour. **Test** : pris en compte à la partie suivante.
- [ ] 13.4 Mes données : export et import de fichier de sauvegarde. **Test** : export → effacer → import restaure tout.
- [ ] 13.5 Vérifier que toute clé `zhongwen_*` est dans l'export. **Test** : script compare les clés du stockage à celles exportées.

## Phase 14 — Compte, amis, duels (Supabase)

- [ ] 14.1 `docs/serveur-amis.sql` : table `cartes`, RLS, `revoke`, `publier_carte`, lecture par numéro. **Test** : accès direct à la table refusé.
- [ ] 14.2 `config.js` + `amis-sync.js` : `rpc()` (timeout 8 s, `keepalive`), `syncOn()`. **Test** : serveur absent → app utilisable.
- [ ] 14.3 Secret local de 24 caractères (`crypto.getRandomValues`). **Test** : longueur et alphabet.
- [ ] 14.4 Carte d'ami : numéro 8 car. `[A-Z2-9]`, publication (≤ 4 000 octets). **Test** : carte trop grande refusée.
- [ ] 14.5 Ajout d'amis par code (sans serveur) et `MAX_FRIENDS`. **Test** : limite atteinte → refus.
- [ ] 14.6 Mise à jour automatique des cartes d'amis. **Test** : progrès d'un ami mis à jour.
- [ ] 14.7 `docs/serveur-sauvegarde-duels.sql` : `sauvegardes`, `sauver`, `recuperer`, compteur d'essais. **Test** : 11e essai en une heure refusé.
- [ ] 14.8 Chiffrement client AES-GCM, clé PBKDF2/SHA-256 (`compte.js`). **Test** : aller-retour, mauvais mot de passe rejeté.
- [ ] 14.9 Sauvegarde en ligne avec gestion de conflit (`p_maj`). **Test** : serveur plus récent → refus « conflit ».
- [ ] 14.10 Récupération sur un autre appareil. **Test** : restauration complète.
- [ ] 14.11 Duels : `lancer_duel`, `mes_duels`, `jouer_duel`, `secret_ok` interne. **Test** : ami a 3 jours, après quoi refus.
- [ ] 14.12 Vue Duels (10 questions identiques, scores, pièces). **Test** : deux joueurs, même questions.
- [ ] 14.13 Jardin d'ami. **Test** : affiche le jardin de la carte de l'ami.

## Phase 15 — Consolidation (risques §10)

- [ ] 15.1 CI : exécuter `node tests/logique.mjs` et `node tools/versions.js --check` à chaque push. **Test** : un oubli de `versions.js` fait échouer la CI.
- [ ] 15.2 Test automatique : tout module JS importé figure dans `FILES` de `versions.js`. **Test** : un module ajouté sans être listé fait échouer le test.
- [ ] 15.3 Tests de logique supplémentaires : répétition espacée, série, prix, zodiaque, remise en ordre. **Test** : suite verte.
- [ ] 15.4 Tests d'interface (Playwright) : parcours accueil → partie → fin, hors ligne. **Test** : suite verte en CI.
- [ ] 15.5 Contrôle des données : ids uniques, couverture i18n 100 %, audio présent. **Test** : script d'audit sans erreur.
- [ ] 15.6 Alerte de quota `localStorage` et rappel de sauvegarde. **Test** : simuler un stockage presque plein.
- [ ] 15.7 Contrôle du poids : budget JS et taille du paquet voyage. **Test** : dépassement signalé.
- [ ] 15.8 Revue du contenu santé et traductions par un locuteur. **Test** : validation écrite.
- [ ] 15.9 Accessibilité : `aria-label` des boutons-icônes, dialogues, `aria-live`. **Test** : audit Lighthouse ≥ 90.

## Phase 16 — Publication

- [ ] 16.1 `node tools/versions.js` puis vérification `--check`. **Test** : aucun écart.
- [ ] 16.2 Publication sur GitHub Pages. **Test** : l'URL publique charge la dernière version.
- [ ] 16.3 Installation sur iPhone (« Sur l'écran d'accueil ») et usage en mode avion. **Test** : parcours complet hors ligne.
- [ ] 16.4 Mise à jour de bout en bout : republier, rouvrir l'app, vérifier la nouvelle version. **Test** : seul le diff est téléchargé.
