#!/usr/bin/env python3
"""Garde-fous lancés tout seuls par Claude Code (hooks de .claude/settings.json).
Lit l'événement JSON sur l'entrée standard. Code 2 = message renvoyé à Claude (bloque l'outil avant son lancement) ;
JSON sur la sortie standard = entrée modifiée, contexte ajouté ou message pour l'utilisateur.
  Read sans limit, ou cat/less/more/head/tail/sed qui affiche plus de 400 lignes ou 40 Ko d'un fichier -> bloqué (skill lire)
  Read d'une image de plus de 1000 px -> copie réduite
  Grep -> 40 résultats au plus ; mode contenu bloqué (skill lire, qui coupe les longues lignes)
  git diff/log/show, grep -r, rg, find, ls -R qui afficheraient plus de 200 lignes ou 20 Ko -> bloqué
  Edit/Write d'un .js -> node --check (en module dans js/), puis textes sans traduction
  Bash avec git commit/push ou publier.py -> bloqué si secret ou e-mail dans ce qui part
  Fin de réponse -> rappel s'il reste du travail non publié ; alerte si la conversation dépasse 150 000 jetons
  Début de session -> derniers changements
  garde.py test   auto-vérification"""
import base64, glob, hashlib, json, os, re, shlex, subprocess, sys, tempfile, threading

ROOT = os.path.realpath(os.environ.get('CLAUDE_PROJECT_DIR') or os.path.join(os.path.dirname(__file__), '..', '..'))
MAX_LIGNES, MAX_OCTETS = 400, 40_000                 # fichier affiché
MAX_SORTIE_LIGNES, MAX_SORTIE_OCTETS = 200, 20_000   # sortie d'une commande
MAX_IMAGE, MAX_GREP, MAX_JETONS = 1000, 40, 150_000  # après un /compact, la conversation fait déjà ~100 000 jetons
PHOTOS = ('.png', '.jpg', '.jpeg', '.gif', '.webp')
IMAGES = PHOTOS + ('.pdf', '.ipynb')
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
DANGER = re.compile(r'^-(?:delete|exec|execdir|ok|okdir|fprint0?|fprintf|fls)$|^--(?:pre|output)\b')  # options qui écrivent ou lancent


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


def sans_son(b):
    """MP3 : pareil pour les trames de son (MPEG 1 ou 2, couche III). Les étiquettes ID3 et tout ajout sont contrôlés."""
    i = 10 + sum((x & 127) << 7 * (3 - k) for k, x in enumerate(b[6:10])) if b[:3] == b'ID3' else 0
    reste = b[:i]
    while i + 4 <= len(b) and b[i] == 0xFF and b[i + 1] & 0xE6 == 0xE2:
        v1, d, f = b[i + 1] & 24 == 24, b[i + 2] >> 4, b[i + 2] >> 2 & 3
        if not 0 < d < 15 or f == 3:
            break
        kbps = (32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320)[d - 1] if v1 else (8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160)[d - 1]
        hz = (44100, 48000, 32000)[f] // (1 if v1 else 2 if b[i + 1] & 24 == 16 else 4)
        i += (144 if v1 else 72) * kbps * 1000 // hz + (b[i + 2] >> 1 & 1)
    return reste + b'\n' + b[i:]


def sans_pixels(b):
    """WebP : les octets des pixels imitent des e-mails par hasard. On les retire, tout le reste (EXIF, XMP, ajouts) est contrôlé."""
    if b[:3] == b'ID3' or b[:1] == b'\xff':
        return sans_son(b)
    if b[:4] != b'RIFF' or b[8:12] != b'WEBP':
        return b
    reste, i = b'', 12
    while i + 8 <= len(b):
        fin = i + 8 + int.from_bytes(b[i + 4:i + 8], 'little')
        if b[i:i + 4] not in (b'VP8 ', b'VP8L', b'ALPH'):
            reste += b[i:fin] + b'\n'
        i = fin + fin % 2
    return reste + b[i:]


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


