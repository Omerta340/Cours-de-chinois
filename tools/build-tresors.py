# Convertit les trésors (PNG 384 px) en WebP 320 px dans art/tresors/ et les ajoute à art/index.json
import sys, os, json
from PIL import Image
src, dst = sys.argv[1], 'art/tresors'
os.makedirs(dst, exist_ok=True)
names, total = [], 0
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'): continue
    im = Image.open(os.path.join(src, f)).convert('RGBA').resize((320, 320), Image.LANCZOS)
    n = f[:-4] + '.webp'
    im.save(os.path.join(dst, n), 'WEBP', quality=82, method=6)
    names.append('tresors/' + n)
    total += os.path.getsize(os.path.join(dst, n))
idx = 'art/index.json'
lst = [n for n in json.load(open(idx)) if not n.startswith('tresors/')] + names
json.dump(lst, open(idx, 'w'), ensure_ascii=False)
print(len(names), 'images,', round(total / 1024), 'Ko')
