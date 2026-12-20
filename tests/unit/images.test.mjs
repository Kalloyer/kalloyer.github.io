// Integridade das imagens dos cases (10.5D; AC-C8): os 18 arquivos de public/images/cases/, e
// só eles, com o SHA-256 registrado em docs/design/IMAGE_INVENTORY.md, seção 2; cada um usado
// pela estrutura dos cases (src/data/cases.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'public/images/cases';
const inventory = readFileSync('docs/design/IMAGE_INVENTORY.md', 'utf8');
const section = inventory.slice(inventory.indexOf('## 2.'), inventory.indexOf('## 3.'));
const rows = [...section.matchAll(/^\| `([\w./-]+)` \|[^\n]*\| `([0-9a-f]{64})` \|$/gm)].map((m) => [m[1], m[2]]);

const files = readdirSync(ROOT, { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile())
  .map((d) => join(d.parentPath ?? d.path, d.name).slice(ROOT.length + 1))
  .sort();

test('o inventário lista 18 arquivos e são exatamente os de public/images/cases/', () => {
  assert.equal(rows.length, 18);
  assert.deepEqual(rows.map(([f]) => f).sort(), files);
});

test('cada arquivo tem o SHA-256 do inventário', () => {
  for (const [file, sha] of rows) {
    const got = createHash('sha256').update(readFileSync(join(ROOT, file))).digest('hex');
    assert.equal(got, sha, file);
  }
});

test('a estrutura dos cases usa os nove pares (PT e EN) do inventário', () => {
  const data = readFileSync('src/data/cases.ts', 'utf8');
  const used = [...data.matchAll(/file: '([\w/-]+)', ext: '(svg|webp)'|svg\('([\w/-]+)'/g)].map((m) => (m[1] ? `${m[1]}.${m[2]}` : `${m[3]}.svg`));
  assert.equal(used.length, 9);
  const expected = used.flatMap((u) => { const i = u.lastIndexOf('.'); return ['pt-br', 'en-us'].map((l) => `${u.slice(0, i)}.${l}${u.slice(i)}`); }).sort();
  assert.deepEqual(expected, files);
});

test('SVG sem script, evento, href ou referência externa', () => {
  for (const file of files.filter((f) => f.endsWith('.svg'))) {
    const svg = readFileSync(join(ROOT, file), 'utf8');
    assert.doesNotMatch(svg, /<script|\son\w+=|href=|<image|<foreignObject/i, file);
    assert.deepEqual([...svg.matchAll(/https?:\/\/[^"' )]+/g)].map((m) => m[0]).filter((u) => u !== 'http://www.w3.org/2000/svg'), [], file);
  }
});