def reduite(f):
    """Copie réduite (côté le plus long : MAX_IMAGE px) d'une image trop grande, sinon None."""
    from PIL import Image
    with Image.open(f) as im:
        if max(im.size) <= MAX_IMAGE:
            return None
        petite = im.convert('RGBA')
    petite.thumbnail((MAX_IMAGE, MAX_IMAGE))
    dest = os.path.join(tempfile.gettempdir(), 'claude-reduit', hashlib.md5(f'{f}:{os.path.getmtime(f)}'.encode()).hexdigest()[:12] + '.png')
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    petite.save(dest)
    return dest


def permis(e, **change):
    return {'hookSpecificOutput': {'hookEventName': 'PreToolUse', 'permissionDecision': 'allow',
                                   'updatedInput': {**e.get('tool_input', {}), **change}}}


def lecture(e):
    ti = e.get('tool_input', {})
    f = ti.get('file_path', '')
    if f.lower().endswith(PHOTOS):
        try:
            petite = reduite(f)
        except Exception:  # image illisible : Read dira pourquoi
            return None
        return petite and permis(e, file_path=petite)
    return None if ti.get('limit') else trop(f)


def recherche(e):
    ti = e.get('tool_input', {})
    if ti.get('output_mode') == 'content':
        return 'Grep en mode contenu : utilise le skill lire (cherche MOTIF [chemins]), qui coupe les lignes trop longues.'
    if not ti.get('head_limit') or ti['head_limit'] > MAX_GREP:
        return permis(e, head_limit=MAX_GREP)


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


def segments(e):
    """Chaque commande (ou tube) de la ligne Bash : (mots, dossier, sortie envoyée dans un tube ou un fichier)."""
    lx = shlex.shlex(e.get('tool_input', {}).get('command', '').replace('\n', ' ; '), posix=True, punctuation_chars=True)
    lx.whitespace_split = True
    seg, cwd = [], e.get('cwd') or ROOT
    for t in list(lx) + [';']:
        if t not in (';', '&&', '||', '&', '(', ')'):
            seg.append(t)
        elif seg[:1] == ['cd'] and len(seg) == 2:
            cwd, seg = os.path.join(cwd, os.path.expanduser(seg[1])), []
        elif seg:
            yield seg, cwd, any(x in ('|', '|&') or x in ('>', '>>') and (i == 0 or seg[i - 1] != '2') for i, x in enumerate(seg))
            seg = []


def chats(e):
    """cat, less, more, head, tail, sed d'un gros fichier ; permis s'il part dans un tube (| head) ou un fichier (>)."""
    for seg, cwd, sortie in segments(e):
        if seg[0] in ('cat', 'less', 'more', 'head', 'tail', 'sed') and not sortie:
            for a in seg[1:]:
                for f in ([] if a.startswith('-') else glob.glob(os.path.join(cwd, a))):
                    if (m := trop(f, lambda l, o: affiche(seg, l, o))):
                        return seg[0] + ' : ' + m


