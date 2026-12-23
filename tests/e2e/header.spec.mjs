// 10.5B.1: header, navegação, menu recolhido, idiomas, tema e A9 (DESIGN.md 4, 5 e 7;
// CONTENT_ARCHITECTURE 3 e 5; decisões de 2026-12-20).
import { test, expect } from '@playwright/test';
import { knownFailure } from '../helpers/engines.mjs';
import { addStyle } from '../helpers/page-tools.mjs';

const ORIGIN = 'http://127.0.0.1:4178';
const VIEWPORTS = [
  [320, 720],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
];
const NAV = {
  pt: ['Sobre', 'Experiência', 'Projetos', 'Competências', 'Contato'],
  en: ['About', 'Experience', 'Work', 'Skills', 'Contact'],
};
const TITLE = {
  pt: 'Kalleu Ribeiro | Engenharia de Dados e Engenharia de Soluções',
  en: 'Kalleu Ribeiro | Data Engineering and Solutions Engineering',
};

/** Abre a página com só a origem local liberada e registra erros de console e de página. */
async function open(page, path = '/') {
  const errors = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route('**/*', (route) => (route.request().url().startsWith(ORIGIN) ? route.continue() : route.abort()));
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  return errors;
}

const box = (locator) => locator.evaluate((el) => {
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom };
});

test.describe('estrutura e ordem de foco', () => {
  test('desktop: link de pular, logo, cinco âncoras, PT, EN e tema, nessa ordem', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const order = [];
    for (let i = 0; i < 9; i += 1) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => {
        const el = document.activeElement;
        return el.getAttribute('href') ?? el.dataset.langOption ?? (el.hasAttribute('data-theme-toggle') ? 'theme' : el.tagName);
      }));
    }
    expect(order).toEqual(['#main', '#home', '#about', '#experience', '#work', '#skills', '#contact', 'pt', 'en']);
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement.hasAttribute('data-theme-toggle'))).toBe(true);
    await expect(page.locator('[data-menu-toggle]')).toBeHidden();
  });

  test('o link de pular aparece com o foco e leva o foco ao main', async ({ page }) => {
    await open(page);
    const skip = page.locator('.skip-link');
    await page.keyboard.press('Tab');
    await expect(skip).toBeFocused();
    await expect(skip).toHaveText('Ir para o conteúdo principal', { useInnerText: true });
    expect((await box(skip)).y).toBeGreaterThanOrEqual(0);
    await page.keyboard.press('Enter');
    await expect(page.locator('main#main')).toBeFocused();
  });

  test('ids e rótulos: header, navegação nomeada, grupo de idioma e nomes acessíveis', async ({ page }) => {
    await open(page);
    await expect(page.locator('header#site-header')).toHaveCount(1);
    await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toHaveCount(1);
    await expect(page.getByRole('group', { name: 'Idioma' })).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'Kalleu Ribeiro, início' })).toHaveAttribute('href', '#home');
    await expect(page.getByRole('button', { name: 'PT Português (Brasil)' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'EN English (US)' })).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByRole('button', { name: 'Tema claro' })).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('.lang__sep')).toHaveAttribute('aria-hidden', 'true');
    // Logo, sol, lua, menu e fechar: todos decorativos.
    await expect(page.locator('.site-header svg[aria-hidden="true"]')).toHaveCount(5);
  });

  test('no topo, nenhum link fica ativo e um fragmento inexistente não gera erro', async ({ page }) => {
    const errors = await open(page, '/#inexistente');
    await expect(page.locator('[aria-current]')).toHaveCount(0);
    // Outro fragmento inexistente: a navegação nativa não rola e nada fica ativo.
    await page.evaluate(() => { location.hash = '#outro-inexistente'; });
    await expect(page.locator('[aria-current]')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});

test.describe('medidas do desktop (DESIGN.md 4 e 5; protótipo homologado)', () => {
  test('1440: header de 64px, logo de 32px, itens a 36px, nav centralizada e controles de 44px', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const header = await box(page.locator('#site-header'));
    expect(header.h).toBe(64);
    expect(await page.locator('#site-header').evaluate((el) => getComputedStyle(el).position)).toBe('fixed');
    const logo = await box(page.locator('.site-header__mark'));
    expect(logo.h).toBe(32);
    expect(logo.x).toBe(80);
    const logoLink = await box(page.locator('.site-header__logo'));
    expect(logoLink.w).toBeGreaterThanOrEqual(44);
    expect(logoLink.h).toBeGreaterThanOrEqual(44);
    const links = await page.locator('.site-nav__link').evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((r) => [r.left, r.right]));
    for (let i = 1; i < links.length; i += 1) expect(Math.round(links[i][0] - links[i - 1][1])).toBe(36);
    const tools = await box(page.locator('.site-tools'));
    expect(tools.right).toBe(1360);
    for (const sel of ['[data-lang-option="pt"]', '[data-lang-option="en"]', '[data-theme-toggle]']) {
      const b = await box(page.locator(sel));
      expect([b.w, b.h], sel).toEqual([44, 44]);
    }
    const en = await box(page.locator('[data-lang-option="en"]'));
    const theme = await box(page.locator('[data-theme-toggle]'));
    expect(theme.x - en.right).toBe(16);
    const nav = await box(page.locator('.site-nav__list'));
    const center = (logo.right + tools.x) / 2;
    expect(Math.abs(nav.x + nav.w / 2 - center)).toBeLessThan(1.5);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingTop)).toBe('80px');
  });

  test('até 1099px os itens ficam a 24px e os controles a 8px', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await open(page);
    const links = await page.locator('.site-nav__link').evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((r) => [r.left, r.right]));
    for (let i = 1; i < links.length; i += 1) expect(Math.round(links[i][0] - links[i - 1][1])).toBe(24);
    const en = await box(page.locator('[data-lang-option="en"]'));
    const theme = await box(page.locator('[data-theme-toggle]'));
    expect(theme.x - en.right).toBe(8);
  });

  test('hover em um item: cor text e sublinhado de 2px em accent', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const link = page.locator('.site-nav__link').first();
    const before = await link.evaluate((el) => getComputedStyle(el).color);
    await link.hover();
    await page.waitForTimeout(400);
    const s = await link.evaluate((el) => {
      const after = getComputedStyle(el, '::after');
      const root = getComputedStyle(document.documentElement);
      return { color: getComputedStyle(el).color, h: after.height, transform: after.transform, bg: after.backgroundColor, text: root.getPropertyValue('--c-text').trim() };
    });
    expect(s.color).not.toBe(before);
    expect(s.h).toBe('2px');
    expect(s.transform).toBe('matrix(1, 0, 0, 1, 0, 0)');
    expect(s.bg).toBe('rgb(0, 170, 252)');
  });
});

