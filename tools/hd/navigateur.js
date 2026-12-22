// Quatre pages d'un navigateur sans fenêtre, qui servent les fichiers du dépôt (pour les outils build-hd.js et build-objets.js)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const racine = path.resolve(__dirname, '../..');
const TYPES = { js: 'text/javascript', html: 'text/html', json: 'application/json', css: 'text/css', webp: 'image/webp', woff2: 'font/woff2' };
module.exports = async (n = 4) => {
  const b = await chromium.launch(), ctx = await b.newContext();
  await ctx.route('https://hd.test/**', r => {
    const u = decodeURIComponent(new URL(r.request().url()).pathname), f = path.join(racine, u);
    if (u === '/') return r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><body>' });
    if (!f.startsWith(racine) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: TYPES[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  const pages = await Promise.all(Array.from({ length: n }, async () => { const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERREUR', e.message)); await p.goto('https://hd.test/'); await p.evaluate(() => { window.webp = async (c, q) => { const b = await new Promise(r => c.toBlob(r, 'image/webp', q)); return new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }); }; }); return p; }));
  return { b, pages, racine };
};
// Les images de art/hd dans la liste des fichiers gardés hors ligne
module.exports.indexe = () => {
  const f = path.join(racine, 'art/index.json'), L = d => fs.readdirSync(path.join(racine, 'art', d)).filter(n => n.endsWith('.webp')).sort().map(n => `${d}/${n}`);
  fs.writeFileSync(f, JSON.stringify([...JSON.parse(fs.readFileSync(f, 'utf8')).filter(n => !n.startsWith('hd/')), ...L('hd'), ...L('hd/o'), ...L('hd/b')]));
};
