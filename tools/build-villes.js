// Découpe les 16 villes en calques pour les animer : le ciel, les fonds, les pièces mobiles (art/villes/vif/*.webp) et leur plan (js/villes-calques.js).
//   node tools/build-villes.js [ville]   ville : une seule, par sa clé (tons, saluer…) ; à relancer après chaque changement de js/villes-encre.js
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), ouvre = require('./hd/navigateur.js');
(async () => {
  const { b, pages, racine } = await ouvre(), dossier = path.join(racine, 'art/villes/vif'), plan = path.join(racine, 'js/villes-calques.js');
  const cles = await pages[0].evaluate(async () => Object.keys((await import('/js/villes-encre.js')).VILLES_DESSINS)), file = cles.filter(k => !process.argv[2] || k === process.argv[2]);
  const P = fs.existsSync(plan) ? JSON.parse(fs.readFileSync(plan, 'utf8').match(/= (\{.*\});/s)[1]) : {}, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'villes-')), faites = [];
  fs.mkdirSync(dossier, { recursive: true });
  await Promise.all(pages.map(async p => {
    for (let k; (k = file.shift());) {
      const r = await p.evaluate(async k => { const { calquesVille } = await import('/tools/hd/villes.js'), { VILLES_DESSINS } = await import('/js/villes-encre.js'), { info, images } = await calquesVille(VILLES_DESSINS[k]()); return { info, images: images.map(([n, c]) => [n, c.toDataURL().slice(22)]) }; }, k);
      P[k] = r.info;
      for (const [n, d] of r.images) { const png = path.join(tmp, `${k}-${n}.png`); fs.writeFileSync(png, Buffer.from(d, 'base64')); faites.push([png, path.join(dossier, `${k}-${n}.webp`), n === 'c' ? 82 : 76, n === 'c' ? 900 : 0]); }
    }
  }));
  await b.close();
  execFileSync('python3', ['-c', `import sys, json
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
def f(a):
    i = Image.open(a[0])
    if a[3]: i = i.convert('RGB').resize((a[3], round(a[3] * i.height / i.width)), Image.LANCZOS)
    i.save(a[1], 'WEBP', quality=a[2], method=6, alpha_quality=80)
with ThreadPoolExecutor(4) as p: list(p.map(f, json.load(sys.stdin)))`], { input: JSON.stringify(faites), stdio: ['pipe', 'inherit', 'inherit'] });
  fs.rmSync(tmp, { recursive: true });
  fs.writeFileSync(plan, `// Fabriqué par tools/build-villes.js : le plan des calques de chaque ville (du fond vers l'avant), repère du dessin 360 × 220.\n// L : [quoi, réglages, [x, y, l, h] dans le dessin, [x, y, l, h] dans l'image des pièces]\nexport const CALQUES = ${JSON.stringify(Object.fromEntries(cles.filter(k => P[k]).map(k => [k, P[k]])))};\n`);
  console.log(`${faites.length} images, ${faites.reduce((t, f) => t + Math.round(fs.statSync(f[1]).size / 1024), 0)} Ko`);
})();
