# Convertit les vignettes des superstitions (PNG) en WebP dans art/recits/ et les ajoute à art/index.json (cache hors ligne)
import sys, os, json
from PIL import Image
src, dst = sys.argv[1], 'art/recits'
names, total = [], 0
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'): continue
    im = Image.open(os.path.join(src, f)).convert('RGBA').resize((360, 360), Image.LANCZOS)
    n = f[:-4] + '.webp'
    im.save(os.path.join(dst, n), 'WEBP', quality=78, method=6)
    names.append('recits/' + n)
    total += os.path.getsize(os.path.join(dst, n))
idx = 'art/index.json'
lst = json.load(open(idx))
lst += [n for n in names if n not in lst]
json.dump(lst, open(idx, 'w'), ensure_ascii=False)
print(len(names), 'vignettes,', round(total / 1024), 'Ko')
