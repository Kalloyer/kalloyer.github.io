import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkCssAgainstTokens, checkDesignAgainstTokens } from '../../scripts/lib/tokens.mjs';

test('global.css espelha design-tokens.json (cores dos dois temas, layout, raios e foco)', () => {
  assert.deepEqual(checkCssAgainstTokens(), []);
});

test('as tabelas de cor do DESIGN.md (seções 2.1 e 2.2) coincidem com design-tokens.json', () => {
  assert.deepEqual(checkDesignAgainstTokens(), []);
});
