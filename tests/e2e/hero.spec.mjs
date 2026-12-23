// 10.5B.2: hero (DESIGN.md 4, 5 e 6; CONTENT_ARCHITECTURE 2.3, 5.7 e 7.2) e as decisões
// D1 (rolagem suave), D2 (entrada em CSS) e D4 (foco em contêineres) de 2026-12-20.
import { test, expect } from '@playwright/test';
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
const TEXT = {
  pt: {
    role: 'Trainee em Engenharia de Soluções na Dadosfera',
    lead: 'Construo pipelines de dados e produtos analíticos com foco em qualidade e rastreabilidade.',
    projects: 'Ver projetos',
    resume: 'Currículo',
    pdf: '/resume/kalleu-ribeiro-pt-br.pdf',
  },
  en: {
    role: 'Solutions Engineering Trainee at Dadosfera',
    lead: 'I build data pipelines and analytics products with a focus on data quality and traceability.',
    projects: 'View work',
    resume: 'Résumé',
    pdf: '/resume/kalleu-ribeiro-en-us.pdf',
  },
};

async function open(page, { lang = 'pt', theme = 'dark', path = '/' } = {}) {
  const errors = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route('**/*', (route) => (route.request().url().startsWith(ORIGIN) ? route.continue() : route.abort()));
  await page.addInitScript(([l, t]) => {
    localStorage.setItem('kr-lang', l);
    localStorage.setItem('kr-theme', t);
  }, [lang, theme]);
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  return errors;
}

const box = (locator) => locator.evaluate((el) => {
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom };
});

