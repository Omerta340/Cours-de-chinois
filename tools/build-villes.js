// Prépare les dessins des villes (js/villes-encre.js) : PNG 1080 × 660, puis WebP via tools/build-villes.py
// Usage (depuis le dépôt, serveur local sur 8765) : node tools/build-villes.js <dossier_png> [planche.png]
const { chromium } = require('playwright');
const OUT = process.argv[2], SHEET = process.argv[3];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 400, height: 260 }, deviceScaleFactor: 3 });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(1200);
  const keys = await p.evaluate(async () => {
    const m = await import('/js/villes-encre.js?' + Date.now());
    window.__V = m.VILLES_DESSINS;
    document.body.innerHTML = '<div id="box" style="position:fixed;left:0;top:0;width:360px;height:220px"></div>';
    return Object.keys(m.VILLES_DESSINS);
  });
  for (const k of keys) {
    await p.evaluate(k => { document.getElementById('box').innerHTML = window.__V[k]().replace('<svg ', '<svg width="360" height="220" '); }, k);
    await p.waitForTimeout(60);
    await (await p.$('#box')).screenshot({ path: `${OUT}/${k}.png` });
  }
  if (SHEET) {
    const q = await b.newPage({ viewport: { width: 1480, height: 900 }, deviceScaleFactor: 1 });
    await q.setContent(`<body style="margin:0;background:#f4ede2;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:8px;padding:8px">${keys.map(k => `<div style="width:360px;text-align:center"><img src="data:image/png;base64,${require('fs').readFileSync(`${OUT}/${k}.png`).toString('base64')}" width="360" height="220"><br>${k}</div>`).join('')}</body>`);
    await q.waitForTimeout(500);
    await q.screenshot({ path: SHEET, fullPage: true });
  }
  console.log(keys.length, 'villes');
  await b.close();
})();
