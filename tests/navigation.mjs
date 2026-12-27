// Parcourt l'app dans un vrai navigateur : chaque onglet, chaque section, chaque tuile et son retour.
// Échoue à la moindre erreur JavaScript. Lancer : node tests/navigation.mjs (Playwright et Chromium installés)
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'))); }

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg', webmanifest: 'application/manifest+json' };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
// Les fichiers du dépôt servis sans serveur ; rien ne part sur Internet
await ctx.route('https://app.test/**', r => {
  let p = decodeURIComponent(new URL(r.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
  r.fulfill({ status: 200, contentType: types[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
});
await ctx.route(u => !u.href.startsWith('https://app.test/'), r => r.abort());
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push(e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text()); });
await page.addInitScript(() => localStorage.setItem('zhongwen_onboarded', 'true'));
await page.goto('https://app.test/index.html'); await page.waitForTimeout(1500);

const wait = ms => page.waitForTimeout(ms);
const tab = async t => { await page.evaluate(() => document.querySelector('#sheet.open .sheet-x')?.click()); await page.click(`.tabbar button[data-tab="${t}"]`); await wait(250); };
let clicks = 0;
const click = async (sel, what) => { try { await page.click(sel, { timeout: 3000 }); clicks++; await wait(300); } catch { errs.push('impossible de toucher ' + what); } };

for (const t of ['apprendre', 'quiz', 'explorer', 'profil', 'accueil']) await tab(t);
// Chaque section d'un onglet et chacune de ses tuiles ; la flèche « retour » doit ramener là où est la tuile
const tuiles = () => page.$$eval('#view .lieu button[data-to]:not([disabled])', els => els.map(e => e.dataset.to));
let vues = 0;
for (const [t, sec] of [['apprendre', '[data-act="cours-sec"][data-id="outils"]'], ['quiz', '[data-act="quiz-sec"][data-id="jeux"]'], ['quiz', '[data-act="quiz-sec"][data-id="examens"]'], ['quiz', '[data-act="quiz-sec"][data-id="entrainement"]'], ['explorer'], ['profil', '[data-act="prof-sec"][data-id="moi"]'], ['profil', '[data-act="prof-sec"][data-id="collection"]'], ['profil', '[data-act="prof-sec"][data-id="amis"]']]) {
  const ouvre = async () => { await tab(t); if (sec) await click(sec, `section ${sec}`); };
  await ouvre();
  for (const to of await tuiles()) {
    await click(`#view [data-to="${to}"]`, 'tuile ' + to); vues++;
    if (await page.$('.back-btn')) { await click('.back-btn', 'retour de ' + to); if (!(await tuiles()).includes(to)) errs.push(`le retour de « ${to} » ne ramène pas à sa tuile`); } else await ouvre();
  }
}
if (vues < 20) errs.push(`seulement ${vues} tuiles trouvées`);
// Les groupes de mini-jeux
await tab('quiz'); await click('[data-act="quiz-sec"][data-id="jeux"]', 'mini-jeux');
if (!(await page.$('.lieu-foire'))) errs.push('aucun mini-jeu affiché');
// Loupe de l'en-tête : chercher depuis l'Accueil, puis ouvrir chaque sorte de résultat
for (const [q, act] of [['canard', 'cui-open'], ['bei', 'word'], ['pekin', 'city-open']]) {
  await tab('accueil'); await click('.search-btn', 'loupe'); await page.keyboard.type(q); await wait(300);
  await click(`#gs-results .ex-res[data-act="${act}"]`, `résultat ${act} pour « ${q} »`);
}
// Une liste personnelle : la créer, y mettre un mot, la retrouver dans la page
await tab('accueil'); await click('.search-btn', 'loupe'); await page.keyboard.type('merci'); await wait(300);
await click('#gs-results .ex-res[data-act="word"]', 'mot merci'); await click('[data-act="liste-choix"]', 'mettre dans une liste');
await page.fill('[data-input="liste-nouveau"]', 'Mon voyage'); await click('[data-act="liste-creer"]', 'créer la liste');
if (!(await page.$('.liste-puces .chip[aria-pressed="true"]')) || !(await page.evaluate(() => JSON.parse(localStorage.getItem('zhongwen_listes'))[0].mots.length))) errs.push('la liste personnelle n’a pas gardé son mot');
// Un mot absent de l'app et une liste collée ; le lien d'une liste est lu au démarrage par la même fonction
await page.evaluate(async () => { const c = await import('./js/core.js'); c.closeSheet(); Object.assign(c.state, { tab: 'mots', vocabTheme: JSON.parse(localStorage.getItem('zhongwen_listes'))[0].id, vocabMode: 'liste' }); c.rerender(false); });
await click('[data-act="liste-ajouter"]', 'ajouter des mots'); await click('[data-act="liste-coller"]', 'coller une liste');
await page.fill('#liste-texte', '火车 train\n王丽'); await click('[data-act="liste-lire"]', 'lire la liste collée');
await click('.liste-puces [data-act="perso-form"]', 'mot à compléter'); await page.fill('#perso-fr', 'prénom'); await click('[data-act="perso-garder"]', 'garder mon mot');
if (await page.evaluate(() => JSON.parse(localStorage.getItem('zhongwen_listes'))[0].mots.length + JSON.parse(localStorage.getItem('zhongwen_perso')).length) !== 4) errs.push('la liste collée n’a pas gardé ses mots');
await page.evaluate(async () => (await import('./js/core.js')).closeSheet());
// La page Confidentialité et son bouton de suppression
await page.evaluate(async () => (await import('./js/views/reglages.js')).openSettings('confidentialite')); await wait(300);
if (!(await page.$('[data-act="acct-erase"]'))) errs.push('la page Confidentialité ne propose pas de supprimer le compte');
await page.evaluate(async () => (await import('./js/core.js')).closeSheet()); await wait(300);
// Une panne est notée sur le téléphone (index.html) et proposée à l'envoi sur l'Accueil (views/report.js)
const avant = errs.length;
await page.evaluate(() => { setTimeout(() => { throw new Error('panne d’essai'); }); }); await wait(300);
errs.length = avant;
await tab('quiz'); await tab('accueil');
if (!(await page.$('.slim-row[data-act="open-reports"]'))) errs.push('la panne d’essai n’est pas proposée à l’envoi');
await b.close();
if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
console.log(`Navigation : ${clicks} touches, aucune erreur.`);
