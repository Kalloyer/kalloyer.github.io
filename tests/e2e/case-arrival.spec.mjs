// 10.5I.6 (T-03): chegada por link direto a um case, ou a algo dentro dele. O case nasce aberto
// antes da pintura e sem animação; depois disso, tudo volta ao comportamento normal.
import { test, expect } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const CASES = ['real-estate', 'healthcare', 'analytics-assistant', 'data-automation'].map((s) => `work-${s}`);
const FIGURES = { 'work-real-estate': ['fig-re-arch', 'fig-re-unit', 'fig-re-app'], 'work-healthcare': ['fig-hc-arch', 'fig-hc-est', 'fig-hc-pro', 'fig-hc-lookup'], 'work-analytics-assistant': ['fig-aa-mockup'], 'work-data-automation': ['fig-da-arch'] };
const SIZES = [[390, 844], [1440, 900]];
/** Também a faixa em que o ícone do case fica acima do título. */
const CUT_SIZES = [[390, 844], [900, 1000], [1440, 900]];

const top = (page, id) => page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id);
/** Posição final, exata: depois de 300 ms em que nem ela nem a altura da página mudam; passados 5 s, falha. */
const settledTop = (page, id) => page.evaluate((i) => new Promise((done, fail) => {
  const start = performance.now();
  let last = '';
  let since = start;
  const sample = () => {
    const now = performance.now();
    const y = document.getElementById(i).getBoundingClientRect().top;
    const state = `${y} ${document.documentElement.scrollHeight}`;
    if (state !== last) [last, since] = [state, now];
    if (now - since >= 300) done(y);
    else if (now - start > 5000) fail(new Error(`#${i} não parou em 5 s: ${state}`));
    else requestAnimationFrame(sample);
  };
  sample();
}), id);
const isOpen = (page, id) => page.evaluate((i) => document.getElementById(i).querySelector('[data-case-details]').open, id);
const frames = (page, n = 4) => page.evaluate(async (k) => { for (let i = 0; i < k; i += 1) await new Promise((r) => requestAnimationFrame(r)); }, n);
const expandMs = (page, id) => page.evaluate((i) => {
  const value = getComputedStyle(document.getElementById(i).querySelector('[data-case-details]'), '::details-content').transitionDuration;
  return Math.max(...value.split(',').map(parseFloat)) * 1000;
}, id);
/** Segura o arquivo da aplicação até release(). */
async function holdApp(page) {
  let release;
  const gate = new Promise((r) => { release = r; });
  await page.route('**/_astro/*.js', async (route) => { await gate; await route.continue().catch(() => {}); });
  return release;
}
/** Registra, a cada quadro, se o case já lido estava aberto, e a altura dele depois do HTML inteiro. */
const watch = (page, id) => page.addInitScript((i) => {
  window.__seen = [];
  const sample = () => {
    const details = document.getElementById(i)?.querySelector('[data-case-details]');
    if (details && document.styleSheets.length) window.__seen.push([details.open, document.readyState === 'loading' ? null : Math.round(details.getBoundingClientRect().height)]);
    requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
}, id);

/** Entrega o HTML em dois pedaços, cortado antes do primeiro `marker` do case; release() manda o resto; release(false) encerra ali. */
async function chunkedServer(id, marker) {
  const html = await readFile('dist/index.html', 'utf8');
  const cut = html.indexOf(marker, html.indexOf(`<article id="${id}"`));
  if (cut < 0) throw new Error(`corte ausente: ${marker}`);
  const types = { '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon' };
  let release;
  const gate = new Promise((done) => { release = (whole = true) => done(whole); });
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    if (path === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.write(html.slice(0, cut));
      const whole = await gate;
      res.end(whole ? html.slice(cut) : undefined);
      return;
    }
    const body = await readFile(join('dist', path)).catch(() => null);
    res.writeHead(body ? 200 : 404, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
    res.end(body);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { url: `http://127.0.0.1:${server.address().port}/`, release, close: () => { release(); server.closeAllConnections(); return new Promise((done) => server.close(done)); } };
}

for (const [width, height] of CUT_SIZES) {
  // O navegador pode pintar em qualquer ponto da leitura: o que já está na página precisa estar
  // aberto e na posição e largura finais, senão o salto aparece (até 0,68 de CLS, em cerca de 1 carga em 100).
  for (const motion of ['no-preference', 'reduce']) for (const [hash, id, where, marker] of [
    ['work-real-estate', 'work-real-estate', 'antes do ícone', 'class="case__icon"'],
    ['work-real-estate', 'work-real-estate', 'antes do details', '<details'],
    ['work-healthcare', 'work-healthcare', 'no meio do detalhe', 'id="fig-hc-arch"'],
    ['fig-re-app', 'work-real-estate', 'antes do details', '<details'],
    ['fig-re-app', 'work-real-estate', 'antes da figura', 'id="fig-re-app"'],
    ['fig-hc-lookup', 'work-healthcare', 'antes da figura', 'id="fig-hc-lookup"'],
    ['fig-aa-mockup', 'work-analytics-assistant', 'antes da figura', 'id="fig-aa-mockup"'],
    ['fig-da-arch', 'work-data-automation', 'antes da figura', 'id="fig-da-arch"'],
  ]) {
    test(`${width}px, movimento ${motion}, #${hash}: HTML interrompido ${where}: o que já aparece está na geometria final`, async ({ page }) => {
      const server = await chunkedServer(id, marker);
      const box = () => page.evaluate((i) => {
        const c = document.getElementById(i);
        const r = c.getBoundingClientRect();
        const title = c.querySelector('.case__title').getBoundingClientRect();
        return { title: Math.round(title.y - r.y), x: Math.round(r.x), width: Math.round(r.width), shown: getComputedStyle(c).visibility === 'visible' && getComputedStyle(c).opacity === '1', open: c.querySelector('details')?.open ?? null };
      }, id);
      try {
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ reducedMotion: motion });
        page.goto(`${server.url}#${hash}`).catch(() => {});
        await page.waitForSelector(`#${id} .case__title`, { state: 'attached' });
        await page.waitForTimeout(400);
        const partial = await box();
        const early = !marker.startsWith('id=');
        // Antes do details o case ainda não está à vista; com ele, está aberto e revelado.
        expect([partial.open, partial.shown]).toEqual(early ? [null, false] : [true, true]);
        // Usar a página antes disso não devolve a animação a esta abertura.
        if (early) await page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' })));
        // Quadro a quadro, a revelação não passa por valores intermediários.
        await page.evaluate((i) => {
          window.__opacity = new Set();
          const sample = () => { window.__opacity.add(getComputedStyle(document.getElementById(i)).opacity); requestAnimationFrame(sample); };
          requestAnimationFrame(sample);
        }, id);
        server.release();
        await expect(page.locator('html')).toHaveAttribute('data-reveal-ready', '');
        await expect(page.locator(`#${id}`)).toHaveAttribute('data-arrival', 'done');
        await expect.poll(() => top(page, hash)).toBe(80);
        const final = await box();
        expect([final.x, final.width, final.open, final.shown]).toEqual([partial.x, partial.width, true, true]);
        if (!early) expect(final.title).toBe(partial.title);
        expect((await page.evaluate(() => [...window.__opacity])).filter((o) => o !== '0' && o !== '1')).toEqual([]);
        expect(await page.locator('.cases__pair[data-arrival]').count()).toBe(0);
      } finally {
        await server.close();
      }
    });
  }
}

