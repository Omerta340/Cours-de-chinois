// Vignettes des superstitions (js/recits-encre.js) : PNG 288 px pour les clés données, et une planche
// Usage : node tools/build-sup.js <dossier_png> <planche.png> cle1,cle2,...
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2], SHEET = process.argv[3], KEYS = process.argv[4].split(',');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 8 });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(1200);
  await p.evaluate(async () => {
    const [a, r] = await Promise.all([import('/js/art-encre.js?' + Date.now()), import('/js/recits-encre.js?' + Date.now())]);
    window.__A = a; window.__R = r.RECITS;
    document.body.innerHTML = '<div id="box" style="position:fixed;left:0;top:0;width:48px;height:48px"></div>';
    document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent';
    await document.fonts.load('16px WenKai', '八福'); await document.fonts.load('700 10px Lora', '0123456789');
  });
  for (const k of KEYS) {
    await p.evaluate(k => { document.getElementById('box').innerHTML = `<svg viewBox="0 0 48 48" width="48" height="48" xmlns="http://www.w3.org/2000/svg">${window.__A.DEFS}${window.__R[k]}</svg>`; }, k);
    await p.waitForTimeout(60);
    await (await p.$('#box')).screenshot({ path: `${OUT}/${k}.png`, omitBackground: true });
  }
  const q = await b.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 1 });
  await q.setContent(`<body style="margin:0;background:#f4ede2;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:6px;padding:6px">${KEYS.map(k => `<div style="width:156px;text-align:center"><img src="data:image/png;base64,${fs.readFileSync(`${OUT}/${k}.png`).toString('base64')}" width="150" height="150"><br>${k}</div>`).join('')}</body>`);
  await q.waitForTimeout(400);
  await q.screenshot({ path: SHEET, fullPage: true });
  console.log(KEYS.length, 'vignettes');
  await b.close();
})();
