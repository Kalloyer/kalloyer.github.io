// 10.5B.3: pipeline do hero, A1 e decorações (DESIGN.md 2, 5, 6 e 9; CONTENT_ARCHITECTURE 7.2;
// decisões 1A a 5A de 2026-12-20).
import { test, expect } from '@playwright/test';

const ORIGIN = 'http://127.0.0.1:4178';
// As 7 larguras e os limites de troca de layout (760/761 e 1279/1280).
const VIEWPORTS = [
  [320, 720],
  [390, 844],
  [430, 932],
  [760, 1024],
  [761, 1024],
  [768, 1024],
  [1024, 768],
  [1279, 900],
  [1280, 900],
  [1440, 900],
  [1920, 1080],
];
const CYAN = 'rgb(0, 170, 252)';
const INACTIVE = { dark: 'rgb(42, 55, 69)', light: 'rgb(131, 142, 146)' };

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

const luminance = ([r, g, b]) => {
  const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const rgb = (css) => css.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
const contrast = (a, b) => {
  const [hi, lo] = [luminance(rgb(a)), luminance(rgb(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test.describe('estrutura e acessibilidade', () => {
  test('dois SVGs próprios com os mesmos seis nós, núcleo, conexões, rota ativa e pulsos', async ({ page }) => {
    await open(page);
    await expect(page.locator('.pipeline')).toHaveAttribute('aria-hidden', 'true');
    const svgs = await page.locator('.pipeline__svg').evaluateAll((els) => els.map((svg) => ({
      viewBox: svg.getAttribute('viewBox'),
      nodes: svg.querySelectorAll('.pipe-node').length,
      core: svg.querySelectorAll('.pipe-node--core').length,
      activeNodes: svg.querySelectorAll('.pipe-node--active').length,
      lines: svg.querySelectorAll('.pipe-line').length,
      activeLines: svg.querySelectorAll('.pipe-line--active').length,
      rings: svg.querySelectorAll('.pipe-ring').length,
      beamsIn: svg.querySelectorAll('.pipe-beam--in').length,
      beamsOut: svg.querySelectorAll('.pipe-beam--out').length,
      icons: [...svg.querySelectorAll('.pipe-icon')].map((i) => [...i.classList].find((c) => c.startsWith('lucide-'))),
      external: [...svg.querySelectorAll('*')].some((el) => el.hasAttribute('href') || el.tagName === 'script' || el.tagName === 'image'),
    })));
    const icons = ['lucide-panels-top-left', 'lucide-code-xml', 'lucide-file-text', 'lucide-layers-2', 'lucide-chart-no-axes-column', 'lucide-panel-top', 'lucide-message-square'];
    for (const [i, viewBox] of ['0 0 560 400', '0 0 300 150'].entries()) {
      expect(svgs[i]).toEqual({
        viewBox, nodes: 7, core: 1, activeNodes: 1, lines: 6, activeLines: 2, rings: 2, beamsIn: 3, beamsOut: 3, icons, external: false,
      });
    }
  });

  test('o diagrama fica fora da árvore de acessibilidade e da ordem de foco', async ({ page }) => {
    await open(page);
    const tree = await page.locator('section#home').ariaSnapshot();
    expect(tree).not.toMatch(/img|graphics/);
    expect(await page.locator('.pipeline [tabindex], .pipeline a, .pipeline button').count()).toBe(0);
    expect(await page.locator('.pipeline svg[focusable="false"]').count()).toBe(2);
  });
});

test.describe('layout nas 7 larguras x 2 temas x 2 idiomas', () => {
  for (const lang of ['pt', 'en']) {
    for (const theme of ['dark', 'light']) {
      test(`pipeline completo, sem transbordar (${lang}, ${theme})`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const errors = await open(page, { lang, theme });
        for (const [width, height] of VIEWPORTS) {
          await page.setViewportSize({ width, height });
          const m = await page.evaluate(() => {
            const r = (el) => el.getBoundingClientRect();
            const visible = [...document.querySelectorAll('.pipeline__svg')].filter((el) => el.getClientRects().length);
            const svg = visible[0];
            const nodes = [...svg.querySelectorAll('.pipe-node > rect')].map(r);
            return {
              count: visible.length,
              variant: svg.classList.contains('pipeline__svg--full') ? 'full' : 'compact',
              svg: r(svg),
              nodes,
              grid: r(document.querySelector('.hero__grid')),
              text: r(document.querySelector('.hero__text')),
              actions: r(document.querySelector('.hero__actions')),
              scrollW: document.documentElement.scrollWidth,
              clientW: document.documentElement.clientWidth,
              heroBottom: r(document.querySelector('.hero')).bottom,
              nameOverflow: [...document.querySelectorAll('.hero__text > *')].some((el) => el.scrollWidth > el.clientWidth + 0.5),
              halo: r([...document.querySelectorAll('.pipe-halo')].find((el) => el.getClientRects().length)),
            };
          });
          const tag = `${width}`;
          expect(m.count, tag).toBe(1);
          expect(m.scrollW, tag).toBeLessThanOrEqual(m.clientW);
          expect(m.svg.right, tag).toBeLessThanOrEqual(m.grid.right + 0.5);
          expect(m.svg.left, tag).toBeGreaterThanOrEqual(m.grid.left - 0.5);
          expect(m.svg.bottom, tag).toBeLessThanOrEqual(m.heroBottom);
          expect(m.nodes.length, tag).toBe(7);
          expect(m.nameOverflow, tag).toBe(false);
          // Com o pipeline abaixo das ações, o brilho não sobe sobre os botões.
          if (width <= 1279) expect(m.halo.top, tag).toBeGreaterThanOrEqual(m.actions.bottom - 0.5);
          for (const n of m.nodes) expect(n.width, tag).toBeGreaterThan(20);
          if (width <= 760) {
            expect(m.variant, tag).toBe('compact');
            expect(m.svg.width, tag).toBeLessThanOrEqual(340);
            expect(Math.abs(m.svg.left + m.svg.width / 2 - (m.grid.left + m.grid.width / 2)), tag).toBeLessThan(1);
            expect(Math.round(m.svg.top - m.actions.bottom), tag).toBe(28);
          } else if (width <= 1279) {
            expect(m.variant, tag).toBe('full');
            expect(m.svg.width, tag).toBeLessThanOrEqual(560);
            expect(Math.abs(m.svg.left - m.text.left), tag).toBeLessThan(0.5);
            expect(Math.round(m.svg.top - m.text.bottom), tag).toBe(40);
          } else {
            expect(m.variant, tag).toBe('full');
            expect(m.svg.width, tag).toBeLessThanOrEqual(520);
            expect(m.svg.left, tag).toBeGreaterThan(m.text.right);
            expect(m.svg.top, tag).toBeLessThan(m.text.bottom);
          }
        }
        expect(errors).toEqual([]);
      });
    }
  }

  test('1440: geometria da captura homologada (escala 520/560)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const m = await page.evaluate(() => {
      const svg = document.querySelector('.pipeline__svg--full');
      const r = (el) => el.getBoundingClientRect();
      const box = r(svg);
      const core = r(svg.querySelector('.pipe-node--core rect'));
      const first = r(svg.querySelector('.pipe-node rect'));
      return { x: box.x, w: box.width, core: core.width, node: first.width, nodeX: first.x - box.x };
    });
    expect(m.x).toBe(840);
    expect(m.w).toBe(520);
    expect(m.node).toBeCloseTo(56 * 520 / 560, 1);
    expect(m.core).toBeCloseTo(84 * 520 / 560, 1);
    expect(m.nodeX).toBeCloseTo(48 * 520 / 560, 1);
  });
});

test.describe('cores por tema e A1', () => {
  for (const theme of ['dark', 'light']) {
    test(`${theme}: inativos em pipelineInactive; rota ativa, núcleo e nó ativo em ciano`, async ({ page }) => {
      await open(page, { theme });
      const c = await page.evaluate(() => {
        const svg = document.querySelector('.pipeline__svg--full');
        const s = (q, prop = 'stroke') => [...svg.querySelectorAll(q)].map((el) => getComputedStyle(el)[prop]);
        return {
          bg: getComputedStyle(document.body).backgroundColor,
          surface: getComputedStyle(svg.querySelector('.pipe-node rect')).fill,
          inactiveLines: s('.pipe-line:not(.pipe-line--active)'),
          activeLines: s('.pipe-line--active'),
          inactiveNodes: s('.pipe-node:not(.pipe-node--active):not(.pipe-node--core) > rect'),
          activeNode: s('.pipe-node--active > rect'),
          core: s('.pipe-node--core > rect'),
          rings: s('.pipe-ring'),
          beams: s('.pipe-beam'),
          activeIcon: getComputedStyle(svg.querySelector('.pipe-node--active .pipe-icon')).color,
          inactiveWidth: getComputedStyle(svg.querySelector('.pipe-line:not(.pipe-line--active)')).strokeWidth,
          coreFilter: getComputedStyle(svg.querySelector('.pipe-node--core > rect')).filter,
          widths: [getComputedStyle(svg.querySelector('.pipe-line--active')).strokeWidth, getComputedStyle(svg.querySelector('.pipe-node--active rect')).strokeWidth, getComputedStyle(svg.querySelector('.pipe-node rect')).strokeWidth],
        };
      });
      expect(new Set(c.inactiveLines)).toEqual(new Set([INACTIVE[theme]]));
      expect(new Set(c.inactiveNodes)).toEqual(new Set([INACTIVE[theme]]));
      expect(new Set([...c.activeLines, ...c.activeNode, ...c.core, ...c.rings, ...c.beams, c.activeIcon])).toEqual(new Set([CYAN]));
      // Linhas ativa e inativas com o mesmo traço (1,5), como no protótipo; a distinção da rota
      // ativa vem da cor, dos anéis, do nó ativo (borda de 1,5 contra 1 nos inativos) e dos pulsos.
      expect(c.widths).toEqual(['1.5px', '1.5px', '1px']);
      expect(c.inactiveWidth).toBe('1.5px');
      // Brilho do núcleo: drop-shadow em ciano (color-mix aceito pelo navegador).
      expect(c.coreFilter).toMatch(/drop-shadow/);
      if (theme === 'light') {
        expect(contrast(INACTIVE.light, c.bg)).toBeGreaterThan(3.1);
        expect(contrast(INACTIVE.light, c.surface)).toBeGreaterThan(3.3);
      }
    });
  }
});

test.describe('movimento (motion.hero, decisões 3A e 4A)', () => {
  test('entrada nos tempos de motion.hero e pulsos com duas passadas que terminam', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const t = await page.evaluate(() => {
      const svg = document.querySelector('.pipeline__svg--full');
      const anim = (q) => [...svg.querySelectorAll(q)].map((el) => {
        const a = el.getAnimations()[0];
        const timing = a.effect.getComputedTiming();
        return { name: a.animationName, delay: timing.delay, duration: timing.duration, iterations: timing.iterations, end: timing.endTime };
      });
      return {
        left: anim('.pipe-in--left'),
        lines: anim('.pipe-in--lines'),
        core: anim('.pipe-in--core'),
        right: anim('.pipe-in--right'),
        beamsIn: anim('.pipe-beam--in'),
        beamsOut: anim('.pipe-beam--out'),
      };
    });
    const one = (list) => [...new Set(list.map((a) => JSON.stringify(a)))].map((s) => JSON.parse(s));
    expect(one(t.left)).toEqual([{ name: 'pipe-node', delay: 700, duration: 500, iterations: 1, end: 1200 }]);
    expect(one(t.lines)).toEqual([{ name: 'pipe-fade', delay: 850, duration: 500, iterations: 1, end: 1350 }]);
    expect([...new Set(t.core.map((a) => a.delay))]).toEqual([950]);
    expect(new Set(t.core.map((a) => a.name))).toEqual(new Set(['pipe-fade', 'pipe-node']));
    expect(one(t.right)).toEqual([{ name: 'pipe-node', delay: 1100, duration: 500, iterations: 1, end: 1600 }]);
    // Duas passadas de 3,6s: as entradas terminam em 8,9s e as saídas em 9,6s; depois, repouso.
    expect(one(t.beamsIn)).toEqual([{ name: 'pipe-beam', delay: 1700, duration: 3600, iterations: 2, end: 8900 }]);
    expect(one(t.beamsOut)).toEqual([{ name: 'pipe-beam', delay: 2400, duration: 3600, iterations: 2, end: 9600 }]);
    expect(t.beamsIn.length + t.beamsOut.length).toBe(6);

    // Ao fim, nenhuma animação continua e o pulso volta ao estado oculto (fora do traço).
    await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
    const rest = await page.evaluate(() => ({
      running: document.getAnimations().filter((a) => a.playState !== 'finished').length,
      offsets: [...document.querySelectorAll('.pipeline__svg--full .pipe-beam')].map((el) => getComputedStyle(el).strokeDashoffset),
      opacity: [...document.querySelectorAll('.pipeline__svg--full .pipe-node')].map((el) => getComputedStyle(el).opacity),
    }));
    expect(rest.running).toBe(0);
    expect(new Set(rest.offsets)).toEqual(new Set(['20px']));
    expect(new Set(rest.opacity)).toEqual(new Set(['1']));
  });

  test('o pulso percorre a conexão do nó para o núcleo e some ao terminar o percurso', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page);
    const offsets = await page.evaluate(() => {
      const a = document.querySelector('.pipeline__svg--full .pipe-beam--in').getAnimations()[0];
      a.pause();
      return [1700, 1900, 2400, 3000, 5300 + 350].map((ms) => {
        a.currentTime = ms;
        return parseFloat(getComputedStyle(a.effect.target).strokeDashoffset);
      });
    });
    // Antes do percurso o traço está antes do início (20); avança e sai pelo fim (-102);
    // na segunda passada (a partir de 5,3s) recomeça.
    expect(offsets[0]).toBe(20);
    expect(offsets[1]).toBeLessThan(20);
    expect(offsets[1]).toBeGreaterThan(-102);
    expect(offsets[2]).toBe(-102);
    expect(offsets[3]).toBe(-102);
    expect(offsets[4]).toBeGreaterThan(-102);
    expect(offsets[4]).toBeLessThan(20);
  });

  test('em repouso o traço do pulso fica fora da conexão com folga maior que a tampa redonda', async ({ page }) => {
    await open(page);
    const gaps = await page.evaluate(() => [...document.querySelectorAll('.pipe-beam')].map((el) => {
      // Offsets de repouso 20 e -102 em pathLength 100: folga de 2 unidades normalizadas.
      const L = el.getTotalLength();
      const cap = parseFloat(getComputedStyle(el).strokeWidth) / 2;
      return (2 * L) / 100 - cap;
    }));
    expect(gaps.length).toBe(12);
    for (const g of gaps) expect(g).toBeGreaterThan(0);
  });

  test('se o header retirar data-js durante a animação (fallback), os pulsos somem', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page);
    expect(await page.locator('.pipeline__svg--full .pipe-beam').first().evaluate((el) => getComputedStyle(el).display)).toBe('inline');
    await page.evaluate(() => document.documentElement.removeAttribute('data-js'));
    const m = await page.evaluate(() => ({
      display: [...document.querySelectorAll('.pipe-beam')].map((el) => getComputedStyle(el).display),
      beamAnimations: document.getAnimations().filter((a) => a.effect.target.classList.contains('pipe-beam')).length,
    }));
    expect(new Set(m.display)).toEqual(new Set(['none']));
    expect(m.beamAnimations).toBe(0);
  });

  test('com movimento reduzido: diagrama estático e completo, sem pulsos', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const m = await page.evaluate(() => ({
      animations: document.getAnimations().length,
      beams: [...document.querySelectorAll('.pipe-beam')].map((el) => getComputedStyle(el).display),
      opacity: [...document.querySelectorAll('.pipeline__svg--full .pipe-node, .pipeline__svg--full .pipe-line, .pipeline__svg--full .pipe-ring')].map((el) => getComputedStyle(el).opacity),
    }));
    expect(m.animations).toBe(0);
    expect(new Set(m.beams)).toEqual(new Set(['none']));
    expect(new Set(m.opacity)).toEqual(new Set(['1']));
  });

  test('sem JavaScript: entrada só em CSS, sem pulsos, diagrama completo no fim', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('.pipeline__svg--full')).toBeVisible();
    const beams = await page.locator('.pipe-beam').evaluateAll((els) => els.map((el) => getComputedStyle(el).display));
    expect(new Set(beams)).toEqual(new Set(['none']));
    // A entrada termina em 1,6s; o estado final é o completo.
    await expect.poll(() => page.locator('.pipeline__svg--full .pipe-in--right').last().evaluate((el) => getComputedStyle(el).opacity), { timeout: 5000 }).toBe('1');
    const opacity = await page.locator('.pipeline__svg--full .pipe-node').evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
    expect(new Set(opacity)).toEqual(new Set(['1']));
    await context.close();
  });

  test('se as animações falharem (desligadas), o diagrama aparece completo e o pulso fica oculto', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page);
    await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; }' });
    const m = await page.evaluate(() => ({
      opacity: [...document.querySelectorAll('.pipeline__svg--full .pipe-in:not(.pipe-halo)')].map((el) => getComputedStyle(el).opacity),
      halo: getComputedStyle(document.querySelector('.pipeline__svg--full .pipe-halo')).opacity,
      offsets: [...document.querySelectorAll('.pipe-beam')].map((el) => getComputedStyle(el).strokeDashoffset),
    }));
    expect(new Set(m.opacity)).toEqual(new Set(['1']));
    expect(m.halo).toBe('1');
    expect(new Set(m.offsets)).toEqual(new Set(['20px']));
  });
});

