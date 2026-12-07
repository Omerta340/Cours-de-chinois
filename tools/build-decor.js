// Refait seulement le décor de montagnes du bas (PNG ×3 puis WebP qualité 80, comme build-art.py)
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const OUT = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const pd = await b.newPage({ viewport: { width: 400, height: 130 }, deviceScaleFactor: 3 });
  await pd.goto('http://localhost:8765/'); await pd.waitForTimeout(1200);
  await pd.evaluate(async () => {
    const E = await import('/js/art-encre.js?' + Date.now());
    document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent';
    document.body.innerHTML = `<div id="box" style="position:fixed;left:0;top:0;width:400px;height:130px">${E.DECOR_MOUNTAINS.replace('<svg ', '<svg width="400" height="130" ')}</div>`;
  });
  await pd.waitForTimeout(200);
  await (await pd.$('#box')).screenshot({ path: `${OUT}/decor-montagnes.png`, omitBackground: true });
  await b.close();
  execFileSync('python3', ['-c', `from PIL import Image\nImage.open('${OUT}/decor-montagnes.png').convert('RGBA').save('art/decor-montagnes.webp','WEBP',quality=80,method=6)`]);
  console.log('art/decor-montagnes.webp refait');
})();
