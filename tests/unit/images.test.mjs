// Integridade das imagens dos cases (10.5D; AC-C8): os 24 arquivos de public/images/cases/, e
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

test('o inventário lista 24 arquivos e são exatamente os de public/images/cases/', () => {
  assert.equal(rows.length, 24);
  assert.deepEqual(rows.map(([f]) => f).sort(), files);
});

test('cada arquivo tem o SHA-256 do inventário', () => {
  for (const [file, sha] of rows) {
    const got = createHash('sha256').update(readFileSync(join(ROOT, file))).digest('hex');
    assert.equal(got, sha, file);
  }
});

test('a estrutura dos cases usa os nove pares (PT e EN) do inventário, e os diagramas também a variante clara', () => {
  const data = readFileSync('src/data/cases.ts', 'utf8');
  const used = [...data.matchAll(/file: '([\w/-]+)', ext: '(svg|webp)'|svg\('([\w/-]+)'/g)].map((m) => (m[1] ? `${m[1]}.${m[2]}` : `${m[3]}.svg`));
  assert.equal(used.length, 9);
  const expected = used.flatMap((u) => { const i = u.lastIndexOf('.'); return ['pt-br', 'en-us'].flatMap((l) => (u.endsWith('.svg') ? ['', '.light'] : ['']).map((t) => `${u.slice(0, i)}.${l}${t}${u.slice(i)}`)); }).sort();
  assert.deepEqual(expected, files);
});

// HV.R3: a variante clara é o mesmo desenho, com cada cor trocada pela do mesmo papel no tema claro.
test('diagramas claros: iguais aos escuros fora das cores, só com cores do tema e contraste de texto AA', () => {
  const { color } = JSON.parse(readFileSync('docs/design/design-tokens.json', 'utf8'));
  const role = Object.fromEntries(['background', 'surface', 'surfaceAlt', 'border', 'text', 'muted', 'accent'].map((k) => [color.dark[k].$value, color.light[k].$value]));
  const lum = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const bar = '<path d="M40 0H112L106 6H34Z" fill="#00AAFC"/>';
  const light = files.filter((f) => f.endsWith('.light.svg'));
  assert.equal(light.length, 6);
  for (const file of light) {
    const read = (f) => readFileSync(join(ROOT, f), 'utf8');
    const [dark, got] = [read(file.replace('.light', '')), read(file)];
    assert.ok(got.includes(bar), `${file}: barra da marca`);
    for (const [, value] of got.matchAll(/(?:fill|stroke)="([^"]*)"/g)) assert.match(value, /^(#[0-9A-F]{6}|none)$/, `${file}: ${value}`);
    assert.equal(got.replace(bar, ''), dark.replace(bar, '').replace(/#[0-9A-F]{6}/g, (c) => role[c] ?? 'cor fora dos tokens'), file);
  }
  for (const ink of ['text', 'muted', 'accent']) {
    for (const base of ['background', 'surface', 'surfaceAlt']) {
      assert.ok(contrast(color.light[ink].$value, color.light[base].$value) >= 4.5, `${ink} sobre ${base}`);
    }
  }
});

test('SVG sem script, evento, href ou referência externa', () => {
  for (const file of files.filter((f) => f.endsWith('.svg'))) {
    const svg = readFileSync(join(ROOT, file), 'utf8');
    assert.doesNotMatch(svg, /<script|\son\w+=|href=|<image|<foreignObject/i, file);
    assert.deepEqual([...svg.matchAll(/https?:\/\/[^"' )]+/g)].map((m) => m[0]).filter((u) => u !== 'http://www.w3.org/2000/svg'), [], file);
  }
});
