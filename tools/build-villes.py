# Convertit les dessins des villes (PNG 1080 × 660) en WebP dans art/villes/ et les ajoute à art/index.json (cache hors ligne)
import sys, os, json
from PIL import Image
src, dst = sys.argv[1], 'art/villes'
os.makedirs(dst, exist_ok=True)
names, total = [], 0
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'): continue
    im = Image.open(os.path.join(src, f)).convert('RGB').resize((900, 550), Image.LANCZOS)
    n = f[:-4] + '.webp'
    im.save(os.path.join(dst, n), 'WEBP', quality=72, method=6)
    names.append('villes/' + n)
    total += os.path.getsize(os.path.join(dst, n))
idx = 'art/index.json'
lst = [n for n in json.load(open(idx)) if not n.startswith('villes/')] + names
json.dump(lst, open(idx, 'w'), ensure_ascii=False)
print(len(names), 'villes,', round(total / 1024), 'Ko')
