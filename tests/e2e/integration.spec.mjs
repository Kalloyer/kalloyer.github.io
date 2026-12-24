// 10.5B.4: header, hero e pipeline como composição integrada, e as três correções da rodada:
// navegação durante a inicialização pendente ou interrompida do header, indicador de foco do
// #home sob o header fixo e espaço duplicado acima do hero no layout de recuperação.
import { test, expect } from '@playwright/test';
import http from 'node:http';
import config from '../../playwright.config.mjs';

// Mesma origem da configuração (porta dos testes), sem duplicar o número.
const ORIGIN = config.use.baseURL;
const VIEWPORTS = [
  [320, 720],
  [390, 844],
  [430, 932],
  [760, 1024],
  [761, 1024],
  [768, 1024],
  [860, 1024],
  [861, 1024],
  [1024, 768],
  [1279, 900],
  [1440, 900],
  [1920, 1080],
];

async function open(page, { lang = 'pt', theme = 'dark' } = {}) {
  const errors = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route('**/*', (route) => (route.request().url().startsWith(ORIGIN) ? route.continue() : route.abort()));
  await page.addInitScript(([l, t]) => {
    localStorage.setItem('kr-lang', l);
    localStorage.setItem('kr-theme', t);
  }, [lang, theme]);
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  return errors;
}

/**
 * Servidor local que entrega só o começo do HTML do build e então para. Por padrão, para antes do
 * script do header (10.5I.5): o header já foi analisado, mas não inicia. Com `after: true`, para
 * no começo do <main>: o header já iniciou e o resto da página não chega. Com `resumeAfter`, o resto
 * chega depois desse atraso (inicialização atrasada); sem ele, a conexão fica pendurada
 * (inicialização interrompida). CSS e fontes vêm do preview de testes.
 */
