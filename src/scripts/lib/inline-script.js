// Monta um script clássico embutido a partir de arquivos de src/scripts (10.5I.5): o TypeScript do
// projeto tira tipos e comentários; aqui saem os import de lib/ (as bibliotecas vêm juntas), os
// `export` e o `export {}` que só marca o arquivo como módulo, e tudo fica isolado numa função. Só roda no build. Determinístico: o mesmo código gera
// o mesmo texto, condição para o hash da CSP (P5, 10.7).
import ts from 'typescript';

// verbatimModuleSyntax: sem ele, um import não usado some na conversão e escapa da recusa abaixo.
const options = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true, verbatimModuleSyntax: true };

/** @param {...string} sources código-fonte (JS ou TS), as dependências primeiro */
export function inlineScript(...sources) {
  const code = sources
    .map((source) => ts.transpileModule(source, { compilerOptions: options }).outputText)
    .join('')
    .replace(/^import \{[^}]*\} from '\.\/lib\/[\w-]+\.js';\n/gm, '')
    .replace(/^export \{\};\n?/gm, '')
    .replace(/^export (?=const |function )/gm, '')
    .trim();
  if (/^(import|export)\b/m.test(code)) throw new Error('script embutido não aceita import nem export');
  if (/<\/script|<!--/i.test(code)) throw new Error('script embutido com marcação de HTML');
  return `(function () {\n'use strict';\n${code}\n})();`;
}
