#!/usr/bin/env python3
"""Capture des écrans de l'app dans Chromium (Playwright de Node, déjà installé) et liste les erreurs.
Usage : python3 .claude/skills/apercu/apercu.py accueil,jardin [--sortie DOSSIER] [options]  (voir SKILL.md)"""
import argparse, json, os, subprocess, sys, tempfile

ROOT = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, check=True).stdout.strip()
TABS = ['accueil', 'apprendre', 'mots', 'quiz', 'jeux', 'explorer', 'profil', 'boutique', 'voyage']
ECRANS = TABS + ['jardin', 'village', 'yeshi']

# Le navigateur se pilote en JavaScript : Playwright n'existe ici que pour Node.
JS = r"""
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const C = JSON.parse(process.argv[1]);
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg', webmanifest: 'application/manifest+json' };
const SVG = { jardin: '.garden-svg', village: '[data-garden-scroll="village"] svg', yeshi: '[data-garden-scroll="village-yeshi"] svg' };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: C.largeur, height: C.hauteur }, serviceWorkers: 'block', colorScheme: C.sombre ? 'dark' : 'light', reducedMotion: C.calme ? 'reduce' : 'no-preference' });
  await ctx.route('https://app.test/**', r => {
    const f = path.join(C.root, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: TYPES[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await ctx.route(u => !u.href.startsWith('https://app.test/'), r => r.abort());
  const page = await ctx.newPage();
  if (C.date) await page.clock.install({ time: new Date(C.date) });
  const errs = new Set();
  page.on('pageerror', e => errs.add(e.message));
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('navigator.vibrate')) errs.add(m.text()); });
  await page.addInitScript(lang => {
    localStorage.setItem('zhongwen_onboarded', 'true');
    if (lang) localStorage.setItem('zhongwen_settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('zhongwen_settings') || '{}'), lang }));
  }, C.langue);
  const q = [C.heure && 'jardin=' + C.heure, C.meteo && 'meteo=' + C.meteo].filter(Boolean).join('&');
  const url = 'https://app.test/index.html' + (q ? '?' + q : '');
  // --instant : toutes les animations arrêtées au même moment (images comparables, passants visibles)
  const fige = () => C.instant == null ? null : page.evaluate(t => { document.getAnimations().forEach(a => { a.pause(); a.currentTime = t; }); document.querySelectorAll('svg').forEach(s => { s.pauseAnimations?.(); s.setCurrentTime?.(t / 1000); }); }, C.instant * 1000);
  await page.goto(url); await page.waitForTimeout(1200);
  if (C.tout) await page.evaluate(async () => {
    const d = await import('./js/jardin-dessins.js'), g = {};
    for (const k of Object.keys(d.ITEMS)) g[k] = 20000;
    localStorage.setItem('zhongwen_garden', JSON.stringify(g));
    const v = {};
    for (const k of ['chaguan', 'mianguan', 'shuiguo', 'jiaozi', 'naicha', 'shudian', 'youju', 'yaodian', 'yinhang', 'jiudian', 'simiao', 'huochezhan', 'jiulou']) v[k] = 20000;
    localStorage.setItem('zhongwen_village', JSON.stringify(v));
  });
  fs.mkdirSync(C.sortie, { recursive: true });
  const planche = [];
  for (const e of C.ecrans) {
    await page.goto(url); await page.waitForTimeout(1200);
    await page.evaluate(async ([e, sec]) => {
      if (e === 'jardin') return (await import('./js/views/jardin.js')).openGarden();
      if (e === 'village' || e === 'yeshi') {
        (await import('./js/views/village.js')).openVillage();
        if (e === 'yeshi') document.querySelector('[data-act="village-zone"][data-z="yeshi"]')?.click();
        return;
      }
      const c = await import('./js/core.js');
      if (sec) c.state.voyage = { sec, sit: null, quiz: null };
      if (e === 'jeux') c.state.quizSec = 'jeux'; // les mini-jeux sont une section de S'exercer
      c.state.tab = e === 'jeux' ? 'quiz' : e; c.rerender(false); scrollTo(0, 0);
    }, [e, C.voyage]);
    await page.waitForTimeout(900);
    // Badges, trophées et trésors gagnés (avec --tout surtout) : on ferme leurs fenêtres une à une
    const OUVERT = '#reward.open [data-act="reward-close"], .tr-reveal.open [data-tr-close]';
    for (let i = 0; i < 30 && await page.evaluate(s => document.querySelector(s) !== null, OUVERT); i++) {
      await page.evaluate(s => document.querySelector(s)?.click(), OUVERT); await page.waitForTimeout(500);
    }
    await page.evaluate(() => document.querySelectorAll('.fx-layer').forEach(n => n.remove())); // confettis
    if (C.avant) { await page.evaluate(`(async () => { ${C.avant} })()`); await page.waitForTimeout(700); }
    const nom = e + (C.sombre ? '-sombre' : '') + (C.langue ? '-' + C.langue : '');
    const img = path.join(C.sortie, nom + '.png');
    if (!C.texte) await fige();
    if (!C.texte) planche.push({ b: (await page.screenshot({ path: img, fullPage: C.plein })).toString('base64'), w: C.largeur });
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    let ligne = `${e} : ${C.texte ? 'texte' : img} (débordement ${ov})`;
    if (C.large && SVG[e]) {
      const LW = C.morceaux ? C.morceaux * 1000 : 1600; // --morceaux : le décor à 1000 px par morceau, lisible
      const ok = await page.evaluate(([sel, LW]) => {
        const s = document.querySelector(sel); if (!s) return false;
        const c = s.cloneNode(true), [, , w, h] = c.getAttribute('viewBox').split(' ').map(Number);
        c.id = 'apercu-large'; c.setAttribute('width', LW); c.setAttribute('height', Math.round(LW * h / w));
        c.style.cssText = `width:${LW}px;height:${Math.round(LW * h / w)}px;max-width:none`;
        const d = document.createElement('div'); d.className = 'garden'; d.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#fff';
        d.append(c); document.body.append(d); return true;
      }, [SVG[e], LW]);
      if (ok) {
        await page.waitForTimeout(500);
        if (LW > C.largeur) await page.setViewportSize({ width: LW, height: Math.max(C.hauteur, 600) });
        await fige();
        const big = path.join(C.sortie, nom + '-large.png');
        planche.push({ b: (await page.locator('#apercu-large').screenshot({ path: big })).toString('base64'), w: LW });
        ligne += ` + ${big}`;
        if (C.morceaux) {
          const h = await page.evaluate(() => document.querySelector('#apercu-large').getBoundingClientRect().height);
          for (let i = 0; i < C.morceaux; i++) await page.screenshot({ path: path.join(C.sortie, `${nom}-large-${i + 1}.png`), clip: { x: i * 1000, y: 0, width: 1000, height: h } });
          ligne += ` (+ ${C.morceaux} morceaux : ${nom}-large-1.png…)`;
        }
        await page.setViewportSize({ width: C.largeur, height: C.hauteur });
      } else ligne += ' (décor introuvable)';
    }
    console.log(ligne);
    // Texte visible (fiche ouverte, sinon la vue) : bien moins cher qu'une image pour vérifier un contenu
    if (C.texte) console.log((await page.evaluate(() => (document.querySelector('#sheet.open #sheet-content') || document.querySelector('#view')).innerText))
      .split('\n').map(l => l.trim()).filter(Boolean).join(' | ').slice(0, 1500));
  }
  // Une seule image pour tout voir, à moitié de taille : une lecture au lieu de plusieurs
  if (C.planche && planche.length) {
    const p2 = await ctx.newPage();
    await p2.setViewportSize({ width: 1600, height: 400 });
    await p2.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;gap:4px;align-items:flex-start;background:#fff">${planche.map(x => `<img src="data:image/png;base64,${x.b}" width="${x.w / 2}">`).join('')}</body>`);
    await p2.waitForTimeout(300);
    const pl = path.join(C.sortie, 'planche.png');
    await p2.screenshot({ path: pl, fullPage: true });
    console.log('planche :', pl);
  }
  console.log(errs.size ? 'erreurs :\n- ' + [...errs].join('\n- ') : 'erreurs : aucune');
  await b.close();
  process.exit(errs.size ? 1 : 0);
})().catch(e => { console.error('ÉCHEC :', e.message.split('\n')[0]); process.exit(2); });
"""

