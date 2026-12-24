// 10.5I.5: estabilidade no carregamento. Fontes de reserva com a largura das definitivas e header
// na altura final desde a primeira pintura. O deslocamento acumulado (CLS) só existe no Chrome; nos
// outros navegadores, compara-se a geometria antes e depois da troca das fontes.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const tokens = JSON.parse(readFileSync(new URL('../../docs/design/design-tokens.json', import.meta.url), 'utf8'));
const LIMIT = 0.1;
const SECTIONS = ['about', 'experience', 'work', 'skills', 'contact'];

/** Segura os arquivos de fonte até `release()`: a página é pintada com a reserva. */
async function holdFonts(page) {
  let release;
  const gate = new Promise((r) => { release = r; });
  await page.route('**/*.woff2', async (route) => { await gate; await route.continue().catch(() => {}); });
  return release;
}
const recordShifts = (page) => page.addInitScript(() => {
  window.__cls = 0;
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
  }).observe({ type: 'layout-shift', buffered: true });
});
const frames = (page, n = 3) => page.evaluate(async (k) => { for (let i = 0; i < k; i += 1) await new Promise((r) => requestAnimationFrame(r)); }, n);
const tops = (page) => page.evaluate((ids) => ids.map((id) => document.getElementById(id).getBoundingClientRect().top + window.scrollY), SECTIONS);
const fontsLoaded = (page) => page.waitForFunction(() => [...document.fonts].filter((f) => !f.family.includes('Reserva') && f.status === 'loaded').length === 3);

test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); });

test('fontes de reserva: ativas antes das definitivas e só do aparelho', async ({ page }) => {
  const requests = [];
  page.on('request', (r) => { if (r.resourceType() === 'font') requests.push(new URL(r.url()).pathname); });
  const release = await holdFonts(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const status = () => page.evaluate(() => [...document.fonts].filter((f) => f.family.includes('Reserva')).map((f) => `${f.family.replace(/["']/g, '')} ${f.weight} ${f.status}`));
  // Pré-condição do computador: Arial ou Liberation Sans, e uma mono da lista.
  const { sans, mono } = tokens.font.fallback;
  for (const f of [sans, mono]) await expect.poll(status).toContain(`${f.family} ${f.faces[0].weight} loaded`);
  release();
  await fontsLoaded(page);
  expect(requests.sort()).toEqual(['/fonts/hanken-grotesk/HankenGrotesk-Variable.woff2', '/fonts/jetbrains-mono/JetBrainsMono-Medium.woff2', '/fonts/jetbrains-mono/JetBrainsMono-Regular.woff2']);
});

for (const [width, height] of [[390, 844], [1440, 900]]) {
  test(`${width}px: a troca das fontes quase não move as seções`, async ({ page, browserName }) => {
    await page.setViewportSize({ width, height });
    const release = await holdFonts(page);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await frames(page);
    const before = await tops(page);
    release();
    await fontsLoaded(page);
    await frames(page);
    const after = await tops(page);
    // Sem a reserva: até 568px a 390 e 310px a 1440. O WebKit do Linux não acha o negrito pelo
    // nome (o Safari usa o nome PostScript) e deixa uma diferença maior nos títulos.
    const limit = browserName === 'webkit' ? 80 : 30;
    before.forEach((top, i) => expect(Math.abs(top - after[i]), SECTIONS[i]).toBeLessThanOrEqual(limit));
  });

  test(`${width}px: links diretos ficam no lugar durante a troca das fontes`, async ({ page, browserName }) => {
    const limit = browserName === 'webkit' ? 80 : 30;
    await page.setViewportSize({ width, height });
    const release = await holdFonts(page);
    const place = () => page.evaluate(() => document.querySelector(location.hash).getBoundingClientRect().top);
    await page.goto('/#experience', { waitUntil: 'domcontentloaded' });
    await expect.poll(async () => Math.round(await place())).toBe(80);
    const before = await place();
    release();
    await fontsLoaded(page);
    await frames(page, 5);
    const after = await place();
    expect(Math.abs(after - before)).toBeLessThanOrEqual(limit);
  });

  for (const [name, options] of [['HTML inteiro', {}], ['texto a 200%', { zoom: true }]]) {
    test(`${width}px, ${name}: o header já nasce pronto, sem mudar de altura`, async ({ page, browserName }) => {
      await page.setViewportSize({ width, height });
      // Amostra a cada quadro, desde antes do header existir.
      await page.addInitScript((zoom) => {
        window.__header = [];
        const sample = () => {
          if (zoom && document.documentElement) document.documentElement.style.fontSize = '200%';
          const h = document.querySelector('.site-header');
          if (h && document.styleSheets.length) {
            window.__header.push([performance.now(), `${h.getBoundingClientRect().height},${getComputedStyle(h).position}`]);
            // Pintado antes de pronto (L-21), o header não mostra controle nem lista que ainda não funcione.
            const shown = (s) => [...h.querySelectorAll(s)].some((el) => el.getClientRects().length && getComputedStyle(el).visibility === 'visible');
            if (!document.documentElement.hasAttribute('data-header-ready') && (shown('button') || (innerWidth <= 860 && shown('.site-nav__link')))) window.__inert = true;
          }
          requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
        new MutationObserver((_, observer) => {
          if (!document.documentElement.hasAttribute('data-header-ready')) return;
          window.__ready = performance.now();
          observer.disconnect();
        }).observe(document, { subtree: true, attributeFilter: ['data-header-ready'] });
      }, options.zoom ?? false);
      await page.goto('/');
      await frames(page, 5);
      // O Firefox às vezes calcula um quadro entre o CSS e o script; não se observou pintura dele
      // (medição com o script atrasado de propósito, DECISIONS.md, 10.5I.5). Nele valem as amostras
      // desde a primeira pintura, e a ordem de execução é garantida pelo teste seguinte.
      await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length > 0);
      const { seen, early, inert, ready } = await page.evaluate((skip) => {
        const paint = performance.getEntriesByName('first-contentful-paint')[0].startTime;
        return {
          early: paint - window.__ready,
          ready: document.documentElement.hasAttribute('data-header-ready'),
          inert: window.__inert ?? false,
          seen: [...new Set(window.__header.filter(([time]) => !skip || time >= paint).map(([, state]) => state))],
        };
      }, browserName === 'firefox');
      expect(ready, 'header pronto').toBe(true);
      // O Chrome pode pintar antes de o header ficar pronto (L-21): vale a altura final em todo quadro.
      // Nos outros, a pintura vem depois. 1 ms: o Firefox arredonda os horários.
      if (browserName === 'chromium') expect(inert, 'controle ou lista à vista antes de o header funcionar').toBe(false);
      else expect(early, 'primeira pintura antes do header pronto').toBeGreaterThanOrEqual(-1);
      expect(seen).toEqual([`${parseFloat(tokens.layout.header.height.$value)},fixed`]);
    });
  }
}

test('o header fica pronto antes de o navegador ler o que vem depois dele', async ({ page }) => {
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.getElementById('lang-status') && !document.querySelector('main')) return;
      window.__readyBeforeContent = document.documentElement.hasAttribute('data-header-ready');
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto('/');
  expect(await page.evaluate(() => window.__readyBeforeContent)).toBe(true);
});

