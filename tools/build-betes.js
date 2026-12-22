// Peint les bêtes du jardin et le dragon du défilé (art/hd/b/*.webp) et écrit leur table (js/betes-table.js).
//   node tools/build-betes.js [bête…]   (sans nom : toutes)   --vers DOSSIER : une planche d'essai, sans rien changer à l'app
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), ouvre = require('./hd/navigateur.js');
const args = process.argv.slice(2), i = args.indexOf('--vers'), vers = i < 0 ? '' : args.splice(i, 2)[1];
(async () => {
  const { b, pages, racine } = await ouvre(), dir = vers || path.join(racine, 'art/hd/b'), fTable = vers ? path.join(vers, 'table.json') : path.join(racine, 'js/betes-table.js');
  fs.mkdirSync(dir, { recursive: true });
  const tout = await pages[0].evaluate(async () => Object.entries((await import('/tools/hd/betes.js')).BETES).flatMap(([n, B]) => Object.keys(B.p).map(p => [n, p])));
  const table = fs.existsSync(fTable) ? JSON.parse(fs.readFileSync(fTable, 'utf8').match(/\{.*\}/s)[0]) : {}, file = tout.filter(([n]) => !args.length || args.includes(n)), n0 = file.length, png = [];
  await Promise.all(pages.map(async p => {
    for (let q; (q = file.shift());) {
      const r = await p.evaluate(async ([n, k]) => { const o = (await import('/tools/hd/betes.js')).peinsBete(n, k); return [o.c.toDataURL().slice(22), o.pos, o.bord]; }, q).catch(e => (console.log('ÉCHEC', q.join('-'), e.message.split('\n').slice(0, 3).join(' ')), null));
      if (!r) { process.exitCode = 1; continue; }
      const nom = q.join('-'); if (r[2]) console.log('COUPÉ par son cadre :', nom);
      table[nom] = r[1]; png.push([path.join(dir, `${nom}.png`), path.join(dir, `${nom}.webp`)]); fs.writeFileSync(png.at(-1)[0], Buffer.from(r[0], 'base64'));
    }
  }));
  const noms = new Set(tout.map(q => q.join('-')));
  for (const n in table) if (!noms.has(n)) { delete table[n]; fs.rmSync(path.join(dir, `${n}.webp`), { force: true }); }
  execFileSync('python3', ['-c', `import sys, json, os
from PIL import Image
for a, b in json.load(sys.stdin):
    Image.open(a).save(b, 'WEBP', quality=80, method=6, alpha_quality=80); os.remove(a)`], { input: JSON.stringify(png), stdio: ['pipe', 'inherit', 'inherit'] });
  const L = Object.keys(table).sort().map(k => `"${k}":${JSON.stringify(table[k])}`).join(',\n');
  fs.writeFileSync(fTable, vers ? `{${L}}` : `// Fait par tools/build-betes.js : pièce → [x, y, largeur, hauteur] de son image\nexport const BETES = {\n${L}\n};\n`);
  console.log(`${n0} pièces peintes, ${Object.keys(table).length} en tout, ${Math.round(Object.keys(table).reduce((s, n) => s + fs.statSync(path.join(dir, `${n}.webp`)).size, 0) / 1024)} Ko`);
  await b.close();
  if (!vers) ouvre.indexe();
})();