for (const [width, height] of SIZES) {
  for (const id of CASES) {
    test(`${width}px, #${id}: aberto em todos os quadros, sem esperar a aplicação`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await watch(page, id);
      const release = await holdApp(page);
      await page.goto(`/#${id}`, { waitUntil: 'commit' });
      await page.waitForSelector('footer', { state: 'attached' });
      // A rolagem até o fragmento é a do navegador, no fim da leitura do HTML, que espera a
      // aplicação: aqui só o estado do case. O WebKit pode não calcular quadros até lá.
      await page.waitForTimeout(400);
      expect(await isOpen(page, id)).toBe(true);
      expect(await page.evaluate((i) => getComputedStyle(document.getElementById(i)).opacity, id)).toBe('1');
      release();
      await expect(page.locator('html')).toHaveAttribute('data-reveal-ready', '');
      await frames(page, 8);
      await expect.poll(() => top(page, id)).toBe(80);
      const seen = await page.evaluate(() => window.__seen);
      expect(seen.length).toBeGreaterThan(0);
      expect(seen.every(([open]) => open)).toBe(true);
      // Sem expansão em curso: as alturas só podem variar pela troca das fontes, nunca partir do zero.
      const heights = seen.map(([, h]) => h).filter((h) => h !== null);
      expect(Math.min(...heights) / Math.max(...heights)).toBeGreaterThan(0.9);
      // Só este case abriu, e o foco não foi movido.
      expect(await page.locator('[data-case-details][open]').count()).toBe(1);
      expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
    });
  }

  test(`${width}px: as nove figuras abrem o case delas e param sob o header`, async ({ browser }) => {
    test.slow();
    for (const [id, figures] of Object.entries(FIGURES)) {
      for (const figure of figures) {
        const page = await browser.newPage({ viewport: { width, height } });
        await page.goto(`/#${figure}`);
        expect(await isOpen(page, id), figure).toBe(true);
        await expect.poll(() => top(page, figure), { message: figure }).toBe(80);
        expect(await page.locator('[data-case-details][open]').count(), figure).toBe(1);
        await page.close();
      }
    }
  });
}

