// 10.5D: Projetos e cases (CONTENT_ARCHITECTURE 4 e 9.3; DESIGN.md 4 a 8; decisões da 10.5D:
// P3 opção A, A2, A3 e A4). Cards, expansão, conteúdo, imagens, ampliação, fragmentos e matriz.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import config from '../../playwright.config.mjs';
import { chipIcons, expectedTechIcon } from './tech-icons.mjs';

const ORIGIN = config.use.baseURL;
const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const W = { pt: json('../../src/i18n/pt-BR/work.json'), en: json('../../src/i18n/en-US/work.json') };
const TOKENS = json('../../docs/design/design-tokens.json');
const CASES = [
  { slug: 'real-estate', key: 're', proposal: false, images: ['arch', 'unit', 'app'] },
  { slug: 'healthcare', key: 'hc', proposal: false, images: ['arch', 'est', 'pro', 'lookup'] },
  { slug: 'analytics-assistant', key: 'aa', proposal: false, images: ['mockup'] },
  { slug: 'data-automation', key: 'da', proposal: true, images: ['arch'] },
];

async function open(page, { lang = 'pt', theme = 'dark', hash = '', requests } = {}) {
  const errors = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (requests) requests.push(url);
    return url.startsWith(ORIGIN) ? route.continue() : route.abort();
  });
  await page.addInitScript(([l, t]) => {
    localStorage.setItem('kr-lang', l);
    localStorage.setItem('kr-theme', t);
  }, [lang, theme]);
  await page.goto(`/${hash}`);
  await page.evaluate(() => document.fonts.ready);
  return errors;
}
const text = (loc) => loc.evaluate((el) => el.innerText.replace(/\s+/g, ' ').trim());
// Espera o fim da expansão animada: a transição de ::details-content não aparece em
// getAnimations(); espera-se a altura da página ficar estável por três quadros (até 2s).
const settle = (page) => page.evaluate(async () => {
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  let last = -1;
  let stable = 0;
  const t0 = performance.now();
  while (stable < 3 && performance.now() - t0 < 2000) {
    await frame();
    const h = document.documentElement.scrollHeight;
    stable = h === last ? stable + 1 : 0;
    last = h;
  }
});
const openAll = async (page) => {
  await page.evaluate(() => document.querySelectorAll('[data-case-details]').forEach((d) => { d.open = true; }));
  await settle(page);
};
const caseImages = (urls) => urls.filter((u) => u.includes('/images/cases/')).map((u) => u.replace(/^.*\/images\/cases\//, '')).sort();

test.describe('Projetos: seção e cards (10.5D.1)', () => {
  test('estrutura: section #work (03), quatro article com id estável, h3 fora do summary e details independentes', async ({ page }) => {
    const errors = await open(page);
    const s = await page.locator('#work').evaluate((el) => ({
      labelledby: el.getAttribute('aria-labelledby'),
      number: el.querySelector('.section__number').textContent,
      lastIsFrame: el.lastElementChild.classList.contains('focus-frame'),
      ids: [...el.querySelectorAll('article')].map((a) => a.id),
      h3OutsideSummary: [...el.querySelectorAll('article')].every((a) => a.querySelector('h3') && !a.querySelector('summary h3')),
      labelled: [...el.querySelectorAll('article')].every((a) => document.getElementById(a.getAttribute('aria-labelledby'))?.tagName === 'H3'),
      details: [...el.querySelectorAll('details')].map((d) => [d.hasAttribute('name'), d.open]),
    }));
    expect(s).toEqual({
      labelledby: 'work-title',
      number: '03',
      lastIsFrame: true,
      ids: CASES.map((c) => `work-${c.slug}`),
      h3OutsideSummary: true,
      labelled: true,
      details: CASES.map(() => [false, false]),
    });
    expect(errors).toEqual([]);
  });

  test('textos aprovados nos dois idiomas: introdução, nota, tipo, qualificador, nome e resumo (AC-C3)', async ({ page }) => {
    for (const lang of ['pt', 'en']) {
      await open(page, { lang });
      const t = W[lang];
      expect(await text(page.locator('#work h2'))).toBe(t['work.title']);
      expect(await text(page.locator('.work__intro'))).toBe(t['work.intro']);
      expect(await text(page.locator('.work__note'))).toBe(t['work.note']);
      for (const c of CASES) {
        const a = page.locator(`#work-${c.slug}`);
        // Rótulos em caixa alta só por CSS (type-label): o texto do DOM é o aprovado.
        expect(await a.locator(`.case__kind [data-l="${lang}"]`).textContent()).toBe(t[c.proposal ? 'case.type.proposal' : 'case.type.impl']);
        expect(await a.locator(`.case__qualifier [data-l="${lang}"]`).textContent()).toBe(t[`${c.key}.type.qualifier`]);
        expect(await text(a.locator('h3'))).toBe(t[`${c.key}.name`]);
        expect(await text(a.locator('.case__summary-text'))).toBe(t[`${c.key}.summary`]);
        // Nome acessível do summary com o nome do case (único entre os quatro).
        const name = t['a11y.case_toggle'].replace('{caseName}', t[`${c.key}.name`]);
        await expect(a.getByRole('group').first()).toBeAttached();
        await expect(a.locator('summary')).toHaveAccessibleName(name);
      }
      await page.unrouteAll({ behavior: 'ignoreErrors' });
    }
    // Só Data Automation é proposta.
    expect(await page.locator('#work .case__kind [data-l="en"]').evaluateAll((els) => els.map((e) => e.textContent))).toEqual(['Implementation', 'Implementation', 'Implementation', 'Architecture proposal']);
  });

  test('1440: grade de dois pares, 28px entre cartões, chanfro de 16px, ícone de 160px à direita', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const m = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('.case')].map((c) => c.getBoundingClientRect());
      const icon = document.querySelector('.case__icon').getBoundingClientRect();
      const text = document.querySelector('.case__text').getBoundingClientRect();
      const surface = getComputedStyle(document.querySelector('.case__surface'));
      return {
        widths: cards.map((r) => Math.round(r.width)),
        gapX: Math.round(cards[1].left - cards[0].right),
        gapY: Math.round(cards[2].top - cards[0].bottom),
        sameRow: Math.round(cards[0].top) === Math.round(cards[1].top) && Math.round(cards[0].height) === Math.round(cards[1].height),
        iconWidth: Math.round(icon.width),
        iconRight: icon.left > text.right,
        clip: getComputedStyle(document.querySelector('.case')).clipPath,
        padding: surface.padding,
        border: getComputedStyle(document.querySelector('.case')).backgroundColor,
      };
    });
    expect(m.widths).toEqual([626, 626, 626, 626]);
    expect([m.gapX, m.gapY]).toEqual([28, 28]);
    expect(m.sameRow).toBe(true);
    expect(m.iconWidth).toBe(160);
    expect(m.iconRight).toBe(true);
    expect(m.clip).toContain('calc(100% - 16px)');
    expect(m.padding).toBe('30px 32px 8px');
    expect(m.border).toBe('rgb(42, 55, 69)');
  });

  test('1024: ícone de 104px acima do texto e 20px entre cartões; 760 e 390: coluna única, ícone de 84px à direita', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await open(page);
    const at = () => page.evaluate(() => {
      const cards = [...document.querySelectorAll('.case')].map((c) => c.getBoundingClientRect());
      const icon = document.querySelector('.case__icon').getBoundingClientRect();
      const text = document.querySelector('.case__text').getBoundingClientRect();
      return {
        cols: new Set(cards.map((r) => Math.round(r.left))).size,
        gap: Math.round(cards[1].left - cards[0].right),
        iconWidth: Math.round(icon.width),
        above: icon.bottom <= text.top,
        right: icon.left >= text.right,
        padding: getComputedStyle(document.querySelector('.case__surface')).padding,
      };
    });
    expect(await at()).toEqual({ cols: 2, gap: 20, iconWidth: 104, above: true, right: false, padding: '30px 32px 8px' });
    for (const width of [760, 390]) {
      await page.setViewportSize({ width, height: 844 });
      const m = await at();
      expect(m.cols).toBe(1);
      expect(m.iconWidth).toBe(84);
      expect(m.right).toBe(true);
      expect(m.padding).toBe('22px 20px 6px');
    }
    await page.setViewportSize({ width: 761, height: 844 });
    expect((await at()).cols).toBe(2);
  });

  test('hover, foco e aberto: borda accent a 55% e barra superior; summary com alvo de 48px e anel interno', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const card = page.locator('#work-healthcare');
    const state = () => card.evaluate((el) => ({
      border: getComputedStyle(el).backgroundColor,
      bar: getComputedStyle(el.querySelector('.case__bar')).transform,
    }));
    // Em repouso, depois de qualquer transição em curso (o WebKit chegou a ler 0,000004; 10.5I.2).
    await expect.poll(async () => (await state()).bar).toBe('matrix(0, 0, 0, 1, 0, 0)');
    await card.locator('summary').focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect.poll(async () => (await state()).bar).toBe('matrix(1, 0, 0, 1, 0, 0)');
    expect((await state()).border).toMatch(/color\(srgb 0 0\.666667 0\.988235 \/ 0\.55\)|rgba\(0, 170, 252, 0\.55\)/);
    const s = await card.locator('summary').evaluate((el) => ({ h: el.getBoundingClientRect().height, o: getComputedStyle(el).outlineOffset, w: getComputedStyle(el).outlineWidth }));
    expect(s).toEqual({ h: 48, o: '-2px', w: '2px' });
  });
});

