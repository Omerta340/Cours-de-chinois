#!/usr/bin/env python3
"""Traductions en / es / de de l'app.
  traduire.py manque [fichiers.js…]   textes tx('…') sans traduction (défaut : .js modifiés depuis le dernier commit)
  traduire.py ajouter <fichier.json | ->   {"clé": ["en", "es", "de"]} ajoutées à js/i18n/<langue>.js, sans doublon"""
import json, os, re, subprocess, sys

ROOT = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, check=True).stdout.strip()
os.chdir(ROOT)
LANGS = ['en', 'es', 'de']
TX = re.compile(r"""\btx\(\s*(?:'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)")""")
KEY = re.compile(r'^\s*("(?:[^"\\]|\\.)*")\s*:', re.M)


def unescape(s):
    return re.sub(r'\\(.)', r'\1', s)  # \' \" \\ : seuls échappements utilisés dans les textes


def textes(src):
    return {unescape(a or b) for a, b in TX.findall(src)}


def cles(path):
    return {json.loads(k) for k in KEY.findall(open(path, encoding='utf-8').read())} if os.path.exists(path) else set()


def manque(files):
    if not files:
        out = subprocess.run(['git', 'status', '--porcelain'], capture_output=True, text=True).stdout
        files = [l[3:] for l in out.splitlines() if l[3:].endswith('.js') and '/i18n/' not in l]
    dicts = {l: cles(f'js/i18n/{l}.js') | cles(f'js/i18n/{l}-contenu.js') | cles(f'js/i18n/{l}-culture.js') for l in LANGS}
    n = 0
    for f in files:
        for t in sorted(textes(open(f, encoding='utf-8').read())):
            absent = [l for l in LANGS if t not in dicts[l]]
            if absent:
                n += 1
                print(f'{f} : {json.dumps(t, ensure_ascii=False)} → manque {",".join(absent)}')
    print(f'{n} texte(s) sans traduction dans {len(files)} fichier(s).')


def ajouter(src):
    data = json.load(sys.stdin if src == '-' else open(src, encoding='utf-8'))
    bad = [k for k, v in data.items() if not (isinstance(v, list) and len(v) == 3 and all(isinstance(x, str) and x.strip() for x in v))]
    if bad:
        sys.exit('Il faut [anglais, espagnol, allemand] pour : ' + ', '.join(bad))
    for i, l in enumerate(LANGS):
        p = f'js/i18n/{l}.js'
        s = open(p, encoding='utf-8').read().rstrip()
        assert s.endswith('};'), f'{p} ne finit pas par « }}; »'
        have = cles(p)
        new = [k for k in data if k not in have]
        lines = ''.join(f'  {json.dumps(k, ensure_ascii=False)}: {json.dumps(data[k][i], ensure_ascii=False)},\n' for k in new)
        open(p, 'w', encoding='utf-8').write(s[:-2] + lines + '};\n')
        print(f'{l} : {len(new)} ajoutée(s), {len(data) - len(new)} déjà là')


def test():
    src = """tx('Simple') tx("Double") tx('L\\'apostrophe') tx(  'Espace {n}', { n }) notx('Non') tx(x)"""
    assert textes(src) == {'Simple', 'Double', "L'apostrophe", 'Espace {n}'}, textes(src)
    print('test ok')


if __name__ == '__main__':
    cmd, args = (sys.argv[1] if len(sys.argv) > 1 else ''), sys.argv[2:]
    if cmd == 'manque':
        manque(args)
    elif cmd == 'ajouter' and len(args) == 1:
        ajouter(args[0])
    elif cmd == 'test':
        test()
    else:
        sys.exit(__doc__)
