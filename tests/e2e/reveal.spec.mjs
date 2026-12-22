// Transições entre as seções (10.5H.1): divisor, título e conteúdo revelados ao rolar, sem
// interferir em rolagem, links, foco, movimento reduzido ou página sem JavaScript.
import { test, expect } from '@playwright/test';
import { fontsLoaded } from '../helpers/engines.mjs';

const SECTIONS = ['about', 'experience', 'work', 'skills', 'contact'];
const open = async (page, path = '/') => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(path);
  await fontsLoaded(page);
};
const line = (page, id) => page.evaluate((i) => {
  const t = getComputedStyle(document.querySelector(`#${i} .section__rule`), '::before').transform;
  return t === 'none' ? 1 : new DOMMatrix(t).a;
}, id);
// Filete vertical do conteúdo (acima de 900px): escala vertical da linha.
const vertical = (page, id) => page.evaluate((i) => {
  const t = getComputedStyle(document.querySelector(`#${i} .section__body`), '::before').transform;
  return t === 'none' ? 1 : new DOMMatrix(t).d;
}, id);
const revealed = (page, sel) => page.locator(sel).evaluate((e) => e.classList.contains('is-revealed'));
const top = (page, sel) => page.locator(sel).evaluate((e) => Math.round(e.getBoundingClientRect().top));

test('toda seção revela o divisor, o título, o filete vertical e o conteúdo, nessa ordem', async ({ page }) => {
  await open(page);
  for (const id of SECTIONS) {
    const kinds = await page.locator(`#${id} [data-reveal]`).evaluateAll((els) => els.map((e) => e.dataset.reveal || (e.matches('.section__label') ? 'label' : 'content')));
    expect(kinds.slice(0, 3), id).toEqual(['rule', 'label', 'rule']);
    expect(kinds.length, id).toBeGreaterThan(3);
    expect(new Set(kinds.slice(3)), id).toEqual(new Set(['content']));
  }
  // Entram juntos: 60ms de diferença, nessa ordem.
  await page.evaluate(() => window.scrollTo(0, document.getElementById('skills').offsetTop - 100));
  await expect.poll(() => revealed(page, '#skills .section__label')).toBe(true);
  const delay = (sel) => page.locator(sel).evaluate((e) => parseInt(e.style.getPropertyValue('--reveal-delay') || '0', 10));
  const [a, b, c, d] = [await delay('#skills .section__rule'), await delay('#skills .section__label'), await delay('#skills .section__body'), await delay('#skills .skills__intro')];
  expect([b - a, c - b, d - c]).toEqual([60, 60, 60]);
});

test('passados os 4s no Hero, as seções continuam por revelar e o divisor se desenha ao rolar', async ({ page }) => {
  await open(page);
  await page.waitForTimeout(4500);
  for (const id of SECTIONS.slice(1)) {
    expect(await revealed(page, `#${id} .section__label`), id).toBe(false);
    expect([await line(page, id), await vertical(page, id)], id).toEqual([0, 0]);
  }
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.locator('#experience').evaluate((e) => window.scrollTo(0, e.offsetTop - 200));
  await expect.poll(() => line(page, 'experience')).toBe(1);
  await expect.poll(() => vertical(page, 'experience')).toBe(1);
  await expect.poll(() => page.locator('#experience .section__label').evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
  // Revelar não muda a altura da página.
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height);
});

test('um salto até o fim deixa prontas as seções que ficaram acima', async ({ page }) => {
  await open(page);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect.poll(() => page.locator('[data-reveal]:not(.is-revealed)').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().top < 0).length)).toBe(0);
});