test.describe('expansão e conteúdo dos cases (10.5D.2)', () => {
  test('abrir um case não fecha outro; o par com um aberto vira coluna única e o outro par continua em duas (AC-C9)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('#work-real-estate summary').click();
    await page.locator('#work-healthcare summary').click();
    const m = () => page.evaluate(() => ({
      open: [...document.querySelectorAll('[data-case-details]')].map((d) => d.open),
      pairs: [...document.querySelectorAll('.cases__pair')].map((p) => getComputedStyle(p).gridTemplateColumns.split(' ').length),
      order: [...document.querySelectorAll('.case')].map((c) => Math.round(c.getBoundingClientRect().top)),
    }));
    const r = await m();
    expect(r.open).toEqual([true, true, false, false]);
    expect(r.pairs).toEqual([1, 2]);
    expect(r.order[0]).toBeLessThan(r.order[1]);
    await page.locator('#work-real-estate summary').click();
    expect((await m()).open).toEqual([false, true, false, false]);
    // Só um case do par aberto: o par continua em coluna única, na ordem do DOM e sem lacunas.
    // Medido depois das animações finitas (a revelação do segundo case ainda podia estar no meio
    // dos 14px; 2 em 20 no Firefox, também na versão anterior; 10.5I.2).
    await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
    const g = await page.evaluate(() => {
      const [a, b] = [...document.querySelectorAll('.cases__pair')[0].children].map((c) => c.getBoundingClientRect());
      return { sameWidth: Math.round(a.width) === Math.round(b.width), gap: Math.round(b.top - a.bottom) };
    });
    expect(g).toEqual({ sameWidth: true, gap: 28 });
  });

  test('conteúdo completo na ordem do contrato, com textos aprovados (AC-C2, AC-C5, AC-C6, AC-C7)', async ({ page }) => {
    for (const lang of ['pt', 'en']) {
      await open(page, { lang });
      await openAll(page);
      const t = W[lang];
      for (const c of CASES) {
        const a = page.locator(`#work-${c.slug}`);
        const labels = await a.locator('.case-block__label').evaluateAll((els) => els.map((e) => e.innerText.trim()));
        const expected = [
          'case.context',
          c.proposal ? 'case.goal.proposal' : 'case.goal',
          'case.contrib',
          c.proposal ? 'case.solution.proposal' : 'case.solution',
          ...(c.key === 'aa' ? ['case.decision'] : []),
          'case.images',
          'case.tech',
        ].map((k) => t[k].toUpperCase());
        expect(labels.map((l) => l.toUpperCase())).toEqual(expected);
        const body = await text(a.locator('.case__body'));
        const keys = Object.keys(t).filter((k) => k.startsWith(`${c.key}.`) && !/\.(name|type\.qualifier|summary|link\.url|tech)$/.test(k));
        for (const k of keys) expect(body, k).toContain(t[k]);
        expect(await a.locator('.case__link').getAttribute('href')).toBe(t[`${c.key}.link.url`]);
        // Texto visível aprovado; nome acessível com o nome do case (10.5D.R1).
        expect(await text(a.locator('.case__link > span[aria-hidden="true"]'))).toBe(t['case.link']);
        await expect(a.locator('.case__link')).toHaveAccessibleName(`${t['case.link']}: ${t[`${c.key}.name`]}`);
      }
      const da = await page.locator('#work-data-automation .case-chip').evaluateAll((els) => els.map((e) => e.innerText.trim()));
      expect(da).toEqual(['Orchest']);
      // Analytics Assistant: tecnologias como frase, sem etiquetas (CONTENT_ARCHITECTURE 4.4).
      expect(await page.locator('#work-analytics-assistant .case-chip').count()).toBe(0);
      expect(await text(page.locator('#work-analytics-assistant .case__body'))).toContain(t['aa.tech']);
      // Grupos de contribuição: nomes e quantidades por case (individual, orientação, coletiva).
      const groups = await page.locator('.case-contrib__title').evaluateAll((els) => els.map((e) => e.innerText.trim()));
      expect(groups).toEqual([
        t['case.contrib.individual'], t['case.contrib.guided'], t['case.contrib.shared'],
        t['case.contrib.individual'], t['case.contrib.shared'],
        t['case.contrib.individual'], t['case.contrib.collective'],
        t['case.contrib.individual'], t['case.contrib.collective'],
      ]);
      await page.unrouteAll({ behavior: 'ignoreErrors' });
    }
  });

  test('tecnologias: etiquetas na ordem aprovada, todas com o ícone genérico do inventário (10.5E.R1)', async ({ page }) => {
    await open(page);
    await openAll(page);
    for (const k of ['re', 'hc', 'da']) {
      const slug = CASES.find((c) => c.key === k).slug;
      const chips = await chipIcons(page.locator(`#work-${slug} .case-chip`));
      expect(chips.map((c) => c.label).join(', '), k).toBe(W.pt[`${k}.tech`]);
      for (const c of chips) {
        expect(c.svgs, c.label).toBe(1);
        expect(c.cls, c.label).toBe(expectedTechIcon(c.label));
        expect([c.w, c.h, c.stroke, c.sw, c.nonScaling, c.hidden, c.fill], c.label).toEqual([14, 14, 'currentColor', '1.5', true, 'true', 'none']);
        expect(c.color, c.label).toBe(c.textColor);
      }
      expect(new Set(chips.map((c) => c.chipH)).size, k).toBe(1);
    }
    // Analytics Assistant: tecnologias em frase, sem etiquetas.
    expect(await page.locator('#work-analytics-assistant .case-chip').count()).toBe(0);
  });

  test('sem JavaScript: os cases abrem e fecham, e nenhum controle inoperante aparece (ampliar, recolher)', async ({ browser }) => {
    // 390px: a regra da dica das telas ampliadas (case-value até 619px) está ativa.
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto('/');
    const summary = page.locator('#work-analytics-assistant summary');
    await summary.click();
    await expect(page.locator('#work-analytics-assistant details')).toHaveAttribute('open', '');
    await expect(page.locator('#work-analytics-assistant .case__body')).toBeVisible();
    expect(await page.locator('#work button').evaluateAll((els) => els.filter((e) => e.checkVisibility()).length)).toBe(0);
    await expect(page.locator('#work-analytics-assistant .case__collapse-row')).toBeHidden();
    // Sem ampliação, nenhuma dica de tela aparece.
    expect(await page.locator('#work .case-figure--screen .case-figure__hint').evaluateAll((els) => els.filter((e) => e.checkVisibility()).length)).toBe(0);
    await summary.press('Enter');
    await expect(page.locator('#work-analytics-assistant details')).not.toHaveAttribute('open', '');
    await context.close();
  });

  test('recolher detalhes (A4): ao final dos quatro cases; fecha e devolve o foco ao summary, à vista', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await openAll(page);
    for (const c of CASES) {
      const button = page.locator(`#work-${c.slug} [data-case-collapse]`);
      await expect(button).toHaveAccessibleName(`${W.pt['case.collapse']}: ${W.pt[`${c.key}.name`]}`);
    }
    const button = page.locator('#work-healthcare [data-case-collapse]');
    await button.scrollIntoViewIfNeeded();
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#work-healthcare details')).not.toHaveAttribute('open', '');
    await expect(page.locator('#work-healthcare summary')).toBeFocused();
    await expect(page.locator('#work-healthcare summary')).toBeInViewport();
    // A URL não muda ao abrir ou fechar à mão (P3, opção A).
    await page.locator('#work-healthcare summary').click();
    expect(await page.evaluate(() => location.hash)).toBe('');
  });

  test('estado preservado ao trocar idioma e tema: cases abertos e imagem ampliada continuam', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('#work-analytics-assistant summary').click();
    await page.locator('#work-analytics-assistant [data-figure-zoom]').click();
    await page.evaluate(() => { window.__case = document.getElementById('work-analytics-assistant'); });
    await page.locator('[data-lang-option="en"]').click();
    await page.locator('[data-theme-toggle]').click();
    const s = await page.evaluate(() => ({
      same: window.__case === document.getElementById('work-analytics-assistant'),
      open: document.querySelector('#work-analytics-assistant details').open,
      zoomed: document.querySelector('#work-analytics-assistant [data-case-figure]').classList.contains('is-zoomed'),
      lang: document.documentElement.dataset.lang,
      theme: document.documentElement.dataset.theme,
    }));
    expect(s).toEqual({ same: true, open: true, zoomed: true, lang: 'en', theme: 'light' });
    await expect(page.locator('#work-analytics-assistant [data-figure-zoom]')).toHaveAccessibleName(W.en['img.zoom.close']);
  });
});