async function stallingServer({ resumeAfter, after = false } = {}) {
  const html = await (await fetch(`${ORIGIN}/`)).text();
  const cut = html.indexOf(after ? '<main' : '</header>');
  if (cut < 0) throw new Error('ponto de corte ausente no HTML');
  const pending = new Set();
  const timers = new Set();
  const server = http.createServer((req, res) => {
    if (new URL(req.url, 'http://x').pathname !== '/') {
      fetch(ORIGIN + req.url)
        .then(async (upstream) => {
          res.writeHead(upstream.status, { 'content-type': upstream.headers.get('content-type') ?? 'application/octet-stream' });
          res.end(Buffer.from(await upstream.arrayBuffer()));
        })
        .catch(() => { res.statusCode = 502; res.end(); });
      return;
    }
    pending.add(res);
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.write(html.slice(0, cut));
    if (resumeAfter) {
      const timer = setTimeout(() => { if (!res.destroyed) res.end(html.slice(cut)); }, resumeAfter);
      timers.add(timer);
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return {
    url: `http://127.0.0.1:${server.address().port}/`,
    close: async () => {
      for (const timer of timers) clearTimeout(timer);
      for (const res of pending) res.destroy();
      server.closeAllConnections();
      await new Promise((r) => server.close(r));
    },
  };
}

const state = (page) => page.evaluate(() => {
  const r = document.documentElement;
  const header = document.querySelector('.site-header');
  return {
    js: r.hasAttribute('data-js'),
    ready: r.hasAttribute('data-header-ready'),
    headerPosition: getComputedStyle(header).position,
    links: [...document.querySelectorAll('.site-nav__link')].filter((a) => a.getClientRects().length && getComputedStyle(a).visibility === 'visible').length,
    buttons: [...document.querySelectorAll('.site-header button')].filter((b) => b.getClientRects().length && getComputedStyle(b).visibility === 'visible').length,
  };
});

test.describe('pendência 1: navegação durante a inicialização do header', () => {
  test('HTML interrompido antes do script do header (390px): links visíveis e pelo teclado, nenhum controle inoperante', async ({ page }) => {
    const server = await stallingServer();
    try {
      await page.setViewportSize({ width: 390, height: 844 });
      page.goto(server.url).catch(() => {});
      await page.waitForSelector('.site-nav__link');
      await page.waitForFunction(() => document.styleSheets.length > 0 && getComputedStyle(document.querySelector('.site-header')).position !== 'static');
      expect(await state(page)).toEqual({ js: true, ready: false, headerPosition: 'relative', links: 5, buttons: 0 });
      await page.locator('.site-header__logo').focus();
      await page.keyboard.press('Tab');
      await expect(page.locator('.site-nav__link').first()).toBeFocused();
      const m = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      expect(m[0]).toBeLessThanOrEqual(m[1]);
    } finally {
      await server.close();
    }
  });

  test('HTML interrompido (390px): o header espera na altura final e, em até 2 s, mostra a lista (L-21)', async ({ page }) => {
    const server = await stallingServer();
    try {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.addInitScript(() => {
        window.__states = [];
        document.addEventListener('load', (e) => {
          if (e.target.rel !== 'stylesheet') return;
          const start = performance.now();
          const timer = setInterval(() => {
            const h = document.querySelector('.site-header');
            if (!h) return;
            const state = `${getComputedStyle(h).position}, lista ${document.querySelector('.site-nav').getClientRects().length ? 'visível' : 'oculta'}, ${[...h.querySelectorAll('button')].filter((b) => b.getClientRects().length && getComputedStyle(b).visibility === 'visible').length} controles`;
            if (window.__states.at(-1)?.state !== state) window.__states.push({ state, height: h.getBoundingClientRect().height, at: performance.now() - start });
            if (state.startsWith('relative')) clearInterval(timer);
          }, 10);
        }, true);
      });
      page.goto(server.url).catch(() => {});
      // Por tempo, e não por quadro: com o HTML parado, o WebKit não gera quadros.
      await page.waitForFunction(() => window.__states?.at(-1)?.state.startsWith('relative'), null, { polling: 50 });
      const states = await page.evaluate(() => window.__states);
      expect(states.map((s) => s.state)).toEqual(['fixed, lista oculta, 0 controles', 'relative, lista visível, 0 controles']);
      expect(states[0].height).toBe(64);
      expect(states[1].at).toBeLessThan(2000);
    } finally {
      await server.close();
    }
  });

  test('inicialização atrasada (390px): links acessíveis durante o atraso; ao concluir, menu recolhido e funcional', async ({ page }) => {
    const server = await stallingServer({ resumeAfter: 2500 });
    try {
      await page.setViewportSize({ width: 390, height: 844 });
      const done = page.goto(server.url).catch((e) => e);
      await page.waitForSelector('.site-nav__link');
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.site-header')).position === 'relative');
      expect(await state(page)).toMatchObject({ ready: false, links: 5, buttons: 0 });
      // Foco num link durante a espera: ao ficar pronto, ele passa ao botão de menu.
      await page.locator('.site-nav__link').nth(1).focus();
      expect(await done).not.toBeInstanceOf(Error);
      await expect(page.locator('html')).toHaveAttribute('data-header-ready', '');
      expect(await state(page)).toEqual({ js: true, ready: true, headerPosition: 'fixed', links: 0, buttons: 4 });
      await expect(page.locator('[data-menu-toggle]')).toBeFocused();
      await page.locator('[data-menu-toggle]').click();
      await expect(page.locator('.site-nav__link').first()).toBeVisible();
    } finally {
      await server.close();
    }
  });

  test('HTML interrompido acima de 860px: navegação já visível, controles reservados e invisíveis', async ({ page }) => {
    const server = await stallingServer();
    try {
      await page.setViewportSize({ width: 1440, height: 900 });
      page.goto(server.url).catch(() => {});
      await page.waitForSelector('.site-nav__link');
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.site-header')).position === 'fixed');
      expect(await state(page)).toEqual({ js: true, ready: false, headerPosition: 'fixed', links: 5, buttons: 0 });
    } finally {
      await server.close();
    }
  });

  test('troca de largura com o HTML interrompido: recuperação até 860px, header fixo acima', async ({ page }) => {
    const server = await stallingServer();
    try {
      await page.setViewportSize({ width: 390, height: 844 });
      page.goto(server.url).catch(() => {});
      await page.waitForSelector('.site-nav__link');
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.site-header')).position === 'relative');
      for (const [width, position] of [[1440, 'fixed'], [800, 'relative'], [1024, 'fixed'], [320, 'relative']]) {
        await page.setViewportSize({ width, height: 844 });
        const st = await state(page);
        expect(st, `${width}`).toMatchObject({ ready: false, headerPosition: position, links: 5, buttons: 0 });
        const m = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
        expect(m[0], `${width}`).toBeLessThanOrEqual(m[1]);
      }
    } finally {
      await server.close();
    }
  });

  test('estado pendente reproduzido na página carregada (390px): mesmo layout de recuperação', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.evaluate(() => document.documentElement.removeAttribute('data-header-ready'));
    expect(await state(page)).toEqual({ js: true, ready: false, headerPosition: 'relative', links: 5, buttons: 0 });
  });
});

/**
 * Clique com o mouse sem esperar quadros: com o HTML parado, o WebKit não pinta nada, e o clique
 * comum do Playwright esperaria a página voltar. O resultado é conferido em cada teste.
 */
const press = async (locator) => {
  await expect(locator).toBeVisible();
  await locator.click({ force: true });
};

test.describe('HTML interrompido depois do script do header (10.5I.5): header pronto e funcional', () => {
  for (const lang of ['pt', 'en']) {
    test(`390px (${lang}): menu, idioma e tema funcionam sem o resto da página`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      const server = await stallingServer({ after: true });
      try {
        await page.setViewportSize({ width: 390, height: 844 });
        page.goto(`${server.url}?lang=${lang}`).catch(() => {});
        await expect(page.locator('html')).toHaveAttribute('data-header-ready', '');
        expect(await page.locator('main').count()).toBe(0);
        expect(await state(page)).toEqual({ js: true, ready: true, headerPosition: 'fixed', links: 0, buttons: 4 });
        await expect(page.getByRole('navigation', { name: lang === 'en' ? 'Main navigation' : 'Navegação principal', includeHidden: true })).toHaveCount(1);
        const toggle = page.locator('[data-menu-toggle]');
        await toggle.focus();
        await page.keyboard.press('Enter');
        await expect(page.locator('.site-nav__link').first()).toBeFocused();
        expect((await state(page)).links).toBe(5);
        await page.keyboard.press('Escape');
        await expect(toggle).toBeFocused();
        expect((await state(page)).links).toBe(0);
        // Destino que ainda não chegou: o menu fecha e o foco não se perde.
        await press(toggle);
        await press(page.locator('.site-nav__link').nth(2));
        await expect(toggle).toBeFocused();
        expect(new URL(page.url()).hash).toBe('#work');
        const other = lang === 'en' ? 'pt' : 'en';
        await press(page.locator(`[data-lang-option="${other}"]`));
        await expect(page.locator('html')).toHaveAttribute('data-lang', other);
        await press(page.locator('[data-theme-toggle]'));
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
        expect(errors).toEqual([]);
      } finally {
        await server.close();
      }
    });
  }

  test('1440px: links e controles visíveis e operáveis', async ({ page }) => {
    const server = await stallingServer({ after: true });
    try {
      await page.setViewportSize({ width: 1440, height: 900 });
      page.goto(server.url).catch(() => {});
      await expect(page.locator('html')).toHaveAttribute('data-header-ready', '');
      expect(await state(page)).toEqual({ js: true, ready: true, headerPosition: 'fixed', links: 5, buttons: 3 });
      await press(page.locator('[data-theme-toggle]'));
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    } finally {
      await server.close();
    }
  });

  test('idioma trocado com a página ainda chegando: ao fim do HTML, rótulos, título e seção ativa seguem a escolha', async ({ page }) => {
    const server = await stallingServer({ after: true, resumeAfter: 1500 });
    try {
      await page.setViewportSize({ width: 1440, height: 900 });
      const done = page.goto(`${server.url}?lang=pt#experience`).catch((e) => e);
      await expect(page.locator('html')).toHaveAttribute('data-header-ready', '');
      await press(page.locator('[data-lang-option="en"]'));
      expect(await page.locator('main').count()).toBe(0);
      // Um rótulo que chega depois da troca (hoje todos ficam no header): nasce em PT.
      await page.evaluate(() => {
        const el = document.body.appendChild(document.createElement('i'));
        Object.assign(el.dataset, { labelPt: 'tardio', labelEn: 'late' });
        el.setAttribute('aria-label', 'tardio');
      });
      expect(await done).not.toBeInstanceOf(Error);
      const wrong = await page.evaluate(() => [...document.querySelectorAll('[data-label-en]')]
        .filter((el) => el.getAttribute('aria-label') !== el.dataset.labelEn).length);
      expect(wrong).toBe(0);
      // A escolha vale mais que o ?lang com que a página abriu, também ao recarregar (A11).
      await expect.poll(() => new URL(page.url()).search).toBe('?lang=en');
      await expect(page.locator('i[data-label-en]')).toHaveAttribute('aria-label', 'late');
      await expect(page).toHaveTitle(/Data Engineering and Solutions Engineering/);
      await expect(page.locator('.site-nav__link[aria-current="location"]')).toHaveAttribute('href', '#experience');
    } finally {
      await server.close();
    }
  });
});

test.describe('pendência 3: espaço acima do hero no layout de recuperação', () => {
  for (const [width, gap] of [[320, 36], [390, 36], [760, 36], [800, 80], [860, 80]]) {
    test(`${width}px sem JavaScript: o hero começa ${gap}px abaixo do header, sem a altura do header repetida`, async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width, height: 900 } });
      const page = await context.newPage();
      await page.goto('/');
      const m = await page.evaluate(() => {
        const header = document.querySelector('.site-header').getBoundingClientRect();
        const hero = document.querySelector('.hero');
        const grid = document.querySelector('.hero__grid').getBoundingClientRect();
        return { headerBottom: header.bottom, heroTop: hero.getBoundingClientRect().top, gridTop: grid.top, position: getComputedStyle(document.querySelector('.site-header')).position, scrollPadding: getComputedStyle(document.documentElement).scrollPaddingTop };
      });
      expect(m.position).toBe('relative');
      expect(m.heroTop).toBeCloseTo(m.headerBottom, 0);
      expect(Math.round(m.gridTop - m.headerBottom)).toBe(gap);
      // Âncoras: sem header fixo, só a folga de 16px.
      expect(m.scrollPadding).toBe('16px');
      await context.close();
    });
  }

  test('com o header pronto o espaçamento não muda (390 e 1440px)', async ({ page }) => {
    for (const [width, gap] of [[390, 36], [1440, 80]]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      const m = await page.evaluate(() => ({
        grid: document.querySelector('.hero__grid').getBoundingClientRect().top,
        header: document.querySelector('.site-header').getBoundingClientRect().bottom,
        pad: getComputedStyle(document.documentElement).scrollPaddingTop,
      }));
      expect(Math.round(m.grid - m.header), `${width}`).toBe(gap);
      expect(m.pad).toBe('80px');
      await page.unrouteAll();
    }
  });
});

