// Les ombres portées du jardin (art/hd/ombre/*.webp) : la silhouette de chaque élément posé au sol, floue et plus pâle vers le haut,
// et leur table (js/ombres-table.js). À relancer quand un de ces dessins change : node tools/build-ombres.js
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process'), ouvre = require('./hd/navigateur.js');
const E = 2; // points par unité du dessin
(async () => {
  const { b, pages, racine } = await ouvre(1), p = pages[0], dir = path.join(racine, 'art/hd/ombre'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ombre-')), table = {}, file = [];
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const ids = await p.evaluate(async () => {
    const J = await import('/js/jardin-dessins.js');
    document.documentElement.style.background = document.body.style.background = 'transparent';
    document.body.innerHTML = `${J.DEFS}<svg id="s" style="position:fixed;left:0;top:0;overflow:hidden"></svg><style>*{animation:none!important}</style>`;
    window.montre = async (id, E) => {
      const s = document.getElementById('s'), dessin = J.drawItem(id, { season: 'ete', time: 'jour', lit: false, thumb: true }).replace(/<ellipse[^>]*gv-ombre[^>]*(\/>|><\/ellipse>)/g, '');
      s.innerHTML = `<g>${dessin}</g>`; const B = s.firstChild.getBBox(), x = Math.floor(B.x - 4), y = Math.floor(B.y - 4), w = Math.ceil(B.width + 8), h = Math.ceil(B.height + 8);
      s.setAttribute('viewBox', `${x} ${y} ${w} ${h}`); s.setAttribute('width', w * E); s.setAttribute('height', h * E);
      await Promise.all([...s.querySelectorAll('image')].map(i => new Promise(ok => { const m = new Image(); m.onload = m.onerror = ok; m.src = i.href.baseVal; })));
      await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
      return [x, y, w, h];
    };
    const EN_L_AIR = ['the', 'pies', 'hibou', 'abeilles']; // sur une table, une branche, ou en vol
    return Object.keys(J.ITEMS).filter(id => ['terre', 'rive'].includes(J.kindOf(id)) && !J.FIXES.has(id) && !EN_L_AIR.includes(id));
  });
  for (const id of ids) {
    const [x, y, w, h] = table[id] = await p.evaluate(([id, E]) => montre(id, E), [id, E]);
    await p.setViewportSize({ width: Math.max(400, w * E), height: Math.max(300, h * E) });
    await p.screenshot({ path: `${tmp}/${id}.png`, omitBackground: true, clip: { x: 0, y: 0, width: w * E, height: h * E } });
    file.push([`${tmp}/${id}.png`, `${dir}/${id}.webp`]);
  }
  await b.close();
  execFileSync('python3', ['-c', `import sys, json
from PIL import Image, ImageFilter, ImageChops
for a, b in json.load(sys.stdin):
    m = Image.open(a).convert('RGBA').getchannel('A'); w, h = m.size
    pale = Image.linear_gradient('L').resize((w, h)).point(lambda v: int(90 + v * 165 / 255))  # plus pâle loin du pied
    m = ImageChops.multiply(m.filter(ImageFilter.GaussianBlur(2.2)), pale).resize((max(1, w * 5 // 8), max(1, h * 5 // 8)), Image.LANCZOS)
    o = Image.new('RGBA', m.size, (12, 30, 32, 0)); o.putalpha(m); o.save(b, 'WEBP', quality=10, alpha_quality=80, method=6, exact=True)`], { input: JSON.stringify(file), stdio: ['pipe', 'inherit', 'inherit'] });
  fs.rmSync(tmp, { recursive: true });
  fs.writeFileSync(path.join(racine, 'js/ombres-table.js'), `// Fait par tools/build-ombres.js : élément du jardin → [x, y, largeur, hauteur] de son ombre\nexport const OMBRES = {\n${Object.keys(table).map(k => `${k}:${JSON.stringify(table[k])}`).join(',\n')}\n};\n`);
  console.log(`${file.length} ombres, ${Math.round(file.reduce((t, [, f]) => t + fs.statSync(f).size, 0) / 1024)} Ko`);
  ouvre.indexe();
})();
