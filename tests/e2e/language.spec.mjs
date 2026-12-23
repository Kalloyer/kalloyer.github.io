// 10.5I.3: troca de idioma e de tema sem perder a leitura nem os estados.
// P4 (decisão 1-B): o bloco em leitura, o menor bloco de texto visível que cruza o fim do header,
// fica no mesmo lugar da janela, pela fração já lida, com erro de até 1 px (o fim da página é
// limite físico). A11 (decisão 2-B): ?lang, quando já existe, passa a ser o idioma escolhido, sem
// nova entrada no histórico e sem mexer no resto da URL. A precedência ?lang > salvo > PT e o
// AC-I8 seguem em header.spec.mjs.
import { test, expect } from '../helpers/font-size.mjs';
import { addStyle } from '../helpers/page-tools.mjs';

const ORIGIN = 'http://127.0.0.1:4178';
const tab = (browserName) => (browserName === 'webkit' ? 'Alt+Tab' : 'Tab');

async function prepare(page, { width = 1440, height = 900, motion = 'reduce', path = '/' } = {}) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
  await page.route('**/*', (route) => (route.request().url().startsWith(ORIGIN) ? route.continue() : route.abort()));
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: motion });
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  return errors;
}

// A altura da página parada por 300 ms. Os cases abrem com animação (até uns 500 ms no WebKit), e um
// prazo fixo mais curto media no meio dela.
const steadyHeight = (page) => page.evaluate(() => new Promise((done, fail) => {
  const start = performance.now();
  let height = -1;
  let since = start;
  const watch = () => {
    const now = performance.now();
    const h = document.documentElement.scrollHeight;
    if (h !== height) { height = h; since = now; }
    if (now - since >= 300) done(h);
    else if (now - start > 8000) fail(new Error('a altura da página não estabilizou em 8 s'));
    else requestAnimationFrame(watch);
  };
  watch();
}));

// Cases abertos e, se pedido, telas ampliadas, com as imagens carregadas e a altura estável.
async function openCases(page, zoom) {
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
  if (zoom) await page.evaluate(() => document.querySelectorAll('[data-figure-zoom]').forEach((b) => b.click()));
  await steadyHeight(page);
  const images = await page.evaluate(async () => {
    const imgs = [...document.querySelectorAll('main img')].filter((i) => i.checkVisibility());
    imgs.forEach((i) => { i.loading = 'eager'; });
    await Promise.all(imgs.map((i) => i.decode().catch(() => {})));
    return { visible: imgs.length, broken: imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src) };
  });
  expect(images.visible, 'imagens dos cases visíveis').toBeGreaterThan(0);
  expect(images.broken, 'imagens dos cases carregadas').toEqual([]);
  await steadyHeight(page);
}

const frames = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

// Sem a ancoragem do navegador: a do WebKit devolve a página ao lugar na própria troca e esconderia
// a falta da correção do site.
const noAnchoring = (page) => addStyle(page, 'html { overflow-anchor: none !important; }');

/**
 * Troca o idioma pelo botão (com o foco nele, como pelo teclado) e mede, na mesma tarefa, onde o
 * bloco em leitura foi parar em relação ao ponto que deveria ficar no fim do header.
 */
