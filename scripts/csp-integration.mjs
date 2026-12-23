// Integração do Astro (10.7.2): no fim do build, insere a política em cada HTML de dist/ e, numa etapa separada, relê
// os arquivos do disco e falha o build se algo não couber nela. Precisa ser a última integração a mexer
// no HTML. O servidor de desenvolvimento não passa por aqui: a política só existe no build.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkCss, checkHtml, insertPolicy } from './lib/csp.mjs';

const list = async (dir, extension) =>
  (await readdir(dir, { recursive: true })).filter((file) => file.toLowerCase().endsWith(extension)).sort();

export async function applyPolicy(dir) {
  const pages = await list(dir, '.html');
  if (!pages.length) throw new Error('CSP: nenhum HTML no build');
  for (const page of pages) await writeFile(join(dir, page), insertPolicy(await readFile(join(dir, page), 'utf8')));
  return pages.length;
}

export async function verifyPolicy(dir) {
  const problems = [];
  for (const [extension, check] of [['.html', checkHtml], ['.css', checkCss]]) {
    for (const file of await list(dir, extension)) {
      for (const problem of check(await readFile(join(dir, file), 'utf8'))) problems.push(`${file}: ${problem}`);
    }
  }
  if (problems.length) throw new Error(`CSP: o build não cabe na política (${problems.length}):\n${problems.join('\n')}`);
}

export default function csp() {
  return {
    name: 'csp',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const count = await applyPolicy(root);
        await verifyPolicy(root);
        logger.info(`política inserida e conferida em ${count} página(s)`);
      },
    },
  };
}
