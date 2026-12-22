// Repeint les objets, animaux et maisons du jardin et du village (art/hd/o/*.webp) et écrit leur table (js/hd-table.js).
// À relancer quand un de leurs dessins change : node tools/build-objets.js   (seuls les morceaux nouveaux sont peints ; --tout : tous)
const fs = require('fs'), path = require('path'), ouvre = require('./hd/navigateur.js'), tout = process.argv.includes('--tout');
(async () => {
  const { b, pages, racine } = await ouvre(), dir = path.join(racine, 'art/hd/o'), fTable = path.join(racine, 'js/hd-table.js');
  fs.mkdirSync(dir, { recursive: true });
  const avant = tout ? {} : JSON.parse((fs.readFileSync(fTable, 'utf8').match(/\{.*\}/s) || ['{}'])[0]);
  const liste = await pages[0].evaluate(async () => (await import('/tools/hd/objets.js')).morceaux());
  const table = {}, file = []; let poids = 0;
  for (const [k, s, l] of liste) if (avant[k] && fs.existsSync(`${dir}/${k}.webp`)) table[k] = avant[k]; else file.push([k, s, l]);
  const n0 = file.length;
  await Promise.all(pages.map(async p => {
    while (file.length) {
      const lot = file.splice(0, 12);
      const res = await p.evaluate(async lot => { const { peins } = await import('/tools/hd/objets.js'); const o = []; for (const [k, s, l] of lot) { try { const r = await peins(k, s, l); o.push([k, r && await webp(r.c, l ? 0.72 : 0.84), r?.pos]); } catch (e) { o.push([k, null, null, `${e.message} ${s.slice(0, 160)}`]); } } return o; }, lot);
      for (const [k, d, pos, err] of res) { if (err) { console.log('ÉCHEC', k, err); process.exitCode = 1; } if (!d) continue; const buf = Buffer.from(d, 'base64'); poids += buf.length; fs.writeFileSync(`${dir}/${k}.webp`, buf); table[k] = pos; }
    }
  }));
  for (const f of fs.readdirSync(dir)) if (!table[f.slice(0, -5)]) fs.unlinkSync(`${dir}/${f}`); // les morceaux qui ne servent plus
  const cles = Object.keys(table).sort();
  fs.writeFileSync(fTable, `// Fait par tools/build-objets.js : morceau → [x, y, largeur, hauteur] de son image\nexport const TABLE = {\n${cles.map(k => `"${k}":${JSON.stringify(table[k])}`).join(',\n')}\n};\n`);
  console.log(`${liste.length} morceaux, ${n0} à peindre, ${cles.length} images, ${Math.round(poids / 1024)} Ko`);
  await b.close();
  ouvre.indexe();
})();
