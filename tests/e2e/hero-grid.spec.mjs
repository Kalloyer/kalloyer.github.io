// 10.5H.3 e 10.5H.4: grade do hero que reage ao cursor (DESIGN.md 6, 7 e 9; A7).
import { test, expect } from '@playwright/test';
import { addStyle } from '../helpers/page-tools.mjs';

const ORIGIN = 'http://127.0.0.1:4178';
const VIEWPORTS = [[320, 720], [360, 800], [390, 844], [430, 932], [760, 1024], [761, 1024], [768, 1024], [1024, 768], [1279, 900], [1280, 900], [1440, 900], [1920, 1080]];

const pointers = new WeakMap();

async function open(page, { lang = 'pt', theme = 'dark' } = {}) {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route('**/*', (route) => (route.request().url().startsWith(ORIGIN) ? route.continue() : route.abort()));
  await page.addInitScript(([l, t]) => {
    localStorage.setItem('kr-lang', l);
    localStorage.setItem('kr-theme', t);
    // Quadros pedidos pela página (as animações do CSS não passam por aqui).
    window.frames_ = 0;
    const native = window.requestAnimationFrame.bind(window);
    // Os pedidos ainda não atendidos: a grade pede o próximo quadro dentro do atual e só deixa de
    // pedir quando todos os pontos chegam. Sem pedido pendente, a animação acabou.
    window.pending_ = new Set();
    window.requestAnimationFrame = (f) => {
      window.frames_ += 1;
      const id = native((now) => { window.pending_.delete(id); f(now); });
      window.pending_.add(id);
      return id;
    };
    const cancel = window.cancelAnimationFrame.bind(window);
    window.cancelAnimationFrame = (id) => { window.pending_.delete(id); cancel(id); };
    window.nativeFrame_ = () => new Promise((done) => { native(done); });
    window.addEventListener('pointermove', (e) => { window.pointer_ = [e.clientX, e.clientY]; }, true);
  }, [lang, theme]);
  // A última posição pedida ao mouse, para settle saber se a página já a recebeu.
  const move = page.mouse.move.bind(page.mouse);
  page.mouse.move = (x, y, options) => { pointers.set(page, [x, y]); return move(x, y, options); };
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
}

const isActive = (page) => page.evaluate(() => document.querySelector('.hero').hasAttribute('data-grid-active'));
const expectActive = (page, value) => expect.poll(() => isActive(page)).toBe(value);

/** Põe o cursor no pipeline, 40px abaixo do topo dele, e devolve a posição em relação ao hero. */
async function hover(page) {
  await page.locator('.pipeline-box').evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - 200, behavior: 'instant' }));
  const at = await page.evaluate(() => {
    const p = document.querySelector('.pipeline-box').getBoundingClientRect();
    const h = document.querySelector('.hero').getBoundingClientRect();
    const x = Math.round(p.left + p.width / 2);
    const y = Math.round(p.top + 40);
    return { x, y, px: x - h.left, py: y - h.top };
  });
  await page.mouse.move(at.x - 4, at.y);
  await page.mouse.move(at.x, at.y);
  return at;
}

/** Espera o fim da animação: a página recebeu a última posição do cursor, nenhum quadro está pendente e dois quadros
 *  do navegador passam sem novo pedido. Não mede tempo: com o computador ocupado, um quadro atrasado
 *  continua pendente e não passa por animação parada (L-17). Um laço que nunca para falha no limite. */
async function settle(page) {
  await expect.poll(() => page.evaluate(async (target) => {
    const received = !target || (window.pointer_?.[0] === target[0] && window.pointer_[1] === target[1]);
    if (!received) return 'cursor ainda não recebido';
    if (window.pending_.size) return 'animação em curso';
    const before = window.frames_;
    await window.nativeFrame_();
    await window.nativeFrame_();
    return window.pending_.size || window.frames_ !== before ? 'novo quadro pedido' : 'parada';
  }, pointers.get(page)), { timeout: 15_000 }).toBe('parada');
}

