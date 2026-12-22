// 10.5H.4: as animações juntas (transições, pipeline e grade), com o que o visitante pode fazer
// durante o movimento, e os critérios de acessibilidade das animações contínuas.
import { test, expect } from '@playwright/test';

const ORIGIN = 'http://127.0.0.1:4178';
const NAMES = { pt: ['Pausar animações', 'Ativar animações'], en: ['Pause animations', 'Turn on animations'] };

async function open(page, { lang = 'pt', path = '/' } = {}) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route('**/*', (route) => (route.request().url().startsWith(ORIGIN) ? route.continue() : route.abort()));
  await page.addInitScript((l) => { if (!localStorage.getItem('kr-lang')) localStorage.setItem('kr-lang', l); }, lang);
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  return errors;
}

const isActive = (page) => page.evaluate(() => document.querySelector('.hero').hasAttribute('data-grid-active'));

/** Leva o cursor ao pipeline, com a grade reagindo e os pulsos correndo. */
async function moveOverHero(page) {
  await page.locator('.pipeline-box').evaluate((e) => window.scrollTo({ top: Math.max(0, e.getBoundingClientRect().top + window.scrollY - 200), behavior: 'instant' }));
  await expect(async () => {
    const box = await page.locator('.pipeline-box').boundingBox();
    await page.mouse.move(box.x + box.width / 2 - 6, box.y + 40);
    await page.mouse.move(box.x + box.width / 2, box.y + 40);
    expect(await isActive(page)).toBe(true);
  }).toPass({ timeout: 4000 });
}

// Laços do pipeline; o ponto do cargo atual, em outra seção, fica suspenso fora da janela.
const loops = (page) => page.evaluate(() => document.getAnimations().filter((a) => a.effect.target.closest('[data-pipeline]') && a.effect.getComputedTiming().iterations === Infinity).map((a) => a.playState));

/** Percorre a página e devolve o que tem texto ou imagem e continua transparente. */
async function stuck(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((done) => { setTimeout(done, 40); });
    }
  });
  const hidden = () => page.evaluate(() => [...document.querySelectorAll('main *, header *, footer *')].filter((e) => !e.closest('[aria-hidden="true"], script, style') && (e.childElementCount === 0) && e.checkVisibility() && !e.checkVisibility({ opacityProperty: true })).map((e) => `${e.tagName} ${e.textContent.trim().slice(0, 30)}`));
  await expect.poll(hidden).toEqual([]);
}

test('tema, idioma, rotação e navegação durante as animações: tudo segue e nada fica preso', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = await open(page);
  await moveOverHero(page);
  await page.locator('[data-theme-toggle]').click();
  await moveOverHero(page);
  await page.locator('[data-lang-option="en"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  await moveOverHero(page);
  for (const [width, height] of [[844, 390], [390, 844], [1024, 768], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await moveOverHero(page);
    expect(new Set(await loops(page))).toEqual(new Set(['running']));
  }
  await page.evaluate(() => { window.location.hash = '#skills'; });
  await expect.poll(() => isActive(page)).toBe(false);
  await expect.poll(() => page.evaluate(() => document.querySelector('[data-pipeline]').hasAttribute('data-idle'))).toBe(true);
  await stuck(page);
  await moveOverHero(page);
  expect(new Set(await loops(page))).toEqual(new Set(['running']));
  expect(errors).toEqual([]);
});

for (const lang of ['pt', 'en']) {
  test(`${lang}: um só controle, por teclado, para todo o movimento contínuo, sem perder o foco`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, { lang });
    await moveOverHero(page);
    const [pause, resume] = NAMES[lang];
    await page.getByRole('button', { name: pause, exact: true }).focus();
    await page.keyboard.press('Space');
    await expect(page.getByRole('button', { name: resume, exact: true })).toBeFocused();
    await expect.poll(() => isActive(page)).toBe(false);
    // Nada mais se move: laços parados e nenhuma animação finita em curso (WCAG 2.2.2).
    await expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
    await page.keyboard.press('Space');
    await expect(page.getByRole('button', { name: pause, exact: true })).toBeFocused();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect.poll(async () => new Set(await loops(page))).toEqual(new Set(['running']));
  });
}

test('o brilho e os pulsos não piscam: menos de um ciclo por segundo, longe do limite de três (WCAG 2.3.1)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const durations = await page.evaluate(() => document.getAnimations().filter((a) => a.effect.getComputedTiming().iterations === Infinity).map((a) => a.effect.getComputedTiming().duration));
  expect(durations.length).toBeGreaterThan(6);
  expect(Math.min(...durations)).toBeGreaterThan(1000);
});

test('imprimir com a grade ativa: grade do CSS inteira, sem canvas, pulsos ou controle', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await moveOverHero(page);
  await page.emulateMedia({ media: 'print', reducedMotion: 'no-preference' });
  expect(await page.evaluate(() => [
    getComputedStyle(document.querySelector('.hero'), '::before').clipPath,
    ...['[data-hero-grid]', '.pipe-beam', '.pipe-glow', '.motion-toggle'].map((s) => getComputedStyle(document.querySelector(s)).display),
  ])).toEqual(['none', 'none', 'none', 'none', 'none']);
});

test('movimento reduzido ligado durante as animações: tudo para e nada fica escondido', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await moveOverHero(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => isActive(page)).toBe(false);
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
  await expect(page.locator('[data-motion-toggle]')).toHaveAccessibleName(NAMES.pt[1]);
  await stuck(page);
});

test('carregamento interrompido: sem o arquivo da aplicação, conteúdo visível e nada em laço', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route('**/_astro/*.js', (route) => route.abort());
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect.poll(() => page.locator('[data-reveal=""]').evaluateAll((els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length), { timeout: 8000 }).toBe(0);
  expect(await loops(page)).toEqual([]);
  await page.mouse.move(1100, 250);
  expect(await isActive(page)).toBe(false);
  await stuck(page);
});

test('densidade muda com a grade ativa (outro monitor): o canvas acompanha', async ({ page, browserName }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await moveOverHero(page);
  const ratio = () => page.evaluate(() => { const c = document.querySelector('[data-hero-grid]'); return c.width / c.getBoundingClientRect().width; });
  expect(await ratio()).toBe(1);
  if (browserName === 'chromium') {
    const client = await page.context().newCDPSession(page);
    await client.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
  } else {
    // Só o Chrome troca a densidade com a página aberta; aqui muda apenas o valor que o script lê.
    testInfo.annotations.push({ type: 'simulação', description: 'troca de densidade pelo valor de devicePixelRatio' });
    await page.evaluate(() => Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true }));
  }
  await moveOverHero(page);
  await expect.poll(ratio).toBe(2);
});
