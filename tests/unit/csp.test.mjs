// 10.7.2: geração e verificação da política de segurança de conteúdo (scripts/lib/csp.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import csp, { applyPolicy, verifyPolicy } from '../../scripts/csp-integration.mjs';
import { checkCss, checkHtml, insertPolicy, policyFor, tags } from '../../scripts/lib/csp.mjs';

const sha = (text) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;
const page = ({ script = 'a()', head = '', body = '<p>ok</p>' } = {}) =>
  `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="robots" content="noindex"><script>${script}</script>${head}<link rel="stylesheet" href="/_astro/a.css"></head><body>${body}<script type="module" src="/_astro/a.js"></script></body></html>`;

test('a política é exatamente a aprovada, com um hash por script embutido', () => {
  const html = page({ script: 'ação("é")', body: '<script>\n  b()\n</script><script>b2()</script><script>b2()</script>' });
  assert.equal(
    policyFor(html),
    `default-src 'none'; script-src 'self' ${sha('ação("é")')} ${sha('\n  b()\n')} ${sha('b2()')}; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'`,
  );
  assert.doesNotMatch(policyFor(html), /unsafe|\*|https?:|data:|blob:/);
});

test('entra logo depois do charset, preserva o resto byte a byte e passa na verificação', () => {
  const html = page();
  const out = insertPolicy(html);
  assert.match(out, /<head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="[^"]+"><meta name="robots" content="noindex">/);
  assert.equal(out.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, ''), html);
  assert.equal(out, insertPolicy(html), 'mesma entrada, mesma saída');
  assert.deepEqual(checkHtml(out), []);
});

test('mudar um script muda o hash, e a política antiga é acusada', () => {
  const [one, two] = [insertPolicy(page({ script: 'a()' })), insertPolicy(page({ script: 'a() ' }))];
  assert.notEqual(policyFor(one), policyFor(two));
  assert.deepEqual(checkHtml(two), []);
  assert.match(checkHtml(one.replace('<script>a()', '<script>a() ')).join(), /difere/);
});

test('o verificador acusa cada violação', () => {
  const good = insertPolicy(page());
  const policy = good.match(/<meta http-equiv[^>]*>/)[0];
  const inBody = (extra) => insertPolicy(page({ body: extra }));
  const cases = {
    'sem política': [good.replace(policy, ''), /esperada 1 política, há 0/],
    'duas políticas': [good.replace(policy, policy + policy), /há 2/],
    'só relatório': [good.replace('Content-Security-Policy', 'Content-Security-Policy-Report-Only'), /difere/],
    'depois do script': [good.replace(policy, '').replace('</script>', `</script>${policy}`), /vem depois de <meta>/],
    'fora do head': [good.replace(policy, '').replace('<head>', `${policy}<head>`), /fora do <head>/],
    'script sem hash': [good.replace('</body>', '<script>x()</script></body>'), /difere/],
    'hash sem script': [good.replace('<script>a()</script>', ''), /difere/],
    'permissão a mais': [good.replace("style-src 'self'", "style-src 'self' 'unsafe-inline'"), /difere/],
    'diretiva a menos': [good.replace("; base-uri 'none'", ''), /difere/],
    'atributo style': [inBody('<p style="color:red">x</p>'), /atributo style em <p>/],
    'atributo style sem aspas e em maiúsculas': [inBody('<P STYLE=color:red>x</P>'), /atributo style em <p>/],
    'atributo on*': [inBody('<img src="/a.png" onerror="x()">'), /atributo onerror/],
    '<style>': [inBody('<style>p{}</style>'), /elemento <style>/],
    '<base>': [inBody('<base href="/">'), /elemento <base>/],
    '<iframe>': [inBody('<iframe src="/a"></iframe>'), /elemento <iframe>/],
    '<form>': [inBody('<form></form>'), /elemento <form>/],
    '<object>': [inBody('<object data="/a"></object>'), /elemento <object>/],
    'imagem data:': [inBody('<img src="data:image/png;base64,AA">'), /esquema proibido/],
    'imagem externa': [inBody('<img src="https://x.test/a.png">'), /outra origem/],
    'imagem externa sem esquema': [inBody('<img src="//x.test/a.png">'), /outra origem/],
    'barra invertida': [inBody('<img src="/\\x.test/a.png">'), /outra origem/],
    'srcset externo': [inBody('<img src="/a.png" srcset="/a.png 1x, https://x.test/b.png 2x">'), /outra origem/],
    'srcset externo sem espaço': [inBody('<img src="/a.png" srcset="/a.png 1x,https://x.test/b.png 2x">'), /outra origem/],
    'srcset data:': [inBody('<img src="/a.png" srcset="/a.png 1x,data:image/png;base64,AA 2x">'), /esquema proibido/],
    'depois de comentário vazio': [inBody('<!--><p style="x">y</p><!-- -->'), /atributo style em <p>/],
    'depois de comentário fechado com --!>': [inBody('<!-- a --!><p style="x">y</p><!-- -->'), /atributo style em <p>/],
    'script externo': [inBody('<script src="https://x.test/a.js"></script>'), /outra origem/],
    'folha externa': [insertPolicy(page({ head: '<link rel="stylesheet" href="https://x.test/a.css">' })), /outra origem/],
    'link não previsto': [insertPolicy(page({ head: '<link rel="manifest" href="/m.json">' })), /não previsto/],
    'link javascript:': [inBody('<a href=" java&#x73;cript:x()">x</a>'), /esquema proibido/],
    'uso em SVG': [inBody('<svg><use xlink:href="https://x.test/a.svg#b"/></svg>'), /outra origem/],
    'refresh': [insertPolicy(page({ head: '<meta http-equiv="refresh" content="0;url=/x">' })), /redirecionamento/],
  };
  for (const [name, [html, expected]] of Object.entries(cases)) assert.match(checkHtml(html).join('\n'), expected, name);
});

