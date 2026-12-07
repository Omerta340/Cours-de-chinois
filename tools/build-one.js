// Refait une seule illustration (ex. : node tools/build-one.js <dossier> panda) puis la convertit en WebP 320 px dans art/
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const [OUT, KEY] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 600, height: 600 }, deviceScaleFactor: 6 });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(1200);
  await p.evaluate(async k => {
    const m = await import('/js/art-encre.js?' + Date.now()); const bao = await import('/js/bao-encre.js?' + Date.now());
    const I = { ...m.ENCRE, ...bao.ICONES };
    document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent';
    document.body.innerHTML = `<div id="box" style="position:fixed;left:0;top:0;width:64px;height:64px"><svg viewBox="0 0 48 48" width="64" height="64" xmlns="http://www.w3.org/2000/svg">${m.DEFS}${I[k]}</svg></div>`;
  }, KEY);
  await p.waitForTimeout(100);
  await (await p.$('#box')).screenshot({ path: `${OUT}/${KEY}.png`, omitBackground: true });
  await b.close();
  execFileSync('python3', ['-c', `from PIL import Image\nim=Image.open('${OUT}/${KEY}.png').convert('RGBA').resize((320,320),Image.LANCZOS)\nim.save('art/${KEY}.webp','WEBP',quality=82,method=6)`]);
  console.log('art/' + KEY + '.webp refait');
})();
