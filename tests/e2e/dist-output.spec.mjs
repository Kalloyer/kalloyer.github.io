// O build estático contém só o esperado: uma página, sem JavaScript de runtime nem rotas extras.
import { test, expect } from '@playwright/test';

test('o dist expõe só a página técnica (sem rotas extras) e os assets públicos', async ({ request }) => {
  expect((await request.get('/')).status()).toBe(200);
  for (const path of ['/brand/favicon.svg', '/resume/kalleu-ribeiro-pt-br.pdf', '/fonts/hanken-grotesk/OFL.txt']) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  for (const path of ['/en/', '/pt/', '/index-en.html', '/icons/tech/kubernetes.svg', '/icons/tech/helm.svg', '/icons/tech/gnubash.svg']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test('a página técnica não carrega JavaScript de aplicação', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('script').count()).toBe(0);
});
