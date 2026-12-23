// 10.5C: estrutura compartilhada das seções de conteúdo (Section.astro) e Sobre (10.5C.1).
// Experiência e linha do tempo entram na 10.5C.2.
import { test, expect } from '@playwright/test';
import { fontsLoaded } from '../helpers/engines.mjs';
import { readFileSync } from 'node:fs';
import config from '../../playwright.config.mjs';

const ORIGIN = config.use.baseURL;
const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const ABOUT = { pt: json('../../src/i18n/pt-BR/about.json'), en: json('../../src/i18n/en-US/about.json') };

async function open(page, { lang = 'pt', theme = 'dark', js = true } = {}) {
  const errors = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route('**/*', (route) => (route.request().url().startsWith(ORIGIN) ? route.continue() : route.abort()));
  if (js) {
    await page.addInitScript(([l, t]) => {
      localStorage.setItem('kr-lang', l);
      localStorage.setItem('kr-theme', t);
    }, [lang, theme]);
  }
  await page.goto(js ? '/' : `/?lang=${lang}`);
  await fontsLoaded(page);
  return errors;
}

const visibleText = (page, sel) => page.locator(sel).evaluate((el) => el.innerText.replace(/\s+/g, ' ').trim());

test.describe('estrutura compartilhada das seções', () => {
  test('Sobre: section rotulada pelo h2, foco programático com FocusFrame e número decorativo', async ({ page }) => {
    await open(page);
    const s = await page.locator('#about').evaluate((el) => ({
      tag: el.tagName,
      labelledby: el.getAttribute('aria-labelledby'),
      tabindex: el.getAttribute('tabindex'),
      lastIsFrame: el.lastElementChild.classList.contains('focus-frame'),
      number: el.querySelector('.section__number').textContent,
      numberHidden: el.querySelector('.section__number').getAttribute('aria-hidden'),
      parent: el.parentElement.id,
    }));
    expect(s).toEqual({ tag: 'SECTION', labelledby: 'about-title', tabindex: '-1', lastIsFrame: true, number: '01', numberHidden: 'true', parent: 'main' });
    await expect(page.getByRole('region', { name: 'Sobre' })).toHaveCount(1);
    expect(await visibleText(page, '#about h2')).toBe('Sobre');
    // Ordem dos marcos: hero antes do Sobre, ids únicos.
    expect(await page.evaluate(() => [...document.querySelectorAll('main > section')].map((s) => s.id))).toEqual(['home', 'about', 'experience', 'work', 'skills', 'contact']);
    expect(await page.locator('[id="about"]').count()).toBe(1);
  });

  for (const [width, height] of [[1440, 900], [901, 900]]) {
    test(`${width}px: duas colunas (4fr e 8fr), filete vertical e rótulo fixo ao rolar`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const m = await page.evaluate(() => {
        const label = document.querySelector('#about .section__label');
        const body = document.querySelector('#about .section__body');
        const cs = getComputedStyle(body);
        return {
          position: getComputedStyle(label).position,
          border: [cs.borderLeftStyle, cs.borderLeftWidth, cs.borderLeftColor],
          labelRight: label.getBoundingClientRect().right,
          bodyLeft: body.getBoundingClientRect().left,
          ratio: label.parentElement.getBoundingClientRect().width,
        };
      });
      expect(m.position).toBe('sticky');
      expect(m.border.slice(0, 2)).toEqual(['solid', '1px']);
      expect(m.bodyLeft).toBeGreaterThanOrEqual(m.labelRight - 1);
      // Rótulo fixo: com a seção rolada para cima, o rótulo para abaixo do header (64 + 16).
      // Uma seção alta depois do Sobre garante a rolagem em qualquer largura.
      await page.evaluate(() => {
        const s = Object.assign(document.createElement('section'), { id: 'teste-altura' });
        s.style.height = '3000px';
        document.getElementById('about').after(s);
        window.scrollTo(0, document.getElementById('about').getBoundingClientRect().top + scrollY + 200);
      });
      await expect.poll(() => page.locator('#about .section__label').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(80);
    });
  }

  for (const [width, height] of [[900, 1024], [390, 844], [320, 720]]) {
    test(`${width}px: coluna única, sem filete vertical, título acima do conteúdo`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const m = await page.evaluate(() => {
        const label = document.querySelector('#about .section__label').getBoundingClientRect();
        const body = document.querySelector('#about .section__body');
        return {
          border: getComputedStyle(body).borderLeftStyle,
          below: body.getBoundingClientRect().top >= label.bottom,
          sameLeft: Math.abs(body.getBoundingClientRect().left - label.left) < 1,
          sticky: getComputedStyle(document.querySelector('#about .section__label')).position,
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      expect(m).toEqual({ border: 'none', below: true, sameLeft: true, sticky: 'static', overflow: 0 });
    });
  }
});

test.describe('Sobre (10.5C.1)', () => {
  for (const lang of ['pt', 'en']) {
    test(`${lang}: textos aprovados, na ordem, sem alteração`, async ({ page }) => {
      await open(page, { lang });
      const t = ABOUT[lang];
      expect(await visibleText(page, '#about h2')).toBe(t['about.title']);
      expect(await visibleText(page, '.about__lead')).toBe(t['about.p1']);
      const paragraphs = await page.locator('.about__paragraph').evaluateAll((els) => els.map((e) => e.innerText.trim()));
      expect(paragraphs).toEqual(['about.p2', 'about.p3', 'about.p4', 'about.p5'].map((k) => t[k]));
      expect(await visibleText(page, '.about__facts-title')).toBe(t['about.facts.title'].toUpperCase());
      await expect(page.getByRole('list', { name: t['about.facts.title'] })).toHaveCount(1);
      const facts = await page.locator('.about__facts-list li').evaluateAll((els) => els.map((e) => e.innerText.trim()));
      expect(facts).toEqual(['about.fact1', 'about.fact2', 'about.fact3'].map((k) => t[k]));
      // O par do outro idioma fica fora da árvore de acessibilidade.
      const other = lang === 'pt' ? 'en' : 'pt';
      expect(await page.locator(`#about [data-l="${other}"]`).evaluateAll((els) => els.every((e) => getComputedStyle(e).display === 'none'))).toBe(true);
    });
  }

  test('1440: parágrafos em duas colunas com filete superior; destaques em três colunas', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const m = await page.evaluate(() => {
      const ps = [...document.querySelectorAll('.about__paragraph')].map((p) => p.getBoundingClientRect());
      const facts = [...document.querySelectorAll('.about__facts-list li')].map((p) => p.getBoundingClientRect());
      const p0 = getComputedStyle(document.querySelector('.about__paragraph'));
      return {
        pLefts: [...new Set(ps.map((r) => Math.round(r.left)))].length,
        factLefts: [...new Set(facts.map((r) => Math.round(r.left)))].length,
        rule: [p0.borderTopStyle, p0.borderTopWidth, p0.paddingTop],
        marker: getComputedStyle(document.querySelector('.about__facts-list li'), '::before').content,
      };
    });
    expect(m).toEqual({ pLefts: 2, factLefts: 3, rule: ['solid', '1px', '24px'], marker: '"/" / ""' });
  });

  test('768px: conteúdo com 680px ou mais mantém duas colunas de parágrafos e três de destaques (como no mockup)', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await open(page);
    const m = await page.evaluate(() => ({
      body: document.querySelector('#about .section__body').getBoundingClientRect().width,
      pLefts: new Set([...document.querySelectorAll('.about__paragraph')].map((p) => Math.round(p.getBoundingClientRect().left))).size,
      factLefts: new Set([...document.querySelectorAll('.about__facts-list li')].map((p) => Math.round(p.getBoundingClientRect().left))).size,
    }));
    expect(m.body).toBeGreaterThanOrEqual(680);
    expect([m.pLefts, m.factLefts]).toEqual([2, 3]);
  });

  for (const [width, height] of [[1024, 768], [430, 932], [390, 844]]) {
    test(`${width}px: conteúdo abaixo de 680px empilha parágrafos e destaques`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const m = await page.evaluate(() => ({
        body: document.querySelector('#about .section__body').getBoundingClientRect().width,
        pLefts: new Set([...document.querySelectorAll('.about__paragraph')].map((p) => Math.round(p.getBoundingClientRect().left))).size,
        factLefts: new Set([...document.querySelectorAll('.about__facts-list li')].map((p) => Math.round(p.getBoundingClientRect().left))).size,
      }));
      expect(m.body).toBeLessThan(680);
      expect([m.pLefts, m.factLefts]).toEqual([1, 1]);
    });
  }

  test('sem JavaScript e com movimento reduzido o conteúdo está completo e visível', async ({ browser }) => {
    for (const opts of [{ javaScriptEnabled: false }, { reducedMotion: 'reduce' }]) {
      const ctx = await browser.newContext(opts);
      const page = await ctx.newPage();
      await open(page, { js: opts.javaScriptEnabled !== false });
      const m = await page.locator('#about').evaluate((el) => ({
        opacity: [...el.querySelectorAll('*')].every((e) => getComputedStyle(e).opacity === '1'),
        texts: el.querySelectorAll('.about__paragraph').length + el.querySelectorAll('.about__facts-list li').length,
        anims: el.getAnimations({ subtree: true }).length,
      }));
      expect(m).toEqual({ opacity: true, texts: 7, anims: 0 });
      await ctx.close();
    }
  });

  test('a navegação leva ao Sobre, marca o link e passa o foco à seção', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const errors = await open(page);
    await page.locator('.site-nav__link[href="#about"]').click();
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById('about').getBoundingClientRect().top))).toBe(80);
    await expect(page.locator('.site-nav__link[href="#about"]')).toHaveAttribute('aria-current', 'location');
    await expect(page.locator('#about')).toBeFocused();
    expect(errors).toEqual([]);
  });

  test('tema claro: filetes e textos com as cores do tema', async ({ page }) => {
    await open(page, { theme: 'light' });
    const m = await page.evaluate(() => {
      const v = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
      const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
      return {
        reading: getComputedStyle(document.querySelector('.about__paragraph')).color === rgb(v('--c-reading')),
        rule: getComputedStyle(document.querySelector('.about__paragraph')).borderTopColor === rgb(v('--c-borderStrong')),
        section: getComputedStyle(document.querySelector('#about .section__rule'), '::before').backgroundColor === rgb(v('--c-border')),
      };
    });
    expect(m).toEqual({ reading: true, rule: true, section: true });
  });
});