test.describe('menu recolhido até 860px', () => {
  test('390: abre com foco no primeiro link, cinco alvos de 52px e marcador só no ativo', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const button = page.getByRole('button', { name: 'Menu' });
    await expect(button).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveAttribute('aria-controls', 'site-nav');
    await expect(page.locator('#site-nav')).toBeHidden();
    // Fechado, o painel não entra na ordem de foco: depois do tema vem o menu.
    await page.locator('[data-theme-toggle]').focus();
    await page.keyboard.press('Tab');
    await expect(button).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.site-nav__link').first()).toBeFocused();
    const rows = await page.locator('.site-nav__link').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    expect(rows).toEqual([52, 52, 52, 52, 52]);
    const panel = await box(page.locator('#site-nav'));
    expect([panel.x, panel.y, panel.w]).toEqual([0, 64, 390]);
    // Linhas no contêiner (16px de margem a 390) e texto a 24px do início da linha.
    const first = await box(page.locator('.site-nav__link').first());
    expect([first.x, first.w]).toEqual([16, 358]);
    for (const sel of ['[data-lang-option="pt"]', '[data-lang-option="en"]', '[data-theme-toggle]']) await expect(page.locator(sel)).toBeVisible();
    // Sem armadilha de foco nem trava de rolagem.
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('visible');
  });

  test('Esc fecha e devolve o foco ao botão; navegar fecha; acima de 860px fecha', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const button = page.locator('[data-menu-toggle]');
    // Esc com o menu fechado não faz nada.
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.click();
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
    await button.click();
    await page.locator('.site-nav__link').nth(2).click();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#site-nav')).toBeHidden();
    await button.click();
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(button).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#site-nav')).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('#site-nav')).toBeHidden();
  });

  test('o menu continua recolhendo com movimento reduzido', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await expect(page.locator('[data-menu-toggle]')).toBeVisible();
    await expect(page.locator('#site-nav')).toBeHidden();
  });
});