test('os caracteres que ativam a reserva não aumentam a página', async ({ page }) => {
  await page.goto('/');
  const gap = await page.evaluate(() => {
    const bottom = Math.max(...[...document.body.children].map((el) => el.getBoundingClientRect().bottom));
    return document.documentElement.scrollHeight - (bottom + window.scrollY);
  });
  expect(Math.abs(gap)).toBeLessThanOrEqual(1);
});

test.describe('deslocamento acumulado no Chrome', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'layout-shift, rede e CPU limitadas só existem no Chrome');

  for (const [width, height] of [[390, 844], [1440, 900]]) {
    for (const net of ['normal', 'lenta']) {
      test(`${width}px, rede ${net}, CPU 4x mais lenta, cache frio e quente: abaixo de ${LIMIT} no topo e nos links diretos`, async ({ browser }) => {
        test.slow();
        for (const hash of ['', ...SECTIONS.map((s) => `#${s}`)]) {
          const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
          for (const cache of ['frio', 'quente']) {
            const page = await context.newPage();
            await recordShifts(page);
            const client = await context.newCDPSession(page);
            await client.send('Network.enable');
            if (net === 'lenta') await client.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 });
            await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
            await page.goto(`/${hash}`);
            await page.evaluate(() => document.fonts.ready);
            await frames(page, 5);
            // Prova do cache: arquivo vindo dele não transfere nada.
            const moved = await page.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.woff2')).map((r) => r.transferSize));
            expect(moved.length).toBe(3);
            expect(moved.every((n) => (cache === 'quente' ? n === 0 : n > 0)), `cache ${cache}: ${moved}`).toBe(true);
            expect(await page.evaluate(() => window.__cls), `${hash || 'topo'}, cache ${cache}`).toBeLessThan(LIMIT);
            await page.close();
          }
          await context.close();
        }
      });
    }
  }
});