// ---------------------------------------------------------------------------------------------
// 10.5C.2: Experiência e linha do tempo profissional.
const EXP = { pt: json('../../src/i18n/pt-BR/experience.json'), en: json('../../src/i18n/en-US/experience.json') };
const JOBS = ['dadosfera', 'confi', 'sicoob'];

/** Geometria da linha do tempo: nós, períodos e o filete de cada item até o nó seguinte. */
const timeline = (page) => page.evaluate(() => {
  const items = [...document.querySelectorAll('.timeline > li')];
  return items.map((li) => {
    const box = li.getBoundingClientRect();
    const node = li.querySelector('.tl-node').getBoundingClientRect();
    const period = li.querySelector('.tl-period').getBoundingClientRect();
    const first = li.querySelector('.tl-employer, .tl-note').getBoundingClientRect();
    const line = getComputedStyle(li, '::before');
    return {
      kind: li.classList.contains('tl-item--note') ? 'note' : 'job',
      nodeX: node.left + node.width / 2,
      nodeY: node.top + node.height / 2,
      node: { w: node.width, h: node.height },
      period: { left: period.left, right: period.right, top: period.top, bottom: period.bottom, cy: (period.top + period.bottom) / 2 },
      first: { left: first.left, top: first.top },
      line: line.content === 'none' ? null : {
        x: box.left + parseFloat(line.left) + 0.5,
        start: box.top + parseFloat(line.top),
        end: box.bottom - parseFloat(line.bottom),
        color: line.backgroundColor,
      },
    };
  });
});