test.describe('A9: sem JavaScript', () => {
  for (const [width, height] of VIEWPORTS) {
    test(`${width}px: as cinco âncoras visíveis, sem controles inoperantes e sem rolagem horizontal`, async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width, height } });
      const page = await context.newPage();
      await page.goto('/');
      // PT/EN, tema e menu não funcionam sem script: ficam ocultos e fora da árvore de acessibilidade.
      for (const sel of ['[data-menu-toggle]', '[data-theme-toggle]', '[data-lang-option="pt"]', '[data-lang-option="en"]', '.lang']) {
        await expect(page.locator(sel), sel).toBeHidden();
      }
      expect(await page.getByRole('button').count()).toBe(0);
      const links = page.locator('.site-nav__link');
      await expect(links).toHaveCount(5);
      for (const link of await links.all()) {
        await expect(link).toBeVisible();
        const b = await box(link);
        expect(b.right).toBeLessThanOrEqual(width);
        expect(b.h).toBeGreaterThanOrEqual(44);
      }
      // O par EN fica oculto sem JavaScript (padrão PT).
      await expect(page.locator('.site-nav [data-l="en"]').first()).toBeHidden();
      const m = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      expect(m[0]).toBeLessThanOrEqual(m[1]);
      await context.close();
    });
  }
});

/** Confere o layout de recuperação: links acessíveis e nenhum controle inoperante. */
async function expectFallback(page, width) {
  await expect(page.locator('html')).not.toHaveAttribute('data-js', /.*/);
  await expect(page.locator('html')).not.toHaveAttribute('data-header-ready', /.*/);
  expect(await page.getByRole('button').count()).toBe(0);
  const links = page.getByRole('navigation').getByRole('link');
  await expect(links).toHaveCount(5);
  for (const link of await links.all()) {
    await expect(link).toBeVisible();
    expect((await box(link)).right).toBeLessThanOrEqual(width);
  }
  // A navegação alternativa funciona pelo teclado: o Tab chega aos cinco links depois do logo.
  await page.locator('.site-header__logo').focus();
  await page.keyboard.press('Tab');
  await expect(links.first()).toBeFocused();
  const m = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(m[0]).toBeLessThanOrEqual(m[1]);
}

test.describe('falha na inicialização do script do header', () => {
  for (const width of [390, 1440]) {
    test(`${width}px: erro ao iniciar devolve o layout sem JavaScript, com os links acessíveis`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      // matchMedia é usado na inicialização do header: falhar aqui interrompe o módulo.
      await page.addInitScript(() => {
        window.matchMedia = () => { throw new Error('falha simulada'); };
      });
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto('/');
      expect(errors.join()).toContain('falha simulada');
      await expectFallback(page, width);
    });
  }

  test('exceção no meio da inicialização (depois de listeners registrados) também recupera o layout', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    // matchMedia sem addEventListener (como em navegadores antigos): o erro surge depois de
    // applyLanguage e dos listeners de idioma, tema, menu e teclado.
    await page.addInitScript(() => {
      window.matchMedia = () => ({ matches: false });
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('/');
    expect(errors.length).toBeGreaterThan(0);
    await expectFallback(page, 390);
  });

  test('estado intermediário (script presente, header ainda não pronto): controles invisíveis e fora do foco', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.evaluate(() => document.documentElement.removeAttribute('data-header-ready'));
    expect(await page.locator('.site-tools').evaluate((el) => getComputedStyle(el).visibility)).toBe('hidden');
    expect(await page.locator('#site-header').getByRole('button').count()).toBe(0);
    // O espaço continua reservado: a navegação não muda de lugar.
    expect((await box(page.locator('.site-tools'))).w).toBeGreaterThan(0);
    await page.locator('.site-nav__link').last().focus();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement.closest('.site-tools'))).toBeNull();
  });

  test('header incompleto (controle ausente) não é marcado como pronto e cai no layout sem JavaScript', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      new MutationObserver((_, obs) => {
        const button = document.querySelector('[data-menu-toggle]');
        if (button) { button.remove(); obs.disconnect(); }
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto('/');
    await expectFallback(page, 390);
  });

  test('na recuperação em EN, rótulos e título acompanham o idioma ativo', async ({ page }) => {
    await page.addInitScript(() => {
      window.matchMedia = () => { throw new Error('falha simulada'); };
    });
    await page.goto('/?lang=en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await expect(page).toHaveTitle(TITLE.en);
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toHaveCount(1);
    await expect(page.locator('.site-nav__link').first()).toHaveText('About', { useInnerText: true });
  });
});

