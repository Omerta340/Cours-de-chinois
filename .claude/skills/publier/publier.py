#!/usr/bin/env python3
"""Publie l'app : versions, tests, commit, envoi sur la branche courante puis sur main.
Usage : python3 .claude/skills/publier/publier.py "message de commit"   (ou le message sur l'entrée standard)"""
import os, subprocess, sys, time

ROOT = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, check=True).stdout.strip()
os.chdir(ROOT)


def run(cmd, timeout=None):
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    return p.returncode, (p.stdout + p.stderr).strip()


def stop(step, out):
    print(f'ÉCHEC {step} :')
    print('\n'.join(out.splitlines()[-15:]))
    sys.exit(1)


def push(*args):
    for delay in (0, 2, 4, 8, 16):
        time.sleep(delay)
        code, out = run(['git', 'push', '-q', *args])
        if code == 0:
            return
        if 'rejected' in out or 'non-fast-forward' in out:
            break  # pas un souci de réseau : on n'insiste pas, et jamais de force
    stop('envoi ' + ' '.join(args), out)


msg = ' '.join(sys.argv[1:]).strip() or sys.stdin.read().strip()
if not msg:
    sys.exit('Message de commit manquant.')

code, out = run(['node', 'tools/versions.js'])
if code:
    stop('versions', out)
print('versions :', out.splitlines()[-1] if out else 'ok')

code, out = run(['node', 'tests/logique.mjs'])
if code or 'Tous les tests passent.' not in out:
    stop('logique', out)
print('logique : ok')

try:
    code, out = run(['node', 'tests/navigation.mjs'], timeout=300)
except subprocess.TimeoutExpired:
    stop('navigation', 'plus de 5 minutes')
if code or 'aucune erreur' not in out:
    stop('navigation', out)
print('navigation :', out.splitlines()[-1])

run(['git', 'add', '-A'])
if not run(['git', 'status', '--porcelain'])[1]:
    print('Rien de neuf à commiter.')
else:
    code, out = run(['git', 'commit', '-q', '-m', msg])
    if code:
        stop('commit', out)
print('commit :', run(['git', 'log', '--oneline', '-1'])[1])

branch = run(['git', 'rev-parse', '--abbrev-ref', 'HEAD'])[1]
push('-u', 'origin', branch)
if branch != 'main':
    push('origin', f'{branch}:main')
print(f'envoi : {branch}' + (' + main' if branch != 'main' else '') + ' ok')
