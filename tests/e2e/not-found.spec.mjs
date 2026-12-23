// 10.7.3: página 404 própria. O servidor de teste a entrega como o GitHub Pages: status 404, no endereço pedido.
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../helpers/font-size.mjs';
import { fontsLoaded } from '../helpers/engines.mjs';
import { measureContrast, measureFocusRing } from '../helpers/contrast.mjs';
import { checkHtml, policyFor } from '../../scripts/lib/csp.mjs';

const NESTED = '/caminho/que/nao/existe';
const TEXT = {
  pt: { tab: 'Página não encontrada | Kalleu Ribeiro', lang: 'pt-BR', lines: ['Página não encontrada', 'O endereço pode ter mudado ou não existir.', 'Voltar ao início'] },
  en: { tab: 'Page not found | Kalleu Ribeiro', lang: 'en-US', lines: ['Page not found', 'The address may have changed or may not exist.', 'Back to home'] },
};
const BACKGROUND = { dark: ['rgb(11, 15, 20)', '#0B0F14'], light: ['rgb(246, 247, 245)', '#F6F7F5'] };

/** Preferência salva uma vez só: regravada a cada página, esconderia a perda dela na 404 ou na volta. */
const save = (page, { lang, theme }) => page.addInitScript(([l, t]) => {
  if (sessionStorage.getItem('teste-salvo')) return;
  sessionStorage.setItem('teste-salvo', '1');
  if (l) localStorage.setItem('kr-lang', l);
  if (t) localStorage.setItem('kr-theme', t);
}, [lang, theme]);
/** Tudo o que se lê na página, na ordem. */
const lines = (page) => page.locator('body').evaluate((body) => body.innerText.split('\n').map((s) => s.trim()).filter(Boolean));
const overflow = (page) => page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const bad = [...document.querySelectorAll('body *')].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width && (r.right > vw + 1 || r.left < -1 || (getComputedStyle(el).display !== 'inline' && el.clientWidth && el.scrollWidth > el.clientWidth + 1));
  });
  return { page: document.documentElement.scrollWidth - vw, bad: bad.map((el) => `${el.tagName}.${el.className}`) };
});

for (const path of ['/nao-existe', NESTED, `${NESTED}/`, '/cases/nao-existe.html', '/resume/nao-existe.pdf']) {
  test(`${path}: status 404 no endereço pedido, com estilos, fontes e nenhuma falha ou violação`, async ({ page, baseURL }) => {
    const bad = [];
    page.on('request', (r) => { if (!r.url().startsWith(baseURL)) bad.push(`externa: ${r.url()}`); });
    page.on('requestfailed', (r) => bad.push(`falhou: ${r.url()}`));
    page.on('response', (r) => { if (r.status() >= 400 && r.url() !== baseURL + path) bad.push(`${r.status()}: ${r.url()}`); });
    page.on('pageerror', (e) => bad.push(String(e)));
    await page.addInitScript(() => {
      window.__violations = [];
      document.addEventListener('securitypolicyviolation', (e) => window.__violations.push(`${e.effectiveDirective} ${e.blockedURI}`));
    });
    const response = await page.goto(path);
    expect(response.status()).toBe(404);
    expect(response.headers()['content-type']).toContain('text/html');
    expect(page.url()).toBe(baseURL + path);
    await fontsLoaded(page);
    expect(await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')))).toContain('Hanken Grotesk Variable');
    await expect(page.locator('body')).toHaveCSS('background-color', BACKGROUND.dark[0]);
    expect(await page.evaluate(() => window.__violations)).toEqual([]);
    expect(bad).toEqual([]);
  });
}

for (const lang of ['pt', 'en']) for (const theme of ['dark', 'light']) {
  test(`${lang}, ${theme}: só os textos aprovados, título, idioma e tema da preferência salva, e a volta os mantém`, async ({ page }) => {
    await save(page, { lang, theme });
    await page.goto(NESTED);
    await expect(page).toHaveTitle(TEXT[lang].tab);
    expect(await lines(page)).toEqual(TEXT[lang].lines);
    await expect(page.locator('html')).toHaveAttribute('lang', TEXT[lang].lang);
    await expect(page.locator('body')).toHaveCSS('background-color', BACKGROUND[theme][0]);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', BACKGROUND[theme][1]);
    // Sem header completo nem controles: um link, e nada mais.
    await expect(page.locator('header, nav, footer, button, input, select, summary')).toHaveCount(0);
    await expect(page.locator('a')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1, name: TEXT[lang].lines[0], exact: true })).toBeVisible();
    await page.getByRole('link', { name: TEXT[lang].lines[2], exact: true }).click();
    await expect(page).toHaveURL('/');
    await expect(page.locator('html')).toHaveAttribute('data-lang', lang);
    await expect(page.locator('body')).toHaveCSS('background-color', BACKGROUND[theme][0]);
  });
}

test('sem preferência salva: português e tema escuro, mesmo com o navegador em inglês e claro', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'en-US', colorScheme: 'light' });
  const page = await context.newPage();
  await page.goto(NESTED);
  expect(await lines(page)).toEqual(TEXT.pt.lines);
  await expect(page).toHaveTitle(TEXT.pt.tab);
  await expect(page.locator('body')).toHaveCSS('background-color', BACKGROUND.dark[0]);
  await context.close();
});

test('?lang válido prevalece sobre a preferência e não a grava; inválido é ignorado', async ({ page }) => {
  await save(page, { lang: 'pt' });
  await page.goto(`${NESTED}?lang=en`);
  expect(await lines(page)).toEqual(TEXT.en.lines);
  await expect(page).toHaveTitle(TEXT.en.tab);
  expect(await page.evaluate(() => localStorage.getItem('kr-lang'))).toBe('pt');
  await page.goto(`${NESTED}?lang=fr`);
  expect(await lines(page)).toEqual(TEXT.pt.lines);
});

