// Prépare les illustrations : chaque dessin de js/art-encre.js devient une image (PNG 384 px, puis WebP via tools/build-art.py)
// Le panda (image de profil) vient de js/bao-encre.js (ICONES), pour avoir le même visage que Bao.
// Usage (depuis le dépôt, serveur local sur 8765) : node tools/build-art.js <dossier_png>
const { chromium } = require('playwright');
const OUT = process.argv[2];
(async () => {
  const b = await chromium.launch();
  // Illustrations : 64 px × 6 = 384 px, nettes sur les écrans d'iPhone
  const p = await b.newPage({ viewport: { width: 600, height: 600 }, deviceScaleFactor: 6 });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(1200);
  const keys = await p.evaluate(async () => {
    const m = await import('/js/art-encre.js?' + Date.now());
    const bao = await import('/js/bao-encre.js?' + Date.now());
    window.__E = m; window.__I = { ...m.ENCRE, ...bao.ICONES };
    document.body.innerHTML = '<div id="box" style="position:fixed;left:0;top:0;width:64px;height:64px"></div>';
    document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent';
    document.querySelectorAll('.decor,.decor-scene').forEach(e => e.remove());
    return Object.keys(window.__I);
  });
  for (const k of keys) {
    await p.evaluate(k => { document.getElementById('box').innerHTML = `<svg viewBox="0 0 48 48" width="64" height="64" xmlns="http://www.w3.org/2000/svg">${window.__E.DEFS}${window.__I[k]}</svg>`; }, k);
    await p.waitForTimeout(30);
    await (await p.$('#box')).screenshot({ path: `${OUT}/${k}.png`, omitBackground: true });
  }
  // Décor : le tableau du haut et les montagnes du bas (échelle 3), le grain du papier
  const pd = await b.newPage({ viewport: { width: 400, height: 240 }, deviceScaleFactor: 3 });
  await pd.goto('http://localhost:8765/'); await pd.waitForTimeout(1200);
  await pd.evaluate(async () => { window.__E = await import('/js/art-encre.js?' + Date.now()); document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; });
  for (const [name, w, h, key] of [['decor-scene', 400, 240, 'DECOR_SCENE'], ['decor-montagnes', 400, 130, 'DECOR_MOUNTAINS']]) {
    await pd.setViewportSize({ width: w, height: h });
    await pd.evaluate(([w, h, key]) => { document.body.innerHTML = `<div id="box" style="position:fixed;left:0;top:0;width:${w}px;height:${h}px">${window.__E[key].replace('<svg ', `<svg width="${w}" height="${h}" `)}</div>`; }, [w, h, key]);
    await pd.waitForTimeout(200);
    await (await pd.$('#box')).screenshot({ path: `${OUT}/${name}.png`, omitBackground: true });
  }
  const p1 = await b.newPage({ viewport: { width: 160, height: 160 }, deviceScaleFactor: 1 });
  await p1.setContent(`<html><body style="margin:0;background:transparent">${await p.evaluate(() => window.__E.PAPER_GRAIN)}</body></html>`);
  await p1.screenshot({ path: `${OUT}/papier.png`, omitBackground: true });
  console.log(keys.length, 'illustrations');
  await b.close();
})();