test('HTML que termina antes do details: o case marcado não fica invisível', async ({ page }) => {
  const server = await chunkedServer('work-real-estate', '<details');
  try {
    page.goto(`${server.url}#work-real-estate`).catch(() => {});
    const c = page.locator('#work-real-estate');
    await expect(c).toHaveAttribute('data-arrival', 'instant');
    await expect(c).toHaveCSS('visibility', 'hidden');
    server.release(false);
    await expect(c).toHaveCSS('visibility', 'visible');
    await expect(c).toHaveCSS('opacity', '1');
  } finally {
    await server.close();
  }
});

test('depois da chegada, fechar e abrir voltam a animar; com movimento reduzido, não', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#work-healthcare');
  await expect(page.locator('#work-healthcare')).toHaveAttribute('data-arrival', 'done');
  expect(await expandMs(page, 'work-healthcare')).toBe(400);
  expect(await expandMs(page, 'work-real-estate')).toBe(400);
  await page.locator('#work-healthcare summary').click();
  expect(await isOpen(page, 'work-healthcare')).toBe(false);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await expandMs(page, 'work-healthcare')).toBe(0);
});

test('case fechado antes de a aplicação chegar: ela não o reabre nem reposiciona a página', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const release = await holdApp(page);
  await page.goto('/#work-healthcare', { waitUntil: 'commit' });
  await page.waitForSelector('footer', { state: 'attached' });
  await page.locator('#work-healthcare summary').focus();
  await page.keyboard.press('Enter');
  expect(await isOpen(page, 'work-healthcare')).toBe(false);
  // A rolagem nativa até o fragmento é do navegador; conta só a que o site pediria.
  await page.evaluate(() => {
    window.__asked = 0;
    const native = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (...args) { window.__asked += 1; return native.apply(this, args); };
  });
  release();
  await expect(page.locator('html')).toHaveAttribute('data-reveal-ready', '');
  await page.waitForTimeout(700);
  expect(await isOpen(page, 'work-healthcare')).toBe(false);
  expect(await page.evaluate(() => window.__asked)).toBe(0);
});

test('recarregar, voltar e avançar: o case da URL abre sob o header', async ({ page }) => {
  await page.goto('/#work-healthcare');
  await expect.poll(() => top(page, 'work-healthcare')).toBe(80);
  const entries = await page.evaluate(() => history.length);
  await page.reload();
  expect(await isOpen(page, 'work-healthcare')).toBe(true);
  await expect.poll(() => top(page, 'work-healthcare')).toBe(80);
  expect(await page.evaluate(() => history.length)).toBe(entries);
  await page.evaluate(() => { location.hash = '#fig-re-app'; });
  await expect.poll(() => isOpen(page, 'work-real-estate')).toBe(true);
  // L-22, aceita: a entrada do case pode terminar depois do último ajuste da rolagem. Até 2 px, só aqui.
  expect(Math.abs(await settledTop(page, 'fig-re-app') - 80)).toBeLessThanOrEqual(2);
  await page.goBack();
  expect(new URL(page.url()).hash).toBe('#work-healthcare');
  await expect.poll(() => top(page, 'work-healthcare')).toBe(80);
  await page.goForward();
  expect(new URL(page.url()).hash).toBe('#fig-re-app');
  await expect.poll(() => top(page, 'fig-re-app')).toBe(80);
  // Sair para outro documento e voltar.
  await page.goto('/images/cases/real-estate/architecture-conceptual.pt-br.svg');
  await page.goBack();
  await expect.poll(() => isOpen(page, 'work-real-estate')).toBe(true);
});

