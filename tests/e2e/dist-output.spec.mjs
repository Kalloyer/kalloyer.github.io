// O build estático contém só o esperado: uma página, só JavaScript próprio embutido e sem rotas extras.
import { test, expect } from '@playwright/test';

test('o dist expõe só a página técnica (sem rotas extras) e os assets públicos', async ({ request }) => {
  expect((await request.get('/')).status()).toBe(200);
  for (const path of ['/brand/favicon.svg', '/resume/kalleu-ribeiro-pt-br.pdf', '/fonts/hanken-grotesk/OFL.txt']) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  for (const path of ['/en/', '/pt/', '/index-en.html', '/icons/tech/kubernetes.svg', '/icons/tech/helm.svg', '/icons/tech/gnubash.svg', '/icons/tech/fastapi.svg', '/icons/tech/typescript.svg', '/icons/tech/modelcontextprotocol.svg']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test('só há JavaScript próprio e embutido (sem arquivo externo, CDN ou terceiro)', async ({ page }) => {
  await page.goto('/');
  const scripts = await page.locator('script').evaluateAll((els) => els.map((s) => ({ src: s.getAttribute('src'), type: s.type })));
  // O script bloqueante do <head> (tema, idioma, marcador de JS), o módulo do header e o da
  // rolagem suave das âncoras (D1).
  expect(scripts.length).toBe(3);
  expect(scripts.every((s) => s.src === null)).toBe(true);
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
