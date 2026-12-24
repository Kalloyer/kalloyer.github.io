// Política dos workflows: validação (10.7.4) e publicação (10.7.5). A trava é a comparação do
// arquivo inteiro com o aprovado: qualquer mudança reprova até alguém revisar e trocar APPROVED.
// As outras regras dizem o que está errado e continuam valendo para a versão nova.
import { createHash } from 'node:crypto';

export const VALIDATION = '.github/workflows/validacao.yml';
export const PUBLICATION = '.github/workflows/publicacao.yml';
const APPROVED = {
  [VALIDATION]: 'c51e9c29861b1e927f290a7c89227cfa5c2566fe52dd7b76f4a15f518d3f3eb0',
  [PUBLICATION]: 'd6ef811f678e62899e1c55421a0fc93d76601859efc4852078111dc3fc747c3a',
};

const count = (text, rule) => [...text.matchAll(rule)].length;
const triggers = (s) => (s.match(/^on:\n((?: .*\n)+)/m)?.[1].match(/^ {2}\w+(?=:)/gm) ?? []).map((l) => l.trim()).join();
const actions = (names) => (s) => s.split('\n').filter((l) => /\buses\b/.test(l) && !l.endsWith('uses: ./.github/workflows/validacao.yml'))
  .every((l) => new RegExp(`^ {8}uses: actions/(${names})@[0-9a-f]{40} # v\\d+\\.\\d+\\.\\d+$`).test(l));
const machines = (jobs) => (s) => count(s, /^ {4}runs-on: ubuntu-24\.04$/gm) === jobs && count(s, /runs-on/g) === jobs && count(s, /^ {4}timeout-minutes: [1-9]\d?$/gm) === jobs;
const COMMON = {
  'permissão geral': (s) => s.includes('\n\npermissions:\n  contents: read\n\n'),
  'credencial do checkout guardada': (s) => count(s, /uses: actions\/checkout@/g) === count(s, /persist-credentials: false$/gm),
  segredo: (s) => !/secrets|github\.token|GITHUB_TOKEN/i.test(s),
  'falha ignorada': (s) => !/continue-on-error|\|\||always\(\)|failure\(\)|cancelled\(\)/.test(s),
};

const RULES = {
  [VALIDATION]: {
    ...COMMON,
    gatilhos: (s) => triggers(s) === 'push,pull_request,workflow_dispatch,workflow_call' && s.includes('  push:\n    branches: [main]\n'),
    'action fora da lista ou sem SHA': actions('checkout|upload-pages-artifact'),
    'permissão a mais': (s) => count(s, /permissions/g) === 1 && !/:\s*write|write-all/.test(s),
    publicação: (s) => !/environment:|deploy|gh-pages|git\s+push/i.test(s),
    'etapa condicionada': (s) => count(s, /\bif:/g) === 1 && s.includes('\n        if: inputs.guardar\n        uses: actions/upload-pages-artifact@'),
    'máquina ou limite de tempo': machines(2),
    'hash sem origem própria': (s) => ['chrome', 'navegadores'].every((j) => s.includes(`      ${j}:\n        description: `) && s.includes(`        value: \${{ jobs.${j}.outputs.build }}\n`))
      && count(s, /^ {6}build: \$\{\{ steps\.build\.outputs\.hash \}\}$/gm) === 2,
    'validação ausente': (s) => /^ {10}make validate$/m.test(s) && /^ {8}run: make validate-browsers$/m.test(s),
  },
  [PUBLICATION]: {
    ...COMMON,
    gatilhos: (s) => triggers(s) === 'workflow_dispatch',
    'ensaio não é o padrão': (s) => s.includes('        options: [ensaio, publicar]\n        default: ensaio\n'),
    'action fora da lista ou sem SHA': actions('checkout|download-artifact|deploy-pages'),
    'permissão a mais': (s) => count(s, /permissions/g) === 2 && count(s, /write/g) === 2
      && s.includes('    permissions:\n      pages: write\n      id-token: write\n    environment:\n      name: github-pages\n'),
    'trava da publicação': (s) => count(s, /\bif:/g) === 1
      && s.includes("\n    needs: conferir\n    if: inputs.modo == 'publicar' && github.ref == 'refs/heads/main' && needs.conferir.outputs.liberado == 'true'\n"),
    'validação ausente': (s) => s.includes('\n    needs: pedido\n    uses: ./.github/workflows/validacao.yml\n    with:\n      guardar: true\n')
      && s.includes('\n    needs: validar\n') && s.includes('\n    needs: publicar\n'),
    'conferência ausente': (s) => ['pedido$', 'conferir artefato/site$', 'verificar artefato/site https://kalloyer\\.github\\.io/$'].every((c) => new RegExp(`node scripts/artefato\\.mjs ${c}`, 'm').test(s)),
    // Só o necessário entra no job que tem escrita: nada do projeto é baixado nem executado nele.
    'código no job com escrita': (s) => count(s.match(/^ {2}publicar:\n[\s\S]*?(?=^ {2}\w+:|(?![\s\S]))/m)?.[0] ?? 'run:', /\brun:|checkout/g) === 0,
    'máquina ou limite de tempo': machines(4),
  },
};
const UNCHANGED = 'diferente do aprovado';

export const checkWorkflow = (file, source) => [
  ...Object.keys(RULES[file]).filter((name) => !RULES[file][name](source)),
  ...(createHash('sha256').update(source).digest('hex') === APPROVED[file] ? [] : [UNCHANGED]),
];