const luminance = ([r, g, b]) => {
  const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const rgb = (css) => css.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
const contrast = (a, b) => {
  const [hi, lo] = [luminance(rgb(a)), luminance(rgb(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test.describe('estrutura e conteúdo aprovado', () => {
  test('região #home rotulada pelo h1, com tabindex -1 e decoração oculta', async ({ page }) => {
    await open(page);
    const hero = page.locator('section#home');
    await expect(hero).toHaveAttribute('tabindex', '-1');
    await expect(hero).toHaveAttribute('aria-labelledby', 'hero-name');
    await expect(page.getByRole('region', { name: 'Kalleu Ribeiro' })).toHaveCount(1);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.locator('h1').evaluate((el) => el.textContent.replace(/\s+/g, ' ').trim())).toBe('Kalleu Ribeiro');
    await expect(page.locator('.hero__logo')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('.hero__divider')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('.hero .btn svg[aria-hidden="true"]')).toHaveCount(3);
  });

  for (const lang of ['pt', 'en']) {
    test(`${lang}: textos aprovados, posicionamento em inglês e par inativo fora da árvore`, async ({ page }) => {
      await open(page, { lang });
      const other = lang === 'pt' ? 'en' : 'pt';
      const tree = await page.locator('section#home').ariaSnapshot();
      for (const value of [TEXT[lang].role, TEXT[lang].lead, TEXT[lang].projects, TEXT[lang].resume]) expect(tree).toContain(value);
      for (const value of [TEXT[other].role, TEXT[other].lead, TEXT[other].projects]) expect(tree).not.toContain(value);
      expect(tree).toContain('Data Engineering & Solutions Engineering');
      expect(tree).toContain('Python, SQL, Snowflake, dbt');
      await expect(page.locator('.hero__positioning [lang="en-US"]')).toHaveText('Data Engineering & Solutions Engineering');
    });

    test(`${lang}: só o currículo do idioma ativo, com download do PDF certo`, async ({ page, request }) => {
      await open(page, { lang });
      const visible = page.getByRole('link', { name: TEXT[lang].resume, exact: true });
      await expect(visible).toHaveCount(1);
      await expect(visible).toHaveAttribute('href', TEXT[lang].pdf);
      await expect(visible).toHaveAttribute('download', '');
      await expect(visible).toHaveAttribute('lang', lang === 'pt' ? 'pt-BR' : 'en-US');
      const response = await request.get(TEXT[lang].pdf);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toBe('application/pdf');
      await expect(page.getByRole('link', { name: TEXT[lang].projects })).toHaveAttribute('href', '#work');
    });
  }

  test('trocar o idioma troca o currículo sem recarregar', async ({ page }) => {
    await open(page);
    await page.locator('[data-lang-option="en"]').click();
    await expect(page.getByRole('link', { name: 'Résumé' })).toHaveAttribute('href', TEXT.en.pdf);
    await expect(page.getByRole('link', { name: 'Currículo' })).toHaveCount(0);
  });
});

test.describe('layout nas 7 larguras x 2 temas x 2 idiomas', () => {
  for (const lang of ['pt', 'en']) {
    for (const theme of ['dark', 'light']) {
      test(`hero íntegro (${lang}, ${theme})`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const errors = await open(page, { lang, theme });
        for (const [width, height] of VIEWPORTS) {
          await page.setViewportSize({ width, height });
          const m = await page.evaluate(() => {
            const r = (s) => document.querySelector(s).getBoundingClientRect();
            const visible = [...document.querySelectorAll('.hero h1, .hero p, .hero a')].filter((el) => el.getClientRects().length);
            return {
              scrollW: document.documentElement.scrollWidth,
              clientW: document.documentElement.clientWidth,
              heroTop: parseFloat(getComputedStyle(document.querySelector('.hero')).paddingTop),
              grid: r('.hero__grid'),
              logo: r('.hero__mark'),
              divider: getComputedStyle(document.querySelector('.hero__divider')).display,
              maxRight: Math.max(...visible.map((el) => el.getBoundingClientRect().right)),
              buttons: [...document.querySelectorAll('.hero .btn')].filter((el) => el.getClientRects().length).map((el) => el.getBoundingClientRect()),
            };
          });
          expect(m.scrollW, `${width}`).toBeLessThanOrEqual(m.clientW);
          expect(m.maxRight, `${width}`).toBeLessThanOrEqual(m.grid.right + 0.5);
          expect(m.buttons.length, `${width}`).toBe(2);
          for (const b of m.buttons) expect(b.height, `${width}`).toBeGreaterThanOrEqual(44);
          expect(Math.abs(m.logo.x - m.grid.x), `${width}`).toBeLessThan(0.5);
          if (width <= 760) {
            expect(m.heroTop).toBe(100);
            expect(m.logo.width).toBe(84);
            expect(m.divider).toBe('none');
            for (const b of m.buttons) expect(Math.abs(b.width - m.grid.width), `${width}`).toBeLessThan(0.5);
          } else {
            expect(m.heroTop).toBe(144);
            expect(m.logo.width).toBe(184);
            expect(m.divider).toBe('block');
          }
        }
        expect(errors).toEqual([]);
      });
    }
  }

  test('1440: quatro colunas com 48px; 1024: três colunas com 36px', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    let d = await box(page.locator('.hero__divider'));
    let text = await box(page.locator('.hero__text'));
    expect([d.x, d.w, text.x, text.w]).toEqual([312, 1, 361, 431]);
    expect(d.y).toBe(144);
    await page.setViewportSize({ width: 1024, height: 768 });
    d = await box(page.locator('.hero__divider'));
    text = await box(page.locator('.hero__text'));
    expect(Math.round(d.x)).toBe(261);
    expect(Math.round(text.x - d.right)).toBe(36);
  });

  test('contraste dos botões e do texto nos dois temas (acima de 4,5:1)', async ({ page }) => {
    for (const theme of ['dark', 'light']) {
      await open(page, { theme });
      const c = await page.evaluate(() => {
        const s = (q) => getComputedStyle(document.querySelector(q));
        return {
          bg: getComputedStyle(document.body).backgroundColor,
          primaryBg: s('.hero .btn--primary').backgroundColor,
          primaryText: s('.hero .btn--primary').color,
          secondaryText: getComputedStyle([...document.querySelectorAll('.hero .btn--secondary')].find((el) => el.getClientRects().length)).color,
          role: s('.hero__role').color,
          stack: s('.hero__stack').color,
        };
      });
      expect(contrast(c.primaryText, c.primaryBg), theme).toBeGreaterThan(4.5);
      expect(contrast(c.secondaryText, c.bg), theme).toBeGreaterThan(4.5);
      expect(contrast(c.role, c.bg), theme).toBeGreaterThan(4.5);
      expect(contrast(c.stack, c.bg), theme).toBeGreaterThan(4.5);
      await page.unrouteAll();
    }
  });
});

test.describe('entrada do hero (D2)', () => {
  test('com movimento permitido: segmentos, divisor, nome e texto nos tempos de motion.hero', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const delays = await page.evaluate(() => {
      const d = (q) => [...document.querySelectorAll(q)].map((el) => getComputedStyle(el).animationDelay);
      return {
        logo: d('.hero__logo .k-seg'),
        divider: d('.hero__divider'),
        name: d('.hero__name-line'),
        text: d('.hero__in'),
        duration: getComputedStyle(document.querySelector('.hero__logo .k-seg')).animationDuration,
        fill: getComputedStyle(document.querySelector('.hero__in')).animationFillMode,
      };
    });
    expect(delays.logo).toEqual(['0.05s', '0.13s', '0.21s', '0.29s']);
    expect(delays.divider).toEqual(['0.35s']);
    expect(delays.name).toEqual(['0.45s', '0.52s']);
    expect(delays.text).toEqual(['0.62s', '0.67s', '0.72s', '0.77s', '0.82s']);
    expect(delays.duration).toBe('0.6s');
    expect(delays.fill).toBe('backwards');
    // Ao fim, o estado final: tudo opaco e no lugar (os pulsos do pipeline têm teste próprio).
    // Só as animações do hero (a revelação das seções seguintes tem o próprio teste).
    await page.waitForFunction(() => document.getAnimations().filter((a) => a.effect.target.closest?.('.hero') && !a.effect.target.matches('.pipe-beam, .pipe-glow')).every((a) => a.playState === 'finished'), null, { timeout: 5000 });
    const final = await page.locator('.hero .hero__in, .hero .hero__name-line, .hero .k-seg').evaluateAll((els) => els.map((el) => [getComputedStyle(el).opacity, getComputedStyle(el).transform]));
    for (const [opacity, transform] of final) {
      expect(opacity).toBe('1');
      expect(transform).toBe('none');
    }
  });

  test('com movimento reduzido não há animação e tudo aparece no primeiro quadro', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    const opacities = await page.locator('.hero h1, .hero p, .hero .btn:visible, .hero .k-seg').evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
    expect(new Set(opacities)).toEqual(new Set(['1']));
  });

  test('se a animação falhar (desligada), o conteúdo continua completo e visível', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page);
    await addStyle(page, '*, *::before, *::after { animation: none !important; }');
    const opacities = await page.locator('.hero h1, .hero p, .hero .btn:visible, .hero .k-seg').evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
    expect(new Set(opacities)).toEqual(new Set(['1']));
  });

  test('sem JavaScript o hero aparece completo, com o currículo em português', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    for (const sel of ['.hero__positioning', '.hero__role', '.hero__lead', '.hero__stack']) await expect(page.locator(sel)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ver projetos' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Currículo' })).toHaveAttribute('href', TEXT.pt.pdf);
    await expect(page.locator('.hero [data-l="en"]').first()).toBeHidden();
    await context.close();
  });
});