/** Centro e cor de cada ponto desenhado no canvas, por célula de 28px, em posições do hero. */
const dots = (page) => page.evaluate(() => {
  const c = document.querySelector('[data-hero-grid]');
  const box = c.getBoundingClientRect();
  const hero = document.querySelector('.hero').getBoundingClientRect();
  const [left, top] = [Math.round(box.left - hero.left), Math.round(box.top - hero.top)];
  const ratio = c.width / box.width;
  const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height);
  const cells = new Map();
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (!a) continue;
    const x = left + ((i / 4) % c.width + 0.5) / ratio;
    const y = top + (Math.floor(i / 4 / c.width) + 0.5) / ratio;
    const key = `${Math.floor(x / 28)},${Math.floor(y / 28)}`;
    const d = cells.get(key) ?? { a: 0, x: 0, y: 0, r: 0, b: 0, cx: (Math.floor(x / 28) + 0.5) * 28, cy: (Math.floor(y / 28) + 0.5) * 28 };
    d.a += a; d.x += a * x; d.y += a * y; d.r += a * data[i]; d.b += a * data[i + 2];
    cells.set(key, d);
  }
  // Pontos quase apagados pela máscara não dão centro confiável.
  return [...cells.values()].filter((d) => d.a > 60).map((d) => ({ cx: d.cx, cy: d.cy, dx: d.x / d.a - d.cx, dy: d.y / d.a - d.cy, blue: (d.b - d.r) / d.a }));
});

/** Valores de cor que diferem mais que o limite entre duas capturas. */
const changedValues = (page, before, after, limit) => page.evaluate(async ([images, max]) => {
  const [a, b] = await Promise.all(images.map(async (src) => {
    // Sem endereço data:, que a CSP bloqueia.
    const i = await createImageBitmap(new Blob([Uint8Array.from(atob(src), (x) => x.charCodeAt(0))], { type: 'image/png' }));
    const c = new OffscreenCanvas(i.width, i.height).getContext('2d');
    c.drawImage(i, 0, 0);
    return c.getImageData(0, 0, i.width, i.height).data;
  }));
  return a.reduce((n, v, k) => n + (Math.abs(v - b[k]) > max), 0);
}, [[before.toString('base64'), after.toString('base64')], limit]);

test('em repouso vale a grade do CSS e nada é processado', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await page.waitForTimeout(500);
  const before = await page.evaluate(() => window.frames_);
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.frames_)).toBe(before);
  expect(await isActive(page)).toBe(false);
  await expect(page.locator('[data-hero-grid]')).toBeHidden();
  await expect(page.locator('[data-hero-grid]')).toHaveAttribute('aria-hidden', 'true');
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.hero'), '::before').clipPath)).toBe('none');
});

for (const theme of ['dark', 'light']) {
  test(`${theme}: os pontos a até 120px se afastam até 6px, em ciano; os demais não mudam`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, { theme });
    const { px, py } = await hover(page);
    await expectActive(page, true);
    await settle(page); // cursor parado: nenhum quadro a mais
    const list = await dots(page);
    const near = [];
    for (const d of list) {
      const distance = Math.hypot(d.cx - px, d.cy - py);
      const shift = Math.hypot(d.dx, d.dy);
      expect(shift).toBeLessThan(6.3);
      if (distance > 121) expect(shift, `ponto a ${distance}px`).toBeLessThan(0.3);
      else near.push({ ...d, distance, shift, outward: d.dx * (d.cx - px) + d.dy * (d.cy - py) });
    }
    expect(near.length).toBeGreaterThan(40);
    const close = near.filter((d) => d.distance > 14 && d.distance < 50);
    for (const d of close) {
      expect(d.shift).toBeGreaterThan(2.5);
      expect(d.outward).toBeGreaterThan(0);
      expect(d.blue).toBeGreaterThan(100);
    }
    expect(Math.max(...list.filter((d) => Math.hypot(d.cx - px, d.cy - py) > 121).map((d) => d.blue))).toBeLessThan(60);
  });
}

