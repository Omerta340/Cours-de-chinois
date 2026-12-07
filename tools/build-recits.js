// Prépare les vignettes de l'histoire et de la mythologie (js/recits-encre.js) : PNG 288 px, puis WebP via tools/build-recits.py
// Usage (serveur local sur 8765) : node tools/build-recits.js <dossier_png> [planche.png]
const { chromium } = require('playwright');
const OUT = process.argv[2], SHEET = process.argv[3];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 8 });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(1200);
  const keys = await p.evaluate(async () => {
    const [a, r] = await Promise.all([import('/js/art-encre.js?' + Date.now()), import('/js/recits-encre.js?' + Date.now())]);
    window.__A = a; window.__R = r.RECITS;
    document.body.innerHTML = '<div id="box" style="position:fixed;left:0;top:0;width:48px;height:48px"></div>';
    document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent';
    return Object.keys(r.RECITS);
  });
  for (const k of keys) {
    await p.evaluate(k => { document.getElementById('box').innerHTML = `<svg viewBox="0 0 48 48" width="48" height="48" xmlns="http://www.w3.org/2000/svg">${window.__A.DEFS}${window.__R[k]}</svg>`; }, k);
    await p.waitForTimeout(30);
    await (await p.$('#box')).screenshot({ path: `${OUT}/${k}.png`, omitBackground: true });
  }
  if (SHEET) {
    const q = await b.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 1 });
    await q.setContent(`<body style="margin:0;background:#f4ede2;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:6px;padding:6px">${keys.map(k => `<div style="width:156px;text-align:center"><img src="data:image/png;base64,${require("fs").readFileSync(`${OUT}/${k}.png`).toString("base64")}" width="150" height="150"><br>${k}</div>`).join('')}</body>`);
    await q.waitForTimeout(500);
    await q.screenshot({ path: SHEET, fullPage: true });
  }
  console.log(keys.length, 'vignettes');
  await b.close();
})();
