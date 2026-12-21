// 10.5E: Competências técnicas (CONTENT_ARCHITECTURE 2.3 e 7.1; DESIGN.md 5.2, 7, 8 e 11;
// decisões da 10.5E: ícones Lucide aprovados; 10.5E.R1: ícones genéricos em todas as etiquetas).
// 10.5E.1 estrutura e conteúdo; 10.5E.2 etiquetas e ícones; 10.5E.3 responsividade e integração.
import { test, expect } from '@playwright/test';
import { fontPx } from '../helpers/engines.mjs';
import { chipIcons, expectedTechIcon } from './tech-icons.mjs';
import { readFileSync } from 'node:fs';
import config from '../../playwright.config.mjs';

const ORIGIN = config.use.baseURL;
const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const S = { pt: json('../../src/i18n/pt-BR/skills.json'), en: json('../../src/i18n/en-US/skills.json') };
const KEYS = ['pipelines', 'modeling', 'integration', 'architecture', 'automation'];
const ICONS = ['lucide-layers-2', 'lucide-network', 'lucide-code-xml', 'lucide-box', 'lucide-sun'];
const VIEWPORTS = [
  [320, 720], [390, 844], [430, 932], [760, 1024], [761, 1024], [768, 1024],
  [860, 1024], [861, 1024], [1024, 768], [1279, 900], [1440, 900], [1920, 1080],
];

async function open(page, { lang = 'pt', theme = 'dark', hash = '' } = {}) {
  const errors = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route('**/*', (route) => (route.request().url().startsWith(ORIGIN) ? route.continue() : route.abort()));
  await page.addInitScript(([l, t]) => {
    localStorage.setItem('kr-lang', l);
    localStorage.setItem('kr-theme', t);
  }, [lang, theme]);
  await page.goto(`/${hash}`);
  await page.evaluate(() => document.fonts.ready);
  return errors;
}
/** Texto do idioma ativo, sem depender da revelação nem de text-transform. */
const activeText = (loc, lang) => loc.evaluate((el, l) => {
  const clone = el.cloneNode(true);
  clone.querySelectorAll(`[data-l]:not([data-l="${l}"])`).forEach((n) => n.remove());
  return clone.textContent.replace(/\s+/g, ' ').trim();
}, lang);
/** Separa uma lista aprovada por vírgulas fora de parênteses (mesma regra de src/data/tech.ts). */
const split = (list) => list.match(/[^,(]+(\([^)]*\))?/g).map((s) => s.trim()).filter(Boolean);

