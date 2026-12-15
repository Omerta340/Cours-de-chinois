#!/usr/bin/env python3
"""Lire le code sans gaspiller : sorties courtes, lignes coupées (ce dépôt a des lignes de dessins SVG très longues).
  lire.py cherche MOTIF [chemins…]   recherche (regex Python) : fichier:ligne et un court extrait autour du résultat
  lire.py plan FICHIER               le sommaire : définitions de premier niveau avec leur numéro de ligne
  lire.py voir FICHIER NOM           la définition de NOM (fonction, const, clé d'objet)
  lire.py voir FICHIER 120-160       ces lignes (ou « 120 » : 40 lignes à partir de 120)"""
import os, re, signal, subprocess, sys

signal.signal(signal.SIGPIPE, signal.SIG_DFL)  # sortie coupée par « | head » : pas de trace d'erreur

ROOT = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, check=True).stdout.strip()
LARGE = 220  # caractères gardés par ligne
MAX = 40  # résultats de recherche affichés
EXT = ('.js', '.mjs', '.css', '.html', '.py', '.md')  # les .json (sons, tracés : des milliers) seulement si on les nomme


def coupe(line, n=LARGE):
    line = line.rstrip('\n')
    return line if len(line) <= n else f'{line[:n]}…(+{len(line) - n})'


def fichiers(chemins):
    out = subprocess.run(['git', 'ls-files', '--', *chemins], capture_output=True, text=True, cwd=ROOT).stdout.split('\n')
    return [f for f in out if f and (f.endswith(EXT) or f in chemins)]


def cherche(motif, chemins):
    rx = re.compile(motif)
    res, par = [], {}
    for f in fichiers(chemins):
        try:
            lines = open(os.path.join(ROOT, f), encoding='utf-8').read().split('\n')
        except (UnicodeDecodeError, FileNotFoundError):
            continue
        for i, l in enumerate(lines, 1):
            m = rx.search(l)
            if m:
                par[f] = par.get(f, 0) + 1
                a, b = max(0, m.start() - 70), m.end() + 70
                res.append(f'{f}:{i}: {"…" if a else ""}{l[a:b].strip()}{"…" if b < len(l) else ""}')
    print('\n'.join(res[:MAX]))
    if len(res) > MAX:
        print(f'… {len(res) - MAX} autres. Par fichier : ' + ', '.join(f'{f} ({n})' for f, n in sorted(par.items(), key=lambda x: -x[1])))
    print(f'{len(res)} résultat(s).')


DEF = r'^(\s*)(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function\*?\s+{n}\b|(?:const|let|var|class)\s+{n}\b)'
CLE = r"""^(\s*)['"]?{n}['"]?\s*[:(]"""


def definition(lines, nom):
    n = re.escape(nom)
    for pat in (DEF, CLE):  # une vraie définition avant une clé d'objet du même nom
        for i, l in enumerate(lines):
            m = re.match(pat.format(n=n), l)
            if m:
                ind, j = len(m.group(1)), i + 1
                while j < len(lines) and j < i + 60:
                    s = lines[j]
                    k = len(s) - len(s.lstrip())
                    if s.strip() and k <= ind:
                        if k == ind and s.strip()[0] in '}])`':
                            j += 1  # la ligne qui ferme, au même niveau, fait partie de la définition
                        break
                    j += 1
                return i, j
    return None


def plan(f):
    for i, l in enumerate(open(os.path.join(ROOT, f), encoding='utf-8'), 1):
        if re.match(r'(export\s+)?(default\s+)?(async\s+)?(function|const|let|class)\b|/\*\s*-+', l):
            print(f'{i}: {coupe(l, 110)}')


def voir(f, quoi):
    lines = open(os.path.join(ROOT, f), encoding='utf-8').read().split('\n')
    m = re.fullmatch(r'(\d+)(?:-(\d+))?', quoi)
    if m:
        a = int(m.group(1)) - 1
        b = int(m.group(2)) if m.group(2) else a + 40
    else:
        d = definition(lines, quoi)
        if not d:
            sys.exit(f'« {quoi} » introuvable dans {f}. Essayer : lire.py cherche "{quoi}" {f}')
        a, b = d
    for i in range(max(0, a), min(b, len(lines))):
        print(f'{i + 1}│ {coupe(lines[i])}')


def test():
    src = ['const a = 1;', 'export function keeper(kind) {', '  const x = 2;', '  return x;', '}', 'const SHOPS = {', "  'village-zone'(el) { go(); },", '  chaguan: { w: 1 },', '};']
    assert definition(src, 'keeper') == (1, 5), definition(src, 'keeper')
    assert definition(src, 'village-zone') == (6, 7), definition(src, 'village-zone')
    assert definition(src, 'chaguan') == (7, 8)
    assert definition(src, 'absent') is None
    assert coupe('x' * 300) == 'x' * LARGE + '…(+80)'
    print('test ok')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['cherche'] and len(a) >= 2:
        cherche(a[1], a[2:])
    elif a[:1] == ['plan'] and len(a) == 2:
        plan(a[1])
    elif a[:1] == ['voir'] and len(a) == 3:
        voir(a[1], a[2])
    elif a[:1] == ['test']:
        test()
    else:
        sys.exit(__doc__)