def bavard(e):
    """git diff/log/show, grep -r, rg, find, ls -R : lancés une fois ici pour mesurer leur sortie (ils ne modifient rien)."""
    for seg, cwd, sortie in segments(e):
        c, args = seg[0], seg[1:]
        options = [a for a in args if a[:1] == '-' and a[1:2] != '-']
        recursif = lambda lettres: any(set(o) & set(lettres) for o in options) or '--recursive' in args
        if c == 'git':
            sous = next((a for i, a in enumerate(args) if a[:1] != '-' and (i == 0 or args[i - 1] not in ('-C', '-c'))), '')
            utile = sous in ('diff', 'log', 'show')
        else:
            utile = c in ('rg', 'find') or c in ('grep', 'egrep', 'fgrep') and recursif('rR') or c == 'ls' and recursif('R')
        if sortie or not utile or any(DANGER.search(a) for a in args):
            continue
        mots = [x for a in seg for x in (sorted(glob.glob(os.path.join(cwd, a))) or [a] if c != 'find' and re.search(r'[*?[]', a) else [a])]
        if c == 'git':
            mots.insert(1, '--no-pager')
        p = subprocess.Popen(mots, cwd=cwd, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        minuteur = threading.Timer(2, p.kill)  # commande lente : coupée, mesure sur ce qui est sorti
        minuteur.start()
        out = p.stdout.read(MAX_SORTIE_OCTETS + 1)
        p.kill(), minuteur.cancel(), p.wait()
        n = out.count(b'\n')
        if n > MAX_SORTIE_LIGNES or len(out) > MAX_SORTIE_OCTETS:
            return (f'{" ".join(seg[:2])} : sortie trop longue (au moins {n} lignes, {len(out) // 1000} Ko). '
                    'Résume-la : | head -40, --stat, -n 10, -l, ou le skill lire (cherche).')


def commande(e):
    for verif in (chats, bavard):
        try:
            if (m := verif(e)):
                return m
        except Exception:  # commande illisible (heredoc, guillemets) ou introuvable : on laisse passer
            pass
    return envoi(e)


def code(e):
    f = os.path.realpath(e.get('tool_input', {}).get('file_path', ''))
    if not f.endswith(('.js', '.mjs')) or not os.path.isfile(f):
        return None
    app = f.startswith(os.path.join(ROOT, 'js') + os.sep)
    # les fichiers de l'app sont des modules : vérifiés comme tels (doublons de const, import mal placé…)
    with open(f, 'rb') as src:
        r = subprocess.run(['node', '--input-type=module', '--check'] if app else ['node', '--check', f],
                           stdin=src if app else None, capture_output=True, text=True)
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
            with open(p, 'rb') as h:
                textes[f] = sans_pixels(h.read()).decode('utf-8', 'ignore')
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
                'Travail fini : demande l\'accord de l\'utilisateur, et ne lance le skill publier qu\'après son oui. Accord déjà demandé ou question en attente : ignore ce rappel.')


def contexte(chemin):
    """Jetons de la conversation au dernier message de Claude, lus dans le journal de la session."""
    with open(chemin, 'rb') as h:
        h.seek(max(0, h.seek(0, 2) - 3_000_000))
        lignes = h.read().decode('utf-8', 'ignore').splitlines()
    for l in reversed(lignes):
        if '"usage"' in l:
            try:
                d = json.loads(l)
                u = d['message']['usage']
            except (ValueError, KeyError, TypeError):
                continue
            if d.get('type') == 'assistant' and not d.get('isSidechain'):
                return u.get('input_tokens', 0) + u.get('cache_read_input_tokens', 0) + u.get('cache_creation_input_tokens', 0)
    return 0


def fin(e):
    if (m := publication(e)):
        return m
    jetons = contexte(e.get('transcript_path') or '')
    if jetons > MAX_JETONS:
        return {'systemMessage': f'Conversation longue (~{jetons // 1000} 000 jetons) : chaque message coûte cher. '
                                 'Tape /compact, ou ouvre une nouvelle session pour un nouveau sujet.'}


def reprise(e):
    n = len(git('status', '--porcelain').splitlines())
    texte = (f'Reprise (branche {git("branch", "--show-current")}). Derniers changements :\n'
             + git('log', '-8', '--format=- %s (%cr)') + (f'\nNon publié : {n} fichier(s) modifié(s).' if n else ''))
    return {'hookSpecificOutput': {'hookEventName': 'SessionStart', 'additionalContext': texte}}


ACTIONS = {('PreToolUse', 'Read'): lecture, ('PreToolUse', 'Grep'): recherche, ('PreToolUse', 'Bash'): commande,
           ('PostToolUse', 'Edit'): code, ('PostToolUse', 'Write'): code, ('PostToolUse', 'MultiEdit'): code,
           ('Stop', None): fin, ('SessionStart', None): reprise}