// 1441px com 1,5: a margem do contêiner cai em meio pixel.
for (const [width, deviceScaleFactor] of [[1440, 1], [1440, 2], [1441, 1.5]]) {
  test(`${width}px, densidade ${deviceScaleFactor}: longe do cursor, o canvas é igual à grade do CSS, inclusive na borda da área parada`, async ({ browser }) => {
    const context = await browser.newContext({ baseURL: ORIGIN, viewport: { width, height: 900 }, deviceScaleFactor });
    const page = await context.newPage();
    await open(page);
    await page.waitForTimeout(1600);
    // As regiões ficam sobre as bordas da área parada (embaixo e à direita) e as do canvas.
    await hover(page);
    await expectActive(page, true);
    // Passeio que faz a região do canvas entrar na área parada.
    await page.mouse.move(840, 560, { steps: 12 });
    await settle(page);
    const { text, view, ratio } = await page.evaluate(() => {
      const c = document.querySelector('[data-hero-grid]');
      const r = c.getBoundingClientRect();
      const t = document.querySelector('.hero__text').getBoundingClientRect();
      return { text: { right: t.right, bottom: t.bottom }, view: { left: r.left, right: r.right, top: r.top, bottom: r.bottom }, ratio: c.width / r.width };
    });
    expect(ratio).toBe(deviceScaleFactor);
    const right = Math.ceil(text.right / 28) * 28;
    const bottom = Math.ceil(text.bottom / 28) * 28;
    expect(view.left).toBeLessThan(right);
    expect(view.top).toBeLessThan(bottom);
    const clips = [
      { x: view.left - 60, y: bottom - 28, width: 100, height: 112 },
      { x: right - 18, y: 250, width: 40, height: 180 },
      { x: view.right - 20, y: 90, width: 40, height: 60 },
    ];
    const track = async () => { await hover(page); await page.mouse.move(840, 560, { steps: 12 }); };
    await page.mouse.move(5, 895);
    await expectActive(page, false);
    const shots = () => Promise.all(clips.map((clip) => page.screenshot({ clip })));
    const before = await shots();
    await track();
    // Longe das regiões, sem sair do hero: a região do canvas não encolhe.
    await page.mouse.move(1150, 560, { steps: 12 });
    await expectActive(page, true);
    await settle(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    const after = await shots();
    for (const [i, shot] of before.entries()) expect(await changedValues(page, shot, after[i], 4), `região ${i}`).toBeLessThan(20);
    expect(Math.max(...(await dots(page)).map((d) => Math.hypot(d.dx, d.dy)))).toBeLessThan(6.3);
    await context.close();
  });
}

test('sem a máscara no CSS, a grade do CSS continua valendo', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await hover(page);
  await expectActive(page, true);
  await page.setViewportSize({ width: 1400, height: 900 }); // descarta as medidas
  await expectActive(page, false);
  await addStyle(page, '.hero { --dots-mask-size: initial !important; }');
  await hover(page);
  await settle(page);
  expect(await isActive(page)).toBe(false);
});

test('sair do hero: os pontos voltam aos poucos, a grade do CSS reassume e o processamento para', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 700 });
  await open(page);
  await hover(page);
  await expectActive(page, true);
  await settle(page);
  await page.locator('#about').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'instant' }));
  await hover(page);
  await settle(page);
  const box = await page.locator('#about').boundingBox();
  await page.mouse.move(700, Math.round(Math.min(box.y + 30, 695)));
  expect(await isActive(page)).toBe(true); // ainda voltando
  await expectActive(page, false);
  await settle(page);
});

test('atrás do logo e do texto a grade não se move, e o texto é desenhado igual', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await page.waitForTimeout(1600); // entrada do hero
  const clip = await page.locator('.hero__text').boundingBox();
  const before = await page.screenshot({ clip });
  await hover(page);
  await expectActive(page, true);
  await settle(page);
  const after = await page.screenshot({ clip });
  expect(await page.evaluate(() => window.scrollY)).toBe(0); // mesma região nas duas capturas
  const changed = await changedValues(page, before, after, 8);
  expect(changed).toBeLessThan(60); // com o canvas atrás do texto, passa de 27 mil
  const right = clip.x + clip.width;
  const bottom = clip.y + clip.height;
  expect((await dots(page)).filter((d) => d.cx < right && d.cy < bottom)).toEqual([]);
});

