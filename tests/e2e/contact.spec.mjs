// 10.5F: Contato e rodapé (CONTENT_ARCHITECTURE 2.3, 3 e AC-S1/N3; DESIGN.md 4, 7 e 8;
// decisões da 10.5F: ano gerado no build, filete com degrau suave, direitos numa linha
// quando houver espaço). 10.5F.1 estrutura e conteúdo; 10.5F.2 composição visual;
// 10.5F.3 navegação e integração de todas as seções.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import config from '../../playwright.config.mjs';

const ORIGIN = config.use.baseURL;
const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const C = {
  pt: { ...json('../../src/i18n/pt-BR/contact.json'), ...json('../../src/i18n/pt-BR/footer.json') },
  en: { ...json('../../src/i18n/en-US/contact.json'), ...json('../../src/i18n/en-US/footer.json') },
};
const LINKS = ['linkedin', 'github', 'showcase'];
// Links oficiais aprovados (conteúdo, seção 8): conferidos literalmente, não só pelo JSON.
const OFFICIAL = {
  linkedin: 'https://www.linkedin.com/in/kalleu-ribeiro/',
  github: 'https://github.com/Kalloyer',
  showcase: 'https://github.com/Kalloyer/data-engineering-showcase',
};
const YEAR = String(new Date().getFullYear());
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
/** Texto do idioma ativo, sem depender da revelação. */
const activeText = (loc, lang) => loc.evaluate((el, l) => {
  const clone = el.cloneNode(true);
  clone.querySelectorAll(`[data-l]:not([data-l="${l}"])`).forEach((n) => n.remove());
  return clone.textContent.replace(/\s+/g, ' ').trim();
}, lang);
const current = (page) => page.evaluate(() => [...document.querySelectorAll('[aria-current]')].map((a) => a.getAttribute('href')));
const atEnd = (page) => page.evaluate(() => Math.abs(window.scrollY + window.innerHeight - document.documentElement.scrollHeight) <= 1);

