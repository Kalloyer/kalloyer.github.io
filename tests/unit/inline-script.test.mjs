// 10.5I.5: script do header embutido no HTML, montado a partir de src/scripts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inlineScript } from '../../src/scripts/lib/inline-script.js';

const read = (p) => readFileSync(p, 'utf8');

test('o script do header é clássico, válido, isolado e igual a cada geração (hash estável)', () => {
  const build = () => inlineScript(read('src/scripts/lib/nav.js'), read('src/scripts/header.ts'));
  const code = build();
  assert.equal(code, build());
  assert.doesNotThrow(() => new Function(code));
  assert.match(code, /^\(function \(\) \{\n'use strict';/);
  assert.match(code, /function activeSection\(/);
  assert.match(code, /data-header-ready/);
  assert.doesNotMatch(code, /^\s*(\/\/|\/\*|\*)/m, 'comentário no HTML');
});

test('o script da chegada aos cases também é clássico, válido e igual a cada geração', () => {
  const build = () => inlineScript(read('src/scripts/case-arrival.ts'));
  assert.equal(build(), build());
  assert.doesNotThrow(() => new Function(build()));
  assert.match(build(), /MutationObserver/);
});

test('mantém textos com barras e recusa import, export e fim de script', () => {
  const code = inlineScript("const u: string = 'https://x/y'; // fim\n/** @type {X} */ (u).trim();\nconst keep = `a\n  // b`;\n/** outro */\nexport const a = 1;");
  assert.match(code, /'https:\/\/x\/y'/);
  assert.match(code, /u\)?\.trim\(\)/, 'comentário de bloco em linha não leva código junto');
  assert.match(code, /`a\n  \/\/ b`/, 'texto de várias linhas intacto');
  assert.doesNotMatch(code, /fim|outro|@type|: string|export/);
  assert.throws(() => inlineScript("import a from 'b';"), /import/);
  assert.throws(() => inlineScript('export default 1;'), /export/);
  assert.throws(() => inlineScript("const s = '</script>';"), /HTML/);
});

test('toda biblioteca importada pelo script do header é passada ao script embutido, antes dele', () => {
  const imported = [...read('src/scripts/header.ts').matchAll(/from '\.\/lib\/([\w-]+\.js)'/g)].map((m) => `lib/${m[1]}`);
  const page = read('src/components/SiteHeader.astro');
  const raw = Object.fromEntries([...page.matchAll(/import (\w+) from '\.\.\/scripts\/([\w/.-]+)\?raw'/g)].map((m) => [m[1], m[2]]));
  const passed = page.match(/inlineScript\(([^)]*)\)/)[1].split(',').map((name) => raw[name.trim()]);
  assert.ok(imported.length > 0);
  assert.equal(passed.at(-1), 'header.ts');
  assert.deepEqual(passed.slice(0, -1).sort(), imported.sort());
});
