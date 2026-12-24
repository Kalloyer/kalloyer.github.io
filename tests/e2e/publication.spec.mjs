// 10.7.3: metadados de indexação e avisos de terceiros, como o build os entrega.
import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const SITE = 'https://kalloyer.github.io/';
const NOTICES = '/third-party-notices.txt';
const text = async (request, path, type) => {
  const response = await request.get(path);
  expect(response.status(), path).toBe(200);
  expect(response.headers()['content-type'], path).toContain(type);
  return response.text();
};
const canonical = (page) => page.locator('link[rel="canonical"]').evaluateAll((els) => els.map((l) => l.getAttribute('href')));

test('uma só URL: canonical, og:url e sitemap dizem o mesmo, com ou sem ?lang', async ({ page, request }) => {
  const sitemap = await text(request, '/sitemap.xml', 'xml');
  for (const path of ['/', '/?lang=en']) {
    await page.goto(path);
    expect(await canonical(page), path).toEqual([SITE]);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', SITE);
  }
  const doc = await page.evaluate((xml) => {
    const parsed = new DOMParser().parseFromString(xml, 'application/xml');
    return { error: parsed.querySelector('parsererror')?.textContent ?? null, root: parsed.documentElement.localName, ns: parsed.documentElement.namespaceURI, urls: [...parsed.getElementsByTagName('loc')].map((l) => l.textContent) };
  }, sitemap);
  expect(doc).toEqual({ error: null, root: 'urlset', ns: 'http://www.sitemaps.org/schemas/sitemap/0.9', urls: [SITE] });
});

test('robots.txt permite a leitura, para o noindex da 404 valer, e aponta o sitemap existente', async ({ request }) => {
  const robots = await text(request, '/robots.txt', 'text/plain');
  expect(robots.split('\n').map((l) => l.trim()).filter(Boolean)).toEqual(['User-agent: *', 'Allow: /', `Sitemap: ${SITE}sitemap.xml`]);
});

test('noindex só na 404, e ela sem canonical nem og:url', async ({ page, request }) => {
  for (const [path, expected] of [['/', []], ['/?lang=en', []], ['/nao-existe', ['noindex']]]) {
    expect((await request.get(path)).headers()['x-robots-tag'], path).toBeUndefined();
    await page.goto(path);
    expect(await page.locator('meta[name="robots" i], meta[name="googlebot" i]').evaluateAll((els) => els.map((m) => m.content)), path).toEqual(expected);
  }
  expect(await canonical(page)).toEqual([]);
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
});

test('avisos de terceiros: licenças por inteiro, iguais às dos pacotes e das fontes, com as versões em uso', async ({ request }) => {
  const notices = await text(request, NOTICES, 'text/plain');
  for (const path of ['node_modules/@lucide/astro/LICENSE', 'node_modules/tailwindcss/LICENSE', 'public/fonts/hanken-grotesk/OFL.txt', 'public/fonts/jetbrains-mono/OFL.txt']) {
    expect(notices, path).toContain(readFileSync(path, 'utf8').replace(/\r\n/g, '\n').trim());
  }
  for (const line of ['Lucide Icons and Contributors', 'Copyright (c) 2013-present Cole Bemis', 'Copyright (c) Tailwind Labs, Inc.', 'The Hanken Grotesk Project Authors', 'The JetBrains Mono Project Authors']) expect(notices).toContain(line);
  for (const name of ['@lucide/astro', 'tailwindcss']) {
    const { version } = JSON.parse(readFileSync(`node_modules/${name}/package.json`, 'utf8'));
    expect(notices).toContain(name === 'tailwindcss' ? `Tailwind CSS (${version})` : `(${name} ${version})`);
  }
  expect(notices).not.toMatch(/\/home\/|node_modules|@[\w-]+\.(com|org)/);
});

test('as duas páginas citam os avisos num comentário, sem nada visível, e usam a mesma folha de estilo', async ({ page, request }) => {
  const sheets = [];
  for (const path of ['/', '/nao-existe']) {
    const html = await (await request.get(path)).text();
    expect(html.match(/<!-- Third-party notices: (\S+) -->/)?.[1], path).toBe(NOTICES);
    expect(html, path).not.toContain('<style');
    sheets.push(...[...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]));
    await page.goto(path);
    expect(await page.locator('body').innerText(), path).not.toContain('third-party');
  }
  expect(sheets).toHaveLength(2);
  expect(sheets[0]).toBe(sheets[1]);
});
