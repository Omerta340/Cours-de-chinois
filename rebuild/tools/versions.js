// Empreintes des fichiers gardés hors ligne (versions.json) et nom du cache dans sw.js.
// À lancer avant chaque publication, depuis rebuild/ : node tools/versions.js  (--check : vérifie sans écrire)
// À chaque mise à jour, le téléphone ne retélécharge que les fichiers dont l'empreinte a changé.
const fs = require('fs'), crypto = require('crypto');
const hash = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 10);

// Les fichiers gardés hors ligne : un nouveau module s'ajoute ici.
// shortcut: ni art/ ni pack.json pour l'instant, à ajouter avec les phases qui les créent (illustrations, paquet voyage).
const FILES = [
  './', './index.html', './css/style.css', './fonts/fonts.css',
  './js/app.js', './js/core.js', './js/data.js', './js/pinyin.js', './js/trad.js', './js/hsk.js', './js/hsk-plus.js', './js/exemples.js', './js/i18n.js', './js/speech.js', './js/audio-index.js', './js/i18n/en.js', './js/i18n/es.js', './js/i18n/de.js', './js/i18n/en-contenu.js', './js/i18n/es-contenu.js', './js/i18n/de-contenu.js', './js/i18n/en-culture.js', './js/i18n/es-culture.js', './js/i18n/de-culture.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];

const versions = {};
for (const f of FILES) versions[f] = hash(fs.readFileSync(f === './' ? 'index.html' : f));
const json = JSON.stringify(versions, null, 1) + '\n';

// Le nom du cache change dès qu'un fichier ou le service worker lui-même change : c'est ce qui déclenche la mise à jour.
// shortcut: sw.js arrive à la tâche 1.1 ; sans lui, seul versions.json est géré.
const CACHE = /const CACHE = '[^']*';/;
const sw = fs.existsSync('sw.js') ? fs.readFileSync('sw.js', 'utf8') : null;
const next = sw && sw.replace(CACHE, `const CACHE = 'zhongwen-${hash(json + sw.replace(CACHE, ''))}';`);

const old = fs.existsSync('versions.json') ? fs.readFileSync('versions.json', 'utf8') : '';
if (process.argv.includes('--check')) {
  if (old !== json || next !== sw) { console.error('versions.json ou sw.js pas à jour : lancer node tools/versions.js'); process.exit(1); }
} else {
  fs.writeFileSync('versions.json', json);
  if (sw) fs.writeFileSync('sw.js', next);
  console.log(FILES.length, 'fichiers' + (sw ? ', ' + next.match(CACHE)[0] : ''));
}
