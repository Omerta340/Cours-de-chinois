// Fabrique les images en haute définition avec le peintre de tools/hd.
//   node tools/build-hd.js [motif]           jardin et village (art/hd/*.webp) ; motif : seulement les images dont le nom le contient
//   node tools/build-hd.js --encre [motif]   Bao, mascottes, icônes, récits, trésors, cadres, villes, carte (art/…), depuis les dessins de js/*-encre.js
//   --vers DOSSIER : écrit ailleurs, pour un essai
// L'encodage WebP passe par Python (Pillow) : un tiers plus léger que celui du navigateur, à qualité égale.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), ouvre = require('./hd/navigateur.js');
const args = process.argv.slice(2), prend = (n, v) => { const i = args.indexOf(n); return i < 0 ? '' : args.splice(i, v ? 2 : 1)[v ? 1 : 0]; };
const encre = prend('--encre'), vers = prend('--vers', 1), motif = args[0] || '', liste = `/tools/hd/${encre ? 'encre' : 'liste'}.js`;
(async () => {
  const { b, pages, racine } = await ouvre(), dossier = vers || path.join(racine, encre ? 'art' : 'art/hd');
  const file = await pages[0].evaluate(async ([l, m]) => Object.keys((await import(l)).IMAGES).filter(n => n.includes(m)), [liste, motif]), n0 = file.length;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hd-')), faites = [];
  await Promise.all(pages.map(async p => {
    for (let n; (n = file.shift());) {
      const r = await p.evaluate(async ([l, n]) => { const [peindre, q, qa] = (await import(l)).IMAGES[n], c = await peindre(); return [c.toDataURL().slice(22), q, qa || 0.6]; }, [liste, n]).catch(e => (console.log('ÉCHEC', n, e.message.slice(0, 300)), null));
      if (!r) { process.exitCode = 1; continue; }
      const png = path.join(tmp, `${faites.length}.png`); faites.push([png, path.join(dossier, `${n}.webp`), Math.round(r[1] * 100), Math.round(r[2] * 100)]);
      fs.writeFileSync(png, Buffer.from(r[0], 'base64')); fs.mkdirSync(path.dirname(faites.at(-1)[1]), { recursive: true });
    }
  }));
  await b.close();
  execFileSync('python3', ['-c', `import sys, json
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
def f(a): Image.open(a[0]).save(a[1], 'WEBP', quality=a[2], method=6, alpha_quality=a[3])
with ThreadPoolExecutor(4) as p: list(p.map(f, json.load(sys.stdin)))`], { input: JSON.stringify(faites), stdio: ['pipe', 'inherit', 'inherit'] });
  fs.rmSync(tmp, { recursive: true });
  const ko = f => Math.round(fs.statSync(f).size / 1024);
  if (motif && n0 < 40) for (const [, f] of faites) console.log(`${path.basename(f)} ${ko(f)} Ko`);
  console.log(`${n0} image(s), ${faites.reduce((t, [, f]) => t + ko(f), 0)} Ko`);
  if (!vers) ouvre.indexe();
})();