async function switchLanguage(page, to) {
  await page.locator(`[data-lang-option="${to}"]`).focus();
  const result = await page.evaluate((to) => {
    const header = document.querySelector('.site-header');
    const sel = 'p, li, h1, h2, h3, h4, dt, dd, figure, blockquote, summary, pre';
    const line = header.getBoundingClientRect().bottom;
    const state = () => ({
      hash: location.hash,
      search: location.search,
      history: history.length,
      open: [...document.querySelectorAll('details')].map((d) => d.open).join(),
      zoom: [...document.querySelectorAll('.case-figure')].map((f) => f.classList.contains('is-zoomed')).join(),
      paused: document.documentElement.dataset.motion,
      menu: document.querySelector('[data-menu-toggle]')?.getAttribute('aria-expanded'),
      theme: document.documentElement.dataset.theme ?? 'dark',
    });
    const all = [...document.querySelectorAll(`main :is(${sel}), footer :is(${sel})`)]
      .filter((e) => e.checkVisibility() && !e.closest('[data-l]') && e.getBoundingClientRect().height > 0);
    const crossing = all
      .filter((e) => { const r = e.getBoundingClientRect(); return r.top <= line && r.bottom > line; })
      .sort((a, b) => a.getBoundingClientRect().height - b.getBoundingClientRect().height);
    // Reserva: sem bloco na linha, o primeiro abaixo dela na janela, à mesma distância.
    const below = all.find((e) => { const t = e.getBoundingClientRect().top; return t > line && t < innerHeight; });
    const block = crossing[0] ?? below ?? null;
    const rule = crossing[0] ? 'bloco' : below ? 'reserva' : 'seção';
    const r0 = block?.getBoundingClientRect();
    const fraction = crossing[0] ? (line - r0.top) / r0.height : 0;
    const before = { y: scrollY, ...state() };
    document.querySelector(`[data-lang-option="${to}"]`).click();
    const r1 = block?.getBoundingClientRect();
    const max = document.documentElement.scrollHeight - innerHeight;
// Posição exata que deixa o ponto preservado onde estava; os limites da página a restringem.
    const point = block ? r1.top + fraction * r1.height : 0;
    const wanted = scrollY + point - (crossing[0] ? line : r0?.top ?? 0);
    const reachable = Math.min(Math.max(wanted, 0), max);
    return { before, after: state(), y: scrollY, rule, error: block ? scrollY - reachable : null, clamped: reachable !== wanted, focus: document.activeElement?.dataset?.langOption ?? null };
  }, to);
  // Nada mais se mexe depois (fontes, imagens, ancoragem do navegador).
  await frames(page);
  await page.waitForTimeout(150);
  result.later = await page.evaluate(() => scrollY);
  return result;
}

/**
 * `residual`: só no cenário da L-14 (aprovado pelo proprietário em 2026-12-22). O WebKit reposiciona a
 * página 1 px depois da troca, sem mudança de layout; o mesmo acontecia na versão a905afb.
 */
function checkSwitch(r, to, label, residual = false) {
  expect(r.focus, `${label}: foco no seletor`).toBe(to);
  if (residual) {
    expect(Math.abs(r.later - r.y), `${label}: resíduo de até 1 px (L-14)`).toBeLessThanOrEqual(1);
    expect(Math.abs(r.error + r.later - r.y), `${label}: erro final do bloco em leitura`).toBeLessThanOrEqual(1);
  } else {
    expect(r.later, `${label}: sem salto depois da troca`).toBe(r.y);
  }
  const { search: s0, ...keep0 } = r.before;
  const { search: s1, ...keep1 } = r.after;
  expect({ ...keep1, y: undefined }, `${label}: estados preservados`).toEqual({ ...keep0, y: undefined });
  expect(s1, `${label}: sem ?lang, a URL não ganha o parâmetro`).toBe(s0);
  expect(r.error, `${label}: bloco de referência encontrado`).not.toBeNull();
  expect(Math.abs(r.error), `${label}: erro do bloco em leitura (${r.rule}${r.clamped ? ', no limite da página' : ''})`).toBeLessThanOrEqual(1);
}

async function walkPositions(page, label, residualAt = null) {
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const rules = new Set();
  for (let i = 1; i <= 6; i += 1) {
    for (const to of ['en', 'pt']) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round((max * i) / 7));
      await frames(page);
      const r = await switchLanguage(page, to);
      const residual = residualAt === `${i}/6 ${to}`;
      checkSwitch(r, to, `${label}, posição ${i}/6 para ${to}`, residual);
      if (residual) {
        await page.waitForTimeout(500);
        expect(await page.evaluate(() => scrollY), `${label}: parada depois do resíduo`).toBe(r.later);
      }
      rules.add(r.rule);
    }
  }
  // Toda posição cai num bloco ou na reserva; a seção só sobra quando a janela não tem texto.
  expect(rules.has('bloco'), `${label}: alguma posição sobre texto`).toBe(true);
}

const WIDTHS = [[320, 700], [390, 844], [768, 1024], [1024, 768], [1440, 900]];

