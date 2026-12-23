// 10.7.2: a política de segurança de conteúdo no navegador. Fluxos legítimos sem nenhuma violação, e o que não é
// do site bloqueado. Cada bloqueio tem controle: a mesma tentativa, sem a política, funciona.
import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { checkHtml, policyFor } from '../../scripts/lib/csp.mjs';

const OTHER = 'https://externo.test';
const POLICY = /<meta http-equiv="Content-Security-Policy"[^>]*>/;
const FILES = {
  '/a.js': ['text/javascript', 'window.__effect = true;'],
  '/a.css': ['text/css', 'h1 { letter-spacing: 7px !important; }'],
  '/a.svg': ['image/svg+xml', '<svg xmlns="http://www.w3.org/2000/svg" width="3" height="3"/>'],
  '/a.html': ['text/html', '<p>externo</p>'],
};

/** Registra as violações e atende o host externo aqui mesmo: nada sai da máquina. */
async function watch(page) {
  const hits = [];
  await page.route(`${OTHER}/**`, (route) => {
    const { pathname } = new URL(route.request().url());
    hits.push(pathname);
    if (pathname === '/a.woff2') return route.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: readFileSync('public/fonts/jetbrains-mono/JetBrainsMono-Regular.woff2') });
    const [contentType, body] = FILES[pathname];
    return route.fulfill({ contentType, headers: { 'access-control-allow-origin': '*' }, body });
  });
  await page.addInitScript(() => {
    window.__violations = [];
    document.addEventListener('securitypolicyviolation', (e) => window.__violations.push(`${e.effectiveDirective} ${e.blockedURI}`));
  });
  return hits;
}
const violations = (page) => page.evaluate(() => window.__violations);

/** Troca o HTML entregue, sem refazer os hashes. */
async function rewrite(page, change) {
  await page.route((url) => url.pathname === '/' && url.port !== '', async (route) => {
    const response = await route.fetch();
    const html = await response.text();
    const body = change(html);
    if (body === html) throw new Error('a troca não mudou o HTML');
    return route.fulfill({ response, body });
  });
}

test('a página servida traz uma política, a do próprio HTML, antes de qualquer recurso', async ({ request }) => {
  const html = await (await request.get('/')).text();
  expect(checkHtml(html)).toEqual([]);
  expect(html.match(new RegExp(POLICY, 'g'))).toHaveLength(1);
  const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/)[1];
  expect(policy).toBe(policyFor(html));
  expect(policy.replace(/'sha256-[A-Za-z0-9+/]{43}='/g, 'HASH')).toBe(
    "default-src 'none'; script-src 'self' HASH HASH HASH; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'",
  );
  expect(html).toContain('<meta name="robots" content="noindex">');
});