test('links diretos param na posição certa mesmo com o destino por revelar', async ({ page }) => {
  await open(page);
  // Clique imediato no link do case, antes de qualquer revelação dele.
  expect(await revealed(page, '#work-healthcare')).toBe(false);
  await page.locator('.tl-links a[href="#work-healthcare"]').evaluate((a) => a.click());
  await expect.poll(() => top(page, '#work-healthcare')).toBe(80);
  await page.waitForTimeout(700);
  expect(await top(page, '#work-healthcare')).toBe(80);
  await expect.poll(() => page.locator('#work-healthcare').evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
});

test('o foco por teclado revela o bloco', async ({ page }) => {
  await open(page);
  await page.locator('#contact .contact__links a').first().evaluate((a) => a.focus({ preventScroll: true }));
  expect(await revealed(page, '#contact .contact__links')).toBe(true);
});

test('movimento reduzido e sem JavaScript: divisores inteiros e tudo visível desde o início', async ({ browser }) => {
  for (const opts of [{ reducedMotion: 'reduce' }, { javaScriptEnabled: false }]) {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    await open(page);
    for (const id of SECTIONS) expect([await line(page, id), await vertical(page, id)], `${id} ${JSON.stringify(opts)}`).toEqual([1, 1]);
    expect(await page.locator('[data-reveal]').evaluateAll((els) => els.every((e) => getComputedStyle(e).opacity === '1' && getComputedStyle(e).transform === 'none'))).toBe(true);
    await ctx.close();
  }
});

test('carga direta em um case: para na posição certa, já revelado', async ({ page }) => {
  await open(page, '/#work-healthcare');
  await expect.poll(() => top(page, '#work-healthcare')).toBe(80);
  await expect.poll(() => page.locator('#work-healthcare').evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
});

test('se o script da página falhar, tudo aparece pelo reforço de 4s', async ({ page }) => {
  // O arquivo da aplicação passa a lançar erro antes de qualquer outra coisa.
  let broken = 0;
  await page.route('**/_astro/*.js', async (route) => {
    const response = await route.fetch();
    if ((await response.text()).includes('data-reveal-ready')) broken += 1;
    await route.fulfill({ response, body: "throw new Error('falha simulada');" });
  });
  await open(page);
  expect(broken).toBe(1);
  // Sem o controle do rodapé não há movimento contínuo: pipeline estático, sem botão.
  expect(await page.locator('.pipe-beam, .pipe-glow').evaluateAll((els) => els.every((e) => getComputedStyle(e).display === 'none'))).toBe(true);
  await expect(page.locator('[data-motion-toggle]')).toBeHidden();
  const hidden = () => page.locator('[data-reveal=""]').evaluateAll((els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length);
  expect(await hidden()).toBeGreaterThan(0);
  await expect.poll(hidden, { timeout: 6000 }).toBe(0);
  for (const id of SECTIONS) expect([await line(page, id), await vertical(page, id)], id).toEqual([1, 1]);
});

test('os cartões mantêm a transição da borda junto com a da revelação', async ({ page }) => {
  await open(page);
  const t = await page.locator('.case').first().evaluate((e) => [getComputedStyle(e).transitionProperty, getComputedStyle(e).transitionDuration]);
  expect(t).toEqual(['opacity, transform, background-color', '0.6s, 0.6s, 0.2s']);
});

// Arquivo da aplicação lento (10.5H.2): antes dos 4s, o conteúdo espera por ele; depois, já está
// visível pelo reforço e não pode voltar a sumir.
const slowScript = (page, ms) => page.route('**/_astro/*.js', async (route) => {
  await new Promise((done) => { setTimeout(done, ms); });
  await route.continue();
});

test('script que chega depois dos 4s: o conteúdo que o reforço mostrou não volta a sumir', async ({ page }) => {
  // O teste segura o arquivo e só o libera depois de o reforço agir: não depende de cronômetro.
  let release;
  const held = new Promise((done) => { release = done; });
  await page.route('**/_astro/*.js', async (route) => {
    await held;
    await route.continue();
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'commit' });
  const hidden = () => page.locator('[data-reveal=""]').evaluateAll((els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length);
  // Primeiro a página inteira (rodapé lido): sem blocos, a conta também daria zero.
  await page.waitForSelector('footer', { state: 'attached' });
  await expect.poll(hidden, { timeout: 6000 }).toBe(0);
  expect(await page.evaluate(() => document.documentElement.hasAttribute('data-reveal-ready'))).toBe(false);
  release();
  await expect(page.locator('html')).toHaveAttribute('data-reveal-ready', '', { timeout: 6000 });
  expect(await hidden()).toBe(0);
});

test('script lento (1,5s) com link direto para um case: abre, revela e para na posição certa', async ({ page }) => {
  await slowScript(page, 1500);
  await open(page, '/#work-healthcare');
  await expect(page.locator('#work-healthcare details')).toHaveAttribute('open', '');
  await expect.poll(() => top(page, '#work-healthcare')).toBe(80);
  await expect.poll(() => page.locator('#work-healthcare').evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
});