test.describe('imagens e ampliação (10.5D.3)', () => {
  test('carrega só as imagens do idioma ativo e só dos cases abertos (requisições de rede)', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const requests = [];
    await open(page, { requests });
    await page.evaluate(() => window.scrollTo(0, document.getElementById('work').offsetTop));
    await page.waitForLoadState('networkidle');
    expect(caseImages(requests)).toEqual([]);
    await page.locator('#work-analytics-assistant summary').click();
    // O Firefox só pede a imagem preguiçosa mais perto da tela que os outros.
    if (browserName === 'firefox') await page.locator('#work-analytics-assistant img[data-l="pt"]').scrollIntoViewIfNeeded();
    await expect.poll(() => caseImages(requests)).toEqual(['analytics-assistant/chart-responses-mockup-conceptual.pt-br.webp']);
    await openAll(page);
    for (const img of await page.locator('#work img[data-l="pt"]:not([data-theme-only="light"])').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
    }
    const pt = caseImages(requests);
    expect(pt).toHaveLength(9);
    expect(pt.every((u) => u.includes('.pt-br.'))).toBe(true);
    // Trocar para EN baixa só as variantes EN das imagens que entram na tela.
    await page.locator('[data-lang-option="en"]').click();
    for (const img of await page.locator('#work img[data-l="en"]:not([data-theme-only="light"])').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
    }
    const all = caseImages(requests);
    expect(all.filter((u) => u.includes('.en-us.'))).toHaveLength(9);
    expect(new Set(all).size).toBe(18);
  });

  test('EN no carregamento: nenhuma imagem PT é pedida', async ({ page }) => {
    const requests = [];
    await open(page, { lang: 'en', requests });
    await openAll(page);
    for (const img of await page.locator('#work img[data-l="en"]:not([data-theme-only="light"])').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
    }
    const urls = caseImages(requests);
    expect(urls).toHaveLength(9);
    expect(urls.some((u) => u.includes('.pt-br.'))).toBe(false);
  });

  test('figuras: tipo, legenda e alt aprovados por idioma, dimensões declaradas e carregamento preguiçoso (AC-C8)', async ({ page }) => {
    await open(page);
    for (const c of CASES) {
      for (const id of c.images) {
        const base = `img.${c.key}.${id}`;
        const fig = page.locator(`#fig-${c.key}-${id}`).locator('xpath=..');
        for (const lang of ['pt', 'en']) {
          const themes = await fig.locator(`img[data-l="${lang}"]`).evaluateAll((els) => els.map((e) => e.dataset.themeOnly ?? null));
          expect(themes).toEqual(id === 'arch' ? ['dark', 'light'] : [null]);
          for (const theme of themes) {
            const img = fig.locator(`img[data-l="${lang}"]${theme ? `[data-theme-only="${theme}"]` : ''}`);
            expect(await img.getAttribute('alt')).toBe(W[lang][`${base}.alt`]);
            expect(await img.getAttribute('loading')).toBe('lazy');
            expect(Number(await img.getAttribute('width'))).toBeGreaterThan(0);
            expect(Number(await img.getAttribute('height'))).toBeGreaterThan(0);
            expect(await img.getAttribute('src')).toMatch(new RegExp(`\\.${lang === 'pt' ? 'pt-br' : 'en-us'}${theme === 'light' ? '\\.light' : ''}\\.(svg|webp)$`));
          }
        }
        for (const lang of ['pt', 'en']) {
          expect(await fig.locator(`.case-figure__type [data-l="${lang}"]`).textContent()).toBe(W[lang][`${base}.type`]);
          expect(await fig.locator(`.case-figure__legend [data-l="${lang}"]`).textContent()).toBe(W[lang][`${base}.caption`]);
        }
      }
    }
    // Nove figuras em dois idiomas; os três diagramas, também em dois temas (HV.R3).
    expect(await page.locator('#work img').count()).toBe(24);
  });

  test('larguras a 1440: diagrama de abertura até 900px, figura única até 820px, moldura com 10px; fundo do tema nos diagramas e escuro nas telas', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const theme of ['dark', 'light']) {
      await open(page, { theme });
      await openAll(page);
      const m = await page.evaluate(() => {
        const w = (sel) => Math.round(document.querySelector(sel).getBoundingClientRect().width);
        const frame = getComputedStyle(document.querySelector('#fig-re-arch'));
        return { lead: w('#fig-re-arch'), single: w('#fig-aa-mockup'), da: w('#fig-da-arch'), padding: frame.padding, bg: frame.backgroundColor, screen: getComputedStyle(document.querySelector('#fig-aa-mockup')).backgroundColor, radius: frame.borderRadius };
      });
      expect(m).toEqual({ lead: 900, single: 820, da: 820, padding: '10px', bg: theme === 'light' ? 'rgb(246, 247, 245)' : 'rgb(11, 15, 20)', screen: 'rgb(11, 15, 20)', radius: '8px' });
      await page.unrouteAll({ behavior: 'ignoreErrors' });
    }
  });

  test('regras do DESIGN.md: listas em bodyCompact e botão de ampliar com o fundo zoomBg, nos dois temas (10.5I.4)', async ({ page }) => {
    const { $value, lineHeight, weight } = TOKENS.font.size.bodyCompact;
    const compact = [parseFloat($value) * 16, lineHeight, weight].join('/');
    for (const theme of ['dark', 'light']) {
      await open(page, { theme });
      await openAll(page);
      const r = await page.evaluate((bg) => {
        const probe = document.body.appendChild(document.createElement('i'));
        probe.style.backgroundColor = bg;
        const expected = getComputedStyle(probe).backgroundColor;
        probe.remove();
        const lists = [...document.querySelectorAll('.slash-list > li')];
        return {
          expected,
          zoom: [...new Set([...document.querySelectorAll('.case-figure__zoom')].map((b) => getComputedStyle(b).backgroundColor))],
          work: lists.filter((li) => li.closest('#work')).length,
          lists: [...new Set(lists.map((li) => {
            const s = getComputedStyle(li);
            return [parseFloat(s.fontSize), Math.round((parseFloat(s.lineHeight) / parseFloat(s.fontSize)) * 100) / 100, s.fontWeight].join('/');
          }))],
        };
      }, TOKENS.color[theme].zoomBg.$value);
      expect(r.zoom, theme).toEqual([r.expected]);
      expect(r.work, theme).toBeGreaterThan(20);
      expect(r.lists, theme).toEqual([compact]);
    }
  });

  test('diagramas: região rolável focável com nome; dica de rolagem só quando há rolagem (A2)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await openAll(page);
    const frame = page.locator('#fig-hc-arch');
    await expect(frame).toHaveAttribute('role', 'region');
    await expect(frame).toHaveAttribute('tabindex', '0');
    // Tipo e título do case (10.5I.2.R1).
    await expect(frame).toHaveAccessibleName(`${W.pt['img.hc.arch.type']} ${W.pt['hc.name']}`);
    const m = await frame.evaluate((el) => ({ scroll: el.scrollWidth > el.clientWidth, page: document.documentElement.scrollWidth <= window.innerWidth }));
    expect(m).toEqual({ scroll: true, page: true });
    const hint = page.locator('#work-healthcare .case-figure--diagram .case-figure__hint');
    await expect(hint).toBeVisible();
    expect(await text(hint)).toBe(W.pt['img.scroll.hint']);
    // Teclado: a seta rola a moldura focada.
    await frame.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => frame.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    // A 1440 a moldura comporta o diagrama: sem rolagem e sem dica.
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(hint).toBeHidden();
    expect(await frame.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(false);
    // Telas reduzidas não rolam nem mostram dica.
    expect(await page.locator('#work .case-figure--screen .case-figure__hint').evaluateAll((els) => els.filter((e) => e.checkVisibility()).length)).toBe(0);
    // Telas não são focáveis enquanto reduzidas.
    expect(await page.locator('#fig-hc-est').getAttribute('tabindex')).toBeNull();
  });

  test('ampliação por teclado: Enter amplia e mostra "Reduzir imagem" (A3); Esc reduz e o foco fica no botão', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('#work-real-estate summary').click();
    const fig = page.locator('#fig-re-unit').locator('xpath=..');
    const button = fig.locator('[data-figure-zoom]');
    await expect(button).toHaveAccessibleName(W.pt['img.zoom']);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveAttribute('aria-controls', 'fig-re-unit');
    const box = await button.boundingBox();
    expect([Math.round(box.width), Math.round(box.height)]).toEqual([44, 44]);
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(button.locator('.case-figure__zoom-label--out [data-l="pt"]')).toBeVisible();
    expect(await text(button)).toBe(W.pt['img.zoom.close']);
    await expect(button).toHaveAccessibleName(W.pt['img.zoom.close']);
    // Ampliada: a tela ocupa a largura do conteúdo do case; a moldura vira região focável.
    const w = await page.evaluate(() => [document.querySelector('#fig-re-unit').getBoundingClientRect().width, document.querySelector('#work-real-estate .case-images').getBoundingClientRect().width].map(Math.round));
    expect(w[0]).toBe(w[1]);
    await expect(page.locator('#fig-re-unit')).toHaveAttribute('role', 'region');
    await expect(fig).toBeInViewport();
    // Esc a partir da moldura: reduz e o foco volta ao botão.
    await page.locator('#fig-re-unit').focus();
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
    expect(await page.locator('#fig-re-unit').getAttribute('role')).toBeNull();
    // Diagrama ampliado: 1100px dentro da moldura, com rolagem só nela.
    const diagram = page.locator('#fig-re-arch').locator('xpath=..');
    await diagram.locator('[data-figure-zoom]').click();
    const d = await page.evaluate(() => ({
      img: Math.round(document.querySelector('#fig-re-arch img[data-l="pt"][data-theme-only="dark"]').getBoundingClientRect().width),
      page: document.documentElement.scrollWidth <= window.innerWidth,
    }));
    expect(d).toEqual({ img: 1100, page: true });
    await diagram.locator('[data-figure-zoom]').press('Escape');
    await expect(diagram.locator('[data-figure-zoom]')).toHaveAttribute('aria-expanded', 'false');
  });

  test('390: tela ampliada a 200% da moldura, com rolagem só na moldura', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.locator('#work-analytics-assistant summary').click();
    await page.locator('#work-analytics-assistant [data-figure-zoom]').click();
    const m = await page.evaluate(() => {
      const frame = document.querySelector('#fig-aa-mockup');
      const img = frame.querySelector('img[data-l="pt"]');
      const inner = frame.clientWidth - 20;
      return { ratio: Math.round((img.getBoundingClientRect().width / inner) * 100), scroll: frame.scrollWidth > frame.clientWidth, page: document.documentElement.scrollWidth <= innerWidth };
    });
    expect(m).toEqual({ ratio: 200, scroll: true, page: true });
    // Dica contextual nas telas ampliadas que transbordam (10.5D.R1), com o padrão do A2.
    const hint = page.locator('#work-analytics-assistant .case-figure__hint');
    await expect(hint).toBeVisible();
    expect(await text(hint)).toBe(W.pt['img.scroll.hint.image']);
    await expect(hint.locator('svg.lucide')).toHaveAttribute('aria-hidden', 'true');
    await page.locator('#work-analytics-assistant [data-figure-zoom]').click();
    await expect(hint).toBeHidden();
  });

  test('diagramas acompanham o tema: só a variante em uso aparece e é baixada, sem mudar dimensões nem ampliação (HV.R3)', async ({ page, browser }) => {
    const requests = [];
    page.on('request', (r) => { if (r.url().endsWith('.svg') && r.url().includes('/images/cases/')) requests.push(r.url().split('/cases/')[1]); });
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await openAll(page);
    const names = ['re', 'hc', 'da'];
    const shown = async (target = page) => {
      const out = [];
      for (const key of names) {
        const frame = target.locator(`#fig-${key}-arch`);
        await frame.scrollIntoViewIfNeeded();
        const visible = () => frame.locator('img').evaluateAll((els) => els.filter((e) => e.checkVisibility()).map((e) => ({ src: e.getAttribute('src').split('/cases/')[1], ok: e.complete && e.naturalWidth === 1200, w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height), alt: e.alt })));
        await expect.poll(async () => (await visible()).map((v) => v.ok)).toEqual([true]);
        out.push((await visible())[0]);
      }
      return out;
    };
    const dark = await shown();
    expect(requests.length).toBe(3);
    expect(requests.some((u) => u.includes('.light.'))).toBe(false);
    await page.locator('#fig-da-arch').locator('xpath=..').locator('[data-figure-zoom]').click();
    const zoomed = (await shown())[2];
    await page.locator('[data-theme-toggle]').click();
    const light = await shown();
    expect(light[2]).toEqual({ ...zoomed, src: zoomed.src.replace('.svg', '.light.svg') });
    await page.locator('#fig-da-arch').locator('xpath=..').locator('[data-figure-zoom]').click();
    expect(await shown()).toEqual(dark.map((d) => ({ ...d, src: d.src.replace('.svg', '.light.svg') })));
    await page.locator('[data-lang-option="en"]').click();
    expect((await shown()).every((d) => d.src.endsWith('.en-us.light.svg'))).toBe(true);
    expect(new Set(requests).size).toBe(9);
    // Visita nova com o claro salvo: a escura nunca é pedida. Contexto próprio, porque o WebKit repõe do
    // cache, ao recarregar, as imagens já usadas na página.
    const context = await browser.newContext({ baseURL: new URL(page.url()).origin, viewport: { width: 1440, height: 900 } });
    const fresh = await context.newPage();
    const asked = [];
    fresh.on('request', (r) => { if (r.url().endsWith('.svg') && r.url().includes('/images/cases/')) asked.push(r.url()); });
    await open(fresh, { theme: 'light' });
    await openAll(fresh);
    await shown(fresh);
    expect(asked.length).toBe(3);
    expect(asked.every((u) => u.includes('.light.'))).toBe(true);
    await context.close();
  });

  test('ampliar sempre aumenta: nas nove imagens, de 320 a 1920px (T-04, HV.R4)', async ({ page }) => {
    await open(page);
    await openAll(page);
    const small = [];
    for (const width of [320, 390, 768, 960, 1000, 1010, 1024, 1100, 1180, 1240, 1280, 1366, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      small.push(...await page.evaluate((w) => {
        const out = [];
        for (const fig of document.querySelectorAll('[data-case-figure]')) {
          const img = [...fig.querySelectorAll('img')].find((e) => e.checkVisibility());
          const button = fig.querySelector('[data-figure-zoom]');
          const before = img.getBoundingClientRect().width;
          button.click();
          const gain = img.getBoundingClientRect().width / before;
          const frame = fig.querySelector('[data-figure-frame]');
          const hint = fig.querySelector('.case-figure__hint').checkVisibility();
          const scrolls = frame.scrollWidth > frame.clientWidth;
          if (gain < 1.08) out.push(`${w} ${frame.id}: ${gain.toFixed(2)}`);
          if (scrolls !== hint) out.push(`${w} ${frame.id}: rolagem ${scrolls}, dica ${hint}`);
          if (document.documentElement.scrollWidth > document.documentElement.clientWidth) out.push(`${w} ${frame.id}: a página transborda`);
          button.click();
          if (Math.abs(img.getBoundingClientRect().width - before) > 0.5) out.push(`${w} ${frame.id}: não voltou`);
        }
        return out;
      }, width));
    }
    expect(small).toEqual([]);
  });

  test('dica das telas ampliadas: em EN, e ausente quando a tela ampliada cabe na moldura', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, { lang: 'en' });
    await page.locator('#work-real-estate summary').click();
    const fig = page.locator('#fig-re-unit').locator('xpath=..');
    await fig.locator('[data-figure-zoom]').click();
    const hint = fig.locator('.case-figure__hint');
    await expect(hint).toBeVisible();
    expect(await text(hint)).toBe(W.en['img.scroll.hint.image']);
    expect(await page.locator('#fig-re-unit').evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    // A 1440 a tela ampliada ocupa a largura do conteúdo sem transbordar: sem dica.
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(hint).toBeHidden();
    expect(await page.locator('#fig-re-unit').evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(false);
  });
});

