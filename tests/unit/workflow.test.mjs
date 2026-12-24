import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PUBLICATION, VALIDATION, checkWorkflow } from '../helpers/workflow-policy.mjs';

const LAST = '        run: make validate-browsers\n';
const DEPLOY = '        uses: actions/deploy-pages@';
const NO_SHA = 'action fora da lista ou sem SHA';

// Defeito simulado: [regra que o acusa, trecho, troca]. Sem regra própria, só a comparação com o
// arquivo aprovado o acusa: são formas de YAML ou de shell que nenhuma leitura por texto cobre.
const DEFECTS = {
  [VALIDATION]: {
    'action por tag': [NO_SHA, /@[0-9a-f]{40}/, '@v7'],
    'SHA curto': [NO_SHA, /@([0-9a-f]{12})[0-9a-f]{28}/, '@$1'],
    'action de outro autor, com SHA': [[NO_SHA, 'etapa condicionada'], 'actions/upload-pages-artifact@', 'outro/upload-pages-artifact@'],
    'permissão geral de escrita': [['permissão geral', 'permissão a mais'], 'contents: read', 'contents: write'],
    'permissão no job': ['permissão a mais', '    timeout-minutes: 45\n', '    timeout-minutes: 45\n    permissions: write-all\n'],
    'gatilho com o token do repositório': ['gatilhos', 'pull_request:', 'pull_request_target:'],
    'gatilho a mais': ['gatilhos', '  workflow_dispatch:\n', '  workflow_dispatch:\n  schedule:\n    - cron: "0 0 * * *"\n'],
    'push em qualquer branch': ['gatilhos', '    branches: [main]\n', ''],
    'credencial guardada': ['credencial do checkout guardada', 'persist-credentials: false', 'persist-credentials: true'],
    segredo: ['segredo', LAST, `        env:\n          T: \${{ secrets.T }}\n${LAST}`],
    'ambiente de publicação': ['publicação', '    timeout-minutes: 60\n', '    timeout-minutes: 60\n    environment: github-pages\n'],
    'etapa que ignora a falha': ['falha ignorada', LAST, `        continue-on-error: true\n${LAST}`],
    'validação condicionada': ['etapa condicionada', LAST, `        if: false\n${LAST}`],
    'máquina que muda sozinha': ['máquina ou limite de tempo', 'ubuntu-24.04', 'ubuntu-latest'],
    'sem limite de tempo': ['máquina ou limite de tempo', '    timeout-minutes: 60\n', ''],
    'validação trocada': ['validação ausente', '          make validate\n', '          make check\n'],
    'navegadores sem validação': ['validação ausente', LAST, '        run: make build\n'],
    'validação que só é impressa': [null, '          make validate\n', '          echo \\\n          make validate\n'],
    'erros do make ignorados': [null, '          make validate\n', '          export MAKEFLAGS=-i\n          make validate\n'],
    'Makefile trocado antes': [null, '        run: make setup\n', "        run: echo 'validate:;' > GNUmakefile\n"],
    'commit antigo no checkout': [null, '          persist-credentials: false\n', '          persist-credentials: false\n          ref: e091dea\n'],
    'hash do Chrome no lugar do hash dos navegadores': ['hash sem origem própria', 'jobs.navegadores.outputs.build', 'jobs.chrome.outputs.build'],
    'outra pasta guardada': [null, '          path: dist\n', '          path: public\n'],
  },
  [PUBLICATION]: {
    'publicação a cada push': ['gatilhos', 'on:\n', 'on:\n  push:\n    branches: [main]\n'],
    'publicação agendada': ['gatilhos', 'on:\n', 'on:\n  schedule:\n    - cron: "0 0 * * *"\n'],
    'publicar por padrão': ['ensaio não é o padrão', 'default: ensaio', 'default: publicar'],
    'action por tag': [NO_SHA, /deploy-pages@[0-9a-f]{40}/, 'deploy-pages@v5'],
    'action fora da lista': [NO_SHA, 'actions/download-artifact@', 'actions/cache@'],
    'escrita no repositório': ['permissão a mais', '      pages: write\n', '      pages: write\n      contents: write\n'],
    'escrita em outro job': ['permissão a mais', '    needs: validar\n', '    needs: validar\n    permissions:\n      pages: write\n'],
    'sem o ambiente protegido': ['permissão a mais', '      name: github-pages\n      url', '      name: outro\n      url'],
    'sem a trava do noindex e dos hashes': ['trava da publicação', " && needs.conferir.outputs.liberado == 'true'", ''],
    'sem a trava do modo': ['trava da publicação', "inputs.modo == 'publicar' && ", ''],
    'sem a trava da branch': ['trava da publicação', " && github.ref == 'refs/heads/main'", ''],
    'publicação mesmo com falha': [['falha ignorada', 'trava da publicação'], '    if: inputs', '    if: always() && inputs'],
    'publicação sem a conferência': ['trava da publicação', '    needs: conferir\n', '    needs: validar\n'],
    'validação de outra versão': [[NO_SHA, 'validação ausente'], '    uses: ./.github/workflows/validacao.yml\n', '    uses: ./.github/workflows/validacao.yml@main\n'],
    'artefato não testado': ['validação ausente', 'guardar: true', 'guardar: false'],
    'conferência trocada': ['conferência ausente', 'artefato.mjs conferir artefato/site', 'artefato.mjs lista artefato/site'],
    'sem verificação no ar': ['conferência ausente', 'verificar artefato/site https://kalloyer.github.io/', 'hash artefato/site'],
    'código do projeto com escrita': ['código no job com escrita', DEPLOY, `        run: make build\n${DEPLOY}`],
    segredo: ['segredo', '          name: github-pages\n', '          name: github-pages\n          github-token: ${{ secrets.T }}\n'],
    'sem limite de tempo': ['máquina ou limite de tempo', '    timeout-minutes: 15\n', ''],
    'liberação forçada': [null, 'conferir artefato/site\n', 'conferir artefato/site\n          echo liberado=true >> "$GITHUB_OUTPUT"\n'],
    'hash homologado ignorado': [null, 'ESPERADO: ${{ inputs.hash }}\n          CHROME', 'ESPERADO: ${{ needs.validar.outputs.chrome }}\n          CHROME'],
  },
};

for (const [file, defects] of Object.entries(DEFECTS)) {
  const source = readFileSync(file, 'utf8');
  const label = file.split('/').at(-1);
  test(`${label}: igual ao aprovado e dentro da política`, () => {
    assert.deepEqual(checkWorkflow(file, source), []);
  });
  for (const [name, [rule, from, to]] of Object.entries(defects)) {
    test(`${label}, a política acusa: ${name}`, () => {
      const broken = source.replace(from, to);
      assert.notEqual(broken, source, 'a troca não mudou o arquivo');
      assert.deepEqual(checkWorkflow(file, broken), [...(rule ? [rule].flat() : []), 'diferente do aprovado']);
    });
  }
}