test('sem JavaScript, em endereço aninhado: completa em português, com estilos, e o link leva ao início', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  expect((await page.goto(NESTED)).status()).toBe(404);
  await expect(page).toHaveTitle(TEXT.pt.tab);
  for (const text of TEXT.pt.lines) await expect(page.getByText(text, { exact: true })).toBeVisible();
  for (const text of TEXT.en.lines) await expect(page.getByText(text, { exact: true })).toBeHidden();
  await expect(page.locator('.missing__mark')).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('background-color', BACKGROUND.dark[0]);
  await page.getByRole('link').click();
  await expect(page).toHaveURL('/');
  await expect(page.locator('#hero-name')).toBeVisible();
  await context.close();
});

for (const theme of ['dark', 'light']) for (const lang of ['pt', 'en']) for (const width of [1440, 390]) {
  test(`acessibilidade: axe, contraste e foco pelo teclado (${theme}, ${lang}, ${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await save(page, { lang, theme });
    await page.goto(NESTED);
    await fontsLoaded(page);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa', 'best-practice']).analyze();
    expect(axe.passes.length).toBeGreaterThan(10);
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    expect(axe.incomplete.filter((v) => v.id !== 'color-contrast').map((v) => v.id)).toEqual([]);
    const seen = (await measureContrast(page)).filter((m) => m.kind !== 'segmento de marca do logo');
    expect(seen.filter((m) => !m.measured).map((m) => m.name)).toEqual([]);
    expect(seen.length).toBeGreaterThanOrEqual(3);
    expect(seen.filter((m) => m.ratio < m.min).map((m) => `${m.name} "${m.text}": ${m.ratio}`)).toEqual([]);
    const link = page.getByRole('link');
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    const ring = await measureFocusRing(page, link);
    expect(ring.ratio).toBeGreaterThanOrEqual(3);
    expect(ring.visible).toBeGreaterThanOrEqual(0.98);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/');
  });
}

test('contraste forçado: textos, logo e botão continuam distintos do fundo', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'o WebKit não tem contraste forçado');
  for (const colorScheme of ['dark', 'light']) {
    await page.emulateMedia({ forcedColors: 'active', colorScheme });
    await page.goto(NESTED);
    const colors = await page.evaluate(() => {
      const css = (s, p) => getComputedStyle(document.querySelector(s))[p];
      const back = css('body', 'backgroundColor');
      return { active: matchMedia('(forced-colors: active)').matches, same: Object.entries({ h1: css('h1', 'color'), texto: css('.missing__lead', 'color'), logo: css('.missing .k-stem-top', 'fill'), link: css('.btn', 'color'), borda: css('.btn', 'borderTopColor') }).filter(([, c]) => c === back).map(([n]) => n) };
    });
    expect(colors).toEqual({ active: true, same: [] });
  }
});

for (const lang of ['pt', 'en']) {
  test(`${lang}: sem transbordar de 320 a 1920px, com alvo de toque de 44px e sem rolagem à toa`, async ({ page }) => {
    await save(page, { lang });
    await page.goto(NESTED);
    await fontsLoaded(page);
    for (const width of [320, 360, 390, 430, 600, 760, 768, 860, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await overflow(page), `${width}px`).toEqual({ page: 0, bad: [] });
      expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), `${width}px, altura`).toBe(0);
      const box = await page.getByRole('link').boundingBox();
      expect(Math.min(box.height, box.width), `${width}px, alvo`).toBeGreaterThanOrEqual(44);
    }
    // Zoom de 400% numa tela de 1280 x 1024: tudo ao alcance pela rolagem.
    await page.setViewportSize({ width: 320, height: 256 });
    expect(await overflow(page)).toEqual({ page: 0, bad: [] });
    const reach = await page.evaluate(() => ({ top: document.querySelector('.missing__mark').getBoundingClientRect().top + scrollY, end: document.documentElement.scrollHeight - (document.querySelector('.btn').getBoundingClientRect().bottom + scrollY) }));
    expect(reach.top).toBeGreaterThanOrEqual(0);
    expect(reach.end).toBeGreaterThanOrEqual(0);
  });

  test(`${lang}: texto a 200% sem transbordar`, async ({ fontPage }) => {
    const page = await fontPage({ font: 32 });
    await page.goto(`${NESTED}?lang=${lang}`);
    await fontsLoaded(page);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe('32px');
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await overflow(page), `${width}px`).toEqual({ page: 0, bad: [] });
    }
  });
}

test('política de segurança própria, com o hash do único script, o mesmo do <head> da página principal', async ({ request }) => {
  const [missing, home] = [await (await request.get(NESTED)).text(), await (await request.get('/')).text()];
  expect(missing).toBe(readFileSync('dist/404.html', 'utf8'));
  expect(checkHtml(missing)).toEqual([]);
  const policy = (html) => html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/)[1];
  const hashes = (html) => policy(html).match(/'sha256-[^']+'/g);
  expect(policy(missing)).toBe(policyFor(missing));
  expect(hashes(missing)).toHaveLength(1);
  expect(hashes(home)).toContain(hashes(missing)[0]);
  // Todo endereço local é absoluto: relativo, quebraria num caminho aninhado.
  const urls = [...missing.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => m[1]);
  expect(urls.length).toBeGreaterThanOrEqual(5);
  expect(urls.filter((u) => !/^\/(?!\/)/.test(u))).toEqual([]);
});
