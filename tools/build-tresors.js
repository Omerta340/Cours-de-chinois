// Prépare les trésors (js/tresors-encre.js) : vignettes de vitrine (384 px) et accessoires portés par Bao (384 px)
// Usage (serveur local sur 8765) : node tools/build-tresors.js <dossier_png> [planche.png]
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2], SHEET = process.argv[3];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 6 });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(1500);
  const keys = await p.evaluate(async () => {
    const [a, t, bao] = await Promise.all([import('/js/art-encre.js?' + Date.now()), import('/js/tresors-encre.js?' + Date.now()), import('/js/bao-encre.js?' + Date.now())]);
    window.__A = a; window.__T = t; window.__B = bao.BAO;
    document.body.innerHTML = '<div id="box" style="position:fixed;left:0;top:0;width:64px;height:64px"></div>'; document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent';
    return { objets: Object.keys(t.OBJETS), portes: Object.entries(t.PORTES).map(([k, v]) => [k, Object.keys(v)]) };
  });
  const shot = async name => { await p.waitForTimeout(40); await (await p.$('#box')).screenshot({ path: `${OUT}/${name}.png`, omitBackground: true }); };
  // Vitrine : trésors et créatures (64 × 64)
  for (const k of keys.objets) {
    await p.evaluate(k => { const b = document.getElementById('box'); b.style.width = b.style.height = '64px'; b.innerHTML = `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">${window.__A.DEFS}${window.__T.OBJETS[k]}</svg>`; }, k);
    await shot(k);
  }
  // Accessoires : chaque couche seule (pour l'accueil), puis Bao qui les porte (pour la vitrine)
  await p.setViewportSize({ width: 900, height: 900 });
  for (const [k, layers] of keys.portes) {
    for (const l of layers) {
      await p.evaluate(([k, l]) => { const b = document.getElementById('box'); b.style.width = b.style.height = '64px'; b.innerHTML = `<svg viewBox="0 0 96 96" width="64" height="64" xmlns="http://www.w3.org/2000/svg">${window.__A.DEFS}${window.__T.PORTES[k][l]}</svg>`; }, [k, l]);
      await shot(`porte-${k}-${l}`);
    }
    await p.evaluate(k => { const P = window.__T.PORTES[k]; const b = document.getElementById('box'); b.innerHTML = `<svg viewBox="0 0 96 96" width="64" height="64" xmlns="http://www.w3.org/2000/svg">${window.__A.DEFS}${P.dessous || ''}${window.__B['bao-forme']}${P.dessus || ''}</svg>`; }, k);
    await shot(k);
  }
  if (SHEET) {
    const all = [...keys.objets, ...keys.portes.map(([k]) => k)];
    const q = await b.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1 });
    const img = k => `data:image/png;base64,${fs.readFileSync(`${OUT}/${k}.png`).toString('base64')}`;
    await q.setContent(`<body style="margin:0;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:6px;padding:6px;background:#f4ede2">${all.map(k => `<div style="width:142px;text-align:center"><img src="${img(k)}" width="136" height="136"><br>${k}</div>`).join('')}</body>`);
    await q.waitForTimeout(400);
    await q.screenshot({ path: SHEET, fullPage: true });
  }
  console.log(keys.objets.length, 'objets,', keys.portes.length, 'accessoires');
  await b.close();
})();
