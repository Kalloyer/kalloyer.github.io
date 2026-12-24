import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WORKFLOW, checkWorkflow } from '../helpers/workflow-policy.mjs';

const source = readFileSync(WORKFLOW, 'utf8');
const LAST = '        run: make validate-browsers\n';

test('workflow de validação: só confere, com leitura apenas e action fixada por SHA', () => {
  assert.deepEqual(checkWorkflow(source), []);
});

// Defeito simulado: [regra que o acusa, trecho, troca]. Sem regra própria, só a comparação com o
// arquivo aprovado o acusa: são formas de YAML ou de shell que nenhuma leitura por texto cobre.
const DEFECTS = {
  'action por tag': ['action fora da lista ou sem SHA', /@[0-9a-f]{40}/, '@v7'],
  'SHA curto': ['action fora da lista ou sem SHA', /@([0-9a-f]{12})[0-9a-f]{28}/, '@$1'],
  'action de outro autor, com SHA': ['action fora da lista ou sem SHA', 'actions/checkout@', 'outro/checkout@'],
  'permissão de escrita': ['gatilhos ou permissões', 'contents: read', 'contents: write'],
  'permissão no job': ['gatilhos ou permissões', '    timeout-minutes: 45\n', '    timeout-minutes: 45\n    permissions: write-all\n'],
  'gatilho com o token do repositório': ['gatilhos ou permissões', 'pull_request:', 'pull_request_target:'],
  'gatilho a mais': ['gatilhos ou permissões', 'workflow_dispatch:\n', 'workflow_dispatch:\n  schedule:\n    - cron: "0 0 * * *"\n'],
  'credencial guardada': ['credencial do checkout guardada', 'persist-credentials: false', 'persist-credentials: true'],
  segredo: ['segredo ou publicação', LAST, `        env:\n          T: \${{ secrets.T }}\n${LAST}`],
  'ambiente de publicação': ['segredo ou publicação', '    timeout-minutes: 60\n', '    timeout-minutes: 60\n    environment: github-pages\n'],
  'etapa que ignora a falha': ['falha ignorada', LAST, `        continue-on-error: true\n${LAST}`],
  'etapa condicionada': ['falha ignorada', LAST, `        if: false\n${LAST}`],
  'máquina que muda sozinha': ['máquina ou limite de tempo', 'ubuntu-24.04', 'ubuntu-latest'],
  'sem limite de tempo': ['máquina ou limite de tempo', '    timeout-minutes: 60\n', ''],
  'validação trocada': ['validação ausente', '          make validate\n', '          make check\n'],
  'navegadores sem validação': ['validação ausente', LAST, '        run: make build\n'],
  'validação que só é impressa': [null, '          make validate\n', '          echo \\\n          make validate\n'],
  'erros do make ignorados': [null, '          make validate\n', '          export MAKEFLAGS=-i\n          make validate\n'],
  'Makefile trocado antes': [null, '        run: make setup\n', "        run: echo 'validate:;' > GNUmakefile\n"],
  'commit antigo no checkout': [null, '          persist-credentials: false\n', '          persist-credentials: false\n          ref: e091dea\n'],
};
for (const [name, [rule, from, to]] of Object.entries(DEFECTS)) {
  test(`política do workflow acusa: ${name}`, () => {
    const broken = source.replace(from, to);
    assert.notEqual(broken, source, 'a troca não mudou o arquivo');
    assert.deepEqual(checkWorkflow(broken), [...(rule ? [rule] : []), 'diferente do aprovado']);
  });
}
