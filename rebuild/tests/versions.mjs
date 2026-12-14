// Test de tools/versions.js : node tests/versions.mjs (depuis rebuild/)
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, appendFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'versions-'));
try {
  cpSync(new URL('..', import.meta.url).pathname, dir, { recursive: true });
  const run = (...a) => spawnSync('node', ['tools/versions.js', ...a], { cwd: dir, encoding: 'utf8' });

  rmSync(join(dir, 'versions.json'));
  assert.equal(run('--check').status, 1, 'versions.json absent : --check doit échouer');
  execFileSync('node', ['tools/versions.js'], { cwd: dir });
  assert.equal(run('--check').status, 0, 'juste après la génération : --check passe');

  appendFileSync(join(dir, 'js/core.js'), '\n// modifié');
  assert.equal(run('--check').status, 1, 'fichier changé sans régénération : --check échoue');
  execFileSync('node', ['tools/versions.js'], { cwd: dir });
  assert.equal(run('--check').status, 0, 'après régénération : --check repasse');
  console.log('versions.js : OK');
} finally { rmSync(dir, { recursive: true, force: true }); }
