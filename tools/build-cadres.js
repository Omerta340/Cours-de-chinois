// Prépare les cadres (js/cadres-encre.js) : PNG 360 px puis WebP dans art/cadres/, ajoutés à art/index.json
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const OUT = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 400, height: 400 }, deviceScaleFactor: 3 });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(1200);
  const ids = await p.evaluate(async () => {
    const m = await import('/js/cadres-encre.js?' + Date.now()); window.__C = m.CADRES;
    document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent';
    document.body.innerHTML = '<div id="box" style="position:fixed;left:0;top:0;width:120px;height:120px"></div>';
    return Object.keys(m.CADRES);
  });
  for (const id of ids) {
    await p.evaluate(id => { document.getElementById('box').innerHTML = window.__C[id]().replace('<svg ', '<svg width="120" height="120" '); }, id);
    await p.waitForTimeout(60);
    await (await p.$('#box')).screenshot({ path: `${OUT}/${id}.png`, omitBackground: true });
  }
  await b.close();
  fs.mkdirSync('art/cadres', { recursive: true });
  execFileSync('python3', ['-c', `
import os, json
from PIL import Image
src='${OUT}'; names=[]
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'): continue
    Image.open(os.path.join(src,f)).convert('RGBA').save('art/cadres/'+f[:-4]+'.webp','WEBP',quality=84,method=6)
    names.append('cadres/'+f[:-4]+'.webp')
idx='art/index.json'; lst=[n for n in json.load(open(idx)) if not n.startswith('cadres/')]+names
json.dump(lst, open(idx,'w'), ensure_ascii=False)
print(len(names),'cadres,', round(sum(os.path.getsize('art/'+n) for n in names)/1024),'Ko')`], { stdio: 'inherit' });
})();
