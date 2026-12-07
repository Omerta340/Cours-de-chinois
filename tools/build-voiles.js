// Prépare le voile de nuages (js/nuages-encre.js) : PNG 240 px puis WebP dans art/voiles/, ajoutés à art/index.json
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const OUT = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 300, height: 300 }, deviceScaleFactor: 2.4 });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(1200);
  const ids = await p.evaluate(async () => {
    const m = await import('/js/nuages-encre.js?' + Date.now()); window.__V = m.VOILES;
    document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent';
    document.body.innerHTML = '<div id="box" style="position:fixed;left:0;top:0;width:100px;height:100px"></div>';
    return Object.keys(m.VOILES);
  });
  for (const id of ids) {
    await p.evaluate(id => { document.getElementById('box').innerHTML = window.__V[id]().replace('<svg ', '<svg width="100" height="100" '); }, id);
    await p.waitForTimeout(60);
    await (await p.$('#box')).screenshot({ path: `${OUT}/voile-${id}.png`, omitBackground: true });
  }
  await b.close();
  fs.mkdirSync('art/voiles', { recursive: true });
  execFileSync('python3', ['-c', `
import os, json
from PIL import Image
src='${OUT}'; names=[]
for f in sorted(os.listdir(src)):
    if not f.startswith('voile-') or not f.endswith('.png'): continue
    Image.open(os.path.join(src,f)).convert('RGBA').save('art/voiles/'+f[:-4]+'.webp','WEBP',quality=84,method=6)
    names.append('voiles/'+f[:-4]+'.webp')
idx='art/index.json'; lst=[n for n in json.load(open(idx)) if not n.startswith('voiles/')]+names
json.dump(lst, open(idx,'w'), ensure_ascii=False)
print(len(names),'voiles,', round(sum(os.path.getsize('art/'+n) for n in names)/1024),'Ko')`], { stdio: 'inherit' });
})();