test.describe('P4: posição de leitura ao trocar o idioma', () => {
  for (const [width, height] of WIDTHS) {
    for (const state of ['página', 'cases abertos e telas ampliadas']) {
      test(`${width}x${height}, ${state}`, async ({ page }) => {
        test.setTimeout(60000);
        const errors = await prepare(page, { width, height });
        if (state !== 'página') await openCases(page, true);
        await walkPositions(page, `${width}px ${state}`);
        expect(errors).toEqual([]);
      });
    }
    test(`${width}x${height}, texto a 200% e cases abertos`, async ({ fontPage, browserName }) => {
      test.setTimeout(60000);
      const page = await fontPage({ font: 32 });
      const errors = await prepare(page, { width, height });
      await openCases(page, false);
      await walkPositions(page, `${width}px 200%`, browserName === 'webkit' && width === 320 ? '3/6 en' : null);
      expect(errors).toEqual([]);
    });
  }

  test('trocas seguidas não acumulam deslocamento, inclusive no empate de meio pixel (L-14)', async ({ fontPage }) => {
    test.setTimeout(60000);
    const page = await fontPage({ font: 32 });
    await prepare(page, { width: 320, height: 700 });
    await openCases(page, false);
    // No WebKit, 10163 a 10165 caíam no empate: 1 px a mais a cada ida e volta.
    for (const y of [3388, 10163, 10164, 10165]) {
      await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y);
      await frames(page);
      await switchLanguage(page, 'en');
      const first = (await switchLanguage(page, 'pt')).later;
      let last;
      for (let i = 0; i < 5; i += 1) {
        await switchLanguage(page, 'en');
        last = (await switchLanguage(page, 'pt')).later;
      }
      expect(Math.abs(last - first), `posição ${y}, cinco idas e voltas`).toBeLessThanOrEqual(1);
    }
  });

  test('com as animações de entrada em curso, a correção não depende delas', async ({ page }) => {
    test.setTimeout(60000);
    await prepare(page, { width: 390, height: 844, motion: 'no-preference' });
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let i = 1; i <= 5; i += 1) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round((max * i) / 6));
      // Sem esperar: as seções que acabaram de entrar na janela ainda estão animando.
      for (const to of ['en', 'pt']) {
        const s = await switchLanguage(page, to);
        expect(s.error, `posição ${i} para ${to}: bloco de referência encontrado`).not.toBeNull();
        expect(Math.abs(s.error), `posição ${i} para ${to}`).toBeLessThanOrEqual(1);
      }
    }
  });

  // Clica em Contato e troca o idioma em três momentos da viagem, com o clique e a troca no mesmo
  // relógio. own: chamadas de rolagem do site durante a troca (spy, com o efeito mantido).
  async function switchOnTheWay(page, width, part, to) {
    await page.evaluate(() => { window.scrollTo({ top: 0, behavior: 'instant' }); history.replaceState(null, '', '/'); });
    await frames(page);
    if (width <= 860) await page.locator('[data-menu-toggle]').press('Enter');
    const r = await page.evaluate(([part, to]) => new Promise((done) => {
      const max = document.documentElement.scrollHeight - innerHeight;
      document.querySelector('.site-nav__link[href="#contact"]').click();
      const step = () => {
        if (scrollY <= max * part) { requestAnimationFrame(step); return; }
        const y = scrollY;
        const own = [];
        const originals = ['scrollTo', 'scrollBy', 'scroll'].map((name) => [name, window[name]]);
        for (const [name, fn] of originals) window[name] = (...args) => { own.push(name); fn.apply(window, args); };
        document.querySelector(`[data-lang-option="${to}"]`).click();
        for (const [name, fn] of originals) window[name] = fn;
        done({ y, max, own });
      };
      requestAnimationFrame(step);
    }), [part, to]);
    expect(r.y, 'pré-condição: rolagem em curso').toBeLessThan(r.max - 100);
    return r;
  }
  const MOMENTS = [[0.02, 'en'], [0.3, 'pt'], [0.6, 'en']];
  for (const width of [390, 1440]) {
    test(`durante a rolagem suave do menu, o site não rola por conta própria, ${width}px`, async ({ page }) => {
      await prepare(page, { width, height: 844, motion: 'no-preference' });
      for (const [part, to] of MOMENTS) {
        expect((await switchOnTheWay(page, width, part, to)).own, `troca a ${part * 100}% do caminho`).toEqual([]);
        await page.waitForTimeout(800);
      }
    });

    test(`durante a rolagem suave do menu, a viagem chega ao destino, ${width}px`, async ({ page }) => {
      // Até a 10.5I.3 o WebKit parava no meio; src/scripts/menu-travel.ts (10.5I.3.R1) resolve.
      await prepare(page, { width, height: 844, motion: 'no-preference' });
      for (const [part, to] of MOMENTS) {
        const r = await switchOnTheWay(page, width, part, to);
        // Contato é a última seção: a rolagem nativa vai ao fim da página, calculado no clique, ou ao
        // novo fim, se a página encurtou (o EN é mais curto que o PT).
        await expect.poll(() => page.evaluate((max) => Math.abs(Math.min(max, document.documentElement.scrollHeight - innerHeight) - scrollY), r.max), { message: `troca a ${part * 100}% do caminho` }).toBeLessThanOrEqual(1);
        await expect.poll(() => anchoring(page), { message: 'ancoragem de volta depois da chegada' }).toBe('auto');
      }
    });
  }

  const anchoring = (page) => page.evaluate(() => getComputedStyle(document.documentElement).overflowAnchor);
  const suspendedAfter = (page, selector) => page.evaluate((s) => { document.querySelector(s).click(); return getComputedStyle(document.documentElement).overflowAnchor; }, selector);
  const CONTACT = '.site-nav__link[href="#contact"]';

  test('ancoragem: suspensa só na viagem do menu e devolvida quando a página para', async ({ page }) => {
    await prepare(page, { motion: 'no-preference' });
    expect(await anchoring(page)).toBe('auto');
    expect(await suspendedAfter(page, '.site-nav__link[href="#about"]')).toBe('none');
    // Devolvida logo depois de parar, e não só no limite de 1,5 s.
    const r = await page.evaluate(() => new Promise((done) => {
      let y = scrollY; let still = 0;
      const f = () => { still = scrollY > 0 && scrollY === y ? still + 1 : 0; y = scrollY; if (getComputedStyle(document.documentElement).overflowAnchor === 'auto') done({ y, still }); else requestAnimationFrame(f); };
      f();
    }));
    expect(r.y).toBeGreaterThan(0);
    // 10 quadros parados (menu-travel.ts), com folga; em quadros porque a duração deles varia.
    expect(r.still, 'quadros parados até a devolução').toBeGreaterThanOrEqual(8);
    expect(r.still).toBeLessThanOrEqual(13);
    // Clique com modificador (nova aba) não é viagem.
    expect(await page.evaluate(() => {
      const link = document.querySelector('.site-nav__link[href="#work"]');
      link.addEventListener('click', (e) => e.preventDefault(), { once: true });
      link.dispatchEvent(new MouseEvent('click', { ctrlKey: true, bubbles: true, cancelable: true }));
      return getComputedStyle(document.documentElement).overflowAnchor;
    })).toBe('auto');
    // Fora do menu (link do hero), a ancoragem não muda.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    expect(await suspendedAfter(page, 'main a[data-smooth-anchor]')).toBe('auto');
  });

  test('ancoragem: já no destino, volta no limite de 1,5 s', async ({ page }) => {
    await prepare(page, { motion: 'no-preference', path: '/#contact' });
    await page.waitForTimeout(400);
    expect(await suspendedAfter(page, CONTACT)).toBe('none');
    await expect.poll(() => anchoring(page), { timeout: 2500 }).toBe('auto');
  });

  test('ancoragem: com movimento reduzido, o menu não a suspende', async ({ page }) => {
    await prepare(page, { motion: 'reduce' });
    expect(await suspendedAfter(page, '.site-nav__link[href="#about"]')).toBe('auto');
  });

  for (const how of ['roda do mouse', 'toque', 'tecla de rolagem']) {
    test(`ancoragem: interromper a viagem (${how}) a devolve na hora`, async ({ page }) => {
      await prepare(page, { motion: 'no-preference' });
      // O sinal é despachado na página, em plena viagem, para não depender do tempo do teste.
      const r = await page.evaluate(([how, link]) => new Promise((done) => {
        document.querySelector(link).click();
        const value = () => getComputedStyle(document.documentElement).overflowAnchor;
        const step = () => {
          if (scrollY < 50) { requestAnimationFrame(step); return; }
          const during = value();
          // Tab, Enter e Esc não rolam: usar o seletor de idioma pelo teclado não interrompe a viagem.
          for (const key of ['Tab', 'Enter', 'Escape']) document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
          document.querySelector('[data-lang-option="en"]').dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
          const kept = value();
          document.body.dispatchEvent({
            'roda do mouse': () => new WheelEvent('wheel', { deltaY: -1, bubbles: true }),
            toque: () => new Event('touchmove', { bubbles: true }),
            'tecla de rolagem': () => new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }),
          }[how]());
          done({ during, kept, after: value() });
        };
        requestAnimationFrame(step);
      }), [how, CONTACT]);
      expect(r).toEqual({ during: 'none', kept: 'none', after: 'auto' });
    });
  }

  test('interromper a viagem e trocar o idioma: a leitura no ponto da parada é preservada', async ({ page }) => {
    await prepare(page, { motion: 'no-preference' });
    await page.evaluate((link) => new Promise((done) => {
      document.querySelector(link).click();
      const step = () => {
        if (scrollY < 600) { requestAnimationFrame(step); return; }
        // A pessoa assume a rolagem: a viagem acaba onde está.
        window.dispatchEvent(new WheelEvent('wheel', { deltaY: -1 }));
        window.scrollTo({ top: Math.round(scrollY), behavior: 'instant' });
        done();
      };
      requestAnimationFrame(step);
    }), CONTACT);
    await page.waitForTimeout(300);
    checkSwitch(await switchLanguage(page, 'en'), 'en', 'depois da interrupção');
  });

  test('no fim da página, a troca fica no limite físico e volta sem erro', async ({ page }) => {
    await prepare(page, { width: 390, height: 844 });
    for (const to of ['en', 'pt']) {
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
      await frames(page);
      checkSwitch(await switchLanguage(page, to), to, `fim da página para ${to}`);
    }
  });

  test('sem scrollend (Safari anterior ao 26.2), a troca logo depois da chegada preserva a leitura', async ({ page }) => {
    await page.addInitScript(() => window.addEventListener('scrollend', (e) => e.stopImmediatePropagation(), true));
    await prepare(page, { width: 390, height: 844, motion: 'no-preference' });
    await noAnchoring(page);
    // Destino próximo: a viagem termina bem antes do limite de 1,5 s do modo suave.
    await page.evaluate(() => window.scrollTo({ top: document.querySelector('#about').getBoundingClientRect().top - 400, behavior: 'instant' }));
    await frames(page);
    await page.locator('[data-menu-toggle]').press('Enter');
    const r = await page.evaluate(() => new Promise((done) => {
      const title = document.querySelector('#about h2');
      document.querySelector('.site-nav__link[href="#about"]').click();
      let last = -1;
      let still = 0;
      const step = () => {
        still = scrollY > 0 && scrollY === last ? still + 1 : 0;
        last = scrollY;
        if (still < 12) { requestAnimationFrame(step); return; }
        const smooth = document.documentElement.style.scrollBehavior;
        const before = title.getBoundingClientRect().top;
        document.querySelector('[data-lang-option="en"]').click();
        done({ smooth, moved: title.getBoundingClientRect().top - before });
      };
      requestAnimationFrame(step);
    }));
    expect(r.smooth, 'pré-condição: modo suave ainda ligado').toBe('smooth');
    expect(Math.abs(r.moved)).toBeLessThanOrEqual(1);
  });

  test('âncora clicada já no destino, sem rolagem: a leitura é preservada na troca logo depois', async ({ page }) => {
    await prepare(page, { width: 1440, height: 900, motion: 'no-preference', path: '/#skills' });
    await noAnchoring(page);
    await expect.poll(() => page.evaluate(() => Math.round(document.querySelector('#skills').getBoundingClientRect().top))).toBeLessThan(200);
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => new Promise((done) => {
      const title = document.querySelector('#skills h2');
      document.querySelector('.site-nav__link[href="#skills"]').click();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const smooth = document.documentElement.style.scrollBehavior;
        const before = title.getBoundingClientRect().top;
        document.querySelector('[data-lang-option="en"]').click();
        done({ smooth, moved: title.getBoundingClientRect().top - before });
      }));
    }));
    expect(r.smooth, 'pré-condição: modo suave ainda ligado').toBe('smooth');
    expect(Math.abs(r.moved)).toBeLessThanOrEqual(1);
  });

  test('um parágrafo conhecido, lido até a metade, continua na metade (sem usar a regra do código)', async ({ page }) => {
    await prepare(page, { width: 390, height: 844 });
    const half = () => page.evaluate(() => {
      const r = document.querySelector('.about__paragraph').getBoundingClientRect();
      const line = document.querySelector('.site-header').getBoundingClientRect().bottom;
      return { px: r.top + r.height / 2 - line, height: r.height };
    });
    await page.evaluate((px) => window.scrollBy({ top: Math.round(px), behavior: 'instant' }), (await half()).px);
    await frames(page);
    const pt = await half();
    expect(Math.abs(pt.px), 'pré-condição: metade na linha').toBeLessThanOrEqual(1);
    await page.locator('[data-lang-option="en"]').click();
    const en = await half();
    expect(en.height, 'pré-condição: a altura muda com o idioma').not.toBe(pt.height);
    // Uma troca soma no máximo um arredondamento da rolagem ao da preparação.
    expect(Math.abs(en.px - pt.px)).toBeLessThanOrEqual(1);
  });

  test('sem nenhum texto na janela: vale a seção, pela fração', async ({ page }) => {
    await prepare(page, { width: 390, height: 844 });
    await addStyle(page, '#skills > * { display: none !important; } #skills { height: 4000px; } html[data-lang="en"] #skills { height: 3000px; }');
    const fraction = () => page.evaluate(() => { const r = document.querySelector('#skills').getBoundingClientRect(); return { at: r.top + r.height * 0.4 - document.querySelector('.site-header').getBoundingClientRect().bottom, h: r.height }; });
    await page.evaluate((y) => window.scrollBy({ top: Math.round(y), behavior: 'instant' }), (await fraction()).at);
    await frames(page);
    const before = await fraction();
    await page.locator('[data-lang-option="en"]').click();
    const after = await fraction();
    expect([before.h, after.h]).toEqual([4000, 3000]);
    expect(Math.abs(after.at - before.at)).toBeLessThanOrEqual(1);
  });

  test('sem checkVisibility (Safari anterior ao 17.4), a troca e a leitura funcionam', async ({ page }) => {
    // O teste usa o método; por isso ele só some durante o clique.
    const errors = await prepare(page, { width: 390, height: 844 });
    await page.evaluate(() => {
      const original = Element.prototype.checkVisibility;
      const button = document.querySelector('[data-lang-option="en"]');
      const click = button.click.bind(button);
      button.click = () => { delete Element.prototype.checkVisibility; try { click(); } finally { Element.prototype.checkVisibility = original; } };
      window.scrollTo({ top: 3000, behavior: 'instant' });
    });
    await frames(page);
    checkSwitch(await switchLanguage(page, 'en'), 'en', 'sem checkVisibility');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    expect(errors).toEqual([]);
  });

  test('trocas seguidas no mesmo quadro: o trecho lido fica no lugar', async ({ page }) => {
    await prepare(page, { width: 390, height: 844 });
    const at = () => page.evaluate(() => { const r = document.querySelector('.about__paragraph').getBoundingClientRect(); return r.top + r.height / 2; });
    await page.evaluate(() => { const r = document.querySelector('.about__paragraph').getBoundingClientRect(); window.scrollBy({ top: Math.round(r.top + r.height / 2 - document.querySelector('.site-header').getBoundingClientRect().bottom), behavior: 'instant' }); });
    await frames(page);
    const before = await at();
    // Três trocas: termina em EN, com outra altura; um arredondamento de até 0,5 px por troca.
    await page.evaluate(() => { for (const l of ['en', 'pt', 'en']) document.querySelector(`[data-lang-option="${l}"]`).click(); });
    await frames(page);
    expect(Math.abs((await at()) - before)).toBeLessThanOrEqual(1.5);
  });

  test('no topo da página, a troca não rola', async ({ page }) => {
    await prepare(page, { width: 390, height: 844 });
    for (const to of ['en', 'pt']) {
      const r = await switchLanguage(page, to);
      expect(r.y).toBe(0);
      expect(r.later).toBe(0);
    }
  });

  test('sem bloco de texto na linha: o primeiro bloco abaixo dela fica à mesma distância', async ({ page }) => {
    await prepare(page, { width: 390, height: 844 });
    // O título de Competências com 12 px de folga abaixo do header: a linha cai na margem acima dele.
    const setup = await page.evaluate(() => {
      const title = document.querySelector('#skills h2');
      const line = document.querySelector('.site-header').getBoundingClientRect().bottom;
      window.scrollTo({ top: Math.round(scrollY + title.getBoundingClientRect().top - line - 12), behavior: 'instant' });
      const sel = 'p, li, h1, h2, h3, h4, dt, dd, figure, blockquote, summary, pre';
      const crossing = [...document.querySelectorAll(`main :is(${sel})`)].filter((e) => {
        if (!e.checkVisibility() || e.closest('[data-l]')) return false;
        const r = e.getBoundingClientRect();
        return r.height > 0 && r.top <= line && r.bottom > line;
      });
      return { crossing: crossing.length, gap: title.getBoundingClientRect().top - line };
    });
    expect(setup.crossing, 'pré-condição: nenhum bloco na linha').toBe(0);
    for (const to of ['en', 'pt']) {
      await switchLanguage(page, to);
      const gap = await page.evaluate(() => document.querySelector('#skills h2').getBoundingClientRect().top - document.querySelector('.site-header').getBoundingClientRect().bottom);
      expect(Math.abs(gap - setup.gap), `para ${to}`).toBeLessThanOrEqual(1);
    }
  });
});