test.describe('foco (D4) e rolagem suave (D1)', () => {
  test('Tab chega a "Ver projetos" e ao currículo depois do header, com o anel de 2px', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('[data-theme-toggle]').focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Ver projetos' })).toBeFocused();
    expect(await page.evaluate(() => getComputedStyle(document.activeElement).outlineWidth)).toBe('2px');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Currículo' })).toBeFocused();
    expect(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle)).toBe('solid');
  });

  test('contêineres com foco programático: indicador discreto pelo teclado e nenhum pelo mouse', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.locator('main#main')).toBeFocused();
    // Indicador desenhado pelo quadro do contêiner (10.5B.4.R1), não pelo outline.
    const frame = (q) => page.locator(`${q} > .focus-frame`).evaluate((el) => [getComputedStyle(el).display, getComputedStyle(el).borderLeftStyle, getComputedStyle(el).borderLeftWidth]);
    expect(await frame('main')).toEqual(['block', 'dashed', '1px']);
    await page.locator('section#home').click({ position: { x: 900, y: 300 } });
    await expect(page.locator('section#home')).toBeFocused();
    expect((await frame('section#home'))[0]).toBe('none');
    expect(await page.locator('section#home').evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none');
  });

  test('o logo do header leva ao topo do hero (#home)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.evaluate(() => window.scrollTo(0, 200));
    await page.locator('.site-header__logo').click();
    await expect.poll(() => page.evaluate(() => [location.hash, Math.round(window.scrollY)])).toEqual(['#home', 0]);
  });

  test('com movimento permitido, âncoras do header e do hero rolam suave; outras não', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    // #work é a seção real (10.5D).
    await page.evaluate(() => {
      const other = Object.assign(document.createElement('a'), { href: '#work', id: 'outra-ancora', textContent: 'x' });
      document.body.append(other);
    });
    const target = await page.evaluate(() => document.getElementById('work').getBoundingClientRect().top - 80);
    // Amostra a posição durante a rolagem: valores intermediários provam que ela foi suave.
    const samples = await page.evaluate(async () => {
      document.querySelector('.hero .btn--primary').click();
      const out = [document.documentElement.style.scrollBehavior];
      for (let i = 0; i < 12; i += 1) {
        await new Promise((r) => requestAnimationFrame(r));
        out.push(Math.round(window.scrollY));
      }
      return out;
    });
    expect(samples[0]).toBe('smooth');
    const ys = samples.slice(1);
    expect(ys.some((y) => y > 0 && y < target - 2), `amostras ${ys.join(',')}`).toBe(true);
    await expect.poll(() => page.evaluate(() => document.documentElement.style.scrollBehavior), { timeout: 4000 }).toBe('');
    const top = await page.evaluate(() => document.getElementById('work').getBoundingClientRect().top);
    expect(Math.abs(top - 80)).toBeLessThan(2);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('#outra-ancora').click();
    expect(await page.evaluate(() => document.documentElement.style.scrollBehavior)).toBe('');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('.site-nav__link[href="#work"]').click();
    expect(await page.evaluate(() => document.documentElement.style.scrollBehavior)).toBe('smooth');
  });

  test('com movimento reduzido a rolagem é instantânea', async ({ page, browserName }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    // Um só salto, sem posição intermediária em nenhum quadro. O Firefox navega de forma
    // assíncrona, então nele o salto pode não estar pronto já no quadro seguinte ao clique.
    const frames = await page.evaluate(async () => {
      const read = () => Math.round(document.getElementById('work').getBoundingClientRect().top);
      const out = [[document.documentElement.style.scrollBehavior, read()]];
      document.querySelector('.hero .btn--primary').click();
      for (let i = 0; i < 40; i += 1) {
        await new Promise((r) => requestAnimationFrame(r));
        out.push([document.documentElement.style.scrollBehavior, read()]);
      }
      return out;
    });
    const start = frames[0][1];
    expect(start).toBeGreaterThan(80);
    expect(frames.every(([behavior]) => behavior === '')).toBe(true);
    expect([...new Set(frames.map(([, top]) => top))]).toEqual([start, 80]);
    if (browserName !== 'firefox') expect(frames[1]).toEqual(['', 80]);
  });
});

test('recursos só da origem local, sem erros de console', async ({ page }) => {
  const requests = [];
  page.on('request', (r) => requests.push(r.url()));
  const errors = await open(page);
  expect(requests.filter((u) => !u.startsWith(ORIGIN))).toEqual([]);
  expect(errors).toEqual([]);
});
