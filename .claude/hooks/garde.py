#!/usr/bin/env python3
"""Garde-fous lancés tout seuls par Claude Code (hooks de .claude/settings.json).
Lit l'événement JSON sur l'entrée standard ; code 2 = message renvoyé à Claude (bloque l'outil avant son lancement).
  Read sans limit, ou cat/less/more/head/tail/sed qui affiche plus de 400 lignes ou 40 Ko d'un fichier -> bloqué (utiliser le skill lire)
  Edit/Write d'un .js -> node --check, puis textes sans traduction
  Bash avec git commit/push ou publier.py -> bloqué si secret ou e-mail dans ce qui part
  Fin de réponse -> rappel s'il reste du travail non publié
  garde.py test   auto-vérification"""
import base64, glob, json, os, re, shlex, subprocess, sys, tempfile

ROOT = os.path.realpath(os.environ.get('CLAUDE_PROJECT_DIR') or os.path.join(os.path.dirname(__file__), '..', '..'))
MAX_LIGNES, MAX_OCTETS = 400, 40_000
IMAGES = ('.png', '.jpg', '.jpeg', '.gif', '.webp', '.pdf', '.ipynb')
SECRETS = [
    ('jeton Supabase', re.compile(r'\bsbp_[a-f0-9]{40}\b')),
    ('clé secrète Supabase', re.compile(r'\bsb_secret_[A-Za-z0-9_-]{10,}')),
    ('clé Brevo', re.compile(r'\bx(?:smtp|key)sib-[a-f0-9]{20,}')),
    ('clé privée', re.compile(r'-----BEGIN [A-Z ]*PRIVATE KEY-----')),
    ('clé VAPID privée ?', re.compile(r'''['"][A-Za-z0-9_-]{43}['"]''')),
    ('mot de passe ou secret', re.compile(r'''\b\w*(?:secret|password|passwd|mot_de_passe)\w*\s*[:=]\s*['"][^'"\s]{12,}['"]''', re.I)),
]
JWT = re.compile(r'eyJ[A-Za-z0-9_-]+\.(eyJ[A-Za-z0-9_-]+)\.[A-Za-z0-9_-]+')
MAIL = re.compile(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}')
MAIL_OK = re.compile(r'noreply|@example\.')
PLAGE = re.compile(r'\s*(?:\d+\s*~\s*(\d+)|(\d+)?\s*(?:,\s*(\+?\d+|\$))?)\s*p\s*$')
PUBLIE = re.compile(r'\bgit\b[^;&|]*\b(?:commit|push)\b|publier\.py')


def git(*a):
    return subprocess.run(['git', *a], capture_output=True, text=True, cwd=ROOT).stdout.strip()


def role(p):
    try:
        return json.loads(base64.urlsafe_b64decode(p + '=' * (-len(p) % 4))).get('role')
    except Exception:
        return None


def secrets(texte):
    t = [nom for nom, rx in SECRETS if rx.search(texte)]
    t += ['clé service_role' for p in JWT.findall(texte) if role(p) == 'service_role']
    t += ['e-mail ' + m[:2] + '…@' + m.split('@')[1] for m in MAIL.findall(texte) if not MAIL_OK.search(m)]
    return sorted(set(t))


def compte(f):
    if not os.path.isfile(f) or f.lower().endswith(IMAGES):
        return None
    with open(f, 'rb') as h:
        return sum(1 for _ in h), os.path.getsize(f)


def trop(f, part=lambda lignes, octets: 1):
    """Message si la part affichée du fichier dépasse MAX_LIGNES lignes ou MAX_OCTETS octets."""
    c = compte(f)
    if c and c[1] and (p := part(*c)) and (c[0] * p > MAX_LIGNES or c[1] * p > MAX_OCTETS):
        return f'Gros fichier ({c[0]} lignes, {c[1] // 1000} Ko) : utilise le skill lire (plan, voir, cherche) ou Read avec offset et limit.'


def lecture(e):
    ti = e.get('tool_input', {})
    return None if ti.get('limit') else trop(ti.get('file_path', ''))