test.describe('fragmentos e links (10.5D.4)', () => {
  test('carga direta em #work-<slug>: o case abre sob o header e o foco não é movido', async ({ browser }) => {
    for (const c of CASES) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      const errors = await open(page, { hash: `#work-${c.slug}` });
      await expect(page.locator(`#work-${c.slug} details`)).toHaveAttribute('open', '');
      await expect.poll(() => page.locator(`#work-${c.slug}`).evaluate((el) => Math.round(el.getBoundingClientRect().top)), { message: c.slug }).toBe(80);
      expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
      expect(errors).toEqual([]);
      await context.close();
    }
  });

  test('mudança de fragmento com a página aberta (hashchange) abre o case; voltar no histórico não fecha', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.evaluate(() => { location.hash = '#work-data-automation'; });
    await expect(page.locator('#work-data-automation details')).toHaveAttribute('open', '');
    await expect.poll(() => page.locator('#work-data-automation').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(80);
    await page.evaluate(() => { location.hash = '#fig-hc-arch'; });
    await expect(page.locator('#work-healthcare details')).toHaveAttribute('open', '');
    await expect.poll(() => page.locator('#fig-hc-arch').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(80);
    await page.goBack();
    await expect(page.locator('#work-data-automation details')).toHaveAttribute('open', '');
  });

  test('link para o fragmento já na URL: reabre o case fechado, rola e o Tab seguinte vai ao summary', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, { hash: '#work-healthcare' });
    await expect(page.locator('#work-healthcare details')).toHaveAttribute('open', '');
    await page.locator('#work-healthcare summary').click();
    await expect(page.locator('#work-healthcare details')).not.toHaveAttribute('open', '');
    expect(await page.evaluate(() => location.hash)).toBe('#work-healthcare');
    const link = page.locator('.tl-links a[href="#work-healthcare"]');
    await link.focus();
    await link.press('Enter');
    await expect(page.locator('#work-healthcare details')).toHaveAttribute('open', '');
    await expect.poll(() => page.locator('#work-healthcare').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(80);
    await page.keyboard.press('Tab');
    await expect(page.locator('#work-healthcare summary')).toBeFocused();
  });

  test('anel de foco dos controles rentes às laterais cabe no recorte do conteúdo expandido', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await openAll(page);
    for (const sel of ['#work-healthcare .case__link', '#fig-hc-arch', '#work-healthcare .case-figure__zoom']) {
      const r = await page.locator(sel).first().evaluate((el) => {
        // 10.5I.2: ::details-content recorta só na vertical (a folga de 6px da 10.5D ficava dentro
        // do recorte e não evitava o corte). Dos lados, o limite é o recorte do próprio cartão
        // (clip-path do .case); o anel ocupa 3px de afastamento mais 2px de traço. A parte do anel
        // de fato desenhada é medida nos pixels em accessibility.spec.mjs.
        const content = getComputedStyle(el.closest('details'), '::details-content');
        const card = el.closest('.case').getBoundingClientRect();
        const b = el.getBoundingClientRect();
        return { clipsSides: content.overflowX !== 'visible', fitsLeft: b.left - 5 >= card.left - 0.5, fitsRight: b.right + 5 <= card.right + 0.5 };
      });
      expect(r, sel).toEqual({ clipsSides: false, fitsLeft: true, fitsRight: true });
    }
  });

  test('menu e hero: "Projetos" leva à seção e "Ver projetos" também', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('.site-nav__link[href="#work"]').click();
    await expect.poll(() => page.locator('#work').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(80);
    await expect(page.locator('.site-nav__link[aria-current]')).toHaveAttribute('href', '#work');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('.hero a[href="#work"]').click();
    await expect.poll(() => page.locator('#work').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(80);
  });
});

