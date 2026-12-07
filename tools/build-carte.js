// Peint le fond de la carte (js/carte-encre.js) en PNG 800 × 1000, puis WebP via tools/build-carte.py
const { chromium } = require('playwright');
const OUT = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 400, height: 500 }, deviceScaleFactor: 2.6 });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(1200);
  await p.evaluate(async () => {
    const m = await import('/js/carte-encre.js?' + Date.now());
    document.body.innerHTML = `<div id="box" style="position:fixed;left:0;top:0;width:400px;height:500px">${m.CARTE_FOND.replace('<svg ', '<svg width="400" height="500" ')}</div>`;
  });
  await p.waitForTimeout(300);
  await (await p.$('#box')).screenshot({ path: `${OUT}/fond.png` });
  console.log('fond de carte prêt');
  await b.close();
})();
