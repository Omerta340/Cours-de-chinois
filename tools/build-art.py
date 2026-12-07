# Convertit les PNG en WebP dans art/ et écrit la liste art/index.json (pour le cache hors-ligne)
import sys, os, json
from PIL import Image
src, dst = sys.argv[1], 'art'
os.makedirs(dst, exist_ok=True)
names = []
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'): continue
    im = Image.open(os.path.join(src, f)).convert('RGBA')
    # Illustrations : 384 px à la préparation, enregistrées en 320 px (nettes, légères)
    if not f.startswith('decor') and f != 'papier.png' and im.width > 320:
        im = im.resize((320, 320), Image.LANCZOS)
    name = f[:-4] + '.webp'
    q = 80 if f.startswith('decor') else 82
    if f == 'papier.png': q = 45
    im.save(os.path.join(dst, name), 'WEBP', quality=q, method=6)
    names.append(name)
# Les sous-dossiers (jardin/, recits/) ont leurs propres scripts : on garde leurs entrées
old = [n for n in json.load(open(os.path.join(dst, 'index.json'))) if '/' in n] if os.path.exists(os.path.join(dst, 'index.json')) else []
json.dump(names + old, open(os.path.join(dst, 'index.json'), 'w'), ensure_ascii=False)
total = sum(os.path.getsize(os.path.join(dst, n)) for n in names)
print(len(names), 'images,', round(total / 1024), 'Ko')