test('aba inativa, fora da janela, tema, tamanho e pausa devolvem a grade do CSS', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const activate = async () => { await hover(page); await expectActive(page, true); };
  const setHidden = (hidden) => page.evaluate((h) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);

  await activate();
  await setHidden(true);
  expect(await isActive(page)).toBe(false);
  await settle(page);
  await setHidden(false);

  await activate();
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expectActive(page, false);
  await settle(page);

  await activate();
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
  await expectActive(page, false);
  // As cores novas entram no próximo movimento: pontos em repouso com o cinza do tema claro.
  await activate();
  await settle(page);
  const color = await page.evaluate(() => {
    const c = document.querySelector('[data-hero-grid]');
    const r = c.width / c.getBoundingClientRect().width;
    // Um ponto em repouso no canto da região: a folga em volta dos pontos em uso é de 4 células.
    return [...c.getContext('2d').getImageData(Math.round((28 + 14) * r), Math.round(c.height - (28 + 14) * r), 1, 1).data];
  });
  expect(color[0]).toBeLessThan(40);
  expect(color[3]).toBeGreaterThan(20);

  await page.setViewportSize({ width: 1024, height: 900 });
  await expectActive(page, false);
  await activate();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expectActive(page, false);

  // O controle do rodapé vale para a grade (acionado sem rolar, com o hero à vista).
  const toggle = () => page.evaluate(() => document.querySelector('[data-motion-toggle]').click());
  await activate();
  await toggle();
  await expectActive(page, false);
  await hover(page);
  await settle(page);
  expect(await isActive(page)).toBe(false);
  await toggle();
  await activate();
});

test('mover o cursor pelo hero não desloca o layout, e a região só cresce até o repouso', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await page.evaluate(() => {
    window.shift_ = 0;
    if (PerformanceObserver.supportedEntryTypes.includes('layout-shift')) new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.shift_ += e.value; })).observe({ type: 'layout-shift' });
  });
  const area = () => page.evaluate(() => { const c = document.querySelector('[data-hero-grid]'); return c.width * c.height; });
  // Também onde não há medição de layout-shift (Firefox e WebKit): posições de layout, que não
  // contam transform, do conteúdo do hero desde o repouso e do canvas enquanto aparece.
  const layout = (sel) => page.locator(sel).evaluateAll((els) => els.map((e) => [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight]));
  const CONTENT = '.hero__inner > div:not(.hero__dots), .hero__text > *, .pipeline-box';
  const rest = await layout(CONTENT);
  expect(rest.length).toBeGreaterThan(5);
  await hover(page);
  await expectActive(page, true);
  const origin = (await layout('[data-hero-grid]'))[0].slice(0, 2);
  let last = await area();
  for (const [x, y] of [[1350, 200], [1350, 600], [900, 600], [900, 150]]) {
    await page.mouse.move(x, y, { steps: 10 });
    await page.waitForTimeout(60);
    const now = await area();
    expect(now).toBeGreaterThanOrEqual(last);
    expect(await layout(CONTENT)).toEqual(rest);
    expect((await layout('[data-hero-grid]'))[0].slice(0, 2)).toEqual(origin);
    last = now;
  }
  if (browserName === 'chromium') expect(await page.evaluate(() => window.shift_)).toBe(0);
  await page.mouse.move(720, 895);
  await expectActive(page, false);
  await hover(page);
  await expectActive(page, true);
  expect(await area()).toBeLessThan(last);
});

test('perda e recuperação do contexto do canvas: a grade do CSS reassume e a reação volta', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await hover(page);
  await expectActive(page, true);
  // Eventos e estado simulados: o navegador não oferece como derrubar um contexto 2D.
  await page.evaluate(() => {
    const c = document.querySelector('[data-hero-grid]');
    c.getContext('2d').isContextLost = () => true;
    c.dispatchEvent(new Event('contextlost'));
  });
  expect(await isActive(page)).toBe(false);
  await hover(page);
  await settle(page);
  expect(await isActive(page)).toBe(false);
  await page.evaluate(() => {
    const c = document.querySelector('[data-hero-grid]');
    delete c.getContext('2d').isContextLost;
    c.dispatchEvent(new Event('contextrestored'));
  });
  await hover(page);
  await expectActive(page, true);
  await settle(page);
  expect((await dots(page)).length).toBeGreaterThan(60);
});

