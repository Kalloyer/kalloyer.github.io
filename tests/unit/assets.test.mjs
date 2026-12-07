import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const manifest = new Map(
  readFileSync('tests/fixtures/assets.sha256', 'utf8')
    .trim()
    .split('\n')
    .map((line) => {
      const [hash, path] = line.split(/\s+/);
      return [path, hash];
    }),
);

const sha = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [relative('.', full)];
  });
}

test('todo arquivo de public/ confere com o manifesto SHA-256, sem faltas nem extras', () => {
  const found = new Set(walk('public'));
  const missing = [...manifest.keys()].filter((p) => !found.has(p));
  const extra = [...found].filter((p) => !manifest.has(p));
  const changed = [...manifest].filter(([p, h]) => found.has(p) && sha(p) !== h).map(([p]) => p);
  assert.deepEqual({ missing, extra, changed }, { missing: [], extra: [], changed: [] });
});

test('os 18 assets de cases batem com os hashes do IMAGE_INVENTORY.md', () => {
  const inventory = readFileSync('docs/design/IMAGE_INVENTORY.md', 'utf8');
  const rows = [...inventory.matchAll(/^\| `([^`]+\.(?:svg|webp))` \| [^|]+\| [^|]+\| [^|]+\| [^|]+\| `([0-9a-f]{64})` \|/gm)];
  assert.equal(rows.length, 18);
  for (const [, file, hash] of rows) {
    assert.equal(sha(`public/images/cases/${file}`), hash, file);
  }
});

test('as fontes batem com os hashes de THIRD_PARTY_NOTICES.md', () => {
  const notices = readFileSync('THIRD_PARTY_NOTICES.md', 'utf8');
  const rows = [...notices.matchAll(/^\| `((?:hanken-grotesk|jetbrains-mono)\/[^`]+)`[^|]*\|[^|]*\|[^|]*\| `([0-9a-f]{64})` \|/gm)];
  assert.equal(rows.length, 5);
  for (const [, file, hash] of rows) {
    assert.equal(sha(`public/fonts/${file}`), hash, file);
  }
});

test('os ícones de tecnologia batem com os prefixos de SHA-256 do DESIGN.md', () => {
  const design = readFileSync('docs/DESIGN.md', 'utf8');
  const rows = [...design.matchAll(/^\| `(typescript|modelcontextprotocol|fastapi)\.svg` \|.*\| `([0-9a-f]{16})…` \|$/gm)];
  assert.equal(rows.length, 3);
  for (const [, name, prefix] of rows) {
    assert.ok(sha(`public/icons/tech/${name}.svg`).startsWith(prefix), name);
  }
});

test('ativos retirados ou adiados não existem em public/', () => {
  for (const name of ['gnubash', 'kubernetes', 'helm']) {
    assert.equal(existsSync(`public/icons/tech/${name}.svg`), false, name);
  }
});

test('cada pasta de fonte traz a licença OFL.txt', () => {
  for (const dir of ['hanken-grotesk', 'jetbrains-mono']) {
    assert.match(readFileSync(`public/fonts/${dir}/OFL.txt`, 'utf8'), /SIL OPEN FONT LICENSE Version 1\.1/);
  }
});