test.describe('estrutura e conteúdo (10.5F.1)', () => {
  test('Contato: seção 05 rotulada pelo h2, FocusFrame, depois de Competências, rótulo não fixo', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const s = await page.locator('#contact').evaluate((el) => ({
      tag: el.tagName,
      parent: el.parentElement.id,
      labelledby: el.getAttribute('aria-labelledby'),
      tabindex: el.getAttribute('tabindex'),
      lastIsFrame: el.lastElementChild?.classList.contains('focus-frame') ?? false,
      number: el.querySelector('.section__number').textContent,
      numberHidden: el.querySelector('.section__number').getAttribute('aria-hidden'),
      previous: el.previousElementSibling?.id,
      headings: [...el.querySelectorAll('h1, h2, h3, h4')].map((h) => h.tagName),
      label: getComputedStyle(el.querySelector('.section__label')).position,
      otherLabel: getComputedStyle(document.querySelector('#skills .section__label')).position,
    }));
    expect(s).toEqual({
      tag: 'SECTION', parent: 'main', labelledby: 'contact-title', tabindex: '-1', lastIsFrame: true,
      number: '05', numberHidden: 'true', previous: 'skills', headings: ['H2'], label: 'static', otherLabel: 'sticky',
    });
    await expect(page.getByRole('region', { name: C.pt['contact.title'] })).toHaveCount(1);
  });

  for (const lang of ['pt', 'en']) {
    test(`${lang}: textos exatos do Contato e do rodapé`, async ({ page }) => {
      await open(page, { lang });
      const t = C[lang];
      expect(await activeText(page.locator('#contact h2'), lang)).toBe(t['contact.title']);
      expect(await activeText(page.locator('.contact__text'), lang)).toBe(t['contact.text']);
      for (const key of LINKS) {
        const link = page.locator(`[data-contact="${key}"]`);
        expect(await activeText(link.locator('span[aria-hidden="true"]'), lang)).toBe(t[`contact.${key}.label`]);
        // Nome acessível: o texto aprovado de contact.*.aria, que contém o rótulo visível.
        await expect(link).toHaveAccessibleName(t[`contact.${key}.aria`]);
        expect(t[`contact.${key}.aria`]).toContain(t[`contact.${key}.label`]);
      }
      expect(await activeText(page.locator('.site-footer__name'), lang)).toBe(t['footer.name']);
      expect(await activeText(page.locator('.site-footer__positioning'), lang)).toBe(t['footer.positioning']);
      expect(await activeText(page.locator('.site-footer__note'), lang)).toBe(t['footer.note']);
      // Ano gerado no build, a partir do valor de referência ("© 2026 Kalleu Ribeiro").
      expect(await activeText(page.locator('.site-footer__rights'), lang)).toBe(t['footer.rights'].replace(/\b20\d{2}\b/, YEAR));
    });
  }

  test('destinos dos links: os três oficiais, na mesma aba; showcase em inglês; sem e-mail, telefone, formulário nem currículo', async ({ page }) => {
    await open(page);
    const links = await page.locator('#contact a').evaluateAll((els) => els.map((a) => ({
      key: a.dataset.contact, href: a.getAttribute('href'), hreflang: a.getAttribute('hreflang'), target: a.getAttribute('target'), rel: a.getAttribute('rel'),
    })));
    expect(links).toEqual(LINKS.map((key) => ({ key, href: OFFICIAL[key], hreflang: key === 'showcase' ? 'en' : null, target: null, rel: null })));
    for (const lang of ['pt', 'en']) for (const key of LINKS) expect(C[lang][`contact.${key}.url`]).toBe(OFFICIAL[key]);
    const extra = await page.evaluate(() => ({
      mail: document.querySelectorAll('a[href^="mailto:"], a[href^="tel:"]').length,
      forms: document.querySelectorAll('form, input, textarea').length,
      resumeInContact: document.querySelectorAll('#contact a[href*="resume"], #site-footer a').length,
      resumeInHero: document.querySelectorAll('#home a[href*="/resume/"]').length,
    }));
    expect(extra).toEqual({ mail: 0, forms: 0, resumeInContact: 0, resumeInHero: 2 });
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/@[a-z0-9-]+\.[a-z]{2,}|\+55|\(\d{2}\)\s?\d{4}/i);
  });

  test('rodapé: contentinfo fora do main, logo decorativo de 28px, ano do build', async ({ page }) => {
    await open(page);
    const f = await page.locator('#site-footer').evaluate((el) => ({
      tag: el.tagName,
      parent: el.parentElement.tagName,
      afterMain: el.previousElementSibling?.id,
      logo: Math.round(el.querySelector('.site-footer__mark').getBoundingClientRect().height),
      logoWidth: Math.round(el.querySelector('.site-footer__mark').getBoundingClientRect().width),
      logoHidden: el.querySelector('.site-footer__mark').getAttribute('aria-hidden'),
      ruleHidden: el.querySelector('.site-footer__rule').getAttribute('aria-hidden'),
      year: el.querySelector('.site-footer__rights').dataset.footerYear,
      links: el.querySelectorAll('a').length,
    }));
    expect(f).toEqual({ tag: 'FOOTER', parent: 'BODY', afterMain: 'main', logo: 28, logoWidth: 24, logoHidden: 'true', ruleHidden: 'true', year: YEAR, links: 0 });
    await expect(page.getByRole('contentinfo')).toHaveCount(1);
  });

  test('sem JavaScript: Contato e rodapé completos, com o ano no HTML', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.route('**/*', (route) => (route.request().url().startsWith(ORIGIN) ? route.continue() : route.abort()));
    await page.goto('/#contact');
    for (const key of LINKS) await expect(page.locator(`[data-contact="${key}"]`)).toBeVisible();
    await expect(page.locator('.contact__text [data-l="pt"]')).toBeVisible();
    await expect(page.locator('.contact__text [data-l="en"]')).toBeHidden();
    await expect(page.locator('.site-footer__rights')).toHaveText(`© ${YEAR} Kalleu Ribeiro`);
    await expect(page.locator('.site-footer__note [data-l="pt"]')).toBeVisible();
    await context.close();
  });
});