/**
 * Mede o indicador do contêiner focado: o quadro (laterais e base) e o filete de cima, que
 * precisa estar visível, logo abaixo do header fixo, com qualquer rolagem.
 */
/** Acrescenta uma seção alta ao main, para a página rolar de verdade em qualquer largura. */
const tallPage = (page) => page.evaluate(() => {
  const s = Object.assign(document.createElement('section'), { id: 'teste-altura' });
  s.style.height = '3000px';
  document.querySelector('main').insertBefore(s, document.querySelector('main > .focus-frame'));
});

const frameOf = (page, selector) => page.evaluate((sel) => {
  const host = document.querySelector(sel);
  const frame = host.querySelector(':scope > .focus-frame');
  const top = frame.querySelector('.focus-frame__top');
  const f = getComputedStyle(frame);
  const t = getComputedStyle(top);
  const hostBox = host.getBoundingClientRect();
  return {
    focused: document.activeElement === host,
    outline: getComputedStyle(host).outlineStyle,
    display: f.display,
    sides: [f.borderLeftStyle, f.borderLeftWidth, f.borderRightStyle, f.borderBottomStyle],
    topStyle: [t.borderTopStyle, t.borderTopWidth],
    topY: top.getBoundingClientRect().top,
    hostTop: hostBox.top,
    hostBottom: hostBox.bottom,
    headerBottom: document.querySelector('.site-header').getBoundingClientRect().bottom,
    headerFixed: getComputedStyle(document.querySelector('.site-header')).position === 'fixed',
    ariaHidden: frame.getAttribute('aria-hidden'),
    scrollY: Math.round(window.scrollY),
  };
}, selector);

