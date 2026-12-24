// Política do workflow de validação (10.7.4). A trava é a comparação do arquivo inteiro com o
// aprovado: qualquer mudança reprova até alguém revisar e trocar APPROVED. As outras regras dizem
// o que está errado e continuam valendo para a versão nova.
import { createHash } from 'node:crypto';

export const WORKFLOW = '.github/workflows/validacao.yml';
const APPROVED = '1f2becbd72987848051359ce93a9da8048c7e2d49e2c6a6e29cda79639a20848';

const HEAD = `
on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:

permissions:
  contents: read

`;
const ACTION = /^\s+uses: actions\/checkout@[0-9a-f]{40} # v\d+\.\d+\.\d+$/;
const count = (text, rule) => [...text.matchAll(rule)].length;

const RULES = {
  'gatilhos ou permissões': (s) => s.includes(HEAD) && count(s, /permissions/g) === 1,
  'action fora da lista ou sem SHA': (s) => s.split('\n').filter((l) => /\buses\b/.test(l)).every((l) => ACTION.test(l)),
  'credencial do checkout guardada': (s) => count(s, /\buses\b/g) === count(s, /persist-credentials: false$/gm),
  'segredo ou publicação': (s) => !/secrets|github\.token|environment:|deploy|gh-pages|git\s+push/i.test(s),
  'falha ignorada': (s) => !/continue-on-error|\|\||\bif:/.test(s),
  'máquina ou limite de tempo': (s) => count(s, /^ {4}runs-on: ubuntu-24\.04$/gm) === 2 && count(s, /runs-on/g) === 2 && count(s, /^ {4}timeout-minutes: [1-9]\d$/gm) === 2,
  'validação ausente': (s) => /^ {10}make validate$/m.test(s) && /^ {8}run: make validate-browsers$/m.test(s),
  'diferente do aprovado': (s) => createHash('sha256').update(s).digest('hex') === APPROVED,
};

export const checkWorkflow = (source) => Object.keys(RULES).filter((name) => !RULES[name](source));