test.describe('composição visual (10.5F.2)', () => {
  test('1440: frase em lead, botões secundários de 44px a 12px entre si e 28px abaixo da frase', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const m = await page.evaluate(() => {
      const text = document.querySelector('.contact__text').getBoundingClientRect();
      const btns = [...document.querySelectorAll('.contact__link')].map((a) => a.getBoundingClientRect());
      const a = document.querySelector('.contact__link');
      return {
        lead: getComputedStyle(document.querySelector('.contact__text')).fontSize,
        heights: btns.map((b) => Math.round(b.height)),
        gaps: btns.slice(1).map((b, i) => Math.round(b.left - btns[i].right)),
        row: new Set(btns.map((b) => Math.round(b.top))).size,
        below: Math.round(btns[0].top - text.bottom),
        border: getComputedStyle(a).borderTopColor,
      };
    });
    expect(m).toMatchObject({ border: 'rgb(0, 170, 252)', lead: '22px', heights: [44, 44, 44], gaps: [12, 12], row: 1, below: 28 });
  });

  test('até 760px: botões em pilha, na largura cheia', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const m = await page.evaluate(() => {
      const body = document.querySelector('#contact .section__body').getBoundingClientRect();
      const btns = [...document.querySelectorAll('.contact__link')].map((a) => a.getBoundingClientRect());
      return { widths: btns.map((b) => Math.round(b.width - body.width)), lefts: new Set(btns.map((b) => Math.round(b.left))).size, heights: btns.map((b) => Math.round(b.height)) };
    });
    expect(m).toEqual({ widths: [0, 0, 0], lefts: 1, heights: [44, 44, 44] });
  });

  for (const [w, tw, th] of [[1440, '174px', '107px'], [768, '174px', '107px'], [390, '94px', '57px']]) {
    test(`${w}px: triângulo ciano (${tw} x ${th}) e faixa diagonal, decorativos, no canto inferior direito`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await open(page);
      const d = await page.evaluate(() => {
        const s = document.getElementById('contact');
        const a = getComputedStyle(s, '::after');
        const b = getComputedStyle(s, '::before');
        return {
          tri: [a.width, a.height, a.right, a.bottom, a.opacity, a.backgroundColor, a.zIndex, a.pointerEvents],
          sheen: [b.width, b.right, b.top, b.bottom, b.pointerEvents],
          clip: getComputedStyle(s).overflowX,
        };
      });
      expect(d.tri).toEqual([tw, th, '0px', '0px', '0.92', 'rgb(0, 170, 252)', '-1', 'none']);
      expect(d.sheen).toEqual(['360px', '0px', '0px', '0px', 'none']);
      expect(d.clip).toBe('clip');
    });
  }

  test('rodapé a 1440: em linha, filete com degrau entre o nome e o posicionamento, 20px de espaço, nota até 572px', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const m = await page.evaluate(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      const [logo, name, rule, pos, note, rights, inner] = ['.site-footer__mark', '.site-footer__name', '.site-footer__rule', '.site-footer__positioning', '.site-footer__note', '.site-footer__rights', '.site-footer__inner'].map(r);
      const footer = document.getElementById('site-footer');
      const cs = getComputedStyle(footer);
      return {
        padding: [cs.paddingTop, cs.paddingBottom],
        gaps: [Math.round(name.left - logo.right), Math.round(rule.left - name.right), Math.round(pos.left - rule.right)],
        ruleH: Math.round(rule.height),
        path: document.querySelector('.site-footer__rule path').getAttribute('d'),
        stroke: getComputedStyle(document.querySelector('.site-footer__rule path')).stroke,
        right: Math.round(inner.right - pos.right - parseFloat(getComputedStyle(document.querySelector('.site-footer__inner')).paddingRight)),
        rowGap: Math.round(note.top - Math.max(logo.bottom, pos.bottom)),
        noteW: note.width,
        // + 0: o arredondamento de -0,02 (Firefox) dá -0, que o Jest distingue de 0.
        rightsRight: Math.round(rights.right - pos.right) + 0,
        rightsTop: Math.round(rights.top - note.top),
      };
    });
    expect(m).toMatchObject({ padding: ['36px', '36px'], gaps: [20, 20, 20], ruleH: 14, stroke: 'rgb(42, 55, 69)', path: 'M0 13.5 H72 C75 13.5 75 0.5 78 0.5 H100', right: 0, rightsRight: 0, rightsTop: 0 });
    expect(m.noteW).toBeLessThanOrEqual(572);
    expect(m.rowGap).toBeGreaterThanOrEqual(20);
    // PT: a primeira frase ocupa a primeira linha (quebra na frase, como nas capturas).
    const firstLine = await page.locator('.site-footer__note [data-l="pt"]').evaluate((el) => {
      const range = document.createRange();
      const text = el.firstChild;
      const top = (() => { range.setStart(text, 0); range.setEnd(text, 1); return range.getBoundingClientRect().top; })();
      let end = 0;
      for (let i = 1; i <= text.length; i++) {
        range.setStart(text, i - 1); range.setEnd(text, i);
        if (Math.abs(range.getBoundingClientRect().top - top) > 2) break;
        end = i;
      }
      return text.textContent.slice(0, end).trim();
    });
    expect(firstLine).toBe(C.pt['footer.note'].split(/(?<=\.)\s/)[0]);
  });

  test('rodapé até 760px: em pilha e sem o filete', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const m = await page.evaluate(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      const order = ['.site-footer__mark', '.site-footer__positioning', '.site-footer__note', '.site-footer__rights'].map((s) => Math.round(r(s).top));
      return {
        rule: getComputedStyle(document.querySelector('.site-footer__rule')).display,
        lefts: new Set(['.site-footer__mark', '.site-footer__positioning', '.site-footer__note', '.site-footer__rights'].map((s) => Math.round(r(s).left))).size,
        ordered: order.every((v, i) => i === 0 || v > order[i - 1]),
      };
    });
    expect(m).toEqual({ rule: 'none', lefts: 1, ordered: true });
  });

  test('direitos numa linha quando há espaço; com a fonte raiz a 200% (sem mover os breakpoints) e em 320px, sem transbordar', async ({ page }) => {
    await open(page);
    const lines = () => page.locator('.site-footer__rights').evaluate((el) => {
      const s = getComputedStyle(el);
      return Math.round(el.getBoundingClientRect().height / parseFloat(s.lineHeight));
    });
    // Contato (inclusive o título, desde a 10.5G) e rodapé; a página inteira está em text-resize.spec.mjs.
    const overflow = () => page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      return [...document.querySelectorAll('#site-footer *, #contact *')].some((el) => {
        const b = el.getBoundingClientRect();
        return el.checkVisibility() && !el.closest('.sr-only') && (b.right > vw + 0.5 || b.left < -0.5);
      });
    });
    for (const w of [1440, 768, 761]) {
      await page.setViewportSize({ width: w, height: 900 });
      expect(await lines(), `${w}`).toBe(1);
      expect(await overflow(), `${w}`).toBe(false);
    }
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    for (const w of [1440, 768, 390, 320]) {
      await page.setViewportSize({ width: w, height: 900 });
      expect(await overflow(), `200% ${w}`).toBe(false);
    }
    await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
    await page.setViewportSize({ width: 320, height: 720 });
    expect(await overflow(), '320').toBe(false);
  });
});