test('idioma, tema e imagem ampliada depois da chegada: o case continua aberto', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?lang=pt#fig-re-unit');
  await expect.poll(() => top(page, 'fig-re-unit')).toBe(80);
  const zoom = page.locator('figure:has(#fig-re-unit) [data-figure-zoom]');
  await zoom.click();
  await expect(zoom).toHaveAttribute('aria-expanded', 'true');
  await page.locator('[data-lang-option="en"]').click();
  await page.locator('[data-theme-toggle]').click();
  expect(await isOpen(page, 'work-real-estate')).toBe(true);
  await expect(zoom).toHaveAttribute('aria-expanded', 'true');
  expect(new URL(page.url()).search + new URL(page.url()).hash).toBe('?lang=en#fig-re-unit');
  await zoom.focus();
  await page.keyboard.press('Escape');
  await expect(zoom).toHaveAttribute('aria-expanded', 'false');
  await expect(zoom).toBeFocused();
});

test('fragmento de seção, inexistente ou malformado: nenhum case abre e nada falha', async ({ browser }) => {
  for (const hash of ['', '#work', '#skills', '#nao-existe', '#%E0%A4%A']) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`/${hash}`);
    expect(await page.locator('[data-case-details][open]').count(), hash).toBe(0);
    expect(errors, hash).toEqual([]);
    await page.close();
  }
});

test('sem JavaScript: o link direto leva ao case fechado, que abre pelo summary', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/#work-healthcare');
  await expect(page.locator('#work-healthcare details')).not.toHaveAttribute('open', '');
  await page.locator('#work-healthcare summary').click();
  await expect(page.locator('#work-healthcare details')).toHaveAttribute('open', '');
  await context.close();
});

test('sem o arquivo da aplicação: o case do link abre, e nenhum controle inoperante aparece', async ({ page }) => {
  await page.route('**/_astro/*.js', (route) => route.abort());
  await page.goto('/#work-healthcare');
  expect(await isOpen(page, 'work-healthcare')).toBe(true);
  await expect(page.locator('#work-healthcare [data-case-collapse]')).toBeHidden();
  for (const zoom of await page.locator('#work-healthcare [data-figure-zoom]').all()) await expect(zoom).toBeHidden();
});

test.describe('deslocamento acumulado no Chrome', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'layout-shift, rede e CPU limitadas só existem no Chrome');

  for (const [width, height] of SIZES) {
    for (const reducedMotion of ['reduce', 'no-preference']) {
      test(`${width}px, movimento ${reducedMotion}: abaixo de 0.1 nos quatro cases e em figuras, rede lenta, CPU 4x, cache frio e quente`, async ({ browser }) => {
        test.slow();
        for (const id of [...CASES, 'fig-hc-lookup', 'fig-re-app']) {
          const context = await browser.newContext({ viewport: { width, height }, reducedMotion });
          for (const cache of ['frio', 'quente']) {
            const page = await context.newPage();
            await page.addInitScript(() => {
              window.__cls = 0;
              new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
            });
            const client = await context.newCDPSession(page);
            await client.send('Network.enable');
            await client.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 });
            await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
            await page.goto(`/#${id}`);
            await page.evaluate(() => document.fonts.ready);
            await page.waitForTimeout(600);
            expect(await page.evaluate(() => window.__cls), `#${id}, cache ${cache}`).toBeLessThan(0.1);
            await page.close();
          }
          await context.close();
        }
      });
    }
  }
});