test.describe('controles visíveis quando funcionais', () => {
  for (const [width, height] of VIEWPORTS) {
    test(`${width}px: header pronto, com PT, EN e tema visíveis e operáveis${width <= 860 ? ' e menu' : ''}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await expect(page.locator('html')).toHaveAttribute('data-header-ready', '');
      for (const sel of ['[data-lang-option="pt"]', '[data-lang-option="en"]', '[data-theme-toggle]']) {
        await expect(page.locator(sel), sel).toBeVisible();
      }
      if (width <= 860) await expect(page.locator('[data-menu-toggle]')).toBeVisible();
      else await expect(page.locator('[data-menu-toggle]')).toBeHidden();
      await page.locator('[data-theme-toggle]').click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      await page.locator('[data-lang-option="en"]').click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    });
  }
});

test.describe('foco ao navegar pelo menu', () => {
  test('com a seção de destino na página, o foco vai para ela e o menu fecha', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    // Competências (10.5E) é uma seção real da página.
    await page.locator('[data-menu-toggle]').click();
    await page.locator('.site-nav__link[href="#skills"]').press('Enter');
    await expect(page.locator('[data-menu-toggle]')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('section#skills')).toBeFocused();
    await expect(page.locator('section#skills')).toHaveAttribute('tabindex', '-1');
    expect(await page.evaluate(() => location.hash)).toBe('#skills');
    // O topo da seção fica abaixo do header (scroll-padding-top de 80px), ao fim da rolagem suave (D1).
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById('skills').getBoundingClientRect().top))).toBe(80);
  });

  test('menu reaberto antes do hashchange da navegação anterior: continua aberto e com o foco (L-16)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.evaluate(() => {
      window.order_ = [];
      const state = () => [document.getElementById('site-nav').classList.contains('is-open'), document.activeElement.getAttribute('href')];
      // Reabre assim que a seção recebe o foco: a ordem que um aparelho ocupado produz por acaso.
      document.getElementById('about').addEventListener('focus', () => queueMicrotask(() => {
        const button = document.querySelector('[data-menu-toggle]');
        button.focus();
        button.click();
        window.order_.push(['reaberto', ...state()]);
      }), { once: true });
      // Registrado depois do ouvinte do header: vê o que ele deixou.
      window.addEventListener('hashchange', () => window.order_.push([location.hash, ...state()]));
    });
    await page.locator('[data-menu-toggle]').press('Enter');
    await page.locator('.site-nav__link[href="#about"]').press('Enter');
    await expect.poll(() => page.evaluate(() => window.order_)).toEqual([['reaberto', true, '#about'], ['#about', true, '#about']]);
    // O painel reaberto funciona: outra seção, também pelo teclado.
    await page.locator('.site-nav__link[href="#experience"]').press('Enter');
    await expect(page.locator('#experience')).toBeFocused();
    await expect(page.locator('[data-menu-toggle]')).toHaveAttribute('aria-expanded', 'false');
  });

  test('sem a seção de destino, a navegação segue a do navegador e o foco volta ao botão de menu', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const errors = await open(page);
    // Seção real removida só neste teste: todos os links do header têm destino desde a 10.5F.
    await page.evaluate(() => document.getElementById('contact').remove());
    const button = page.locator('[data-menu-toggle]');
    await button.click();
    await page.locator('.site-nav__link[href="#contact"]').press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
    expect(await page.evaluate(() => location.hash)).toBe('#contact');
    expect(errors).toEqual([]);
    // Com o mouse, o mesmo destino de foco.
    await button.click();
    await page.locator('.site-nav__link[href="#contact"]').click();
    await expect(button).toBeFocused();
  });

  test('ao recolher a janela com o foco num link da navegação, o foco vai ao botão de menu', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await open(page);
    await page.locator('.site-nav__link').nth(1).focus();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('[data-menu-toggle]')).toBeFocused();
  });

  // REAL-1 a REAL-4 (DECISIONS.md), corrigidas na 10.5I.2: quem navega é o navegador, e o site só
  // marca o indicador e recupera o foco sem lugar.
  const quadro = (page, id) => page.evaluate((i) => {
    const frame = document.querySelector(`#${i} > .focus-frame`);
    return { display: getComputedStyle(frame).display, folga: frame.querySelector('.focus-frame__top').getBoundingClientRect().top - document.querySelector('.site-header').getBoundingClientRect().bottom };
  }, id);

  for (const id of ['about', 'experience', 'contact']) {
    test(`menu aberto com o mouse, depois Tab e Enter: ${id} mostra o indicador de foco`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page);
      await page.locator('[data-menu-toggle]').click();
      await page.keyboard.press('Tab');
      const link = page.locator(`.site-nav__link[href="#${id}"]`);
      for (let i = 0; i < 6 && !(await link.evaluate((e) => e === document.activeElement)); i += 1) await page.keyboard.press(id === 'about' ? 'Shift+Tab' : 'Tab');
      await page.keyboard.press('Enter');
      await expect(page.locator(`#${id}`)).toBeFocused();
      const m = await quadro(page, id);
      expect(m.display).toBe('block');
      expect(m.folga).toBeGreaterThanOrEqual(-0.5);
    });

    test(`menu aberto com o mouse e Enter sem Tab: ${id} mostra o indicador de foco`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page);
      await page.locator('[data-menu-toggle]').click();
      await page.locator(`.site-nav__link[href="#${id}"]`).press('Enter');
      await expect(page.locator(`#${id}`)).toBeFocused();
      const m = await quadro(page, id);
      expect(m.display).toBe('block');
      expect(m.folga).toBeGreaterThanOrEqual(-0.5);
    });
  }

  /** O foco está no primeiro controle visível do conteúdo depois da seção. */
  const isNextAfter = (page, id) => page.evaluate((i) => {
    const section = document.getElementById(i);
    const next = [...document.querySelectorAll('main a[href], main button, main summary, main [tabindex="0"]')]
      .find((e) => e.checkVisibility({ visibilityProperty: true }) && section.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING);
    if (!next) throw new Error('nenhum controle depois da seção');
    return document.activeElement === next;
  }, id);

  test('fragmento que já está na URL: o Tab também segue da seção', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/#skills');
    await page.evaluate(() => document.fonts.ready);
    await page.locator('[data-menu-toggle]').press('Enter');
    await page.locator('.site-nav__link[href="#skills"]').press('Enter');
    await expect(page.locator('#skills')).toBeFocused();
    await page.keyboard.press('Tab');
    expect(await isNextAfter(page, 'skills')).toBe(true);
  });

  test('menu e link com o mouse: o site não força o indicador, e ele some ao sair da seção', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const section = page.locator('#about');
    await page.locator('[data-menu-toggle]').press('Enter');
    await page.locator('.site-nav__link[href="#about"]').press('Enter');
    await expect(section).toHaveAttribute('data-keyboard-focus', '');
    await page.keyboard.press('Tab');
    await expect(section).not.toHaveAttribute('data-keyboard-focus');
    await page.locator('[data-menu-toggle]').click();
    await page.locator('.site-nav__link[href="#about"]').click();
    await expect(section).toBeFocused();
    await expect(section).not.toHaveAttribute('data-keyboard-focus');
  });

  for (const id of ['about', 'experience', 'work', 'skills', 'contact']) {
    test(`pelo menu recolhido, o Tab depois de ${id} segue para o próximo controle da página`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page);
      await page.locator('[data-menu-toggle]').press('Enter');
      await page.locator(`.site-nav__link[href="#${id}"]`).press('Enter');
      await expect(page.locator(`#${id}`)).toBeFocused();
      // Tab imediato, sem espera: o site não pode mexer no foco depois da navegação nativa (REAL-4).
      await page.keyboard.press('Tab');
      expect(await isNextAfter(page, id)).toBe(true);
    });
  }

  test('destino que existe mas não aceita foco: o foco vai ao botão de menu', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    // Seção real ocultada só neste teste (sem criar seções provisórias).
    await page.evaluate(() => { document.getElementById('skills').hidden = true; });
    const button = page.locator('[data-menu-toggle]');
    await button.click();
    await page.locator('.site-nav__link[href="#skills"]').press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(await page.evaluate(() => window.location.hash)).toBe('#skills');
    await expect(button).toBeFocused();
    // E continua lá depois de a navegação terminar (o Firefox navega depois do clique).
    await page.waitForTimeout(300);
    await expect(button).toBeFocused();
  });

  test('destino oculto cujo fragmento já é o da URL: o foco vai ao botão de menu', async ({ page, browserName }) => {
    // Dispensado só no Firefox, por decisão do proprietário (2026-12-21, 10.5I.2.R1): cenário
    // sintético, sem seção oculta no site. Lá a navegação tira o foco depois, sem evento (REAL-2b,
    // DECISIONS.md). Conta como não aplicável, nunca como aprovado.
    test.skip(browserName === 'firefox', 'REAL-2b dispensada: destino oculto com o fragmento já na URL não existe no site (decisão de 2026-12-21)');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/#skills');
    await page.evaluate(() => { document.getElementById('skills').hidden = true; });
    const button = page.locator('[data-menu-toggle]');
    await button.press('Enter');
    await page.locator('.site-nav__link[href="#skills"]').press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
    await page.waitForTimeout(300);
    await expect(button).toBeFocused();
  });

  test('menu recolhido: fica aberto enquanto o foco anda pelo header e fecha quando ele sai, sem movê-lo', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const button = page.locator('[data-menu-toggle]');
    const tab = `${browserName === 'webkit' ? 'Alt+' : ''}Tab`;
    await button.press('Enter');
    await expect(page.locator('.site-nav__link').first()).toBeFocused();
    // Links, PT, EN, tema e o botão: o painel continua aberto.
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press(tab);
      await expect(button).toHaveAttribute('aria-expanded', 'true');
    }
    await expect(button).toBeFocused();
    // Shift+Tab volta pelas ferramentas até o último link, ainda aberto.
    for (let i = 0; i < 4; i += 1) await page.keyboard.press(`Shift+${tab}`);
    await expect(page.locator('.site-nav__link').last()).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    // Do botão para o conteúdo: fecha, e o foco fica no primeiro controle do conteúdo.
    await button.focus();
    await page.keyboard.press(tab);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    const focused = await page.evaluate(() => ({ inMain: Boolean(document.activeElement.closest('main')), first: document.activeElement === [...document.querySelectorAll('main a[href], main button')].find((e) => e.checkVisibility()) }));
    expect(focused).toEqual({ inMain: true, first: true });
    // Do conteúdo, Shift+Tab volta ao botão; o painel continua fechado até a pessoa abri-lo.
    await page.keyboard.press(`Shift+${tab}`);
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  test('menu recolhido aberto: clicar no conteúdo leva o foco para fora e fecha; o botão ainda alterna', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const button = page.locator('[data-menu-toggle]');
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await page.mouse.click(200, 700);
    await expect(page.locator('#home')).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    // Abrir e fechar pelo botão continua igual, e clicar dentro do header não fecha.
    await button.click();
    await page.locator('[data-lang-option="en"]').first().click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  test('clique com modificador não fecha o painel nem move o foco', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const button = page.locator('[data-menu-toggle]');
    await button.click();
    const link = page.locator('.site-nav__link[href="#work"]');
    // Impede a abertura real de outra aba; o handler do header vê o evento antes.
    await page.evaluate(() => document.addEventListener('click', (e) => e.preventDefault()));
    await link.click({ modifiers: ['Shift'] });
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(link).toBeFocused();
  });

  test('ao recolher a janela, o foco fora da navegação não é movido', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await open(page);
    await page.locator('[data-theme-toggle]').focus();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('[data-theme-toggle]')).toBeFocused();
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.locator('.site-nav__link').first().focus();
    await page.mouse.click(700, 600);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('[data-menu-toggle]')).not.toBeFocused();
  });

  test('no desktop, o header não interfere no foco: a navegação nativa leva o foco à seção (Contato, 10.5F)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const link = page.locator('.site-nav__link[href="#contact"]');
    await link.focus();
    await link.press('Enter');
    expect(await page.evaluate(() => location.hash)).toBe('#contact');
    await expect(page.locator('section#contact')).toBeFocused();
    // Sem destino (seção removida só aqui), o foco continua no link.
    await page.evaluate(() => { document.getElementById('contact').remove(); location.hash = ''; });
    await link.focus();
    await link.press('Enter');
    await expect(link).toBeFocused();
  });
});