test.describe('Experiência (10.5C.2)', () => {
  test('estrutura: section rotulada, h3 por cargo, lista ordenada com cargos, formação e idiomas', async ({ page }) => {
    await open(page);
    const s = await page.locator('#experience').evaluate((el) => ({
      labelledby: el.getAttribute('aria-labelledby'),
      tabindex: el.getAttribute('tabindex'),
      lastIsFrame: el.lastElementChild.classList.contains('focus-frame'),
      number: el.querySelector('.section__number').textContent,
      items: el.querySelectorAll('.timeline > li').length,
      h3: el.querySelectorAll('h3').length,
      nodesHidden: [...el.querySelectorAll('.tl-node')].every((n) => n.getAttribute('aria-hidden') === 'true'),
    }));
    expect(s).toEqual({ labelledby: 'experience-title', tabindex: '-1', lastIsFrame: true, number: '02', items: 5, h3: 3, nodesHidden: true });
    expect(await page.evaluate(() => [...document.querySelectorAll('main > section')].map((x) => x.id))).toEqual(['home', 'about', 'experience', 'work', 'skills', 'contact']);
    // Hierarquia: um h1; h2 de Sobre, Experiência, Projetos e Competências; h3 dos cargos, dos
    // cases e das categorias abaixo do h2 da seção.
    expect(await page.evaluate(() => [...document.querySelectorAll('h1, h2, h3')].map((h) => h.tagName))).toEqual(['H1', 'H2', 'H2', 'H3', 'H3', 'H3', 'H2', 'H3', 'H3', 'H3', 'H3', 'H2', 'H3', 'H3', 'H3', 'H3', 'H3', 'H2']);
  });

  for (const lang of ['pt', 'en']) {
    test(`${lang}: textos e períodos exatamente como aprovados, com <time datetime>`, async ({ page }) => {
      await open(page, { lang });
      const t = EXP[lang];
      expect(await visibleText(page, '#experience h2')).toBe(t['exp.title']);
      expect(await visibleText(page, '.exp__intro')).toBe(t['exp.intro']);
      const jobs = await page.locator('.tl-item--job').evaluateAll((els) => els.map((li) => {
        const v = (q) => li.querySelector(q).innerText.replace(/\s+/g, ' ').trim();
        const period = [...li.querySelector('.tl-period').children].find((s) => getComputedStyle(s).display !== 'none');
        return {
          period: period.textContent,
          times: [...period.querySelectorAll('time')].map((x) => x.getAttribute('datetime')),
          employer: v('.tl-employer'),
          role: v('.tl-role'),
          place: v('.tl-place'),
          items: [...li.querySelectorAll('li')].map((x) => x.innerText.trim()),
        };
      }));
      JOBS.forEach((id, i) => {
        expect(jobs[i].period, id).toBe(t[`exp.${id}.period`]);
        expect(jobs[i].times, id).toEqual([t[`exp.${id}.start`], t[`exp.${id}.end`]].filter(Boolean));
        expect(jobs[i].employer, id).toBe(t[`exp.${id}.employer`]);
        expect(jobs[i].role, id).toBe(t[`exp.${id}.role`]);
        expect(jobs[i].place, id).toBe(t[`exp.${id}.place`].toUpperCase());
      });
      const range = (n) => Array.from({ length: n }, (_, i) => i + 1);
      expect(jobs[0].items).toEqual([...range(5).map((i) => t[`exp.dadosfera.data.${i}`]), ...range(5).map((i) => t[`exp.dadosfera.sol.${i}`])]);
      expect(jobs[1].items).toEqual(range(2).map((i) => t[`exp.confi.${i}`]));
      expect(jobs[2].items).toEqual(range(1).map((i) => t[`exp.sicoob.${i}`]));
      await expect(page.getByRole('list', { name: t['exp.dadosfera.data.title'] })).toHaveCount(1);
      await expect(page.getByRole('list', { name: t['exp.dadosfera.sol.title'] })).toHaveCount(1);
      const notes = await page.locator('.tl-item--note').evaluateAll((els) => els.map((li) => [li.querySelector('.tl-period').innerText.trim(), li.querySelector('.tl-note').innerText.trim()]));
      expect(notes).toEqual([[t['exp.edu.title'].toUpperCase(), t['exp.edu.degree']], [t['exp.lang.title'].toUpperCase(), t['exp.lang.text']]]);
      // Links dos cases: destinos definitivos (a 10.5D cria os cases e liga a abertura).
      const links = await page.locator('.tl-links a').evaluateAll((els) => els.map((a) => [a.getAttribute('href'), a.innerText.trim()]));
      expect(links).toEqual([['#work-real-estate', t['exp.dadosfera.link.re']], ['#work-healthcare', t['exp.dadosfera.link.hc']]]);
      await expect(page.getByRole('link', { name: t['exp.dadosfera.link.re'] })).toHaveCount(1);
    });
  }

  test('1440: período, nó e conteúdo em colunas; filete contínuo do primeiro ao último nó', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const tl = await timeline(page);
    const x = tl[0].nodeX;
    for (const [i, it] of tl.entries()) {
      expect(Math.abs(it.nodeX - x), `nó ${i}`).toBeLessThan(0.6);
      expect(it.period.right, `período ${i}`).toBeLessThan(it.nodeX);
      expect(it.first.left, `conteúdo ${i}`).toBeGreaterThan(it.nodeX);
      // Período e nó centrados na primeira linha de referência (tolerância de 2px).
      if (it.kind === 'note') expect(Math.abs(it.period.cy - it.nodeY), `centro ${i}`).toBeLessThan(2);
      if (i < tl.length - 1) {
        expect(Math.abs(it.line.x - x), `filete ${i}`).toBeLessThan(0.6);
        expect(Math.abs(it.line.start - it.nodeY), `início ${i}`).toBeLessThan(1);
        expect(Math.abs(it.line.end - tl[i + 1].nodeY), `fim ${i}`).toBeLessThan(1);
      } else expect(it.line).toBeNull();
    }
    // Espaço entre os cargos (48) e entre formação e idiomas (24).
    const gaps = await page.locator('.timeline > li').evaluateAll((els) => els.slice(1).map((li) => parseFloat(getComputedStyle(li).marginTop)));
    expect(gaps).toEqual([48, 48, 48, 24]);
    // As duas frentes da Dadosfera lado a lado.
    expect(await page.locator('.tl-group').evaluateAll((els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().left))).size)).toBe(2);
  });

  for (const [width, height] of [[1024, 768], [390, 844], [320, 720]]) {
    test(`${width}px: conteúdo abaixo de 640px põe o período acima do cargo, ao lado do nó`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const tl = await timeline(page);
      for (const [i, it] of tl.entries()) {
        expect(it.period.left, `período ${i}`).toBeGreaterThan(it.nodeX);
        expect(it.first.top, `abaixo ${i}`).toBeGreaterThanOrEqual(it.period.bottom - 0.5);
        expect(Math.abs(it.period.cy - it.nodeY), `centro ${i}`).toBeLessThan(1.5);
        if (i < tl.length - 1) expect(Math.abs(it.line.end - tl[i + 1].nodeY), `fim ${i}`).toBeLessThan(1);
      }
      // Frentes da Dadosfera empilhadas abaixo de 560px.
      expect(await page.locator('.tl-group').evaluateAll((els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().left))).size)).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    });
  }

  test('nós: atual cheio com halo, anteriores vazados, losango cinza; 12px', async ({ page }) => {
    await open(page);
    const n = await page.locator('.tl-node').evaluateAll((els) => els.map((e) => {
      const cs = getComputedStyle(e);
      return { bg: cs.backgroundColor, border: cs.borderTopWidth, shadow: cs.boxShadow !== 'none', transform: cs.transform, w: e.offsetWidth };
    }));
    const accent = await page.evaluate(() => getComputedStyle(document.querySelector('.tl-node')).borderTopColor);
    expect(n[0]).toMatchObject({ bg: accent, shadow: true, w: 12 });
    for (const i of [1, 2]) expect(n[i]).toMatchObject({ shadow: false, border: '2px', w: 12 });
    expect(n[1].bg).not.toBe(accent);
    for (const i of [3, 4]) expect(n[i].transform).not.toBe('none');
  });

  test('links dos cases: alvo de 32px no desktop e 44px abaixo de 1100px, sublinhado e seta decorativa', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const h = () => page.locator('.tl-links a').evaluateAll((els) => els.map((a) => a.getBoundingClientRect().height));
    expect((await h()).every((v) => v >= 32)).toBe(true);
    const a = await page.locator('.tl-links a').first().evaluate((el) => ({ deco: getComputedStyle(el).textDecorationLine, icon: el.querySelector('svg').getAttribute('aria-hidden') }));
    expect(a).toEqual({ deco: 'underline', icon: 'true' });
    await page.setViewportSize({ width: 1099, height: 900 });
    expect((await h()).every((v) => v >= 44)).toBe(true);
  });

  test('revelação: blocos entram uma vez ao aparecer; o halo contínuo existe apenas no cargo atual', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const state = () => page.locator('#experience .section__body [data-reveal]').evaluateAll((els) => els.map((e) => [e.classList.contains('is-revealed'), getComputedStyle(e).opacity]));
    // Fora da janela: ainda não revelados.
    expect((await state()).every(([r, o]) => !r && o === '0')).toBe(true);
    await page.locator('.tl-item--current').scrollIntoViewIfNeeded();
    await expect.poll(async () => (await state())[1][0]).toBe(true);
    await expect.poll(async () => (await page.locator('.tl-item--current').evaluate((e) => getComputedStyle(e).opacity))).toBe('1');
    const ring = await page.locator('.tl-node--current').evaluate((el) => el.getAnimations({ subtree: true }).map((a) => ({ name: a.animationName, iterations: a.effect.getTiming().iterations, duration: a.effect.getTiming().duration })));
    expect(ring).toEqual([{ name: expect.stringContaining('tl-ring'), iterations: Infinity, duration: 2400 }]);
    expect(await page.locator('.tl-node:not(.tl-node--current)').evaluateAll((els) => els.flatMap((e) => e.getAnimations({ subtree: true })).length)).toBe(0);
    // O último item, ainda fora da janela, só aparece quando se rola até ele (10.5H.1).
    expect((await state()).at(-1)).toEqual([false, '0']);
    await page.locator('#experience .tl-item').last().scrollIntoViewIfNeeded();
    await expect.poll(async () => (await state()).every(([r, o]) => r && o === '1')).toBe(true);
  });

  test('reforço em CSS: se o script de revelação não rodar, o conteúdo aparece sozinho depois de 4s', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    // Sem a marca do script e com um bloco que ele não conhece: só a regra CSS pode revelá-lo.
    await page.evaluate(() => {
      document.documentElement.removeAttribute('data-reveal-ready');
      const p = Object.assign(document.createElement('p'), { id: 'teste-reveal', textContent: 'x' });
      p.setAttribute('data-reveal', '');
      document.querySelector('#experience .section__body').prepend(p);
    });
    const opacity = () => page.locator('#teste-reveal').evaluate((e) => getComputedStyle(e).opacity);
    await page.waitForTimeout(1000);
    expect(await opacity()).toBe('0');
    await expect.poll(opacity, { timeout: 5000 }).toBe('1');
    expect(await page.locator('#teste-reveal').evaluate((e) => e.classList.contains('is-revealed'))).toBe(false);
  });

  test('impressão: o conteúdo revelável aparece inteiro, mesmo antes da revelação', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.emulateMedia({ media: 'print' });
    expect(await page.locator('#experience [data-reveal]').evaluateAll((els) => els.every((e) => getComputedStyle(e).opacity === '1'))).toBe(true);
    // Divisores como bordas: fundos costumam ser omitidos no papel.
    const lines = await page.evaluate(() => [getComputedStyle(document.querySelector('#experience')).borderTopColor, getComputedStyle(document.querySelector('#experience .section__body')).borderLeftColor]);
    for (const c of lines) expect(c).not.toBe('rgba(0, 0, 0, 0)');
  });

  test('carga direta em #experience: a seção abre revelada e com o link ativo', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/#experience');
    await expect.poll(() => page.locator('.tl-item--current').evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
    await expect.poll(() => page.evaluate(() => document.querySelector('.site-nav__link[aria-current]')?.getAttribute('href'))).toBe('#experience');
  });

  test('sem IntersectionObserver: tudo revelado de imediato', async ({ page }) => {
    await page.addInitScript(() => { delete window.IntersectionObserver; });
    await open(page);
    expect(await page.locator('#experience [data-reveal]').evaluateAll((els) => els.every((e) => e.classList.contains('is-revealed')))).toBe(true);
  });

  test('tema claro: período em accent, filete e losango nas cores do tema', async ({ page }) => {
    await open(page, { theme: 'light' });
    const m = await page.evaluate(() => {
      const v = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
      const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
      const li = document.querySelector('.tl-item');
      return {
        period: getComputedStyle(document.querySelector('.tl-period')).color === rgb(v('--c-accent')),
        line: getComputedStyle(li, '::before').backgroundColor === rgb(v('--c-borderStrong')),
        diamond: getComputedStyle(document.querySelector('.tl-node--note')).borderTopColor === rgb(v('--c-muted')),
        role: getComputedStyle(document.querySelector('.tl-role')).color === rgb(v('--c-reading')),
      };
    });
    expect(m).toEqual({ period: true, line: true, diamond: true, role: true });
  });

  // Critério obrigatório de aceite da 10.5D (decisão do proprietário, 2026-12-20), ativado na
  // 10.5D: os dois links levam aos cases e os abrem, por clique e por teclado, sem perder o foco.
  test('10.5D: os links da Experiência levam aos cases correspondentes e os abrem', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    for (const slug of ['real-estate', 'healthcare']) {
      const link = page.locator(`.tl-links a[href="#work-${slug}"]`);
      await link.click();
      await expect(page.locator(`#work-${slug} details`)).toHaveAttribute('open', '');
      await expect(page.locator(`#work-${slug}`)).toBeInViewport();
      // Sob o header: topo do case a 64 + 16px.
      await expect.poll(() => page.locator(`#work-${slug}`).evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(80);
      expect(await page.evaluate(() => location.hash)).toBe(`#work-${slug}`);
    }
    // Teclado: Enter no link abre o case (mesmo fechado antes) e o Tab seguinte vai ao summary dele.
    await page.locator('#work-real-estate summary').click();
    await expect(page.locator('#work-real-estate details')).not.toHaveAttribute('open', '');
    const link = page.locator('.tl-links a[href="#work-real-estate"]');
    await link.focus();
    await link.press('Enter');
    await expect(page.locator('#work-real-estate details')).toHaveAttribute('open', '');
    await expect.poll(() => page.locator('#work-real-estate').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(80);
    await page.keyboard.press('Tab');
    await expect(page.locator('#work-real-estate summary')).toBeFocused();
  });

  test('sem JavaScript e com movimento reduzido: tudo visível desde o início, sem pulso', async ({ browser }) => {
    for (const opts of [{ javaScriptEnabled: false }, { reducedMotion: 'reduce' }]) {
      const ctx = await browser.newContext({ ...opts, viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await open(page, { js: opts.javaScriptEnabled !== false });
      // O Chrome pode iniciar os links com a cor padrão e levá-los à do site em 120 ms, na carga (L-18):
      // só essa transição de cor pode estar em curso, e ela precisa acabar. Com movimento reduzido, nenhuma.
      const running = () => page.locator('#experience').evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running')
        .map((a) => `${a.animationName ?? a.transitionProperty} ${a.effect.target.matches('a.text-link') ? 'link' : a.effect.target.className}`));
      const m = await page.locator('#experience').evaluate((el) => ({
        opacity: [...el.querySelectorAll('[data-reveal]')].every((e) => getComputedStyle(e).opacity === '1' && getComputedStyle(e).transform === 'none'),
      }));
      expect({ ...m, running: (await running()).filter((a) => opts.reducedMotion || a !== 'color link') }, JSON.stringify(opts)).toEqual({ opacity: true, running: [] });
      await expect.poll(running).toEqual([]);
      await ctx.close();
    }
  });

  test('se o header não ficar pronto (data-js removido), o conteúdo aparece sem esperar', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.evaluate(() => document.documentElement.removeAttribute('data-js'));
    expect(await page.locator('#experience [data-reveal]').evaluateAll((els) => els.every((e) => getComputedStyle(e).opacity === '1'))).toBe(true);
  });

  test('a navegação leva à Experiência, marca o link e passa o foco à seção; Tab alcança os links dos cases', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const errors = await open(page);
    await page.locator('.site-nav__link[href="#experience"]').click();
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById('experience').getBoundingClientRect().top))).toBe(80);
    await expect(page.locator('.site-nav__link[href="#experience"]')).toHaveAttribute('aria-current', 'location');
    await expect(page.locator('#experience')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('.tl-links a').first()).toBeFocused();
    expect(await page.evaluate(() => [getComputedStyle(document.activeElement).outlineStyle, getComputedStyle(document.activeElement).outlineWidth])).toEqual(['solid', '2px']);
    await page.keyboard.press('Tab');
    await expect(page.locator('.tl-links a').nth(1)).toBeFocused();
    expect(errors).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------
