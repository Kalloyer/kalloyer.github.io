// 10.5B.1: regra da seção ativa (CONTENT_ARCHITECTURE 3.4 e decisão de 2026-12-20) e
// paridade entre idiomas (AC-I1) sobre os dados versionados em src/i18n.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { activeSection, ACTIVE_LINE } from '../../src/scripts/lib/nav.js';
import { checkParity } from '../../src/i18n/parity.js';

const ids = ['about', 'experience', 'work', 'skills', 'contact'];
const at = (tops) => ids.map((id, i) => ({ id, top: tops[i] }));
const view = { viewportHeight: 1000, scrollBottomGap: 2000 };

test('nenhum link ativo enquanto nenhuma seção cruzou a linha de 35% (hero dominante)', () => {
  assert.equal(ACTIVE_LINE, 0.35);
  assert.equal(activeSection(at([351, 1400, 2400, 3400, 4400]), view), null);
  assert.equal(activeSection([], view), null);
});

test('ativa é a última seção cujo topo passou da linha de 35%', () => {
  assert.equal(activeSection(at([350, 1400, 2400, 3400, 4400]), view), 'about');
  assert.equal(activeSection(at([-900, 349, 1400, 2400, 3400]), view), 'experience');
  assert.equal(activeSection(at([-3000, -2000, -1000, 100, 900]), view), 'skills');
});

test('no fim do documento vale Contato, mesmo com o topo abaixo da linha', () => {
  const tops = at([-3000, -2000, -1000, 100, 700]);
  assert.equal(activeSection(tops, { viewportHeight: 1000, scrollBottomGap: 0 }), 'contact');
  assert.equal(activeSection(tops, { viewportHeight: 1000, scrollBottomGap: 4 }), 'contact');
  assert.equal(activeSection(tops, { viewportHeight: 1000, scrollBottomGap: 5 }), 'skills');
});

test('página curta no topo (fim do documento visível sobre o hero) não ativa nada', () => {
  assert.equal(activeSection(at([400, 500, 600, 700, 800]), { viewportHeight: 1000, scrollBottomGap: 0 }), null);
});

const load = () => {
  const root = 'src/i18n';
  const dicts = {};
  for (const lang of readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    dicts[lang.name] = {};
    for (const file of readdirSync(join(root, lang.name))) {
      dicts[lang.name][file.replace(/\.json$/, '')] = JSON.parse(readFileSync(join(root, lang.name, file), 'utf8'));
    }
  }
  return dicts;
};

test('AC-I1: os dados de src/i18n têm paridade completa entre pt-BR e en-US', () => {
  const dicts = load();
  assert.deepEqual(Object.keys(dicts).sort(), ['en-US', 'pt-BR']);
  assert.deepEqual(checkParity(dicts), []);
});

test('AC-I1: a verificação acusa chave ausente, valor vazio, pendência e marcadores diferentes', () => {
  const base = () => ({ 'pt-BR': { s: { a: 'Olá {n}', b: 'x' } }, 'en-US': { s: { a: 'Hi {n}', b: 'y' } } });
  assert.deepEqual(checkParity(base()), []);
  let d = base();
  delete d['en-US'].s.b;
  assert.match(checkParity(d).join(), /s\/b: ausente em en-US/);
  d = base();
  d['pt-BR'].s.b = '  ';
  assert.match(checkParity(d).join(), /valor vazio/);
  d = base();
  d['en-US'].s.b = 'TODO';
  assert.match(checkParity(d).join(), /marcador pendente/);
  d = base();
  d['en-US'].s.a = 'Hi {name}';
  assert.match(checkParity(d).join(), /marcadores técnicos diferentes/);
  d = base();
  d['en-US'].t = { a: 'z' };
  assert.match(checkParity(d).join(), /seção t: ausente em pt-BR/);
});

test('AC-I1: palavras comuns em minúsculas ("todo", "pendente") não contam como marcador', () => {
  const d = { 'pt-BR': { s: { a: 'Em todo o ciclo, nada pendente' } }, 'en-US': { s: { a: 'Across the whole cycle' } } };
  assert.deepEqual(checkParity(d), []);
});

test('componentes não têm texto traduzível literal (texto entre tags ou atributos de rótulo)', () => {
  const dir = 'src/components';
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.astro'))) {
    const src = readFileSync(join(dir, file), 'utf8')
      .replace(/^---[\s\S]*?\n---/, '')
      .replace(/<(style|script)[\s\S]*?<\/\1>/g, '');
    const texts = [...src.matchAll(/>([^<>{}]+)</g)].map((m) => m[1].trim()).filter((t) => /\p{L}/u.test(t));
    assert.deepEqual(texts, [], `${file}: texto literal`);
    const attrs = [...src.matchAll(/\b(aria-label|title|alt|placeholder)="([^"{]*)"/g)].filter((m) => /\p{L}/u.test(m[2]));
    assert.deepEqual(attrs.map((m) => m[0]), [], `${file}: rótulo literal`);
  }
});
