// Texto a 200% (10.5G; WCAG 1.4.4): fonte padrão do navegador em 32px, a configuração real da
// pessoa, que também move os breakpoints em em. Nada pode transbordar nem sair do alcance.
import { test, expect } from '@playwright/test';

const WIDTHS = [320, 360, 390, 430, 600, 760, 768, 860, 1024, 1280, 1440, 1920];

async function open(page, { lang = 'pt', js = true, font = 32 } = {}) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Page.enable');
  await cdp.send('Page.setFontSizes', { fontSizes: { standard: font, fixed: Math.round(font * 0.8125) } });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(js ? `/?lang=${lang}` : '/');
  await page.evaluate(() => {
    document.querySelectorAll('details').forEach((d) => { d.open = true; });
    return document.fonts.ready;
  });
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe(`${font}px`);
}

// Elementos fora da janela ou com conteúdo maior que a própria caixa. As molduras dos diagramas
// rolam por dentro; a barra entre PT e EN e o pulso da linha do tempo são decorativos.
const overflow = (page) => page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const skip = '.sr-only, svg, .lang__sep, .tl-node, .case-figure__frame';
  const bad = [...document.querySelectorAll('body *')].filter((el) => {
    if (!el.checkVisibility() || el.closest(skip)) return false;
    const r = el.getBoundingClientRect();
    if (!r.width) return false;
    const inner = getComputedStyle(el).display !== 'inline' && el.clientWidth && el.scrollWidth > el.clientWidth + 1;
    return r.right > vw + 1 || r.left < -1 || inner;
  });
  return { page: document.documentElement.scrollWidth - vw, bad: bad.slice(0, 5).map((el) => `${el.tagName}.${el.className}`) };
});

for (const lang of ['pt', 'en']) {
  test(`${lang}: 12 larguras sem transbordar, com os cases abertos`, async ({ page }) => {
    await open(page, { lang });
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      expect(await overflow(page), `${width}px`).toEqual({ page: 0, bad: [] });
    }
  });
}

// O contêiner para em 1280px: numa janela larga, as quatro colunas do hero só cabem na fonte padrão.
for (const [font, width] of [[24, 1440], [24, 1920], [32, 1920], [32, 2560]]) {
  test(`fonte de ${font}px a ${width}px: sem transbordar e com o nome inteiro, uma linha por palavra`, async ({ page }) => {
    await open(page, { font });
    await page.setViewportSize({ width, height: 1000 });
    expect(await overflow(page)).toEqual({ page: 0, bad: [] });
    const lines = await page.locator('.hero__name-line').evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))));
    expect(lines).toEqual([1, 1]);
  });
}

test('fonte padrão: a 1280px com barra de rolagem clássica, o hero segue em quatro colunas', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  // Barra de 17px simulada: a consulta de mídia conta a barra; o contêiner, não.
  await page.addStyleTag({ content: 'body { width: calc(100vw - 17px); }' });
  const columns = () => page.locator('.hero__grid').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(await columns()).toBe(4);
  await page.setViewportSize({ width: 1279, height: 900 });
  expect(await columns()).toBe(3);
});

test('sem JavaScript: 12 larguras sem transbordar', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await open(page, { js: false });
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 844 });
    expect(await overflow(page), `${width}px`).toEqual({ page: 0, bad: [] });
  }
  await context.close();
});

test('header: controles com 44px, sem sobreposição e dentro da barra; o menu recolhe também no desktop', async ({ page }) => {
  await open(page);
  for (const width of [320, 390, 860, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const boxes = await page.locator('.site-header__logo, .tool').evaluateAll((els) => els.filter((e) => e.checkVisibility()).map((e) => {
      const r = e.getBoundingClientRect();
      return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height };
    }));
    expect(boxes, `${width}`).toHaveLength(5);
    boxes.forEach((b, i) => {
      expect(b.w).toBeGreaterThanOrEqual(43.9);
      expect(b.h).toBeGreaterThanOrEqual(43.9);
      expect(b.t).toBeGreaterThanOrEqual(0);
      expect(b.b).toBeLessThanOrEqual(64);
      if (i > 0) expect(b.l, `${width}: ${i}`).toBeGreaterThanOrEqual(boxes[i - 1].r - 0.5);
    });
  }
});

test('menu numa janela baixa: rola por dentro e o último link é alcançável pelo teclado', async ({ page }) => {
  await open(page);
  await page.setViewportSize({ width: 320, height: 300 });
  await page.locator('[data-menu-toggle]').click();
  const nav = page.locator('#site-nav');
  expect(await nav.evaluate((el) => el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(300.5);
  for (let i = 0; i < 4; i += 1) await page.keyboard.press('Tab');
  await expect(nav.locator('a').last()).toBeFocused();
  // O painel rolou por dentro e o anel (5px para fora do link) cabe nele, embaixo e em cima.
  const ring = (which) => nav.evaluate((el, w) => {
    const a = [...el.querySelectorAll('a')].at(w).getBoundingClientRect();
    const n = el.getBoundingClientRect();
    return { scroll: el.scrollTop, above: a.top - n.top, below: n.bottom - a.bottom };
  }, which);
  const last = await ring(-1);
  expect(last.scroll).toBeGreaterThan(0);
  expect(last.below).toBeGreaterThanOrEqual(5);
  for (let i = 0; i < 4; i += 1) await page.keyboard.press('Shift+Tab');
  await expect(nav.locator('a').first()).toBeFocused();
  expect((await ring(0)).above).toBeGreaterThanOrEqual(5);
});

test('títulos de seção: o tamanho dobra de fato a 390px (28px para 56px)', async ({ page }) => {
  await open(page);
  await page.setViewportSize({ width: 390, height: 844 });
  const sizes = await page.locator('.section__title').evaluateAll((els) => els.map((e) => getComputedStyle(e).fontSize));
  expect(sizes).toEqual(Array(5).fill('56px'));
});