for (const [lang, theme, width, height] of [['pt', 'dark', 1440, 900], ['en', 'light', 1440, 900], ['pt', 'light', 390, 844], ['en', 'dark', 390, 844]]) {
  test(`nenhuma violação nos fluxos do site (${lang}, ${theme}, ${width}px)`, async ({ page }) => {
    const console_ = [];
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console_.push(m.text()); });
    page.on('pageerror', (e) => console_.push(String(e)));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width, height });
    await watch(page);
    await page.addInitScript(([l, t]) => { localStorage.setItem('kr-lang', l); localStorage.setItem('kr-theme', t); }, [lang, theme]);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-header-ready', '');
    await expect(page.locator('html')).toHaveAttribute('data-lang', lang);
    expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'light')).toBe(theme === 'light');
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => [...document.fonts].filter((f) => !f.family.includes('Reserva') && f.status === 'loaded').length)).toBeGreaterThan(0);

    // Grade do hero e pausa das animações.
    if (width > 1000) {
      const box = await page.locator('.hero__pipeline').boundingBox();
      await page.mouse.move(box.x + 40, box.y + 30);
      await page.mouse.move(box.x + 80, box.y + 60, { steps: 6 });
      await expect(page.locator('.hero')).toHaveAttribute('data-grid-active', '');
      await page.mouse.move(2, height - 2);
    }
    const toggle = page.locator('[data-motion-toggle]');
    await toggle.click();
    await toggle.click();

    // Menu, navegação, idioma e tema.
    const other = lang === 'pt' ? 'en' : 'pt';
    const menu = page.locator('[data-menu-toggle]');
    if (await menu.isVisible()) await menu.click();
    await page.locator('#site-nav a[href="#work"]').click();
    await expect(page).toHaveURL(/#work$/);
    await page.locator(`[data-lang-option="${other}"]`).click();
    await expect(page.locator('html')).toHaveAttribute('data-lang', other);
    await page.locator('[data-theme-toggle]').click();
    expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'light')).toBe(theme !== 'light');

    // Todos os cases abertos, todas as imagens carregadas e todas as ampliações acionadas.
    for (const summary of await page.locator('[data-case-summary]').all()) await summary.click();
    const zooms = page.locator('[data-figure-zoom]').filter({ visible: true });
    expect(await zooms.count()).toBeGreaterThan(0);
    for (const zoom of await zooms.all()) {
      await zoom.scrollIntoViewIfNeeded();
      await zoom.click();
      await expect(zoom).toHaveAttribute('aria-expanded', 'true');
    }
    for (const image of await page.locator('[data-figure-frame] img:visible').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((i) => i.complete && i.naturalWidth > 0)).toBe(true);
    }

    // Currículo do idioma ativo.
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.hero a[download]:visible').click()]);
    expect(download.suggestedFilename()).toMatch(other === 'pt' ? /pt-br\.pdf$/ : /en-us\.pdf$/);
    expect(await download.failure()).toBeNull();

    // Link direto para um case, pelo script embutido da chegada.
    expect(await violations(page)).toEqual([]);
    await page.goto('/?lang=en#work-healthcare');
    await page.reload();
    await expect(page.locator('#work-healthcare [data-case-details]')).toHaveAttribute('open', '');
    expect(await violations(page)).toEqual([]);
    expect(console_).toEqual([]);
  });
}