test('não acusa o que é legítimo: link externo, metadado com endereço, texto e comentário com marcação', () => {
  const body = '<a href="https://github.com/Kalloyer">x</a><a href="#work">y</a><!-- <p style="x"> <script>n()</script> --><p title="a > b, style=">1 < 2, data: x</p><textarea><b style="x"></textarea><img src="/a.png" srcset="/a.png 1x, /b.png 2x">';
  assert.deepEqual(checkHtml(insertPolicy(page({ head: '<meta property="og:image" content="https://kalloyer.github.io/brand/og-image.png"><link rel="canonical" href="https://kalloyer.github.io/">', body }))), []);
  assert.equal(tags(body).filter((t) => t.name === 'script').length, 0);
});

test('recusa o que tornaria o hash incerto, política já existente e página sem charset', () => {
  assert.throws(() => policyFor(page({ script: 'a()\r\nb()' })), /hash não seria confiável/);
  assert.throws(() => policyFor(page({ script: '<!-- a()' })), /hash não seria confiável/);
  assert.throws(() => insertPolicy(insertPolicy(page())), /já tem uma política/);
  assert.throws(() => insertPolicy(page().replace('<meta charset="utf-8">', '')), /charset/);
});

test('folhas de estilo: só endereços da própria origem', () => {
  assert.deepEqual(checkCss('@font-face{src:url(/fonts/a.woff2)}a{background:url("/b.png")}b{background:image-set("/b.png" 1x, url(/c.png) type("image/png") 2x)}'), []);
  for (const css of ['a{background:url(https://x.test/a.png)}', "a{background:url('//x.test/a')}", 'a{background:url(data:image/png;base64,AA)}', '@import "/b.css";', 'a{background:image-set("https://x.test/a.png" 1x)}', 'a{background:url(h\\74tps://x.test/a.png)}', 'a{background:image-set("h\\74tps://x.test/a.png" 1x)}', 'a{background:image-set(linear-gradient(rgb(0,0,0),red) 1x, "https://x.test/a.png" 2x)}']) {
    assert.equal(checkCss(css).length, 1, css);
  }
});

test('a integração cobre todas as páginas, inclusive em subpastas, e falha o build com violação ou sem HTML', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'kalloyer-csp-'));
  try {
    const run = () => csp().hooks['astro:build:done']({ dir: pathToFileURL(`${dir}/`), logger: { info() {} } });
    await assert.rejects(run, /nenhum HTML/);
    mkdirSync(join(dir, 'sub'));
    const reset = () => {
      writeFileSync(join(dir, 'index.html'), page());
      writeFileSync(join(dir, 'sub', '404.html'), page({ script: 'outro()' }));
      writeFileSync(join(dir, 'a.css'), 'a{}');
    };
    reset();
    await run();
    for (const file of ['index.html', 'sub/404.html']) assert.deepEqual(checkHtml(readFileSync(join(dir, file), 'utf8')), [], file);
    // Alteração depois da inserção: a releitura do disco acusa.
    writeFileSync(join(dir, 'sub', '404.html'), readFileSync(join(dir, 'sub', '404.html'), 'utf8').replace('outro()', 'trocado()'));
    await assert.rejects(verifyPolicy(dir), /sub\/404\.html: a política difere/);
    reset();
    writeFileSync(join(dir, 'a.css'), '@import url(https://x.test/a.css);');
    await assert.rejects(run, /a\.css: @import/);
    reset();
    writeFileSync(join(dir, 'index.html'), page({ body: '<p style="x">x</p>' }));
    writeFileSync(join(dir, 'a.css'), 'a{}');
    await assert.rejects(run, /index\.html: atributo style/);
    reset();
    assert.equal(await applyPolicy(dir), 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('o build usa a integração, por último, e o hero não tem atributo style', () => {
  assert.match(readFileSync('astro.config.mjs', 'utf8'), /integrations: \[csp\(\)\]/);
  const hero = readFileSync('src/components/Hero.astro', 'utf8');
  assert.doesNotMatch(hero, /\sstyle=/);
  assert.deepEqual([...hero.matchAll(/ data-in="(\d)"/g)].map((m) => m[1]), ['4', '5', '6', '7', '8']);
});