test.describe('navegação e integração (10.5F.3)', () => {
  test('link Contato do header: rola ao fim, o Contato fica visível e ativo', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const errors = await open(page);
    await page.locator('.site-nav__link[href="#contact"]').click();
    expect(await page.evaluate(() => location.hash)).toBe('#contact');
    await expect.poll(() => atEnd(page)).toBe(true);
    await expect.poll(() => current(page)).toEqual(['#contact']);
    const top = await page.locator('#contact').evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(80);
    expect(errors).toEqual([]);
  });

  test('fim da página: Contato ativo mesmo sem o topo cruzar a linha de 35%', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(() => current(page)).toEqual(['#contact']);
    const top = await page.locator('#contact').evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThan(900 * 0.35);
    // Um pouco antes do fim (mais de 4px), a regra dos 35% vale: Competências.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight - window.innerHeight - 40));
    await expect.poll(() => current(page)).toEqual(['#skills']);
  });

  for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) {
    test(`${width}px: carga direta em #contact, numa página nova: título à vista abaixo do header, Contato ativo, sem erros`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height } });
      const page = await context.newPage();
      const errors = await open(page, { hash: '#contact' });
      await expect.poll(() => current(page)).toEqual(['#contact']);
      await expect(page.locator('#contact h2')).toBeInViewport({ ratio: 1 });
      const m = await page.locator('#contact').evaluate((el) => ({
        top: el.getBoundingClientRect().top,
        rest: document.documentElement.scrollHeight - window.innerHeight - window.scrollY,
      }));
      expect(m.top).toBeGreaterThanOrEqual(79.5);
      // A página acaba antes de a seção chegar aos 80px: o destino é o fim. Limitação conhecida
      // a 390px (HV.12): na troca da fonte, a página às vezes para 87px antes do fim.
      expect(m.rest).toBeLessThanOrEqual(width === 390 ? 90 : 1);
      if (m.rest > 1) test.info().annotations.push({ type: 'limitação conhecida', description: `parou ${Math.round(m.rest)}px antes do fim` });
      expect(errors).toEqual([]);
      await context.close();
    });
  }

  for (const [width, height] of [[390, 844], [1440, 900]]) {
    test(`${width}px: FocusFrame do Contato ao navegar pelo teclado, com o filete de cima abaixo do header`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      if (width < 861) {
        await page.locator('[data-menu-toggle]').press('Enter');
        await page.locator('.site-nav__link[href="#contact"]').press('Enter');
      } else {
        await page.locator('.site-nav__link[href="#contact"]').focus();
        await page.keyboard.press('Enter');
      }
      await expect(page.locator('section#contact')).toBeFocused();
      await expect.poll(() => atEnd(page)).toBe(true);
      const max = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
      for (const y of [max, max - 120]) {
        await page.evaluate((v) => window.scrollTo(0, v), y);
        const m = await page.evaluate(() => {
          const host = document.getElementById('contact');
          const frame = host.querySelector(':scope > .focus-frame');
          const top = frame.querySelector('.focus-frame__top').getBoundingClientRect().top;
          return {
            display: getComputedStyle(frame).display,
            side: getComputedStyle(frame).borderLeftStyle,
            outline: getComputedStyle(host).outlineStyle,
            top,
            header: document.querySelector('.site-header').getBoundingClientRect().bottom,
            host: host.getBoundingClientRect().top,
          };
        });
        expect(m).toMatchObject({ display: 'block', side: 'dashed', outline: 'none' });
        expect(m.top).toBeGreaterThanOrEqual(m.header - 0.5);
        // O quadro começa dentro da borda superior de 1px da seção, como nas demais.
        expect(Math.abs(m.top - Math.max(m.header, m.host + 1))).toBeLessThanOrEqual(0.5);
      }
    });
  }

  test('revelação: divisor, título, frase e links entram ao rolar; com movimento reduzido, visíveis desde o início', async ({ browser }) => {
    const motion = await browser.newContext({ reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } });
    const page = await motion.newPage();
    await open(page);
    expect(await page.locator('#contact [data-reveal]').count()).toBe(5);
    expect(await page.locator('#contact [data-reveal].is-revealed').count()).toBe(0);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(() => page.locator('#contact [data-reveal].is-revealed').count()).toBe(5);
    await motion.close();
    const reduced = await browser.newContext({ reducedMotion: 'reduce' });
    const p2 = await reduced.newPage();
    await open(p2);
    expect(await p2.locator('.contact__links').evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
    await reduced.close();
  });

  test('AC-S1: os ids exigidos existem uma vez; todos os ids são únicos e as referências, válidas', async ({ page }) => {
    await open(page);
    const r = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
      const required = ['home', 'about', 'experience', 'work', 'skills', 'contact', 'main', 'site-header', 'site-footer'];
      const refs = [...document.querySelectorAll('[aria-labelledby], [aria-controls], [aria-describedby], label[for]')]
        .flatMap((el) => ['aria-labelledby', 'aria-controls', 'aria-describedby', 'for'].flatMap((a) => (el.getAttribute(a) ?? '').split(/\s+/).filter(Boolean)));
      const hashes = [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)).filter(Boolean);
      return {
        required: required.map((id) => ids.filter((x) => x === id).length),
        dup: ids.filter((x, i) => ids.indexOf(x) !== i),
        broken: [...refs, ...hashes].filter((id) => !document.getElementById(id)),
      };
    });
    expect(r).toEqual({ required: [1, 1, 1, 1, 1, 1, 1, 1, 1], dup: [], broken: [] });
  });

  test('marcos e integração: header, nav rotulada, um main com as seis seções em ordem, contentinfo; links do header com destino', async ({ page }) => {
    await open(page);
    await expect(page.getByRole('banner')).toHaveCount(1);
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('contentinfo')).toHaveCount(1);
    expect(await page.locator('nav[aria-label], nav[aria-labelledby]').count()).toBeGreaterThanOrEqual(1);
    const m = await page.evaluate(() => ({
      sections: [...document.querySelectorAll('main > section')].map((s) => s.id),
      numbers: [...document.querySelectorAll('.section__number')].map((n) => n.textContent),
      labelled: [...document.querySelectorAll('main > section:not(#home)')].map((s) => document.getElementById(s.getAttribute('aria-labelledby'))?.tagName),
      nav: [...document.querySelectorAll('.site-nav__link')].map((a) => [a.getAttribute('href'), !!document.querySelector(a.getAttribute('href'))]),
      landmarksOrder: [...document.body.children].filter((e) => ['HEADER', 'MAIN', 'FOOTER'].includes(e.tagName)).map((e) => e.tagName),
    }));
    expect(m).toEqual({
      sections: ['home', 'about', 'experience', 'work', 'skills', 'contact'],
      numbers: ['01', '02', '03', '04', '05'],
      labelled: ['H2', 'H2', 'H2', 'H2', 'H2'],
      nav: [['#about', true], ['#experience', true], ['#work', true], ['#skills', true], ['#contact', true]],
      landmarksOrder: ['HEADER', 'MAIN', 'FOOTER'],
    });
    for (const lang of ['pt', 'en']) {
      await page.locator(`[data-lang-option="${lang}"]`).click();
      for (const id of ['about', 'experience', 'work', 'skills', 'contact']) await expect(page.locator(`#${id} h2`)).toBeVisible();
    }
  });

  test('acessibilidade em EN: links com os nomes aprovados e nada do português no Contato e no rodapé', async ({ page }) => {
    await open(page, { lang: 'en' });
    const tree = await page.locator('#contact').ariaSnapshot() + await page.locator('#site-footer').ariaSnapshot();
    for (const key of LINKS) expect(tree).toContain(`link "${C.en[`contact.${key}.aria`]}"`);
    expect(tree).toContain(`heading "${C.en['contact.title']}" [level=2]`);
    for (const word of ['Contato', 'Perfil', 'conversar', 'demonstrações']) expect(tree, word).not.toContain(word);
    await open(page, { lang: 'pt' });
    const pt = await page.locator('#contact').ariaSnapshot();
    for (const key of LINKS) expect(pt).toContain(`link "${C.pt[`contact.${key}.aria`]}"`);
    expect(pt).not.toContain('profile');
  });

  test('matriz: 12 larguras, 2 temas e 2 idiomas, sem rolagem horizontal; Contato e rodapé íntegros', async ({ browser }) => {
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
            const visible = (sel) => [...document.querySelectorAll(sel)].filter((el) => el.checkVisibility());
            const out = [...visible('#contact .section__inner *'), ...visible('#site-footer *')]
              .filter((el) => { const b = el.getBoundingClientRect(); return b.width > 0 && (b.right > vw + 0.5 || b.left < -0.5); })
              .map((el) => el.className.baseVal ?? el.className);
            const rights = document.querySelector('.site-footer__rights');
            const lh = parseFloat(getComputedStyle(rights).lineHeight);
            const btns = [...document.querySelectorAll('.contact__link')].map((a) => a.getBoundingClientRect());
            return {
              overflow: document.documentElement.scrollWidth > vw,
              out: out.slice(0, 3),
              rule: getComputedStyle(document.querySelector('.site-footer__rule')).display,
              rightsLines: Math.round(rights.getBoundingClientRect().height / lh),
              stacked: new Set(btns.map((b) => Math.round(b.left))).size === 1,
              targets: btns.every((b) => b.height >= 44),
            };
          });
          const tag = `${theme}/${lang}/${width}`;
          if (r.overflow) failures.push(`${tag}: rolagem horizontal`);
          if (r.out.length) failures.push(`${tag}: fora da tela ${r.out.join(', ')}`);
          if (!r.targets) failures.push(`${tag}: botão abaixo de 44px`);
          const compact = width <= 760;
          if (compact !== (r.rule === 'none')) failures.push(`${tag}: filete ${r.rule}`);
          if (compact !== r.stacked) failures.push(`${tag}: botões empilhados=${r.stacked}`);
          if (!compact && r.rightsLines !== 1) failures.push(`${tag}: direitos em ${r.rightsLines} linhas`);
        }
        await context.close();
      }
    }
    expect(failures).toEqual([]);
  });
});
