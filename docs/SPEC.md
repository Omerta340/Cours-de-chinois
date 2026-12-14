# Zhōngwén · 学中文 — Spécification technique

Document de référence de l'application **telle qu'elle existe**. Il décrit le périmètre fonctionnel, l'architecture, les données, les contraintes et la façon de la publier. Il ne prescrit aucune évolution.

## 1. Vue d'ensemble

| | |
|---|---|
| **But** | Apprendre le chinois pour préparer un voyage en Chine (débutants complets). |
| **Public** | Francophones, avec interface complète en anglais, espagnol et allemand. |
| **Forme** | PWA installable (iPhone : Safari › « Sur l'écran d'accueil »), plein écran, 100 % hors ligne après la première ouverture. |
| **Modèle** | Gratuite, sans publicité, compte facultatif (sauvegarde en ligne et amis). |
| **Hébergement** | Site statique sur GitHub Pages (`omerta340.github.io/Cours-de-chinois`). |
| **Contenu** | 16 unités × 4 parties, 604 mots (19 thèmes), vocabulaire HSK 1 à 6, phrases d'exemple (HSK 3 : 262, HSK 4 : 588), 24 trésors, 9 fêtes, 12 mythes, 18 superstitions, 15 périodes d'histoire, 16 villes. |

## 2. Contraintes

### 2.1 Techniques
- **Aucune étape de build** : JavaScript en modules ES natifs, servis tels quels. Aucun bundler, aucun framework, aucun `package.json`.
- **Une seule dépendance tierce** : `vendor/hanzi-writer.min.js` (tracé des caractères), licence dans `vendor/`.
- **Navigateur cible** : Safari iOS récent d'abord (Chrome/Firefox desktop et Android en second). Modules ES, Service Worker, Web Audio, Web Speech, `crypto.subtle`, `localStorage`, Cache API requis.
- **Hors ligne** : toute fonctionnalité d'apprentissage doit marcher sans réseau. Seuls amis, duels et sauvegarde en ligne exigent Internet.
- **Réseau chinois lent ou filtré** : repli sur la copie locale si le réseau traîne ; aucun CDN ni police distante (polices dans `fonts/`).
- **Zoom désactivé** (pincement, double touche, focus des champs) ; la lisibilité passe par le réglage « Taille du texte ».
- **Poids** : app ≈ 1,5 Mo de JS ; audio 6,9 Mo, voix 67 Mo, tracés 18 Mo, illustrations 7,9 Mo. Le paquet « voyage » (sons + tracés) fait ≈ 25 Mo et se télécharge à la demande.

### 2.2 Produit
- **Vie privée** : tout vit sur l'appareil par défaut (`localStorage`, préfixe `zhongwen_`). Aucun suivi, aucune publicité.
- **Données serveur minimales** : carte d'ami (pseudo, image, chiffres de progrès, ≤ 4 000 octets) et sauvegarde **chiffrée côté client**.
- **Accessibilité** : `aria-label` sur les boutons-icônes, `aria-live` pour toasts et XP, dialogues `role="dialog"`, taille du texte réglable, couleurs de tons désactivables.
- **Langue du code et des commentaires** : français.

## 3. Architecture

### 3.1 Structure du dépôt

```
index.html            Coquille : en-tête, <main id="view">, barre d'onglets, feuille modale, toasts
manifest.webmanifest  PWA (standalone, thème #c23b22, icônes 192/512)
sw.js                 Service Worker (cache hors ligne par empreintes)
versions.json         Empreintes SHA-1 (10 car.) de chaque fichier gardé hors ligne
pack.json             Liste des sons/tracés du paquet « voyage »
css/style.css         Feuille de style unique
fonts/                Polices locales
icons/                Logo SVG, icônes PNG, apple-touch-icon
art/ audio/ voix/ strokes/   Illustrations WebP, sons, voix naturelles, tracés
js/                   Modules « moteur » et données
js/views/             Un module par écran
js/i18n/              en / es / de : interface, -contenu, -culture
vendor/               hanzi-writer
tests/logique.mjs     Tests Node sans dépendance
tools/                Générateurs d'illustrations (JS/Python) et versions.js
docs/                 Captures d'écran, scripts SQL Supabase, ce document
```

