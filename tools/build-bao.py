# Convertit Bao (PNG 384 px) en WebP 320 px dans art/bao/ et l'ajoute à art/index.json (cache hors ligne)
import sys, os, json
from PIL import Image
src, dst = sys.argv[1], 'art/bao'
os.makedirs(dst, exist_ok=True)
names, total = [], 0
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'): continue
    im = Image.open(os.path.join(src, f)).convert('RGBA').resize((320, 320), Image.LANCZOS)
    n = f[:-4] + '.webp'
    im.save(os.path.join(dst, n), 'WEBP', quality=82, method=6)
    names.append('bao/' + n)
    total += os.path.getsize(os.path.join(dst, n))
idx = 'art/index.json'
lst = [n for n in json.load(open(idx)) if not n.startswith('bao/')] + names
json.dump(lst, open(idx, 'w'), ensure_ascii=False)
print(len(names), 'images,', round(total / 1024), 'Ko')