test('desativar no rodapé devolve a grade ao repouso na hora', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await hover(page);
  await expectActive(page, true);
  await settle(page);
  const ms = await page.evaluate(() => new Promise((done) => {
    const start = performance.now();
    document.querySelector('[data-motion-toggle]').click();
    const hero = document.querySelector('.hero');
    new MutationObserver(() => hero.hasAttribute('data-grid-active') || done(performance.now() - start)).observe(hero, { attributeFilter: ['data-grid-active'] });
  }));
  test.info().annotations.push({ type: 'retorno', description: `${Math.round(ms)}ms` });
  expect(ms).toBeLessThan(300);
});

test('movimento reduzido: não reage, nem quando a preferência muda com a grade ativa', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await hover(page);
  await expectActive(page, true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expectActive(page, false);
  await hover(page);
  await settle(page);
  expect(await isActive(page)).toBe(false);
});

test('toque: não reage', async ({ browser }) => {
  const context = await browser.newContext({ baseURL: ORIGIN, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await open(page);
  const box = await page.locator('.pipeline-box').boundingBox();
  await page.evaluate(() => window.addEventListener('pointerup', (e) => { window.touched_ = e.pointerType; }, true));
  await page.touchscreen.tap(box.x + box.width / 2, Math.min(box.y + 40, 800));
  await expect.poll(() => page.evaluate(() => window.touched_)).toBe('touch');
  await settle(page);
  expect(await isActive(page)).toBe(false);
  await context.close();
});

test('sem JavaScript: grade do CSS completa, sem canvas', async ({ browser }) => {
  const context = await browser.newContext({ baseURL: ORIGIN, javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('/');
  await page.mouse.move(1100, 250);
  await expect(page.locator('[data-hero-grid]')).toBeHidden();
  const grid = await page.evaluate(() => { const g = getComputedStyle(document.querySelector('.hero'), '::before'); return [g.backgroundSize, g.clipPath, g.visibility, g.backgroundImage.startsWith('radial-gradient'), g.maskImage.startsWith('radial-gradient')]; });
  expect(grid).toEqual(['28px 28px', 'none', 'visible', true, true]);
  await context.close();
});

for (const lang of ['pt', 'en']) {
  for (const theme of ['dark', 'light']) {
    test(`${lang}/${theme}: nas 12 larguras, o canvas fica só na região em uso, sem mudar o layout nem os cliques`, async ({ page }) => {
      await open(page, { lang, theme });
      const layout = () => page.evaluate(() => {
        const r = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left, b.top + window.scrollY, b.width, b.height]; };
        return { hero: r('.hero'), text: r('.hero__text'), pipeline: r('.pipeline-box'), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      for (const [width, height] of VIEWPORTS) {
        await page.setViewportSize({ width, height });
        await page.mouse.move(0, 0);
        await expectActive(page, false);
        const before = await layout();
        await hover(page);
        await expectActive(page, true);
        const after = await layout();
        // Tolerância de ponto flutuante: no Firefox, só rolar já muda até 0,00006 px.
        for (const key of ['hero', 'text', 'pipeline']) {
          for (const [i, v] of after[key].entries()) expect(Math.abs(v - before[key][i]), `${width}px ${key}`).toBeLessThan(0.001);
        }
        expect(before.overflow).toBe(0);
        expect(after.overflow).toBe(0);
        const fit = await page.evaluate(() => {
          const c = document.querySelector('[data-hero-grid]').getBoundingClientRect();
          const h = document.querySelector('.hero').getBoundingClientRect();
          const button = document.querySelector('.hero__actions a');
          const b = button.getBoundingClientRect();
          const cell = (v) => Math.abs(v / 28 - Math.round(v / 28)) * 28;
          const p = document.querySelector('.pipeline-box').getBoundingClientRect();
          const [x, y] = [p.left + p.width / 2, p.top + 40];
          return { off: Math.max(...[c.left - h.left, c.top - h.top, c.width, c.height].map(cell)), around: c.left < x && c.right > x && c.top < y && c.bottom > y, share: (c.width * c.height) / (h.width * h.height), clickable: b.bottom > window.innerHeight || button.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)) };
        });
        // Em células inteiras a partir do canto do hero, em volta do cursor e menor que o hero largo.
        expect(fit.off, `${width}px`).toBeLessThan(0.1);
        expect(fit.around, `${width}px`).toBe(true);
        if (width >= 1024) expect(fit.share, `${width}px`).toBeLessThan(0.7);
        expect(fit.clickable, `${width}px`).toBe(true);
      }
    });
  }
}