test.describe('indicador de foco dos contêineres (10.5B.4 e R1)', () => {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    test(`${width}px: #main pelo link de pular, com o filete de cima abaixo do header em qualquer rolagem`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await tallPage(page);
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      for (const y of [0, 30, 64, 400, 2500]) {
        await page.evaluate((v) => window.scrollTo(0, v), y);
        const m = await frameOf(page, '#main');
        expect(m.scrollY, `rolagem ${y}`).toBe(y);
        expect(m, `rolagem ${y}`).toMatchObject({ focused: true, outline: 'none', display: 'block', sides: ['dashed', '1px', 'dashed', 'dashed'], topStyle: ['dashed', '1px'], ariaHidden: 'true' });
        expect(m.topY, `rolagem ${y}`).toBeCloseTo(Math.max(m.headerBottom, m.hostTop), 0);
        expect(m.topY, `rolagem ${y}`).toBeGreaterThanOrEqual(m.headerBottom - 0.5);
      }
    });

    test(`${width}px: #home inteiro visível no topo e com rolagem parcial`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await tallPage(page);
      await page.keyboard.press('Shift');
      await page.evaluate(() => document.getElementById('home').focus({ preventScroll: true }));
      for (const y of [0, 20, 50, 200]) {
        await page.evaluate((v) => window.scrollTo(0, v), y);
        const m = await frameOf(page, '#home');
        expect(m.scrollY, `rolagem ${y}`).toBe(y);
        expect(m, `rolagem ${y}`).toMatchObject({ focused: true, outline: 'none', display: 'block', topStyle: ['dashed', '1px'] });
        expect(m.topY, `rolagem ${y}`).toBeGreaterThanOrEqual(m.headerBottom - 0.5);
        expect(m.topY, `rolagem ${y}`).toBeLessThan(m.hostBottom);
      }
      // Só o contêiner focado mostra o quadro.
      expect((await frameOf(page, '#main')).display).toBe('none');
    });
  }

  test('no layout de recuperação (390px) o filete fica no topo do contêiner, logo abaixo do header no fluxo', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.evaluate(() => document.documentElement.removeAttribute('data-header-ready'));
    await page.keyboard.press('Shift');
    await page.evaluate(() => document.getElementById('home').focus());
    const m = await frameOf(page, '#home');
    expect(m.headerFixed).toBe(false);
    expect(m.display).toBe('block');
    expect(m.topY).toBeCloseTo(m.hostTop, 0);
    expect(m.topY).toBeGreaterThanOrEqual(m.headerBottom - 0.5);
  });

  test('pelo mouse, nenhum indicador; o quadro não intercepta cliques', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('#home').click({ position: { x: 5, y: 300 } });
    await expect(page.locator('#home')).toBeFocused();
    expect((await frameOf(page, '#home')).display).toBe('none');
    // Com o quadro visível, os botões continuam clicáveis.
    await page.keyboard.press('Shift');
    await page.evaluate(() => document.getElementById('main').focus());
    expect(await page.locator('#main > .focus-frame').evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
    const hit = await page.evaluate(() => {
      const b = document.querySelector('.hero .btn--primary').getBoundingClientRect();
      return document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2).closest('a')?.className ?? null;
    });
    expect(hit).toContain('btn--primary');
  });

  test('contêiner focável sem FocusFrame mantém o anel de 2px (salvaguarda para seções futuras)', async ({ page }) => {
    await open(page);
    await page.evaluate(() => {
      const s = Object.assign(document.createElement('section'), { id: 'sem-quadro', tabIndex: -1 });
      s.style.height = '200px';
      document.querySelector('main').append(s);
    });
    await page.keyboard.press('Shift');
    await page.evaluate(() => document.getElementById('sem-quadro').focus());
    expect(await page.locator('#sem-quadro').evaluate((el) => [getComputedStyle(el).outlineStyle, getComputedStyle(el).outlineWidth])).toEqual(['solid', '2px']);
  });

  test('o anel de 2px dos controles continua intacto', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('[data-theme-toggle]').focus();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => [getComputedStyle(document.activeElement).outlineWidth, getComputedStyle(document.activeElement).outlineStyle])).toEqual(['2px', 'solid']);
    await page.keyboard.press('Shift+Tab');
    expect(await page.evaluate(() => [getComputedStyle(document.activeElement).outlineWidth, getComputedStyle(document.activeElement).outlineStyle])).toEqual(['2px', 'solid']);
  });
});