test.describe('idiomas (estratégia A, AC-I8)', () => {
  test('PT por padrão; o par EN fica fora da árvore de acessibilidade', async ({ page }) => {
    await open(page);
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(page).toHaveTitle(TITLE.pt);
    const tree = await page.locator('header').ariaSnapshot();
    for (const word of NAV.pt) expect(tree).toContain(word);
    for (const word of ['About', 'Experience', 'Skills', 'Contact', 'Light theme', 'Main navigation']) expect(tree).not.toContain(word);
  });

  test('o botão EN troca textos, lang, título e rótulos, anuncia e grava; o foco fica no botão', async ({ page }) => {
    await open(page);
    const en = page.locator('[data-lang-option="en"]');
    await en.click();
    await expect(en).toBeFocused();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await expect(page).toHaveTitle(TITLE.en);
    await expect(en).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-lang-option="pt"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#lang-status')).toHaveText('Language changed to English');
    await expect(page.locator('#lang-status')).toHaveAttribute('lang', 'en-US');
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toHaveCount(1);
    await expect(page.getByRole('group', { name: 'Language' })).toHaveCount(1);
    const tree = await page.locator('header').ariaSnapshot();
    for (const word of NAV.en) expect(tree).toContain(word);
    for (const word of ['Sobre', 'Experiência', 'Competências', 'Contato', 'Tema claro', 'início']) expect(tree).not.toContain(word);
    expect(await page.evaluate(() => localStorage.getItem('kr-lang'))).toBe('en');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await expect(page.locator('.site-nav__link').first()).toHaveText('About', { useInnerText: true });
  });

  test('?lang válido prevalece sobre a preferência salva, não grava nada e preserva o fragmento', async ({ page }) => {
    await open(page, '/?lang=en#contact');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    expect(await page.evaluate(() => [localStorage.getItem('kr-lang'), location.hash])).toEqual([null, '#contact']);
    await page.evaluate(() => localStorage.setItem('kr-lang', 'en'));
    await page.goto('/?lang=pt');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    expect(await page.evaluate(() => localStorage.getItem('kr-lang'))).toBe('en');
    await page.goto('/?lang=xx');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/?lang=EN');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  });

  test('com o armazenamento bloqueado a página funciona sem persistir', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } });
    });
    const errors = await open(page);
    await page.locator('[data-lang-option="en"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await page.locator('[data-theme-toggle]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect(errors).toEqual([]);
  });
});