// 10.5C.3: integração (12 larguras x 2 temas x 2 idiomas) e acessibilidade estrutural.
const VIEWPORTS = [[320, 720], [390, 844], [430, 932], [760, 1024], [761, 1024], [768, 1024], [860, 1024], [861, 1024], [1024, 768], [1279, 900], [1440, 900], [1920, 1080]];

test.describe('integração das seções (10.5C.3)', () => {
  for (const lang of ['pt', 'en']) {
    for (const theme of ['dark', 'light']) {
      test(`Sobre e Experiência sem transbordamento, com estrutura por faixa (${lang}, ${theme})`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const errors = await open(page, { lang, theme });
        for (const [width, height] of VIEWPORTS) {
          await page.setViewportSize({ width, height });
          const m = await page.evaluate(() => {
            const out = { scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth, sections: [] };
            for (const s of document.querySelectorAll('#about, #experience')) {
              const body = s.querySelector('.section__body');
              const label = s.querySelector('.section__label').getBoundingClientRect();
              const b = body.getBoundingClientRect();
              // Nenhum descendente do conteúdo passa das bordas do bloco (1px de tolerância).
              const escaped = [...body.querySelectorAll('*')].filter((e) => e.getClientRects().length).filter((e) => {
                const r = e.getBoundingClientRect();
                return r.width > 0 && (r.left < b.left - 1 || r.right > b.right + 1);
              }).map((e) => e.className || e.tagName).slice(0, 3);
              // Texto cortado: elemento de texto mais largo que a própria caixa.
              const clipped = [...s.querySelectorAll('p, h2, h3, li, a')].filter((e) => e.getClientRects().length && e.scrollWidth > e.clientWidth + 1).map((e) => e.className || e.tagName).slice(0, 3);
              out.sections.push({ id: s.id, twoCols: b.left >= label.right - 1 && b.top < label.bottom, escaped, clipped, labelInside: label.left >= 0 && label.right <= innerWidth });
            }
            return out;
          });
          const tag = `${width}`;
          expect(m.scroll, tag).toBe(0);
          for (const s of m.sections) {
            expect(s.twoCols, `${tag} ${s.id}`).toBe(width > 900);
            expect(s.escaped, `${tag} ${s.id}`).toEqual([]);
            expect(s.clipped, `${tag} ${s.id}`).toEqual([]);
            expect(s.labelInside, `${tag} ${s.id}`).toBe(true);
          }
          const tl = await timeline(page);
          for (let i = 0; i < tl.length - 1; i += 1) {
            expect(Math.abs(tl[i].line.end - tl[i + 1].nodeY), `${tag} filete ${i}`).toBeLessThan(1);
            expect(Math.abs(tl[i].line.x - tl[i + 1].nodeX), `${tag} eixo ${i}`).toBeLessThan(0.6);
          }
        }
        expect(errors).toEqual([]);
      });
    }
  }

  test('acessibilidade estrutural: marcos, títulos, listas, nomes e decoração fora da árvore', async ({ page }) => {
    await open(page);
    const tree = await page.locator('main').ariaSnapshot();
    // Regiões rotuladas pelos títulos; listas nomeadas; links com nome; decoração ausente.
    expect(tree).toContain('region "Sobre"');
    expect(tree).toContain('region "Experiência profissional"');
    expect(tree).toContain('heading "Dadosfera" [level=3]');
    expect(tree).toContain('list "Em destaque"');
    expect(tree).toContain('list "Engenharia de dados"');
    expect(tree).toContain('link "Ver o case Real Estate Data Platform"');
    expect(tree).not.toMatch(/\b0[12]\b/);
    expect(tree).not.toContain('About');
    expect(tree).not.toContain('Professional experience');
    // Nenhum id duplicado na página.
    expect(await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); })).toEqual([]);
    // aria-labelledby aponta para ids existentes.
    expect(await page.evaluate(() => [...document.querySelectorAll('[aria-labelledby]')].filter((e) => e.getAttribute('aria-labelledby').split(' ').filter(Boolean).some((id) => !document.getElementById(id))).length)).toBe(0);
  });

  test('em EN, as regiões e listas têm os nomes em inglês e o lang de cada texto é en-US', async ({ page }) => {
    await open(page, { lang: 'en' });
    const tree = await page.locator('main').ariaSnapshot();
    expect(tree).toContain('region "About"');
    expect(tree).toContain('region "Professional experience"');
    expect(tree).toContain('list "Highlights"');
    expect(tree).not.toContain('Sobre');
    expect(await page.locator('#experience [data-l="en"]').evaluateAll((els) => els.every((e) => e.lang === 'en-US'))).toBe(true);
  });

  test('foco: Sobre e Experiência pelo menu recolhido, só com o teclado, recebem o indicador do FocusFrame abaixo do header', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    for (const id of ['about', 'experience']) {
      await page.locator('[data-menu-toggle]').press('Enter');
      await page.locator(`.site-nav__link[href="#${id}"]`).press('Enter');
      await expect(page.locator(`#${id}`)).toBeFocused();
      const m = await page.evaluate((sel) => {
        const frame = document.querySelector(`${sel} > .focus-frame`);
        const top = frame.querySelector('.focus-frame__top').getBoundingClientRect().top;
        return { display: getComputedStyle(frame).display, top, header: document.querySelector('.site-header').getBoundingClientRect().bottom };
      }, `#${id}`);
      expect(m.display, id).toBe('block');
      expect(m.top, id).toBeGreaterThanOrEqual(m.header - 0.5);
    }
  });

  test('seção ativa: Sobre, Experiência, Projetos e Competências ao rolar; no fim da página, a última seção existente', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const active = () => page.evaluate(() => document.querySelector('.site-nav__link[aria-current]')?.getAttribute('href') ?? null);
    expect(await active()).toBeNull();
    await page.evaluate(() => window.scrollTo(0, document.getElementById('about').offsetTop - 100));
    await expect.poll(active).toBe('#about');
    await page.evaluate(() => window.scrollTo(0, document.getElementById('experience').offsetTop - 100));
    await expect.poll(active).toBe('#experience');
    await page.evaluate(() => window.scrollTo(0, document.getElementById('work').offsetTop - 100));
    await expect.poll(active).toBe('#work');
    await page.evaluate(() => window.scrollTo(0, document.getElementById('skills').offsetTop - 100));
    await expect.poll(active).toBe('#skills');
    // No fim da página vale Contato (10.5F), mesmo que seu topo não alcance a linha de 35%.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(active).toBe('#contact');
  });
});