// Cada tentativa roda na página e devolve se teve efeito.
const ATTEMPTS = {
  'script embutido estranho': ['script-src', () => {
    document.body.append(Object.assign(document.createElement('script'), { textContent: 'window.__effect = true;' }));
    return window.__effect === true;
  }],
  'script de outra origem': ['script-src', (origin) => new Promise((done) => {
    const s = Object.assign(document.createElement('script'), { src: `${origin}/a.js`, onload: () => done(window.__effect === true), onerror: () => done(false) });
    document.body.append(s);
  })],
  'script data:': ['script-src', () => new Promise((done) => {
    document.body.append(Object.assign(document.createElement('script'), { src: 'data:text/javascript,window.__effect=true', onload: () => done(window.__effect === true), onerror: () => done(false) }));
  })],
  'atributo onclick': ['script-src', () => {
    const b = document.createElement('button');
    b.setAttribute('onclick', 'window.__effect = true');
    document.body.append(b);
    b.click();
    return window.__effect === true;
  }],
  'eval': ['script-src', () => new Promise((done) => {
    setTimeout(() => { try { done((0, eval)('1 + 1') === 2); } catch { done(false); } });
  })],
  'atributo style': ['style-src', () => {
    const p = document.body.appendChild(document.createElement('p'));
    p.setAttribute('style', 'letter-spacing: 7px');
    return getComputedStyle(p).letterSpacing === '7px';
  }],
  '<style> embutido': ['style-src', () => {
    document.head.append(Object.assign(document.createElement('style'), { textContent: 'h1 { letter-spacing: 7px !important; }' }));
    return getComputedStyle(document.querySelector('h1')).letterSpacing === '7px';
  }],
  'folha de outra origem': ['style-src', (origin) => new Promise((done) => {
    document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `${origin}/a.css`, onload: () => done(getComputedStyle(document.querySelector('h1')).letterSpacing === '7px'), onerror: () => done(false) }));
  })],
  'imagem de outra origem': ['img-src', (origin) => new Promise((done) => {
    document.body.append(Object.assign(new Image(), { onload: () => done(true), onerror: () => done(false), src: `${origin}/a.svg` }));
  })],
  'imagem data:': ['img-src', () => new Promise((done) => {
    document.body.append(Object.assign(new Image(), { onload: () => done(true), onerror: () => done(false), src: 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==' }));
  })],
  'fonte de outra origem': ['font-src', (origin) => new FontFace('Externa', `url(${origin}/a.woff2)`).load().then(() => true, () => false)],
  'conexão com outra origem': ['connect-src', (origin) => fetch(`${origin}/a.js`).then(() => true, () => false)],
  'conexão com a própria origem': ['connect-src', () => fetch('/brand/favicon.svg').then(() => true, () => false)],
  'mudança da base dos endereços': ['base-uri', (origin) => {
    document.head.append(Object.assign(document.createElement('base'), { href: `${origin}/` }));
    return document.baseURI.startsWith(origin);
  }],
};

for (const [name, [directive, attempt]] of Object.entries(ATTEMPTS)) {
  test(`bloqueado: ${name}`, async ({ page }) => {
    const hits = await watch(page);
    await page.goto('/');
    expect(await page.evaluate(attempt, OTHER), 'com a política').toBe(false);
    await expect.poll(async () => (await violations(page)).length).toBeGreaterThan(0);
    for (const violation of await violations(page)) expect(violation.startsWith(directive), violation).toBe(true);
    expect(hits, 'nenhuma requisição externa saiu').toEqual([]);
    // Controle: sem a política, a mesma tentativa tem efeito.
    await rewrite(page, (html) => html.replace(POLICY, ''));
    await page.goto('/?controle');
    expect(await page.evaluate(attempt, OTHER), 'sem a política').toBe(true);
    expect(await violations(page)).toEqual([]);
  });
}

test('bloqueado: quadro e envio de formulário para outra origem', async ({ page }) => {
  const hits = await watch(page);
  const attempt = async () => {
    await page.evaluate((origin) => {
      document.body.append(Object.assign(document.createElement('iframe'), { name: 'quadro', src: `${origin}/a.html` }));
      const form = Object.assign(document.createElement('form'), { action: `${origin}/a.html`, method: 'get' });
      // Pelo botão, como uma pessoa: no Firefox, form.submit() bloqueado lança uma exceção.
      const button = form.appendChild(document.createElement('button'));
      document.body.append(form);
      button.click();
    }, OTHER);
  };
  await page.goto('/');
  const url = page.url();
  await attempt();
  await expect.poll(async () => (await violations(page)).map((v) => v.split(' ')[0]).sort()).toEqual(['form-action', 'frame-src']);
  await page.waitForTimeout(300);
  expect(page.url()).toBe(url);
  expect(hits).toEqual([]);
  await rewrite(page, (html) => html.replace(POLICY, ''));
  await page.goto('/?controle');
  await attempt();
  await expect(page).toHaveURL(new RegExp(`^${OTHER}/a\\.html`));
});

test.describe('hash desatualizado: o script não roda e o site continua utilizável', () => {
  test('script do <head>: layout sem JavaScript, com os links', async ({ page }) => {
    await watch(page);
    await rewrite(page, (html) => html.replace("setAttribute('data-js', '')", "setAttribute('data-js', 'x')"));
    await page.goto('/');
    expect(await violations(page)).toEqual([expect.stringMatching(/^script-src/)]);
    await expect(page.locator('html')).not.toHaveAttribute('data-js', /.*/);
    for (const link of await page.locator('#site-nav a').all()) await expect(link).toBeVisible();
    await expect(page.locator('h1')).toBeVisible();
  });

  test('script do header: volta ao layout sem JavaScript', async ({ page }) => {
    await watch(page);
    await rewrite(page, (html) => html.replace("</header><script>(function () {\n'use strict';", "</header><script>(function () {\n 'use strict';"));
    await page.goto('/');
    expect(await violations(page)).toEqual([expect.stringMatching(/^script-src/)]);
    await expect(page.locator('html')).not.toHaveAttribute('data-header-ready', /.*/);
    await expect(page.locator('html')).not.toHaveAttribute('data-js', /.*/);
    for (const link of await page.locator('#site-nav a').all()) await expect(link).toBeVisible();
  });

  test('script da chegada aos cases: o arquivo da aplicação ainda abre o case', async ({ page }) => {
    await watch(page);
    await rewrite(page, (html) => {
      const at = html.lastIndexOf('<script>(function () {');
      return `${html.slice(0, at)}<script> ${html.slice(at + 8)}`;
    });
    await page.goto('/#work-healthcare');
    expect(await violations(page)).toEqual([expect.stringMatching(/^script-src/)]);
    await expect(page.locator('#work-healthcare [data-case-details]')).toHaveAttribute('open', '');
  });
});