test.describe('tema (O1)', () => {
  test('escuro por padrão; o botão alterna, grava e mantém aria-pressed; ícone sol no escuro e lua no claro', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await open(page);
    const root = page.locator('html');
    await expect(root).not.toHaveAttribute('data-theme', 'light');
    const button = page.locator('[data-theme-toggle]');
    await expect(button.locator('.icon--sun')).toBeVisible();
    await expect(button.locator('.icon--moon')).toBeHidden();
    await button.click();
    await expect(root).toHaveAttribute('data-theme', 'light');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(button).toBeFocused();
    await expect(button.locator('.icon--moon')).toBeVisible();
    expect(await page.evaluate(() => [localStorage.getItem('kr-theme'), getComputedStyle(document.documentElement).colorScheme])).toEqual(['light', 'light']);
    await button.click();
    await expect(root).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('kr-theme'))).toBe('dark');
  });

  test('theme-color acompanha o tema e é igual ao fundo da página', async ({ page }) => {
    await open(page);
    const read = () => page.evaluate(() => {
      const c = document.createElement('div');
      c.style.color = document.querySelector('meta[name="theme-color"]').content;
      document.body.append(c);
      const out = [getComputedStyle(c).color, getComputedStyle(document.documentElement).backgroundColor];
      c.remove();
      return out;
    });
    for (const rgb of ['rgb(11, 15, 20)', 'rgb(246, 247, 245)', 'rgb(11, 15, 20)']) {
      await expect.poll(read).toEqual([rgb, rgb]);
      await page.locator('[data-theme-toggle]').click();
    }
  });

  test('o tema salvo vale antes da primeira pintura (sem flash)', async ({ page }) => {
    await open(page);
    await page.evaluate(() => localStorage.setItem('kr-theme', 'light'));
    // Lê o atributo no primeiro quadro, antes de qualquer script do corpo rodar.
    await page.addInitScript(() => {
      new MutationObserver((_, obs) => {
        if (document.body) {
          window.__firstTheme = document.documentElement.getAttribute('data-theme');
          window.__firstLang = document.documentElement.getAttribute('lang');
          window.__firstColor = document.querySelector('meta[name="theme-color"]').content;
          obs.disconnect();
        }
      }).observe(document, { childList: true, subtree: true });
    });
    await page.evaluate(() => localStorage.setItem('kr-lang', 'en'));
    await page.reload();
    expect(await page.evaluate(() => [window.__firstTheme, window.__firstLang, window.__firstColor])).toEqual(['light', 'en-US', '#F6F7F5']);
    await expect(page.locator('[data-theme-toggle]')).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('seção ativa (35%, Contato no fim, nenhuma sobre o hero)', () => {
  test('com seções na página, o aria-current acompanha a rolagem', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    // Só seções reais, de Hero a Contato (10.5F): no fim da página vale Contato.
    const current = () => page.evaluate(() => [...document.querySelectorAll('[aria-current]')].map((a) => a.getAttribute('href')));
    await expect.poll(current).toEqual([]);
    const top = (id) => page.evaluate((i) => document.getElementById(i).getBoundingClientRect().top + window.scrollY, id);
    await page.evaluate((y) => window.scrollTo(0, y - 900 * 0.35 + 2), await top('experience'));
    await expect.poll(current).toEqual(['#experience']);
    await expect(page.locator('[aria-current]')).toHaveAttribute('aria-current', 'location');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(current).toEqual(['#contact']);
    // Reavaliada após trocar o idioma e ao redimensionar. A troca preserva o bloco em leitura, no
    // fim do header (P4, 10.5I.3); 300px a mais em inglês entre ele e o topo de work, no fim de
    // experience, levam esse topo para baixo da linha, sem depender do comprimento dos textos.
    await addStyle(page, 'html[lang="en-US"] #experience { padding-bottom: 300px; } html { overflow-anchor: none; }');
    await page.evaluate((y) => window.scrollTo(0, y - 900 * 0.35 + 100), await top('work'));
    await expect.poll(current).toEqual(['#work']);
    await page.locator('[data-lang-option="en"]').click();
    await expect.poll(current).toEqual(['#experience']);
    await page.locator('[data-lang-option="pt"]').click();
    await expect.poll(current).toEqual(['#work']);
    // Com 300px de altura a linha de 35% cai para 105px e o topo de work (cerca de 215px) fica
    // abaixo dela: o redimensionamento recalcula e a ativa volta a ser experience.
    await page.setViewportSize({ width: 1440, height: 300 });
    await expect.poll(current).toEqual(['#experience']);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect.poll(current).toEqual(['#work']);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(current).toEqual([]);
  });
});

test.describe('larguras x temas x idiomas', () => {
  for (const lang of ['pt', 'en']) {
    for (const theme of ['dark', 'light']) {
      test(`header íntegro nas 7 larguras (${lang}, ${theme})`, async ({ page }) => {
        await page.addInitScript(([l, t]) => {
          localStorage.setItem('kr-lang', l);
          localStorage.setItem('kr-theme', t);
        }, [lang, theme]);
        const errors = await open(page);
        for (const [width, height] of VIEWPORTS) {
          await page.setViewportSize({ width, height });
          const m = await page.evaluate(() => {
            const header = document.getElementById('site-header').getBoundingClientRect();
            const items = [...document.querySelectorAll('.site-header a, .site-header button')]
              .filter((el) => el.getClientRects().length > 0)
              .map((el) => el.getBoundingClientRect());
            return {
              scrollW: document.documentElement.scrollWidth,
              clientW: document.documentElement.clientWidth,
              headerH: header.height,
              maxRight: Math.max(...items.map((r) => r.right)),
              maxBottom: Math.max(...items.map((r) => r.bottom)),
              bg: getComputedStyle(document.body).backgroundColor,
            };
          });
          expect(m.scrollW, `${width}`).toBeLessThanOrEqual(m.clientW);
          expect(m.headerH, `${width}`).toBe(64);
          expect(m.maxRight, `${width}`).toBeLessThanOrEqual(width);
          expect(m.maxBottom, `${width}`).toBeLessThanOrEqual(64);
          expect(m.bg).toBe(theme === 'light' ? 'rgb(246, 247, 245)' : 'rgb(11, 15, 20)');
          const visible = await page.locator('.site-nav__link:visible').count();
          expect(visible, `${width}`).toBe(width <= 860 ? 0 : 5);
        }
        await expect(page.locator('.site-nav__link').nth(4)).toHaveText(NAV[lang][4], { useInnerText: true });
        expect(errors).toEqual([]);
      });
    }
  }
});

test.describe('movimento', () => {
  test('logo: o segmento ciano desloca 18 unidades no hover em 120ms', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const seg = page.locator('.site-header .k-pipeline');
    expect(await seg.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0.12s');
    await page.locator('.site-header__logo').hover();
    await page.waitForTimeout(300);
    expect(await seg.evaluate((el) => getComputedStyle(el).transform)).toBe('matrix(1, 0, 0, 1, 18, 18)');
  });

  test('com movimento reduzido não há transições no header', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const durations = await page.locator('.site-header *').evaluateAll((els) => [...new Set(els.flatMap((el) => [
      getComputedStyle(el).transitionDuration,
      getComputedStyle(el, '::after').transitionDuration,
    ]).flatMap((d) => d.split(', ')))]);
    expect(durations).toEqual(['0s']);
    // DESIGN.md 7: o logo fica sem deslocamento com movimento reduzido.
    await page.locator('.site-header__logo').hover();
    expect(await page.locator('.site-header .k-pipeline').evaluate((el) => getComputedStyle(el).transform)).toBe('none');
  });
});