p = argparse.ArgumentParser(description='Capture des écrans de l’app.')
p.add_argument('ecrans', help='liste séparée par des virgules : ' + ','.join(ECRANS))
p.add_argument('--sortie', default=os.path.join(tempfile.gettempdir(), 'apercu'))
p.add_argument('--largeur', type=int, default=390)
p.add_argument('--hauteur', type=int, default=844)
p.add_argument('--sombre', action='store_true')
p.add_argument('--langue', choices=['en', 'es', 'de'])
p.add_argument('--heure', choices=['jour', 'soir', 'nuit', 'aube'])
p.add_argument('--date')
p.add_argument('--tout', action='store_true')
p.add_argument('--voyage')
p.add_argument('--avant')
p.add_argument('--calme', action='store_true')
p.add_argument('--plein', action='store_true')
p.add_argument('--large', action='store_true')
p.add_argument('--morceaux', type=int, help='avec --large : le décor coupé en N images de 1000 px')
p.add_argument('--instant', type=float, help='secondes : fige toutes les animations à cet instant')
p.add_argument('--meteo', choices=['pluie', 'clair'])
p.add_argument('--texte', action='store_true')
p.add_argument('--planche', action='store_true')
a = p.parse_args()
ecrans = [e.strip() for e in a.ecrans.split(',') if e.strip()]
bad = [e for e in ecrans if e not in ECRANS]
if a.morceaux and not a.large:
    a.large = True
if bad:
    sys.exit(f'Écran inconnu : {", ".join(bad)}. Choix : {", ".join(ECRANS)}')

conf = {**vars(a), 'ecrans': ecrans, 'root': ROOT, 'sortie': os.path.abspath(a.sortie)}
npm_root = subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip()
env = {**os.environ, 'NODE_PATH': npm_root}
sys.exit(subprocess.run(['node', '-e', JS, json.dumps(conf)], env=env, cwd=ROOT).returncode)