### 3.2 Couches
1. **Coquille** (`index.html`) : `modulepreload` des modules critiques, des dictionnaires de la langue choisie (lus dans `localStorage` avant le chargement du module) ; splash ; barre du haut (série, pièces, réglages) ; cinq onglets.
2. **Cœur** (`core.js`, `store.js`, `app.js`) :
   - `core.js` : `load/save` (localStorage JSON), `settings`, `speak*`, feuille modale (`openSheet`), toasts, `rerender` via `hooks.render`, utilitaires DOM/pinyin.
   - `store.js` : progression et répétition espacée, activité du jour, statistiques.
   - `app.js` : routeur d'onglets et délégation d'événements par `data-act`.
3. **Données** (`data.js`, `hsk.js`, `hsk-plus.js`, `exemples.js`, `scenes.js`, `recits.js`, `fetes.js`, `villes.js`, `tresors.js`, `superstitions.js`, `cuisine.js`, `sante.js`, `voyage.js`) : contenu pédagogique et culturel en dur.
4. **Vues** (`js/views/*.js`) : chaque écran exporte une fonction `viewXxx` qui rend du HTML dans `#view` ou dans la feuille modale.
5. **Rendu graphique** (`art*.js`, `*-encre.js`, `jardin-*.js`, `charts.js`, `fx.js`) : illustrations (WebP + SVG générés) et effets.
6. **Audio** (`speech.js`, `tons-voix.js`, `audio-index.js`, `musique.js`, `cordes.js`) : voix humaine enregistrée, voix naturelle pré-générée, synthèse de l'appareil en dernier recours ; musique au guzheng synthétisée (Web Audio).
7. **Serveur facultatif** (`amis-sync.js`, `config.js`) : Supabase par RPC.

### 3.3 Navigation
Cinq onglets : **Accueil**, **Apprendre** (série), **Jouer**, **Explorer**, **Profil**. L'app s'ouvre toujours sur l'accueil. Réglages via la roue dentée, boutique via les pièces, détail de la semaine via la série.

### 3.4 Internationalisation
- Français = langue source dans le code ; `tx('…')` traduit une chaîne via les dictionnaires `en`, `es`, `de`.
- Trois fichiers par langue : interface, contenu (mots, dialogues, exercices), culture (fêtes, histoire, mythes, villes).
- Seule la langue choisie est préchargée. Les explications de prononciation sont réécrites par langue.
- Option « caractères traditionnels » (`trad.js`, `showHz`).

## 4. Fonctionnalités

