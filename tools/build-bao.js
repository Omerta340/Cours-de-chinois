// Prépare Bao en entier (js/bao-encre.js) : PNG 384 px (96 × 4) + planche d'aperçu ; puis tools/build-bao.py pour les WebP
const { chromium } = require('playwright');
const OUT = process.argv[2], SHEET = process.argv[3];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 4 });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(1200);
  const keys = await p.evaluate(async () => {
    const [a, r] = await Promise.all([import('/js/art-encre.js?' + Date.now()), import('/js/bao-encre.js?' + Date.now())]);
    window.__A = a; window.__B = r.BAO;
    document.body.innerHTML = '<div id="box" style="position:fixed;left:0;top:0;width:96px;height:96px"></div>';
    document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent';
    return Object.keys(r.BAO);
  });
  for (const k of keys) {
    await p.evaluate(k => { document.getElementById('box').innerHTML = `<svg viewBox="0 0 96 96" width="96" height="96" xmlns="http://www.w3.org/2000/svg">${window.__A.DEFS}${window.__B[k]}</svg>`; }, k);
    await p.waitForTimeout(40);
    await (await p.$('#box')).screenshot({ path: `${OUT}/${k}.png`, omitBackground: true });
  }
  if (SHEET) {
    const q = await b.newPage({ viewport: { width: 1100, height: 500 }, deviceScaleFactor: 1 });
    const img = k => `data:image/png;base64,${require('fs').readFileSync(`${OUT}/${k}.png`).toString('base64')}`;
    await q.setContent(`<body style="margin:0;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:8px;padding:8px;background:#f4ede2">
      ${keys.map(k => `<div style="text-align:center"><img src="${img(k)}" width="200" height="200"><br>${k}</div>`).join('')}
      ${keys.map(k => `<div style="text-align:center;width:80px"><span style="display:grid;place-items:center;width:62px;height:62px;border-radius:50%;background:#fdf9f2;box-shadow:0 4px 12px rgba(0,0,0,.12);margin:auto"><img src="${img(k)}" width="50" height="50"></span>62 px</div>`).join('')}</body>`);
    await q.waitForTimeout(400);
    await q.screenshot({ path: SHEET, fullPage: true });
  }
  console.log(keys.length, 'images de Bao');
  await b.close();
})();
