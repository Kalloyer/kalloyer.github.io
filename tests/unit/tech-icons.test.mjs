// 10.5E.R1: o mapa de ícones (src/data/tech.ts) cobre exatamente as tecnologias das etiquetas
// aprovadas, sem entrada sobrando, e coincide com o inventário usado pelos testes de navegador.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TECH_ICON_CLASSES } from '../e2e/tech-icons.mjs';

const json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const split = (list) => list.split(/,(?![^(]*\))/).map((s) => s.trim()).filter(Boolean);
const base = (label) => label.replace(/\s*\([^)]*\)$/, '');

function labels() {
  const out = [];
  for (const lang of ['pt-BR', 'en-US']) {
    const w = json(`src/i18n/${lang}/work.json`);
    const s = json(`src/i18n/${lang}/skills.json`);
    for (const k of ['re', 'hc', 'da']) out.push(...split(w[`${k}.tech`]));
    for (const k of ['pipelines', 'modeling', 'integration', 'architecture', 'automation']) out.push(...split(s[`skills.${k}.tech`]));
  }
  return out;
}

test('o mapa de src/data/tech.ts tem uma entrada por tecnologia das etiquetas, sem sobra', () => {
  const src = readFileSync('src/data/tech.ts', 'utf8');
  const body = src.slice(src.indexOf('TECH_ICONS'), src.indexOf('};', src.indexOf('TECH_ICONS')));
  const entries = [...body.matchAll(/^\s+(?:'([^']+)'|([A-Za-z]+)): ([A-Za-z]+),$/gm)].map((m) => [m[1] ?? m[2], m[3]]);
  const keys = new Set(entries.map(([k]) => k));
  const used = new Set(labels().map((l) => (keys.has(l) ? l : base(l))));
  assert.deepEqual([...keys].sort(), [...used].sort());
  assert.equal(new Set([...used].filter((k) => k !== 'AWS S3')).size, 22);
  // Componente importado de @lucide/astro/icons/<nome> = classe esperada pelos testes de navegador.
  const imports = Object.fromEntries([...src.matchAll(/^import (\w+) from '@lucide\/astro\/icons\/([a-z0-9-]+)';$/gm)].map((m) => [m[1], m[2]]));
  for (const [k, comp] of entries) assert.equal(imports[comp], TECH_ICON_CLASSES[k], k);
  assert.deepEqual(Object.keys(TECH_ICON_CLASSES).sort(), [...keys].sort());
});
