import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CONFIRMACAO, conferir, hash, lista, pedido, verificar } from '../../scripts/artefato.mjs';

const META = '<meta name="robots" content="noindex">';
function site(t, { index = 'início', notFound = `404 ${META}` } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'kalloyer-artefato-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'a b'));
  writeFileSync(join(dir, 'index.html'), index);
  writeFileSync(join(dir, '404.html'), notFound);
  writeFileSync(join(dir, 'a b', 'ç.txt'), 'texto');
  return dir;
}
const dados = (h, troca = {}) => ({ modo: 'publicar', ref: 'refs/heads/main', confirmacao: CONFIRMACAO, esperado: h, chrome: h, navegadores: h, ...troca });

test('o hash do build é o do find com sha256sum, e muda com nome ou conteúdo', (t) => {
  const dir = site(t);
  const shell = execFileSync('bash', ['-c', 'find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum | sha256sum'], { cwd: dir, encoding: 'utf8' });
  const antes = hash(dir);
  assert.equal(antes, shell.split(' ')[0]);
  writeFileSync(join(dir, 'a b', 'ç.txt'), 'texto!');
  assert.notEqual(hash(dir), antes);
});

test('recusa o que o Pages descartaria ou não aceita: nome com ponto, atalho e pasta vazia', (t) => {
  const oculto = site(t);
  writeFileSync(join(oculto, '.env'), 'x');
  assert.throws(() => lista(oculto), /não publicável/);
  const atalho = site(t);
  symlinkSync('index.html', join(atalho, 'x.html'));
  assert.throws(() => lista(atalho), /não publicável/);
  const vazia = mkdtempSync(join(tmpdir(), 'kalloyer-artefato-'));
  t.after(() => rmSync(vazia, { recursive: true, force: true }));
  assert.throws(() => lista(vazia), /vazia/);
});

test('pedido: cada campo errado é recusado; o ensaio dispensa só a confirmação', () => {
  const certo = dados('a'.repeat(64));
  assert.deepEqual(pedido(certo), []);
  assert.deepEqual(pedido({ ...certo, modo: 'ensaio', confirmacao: '' }), []);
  for (const troca of [{ modo: 'Publicar' }, { modo: undefined }, { ref: 'refs/heads/outra' }, { ref: 'refs/tags/main' }, { ref: 'refs/pull/1/merge' },
    { confirmacao: '' }, { confirmacao: 'publicar' }, { esperado: '' }, { esperado: undefined }, { esperado: `${'a'.repeat(63)}g` }, { modo: 'ensaio', esperado: 'abc' }]) {
    assert.equal(pedido({ ...certo, ...troca }).length, 1, JSON.stringify(troca));
  }
});

test('conferir: só libera com o artefato testado e homologado, no modo publicar e sem noindex na principal', (t) => {
  const dir = site(t);
  const h = hash(dir);
  assert.deepEqual(conferir(dir, dados(h)), { erros: [], trava: false, hash: h, liberado: true });
  assert.equal(conferir(dir, dados(h, { modo: 'ensaio' })).liberado, false);
  const outro = 'b'.repeat(64);
  for (const troca of [{ chrome: outro }, { navegadores: outro }, { esperado: outro }, { chrome: '' }, { navegadores: undefined }, { ref: 'refs/heads/x' }, { confirmacao: '' }]) {
    const r = conferir(dir, dados(h, troca));
    assert.equal(r.liberado, false, JSON.stringify(troca));
    assert.equal(r.erros.length, 1, JSON.stringify(troca));
  }
  const travado = site(t, { index: META });
  const r = conferir(travado, dados(hash(travado)));
  assert.equal(r.liberado, false);
  assert.match(r.erros.join(), /trava/);
  const ensaio = conferir(travado, dados(hash(travado), { modo: 'ensaio' }));
  assert.deepEqual([ensaio.erros, ensaio.trava, ensaio.liberado], [[], true, false]);
  const semNoindex = site(t, { notFound: '404' });
  assert.match(conferir(semNoindex, dados(hash(semNoindex))).erros.join(), /404 está sem noindex/);
});