def affiche(seg, lignes, octets):
    """Part du fichier (0 à 1) que la commande affiche."""
    cmd, args = seg[0], seg[1:]
    court = lambda a: a[:1] == '-' and a[1:2] != '-'
    if cmd == 'sed':
        if any(a.startswith('--in-place') or court(a) and 'i' in a for a in args):
            return 0
        if not any(a.startswith(('--quiet', '--silent')) or court(a) and 'n' in a for a in args):
            return 1
        p = 0
        for s in (s for a in args for s in re.split(r'[;\n]', a)):  # sed -n 'p', '1,$p', '10,+900p', '1~1p'
            if (m := PLAGE.match(s)):
                pas, debut, fin = m.groups()
                if pas:
                    p += 1 / int(pas) if int(pas) else 1 / lignes
                elif not debut:
                    p += 1
                else:
                    d = int(debut)
                    f = lignes if fin == '$' else d + int(fin) if fin and fin[0] == '+' else int(fin) if fin else d
                    p += max(0, min(f, lignes) - d + 1) / lignes
        return min(p, 1)
    if cmd in ('head', 'tail'):
        m = re.search(r'(?:^|\s)(?:(-c\s*|--bytes[=\s])|-n\s*|--lines[=\s]|-)([+-]?)(\d+)([kKmMgG]?)', ' '.join(args))
        en_octets, signe, n, unite = m.groups() if m else (None, '', '10', '')
        total, n = (octets if en_octets else lignes), int(n) * 1024 ** ' KMG'.index(unite.upper() or ' ')
        if cmd == 'tail' and signe == '+':  # tail -n +N : de N à la fin
            n = total - n + 1
        elif cmd == 'head' and signe == '-':  # head -n -N : tout sauf les N derniers
            n = total - n
        return max(0, min(n, total)) / total
    return 1


def chats(e):
    """cat, less, more, tail, sed d'un gros fichier affiché en entier ; permis s'il part dans un tube (| head) ou un fichier (>)."""
    try:
        lx = shlex.shlex(e.get('tool_input', {}).get('command', '').replace('\n', ' ; '), posix=True, punctuation_chars=True)
        lx.whitespace_split = True
        seg, cwd = [], e.get('cwd') or ROOT
        for t in list(lx) + [';']:
            if t not in (';', '&&', '||', '&', '(', ')'):
                seg.append(t)
                continue
            sortie = any(x in ('|', '|&') or x in ('>', '>>') and (i == 0 or seg[i - 1] != '2') for i, x in enumerate(seg))
            if seg and seg[0] in ('cat', 'less', 'more', 'head', 'tail', 'sed') and not sortie:
                for a in seg[1:]:
                    for f in ([] if a.startswith('-') else glob.glob(os.path.join(cwd, a))):
                        if (m := trop(f, lambda l, o: affiche(seg, l, o))):
                            return seg[0] + ' : ' + m
            seg = []
    except Exception:  # commande illisible (heredoc, guillemets) : on laisse passer
        return None


def commande(e):
    return chats(e) or envoi(e)


def code(e):
    f = os.path.realpath(e.get('tool_input', {}).get('file_path', ''))
    if not f.endswith(('.js', '.mjs')) or not os.path.isfile(f):
        return None
    r = subprocess.run(['node', '--check', f], capture_output=True, text=True)
    if r.returncode:
        return 'Erreur de syntaxe :\n' + '\n'.join(r.stderr.strip().splitlines()[:6])
    if not f.startswith(os.path.join(ROOT, 'js') + os.sep) or os.sep + 'i18n' + os.sep in f:
        return None
    r = subprocess.run([sys.executable, os.path.join(ROOT, '.claude/skills/traduire/traduire.py'), 'manque', f],
                       capture_output=True, text=True, cwd=ROOT)
    l = r.stdout.strip().splitlines()
    if l and not l[-1].startswith('0 '):
        return 'Sans traduction (skill traduire) :\n' + '\n'.join(l[:-1][:6] + l[-1:])


def envoi(e):
    cmd = e.get('tool_input', {}).get('command', '')
    if not PUBLIE.search(cmd):
        return None
    textes, f = {'(commande)': cmd}, None
    base = 'origin/main' if git('rev-parse', '--verify', '-q', 'origin/main') else 'HEAD'
    for l in git('diff', '--unified=0', '--no-color', base).splitlines():
        if l.startswith('+++ '):
            f = l[4:].removeprefix('b/')
        elif l.startswith('+') and f:
            textes[f] = textes.get(f, '') + l[1:] + '\n'
    for f in filter(None, git('ls-files', '--others', '--exclude-standard', '-z').split('\0')):
        p = os.path.join(ROOT, f)
        if os.path.getsize(p) < 2_000_000:
            textes[f] = open(p, encoding='utf-8', errors='ignore').read()
    trouve = [f'{f} : {", ".join(s)}' for f, t in textes.items() if (s := secrets(t))]
    if trouve:
        return 'Envoi bloqué, secret possible :\n' + '\n'.join(trouve[:10]) + '\nRetire-le (ou corrige le motif dans .claude/hooks/garde.py si fausse alerte).'


def publication(e):
    if e.get('stop_hook_active'):
        return None
    fichiers = len(git('status', '--porcelain').splitlines())
    commits = git('rev-list', '--count', 'origin/main..HEAD') or '0'
    if fichiers or commits != '0':
        return (f'Pas publié : {fichiers} fichier(s) modifié(s), {commits} commit(s) absent(s) de main. '
                'Travail fini : lance le skill publier. Sinon (question en attente), ignore ce rappel.')


