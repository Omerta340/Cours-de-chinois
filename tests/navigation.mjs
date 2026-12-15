// Parcourt l'app dans un vrai navigateur : chaque onglet, chaque rubrique et vignette d'Explorer, chaque sous-liste.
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
await tab('explorer');
for (const g of await page.$$eval('.ex-chip', els => els.map(e => e.dataset.id))) {
  await tab('explorer'); await click(`.ex-chip[data-id="${g}"]`, 'rubrique ' + g);
  for (const to of await page.$$eval('.pin[data-to]', els => els.map(e => e.dataset.to))) {
    const open = async () => { await tab('explorer'); await click(`.ex-chip[data-id="${g}"]`, 'rubrique ' + g); await click(`.pin[data-to="${to}"]`, 'vignette ' + to); };
    await open();
    for (const s of await page.$$eval('#sheet.open .ex-res[data-to]', els => els.map(e => e.dataset.to))) {
      await click(`#sheet.open .ex-res[data-to="${s}"]`, 'entrée ' + s); await open();
    }
  }
}
// Loupe de l'en-tête : chercher depuis l'Accueil, puis ouvrir chaque sorte de résultat
for (const [q, act] of [['canard', 'cui-open'], ['bei', 'word'], ['pekin', 'city-open']]) {
  await tab('accueil'); await click('.search-btn', 'loupe'); await page.keyboard.type(q); await wait(300);
  await click(`#gs-results .ex-res[data-act="${act}"]`, `résultat ${act} pour « ${q} »`);
}
await b.close();
if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
console.log(`Navigation : ${clicks} touches, aucune erreur.`);