test.describe('decorações do hero (decisão 5A)', () => {
  for (const theme of ['dark', 'light']) {
    test(`${theme}: grade pontilhada com máscara, faixa diagonal e brilho em todas as faixas`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, { theme });
      const tokens = theme === 'dark'
        ? { dots: 'rgba(154, 167, 180, 0.22)', sheen: /rgba\(232, 238, 244, 0\.04[35]\)/, halo: '1' }
        : { dots: 'rgba(11, 15, 20, 0.16)', sheen: /rgba\(11, 15, 20, 0\.03\)/, halo: '0.5' };
      const masks = new Set();
      for (const [width, height] of [[390, 844], [1024, 768], [1440, 900]]) {
        await page.setViewportSize({ width, height });
        const d = await page.evaluate(() => {
          const hero = document.querySelector('.hero');
          const before = getComputedStyle(hero, '::before');
          const after = getComputedStyle(hero, '::after');
          const halo = [...document.querySelectorAll('.pipe-halo')].find((el) => el.getClientRects().length);
          return {
            dots: before.backgroundImage,
            size: before.backgroundSize,
            mask: before.maskImage,
            band: after.backgroundImage,
            transform: after.transform,
            z: [before.zIndex, after.zIndex],
            halo: getComputedStyle(halo).opacity,
            overflow: getComputedStyle(hero).overflowX,
          };
        });
        expect(d.dots).toContain(tokens.dots);
        expect(d.size).toBe('28px 28px');
        expect(d.mask).toContain('radial-gradient');
        expect(d.band).toMatch(tokens.sheen);
        expect(d.transform).not.toBe('none');
        expect(d.z).toEqual(['-1', '-1']);
        expect(d.halo).toBe(tokens.halo);
        expect(d.overflow).toBe('clip');
        masks.add(d.mask);
      }
      // A máscara acompanha a posição do pipeline em cada faixa do layout.
      expect(masks.size).toBe(3);
    });
  }
});