ACTIONS = {('PreToolUse', 'Read'): lecture, ('PreToolUse', 'Bash'): commande, ('PostToolUse', 'Edit'): code,
           ('PostToolUse', 'Write'): code, ('PostToolUse', 'MultiEdit'): code, ('Stop', None): publication}


def test():
    jwt = lambda r: 'eyJhbGciOiJIUzI1NiJ9.' + base64.urlsafe_b64encode(json.dumps({'role': r}).encode()).decode().rstrip('=') + '.sig'
    assert secrets('sbp_' + 'a1' * 20) == ['jeton Supabase']
    assert secrets('const k = "' + 'A' * 43 + '";') == ['clé VAPID privée ?']
    assert secrets('CRON_SECRET = "' + 'x9' * 8 + '"') == ['mot de passe ou secret']
    assert secrets('mail: ab.cd' + '@' + 'gmail.com') == ['e-mail ab…@gmail.com']
    assert secrets(jwt('service_role')) == ['clé service_role'] and not secrets(jwt('anon'))
    assert not secrets('  "keep a secret": "garder un secret",\nCo-Authored-By: Claude <noreply@anthropic.com>')
    assert not secrets(open(__file__, encoding='utf-8').read()), 'le script se bloquerait lui-même'
    assert not envoi({'tool_input': {'command': 'ls'}}) and PUBLIE.search('python3 .claude/skills/publier/publier.py "x"')
    with tempfile.TemporaryDirectory() as d:
        gros, petit, faux, long_ = (os.path.join(d, n) for n in ('gros.txt', 'petit.txt', 'faux.js', 'long.txt'))
        open(gros, 'w').write('x\n' * 2000); open(petit, 'w').write('x\n'); open(faux, 'w').write('const = ;')
        open(long_, 'w').write(('y' * 30000 + '\n') * 3)
        assert lecture({'tool_input': {'file_path': gros}}) and not lecture({'tool_input': {'file_path': gros, 'limit': 50}})
        assert not lecture({'tool_input': {'file_path': petit}})
        assert 'syntaxe' in code({'tool_input': {'file_path': faux}})
        bash = lambda c: commande({'tool_input': {'command': c}, 'cwd': d})
        assert bash('cat gros.txt') and bash('cd /tmp && cat -n ' + gros) and bash('cat gros.txt 2>/dev/null') and bash('cat g*.txt')
        assert not (bash('cat gros.txt | head -5') or bash('cat gros.txt > copie') or bash('cat petit.txt') or bash("cat > f <<'EOF'\nl'été\nEOF"))
        assert all(bash(c + ' gros.txt') for c in ('less', 'more', 'tail -n +1', 'tail -500', 'tail --lines=900', "sed 's/x/y/'", "sed -E 's/x/y/'"))
        assert not any(bash(c + ' gros.txt') for c in ('tail', 'tail -20', 'tail -n 40', "sed -n '1,20p'", "sed -i 's/x/y/'", "sed -En '5p'"))
        assert all(bash(c + ' gros.txt') for c in ('head -n 5000', 'head -500', 'head -n -5', "sed -n '1,$p'", 'sed -n p', "sed -n '1,900p'", "sed -n -e '1,$p'"))
        assert not any(bash(c + ' gros.txt') for c in ('head', 'head -20', 'head -n 40', "sed -n '$p'", "sed -n '100,120p'"))
        assert all(bash(c + ' gros.txt') for c in ('head -c 50000', 'head -c 1M', 'head -c -10', 'tail -c +1', "sed -n '1~1p'", "sed -n '1~2p'", "sed -n '10,+900p'"))
        assert not any(bash(c + ' gros.txt') for c in ('head -c 100', "sed -n '0~100p'", "sed -n '1p;$p'"))
        assert bash('head -2 long.txt') and not bash('head -c 100 long.txt')
        r = subprocess.run([sys.executable, __file__], capture_output=True, text=True,
                           input=json.dumps({'hook_event_name': 'PreToolUse', 'tool_name': 'Read', 'tool_input': {'file_path': gros}}))
        assert r.returncode == 2 and 'Gros fichier' in r.stderr
    print('test ok')


if __name__ == '__main__':
    if sys.argv[1:] == ['test']:
        sys.exit(test())
    try:
        e = json.load(sys.stdin)
    except ValueError:
        sys.exit()
    ev = e.get('hook_event_name')
    action = ACTIONS.get((ev, None if ev == 'Stop' else e.get('tool_name')))
    try:
        msg = action(e) if action else None
    except Exception as err:  # la vérification des secrets bloque si elle plante ; les autres laissent passer
        msg = f'Vérification des secrets impossible : {err}' if action is commande else None
    if msg:
        print(msg, file=sys.stderr)
        sys.exit(2)
