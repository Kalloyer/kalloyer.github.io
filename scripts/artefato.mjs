// Conferências da publicação (10.7.5), usadas por .github/workflows/publicacao.yml. Não publica nada.
//   hash <pasta>             identidade do build, a informar no pedido de publicação
//   lista <pasta>            um hash por arquivo, para comparar dois builds
//   pedido                   recusa um pedido incompleto antes de gastar a validação
//   conferir <pasta>         o artefato é o validado e o homologado; aplica as travas
//   verificar <pasta> <url>  o que está no ar é o artefato, arquivo por arquivo
import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const CONFIRMACAO = 'publicar kalloyer.github.io';
const sha = (data) => createHash('sha256').update(data).digest('hex');

export function lista(dir) {
  const files = [];
  const walk = (prefix) => {
    for (const e of readdirSync(join(dir, prefix), { withFileTypes: true })) {
      const path = prefix ? `${prefix}/${e.name}` : e.name;
      // A action do Pages descarta nomes com ponto no início, e o Pages recusa atalhos.
      if (e.name.startsWith('.') || !(e.isFile() || e.isDirectory())) throw new Error(`item não publicável: ${path}`);
      if (e.isDirectory()) walk(path);
      else files.push(path);
    }
  };
  walk('');
  if (!files.length) throw new Error('pasta vazia');
  return files.sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b))).map((path) => ({ path, sha: sha(readFileSync(join(dir, path))) }));
}

// Mesmo formato de: find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum
export const texto = (files) => files.map((f) => `${f.sha}  ./${f.path}\n`).join('');
export const hash = (dir) => sha(texto(lista(dir)));

export function pedido({ modo, ref, confirmacao, esperado }) {
  const out = [];
  if (!['ensaio', 'publicar'].includes(modo)) out.push(`modo desconhecido: ${modo}`);
  if (ref !== 'refs/heads/main') out.push(`só a main pode ser usada, e não ${ref}`);
  if (!/^[0-9a-f]{64}$/.test(esperado ?? '')) out.push('informe o hash do build homologado (64 caracteres)');
  if (modo === 'publicar' && confirmacao !== CONFIRMACAO) out.push(`para publicar, a confirmação é: ${CONFIRMACAO}`);
  return out;
}

export function conferir(dir, dados) {
  const out = pedido(dados);
  const atual = hash(dir);
  for (const [nome, valor] of [['validado no Chrome', dados.chrome], ['validado no Firefox e no WebKit', dados.navegadores], ['homologado', dados.esperado]]) {
    if (valor !== atual) out.push(`o artefato (${atual}) não é o ${nome} (${valor || 'ausente'})`);
  }
  if (!/noindex/i.test(readFileSync(join(dir, '404.html'), 'utf8'))) out.push('a 404 está sem noindex');
  const trava = /noindex/i.test(readFileSync(join(dir, 'index.html'), 'utf8'));
  if (trava && dados.modo === 'publicar') out.push('trava: a página principal ainda tem noindex');
  return { erros: out, trava, hash: atual, liberado: out.length === 0 && !trava && dados.modo === 'publicar' };
}

export async function verificar(dir, base, { tentativas = 20, espera = 15_000 } = {}) {
  const files = lista(dir);
  // Um parâmetro próprio por build evita a cópia antiga guardada na rede do GitHub.
  const versao = sha(texto(files)).slice(0, 16);
  const pagina = (path) => files.find((f) => f.path === path)?.sha;
  const alvos = [
    ...files.map((f) => ({ path: f.path.split('/').map(encodeURIComponent).join('/'), status: 200, sha: f.sha })),
    { path: '', status: 200, sha: pagina('index.html') },
    { path: `nao-existe/${versao}`, status: 404, sha: pagina('404.html') },
  ];
  const testar = async ({ path, status, sha: certo }) => {
    try {
      const r = await fetch(`${new URL(path, base)}?v=${versao}`, { redirect: 'error', signal: AbortSignal.timeout(20_000) });
      const corpo = Buffer.from(await r.arrayBuffer());
      if (r.status !== status) return `/${path}: status ${r.status}, e não ${status}`;
      return sha(corpo) === certo ? null : `/${path}: diferente do artefato`;
    } catch (e) {
      return `/${path}: ${e.cause?.code ?? e.message}`;
    }
  };
  let faltam = alvos;
  let erros = [];
  for (let i = 1; faltam.length && i <= tentativas; i += 1) {
    if (i > 1) await new Promise((ok) => { setTimeout(ok, espera); });
    const r = [];
    for (const alvo of faltam) r.push(await testar(alvo));
    faltam = faltam.filter((_, n) => r[n]);
    erros = r.filter(Boolean);
  }
  return { erros, conferidos: alvos.length };
}

async function main([comando, dir, url]) {
  const { MODO: modo, REF: ref, CONFIRMACAO: confirmacao, ESPERADO: esperado, CHROME: chrome, NAVEGADORES: navegadores, GITHUB_OUTPUT: saida } = process.env;
  const fim = (erros, ok) => {
    for (const e of erros) console.error(`ERRO: ${e}`);
    if (erros.length) process.exitCode = 1;
    else console.log(ok);
  };
  if (comando === 'hash') return console.log(hash(dir));
  if (comando === 'lista') return process.stdout.write(texto(lista(dir)));
  if (comando === 'pedido') return fim(pedido({ modo, ref, confirmacao, esperado }), `pedido aceito, modo ${modo}`);
  if (comando === 'conferir') {
    const r = conferir(dir, { modo, ref, confirmacao, esperado, chrome, navegadores });
    if (saida) appendFileSync(saida, `liberado=${r.liberado}\n`);
    console.log(`artefato: ${r.hash}\ntrava do noindex: ${r.trava ? 'ativa, publicação bloqueada' : 'inativa'}`);
    return fim(r.erros, r.liberado ? 'liberado para a aprovação da publicação' : 'ensaio concluído: nada será publicado');
  }
  if (comando === 'verificar') {
    const r = await verificar(dir, url);
    return fim(r.erros, `no ar, igual ao artefato: ${r.conferidos} endereços`);
  }
  console.error('uso: artefato.mjs hash|lista|pedido|conferir|verificar (veja o início do arquivo)');
  process.exitCode = 64;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main(process.argv.slice(2));
