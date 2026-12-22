// Fabrique les images en haute définition du jardin et du village (art/hd/*.webp) avec le peintre de tools/hd.
//   node tools/build-hd.js [motif]     ex. : node tools/build-hd.js sol   (seulement les images dont le nom contient « sol »)
const fs = require('fs'), path = require('path'), ouvre = require('./hd/navigateur.js'), motif = process.argv[2] || '';
(async () => {
  const { b, pages, racine } = await ouvre();
  const file = await pages[0].evaluate(async m => Object.keys((await import('/tools/hd/liste.js')).IMAGES).filter(n => n.includes(m)), motif), n0 = file.length;
  fs.mkdirSync(path.join(racine, 'art/hd'), { recursive: true });
  let poids = 0;
  await Promise.all(pages.map(async p => {
    for (let n; (n = file.shift());) {
      const r = await p.evaluate(async n => { const [peindre, q] = (await import('/tools/hd/liste.js')).IMAGES[n], c = await peindre(); return [await webp(c, q), c.width, c.height]; }, n).catch(e => (console.log('ÉCHEC', n, e.message.slice(0, 300)), null));
      if (!r) { process.exitCode = 1; continue; }
      const buf = Buffer.from(r[0], 'base64'); poids += buf.length;
      fs.writeFileSync(path.join(racine, `art/hd/${n}.webp`), buf);
      if (motif) console.log(`${n} ${r[1]}×${r[2]} ${Math.round(buf.length / 1024)} Ko`);
    }
  }));
  console.log(`${n0} image(s), ${Math.round(poids / 1024)} Ko`);
  await b.close();
  ouvre.indexe();
})();