test.describe('estrutura e conteúdo (10.5E.1)', () => {
  test('seção 04 rotulada pelo h2, foco programático com FocusFrame, depois de Projetos', async ({ page }) => {
    await open(page);
    const s = await page.locator('#skills').evaluate((el) => ({
      tag: el.tagName,
      labelledby: el.getAttribute('aria-labelledby'),
      tabindex: el.getAttribute('tabindex'),
      lastIsFrame: el.lastElementChild?.classList.contains('focus-frame') ?? false,
      number: el.querySelector('.section__number').textContent,
      previous: el.previousElementSibling?.id,
      h3: [...el.querySelectorAll('h3')].length,
    }));
    expect(s).toEqual({ tag: 'SECTION', labelledby: 'skills-title', tabindex: '-1', lastIsFrame: true, number: '04', previous: 'work', h3: 5 });
    await expect(page.getByRole('region', { name: S.pt['skills.title'] })).toHaveCount(1);
  });

  for (const lang of ['pt', 'en']) {
    test(`${lang}: título, introdução e as cinco categorias na ordem aprovada, com os textos exatos`, async ({ page }) => {
      await open(page, { lang });
      const t = S[lang];
      expect(await activeText(page.locator('#skills h2'), lang)).toBe(t['skills.title']);
      expect(await activeText(page.locator('.skills__intro'), lang)).toBe(t['skills.intro']);
      const items = page.locator('.skill');
      await expect(items).toHaveCount(5);
      for (const [i, key] of KEYS.entries()) {
        const item = items.nth(i);
        expect(await activeText(item.locator('h3'), lang)).toBe(t[`skills.${key}.title`]);
        expect(await activeText(item.locator('.skill__text'), lang)).toBe(t[`skills.${key}.text`]);
        const chips = await item.locator('.skill-chip').evaluateAll((els, l) => els.map((e) => {
          const c = e.cloneNode(true);
          c.querySelectorAll(`[data-l]:not([data-l="${l}"])`).forEach((n) => n.remove());
          return c.textContent.trim();
        }), lang);
        expect(chips, key).toEqual(split(t[`skills.${key}.tech`]));
      }
    });
  }

  test('enquadramento: proposta de arquitetura declarada; sem BI nem observabilidade (P6)', async ({ page }) => {
    for (const lang of ['pt', 'en']) {
      await open(page, { lang });
      const body = await activeText(page.locator('#skills'), lang);
      expect(body).toContain(lang === 'pt' ? 'Orchest (proposta de arquitetura)' : 'Orchest (architecture proposal)');
      expect(body).toContain(S[lang]['skills.automation.text']);
      for (const word of ['Power BI', 'Grafana', 'Prometheus', 'Datadog', 'observab', 'Observab']) expect(body, word).not.toContain(word);
      await page.unrouteAll({ behavior: 'ignoreErrors' });
    }
  });

  test('sem JavaScript: tudo visível, inclusive as etiquetas do outro idioma ocultas', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('#skills .skill')).toHaveCount(5);
    for (const el of await page.locator('#skills [data-reveal]').all()) {
      await expect(el).toBeVisible();
      expect(await el.evaluate((n) => getComputedStyle(n).opacity)).toBe('1');
    }
    await expect(page.locator('#skills .skill-chip span[data-l="en"]')).toBeHidden();
    await expect(page.locator('#skills .skill__text [data-l="en"]').first()).toBeHidden();
    await expect(page.locator('#skills .skill__text [data-l="pt"]').first()).toBeVisible();
    await expect(page.locator('#skills .skill__icon')).toHaveCount(5);
    await expect(page.locator('#skills .skill__icon').first()).toBeVisible();
    await context.close();
  });
});