test.describe('rótulos acessíveis em EN com o HTML interrompido (R1)', () => {
  test('rótulo da navegação e título em EN antes do fim do documento', async ({ page }) => {
    const server = await stallingServer();
    try {
      await page.setViewportSize({ width: 390, height: 844 });
      page.goto(`${server.url}?lang=en`).catch(() => {});
      await page.waitForSelector('.site-nav__link');
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.site-header')).position === 'relative');
      const m = await page.evaluate(() => ({
        ready: document.documentElement.hasAttribute('data-header-ready'),
        nav: document.getElementById('site-nav').getAttribute('aria-label'),
        group: document.querySelector('[data-label-en]:not(nav)').getAttribute('aria-label'),
        title: document.title,
        lang: document.documentElement.lang,
        link: document.querySelector('.site-nav__link').innerText,
      }));
      expect(m).toEqual({ ready: false, nav: 'Main navigation', group: 'Language', title: 'Kalleu Ribeiro | Data Engineering and Solutions Engineering', lang: 'en-US', link: 'About' });
      await expect(page.getByRole('navigation', { name: 'Main navigation' })).toHaveCount(1);
    } finally {
      await server.close();
    }
  });

  test('em PT nada muda e, com o header pronto em EN, os rótulos seguem o idioma e voltam ao trocar', async ({ page }) => {
    await open(page, { lang: 'en' });
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toHaveCount(1);
    await page.locator('[data-lang-option="pt"]').click();
    await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toHaveCount(1);
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  });
});

