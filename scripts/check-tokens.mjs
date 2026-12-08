// Confere global.css e DESIGN.md contra docs/design/design-tokens.json (fonte de verdade).
import { checkCssAgainstTokens, checkDesignAgainstTokens, checkTypographyAgainstTokens } from './lib/tokens.mjs';

const errors = [...checkCssAgainstTokens(), ...checkDesignAgainstTokens(), ...checkTypographyAgainstTokens()];
if (errors.length) {
  console.error(`Tokens divergentes (${errors.length}):\n` + errors.join('\n'));
  process.exit(1);
}
console.log('Tokens: global.css e DESIGN.md (cores e tipografia) iguais a design-tokens.json.');
