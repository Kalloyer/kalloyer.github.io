// Verificações de tokens compartilhadas por `npm run check` e pelos testes.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function loadTokens(root = '.') {
  return JSON.parse(readFileSync(join(root, 'docs/design/design-tokens.json'), 'utf8'));
}

function colorEntries(tokens, theme) {
  return Object.entries(tokens.color[theme]).filter(
    ([, token]) => token && typeof token === 'object' && '$value' in token,
  );
}

/** Compara src/styles/global.css com design-tokens.json. Retorna a lista de erros. */
export function checkCssAgainstTokens(root = '.') {
  const tokens = loadTokens(root);
  const css = readFileSync(join(root, 'src/styles/global.css'), 'utf8');
  const blocks = {
    dark: css.match(/:root \{([\s\S]*?)\n\}/)?.[1] ?? '',
    light: css.match(/:root\[data-theme='light'\] \{([\s\S]*?)\n\}/)?.[1] ?? '',
  };
  const errors = [];
  for (const theme of ['dark', 'light']) {
    for (const [key, token] of colorEntries(tokens, theme)) {
      const want = `--c-${key}: ${token.$value};`;
      if (!blocks[theme].includes(want)) errors.push(`${theme}.${key}: esperado "${want}"`);
    }
  }
  const pairs = [
    ['--container', tokens.layout.container.$value],
    ['--gutter', tokens.layout.gutter.$value],
    ['--radius-sm', tokens.radius.sm.$value],
    ['--radius-md', tokens.radius.md.$value],
    ['--radius-lg', tokens.radius.lg.$value],
    ['--focus-width', tokens.focus.width.$value],
    ['--focus-offset', tokens.focus.offset.$value],
  ];
  for (const [name, value] of pairs) {
    if (!blocks.dark.includes(`${name}: ${value};`)) errors.push(`${name}: esperado ${value}`);
  }
  return errors;
}

/** Compara as tabelas de cor das seções 2.1 e 2.2 do DESIGN.md com o JSON. */
export function checkDesignAgainstTokens(root = '.') {
  const tokens = loadTokens(root);
  const design = readFileSync(join(root, 'docs/DESIGN.md'), 'utf8');
  const sections = {
    dark: design.slice(design.indexOf('### 2.1'), design.indexOf('### 2.2')),
    light: design.slice(design.indexOf('### 2.2'), design.indexOf('### 2.3')),
  };
  const errors = [];
  for (const theme of ['dark', 'light']) {
    const rows = [...sections[theme].matchAll(/^\| (\w+) \| `(#[0-9A-Fa-f]{6})` \|/gm)];
    if (rows.length < 13) errors.push(`${theme}: tabela do DESIGN.md com ${rows.length} cores (esperado 13)`);
    for (const [, name, hex] of rows) {
      const token = tokens.color[theme][name];
      if (!token) errors.push(`${theme}.${name}: ausente no JSON`);
      else if (token.$value.toUpperCase() !== hex.toUpperCase()) {
        errors.push(`${theme}.${name}: DESIGN.md ${hex} difere do JSON ${token.$value}`);
      }
    }
  }
  return errors;
}
