// Servidor estático mínimo para testar o dist/ gerado. Somente loopback, porta recebida
// por argumento, sem dependências. É iniciado e encerrado pelo próprio Playwright.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const port = Number(process.argv[2]);
if (!Number.isInteger(port) || port < 1024) {
  console.error('uso: serve-dist.mjs <porta>');
  process.exit(64);
}
const root = resolve('dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    let path = normalize(decodeURIComponent(url.pathname));
    if (path.endsWith('/')) path += 'index.html';
    const file = join(root, path);
    if (!file.startsWith(root + '/')) throw Object.assign(new Error('fora de dist'), { code: 'ENOENT' });
    const body = await readFile(file);
    // Arquivos do site em cache, como no GitHub Pages; o HTML é sempre pedido de novo.
    const cache = /^\/(_astro|fonts)\//.test(url.pathname) ? { 'cache-control': 'max-age=600' } : {};
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream', ...cache });
    res.end(body);
  } catch {
    // Como o GitHub Pages: a 404.html do site, com status 404 e no endereço pedido, sem redirecionar.
    const body = await readFile(join(root, '404.html')).catch(() => null);
    res.writeHead(404, { 'content-type': body ? types['.html'] : 'text/plain; charset=utf-8' });
    res.end(body ?? 'não encontrado');
  }
}).listen(port, '127.0.0.1');
