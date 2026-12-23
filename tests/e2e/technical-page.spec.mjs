// Testes de base da página (src/pages/index.astro): recursos locais, fontes, ícones, tokens,
// contraste e contêiner. Desde a 10.5B.2 usam os elementos do hero no lugar do conteúdo técnico
// temporário; header e hero têm testes próprios (header.spec.mjs, hero.spec.mjs).
import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { firstFamily } from '../helpers/engines.mjs';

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

/** Abre a página e registra requisições, falhas, respostas de erro e mensagens de console. */
async function openPage(page, { theme = 'dark' } = {}) {
  const log = { requests: [], failed: [], bad: [], console: [], pageErrors: [] };
  page.on('request', (r) => log.requests.push(r.url()));
  page.on('requestfailed', (r) => log.failed.push(`${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => { if (r.status() >= 400) log.bad.push(`${r.status()} ${r.url()}`); });
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) log.console.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => log.pageErrors.push(String(e)));
  // Qualquer host fora da origem local é bloqueado e contado como violação.
  await page.route('**/*', (route) =>
    route.request().url().startsWith(ORIGIN) ? route.continue() : route.abort(),
  );
  const response = await page.goto('/');
  // O tema é ativado após o carregamento (no init script o <html> ainda não existe).
  await page.evaluate((t) => {
    if (t === 'light') document.documentElement.setAttribute('data-theme', 'light');
  }, theme);
  await page.evaluate(() => document.fonts.ready);
  return { response, log };
}

const luminance = ([r, g, b]) => {
  const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const rgb = (css) => css.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
const contrast = (a, b) => {
  const [hi, lo] = [luminance(rgb(a)), luminance(rgb(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test.describe('carregamento e recursos locais', () => {
  test('a página responde 200, com idioma, título, h1 e robots noindex', async ({ page }) => {
    const { response } = await openPage(page);
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(page).toHaveTitle('Kalleu Ribeiro | Engenharia de Dados e Engenharia de Soluções');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    // Metadados aprovados (10.5G), em PT-BR no HTML estático; sem hreflang (AC-I7).
    const seo = JSON.parse(readFileSync('src/i18n/pt-BR/global.json', 'utf8'));
    const head = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('meta[name], meta[property]')].map((m) => [m.name || m.getAttribute('property'), m.content])));
    expect(head).toMatchObject({
      description: seo['seo.description'], author: seo['seo.author'],
      'og:type': 'website', 'og:url': 'https://kalloyer.github.io/', 'og:site_name': seo['seo.og.site_name'],
      'og:locale': 'pt_BR', 'og:title': seo['seo.og.title'], 'og:description': seo['seo.og.description'],
      'og:image': 'https://kalloyer.github.io/brand/og-image.png', 'og:image:alt': seo['seo.image.alt'], 'twitter:card': 'summary_large_image',
    });
    // A imagem existe e tem as medidas declaradas (largura e altura no cabeçalho do PNG).
    const png = await (await page.request.get('/brand/og-image.png')).body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)].map(String)).toEqual([head['og:image:width'], head['og:image:height']]);
    await expect(page.locator('link[hreflang]')).toHaveCount(0);
    for (const href of await page.locator('link[rel="icon"], link[rel="apple-touch-icon"]').evaluateAll((els) => els.map((l) => l.getAttribute('href')))) {
      expect((await page.request.get(href)).status(), href).toBe(200);
    }
  });

  test('só há requisições à origem local, sem falhas, sem 4xx/5xx e sem erros de console', async ({ page }) => {
    const { log } = await openPage(page);
    const external = log.requests.filter((u) => !u.startsWith(ORIGIN));
    expect(external, 'requisições externas').toEqual([]);
    expect(log.failed, 'requisições com falha').toEqual([]);
    expect(log.bad, 'respostas de erro').toEqual([]);
    expect(log.console, 'console').toEqual([]);
    expect(log.pageErrors, 'erros de página').toEqual([]);
    expect(log.requests.length).toBeGreaterThanOrEqual(3);
  });

  test('o HTML não referencia hosts externos (fontes, ícones, scripts, estilos)', async ({ page }) => {
    await openPage(page);
    const html = await page.content();
    // Recursos externos: nenhum (o canonical, da 10.7.3, é um endereço, não um recurso). Links de navegação externos: só os quatro cases do showcase
    // público aprovados no conteúdo (CONTENT_ARCHITECTURE 4.4) e os três links do Contato
    // (LinkedIn, GitHub e o showcase; 10.5F), abertos pelo usuário.
    const resources = await page.evaluate(() =>
      [...document.querySelectorAll('[src], link[href]:not([rel="canonical"]), script[src], img[srcset], source[srcset]')]
        .map((el) => el.getAttribute('src') ?? el.getAttribute('href') ?? el.getAttribute('srcset'))
        .filter((u) => /^(https?:)?\/\//.test(u)),
    );
    expect(resources).toEqual([]);
    const showcase = 'https://github.com/Kalloyer/data-engineering-showcase/blob/main/cases/';
    const links = [...html.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
    expect(links).toEqual([
      'https://kalloyer.github.io/',
      ...['01-real-estate-data-platform.md', '02-healthcare-data-product.md', '03-analytics-assistant.md', '04-data-automation-architecture.md'].map((f) => showcase + f),
      'https://www.linkedin.com/in/kalleu-ribeiro/',
      'https://github.com/Kalloyer',
      'https://github.com/Kalloyer/data-engineering-showcase',
    ]);
  });
});

test.describe('fontes auto-hospedadas e ícones', () => {
  test('Hanken Grotesk e JetBrains Mono carregam de /fonts/ como WOFF2', async ({ page }) => {
    const { log } = await openPage(page);
    const fontUrls = log.requests.filter((u) => u.includes('/fonts/'));
    expect(fontUrls.some((u) => u.endsWith('HankenGrotesk-Variable.woff2'))).toBe(true);
    expect(fontUrls.some((u) => u.endsWith('JetBrainsMono-Medium.woff2'))).toBe(true);
    const loaded = await page.evaluate(() =>
      [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family),
    );
    expect(loaded).toContain('Hanken Grotesk Variable');
    expect(loaded).toContain('JetBrains Mono');
    const families = await page.evaluate(() => ({
      sans: getComputedStyle(document.querySelector('h1')).fontFamily,
      mono: getComputedStyle(document.querySelector('.hero__stack')).fontFamily,
    }));
    expect(firstFamily(families.sans)).toBe('Hanken Grotesk Variable');
    expect(firstFamily(families.mono)).toBe('JetBrains Mono');
  });

  test('a fonte de texto cobre os caracteres de PT-BR e EN-US', async ({ page }) => {
    await openPage(page);
    const missing = await page.evaluate(() => {
      const text = 'áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÉÊÍÓÔÕÚÇ — – “ ” ‘ ’ … ° · ç ã é abcdefghijklmnopqrstuvwxyz ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789';
      const ctx = document.createElement('canvas').getContext('2d');
      const width = (font, c) => { ctx.font = font; return ctx.measureText(c).width; };
      // Sem o glifo, o navegador usa a fonte reserva e a largura coincide com a dela.
      return [...new Set(text.replace(/\s/g, ''))].filter(
        (c) => width('16px "Hanken Grotesk Variable", serif', c) === width('16px serif', c)
          && width('16px "Hanken Grotesk Variable", monospace', c) === width('16px monospace', c),
      );
    });
    expect(missing).toEqual([]);
  });

  test('os ícones Lucide são SVG local com currentColor e aria-hidden', async ({ page }) => {
    await openPage(page);
    // Quatro do header (sol, lua, menu, fechar), três dos botões do hero (seta e o par do
    // currículo), 14 do pipeline (sete por SVG, dentro de um bloco aria-hidden) e as duas setas
    // dos links dos cases na Experiência (10.5C.2). Cases (10.5D), 39: por case, a seta do
    // summary, a do recolher e a do link do showcase (12); por imagem, ampliar e reduzir (18);
    // por imagem, a dica de rolagem (9: diagramas desde a 10.5D, telas desde a 10.5D.R1).
    // Competências (10.5E): um ícone por categoria (5). Etiquetas de tecnologia (10.5E.R1): um
    // ícone genérico por etiqueta, 26 nos cases e 23 em Competências (49).
    // Contato (10.5F): a seta de cada um dos três links. Pipeline (10.5H.2): pausar e
    // retomar (2). Total 23 + 39 + 5 + 49 + 3 + 2 = 121.
    const icons = page.locator('svg.lucide');
    await expect(icons).toHaveCount(121);
    for (let i = 0; i < 121; i++) {
      await expect(icons.nth(i)).toHaveAttribute('stroke', 'currentColor');
      const hidden = await icons.nth(i).evaluate((el) => el.getAttribute('aria-hidden') === 'true' || !!el.closest('[aria-hidden="true"]'));
      expect(hidden, `ícone ${i}`).toBe(true);
    }
  });
});

test.describe('tokens aplicados no navegador', () => {
  const expected = {
    dark: { bg: 'rgb(11, 15, 20)', text: 'rgb(232, 238, 244)', accent: 'rgb(0, 170, 252)' },
    light: { bg: 'rgb(246, 247, 245)', text: 'rgb(11, 15, 20)', accent: 'rgb(0, 90, 158)' },
  };
  for (const theme of ['dark', 'light']) {
    test(`tema ${theme}: fundo, texto e acento vêm dos tokens`, async ({ page }) => {
      await openPage(page, { theme });
      const got = await page.evaluate(() => ({
        bg: getComputedStyle(document.body).backgroundColor,
        text: getComputedStyle(document.querySelector('h1')).color,
        accent: getComputedStyle(document.querySelector('.hero__stack')).color,
      }));
      expect(got.bg).toBe(expected[theme].bg);
      expect(got.text).toBe(expected[theme].text);
      expect(got.accent).toBe(expected[theme].accent);
    });
  }
});

test.describe('acessibilidade e responsividade da página técnica', () => {
  test('landmarks e estrutura: um main, um h1, sem imagens sem alternativa', async ({ page }) => {
    await openPage(page);
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.locator('img:not([alt])').count()).toBe(0);
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute('content', /width=device-width/);
  });

  // Razões do DESIGN.md seção 2.3 (calculadas), com tolerância de 0,06.
  const ratios = {
    dark: { text: 16.44, reading: 12.67, muted: 7.83, accent: 7.46 },
    light: { text: 17.88, reading: 13.73, muted: 6.97, accent: 6.61 },
  };
  for (const theme of ['dark', 'light']) {
    test(`contraste no tema ${theme} confere com o DESIGN.md e passa de 4,5:1`, async ({ page }) => {
      await openPage(page, { theme });
      const c = await page.evaluate(() => {
        const color = (el) => getComputedStyle(el).color;
        // reading ainda não tem elemento na página e o link da navegação (muted) tem transição de
        // cor: sondas sem transição com as variáveis do tema.
        const probe = (v) => {
          const el = Object.assign(document.createElement('span'), { textContent: 'x' });
          el.style.color = `var(${v})`;
          document.body.append(el);
          const value = color(el);
          el.remove();
          return value;
        };
        return {
          bg: getComputedStyle(document.body).backgroundColor,
          text: color(document.querySelector('h1')),
          reading: probe('--c-reading'),
          muted: probe('--c-muted'),
          accent: color(document.querySelector('.hero__stack')),
        };
      });
      for (const key of Object.keys(ratios[theme])) {
        const ratio = contrast(c[key], c.bg);
        expect(ratio, key).toBeGreaterThan(4.5);
        expect(Math.abs(ratio - ratios[theme][key]), `${key} ${ratio.toFixed(2)}`).toBeLessThan(0.06);
      }
    });
  }

  for (const theme of ['dark', 'light']) {
    for (const [width, height] of VIEWPORTS) {
      test(`${width}x${height} (${theme}): sem rolagem horizontal e contêiner conforme os tokens`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await openPage(page, { theme });
        const m = await page.evaluate(() => {
          const main = document.querySelector('.hero__grid').getBoundingClientRect();
          const h1 = document.querySelector('h1').getBoundingClientRect();
          return {
            scrollW: document.documentElement.scrollWidth,
            clientW: document.documentElement.clientWidth,
            mainW: main.width,
            mainLeft: main.left,
            h1Right: h1.right,
          };
        });
        expect(m.scrollW).toBeLessThanOrEqual(m.clientW);
        // Container: min(1280px, 100% - 2 * clamp(16px, 4vw, 48px)).
        const gutter = Math.min(48, Math.max(16, 0.04 * width));
        const want = Math.min(1280, width - 2 * gutter);
        expect(Math.abs(m.mainW - want)).toBeLessThan(1.5);
        expect(Math.abs(m.mainLeft - (width - m.mainW) / 2)).toBeLessThan(1.5);
        expect(m.h1Right).toBeLessThanOrEqual(width);
      });
    }
  }

  test('com prefers-reduced-motion a página renderiza igual e sem animações', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openPage(page);
    const animations = await page.evaluate(() => document.getAnimations().length);
    expect(animations).toBe(0);
    await expect(page.locator('h1')).toBeVisible();
  });
});