test('as páginas atuais podem ser publicadas; se o noindex voltar à principal, publicar é recusado', (t) => {
  // Só a marcação: o comentário do início da 404 cita o noindex e esconderia a falta dele.
  const pagina = (nome) => readFileSync(`src/pages/${nome}.astro`, 'utf8').replace(/^---\n[\s\S]*?\n---\n/, '');
  const [index, notFound] = [pagina('index'), pagina('404')];
  const rodar = (dir, modo, confirmacao) => {
    const h = hash(dir);
    return spawnSync(process.execPath, ['scripts/artefato.mjs', 'conferir', dir], {
      encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: '', MODO: modo, REF: 'refs/heads/main', CONFIRMACAO: confirmacao, ESPERADO: h, CHROME: h, NAVEGADORES: h },
    });
  };
  const atual = rodar(site(t, { index, notFound }), 'publicar', CONFIRMACAO);
  assert.equal(atual.status, 0, atual.stderr);
  assert.match(atual.stdout, /trava do noindex: inativa/);
  const travado = site(t, { index: index.replace('<title>', `${META}<title>`), notFound });
  const publicar = rodar(travado, 'publicar', CONFIRMACAO);
  assert.equal(publicar.status, 1);
  assert.match(publicar.stderr, /trava: a página principal ainda tem noindex/);
  assert.equal(rodar(travado, 'ensaio', '').status, 0);
  const semMarca = notFound.replace('<meta name="robots" content="noindex" />', '');
  assert.notEqual(semMarca, notFound);
  assert.match(rodar(site(t, { index, notFound: semMarca }), 'publicar', CONFIRMACAO).stderr, /404 está sem noindex/);
});

test('conferir pela linha de comando informa ao workflow se a publicação está liberada', (t) => {
  const dir = site(t);
  const h = hash(dir);
  const saida = join(site(t), 'saida.txt');
  const rodar = (troca) => {
    writeFileSync(saida, '');
    const { status } = spawnSync(process.execPath, ['scripts/artefato.mjs', 'conferir', dir], {
      env: { ...process.env, GITHUB_OUTPUT: saida, MODO: 'publicar', REF: 'refs/heads/main', CONFIRMACAO, ESPERADO: h, CHROME: h, NAVEGADORES: h, ...troca },
    });
    return [status, readFileSync(saida, 'utf8')];
  };
  assert.deepEqual(rodar({}), [0, 'liberado=true\n']);
  assert.deepEqual(rodar({ MODO: 'ensaio' }), [0, 'liberado=false\n']);
  assert.deepEqual(rodar({ NAVEGADORES: '' }), [1, 'liberado=false\n']);
});

test('verificar: aceita o site igual e acusa arquivo trocado, ausente, 404 errada e redirecionamento', async (t) => {
  const dir = site(t);
  const troca = {};
  let falhas = 0;
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(1) || 'index.html';
    if (falhas > 0) { falhas -= 1; res.writeHead(503).end(); return; }
    if (troca[path]) { troca[path](res); return; }
    const file = lista(dir).some((f) => f.path === path) ? path : null;
    if (!file && troca.naoExiste) { troca.naoExiste(res); return; }
    res.writeHead(file ? 200 : 404).end(readFileSync(join(dir, file ?? '404.html')));
  });
  await new Promise((ok) => { server.listen(0, '127.0.0.1', ok); });
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}/`;
  const rodar = (tentativas = 1) => verificar(dir, base, { tentativas, espera: 1 });
  assert.deepEqual(await rodar(), { erros: [], conferidos: 5 });
  // A rede do GitHub demora a trocar a versão: uma falha passageira não reprova.
  falhas = 3;
  assert.deepEqual((await rodar(2)).erros, []);
  const acusa = async (nome, resposta, padrao, total = 1) => {
    troca[nome] = resposta;
    const { erros } = await rodar(2);
    delete troca[nome];
    assert.equal(erros.length, total, erros.join('; '));
    assert.match(erros[0], padrao);
  };
  await acusa('a b/ç.txt', (res) => res.writeHead(200).end('outro'), /diferente do artefato/);
  await acusa('a b/ç.txt', (res) => res.writeHead(404).end(), /status 404/);
  await acusa('naoExiste', (res) => res.writeHead(200).end(readFileSync(join(dir, '404.html'))), /status 200, e não 404/);
  await acusa('naoExiste', (res) => res.writeHead(404).end('404 do GitHub'), /diferente do artefato/);
  await acusa('index.html', (res) => res.writeHead(302, { location: '/404.html' }).end(), /index\.html|\/:/, 2);
});