def test():
    jwt = lambda r: 'eyJhbGciOiJIUzI1NiJ9.' + base64.urlsafe_b64encode(json.dumps({'role': r}).encode()).decode().rstrip('=') + '.sig'
    assert secrets('sbp_' + 'a1' * 20) == ['jeton Supabase']
    assert secrets('const k = "' + 'A' * 43 + '";') == ['clé VAPID privée ?']
    assert secrets('CRON_SECRET = "' + 'x9' * 8 + '"') == ['mot de passe ou secret']
    assert secrets('mail: ab.cd' + '@' + 'gmail.com') == ['e-mail ab…@gmail.com']
    bloc = lambda nom, x: nom + len(x).to_bytes(4, 'little') + x + b'\0' * (len(x) % 2)
    mail = b'ab.cd' + b'@' + b'gmail.com'
    photo = lambda *blocs: sans_pixels(b'RIFF\0\0\0\0WEBP' + b''.join(blocs)).decode('utf-8', 'ignore')
    assert not secrets(photo(bloc(b'VP8 ', mail))), 'des pixels ne sont pas un e-mail'
    assert secrets(photo(bloc(b'VP8 ', b'xyz'), bloc(b'EXIF', mail))) and secrets(photo(bloc(b'ALPH', b'x')) + mail.decode())
    trame = b'\xff\xf3\x64\xc4' + b'\0' * 9 + mail + b'\0' * (131 - len(mail))  # MPEG 2, 48 kbit/s, 24 kHz : 144 octets
    son = lambda *x: sans_pixels(b''.join(x)).decode('utf-8', 'ignore')
    assert not secrets(son(trame, trame)) and secrets(son(b'ID3\4\0\0\0\0\0' + bytes([len(mail)]) + mail, trame)) and secrets(son(trame, b'TAG' + mail)), 'son ignoré, étiquettes contrôlées'
    assert secrets(jwt('service_role')) == ['clé service_role'] and not secrets(jwt('anon'))
    assert not secrets('  "keep a secret": "garder un secret",\nCo-Authored-By: Claude <noreply@anthropic.com>')
    assert not secrets(open(__file__, encoding='utf-8').read()), 'le script se bloquerait lui-même'
    assert not envoi({'tool_input': {'command': 'ls'}}) and PUBLIE.search('python3 .claude/skills/publier/publier.py "x"')
    assert isinstance(recherche({'tool_input': {'pattern': 'x', 'output_mode': 'content'}}), str)
    assert recherche({'tool_input': {'pattern': 'x'}})['hookSpecificOutput']['updatedInput'] == {'pattern': 'x', 'head_limit': MAX_GREP}
    assert not recherche({'tool_input': {'pattern': 'x', 'head_limit': 10}})
    assert 'Reprise' in reprise({})['hookSpecificOutput']['additionalContext']
    with tempfile.TemporaryDirectory() as d:
        gros, petit, faux, long_ = (os.path.join(d, n) for n in ('gros.txt', 'petit.txt', 'faux.js', 'long.txt'))
        open(gros, 'w').write('x\n' * 2000); open(petit, 'w').write('x\n'); open(faux, 'w').write('const = ;')
        open(long_, 'w').write(('y' * 30000 + '\n') * 3)
        assert lecture({'tool_input': {'file_path': gros}}) and not lecture({'tool_input': {'file_path': gros, 'limit': 50}})
        assert not lecture({'tool_input': {'file_path': petit}})
        assert 'syntaxe' in code({'tool_input': {'file_path': faux}})
        bash = lambda c, ici=d: commande({'tool_input': {'command': c}, 'cwd': ici})
        assert bash('cat gros.txt') and bash('cd /tmp && cat -n ' + gros) and bash('cat gros.txt 2>/dev/null') and bash('cat g*.txt')
        assert bash(f'cd {d} && cat gros.txt', ROOT)
        assert not (bash('cat gros.txt | head -5') or bash('cat gros.txt > copie') or bash('cat petit.txt') or bash("cat > f <<'EOF'\nl'été\nEOF"))
        assert all(bash(c + ' gros.txt') for c in ('less', 'more', 'tail -n +1', 'tail -500', 'tail --lines=900', "sed 's/x/y/'", "sed -E 's/x/y/'"))
        assert not any(bash(c + ' gros.txt') for c in ('tail', 'tail -20', 'tail -n 40', "sed -n '1,20p'", "sed -i 's/x/y/'", "sed -En '5p'"))
        assert all(bash(c + ' gros.txt') for c in ('head -n 5000', 'head -500', 'head -n -5', "sed -n '1,$p'", 'sed -n p', "sed -n '1,900p'", "sed -n -e '1,$p'"))
        assert not any(bash(c + ' gros.txt') for c in ('head', 'head -20', 'head -n 40', "sed -n '$p'", "sed -n '100,120p'"))
        assert all(bash(c + ' gros.txt') for c in ('head -c 50000', 'head -c 1M', 'head -c -10', 'tail -c +1', "sed -n '1~1p'", "sed -n '1~2p'", "sed -n '10,+900p'"))
        assert not any(bash(c + ' gros.txt') for c in ('head -c 100', "sed -n '0~100p'", "sed -n '1p;$p'"))
        assert bash('head -2 long.txt') and not bash('head -c 100 long.txt')
        os.mkdir(os.path.join(d, 'bcp'))
        for i in range(250):
            open(os.path.join(d, 'bcp', f'{i}.txt'), 'w').write('x\n')
        assert bash('ls -R') and bash('ls -lR bcp') and bash('find .') and bash('grep -rn x .') and bash('rg x')
        assert not (bash('ls bcp') or bash('find . -name gros.txt') or bash('grep -r x petit.txt') or bash('grep -rn x . | head -5')
                    or bash('find . -name rien -delete'))
        assert bash('git log -p', ROOT) and not (bash('git log -3 --oneline', ROOT) or bash('git -C . show --stat', ROOT))
        journal = os.path.join(d, 'journal.jsonl')
        open(journal, 'w').write('\n'.join(json.dumps(x) for x in (
            {'type': 'assistant', 'message': {'usage': {'input_tokens': 1, 'cache_read_input_tokens': 159_000, 'cache_creation_input_tokens': 999}}},
            {'type': 'assistant', 'isSidechain': True, 'message': {'usage': {'input_tokens': 5}}})))
        assert contexte(journal) == 160_000
        r = subprocess.run([sys.executable, __file__], capture_output=True, text=True,
                           input=json.dumps({'hook_event_name': 'PreToolUse', 'tool_name': 'Read', 'tool_input': {'file_path': gros}}))
        assert r.returncode == 2 and 'Gros fichier' in r.stderr
        try:
            from PIL import Image
        except ImportError:
            print('PIL absent : réduction des images non testée')
        else:
            grande, carre = os.path.join(d, 'grande.png'), os.path.join(d, 'carre.png')
            Image.new('RGB', (2400, 600)).save(grande); Image.new('RGB', (300, 300)).save(carre)
            sortie = lecture({'tool_input': {'file_path': grande}})['hookSpecificOutput']['updatedInput']['file_path']
            assert Image.open(sortie).size == (1000, 250) and not lecture({'tool_input': {'file_path': carre}})
    print('test ok')


if __name__ == '__main__':
    if sys.argv[1:] == ['test']:
        sys.exit(test())
    try:
        e = json.load(sys.stdin)
    except ValueError:
        sys.exit()
    ev = e.get('hook_event_name') or ''
    action = ACTIONS.get((ev, e.get('tool_name') if ev.endswith('ToolUse') else None))
    try:
        msg = action(e) if action else None
    except Exception as err:  # la vérification des secrets bloque si elle plante ; les autres laissent passer
        msg = f'Vérification des secrets impossible : {err}' if action is commande else None
    if isinstance(msg, dict):
        print(json.dumps(msg, ensure_ascii=False))
    elif msg:
        print(msg, file=sys.stderr)
        sys.exit(2)