test.describe('etiquetas e ícones (10.5E.2)', () => {
  test('ícones de categoria: Lucide aprovados, 28px, accent, traço de 1,5px, decorativos', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const icons = await page.locator('.skill__icon').evaluateAll((els) => els.map((e) => ({
      cls: [...e.classList].find((c) => c.startsWith('lucide-') && c !== 'lucide-icon'),
      w: Math.round(e.getBoundingClientRect().width),
      hidden: e.getAttribute('aria-hidden'),
      color: getComputedStyle(e).color,
      stroke: e.getAttribute('stroke-width'),
      nonScaling: [...e.querySelectorAll('path, rect, circle, line, polyline, polygon, ellipse')].every((p) => p.getAttribute('vector-effect') === 'non-scaling-stroke'),
    })));
    expect(icons.map((i) => i.cls)).toEqual(ICONS);
    for (const i of icons) {
      expect(i.w).toBe(28);
      expect(i.hidden).toBe('true');
      expect(i.stroke).toBe('1.5');
      expect(i.nonScaling).toBe(true);
    }
    // Cor do accent nos dois temas.
    for (const theme of ['dark', 'light']) {
      await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
      const r = await page.evaluate(() => {
        const probe = document.createElement('span');
        probe.style.color = 'var(--c-accent)';
        document.body.append(probe);
        const accent = getComputedStyle(probe).color;
        probe.remove();
        return { accent, colors: [...document.querySelectorAll('.skill__icon')].map((e) => getComputedStyle(e).color) };
      });
      expect(r.colors.every((c) => c === r.accent), theme).toBe(true);
    }
  });

  test('etiquetas: todas com o ícone genérico do inventário, iguais às dos cases; mesma altura (10.5E.R1)', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const chips = await chipIcons(page.locator('.skill-chip'));
    expect(chips).toHaveLength(23);
    for (const c of chips) {
      expect(c.svgs, c.label).toBe(1);
      expect(c.cls, c.label).toBe(expectedTechIcon(c.label));
      expect([c.w, c.h, c.stroke, c.sw, c.nonScaling, c.hidden, c.fill], c.label).toEqual([14, 14, 'currentColor', '1.5', true, 'true', 'none']);
      expect(c.color, c.label).toBe(c.textColor);
    }
    expect(new Set(chips.map((c) => c.chipH)).size).toBe(1);
    // Tema claro: o ícone continua na cor do texto da etiqueta (currentColor).
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    const light = await chipIcons(page.locator('.skill-chip, #work .case-chip'));
    expect(light.every((c) => c.color === c.textColor && c.stroke === 'currentColor')).toBe(true);
    expect(light[0].color).not.toBe(chips[0].color);
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    // Consistência com os cases: a mesma tecnologia tem o mesmo ícone nas duas seções.
    const cases = await chipIcons(page.locator('#work .case-chip'));
    const byLabel = new Map(cases.map((c) => [c.label, c.cls]));
    const shared = chips.filter((c) => byLabel.has(c.label));
    expect(shared.length).toBeGreaterThanOrEqual(10);
    for (const c of shared) expect(c.cls, c.label).toBe(byLabel.get(c.label));
    // 0,72rem acima de 760px; preenchimento medido de 4px 8px; mono.
    const style = await page.locator('.skill-chip').evaluateAll((els) => els.map((e) => [getComputedStyle(e).fontSize, getComputedStyle(e).padding, getComputedStyle(e).fontFamily]));
    expect(new Set(style.map((x) => x[0]))).toEqual(new Set([fontPx(11.52, browserName)]));
    expect(style[0][1]).toBe('4px 8px');
    expect(style[0][2]).toMatch(/JetBrains Mono/);
    // Cada lista de etiquetas é nomeada pelo nome da categoria.
    await expect(page.locator('.skill').nth(2).locator('.skill__chips')).toHaveAccessibleName(S.pt['skills.integration.title']);
  });

  test('até 760px as etiquetas passam a 0,75rem e o ícone de categoria a 24px', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    expect(await page.locator('.skill-chip').first().evaluate((e) => getComputedStyle(e).fontSize)).toBe('12px');
    expect(await page.locator('.skill__icon').first().evaluate((e) => Math.round(e.getBoundingClientRect().width))).toBe(24);
    await page.setViewportSize({ width: 761, height: 1024 });
    expect(await page.locator('.skill-chip').first().evaluate((e) => getComputedStyle(e).fontSize)).toBe(fontPx(11.52, browserName));
  });

  test('tipografia das etiquetas: cases e Competências nos respectivos pontos de quebra (DESIGN.md 3)', async ({ page, browserName }) => {
    await open(page);
    // Acima de 760px: cases 0,78rem e Competências 0,72rem; até 760px: todas a 0,75rem.
    for (const [w, cases, skills] of [[1440, 12.48, 11.52], [761, 12.48, 11.52], [760, 12, 12], [390, 12, 12]]) {
      await page.setViewportSize({ width: w, height: 900 });
      const r = await page.evaluate(() => {
        const read = (sel) => [...document.querySelectorAll(sel)].map((e) => {
          const s = getComputedStyle(e);
          return [s.fontSize, s.lineHeight, s.fontFamily, s.fontWeight, s.letterSpacing].join('|');
        });
        return { cases: read('#work .case-chip'), skills: read('#skills .skill-chip') };
      });
      expect(r.cases.length, `${w}`).toBe(26);
      expect(r.skills.length, `${w}`).toBe(23);
      // Uniforme dentro de cada seção; mesma família, peso e espaçamento entre as seções.
      expect(new Set(r.cases).size, `${w} cases`).toBe(1);
      expect(new Set(r.skills).size, `${w} skills`).toBe(1);
      const [c, s] = [r.cases[0].split('|'), r.skills[0].split('|')];
      expect([c[0], s[0]], `${w}`).toEqual([fontPx(cases, browserName), fontPx(skills, browserName)]);
      expect(c.slice(2), `${w}`).toEqual(s.slice(2));
      expect(c[2]).toMatch(/JetBrains Mono/);
    }
  });
});

