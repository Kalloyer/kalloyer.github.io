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
      const box = svg.getBoundingClientRect();
      // Geometria do desenho, sem o contorno: o Firefox soma o contorno ao getBoundingClientRect do SVG.
      const r = (el) => {
        const b = el.getBBox();
        const m = el.getScreenCTM();
        return { x: m.e + b.x * m.a, width: b.width * m.a };
      };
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
  test('entrada nos tempos de motion.hero e pulsos contínuos, alternados e sincronizados com o núcleo', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const t = await page.evaluate(() => {
      const svg = document.querySelector('.pipeline__svg--full');
      const anim = (q) => [...svg.querySelectorAll(q)].map((el) => {
        const a = el.getAnimations()[0];
        const timing = a.effect.getComputedTiming();
        return { name: a.animationName, delay: timing.delay, duration: timing.duration, iterations: timing.iterations === Infinity ? 'infinite' : timing.iterations };
      });
      return {
        left: anim('.pipe-in--left'),
        lines: anim('.pipe-in--lines'),
        core: anim('.pipe-in--core'),
        right: anim('.pipe-in--right'),
        beamsIn: anim('.pipe-beam--in'),
        beamsOut: anim('.pipe-beam--out'),
        glow: anim('.pipe-glow'),
      };
    });
    const one = (list) => [...new Set(list.map((a) => JSON.stringify(a)))].map((x) => JSON.parse(x));
    expect(one(t.left)).toEqual([{ name: 'pipe-node', delay: 700, duration: 500, iterations: 1 }]);
    expect(one(t.lines)).toEqual([{ name: 'pipe-fade', delay: 850, duration: 500, iterations: 1 }]);
    expect([...new Set(t.core.map((a) => a.delay))]).toEqual([950]);
    expect(new Set(t.core.map((a) => a.name))).toEqual(new Set(['pipe-fade', 'pipe-node']));
    expect(one(t.right)).toEqual([{ name: 'pipe-node', delay: 1100, duration: 500, iterations: 1 }]);
    // Uma partida de entrada a cada 1,2s; cada saída parte quando uma entrada chega (1,4s depois).
    const flow = { name: 'pipe-beam', duration: 3600, iterations: 'infinite' };
    expect(t.beamsIn).toEqual([1700, 4100, 2900].map((delay) => ({ ...flow, delay })));
    expect(t.beamsOut).toEqual([4300, 3100, 5500].map((delay) => ({ ...flow, delay })));
    expect(t.glow).toEqual([{ name: 'pipe-glow', delay: 2870, duration: 1200, iterations: 'infinite' }]);
  });

  test('continuidade: em regime, sempre há dois ou três pulsos visíveis, e nas seis conexões', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    for (const [width, id] of [[1440, 'full'], [390, 'compact']]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      const r = await page.evaluate((variant) => {
        const beams = [...document.querySelectorAll(`.pipeline__svg--${variant} .pipe-beam`)];
        const anims = beams.map((b) => b.getAnimations()[0]);
        const glow = document.querySelector(`.pipeline__svg--${variant} .pipe-glow`).getAnimations()[0];
        [...anims, glow].forEach((a) => a.pause());
        const seen = new Set();
        const counts = new Set();
        const glows = [];
        // Um ciclo inteiro em regime (a última saída parte em 5,5s), a cada 50ms.
        for (let ms = 7000; ms < 10600; ms += 50) {
          [...anims, glow].forEach((a) => { a.currentTime = ms; });
          const visible = beams.map((b) => parseFloat(getComputedStyle(b).strokeDashoffset)).map((o, i) => (o < 18 && o > -100 ? i : -1)).filter((i) => i >= 0);
          visible.forEach((i) => seen.add(i));
          counts.add(visible.length);
          glows.push(parseFloat(getComputedStyle(glow.effect.target).opacity));
        }
        return { seen: seen.size, min: Math.min(...counts), max: Math.max(...counts), glowMax: Math.max(...glows), glowMin: Math.min(...glows) };
      }, id);
      expect(r.seen, id).toBe(6);
      expect(r.min, id).toBeGreaterThanOrEqual(2);
      expect(r.max, id).toBeLessThanOrEqual(3);
      // Brilho discreto: soma no máximo metade do halo de repouso.
      expect(r.glowMin, id).toBeLessThan(0.05);
      expect(r.glowMax, id).toBeGreaterThan(0.4);
      expect(r.glowMax, id).toBeLessThanOrEqual(0.5);
    }
  });

  test('o pulso percorre a conexão em velocidade constante, some ao terminar e recomeça', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page);
    const o = await page.evaluate(() => {
      const a = document.querySelector('.pipeline__svg--full .pipe-beam--in').getAnimations()[0];
      a.pause();
      return [1700, 2050, 2400, 2750, 3101, 5000, 5301, 5650].map((ms) => {
        a.currentTime = ms;
        return parseFloat(getComputedStyle(a.effect.target).strokeDashoffset);
      });
    });
    // De 20 (antes do início) a -102 (depois do fim) em 1,4s; no ciclo seguinte (5,3s) recomeça.
    [20, -10.5, -41, -71.5, -102, -102, 20, -10.5].forEach((v, i) => expect(o[i], `${i}`).toBeCloseTo(v, 0));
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
      display: [...document.querySelectorAll('.pipe-beam, .pipe-glow, .pipeline-toggle')].map((el) => getComputedStyle(el).display),
      beamAnimations: document.getAnimations().filter((a) => a.effect.target.matches('.pipe-beam, .pipe-glow')).length,
    }));
    expect(new Set(m.display)).toEqual(new Set(['none']));
    expect(m.beamAnimations).toBe(0);
  });

  test('com movimento reduzido: diagrama estático e completo, sem pulsos', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const m = await page.evaluate(() => ({
      animations: document.getAnimations().length,
      beams: [...document.querySelectorAll('.pipe-beam, .pipe-glow, .pipeline-toggle')].map((el) => getComputedStyle(el).display),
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
    const beams = await page.locator('.pipe-beam, .pipe-glow, .pipeline-toggle').evaluateAll((els) => els.map((el) => getComputedStyle(el).display));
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

test.describe('pausa e suspensão (10.5H.2)', () => {
  const toggle = (page) => page.locator('[data-pipeline-toggle]');
  const states = (page) => page.evaluate(() => [...new Set(document.querySelector('[data-pipeline]').getAnimations({ subtree: true })
    .filter((a) => a.effect.target.matches('.pipe-beam, .pipe-glow')).map((a) => a.playState))]);
  const offsets = (page) => page.evaluate(() => [...document.querySelectorAll('.pipe-beam')].filter((e) => e.getClientRects().length || e.closest('svg').getClientRects().length).map((e) => getComputedStyle(e).strokeDashoffset));

  for (const [lang, pause, resume] of [['pt', 'Pausar animação', 'Retomar animação'], ['en', 'Pause animation', 'Resume animation']]) {
    test(`${lang}: o botão congela os pulsos, muda de nome e retoma do mesmo ponto, pelo teclado`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.setViewportSize({ width: 1440, height: 900 });
      await open(page, { lang });
      await expect(toggle(page)).toHaveAccessibleName(pause);
      expect(await states(page)).toEqual(['running']);
      // Tab a partir do currículo chega ao botão, com anel de 2px.
      await page.locator('.hero__actions .btn--secondary:visible').focus();
      await page.keyboard.press('Tab');
      await expect(toggle(page)).toBeFocused();
      expect(await page.evaluate(() => [getComputedStyle(document.activeElement).outlineWidth, getComputedStyle(document.activeElement).outlineStyle])).toEqual(['2px', 'solid']);
      await page.waitForTimeout(2500);
      await page.keyboard.press('Enter');
      await expect(toggle(page)).toHaveAccessibleName(resume);
      await expect(toggle(page)).toBeFocused();
      expect(await states(page)).toEqual(['paused']);
      // O navegador efetiva a pausa no quadro seguinte: espera a confirmação antes de ler.
      await page.evaluate(() => Promise.all([...document.querySelectorAll('.pipe-beam')].flatMap((e) => e.getAnimations()).map((x) => x.ready)));
      const frozen = await offsets(page);
      expect(frozen.some((o) => parseFloat(o) < 18 && parseFloat(o) > -100)).toBe(true);
      const times = () => page.evaluate(() => [...document.querySelectorAll('.pipeline__svg--full .pipe-beam')].map((e) => e.getAnimations()[0].currentTime));
      const before = await times();
      await page.waitForTimeout(1500);
      expect(await offsets(page)).toEqual(frozen);
      await page.keyboard.press('Space');
      await expect(toggle(page)).toHaveAccessibleName(pause);
      expect(await states(page)).toEqual(['running']);
      // Continua do ponto em que parou: os 1500ms da pausa não contam.
      const after = await times();
      after.forEach((v, i) => expect(v - before[i]).toBeLessThan(1000));
    });
  }

  test('a pausa vale para a visita: persiste ao trocar tema, idioma, largura e ao rolar; não é gravada', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const stored = () => page.evaluate(() => [{ ...localStorage }, { ...sessionStorage }, document.cookie]);
    const before = await stored();
    await toggle(page).click();
    expect(await stored()).toEqual(before);
    await page.locator('[data-theme-toggle]').click();
    await page.locator('[data-lang-option="en"]').click();
    await expect(toggle(page)).toHaveAccessibleName('Resume animation');
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await states(page)).toEqual(['paused']);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect(page.locator('[data-pipeline]')).toHaveAttribute('data-idle', '');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(page.locator('[data-pipeline]')).not.toHaveAttribute('data-idle', '');
    expect(await states(page)).toEqual(['paused']);
    // Depois das trocas, só mudaram o tema e o idioma.
    expect(await stored()).toEqual([{ ...before[0], 'kr-theme': 'light', 'kr-lang': 'en' }, before[1], before[2]]);
    await page.reload();
    await expect(page.locator('[data-pipeline]')).toHaveAttribute('data-pipeline-ready', '');
    await expect(page.locator('[data-pipeline]')).not.toHaveAttribute('data-paused', '');
    expect(await states(page)).toEqual(['running']);
  });

  test('girar o celular (troca de versão) mantém os pulsos no mesmo ponto, em pausa ou em movimento', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.locator('.pipeline').scrollIntoViewIfNeeded();
    const time = (id) => page.evaluate((v) => {
      const anims = [...document.querySelectorAll(`.pipeline__svg--${v} .pipe-beam, .pipeline__svg--${v} .pipe-glow`)].flatMap((e) => e.getAnimations());
      const list = anims.map((a) => a.currentTime);
      return { n: list.length, spread: Math.max(...list) - Math.min(...list), t: list[0], visible: [...document.querySelectorAll(`.pipeline__svg--${v} .pipe-beam`)].filter((e) => { const o = parseFloat(getComputedStyle(e).strokeDashoffset); return o < 18 && o > -100; }).length };
    }, id);
    await page.waitForTimeout(3300);
    await toggle(page).click();
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.ready)));
    const before = await time('compact');
    expect(before.visible).toBeGreaterThan(0);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect.poll(async () => Math.abs((await time('full')).t - before.t)).toBeLessThan(250);
    const after = await time('full');
    expect([after.n, after.spread]).toEqual([7, 0]);
    expect(after.visible).toBeGreaterThan(0);
    expect(await states(page)).toEqual(['paused']);
    // Em movimento: a outra versão entra já no ponto do fluxo, sem recomeçar.
    await toggle(page).click();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(async () => (await time('compact')).t).toBeGreaterThan(before.t);
    expect((await time('compact')).spread).toBeLessThan(1);
  });

  test('impressão: diagrama estático, sem pulsos nem botão', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page);
    await page.emulateMedia({ reducedMotion: 'no-preference', media: 'print' });
    expect(await page.locator('.pipe-beam, .pipe-glow, .pipeline-toggle').evaluateAll((els) => els.every((e) => getComputedStyle(e).display === 'none'))).toBe(true);
  });

  test('suspende fora da janela e com a aba inativa, e retoma sozinho', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    expect(await states(page)).toEqual(['running']);
    await page.evaluate(() => window.scrollTo({ top: 2000, behavior: 'instant' }));
    await expect.poll(() => states(page)).toEqual(['paused']);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect.poll(() => states(page)).toEqual(['running']);
    const hide = (hidden) => page.evaluate((v) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => v });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
    await hide(true);
    expect(await states(page)).toEqual(['paused']);
    await hide(false);
    expect(await states(page)).toEqual(['running']);
    // Suspensão não é pausa do visitante: o botão continua oferecendo "Pausar".
    await expect(toggle(page)).toHaveAccessibleName('Pausar animação');
  });

  test('ligar o movimento reduzido durante a visita retira pulsos e botão', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page);
    await expect(toggle(page)).toBeVisible();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(toggle(page)).toBeHidden();
    expect(await states(page)).toEqual([]);
  });

  for (const lang of ['pt', 'en']) {
    for (const theme of ['dark', 'light']) {
      test(`botão de 44px no canto inferior direito, sem cobrir nós nem mudar o hero, nas 12 larguras (${lang}, ${theme})`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await open(page, { lang, theme });
        for (const width of [320, 360, 390, 430, 600, 760, 761, 768, 1024, 1280, 1440, 1920]) {
          await page.setViewportSize({ width, height: 900 });
          const m = await page.evaluate(() => {
            const r = (el) => el.getBoundingClientRect();
            const btn = document.querySelector('[data-pipeline-toggle]');
            const svg = [...document.querySelectorAll('.pipeline__svg')].find((el) => el.getClientRects().length);
            const b = r(btn);
            const hero = document.querySelector('.hero');
            const height = r(hero).height;
            btn.style.display = 'none';
            const without = r(hero).height;
            btn.style.removeProperty('display');
            const hit = [...svg.querySelectorAll('.pipe-node > rect, .pipe-line')].concat([...document.querySelectorAll('.hero__text > *, .hero__actions > *')]).filter((el) => {
              const n = r(el);
              return n.width && n.left < b.right && n.right > b.left && n.top < b.bottom && n.bottom > b.top;
            }).length;
            return { size: [b.width, b.height], right: b.right - r(svg).right, above: b.top - Math.max(...[...svg.querySelectorAll('.pipe-node > rect')].map((n) => r(n).bottom)), inside: r(hero).bottom - b.bottom, hit, delta: height - without, color: getComputedStyle(btn).color, bg: getComputedStyle(document.body).backgroundColor, over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
          });
          const tag = `${width}`;
          expect(m.size, tag).toEqual([44, 44]);
          expect(Math.abs(m.right), tag).toBeLessThan(0.5);
          expect(m.above, tag).toBeGreaterThan(0);
          expect(m.inside, tag).toBeGreaterThanOrEqual(0);
          expect([m.hit, m.delta], tag).toEqual([0, 0]);
          expect(m.over, tag).toBeLessThanOrEqual(0);
          expect(contrast(m.color, m.bg), tag).toBeGreaterThan(3);
        }
      });
    }
  }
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
