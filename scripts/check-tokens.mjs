// Confere src/styles/global.css contra docs/design/design-tokens.json.
import { readFileSync } from 'node:fs';

const tokens = JSON.parse(readFileSync('docs/design/design-tokens.json', 'utf8'));
const css = readFileSync('src/styles/global.css', 'utf8');
const blocks = {
  dark: css.match(/:root \{([\s\S]*?)\n\}/)?.[1] ?? '',
  light: css.match(/:root\[data-theme='light'\] \{([\s\S]*?)\n\}/)?.[1] ?? '',
};
const errors = [];
for (const theme of ['dark', 'light']) {
  for (const [key, token] of Object.entries(tokens.color[theme])) {
    if (!token || typeof token !== 'object' || !('$value' in token)) continue;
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
if (errors.length) {
  console.error(`Tokens divergentes (${errors.length}):\n` + errors.join('\n'));
  process.exit(1);
}
console.log('Tokens de global.css iguais a design-tokens.json.');
