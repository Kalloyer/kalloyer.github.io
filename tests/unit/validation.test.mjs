import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import chrome from '../../playwright.config.mjs';

// Os testes que limitam a CPU rodam sozinhos: em paralelo, mediriam a disputa entre processos.
const GROUP = 'deslocamento acumulado no Chrome';
const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'));

test('a suíte do Chrome roda em dois grupos complementares, com a falha de qualquer um', () => {
  assert.equal(scripts['test:chrome'], `playwright test --workers=3 --grep-invert "${GROUP}"; comuns=$?; playwright test --workers=1 --grep "${GROUP}" && exit $comuns`);
  assert.equal(scripts.test, 'npm run test:unit && npm run test:chrome');
});

test('todo teste que limita a CPU ou a rede está no grupo que roda sozinho', () => {
  let found = 0;
  // Também os ajudantes e as subpastas: por ali, um teste comum poderia limitar a CPU sem aparecer.
  for (const file of readdirSync('tests', { recursive: true }).filter((f) => /^(e2e|helpers)\/.*\.mjs$/.test(f))) {
    // Cada bloco de primeiro nível começa na coluna zero.
    for (const block of readFileSync(`tests/${file}`, 'utf8').split(/^(?=\S)/m)) {
      if (!/setCPUThrottlingRate|emulateNetworkConditions/.test(block)) continue;
      found += 1;
      assert.ok(block.startsWith(`test.describe('${GROUP}'`), `${file}: ${block.split('\n')[0]}`);
    }
  }
  assert.equal(found, 2);
});

test('sem novas tentativas que escondam falha, e test.only bloqueado', () => {
  assert.equal(chrome.retries, 0);
  assert.equal(chrome.forbidOnly, true);
});
