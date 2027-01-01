// Fabrique l'identité de l'app (tools/hd/marque.js) : icons/logo.webp et les icônes PNG, l'aperçu du lien, art/titre.webp, art/plaque.webp et art/demarrage.webp.
//   node tools/build-marque.js [nom] [--vers DOSSIER]
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), ouvre = require('./hd/navigateur.js');
const args = process.argv.slice(2), v = args.indexOf('--vers'), vers = v < 0 ? '' : args.splice(v, 2)[1];
// fichier → [peintre de marque.js, ses réglages, côté final ou 0]
const IMAGES = {
  'icons/logo.webp': ['logo', [512], 0], 'icons/icon-512.png': ['logo', [512, { marge: 0.14, cadre: false }], 0], 'icons/icon-192.png': ['logo', [576, { cadre: false }], 192], 'icons/apple-touch-icon.png': ['logo', [540, { cadre: false }], 180],
  'art/titre.webp': ['titre', [], 0], 'art/demarrage.webp': ['demarrage', [], 0], 'art/plaque.webp': ['plaque', [], 0], 'icons/apercu.jpg': ['apercu', [], 0],
};
(async () => {
  const { b, pages, racine } = await ouvre(3), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'marque-')), faites = [], file = Object.entries(IMAGES).filter(([n]) => n.includes(args[0] || ''));
  await Promise.all(pages.map(async p => { for (let e; (e = file.shift());) {
    const [n, [f, a, cote]] = e, png = path.join(tmp, `${path.basename(n)}.png`), sortie = path.join(vers || racine, n);
    fs.writeFileSync(png, Buffer.from(await p.evaluate(async ([f, a]) => (await (await import('/tools/hd/marque.js'))[f](...a)).toDataURL().slice(22), [f, a]), 'base64'));
    fs.mkdirSync(path.dirname(sortie), { recursive: true }); faites.push([png, sortie, cote]);
  } }));
  await b.close();
  execFileSync('python3', ['-c', `import sys, json
from PIL import Image
for png, sortie, cote in json.load(sys.stdin):
    i = Image.open(png)
    if cote: i = i.resize((cote, cote), Image.LANCZOS)
    if sortie.endswith('.webp'): i.save(sortie, 'WEBP', quality=80, method=6, alpha_quality=90)
    elif sortie.endswith('.jpg'): i.convert('RGB').save(sortie, quality=84, optimize=True, progressive=True)
    else: i.convert('RGB').quantize(256, dither=Image.Dither.FLOYDSTEINBERG).save(sortie, optimize=True)`], { input: JSON.stringify(faites), stdio: ['pipe', 'inherit', 'inherit'] });
  fs.rmSync(tmp, { recursive: true });
  for (const [, f] of faites) console.log(`${path.basename(f)} ${Math.round(fs.statSync(f).size / 1024)} Ko`);
  if (!vers) ouvre.indexe();
})();
