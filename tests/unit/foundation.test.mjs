// Fundação visual (10.5A): tipografia, espaçamento (A13) e fontes locais.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  loadTokens, resolveToken, expectedVars,
  checkCssAgainstTokens, checkDesignAgainstTokens, checkTypographyAgainstTokens,
} from '../../scripts/lib/tokens.mjs';

const tokens = loadTokens('.');

test('global.css, tabelas de cor e tabela tipográfica do DESIGN.md batem com o JSON', () => {
  assert.deepEqual(checkCssAgainstTokens('.'), []);
  assert.deepEqual(checkDesignAgainstTokens('.'), []);
  assert.deepEqual(checkTypographyAgainstTokens('.'), []);
});

test('os 12 estilos tipográficos nomeados têm as quatro variáveis e uma classe', () => {
  const css = readFileSync('src/styles/global.css', 'utf8');
  const names = Object.keys(tokens.font.size);
  assert.deepEqual(names, ['display', 'h2', 'h3', 'lead', 'body', 'small', 'label', 'aboutLead', 'jobTitle', 'bodyCompact', 'caption', 'chip']);
  for (const key of names) {
    const n = key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
    assert.match(css, new RegExp(`\\.type-${n} \\{`), `classe .type-${n}`);
    for (const part of ['size', 'lh', 'ls', 'weight']) assert.ok(css.includes(`--text-${n}-${part}:`), `--text-${n}-${part}`);
  }
  // 10 da escala + 18 de componente (navItemGap na 10.5B.1; buttonPaddingX, heroPaddingTop,
  // heroColumnGap e heroColumnGapCompact na 10.5B.2; heroRowGap e heroRowGapCompact na 10.5B.3)
  // + 4 medidas + 12 estilos x 4. Componentes: 28 desde a 10.5E (skillRowPaddingY);
  // 31 desde a 10.5F (contactActionsGap, footerPaddingY e footerItemGap).
  // 30 desde a HV.R2, sem caseLimitPaddingX (bloco Limite retirado).
  assert.equal(expectedVars(tokens).length, 10 + 30 + 4 + 12 * 4);
});

// Cópia mínima do projeto em diretório temporário, para provar que a verificação falha.
function mutated(edit) {
  const root = mkdtempSync(join(tmpdir(), 'kalloyer-tokens-'));
  try {
    for (const f of ['docs/design/design-tokens.json', 'docs/DESIGN.md', 'src/styles/global.css']) {
      mkdirSync(join(root, f, '..'), { recursive: true });
      cpSync(f, join(root, f));
    }
    edit(root);
    return {
      css: checkCssAgainstTokens(root), typo: checkTypographyAgainstTokens(root),
    };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
const patch = (root, file, from, to) => {
  const p = join(root, file);
  const text = readFileSync(p, 'utf8');
  assert.ok(text.includes(from), `trecho ausente: ${from}`);
  writeFileSync(p, text.replace(from, to));
};

test('a verificação falha quando espaçamento, tipografia ou DESIGN.md divergem', () => {
  assert.ok(mutated((r) => patch(r, 'src/styles/global.css', '--space-case-gap: 28px;', '--space-case-gap: 24px;')).css.length > 0);
  assert.ok(mutated((r) => patch(r, 'src/styles/global.css', '--text-h2-ls: -0.03em;', '--text-h2-ls: -0.02em;')).css.length > 0);
  assert.ok(mutated((r) => patch(r, 'src/styles/global.css', 'size-adjust: 94.65%;', 'size-adjust: 95%;')).css.length > 0);
  assert.ok(mutated((r) => patch(r, 'src/styles/global.css', "'Hanken Grotesk Reserva', system-ui", 'system-ui')).css.length > 0);
  assert.ok(mutated((r) => patch(r, 'docs/DESIGN.md', '| 0,95 | -0,04em | 700 |', '| 1,00 | -0,04em | 700 |')).typo.length > 0);
});

// 20 (buttonPaddingX) e 80 (heroPaddingTop) entraram na 10.5B.2; o 40 (heroRowGap) e o 28
// (heroRowGapCompact) ganharam token na 10.5B.3, pelo mesmo método.
// 6, 10 e 22 entraram com os cases (10.5D), pelo mesmo método.
const NUMBERS = [6, 10, 20, 22, 28, 30, 36, 40, 44, 52, 56, 80, 88];

test('A13: cada valor fora da escala aponta para um token nomeado (o 40, com origem provável a homologar)', () => {
  const a13 = tokens.implementationAdjustments.items.find((i) => i.id === 'A13');
  assert.equal(a13.status, 'implementado-aguardando-homologacao');
  assert.equal(a13.humanApproval, 'HV.02', 'a aprovação humana continua pendente (transferida da 10.5B.H)');
  assert.equal(a13.status, 'implementado-aguardando-homologacao');
  assert.deepEqual(Object.keys(a13.mapping).map(Number), NUMBERS);
  // 10.5B.3: o 40 ganhou origem provável (heroRowGap), ainda sujeita à HV.02.
  assert.match(a13.unmapped, /40px: provável origem/);
  assert.match(a13.unmapped, /HV\.02/);
  for (const n of NUMBERS) {
    const target = a13.mapping[String(n)];
    const names = [...target.matchAll(/space\.component\.(\w+)/g)].map((m) => m[1]);
    assert.ok(names.length > 0, `${n}: sem token`);
    const values = names.map((k) => {
      assert.ok(tokens.space.component[k], `token inexistente: ${k}`);
      return resolveToken(tokens, tokens.space.component[k].$value);
    });
    assert.ok(values.some((v) => v.includes(`${n}px`)), `${n}px não aparece em ${values.join(' | ')}`);
  }
});

test('A13: a escala de 4 px não foi alterada e não há valor duplicado fora de alias', () => {
  assert.deepEqual(Object.keys(tokens.space).filter((k) => /^\d+$/.test(k)), ['4', '8', '12', '16', '24', '32', '48', '64', '96', '128']);
  const own = new Map();
  const walk = (node, path) => {
    if (node && typeof node === 'object') {
      if (typeof node.$value === 'string') own.set(path, node.$value);
      for (const [k, v] of Object.entries(node)) if (!k.startsWith('$') && path !== 'implementationAdjustments') walk(v, path ? `${path}.${k}` : k);
    }
  };
  walk(tokens, '');
  for (const [k, t] of Object.entries(tokens.space.component)) {
    if (k.startsWith('$') || t.$value.startsWith('{')) continue;
    const dup = [...own].filter(([path, v]) => !path.startsWith('space.component.') && v === t.$value);
    assert.deepEqual(dup, [], `${k} duplica ${t.$value}: use alias`);
  }
});

test('só fontes auto-hospedadas: @font-face com caminhos locais e sem URL externa no CSS', () => {
  const css = readFileSync('src/styles/global.css', 'utf8');
  const urls = [...css.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1].replace(/['"]/g, ''));
  assert.ok(urls.length >= 3);
  for (const u of urls) assert.match(u, /^\/fonts\/(hanken-grotesk|jetbrains-mono)\/[\w-]+\.woff2$/, u);
  assert.doesNotMatch(css, /https?:\/\//);
  assert.doesNotMatch(css, /@import url/);
  assert.deepEqual(tokens.font.family.mono.$value.slice(0, 1), ['JetBrains Mono']);
});

test('A1: pipelineInactive é #838E92 no claro e acompanha borderStrong no escuro', () => {
  assert.equal(tokens.color.light.pipelineInactive.$value, '#838E92');
  assert.equal(tokens.color.dark.pipelineInactive.$value, tokens.color.dark.borderStrong.$value);
});
