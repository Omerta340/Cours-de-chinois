# Convertit le fond de carte en WebP (art/carte/fond.webp) et l'ajoute à art/index.json (cache hors ligne)
import sys, os, json
from PIL import Image
src = sys.argv[1]
os.makedirs('art/carte', exist_ok=True)
im = Image.open(os.path.join(src, 'fond.png')).convert('RGB')
im.save('art/carte/fond.webp', 'WEBP', quality=78, method=6)
idx = 'art/index.json'
lst = [n for n in json.load(open(idx)) if not n.startswith('carte/')] + ['carte/fond.webp']
json.dump(lst, open(idx, 'w'), ensure_ascii=False)
print('fond.webp', round(os.path.getsize('art/carte/fond.webp') / 1024), 'Ko')