test.describe('composição integrada', () => {
  for (const lang of ['pt', 'en']) {
    for (const theme of ['dark', 'light']) {
      test(`header, hero e pipeline sem sobreposição nem transbordamento (${lang}, ${theme})`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const errors = await open(page, { lang, theme });
        for (const [width, height] of VIEWPORTS) {
          await page.setViewportSize({ width, height });
          const m = await page.evaluate(() => {
            const r = (q) => [...document.querySelectorAll(q)].find((el) => el.getClientRects().length)?.getBoundingClientRect();
            return {
              scrollW: document.documentElement.scrollWidth,
              clientW: document.documentElement.clientWidth,
              header: r('.site-header'),
              logo: r('.hero__logo'),
              text: r('.hero__text'),
              pipeline: r('.pipeline__svg'),
              heroBottom: r('.hero').bottom,
              menu: !!r('[data-menu-toggle]'),
              navLinks: [...document.querySelectorAll('.site-nav__link')].filter((a) => a.getClientRects().length).length,
            };
          });
          const tag = `${width}`;
          expect(m.scrollW, tag).toBeLessThanOrEqual(m.clientW);
          expect(m.header.height, tag).toBe(64);
          expect(m.logo.top, tag).toBeGreaterThanOrEqual(m.header.bottom);
          expect(m.text.top, tag).toBeGreaterThanOrEqual(m.header.bottom);
          expect(m.pipeline.bottom, tag).toBeLessThanOrEqual(m.heroBottom);
          // Pipeline sem sobrepor o texto: ao lado (acima de 1279px) ou abaixo.
          if (width > 1279) expect(m.pipeline.left, tag).toBeGreaterThan(m.text.right);
          else expect(m.pipeline.top, tag).toBeGreaterThan(m.text.bottom);
          expect(m.menu, tag).toBe(width <= 860);
          expect(m.navLinks, tag).toBe(width <= 860 ? 0 : 5);
        }
        expect(errors).toEqual([]);
      });
    }
  }

  test('mudança de resolução e orientação: menu fecha ao passar de 860px, pipeline troca de versão, sem transbordar', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.locator('[data-menu-toggle]').click();
    await expect(page.locator('[data-menu-toggle]')).toHaveAttribute('aria-expanded', 'true');
    const variant = () => page.evaluate(() => [...document.querySelectorAll('.pipeline__svg')].find((el) => el.getClientRects().length).classList[1]);
    expect(await variant()).toBe('pipeline__svg--compact');
    for (const [width, height] of [[844, 390], [1024, 768], [768, 1024], [1440, 900], [390, 844]]) {
      await page.setViewportSize({ width, height });
      const m = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      expect(m[0], `${width}x${height}`).toBeLessThanOrEqual(m[1]);
      expect(await variant(), `${width}x${height}`).toBe(width <= 760 ? 'pipeline__svg--compact' : 'pipeline__svg--full');
      if (width > 860) {
        await expect(page.locator('[data-menu-toggle]')).toBeHidden();
        await expect(page.locator('[data-menu-toggle]')).toHaveAttribute('aria-expanded', 'false');
      }
    }
  });

  test('pelo teclado: pular para o conteúdo, header e ações do hero, sem controle de movimento no hero; o desenho do pipeline não recebe foco', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const order = [];
    for (let i = 0; i < 9; i += 1) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => {
        const el = document.activeElement;
        return el.getAttribute('data-menu-toggle') !== null ? 'menu' : el.getAttribute('data-lang-option') ?? (el.hasAttribute('data-theme-toggle') ? 'tema' : el.closest('.pipeline') ? 'PIPELINE' : (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 20));
      }));
    }
    expect(order.slice(0, 1)[0]).toMatch(/conteúdo/i);
    expect(order).toContain('menu');
    expect(order).toContain('Ver projetos');
    expect(order).toContain('Currículo');
    expect(order).not.toContain('PIPELINE');
    // O controle das animações fica no rodapé (HV.R1).
    expect(order.join()).not.toMatch(/anima/i);
  });
});