const VIEWPORTS = [[320, 720], [390, 844], [430, 932], [760, 1024], [761, 1024], [768, 1024], [860, 1024], [861, 1024], [1024, 768], [1279, 900], [1440, 900], [1920, 1080]];

test.describe('integração (10.5D.5)', () => {
  test('matriz: 12 larguras, 2 temas e 2 idiomas, fechados e com os quatro abertos e ampliados: rolagem horizontal só nas molduras', async ({ browser }) => {
    test.setTimeout(240_000);
    const failures = [];
    for (const theme of ['dark', 'light']) {
      for (const lang of ['pt', 'en']) {
        const context = await browser.newContext({ reducedMotion: 'reduce' });
        const page = await context.newPage();
        await open(page, { lang, theme });
        for (const [width, height] of VIEWPORTS) {
          await page.setViewportSize({ width, height });
          for (const state of ['closed', 'open', 'zoomed']) {
            if (state === 'closed') await page.evaluate(() => document.querySelectorAll('[data-case-details]').forEach((d) => { d.open = false; }));
            if (state === 'open') await openAll(page);
            if (state === 'zoomed') {
              await page.evaluate(() => document.querySelectorAll('[data-figure-zoom]').forEach((b) => b.click()));
            }
            await settle(page);
            const r = await page.evaluate(() => {
              const vw = document.documentElement.clientWidth;
              const frames = [...document.querySelectorAll('[data-figure-frame]')];
              // Descendentes de .sr-only ficam recortados (1px) e não transbordam de fato.
              const outside = [...document.querySelectorAll('#work *')].filter((el) => {
                if (!el.checkVisibility() || el.closest('.sr-only') || frames.some((f) => f.contains(el) && f !== el)) return false;
                const b = el.getBoundingClientRect();
                return b.width > 0 && (b.right > vw + 0.5 || b.left < -0.5);
              }).map((el) => el.className.baseVal ?? el.className);
              const pairs = [...document.querySelectorAll('.cases__pair')].map((p) => getComputedStyle(p).gridTemplateColumns.split(' ').length);
              return { overflow: document.documentElement.scrollWidth > vw, outside: outside.slice(0, 3), pairs };
            });
            const tag = `${theme}/${lang}/${width}/${state}`;
            if (r.overflow) failures.push(`${tag}: rolagem horizontal da página`);
            if (r.outside.length) failures.push(`${tag}: fora da janela ${r.outside.join(', ')}`);
            const want = width > 760 && state === 'closed' ? 2 : 1;
            if (r.pairs.some((n) => n !== want)) failures.push(`${tag}: colunas ${r.pairs}`);
          }
          await page.evaluate(() => document.querySelectorAll('[data-case-figure].is-zoomed [data-figure-zoom]').forEach((b) => b.click()));
        }
        await context.close();
      }
    }
    expect(failures).toEqual([]);
  });

  test('acessibilidade: árvore dos cases em EN, ids únicos e referências aria válidas', async ({ page }) => {
    await open(page, { lang: 'en' });
    await openAll(page);
    const tree = await page.locator('#work-data-automation').ariaSnapshot();
    expect(tree).toContain('heading "Data Automation Architecture" [level=3]');
    expect(tree).toContain(`- group`);
    // Sem o bloco Limite (HV.R2), o case segue identificado como proposta.
    expect(tree).toContain(W.en['case.type.proposal']);
    expect(tree).toContain(W.en['case.solution.proposal']);
    expect(await page.locator('#work-data-automation').innerText()).not.toMatch(/\blimit\b|not a production/i);
    expect(tree).toContain(`region "${W.en['img.da.arch.type']} Data Automation Architecture"`);
    expect(tree).toContain(`button "${W.en['case.collapse']}: Data Automation Architecture"`);
    const refs = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
      const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
      const broken = [...document.querySelectorAll('[aria-labelledby], [aria-controls]')].flatMap((el) =>
        ['aria-labelledby', 'aria-controls'].flatMap((a) => (el.getAttribute(a) ?? '').split(' ').filter(Boolean).filter((id) => !document.getElementById(id))));
      return { dup, broken };
    });
    expect(refs).toEqual({ dup: [], broken: [] });
    // Ícones dos cards decorativos.
    expect(await page.locator('.case-icon').evaluateAll((els) => els.every((e) => e.getAttribute('aria-hidden') === 'true'))).toBe(true);
  });

  test('ordem de foco num case aberto: summary, regiões dos diagramas, botões de ampliar, link e recolher', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('#work-data-automation summary').click();
    await settle(page);
    await page.locator('#work-data-automation summary').focus();
    const order = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => document.activeElement.className.split(' ')[0]));
    }
    expect(order).toEqual(['case-figure__frame', 'case-figure__zoom', 'btn', 'case__collapse']);
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#work-data-automation .case__link')).toBeFocused();
    await expect(page.locator('#work-data-automation .case__link')).toHaveCSS('outline-style', 'solid');
  });
});
