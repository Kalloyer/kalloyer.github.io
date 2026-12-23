// O build estático contém só o esperado: a página principal, a 404, só JavaScript próprio e sem rotas extras.
import { test, expect } from '@playwright/test';

test('o dist expõe só a página principal e a 404 (sem rotas extras) e os assets públicos', async ({ request }) => {
  expect((await request.get('/')).status()).toBe(200);
  for (const path of ['/brand/favicon.svg', '/resume/kalleu-ribeiro-pt-br.pdf', '/fonts/hanken-grotesk/OFL.txt', '/robots.txt', '/sitemap.xml', '/third-party-notices.txt']) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  for (const path of ['/en/', '/pt/', '/index-en.html', '/icons/tech/kubernetes.svg', '/icons/tech/helm.svg', '/icons/tech/gnubash.svg', '/icons/tech/fastapi.svg', '/icons/tech/typescript.svg', '/icons/tech/modelcontextprotocol.svg']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test('só há JavaScript próprio: crítico, header e chegada aos cases embutidos, aplicação em um arquivo local (sem CDN ou terceiro)', async ({ page, request }) => {
  const requested = [];
  page.on('request', (r) => { if (r.resourceType() === 'script') requested.push(r.url()); });
  await page.goto('/');
  const scripts = await page.locator('script').evaluateAll((els) => els.map((s) => ({ src: s.getAttribute('src'), type: s.type, head: !!s.closest('head'), critical: s.textContent.includes('kr-theme') && s.textContent.includes('data-js') })));
  // O script bloqueante do <head> (tema, idioma, marcador de JS), o script do header (10.5I.5), o da chegada por link
  // direto a um case (10.5I.6), os dois também embutidos, e, desde a
  // 10.5H.2 (decisão do proprietário), o da aplicação em arquivo próprio gerado pelo Astro.
  expect(scripts.length).toBe(4);
  const inline = scripts.filter((s) => s.src === null);
  const external = scripts.filter((s) => s.src !== null);
  expect(inline.length).toBe(3);
  expect(scripts[0]).toEqual({ src: null, type: '', head: true, critical: true });
  expect(external.length).toBe(1);
  expect(external[0].type).toBe('module');
  expect(external[0].src).toMatch(/^\/_astro\/[\w.-]+\.js$/);
  // Nenhum outro script é pedido, e o arquivo não importa nada de fora.
  expect(requested.map((u) => new URL(u).pathname)).toEqual([external[0].src]);
  expect(new URL(requested[0]).origin).toBe(new URL(page.url()).origin);
  const code = await (await request.get(external[0].src)).text();
  expect(code).not.toMatch(/https?:\/\/|\bimport\b/);
  // A ferramenta de auditoria (10.5I.2) é só de desenvolvimento: nada dela no que é publicado.
  for (const text of [code, await (await request.get('/')).text()]) expect(text).not.toMatch(/axe-core|axe\.run|deque/i);
});

test('sem JavaScript o conteúdo e a navegação continuam disponíveis (A9)', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('#site-nav a')).toHaveCount(5);
  for (const link of await page.locator('#site-nav a').all()) await expect(link).toBeVisible();
  await context.close();
});
