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

test('ícones de marca retirados (10.3.Z.2 e 10.5E.R1) não existem em public/ nem são referenciados', () => {
  assert.equal(existsSync('public/icons'), false);
  const retired = ['gnubash', 'kubernetes', 'helm', 'typescript', 'modelcontextprotocol', 'fastapi'];
  const src = walk('src').filter((p) => /\.(astro|ts|mjs|js|css|json)$/.test(p)).map((p) => [p, readFileSync(p, 'utf8')]);
  for (const [p, text] of src) {
    assert.doesNotMatch(text, /icons\/tech|\.svg\?raw/, p);
    for (const name of retired) assert.ok(!text.includes(`${name}.svg`), `${p}: ${name}.svg`);
  }
});

test('o histórico dos ícones retirados na 10.5E.R1 guarda os SHA-256 completos', () => {
  const design = readFileSync('docs/DESIGN.md', 'utf8');
  for (const hash of [
    '7f023e8d1e767370306ec9437d2de5d5af97491d6208dd7799a3808a7c10a36a',
    '4796bc576053cf2ae4724ea1813d9f4ec05bc671154abdd80a18b790613c7d81',
    'af0bdd5fd3f16a49e341089049418af7b02a04eefdc088b2e26c4524fa8b75d1',
  ]) assert.ok(design.includes(hash), hash);
});

test('cada pasta de fonte traz a licença OFL.txt', () => {
  for (const dir of ['hanken-grotesk', 'jetbrains-mono']) {
    assert.match(readFileSync(`public/fonts/${dir}/OFL.txt`, 'utf8'), /SIL OPEN FONT LICENSE Version 1\.1/);
  }
});

test('THIRD_PARTY_NOTICES.md lista todos os ícones Lucide usados que derivam do Feather', () => {
  const used = new Set(
    walk('src')
      .filter((p) => /\.(astro|ts)$/.test(p))
      .flatMap((p) => [...readFileSync(p, 'utf8').matchAll(/@lucide\/astro\/icons\/([a-z0-9-]+)/g)].map((m) => m[1])),
  );
  const license = readFileSync('node_modules/@lucide/astro/LICENSE', 'utf8');
  const block = license.slice(license.indexOf('derived from the Feather project'), license.indexOf('The MIT License'));
  const feather = new Set(block.split(/[,\s]+/).filter((w) => /^[a-z0-9-]+$/.test(w)));
  const expected = [...used].filter((n) => feather.has(n)).sort();
  const notices = readFileSync('THIRD_PARTY_NOTICES.md', 'utf8');
  const sentence = notices.slice(notices.indexOf('Entre os ícones usados hoje'), notices.indexOf('`sun` não'));
  const listed = [...sentence.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]).sort();
  assert.deepEqual(listed, expected);
});
