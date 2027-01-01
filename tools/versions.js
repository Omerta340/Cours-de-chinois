// Empreintes des fichiers gardés hors ligne (versions.json) et nom du cache dans sw.js.
// À lancer avant chaque publication, depuis le dépôt : node tools/versions.js  (--check : vérifie sans écrire)
// À chaque mise à jour, le téléphone ne retélécharge que les fichiers dont l'empreinte a changé
// (GitHub Pages change la date de tous les fichiers à chaque publication : elle ne peut pas servir).
const fs = require('fs'), crypto = require('crypto');
const hash = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 10);

// Les fichiers de l'app gardés hors ligne : un nouveau module s'ajoute ici. Les illustrations viennent de art/index.json.
const FILES = [
  './', './index.html', './css/style.css', './fonts/fonts.css',
  './js/app.js', './js/core.js', './js/hd.js', './js/hd-table.js', './js/ombres-table.js', './js/betes-table.js', './js/bao-fin.js', './js/pantin.js', './js/ambiance.js', './js/theatre.js', './sons/murmure.mp3', './sons/juste.mp3', './sons/faux.mp3', './sons/piece.mp3', './sons/onglet.mp3', './sons/ins/zheng.mp3', './sons/ins/erhu.mp3', './sons/ins/dizi.mp3', './sons/ins/harpe.mp3', './sons/ins/basse.mp3', './sons/ins/ruan.mp3', './sons/ins/pipa.mp3', './sons/ins/tympanon.mp3', './sons/ins/boite.mp3', './sons/ins/cloche.mp3', './sons/ins/xiao.mp3', './sons/ins/xun.mp3', './sons/ins/hulusi.mp3', './sons/ins/sheng.mp3', './sons/ins/matou.mp3', './sons/ins/voix.mp3', './sons/annonce.mp3', './js/fluide.js', './js/reponse.js', './js/ouverture.js', './js/ouvertures.js', './js/vif.js', './js/recits-vifs.js', './js/villes-vives.js', './js/villes-calques.js', './js/store.js', './js/data.js', './js/hsk-plus.js', './js/pinyin.js', './js/trad.js', './js/traduire.js', './js/mail.js', './js/rappel.js', './js/ecoute.js', './js/audio-index.js', './js/writer.js', './js/speech.js', './js/tons-voix.js', './js/tons-reseau.js', './art/index.json', './js/views/duels.js', './js/views/semaine.js', './js/game.js',
  './js/views/aide.js', './js/views/confidentialite.js', './js/views/listes.js', './js/perso.js', './js/views/neuf.js', './js/liste-texte.js', './js/views/accueil.js', './js/views/tons.js', './js/views/mots.js', './js/views/logique.js', './js/views/quiz.js', './js/views/reglages.js', './js/views/record.js', './js/views/fiches.js', './js/views/profil.js', './js/views/brevets.js', './js/views/lecture.js', './js/views/report.js', './js/views/onboarding.js', './js/views/jeux.js', './js/views/extras.js', './js/views/carte.js', './js/views/partage.js', './js/fx.js', './js/fetes.js', './js/charts.js', './js/hsk.js', './js/exemples.js', './js/views/hsk-examen.js',
  './js/scenes.js', './js/views/role.js', './js/decoupe.js', './js/views/texte.js', './js/causer.js', './js/views/causer.js', './js/views/virelangues.js', './js/views/ensemble.js', './js/annee.js', './js/views/annee.js', './js/poemes.js', './js/paysages.js', './js/views/poemes.js', './js/chansons.js', './js/views/karaoke.js', './js/views/soir.js', './js/ombres.js', './js/views/ombres.js', './js/lecteur-photo.js', './js/nouvelan.js', './js/views/nouvelan.js', './js/nom.js', './js/views/nom.js', './js/views/ecouter.js', './js/jumeaux.js', './js/mesure.js', './js/views/zodiaque.js', './js/views/pinceau.js', './js/views/jardin.js', './js/views/explorer.js', './js/views/evenements.js', './js/views/amis.js', './js/views/voyage.js', './js/voyage.js', './js/art.js', './js/views/compte.js', './js/energie.js', './js/serie.js', './js/views/serie.js', './js/views/boutique.js', './js/config.js', './js/amis-sync.js', './js/jardin-dessins.js', './js/jardin-decors.js', './js/views/village.js', './js/village-dessins.js', './js/recits.js', './js/views/recits.js', './js/villes.js', './js/musique.js', './js/musiques.js', './js/particules.js', './js/tresors.js', './js/views/tresors.js', './js/horsligne.js', './js/sante.js', './js/cordes.js', './js/victoire.js', './js/traits.js', './js/superstitions.js', './js/cuisine.js', './js/cuisine-recettes.js', './js/epingles.js', './js/views/saison.js', './js/cours.js', './js/views/cours.js', './js/i18n.js', './js/exemples-charge.js', './js/i18n/en-exemples.js', './js/i18n/es-exemples.js', './js/i18n/de-exemples.js', './js/i18n/en-cours.js', './js/i18n/es-cours.js', './js/i18n/de-cours.js', './js/i18n/en.js', './js/i18n/es.js', './js/i18n/de.js', './js/i18n/en-contenu.js', './js/i18n/es-contenu.js', './js/i18n/de-contenu.js', './js/i18n/en-culture.js', './js/i18n/es-culture.js', './js/i18n/de-culture.js',
  './vendor/hanzi-writer.min.js', './manifest.webmanifest', './jour.html', './jour.webmanifest', './icons/logo.webp', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './pack.json',
];
// Empreintes des sons et tracés du voyage (pack.json) : l'app retélécharge seule ceux qui ont changé (js/horsligne.js)
const idx = fs.readFileSync('js/audio-index.js', 'utf8');
const liste = nom => JSON.parse(idx.match(new RegExp(`export const ${nom} = new Set\\((\\[.*\\])\\);`))[1]);
const pack = {};
for (const t of liste('HAS_AUDIO')) pack[`audio/${t}.mp3`] = hash(fs.readFileSync(`audio/${t}.mp3`));
const phrases = [...fs.readFileSync('js/exemples.js', 'utf8').matchAll(/^  '[^']+': \['([^']+)', '/gm)].map(m => m[1]); // voix ajoutées par js/exemples.js
for (const t of [...new Set([...liste('HAS_VOIX'), ...phrases])].sort()) pack[`voix/${t}.mp3`] = hash(fs.readFileSync(`voix/${t}.mp3`));
for (const c of JSON.parse(fs.readFileSync('strokes/index.json', 'utf8'))) pack[`strokes/${c}.json`] = hash(fs.readFileSync(`strokes/${c}.json`));
const packJson = JSON.stringify(pack) + '\n';
const oldPack = fs.existsSync('pack.json') ? fs.readFileSync('pack.json', 'utf8') : '';
if (!process.argv.includes('--check')) fs.writeFileSync('pack.json', packJson);

const files = [...FILES, ...JSON.parse(fs.readFileSync('art/index.json', 'utf8')).map(n => `./art/${n}`)];
const sw = fs.readFileSync('sw.js', 'utf8');
const versions = {};
for (const f of files) versions[f] = hash(f === './pack.json' ? packJson : fs.readFileSync(f === './' ? 'index.html' : f));
const json = JSON.stringify(versions, null, 1) + '\n';
// Le nom du cache change dès qu'un fichier ou le service worker lui-même change : c'est ce qui déclenche la mise à jour
const CACHE = /const CACHE = '[^']*';/;
const next = sw.replace(CACHE, `const CACHE = 'zhongwen-${hash(json + sw.replace(CACHE, ''))}';`);

const old = fs.existsSync('versions.json') ? fs.readFileSync('versions.json', 'utf8') : '';
if (process.argv.includes('--check')) {
  if (old !== json || next !== sw || oldPack !== packJson) { console.error('versions.json, pack.json ou sw.js pas à jour : lancer node tools/versions.js'); process.exit(1); }
} else {
  fs.writeFileSync('versions.json', json); fs.writeFileSync('sw.js', next);
  console.log(files.length, 'fichiers,', next.match(CACHE)[0]);
}