test.describe('A11: ?lang e histórico', () => {
  test('?lang existente vira o idioma escolhido; o resto da URL e o histórico ficam iguais', async ({ page }) => {
    const errors = await prepare(page, { path: '/?a=1%20b&lang=pt&c=+#work' });
    const length = await page.evaluate(() => history.length);
    await page.locator('[data-lang-option="en"]').click();
    expect(await page.evaluate(() => [location.search, location.hash, history.length])).toEqual(['?a=1%20b&lang=en&c=+', '#work', length]);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await page.locator('[data-lang-option="pt"]').click();
    expect(await page.evaluate(() => location.search)).toBe('?a=1%20b&lang=pt&c=+');
    expect(errors).toEqual([]);
  });

  test('sem ?lang, a troca não acrescenta o parâmetro', async ({ page }) => {
    await prepare(page, { path: '/?a=1#about' });
    await page.locator('[data-lang-option="en"]').click();
    expect(await page.evaluate(() => location.search + location.hash)).toBe('?a=1#about');
  });

  test('?lang inválido é ignorado ao abrir e atualizado ao escolher', async ({ page }) => {
    await prepare(page, { path: '/?lang=xx' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    // Navegar, voltar e avançar sem escolher idioma não mexe no parâmetro.
    await page.locator('.site-nav__link[href="#about"]').click();
    await expect(page).toHaveURL(/#about$/);
    await page.goBack();
    await expect(page).toHaveURL(/\?lang=xx$/);
    await page.locator('[data-lang-option="en"]').click();
    expect(await page.evaluate(() => location.search)).toBe('?lang=en');
  });

  test('com o armazenamento bloqueado, a URL também acompanha a escolha', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } });
    });
    const errors = await prepare(page, { path: '/?lang=pt' });
    await page.locator('[data-lang-option="en"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    expect(await page.evaluate(() => location.search)).toBe('?lang=en');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    expect(errors).toEqual([]);
  });

  for (const blocked of [false, true]) {
    test(`recarregar no meio do histórico e voltar: o idioma escolhido continua${blocked ? ', com o armazenamento bloqueado' : ''}`, async ({ page }) => {
      if (blocked) await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } }); });
      await prepare(page, { path: '/?a=1&lang=pt' });
      await page.locator('.site-nav__link[href="#about"]').click();
      await expect(page).toHaveURL(/#about$/);
      await page.locator('[data-lang-option="en"]').click();
      const length = await page.evaluate(() => history.length);
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
      // A entrada anterior ainda dizia pt: ao voltar, passa a dizer o idioma escolhido.
      await page.goBack();
      await expect(page).toHaveURL(/\/\?a=1&lang=en$/);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
      expect(await page.evaluate(() => history.length)).toBe(length);
      // Novo acesso com ?lang explícito: vale o da URL, mesmo com outra escolha gravada (A11).
      await page.goto('/?lang=pt#work');
      await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
      expect(await page.evaluate(() => location.search + location.hash)).toBe('?lang=pt#work');
    });
  }

  test('se o navegador recusar a mudança da URL, o idioma troca sem erro', async ({ page }) => {
    const errors = await prepare(page, { path: '/?lang=pt' });
    await page.evaluate(() => { history.replaceState = () => { throw new DOMException('limite', 'SecurityError'); }; });
    await page.locator('[data-lang-option="en"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    expect(await page.evaluate(() => location.search)).toBe('?lang=pt');
    expect(errors).toEqual([]);
  });

  test('escolher o idioma e depois navegar pelo menu: a URL fica e entra só a entrada da âncora', async ({ page }) => {
    await prepare(page, { path: '/?a=1&lang=pt' });
    await page.locator('[data-lang-option="en"]').click();
    const length = await page.evaluate(() => history.length);
    await page.locator('.site-nav__link[href="#about"]').click();
    await expect(page).toHaveURL(/\/\?a=1&lang=en#about$/);
    expect(await page.evaluate(() => history.length)).toBe(length + 1);
  });

  test('voltar e avançar: o idioma escolhido fica, e a URL de cada entrada passa a dizê-lo', async ({ page }) => {
    await prepare(page, { path: '/?lang=pt' });
    await page.locator('.site-nav__link[href="#about"]').click();
    await expect(page).toHaveURL(/\?lang=pt#about$/);
    await page.locator('[data-lang-option="en"]').click();
    await expect(page).toHaveURL(/\?lang=en#about$/);
    await page.goBack();
    await expect(page).toHaveURL(/\?lang=en$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await page.goForward();
    await expect(page).toHaveURL(/\?lang=en#about$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  });
});

test.describe('estados preservados na troca de idioma e de tema', () => {
  test('se o arquivo da aplicação falhar, o idioma troca do mesmo jeito e é gravado', async ({ page }) => {
    await page.route('**/_astro/*.js', (route) => route.fulfill({ contentType: 'text/javascript', body: '' }));
    await page.goto('/?lang=pt');
    await page.locator('[data-lang-option="en"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    expect(await page.evaluate(() => localStorage.getItem('kr-lang'))).toBe('en');
  });

  test('tema: a leitura não se mexe e os estados ficam', async ({ page }) => {
    await prepare(page, { width: 390, height: 844 });
    await openCases(page, true);
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (const y of [Math.round(max / 3), Math.round((max * 2) / 3)]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
      await frames(page);
      const state = () => page.evaluate(() => ({ y: scrollY, open: document.querySelectorAll('details[open]').length, zoom: document.querySelectorAll('.is-zoomed').length, lang: document.documentElement.lang }));
      const before = await state();
      await page.locator('[data-theme-toggle]').focus();
      await page.keyboard.press('Enter');
      await frames(page);
      await expect(page.locator('[data-theme-toggle]')).toBeFocused();
      expect(await state()).toEqual(before);
    }
  });

  test('menu recolhido aberto: trocar idioma e tema mantém o painel aberto e o foco no controle', async ({ page }) => {
    await prepare(page, { width: 390, height: 844 });
    const button = page.locator('[data-menu-toggle]');
    // Com a leitura no meio da página, e não no topo.
    await page.evaluate(() => window.scrollTo({ top: 3000, behavior: 'instant' }));
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await frames(page);
    const r = await switchLanguage(page, 'en');
    checkSwitch(r, 'en', 'menu aberto');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await page.locator('[data-theme-toggle]').click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    // O contrato do menu segue: Esc fecha e devolve o foco ao botão.
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });

  test('pausa das animações, telas ampliadas e seção ativa ficam; rótulos mudam de idioma', async ({ page, browserName }) => {
    await prepare(page, { width: 1440, height: 900, motion: 'no-preference' });
    const toggle = page.locator('[data-motion-toggle]');
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
    const pauseName = await toggle.evaluate((e) => e.innerText);
    await switchLanguage(page, 'en');
    await page.locator('[data-theme-toggle]').click();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
    expect(await toggle.evaluate((e) => e.innerText)).not.toBe(pauseName);
    await switchLanguage(page, 'pt');
    await openCases(page, true);
    const zoom = page.locator('#work-healthcare [data-figure-zoom]').first();
    const name = await zoom.evaluate((e) => e.innerText || e.getAttribute('aria-label'));
    await page.locator('#work-healthcare').scrollIntoViewIfNeeded();
    await frames(page);
    // Fim da entrada do case: durante ela, a ancoragem do WebKit ajusta a rolagem em alguns px mesmo
    // sem troca de idioma (medido na 10.5I.3.R1), e aqui se mede só a troca.
    await page.evaluate(() => Promise.all(document.getAnimations().filter((x) => x.effect?.getTiming().iterations !== Infinity).map((x) => x.finished.catch(() => {}))));
    await frames(page);
    const active = () => page.evaluate(() => document.querySelector('.site-nav__link[aria-current="location"]')?.getAttribute('href') ?? null);
    const before = await active();
    expect(before).toBe('#work');
    const r = await switchLanguage(page, 'en');
    checkSwitch(r, 'en', 'seção ativa');
    expect(await active()).toBe(before);
    await expect(zoom).toHaveAttribute('aria-expanded', 'true');
    expect(await zoom.evaluate((e) => e.innerText || e.getAttribute('aria-label'))).not.toBe(name);
    // O Tab continua do seletor de idioma, na ordem do header.
    await page.keyboard.press(tab(browserName));
    await expect(page.locator('[data-theme-toggle]')).toBeFocused();
  });
});