### 4.1 Apprendre
- **Série** : 16 unités, 4 parties (3 mélanges d'exercices + brevet). Déblocage progressif, test de placement de 2 min.
- **Types d'exercices** : découvrir un mot, sens, écoute, caractère/ton, paires minimales (买/卖), compréhension de phrase, remise en ordre, prononciation, écoute-répétition, tracé.
- **Indices** (sauf Expert et examens) : −40 %, −65 %, −80 % d'XP.
- **Prononciation** : analyse de la courbe de hauteur de la voix (micro), comparaison à la mélodie attendue par syllabe, 1 à 3 étoiles, phrase réussie à 2 syllabes justes sur 3.
- **Tracé** : trois étapes (observer, suivre la flèche, de mémoire), noms des traits, étoiles.
- **Répétition espacée** : niveaux 0 à 6, intervalles `[0,1,2,4,7,15,30]` jours ; réponse juste = niveau + 1, erreur = niveau 0 ; « maîtrisé » à partir du niveau 3. Partie « Mes erreurs ».
- **Sauvegarde après chaque réponse**.
- **Bibliothèque** : tons, 604 mots en 19 thèmes + 4 thèmes parcours, caractères, grammaire, histoires, fiches de révision, rubrique HSK 1 à 6, Explorer en mosaïque avec recherche.

### 4.2 Jouer
Entraînement rapide (10 questions, 4 niveaux), mini-jeux (paires, pluie de caractères, course de tons, assembleur, « Quel est le sens ? », dictée, prix), examens impériaux et examens HSK, duels entre amis.

### 4.3 Voyage
Phrases de survie par situation (à écouter, cocher, afficher en grand), adresse d'hôtel en chinois, liste de préparation, carte santé et urgences en chinois, compte à rebours, jeu de rôle (6 scènes à Pékin), téléchargement du paquet hors ligne.

### 4.4 Culture
9 fêtes (événements datés), zodiaque (date réelle du Nouvel An chinois), calligraphie notée, proverbes 成语 (recueil), histoire (frise de 15 étapes), 12 mythes, 18 superstitions, carte illustrée de la série (16 villes, Muraille, route de la soie, Grand Canal, « Voyage dans le temps »).

### 4.5 Jeu et récompenses
- **Énergie** de Bao (`MAX_ENERGY`), XP, pièces, série de jours avec objectif quotidien, lanterne de protection, encens (XP ×2 pendant 30 min).
- **Jardin du lettré** : grandit avec la progression, varie avec l'heure et la saison, mode Aménager, koï, carte postale, jardin d'ami, musique et ambiance sonore coupables.
- **Boutique** : marchand parlant, marchandage à l'oral (−20 %), promo du jour (−30 %), cinq rayons (Bao, objets, images, couleurs, cadres), « Mon envie ».
- **24 trésors** (3 raretés) obtenus par exploit ou trouvaille ; accessoires portés par Bao ; trophées, brevets, grades, passeport, mot du jour en fond d'écran.
- **Bilan hebdomadaire** (lundi) et défis du jour.

### 4.6 Social et compte
- **Amis** : carte d'ami à numéro de 8 caractères (`[A-Z2-9]`), échange par code ou mise à jour automatique via serveur ; `MAX_FRIENDS` amis.
- **Duels** : 10 questions identiques, l'ami a 3 jours pour jouer ; historique 2 semaines.
- **Sauvegarde en ligne** : voir §6. **Sauvegarde fichier** et import possibles sans serveur.

### 4.7 Réglages
Sept catégories avec résumé : Son, Voix et vitesse, Affichage (taille du texte, thème, couleurs des tons, caractères traditionnels), Apprentissage (objectif, nouveaux mots par jour), Compte, Mes données, À propos.

## 5. Données locales

Stockage : `localStorage`, clés `zhongwen_<nom>`, valeurs JSON, via `load(clé, défaut)` / `save(clé, valeur)`. `onSave` permet d'écouter les écritures (déclenche la sauvegarde en ligne).

Clés observées (liste non exhaustive) : `settings` (rate, colors, trad, goal, newPerDay, human, voice, theme, lang, autoplay…), `progress` (`{idMot: {l: niveau, d: jourProchaineRévision}}`, ancien format numérique migré), `activity` (`{jour: {n, ok}}`), `compte` (`{id, created}`), `village`, `amiSecret` (24 caractères aléatoires via `crypto.getRandomValues`).

- Les jours sont des entiers (jours depuis 1970, fuseau local) via `today()`.
- **Tout ajout de clé doit être inclus dans l'export/sauvegarde** pour ne pas être perdu au changement d'appareil.
- Aucune migration versionnée globale : les anciens formats sont convertis à la lecture.

## 6. Serveur (Supabase, facultatif)

Si `AMIS_SERVEUR.url` ou `.cle` est vide, l'app fonctionne sans serveur et les amis passent par des codes.

- **Configuration** : `js/config.js` (URL du projet + clé *publishable*, publique par conception).
- **Client** : `amis-sync.js`, appels `POST /rest/v1/rpc/<fonction>`, timeout 8 s, `keepalive` pour les envois en quittant l'app.
- **Modèle** : aucune table accessible directement (RLS activé, `revoke all` pour `anon`/`authenticated`) ; tout passe par des fonctions `security definer`.
- **Tables** : `cartes` (id, carte jsonb, secret_hash bcrypt, maj), `sauvegardes`, `duels` (+ index sur `de` et `a`), compteur d'essais de récupération.
- **Fonctions** : `publier_carte`, lecture de cartes par numéro, `sauver`, `recuperer`, `lancer_duel`, `mes_duels`, `jouer_duel`, `secret_ok` (interne, exécution retirée aux rôles publics).
- **Authentification** : secret local de 24 caractères ; seul son hash (`crypt`/`gen_salt('bf')`) est stocké.
- **Sauvegarde chiffrée** : AES-GCM, clé dérivée du mot de passe par PBKDF2 (SHA-256) sur l'appareil ; le serveur ne garde qu'un bloc illisible et un jeton de lecture dérivé. Gestion de conflit : refus si le serveur est plus récent que `p_maj`. Limite : 10 essais ratés par heure et par compte.
- **Mise en place** : exécuter `docs/serveur-amis.sql` puis `docs/serveur-sauvegarde-duels.sql` dans le SQL Editor.

## 7. Hors ligne et mises à jour (`sw.js`)

- **Cache applicatif** `zhongwen-<empreinte>` : toute l'app et les illustrations, listées dans `versions.json`.
- **Mise à jour différentielle** : à l'installation, un fichier dont l'empreinte n'a pas changé est recopié depuis l'ancien cache ; seuls les fichiers modifiés sont retéléchargés (`fetch` avec `cache: 'reload'`). Nécessaire car GitHub Pages renouvelle la date de tous les fichiers à chaque publication.
- **Cache `zhongwen-voyage`** : sons et tracés (`/audio|voix|strokes/…`) téléchargés à la demande, **jamais effacé** par une mise à jour.
- **Requêtes** : même origine → réseau avec `no-cache` et repli sur le cache ; réseau lent → copie locale.
- **Vérification d'intégrité** du paquet voyage par empreinte SHA-1 (`horsligne.js`).

## 8. Audio

Ordre de priorité pour lire un texte : enregistrement de locuteur chinois (500+ mots, `audio/`) → voix naturelle pré-générée (`voix/`, identique sur tous les appareils) → synthèse vocale de l'appareil (`chineseVoices`, réglable). Vitesse réglable (défaut 0,75). Les phrases des dialogues, histoires, voyage, jeu de rôle et fêtes sont lues par la voix naturelle, fidèle au pinyin affiché. Lecture automatique désactivable (`autoplay`).

## 9. Outillage, tests et publication

- **Tests** : `node tests/logique.mjs` (Node 20+, sans dépendance). Simule un navigateur minimal et vérifie la logique critique : sauvegarde chiffrée, codes d'ami, série de jours, missions du village. Aucun test d'interface automatisé.
- **Génération d'illustrations** : `tools/build-*.js|py` (art, Bao, cadres, carte, décors, récits, trésors, villes, voiles) produisent les fichiers de `art/` et les modules `*-encre.js`.
- **Avant chaque publication** : `node tools/versions.js` régénère `versions.json` et le nom du cache dans `sw.js` (`--check` vérifie sans écrire). Tout **nouveau module doit être ajouté à la liste `FILES`** de ce script, sinon il n'est pas disponible hors ligne.
- **Déploiement** : push sur la branche publiée de GitHub Pages, aucun pipeline CI.

## 10. Risques et points d'attention

1. **Oubli de `versions.js`** : les utilisateurs gardent l'ancienne version (ou un module manque hors ligne).
2. **Poids croissant** : chaque ajout de voix ou d'illustrations alourdit le dépôt et le paquet voyage.
3. **`localStorage` seul** : limité (~5 Mo) et effaçable par iOS après une longue inactivité hors PWA installée ; la sauvegarde est le seul filet.
4. **Pas de CI ni de tests d'interface** : seule la logique de `tests/logique.mjs` est protégée.
5. **Clé publishable dans le dépôt** : normal, mais la sécurité repose entièrement sur les fonctions SQL et le RLS ; toute nouvelle table doit suivre le même schéma (RLS + `revoke` + fonction `security definer`).
6. **Taille des fichiers** : `data.js`, `hsk*.js`, `exemples.js` et l'i18n sont volumineux ; modifier à la main est risqué.
7. **Contenu culturel et médical** : la carte santé et les traductions sont informatives ; à relire par un locuteur avant tout usage d'urgence.

## 11. Hors périmètre actuel

Pas d'application native, pas de publicité ni de paiement, pas de reconnaissance vocale côté serveur, pas de comptes à e-mail, pas de CI, pas de bundler.