test.describe('responsividade e integração (10.5E.3)', () => {
  test('1440: colunas de 36, 210 e o restante com 24px; 28px acima de cada categoria; filete só entre elas', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const m = await page.locator('.skill').evaluateAll((els) => els.map((el) => {
      const r = el.getBoundingClientRect();
      const icon = el.querySelector('.skill__icon').getBoundingClientRect();
      const title = el.querySelector('h3').getBoundingClientRect();
      const body = el.querySelector('.skill__body').getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { icon: Math.round(icon.left - r.left), title: Math.round(title.left - r.left), body: Math.round(body.left - r.left), top: cs.paddingTop, border: cs.borderTopWidth };
    }));
    for (const r of m) expect([r.icon, r.title, r.body, r.top]).toEqual([0, 60, 294, '28px']);
    expect(m.map((r) => r.border)).toEqual(['0px', '1px', '1px', '1px', '1px']);
  });

  test('conteúdo com menos de 680px: ícone e nome numa linha, texto e etiquetas na largura toda', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const r = await page.locator('.skill').first().evaluate((el) => {
      const b = el.getBoundingClientRect();
      const icon = el.querySelector('.skill__icon').getBoundingClientRect();
      const title = el.querySelector('h3').getBoundingClientRect();
      const body = el.querySelector('.skill__body').getBoundingClientRect();
      return { title: Math.round(title.left - b.left), bodyLeft: Math.round(body.left - b.left), bodyWidth: Math.round(body.width - b.width), below: body.top >= Math.max(icon.bottom, title.bottom) };
    });
    expect(r).toEqual({ title: 52, bodyLeft: 0, bodyWidth: 0, below: true });
  });

  test('navegação: o link Competências do header leva à seção, que fica ativa; carga direta em #skills', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('.site-nav__link[href="#skills"]').click();
    await expect.poll(() => page.locator('#skills').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(80);
    await expect(page.locator('.site-nav__link[aria-current]')).toHaveAttribute('href', '#skills');
  });

  test('carga direta em #skills, numa página nova: a seção fica sob o header', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const errors = await open(page, { hash: '#skills' });
    expect(await page.evaluate(() => performance.getEntriesByType('navigation')[0].type)).toBe('navigate');
    await expect.poll(() => page.locator('#skills').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(80);
    expect(errors).toEqual([]);
    await context.close();
  });

  test('menu recolhido: Competências fecha o painel e o foco vai para a seção', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.locator('[data-menu-toggle]').click();
    await page.locator('.site-nav__link[href="#skills"]').press('Enter');
    await expect(page.locator('section#skills')).toBeFocused();
  });

  test('revelação: divisor, título, introdução e cada categoria entram ao rolar; com movimento reduzido, visíveis desde o início', async ({ browser }) => {
    const motion = await browser.newContext({ reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } });
    const page = await motion.newPage();
    await open(page);
    const revealed = () => page.locator('#skills [data-reveal].is-revealed').count();
    expect(await page.locator('#skills [data-reveal]').count()).toBe(9);
    expect(await revealed()).toBe(0);
    await page.locator('#skills').scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(revealed).toBe(9);
    await motion.close();
    const reduced = await browser.newContext({ reducedMotion: 'reduce' });
    const p2 = await reduced.newPage();
    await open(p2);
    expect(await p2.locator('.skill').first().evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
    await reduced.close();
  });

  test('matriz: 12 larguras, 2 temas e 2 idiomas, sem rolagem horizontal nem elementos fora da seção', async ({ browser }) => {
    test.setTimeout(120_000);
    const failures = [];
    for (const theme of ['dark', 'light']) {
      for (const lang of ['pt', 'en']) {
        const context = await browser.newContext({ reducedMotion: 'reduce' });
        const page = await context.newPage();
        await open(page, { lang, theme });
        for (const [width, height] of VIEWPORTS) {
          await page.setViewportSize({ width, height });
          const r = await page.evaluate(() => {
            const vw = document.documentElement.clientWidth;
            const bodyEl = document.querySelector('#skills .section__body');
            const section = bodyEl.getBoundingClientRect();
            // A consulta de contêiner usa a caixa de conteúdo (sem o padding do filete).
            const bs = getComputedStyle(bodyEl);
            const content = section.width - parseFloat(bs.paddingLeft) - parseFloat(bs.paddingRight);
            const outside = [...document.querySelectorAll('#skills .skill *')].filter((el) => {
              if (!el.checkVisibility()) return false;
              const b = el.getBoundingClientRect();
              return b.width > 0 && (b.right > section.right + 0.5 || b.left < section.left - 0.5);
            }).map((el) => el.className.baseVal ?? el.className);
            const stacked = [...document.querySelectorAll('.skill')].map((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
            return { overflow: document.documentElement.scrollWidth > vw, outside: outside.slice(0, 3), stacked, content };
          });
          const tag = `${theme}/${lang}/${width}`;
          if (r.overflow) failures.push(`${tag}: rolagem horizontal da página`);
          if (r.outside.length) failures.push(`${tag}: fora da seção ${r.outside.join(', ')}`);
          const want = r.content < 680 ? 2 : 3;
          if (r.stacked.some((n) => n !== want)) failures.push(`${tag}: colunas ${r.stacked} com conteúdo de ${Math.round(r.content)}px`);
        }
        await context.close();
      }
    }
    expect(failures).toEqual([]);
  });

  test('acessibilidade: árvore em EN, listas nomeadas, ids únicos e referências válidas', async ({ page }) => {
    await open(page, { lang: 'en' });
    const tree = await page.locator('#skills').ariaSnapshot();
    expect(tree).toContain(`heading "${S.en['skills.title']}" [level=2]`);
    for (const key of KEYS) expect(tree).toContain(`heading "${S.en[`skills.${key}.title`]}" [level=3]`);
    expect(tree).toContain('Orchest (architecture proposal)');
    expect(tree).not.toContain('proposta de arquitetura');
    expect(tree).toContain(`list "${S.en['skills.automation.title']}"`);
    const refs = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
      const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
      const broken = [...document.querySelectorAll('[aria-labelledby]')].flatMap((el) =>
        el.getAttribute('aria-labelledby').split(' ').filter((id) => !document.getElementById(id)));
      return { dup, broken };
    });
    expect(refs).toEqual({ dup: [], broken: [] });
    // Em PT, nada do inglês na árvore.
    const pt = await open(page, { lang: 'pt' });
    const ptTree = await page.locator('#skills').ariaSnapshot();
    expect(ptTree).toContain('Orchest (proposta de arquitetura)');
    expect(ptTree).not.toContain('architecture proposal');
    expect(ptTree).toContain(`heading "${S.pt['skills.title']}" [level=2]`);
    expect(pt).toEqual([]);
  });

  test('troca de idioma com a página aberta: textos e etiquetas de Competências acompanham', async ({ page }) => {
    await open(page);
    await page.locator('[data-lang-option="en"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    expect(await activeText(page.locator('.skill').nth(3).locator('.skill__text'), 'en')).toBe(S.en['skills.architecture.text']);
    await expect(page.locator('.skill').nth(3).locator('.skill-chip span[data-l="en"]')).toBeVisible();
    await expect(page.locator('.skill').nth(3).locator('.skill-chip span[data-l="pt"]')).toBeHidden();
    await expect(page.locator('.skills__intro [data-l="en"]')).toBeVisible();
  });
});
