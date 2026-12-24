// 10.5I.2: auditoria de acessibilidade (AC-A1, AC-A2, AC-T3, AC-N5/A10). O axe confere as regras
// WCAG A e AA; o contraste, que ele deixa incompleto sobre gradientes, camadas e canvas, é medido
// nos pixels (tests/helpers/contrast.mjs). Nenhuma regra do axe é desligada nem excluída.
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../helpers/font-size.mjs';
import { measureContrast, measureFocusRing } from '../helpers/contrast.mjs';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
const THEMES = ['dark', 'light'];
const CONTROLS = 'main a[href], main button, main summary, main [tabindex="0"], footer a[href], footer button, .site-header a[href], .site-header button';
// Decorativos e aria-hidden, sem informação própria: a barra entre PT e EN e o desenho do pipeline.
const DECORATIVE = (m) => m.hidden && (m.name === 'lang__sep' || m.kind === 'ícone decorativo' || m.kind === 'segmento de marca do logo');
// Na página inteira, tudo o que é visível precisa ter sido medido.
const unmeasured = (list) => list.filter((m) => !m.measured).map((m) => `${m.kind} ${m.name} "${m.text}"`);

async function open(page, { theme = 'dark', lang = 'pt', width = 1440, height = 900, motion = 'reduce' } = {}) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: motion });
  await page.addInitScript(([t, l]) => { localStorage.setItem('kr-theme', t); localStorage.setItem('kr-lang', l); }, [theme, lang]);
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.dataset.theme ?? 'dark')).toBe(theme);
}
const openCases = (page) => page.evaluate(() => document.querySelectorAll('[data-case-details]').forEach((d) => { d.open = true; }));
const zoomAll = async (page) => {
  await page.evaluate(() => document.querySelectorAll('[data-figure-zoom]').forEach((b) => b.click()));
  await expect(page.locator('.case-figure.is-zoomed')).toHaveCount(await page.locator('[data-case-figure]').count());
  await page.evaluate(() => new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); }));
};
// O painel abre com um esmaecimento curto: o estado a auditar é o final.
const openMenu = async (page) => {
  await page.locator('[data-menu-toggle]').click();
  await page.evaluate(() => Promise.all(document.querySelector('.site-header').getAnimations({ subtree: true }).map((a) => a.finished)));
};
const failures = (list) => list.filter((m) => m.measured && !DECORATIVE(m) && m.ratio < m.min)
  .map((m) => `${m.kind} ${m.name} "${m.text}": ${m.ratio.toFixed(2)} (mínimo ${m.min}) sobre ${m.background}`);

for (const theme of THEMES) for (const lang of ['pt', 'en']) for (const width of [1440, 768, 390]) {
  test(`axe A/AA sem violações: ${theme}, ${lang}, ${width}px, em todos os estados`, async ({ page }) => {
    test.setTimeout(60000);
    await open(page, { theme, lang, width, motion: 'no-preference' });
    const audit = async (state) => {
      // Numa máquina lenta a entrada pode passar da espera fixa, e o texto semitransparente reprova o
      // contraste. As contínuas e as pausadas não terminam e ficam de fora; em 10 s sem fim, falha.
      await expect.poll(() => page.evaluate(() => document.getAnimations()
        .filter((a) => a.playState === 'running' && Number.isFinite(a.effect.getComputedTiming().endTime)).length), { message: `${state}: animações por terminar`, timeout: 10000 }).toBe(0);
      const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      const unique = await new AxeBuilder({ page }).withRules(['landmark-unique']).analyze();
      expect(unique.violations.map((v) => v.nodes.map((n) => n.target).join(' | ')), `${state}: regiões com o mesmo nome`).toEqual([]);
      expect(r.passes.length, state).toBeGreaterThan(10);
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`), state).toEqual([]);
      // Só o contraste pode ficar incompleto: é o que os testes por pixels abaixo cobrem.
      expect(r.incomplete.filter((v) => v.id !== 'color-contrast').map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`), state).toEqual([]);
    };
    // Conteúdo revelado e animações terminadas, para não auditar um quadro intermediário.
    await page.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-revealed')));
    await page.waitForTimeout(1500);
    await audit('página, animação rodando');
    const pause = page.locator('[data-motion-toggle]');
    if (await pause.isVisible()) {
      await pause.click();
      await audit('animações pausadas');
    }
    if (width <= 860) {
      await openMenu(page);
      await audit('menu aberto');
      await page.keyboard.press('Escape');
    }
    await openCases(page);
    await page.waitForTimeout(500);
    await audit('cases abertos');
    await zoomAll(page);
    await audit('imagens ampliadas');
  });
}

for (const [theme, width, lang] of [...THEMES.flatMap((t) => [[t, 1440, 'pt'], [t, 390, 'pt']]), ['dark', 768, 'en'], ['light', 768, 'en']]) {
  test(`contraste do texto e dos ícones pelos pixels: ${theme}, ${width}px, ${lang}`, async ({ page }) => {
    test.setTimeout(60000);
    await open(page, { theme, width, lang });
    if (width <= 860) {
      await openMenu(page);
      const menu = await measureContrast(page, { scope: '.site-header', fullPage: false });
      expect(menu.length).toBeGreaterThan(8);
      expect(unmeasured(menu)).toEqual([]);
      expect(failures(menu)).toEqual([]);
      await page.keyboard.press('Escape');
    }
    await openCases(page);
    await zoomAll(page);
    const all = await measureContrast(page);
    expect(all.filter((m) => m.kind === 'texto').length).toBeGreaterThan(200);
    // O link de pular fica fora da tela até receber o foco; é medido focado, abaixo.
    expect(unmeasured(all.filter((m) => m.name !== 'skip-link'))).toEqual([]);
    expect(failures(all)).toEqual([]);
    // Header translúcido sobre o conteúdo que passa por baixo.
    const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let i = 1; i <= 24; i += 1) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), (total * i) / 24);
      const bar = await measureContrast(page, { scope: '.site-header', fullPage: false });
      expect(bar.length).toBeGreaterThan(3);
      expect(unmeasured(bar)).toEqual([]);
      expect(failures(bar), `rolagem ${i}/24`).toEqual([]);
    }
  });

  test(`contraste dos estados e anel de foco inteiro: ${theme}, ${width}px, ${lang}`, async ({ page }) => {
    test.setTimeout(90000);
    await open(page, { theme, width, lang });
    await openCases(page);
    // Um exemplar de cada tipo de controle, por classe e estado.
    const count = await page.evaluate((sel) => {
      const seen = new Set();
      let n = 0;
      for (const e of document.querySelectorAll(sel)) {
        const key = `${e.className}|${e.getAttribute('aria-pressed')}|${e.closest('header, footer, section')?.id}`;
        if (!e.checkVisibility({ visibilityProperty: true }) || seen.has(key)) continue;
        seen.add(key);
        e.dataset.probe = String(n);
        n += 1;
      }
      return n;
    }, CONTROLS);
    expect(count).toBeGreaterThan(12);
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip-link')).toBeFocused();
    const skip = await measureContrast(page, { scope: '.skip-link', fullPage: false });
    expect(skip.filter((m) => m.measured && m.kind === 'texto').length).toBeGreaterThan(0);
    expect(failures(skip)).toEqual([]);
    await page.keyboard.press('Tab');
    for (let i = 0; i < count; i += 1) {
      const control = page.locator(`[data-probe="${i}"]`);
      const label = `${await control.evaluate((e) => e.className)} (${i})`;
      const ring = await measureFocusRing(page, control);
      expect(ring.ratio, `anel de ${label}: contraste`).toBeGreaterThanOrEqual(3);
      expect(ring.visible, `anel de ${label}: parte visível`).toBeGreaterThanOrEqual(0.98);
      await control.evaluate((e) => e.blur());
      const box = await control.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + Math.min(box.height / 2, 20));
      await page.waitForTimeout(200);
      const hover = await measureContrast(page, { scope: `[data-probe="${i}"]`, fullPage: false });
      if (await control.evaluate((e) => Boolean(e.textContent.trim() || e.querySelector('svg')))) {
        expect(hover.filter((m) => m.measured).length, `${label} com o cursor: algo medido`).toBeGreaterThan(0);
      }
      expect(unmeasured(hover), `${label} com o cursor`).toEqual([]);
      expect(failures(hover), `${label} com o cursor`).toEqual([]);
      if (await control.evaluate((e) => e.matches('a, button, summary'))) {
        await page.mouse.down();
        await page.waitForTimeout(200);
        const pressed = await measureContrast(page, { scope: `[data-probe="${i}"]`, fullPage: false });
        expect(unmeasured(pressed), `${label} pressionado`).toEqual([]);
        expect(failures(pressed), `${label} pressionado`).toEqual([]);
      }
      // Solta fora do controle, sem acioná-lo.
      await page.mouse.move(1, 1);
      await page.mouse.up();
    }
  });
}

for (const theme of THEMES) {
  test(`contraste do hero com a grade reagindo ao cursor: ${theme}`, async ({ page }) => {
    await open(page, { theme, motion: 'no-preference' });
    await page.waitForTimeout(1500);
    for (const sel of ['.hero__role', '.hero__lead', '.hero__stack']) {
      const box = await page.locator(sel).boundingBox();
      await page.mouse.move(box.x, box.y);
      await page.mouse.move(box.x + box.width * 0.4, box.y + box.height / 2, { steps: 6 });
      await page.waitForTimeout(250);
      const hero = await measureContrast(page, { scope: '.hero', fullPage: false });
      // Os três blocos de texto do hero, com o cursor sobre um deles, estão na janela.
      for (const block of ['hero__role', 'hero__lead', 'hero__stack']) expect(hero.some((m) => m.measured && m.name.includes(block)), block).toBe(true);
      expect(failures(hero), sel).toEqual([]);
    }
  });
}

test('o medidor de contraste reconhece valores conhecidos e o pior ponto de um gradiente', async ({ page }) => {
  await page.setContent(`<body style="margin:0;background:#fff;font:16px sans-serif">
    <p id="a" style="color:#767676">limite</p><p id="b" style="color:#777">abaixo</p>
    <p id="c" style="color:#fff;background:linear-gradient(90deg,#000,#fff)">gradiente de ponta a ponta do bloco, com texto longo o bastante para chegar ao lado claro da tela inteira, de uma margem até a outra</p>
    <p id="d" style="color:#000;opacity:.3">opacidade</p></body>`);
  const at = async (id) => (await measureContrast(page, { scope: `#${id}`, fullPage: false }))[0].ratio;
  expect(await at('a')).toBeCloseTo(4.54, 1);
  expect(await at('b')).toBeLessThan(4.5);
  expect(await at('c')).toBeLessThan(2);
  expect(await at('d')).toBeLessThan(2.2);
});

test('o medidor de contraste mede a tinta dos ícones, a parte de marca do logo e relata o que não mediu', async ({ page }) => {
  await page.setContent(`<body style="margin:0;background:#fff">
    <button id="a" aria-label="x" style="all:unset;color:#000"><svg width="24" height="24"><path d="M2 2h20v20H2z" stroke="#ddd" fill="none" stroke-width="3"/></svg></button>
    <button id="b" aria-label="y" style="all:unset"><svg width="24" height="24"><path d="M2 2h20v20H2z" fill="#000"/><circle cx="12" cy="12" r="5" fill="#eee"/></svg></button>
    <a id="c" href="#" aria-label="z"><svg width="40" height="40"><polygon points="0,0 20,0 20,20" fill="#000"/><polygon class="k-pipeline" points="20,20 40,20 40,40" fill="#00aafc"/></svg></a>
    <p id="d" style="position:absolute;left:-9999px">fora da tela</p></body>`);
  const at = async (id) => measureContrast(page, { scope: `#${id}`, fullPage: false });
  // Traço claro de um ícone de controle: falha, mesmo com a cor de texto escura.
  expect((await at('a')).find((m) => m.kind === 'ícone de controle').ratio).toBeLessThan(1.5);
  // Ícone de duas tintas: as duas são medidas como ícone de controle.
  expect((await at('b')).filter((m) => m.kind === 'ícone de controle').map((m) => m.ratio < 3)).toEqual([false, true]);
  // Logo: só o segmento .k-pipeline é parte de marca.
  expect((await at('c')).map((m) => m.kind).sort()).toEqual(['segmento de marca do logo', 'ícone de controle']);
  expect((await at('d')).map((m) => m.measured)).toEqual([false]);
});

// A10: Tab e Shift+Tab do começo ao fim, com o controle focado entre o header e o fim da janela.
async function walk(page, browserName, back) {
  await page.evaluate(async () => {
    for (const i of document.images) i.loading = 'eager';
    await Promise.all([...document.images].filter((i) => i.checkVisibility()).map((i) => i.decode().catch(() => {})));
  });
  if (back) {
    await page.evaluate(() => {
      const last = [...document.querySelectorAll('a[href], button')].filter((e) => e.checkVisibility()).at(-1);
      last.dataset.start = '';
      last.focus();
    });
  }
  // O WebKit só percorre links com Alt (preferência do sistema no macOS).
  const key = `${browserName === 'webkit' ? 'Alt+' : ''}${back ? 'Shift+' : ''}Tab`;
  const visited = [];
  for (let i = 0; i < 90; i += 1) {
    await page.keyboard.press(key);
    const stop = await page.evaluate(async () => {
      for (let still = 0, y = -1; still < 2;) {
        await new Promise((done) => { requestAnimationFrame(() => setTimeout(done, 10)); });
        still = scrollY === y ? still + 1 : 0;
        y = scrollY;
      }
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      const again = 'visited' in e.dataset;
      e.dataset.visited = '';
      const r = e.getBoundingClientRect();
      // O painel do menu fecha quando o foco sai do header; o teste do menu aberto exige isso no fim.
      const top = Math.max(0, document.querySelector('.site-header').getBoundingClientRect().bottom);
      const s = getComputedStyle(e);
      return { again, name: `${e.className} "${e.textContent.trim().slice(0, 16)}"`, skip: Boolean(e.closest('.site-header')) || e.matches('.skip-link'),
        above: top - r.top, below: r.bottom - innerHeight, tall: r.height > innerHeight - top, free: innerHeight - top, inView: Math.min(r.bottom, innerHeight) - Math.max(r.top, top),
        ring: s.outlineStyle === 'solid' && parseFloat(s.outlineWidth) >= 2 };
    });
    if (!stop) continue;
    if (stop.again) return { visited, missed: await missed(page) };
    visited.push(stop);
  }
  throw new Error('o percurso não deu a volta na página em 90 paradas');
}
/** Controles visíveis do conteúdo por onde o Tab não passou (fora o de partida do Shift+Tab). */
const missed = (page) => page.evaluate(() => [...document.querySelectorAll('main a[href], main button, main summary, main [tabindex="0"], footer a[href]')]
  .filter((e) => e.checkVisibility({ visibilityProperty: true }) && !('visited' in e.dataset) && !('start' in e.dataset)).map((e) => e.className || e.tagName));
function checkWalk({ visited, missed: left }) {
  expect(left).toEqual([]);
  const content = visited.filter((v) => !v.skip);
  expect(content.length).toBeGreaterThan(25);
  // Controle que cabe na janela: inteiro. Moldura maior que ela: em parte, com o anel presente.
  expect(content.filter((v) => !v.tall && (v.above > 0.6 || v.below > 0.6)).map((v) => `${v.name}: ${v.above.toFixed(1)} sob o header, ${v.below.toFixed(1)} abaixo da janela`)).toEqual([]);
  expect(content.filter((v) => v.tall && (v.inView < v.free / 2 - 1 || !v.name.includes('case-figure__frame'))).map((v) => `${v.name}: ${v.inView.toFixed(0)} de ${v.free.toFixed(0)} px`)).toEqual([]);
  expect(content.filter((v) => !v.ring).map((v) => v.name)).toEqual([]);
}
for (const back of [false, true]) {
  const way = back ? 'Shift+Tab' : 'Tab';
  for (const [width, height, zoomed] of [[1440, 900, false], [1440, 900, true], [390, 844, false], [390, 844, true], [844, 390, false]]) {
    test(`A10: ${way} mostra o controle inteiro, ${width}x${height}${zoomed ? ', imagens ampliadas' : ''}`, async ({ page, browserName }) => {
      test.setTimeout(60000);
      await open(page, { width, height });
      await openCases(page);
      if (zoomed) await zoomAll(page);
      checkWalk(await walk(page, browserName, back));
    });
  }
  for (const [width, height, font] of [[390, 844, 16], [844, 390, 16], [390, 844, 32]]) {
    // Na volta, focar o último controle já fecha o painel; o Shift+Tab com ele aberto está em header.spec.
    test(`A10: ${way} ${back ? 'depois de abrir' : 'com'} o menu recolhido${back ? '' : ' aberto'}, ${width}x${height}${font > 16 ? ', texto a 200%' : ''}`, async ({ fontPage, browserName }) => {
      test.setTimeout(60000);
      const page = await fontPage({ font });
      await open(page, { width, height });
      await openCases(page);
      await openMenu(page);
      checkWalk(await walk(page, browserName, back));
      // 10.5I.2.R1: o painel fecha quando o foco sai do header, e nada fica atrás dele.
      await expect(page.locator('[data-menu-toggle]')).toHaveAttribute('aria-expanded', 'false');
    });
  }
  test(`A10 com texto a 200%: ${way} mostra o controle inteiro, 390x844`, async ({ fontPage, browserName }) => {
    test.setTimeout(60000);
    const page = await fontPage({ font: 32 });
    await open(page, { width: 390, height: 844 });
    await openCases(page);
    checkWalk(await walk(page, browserName, back));
  });
}

// Tab logo depois de um link do menu, com rolagem suave: a correção de A10 espera a rolagem do
// navegador terminar e não a interrompe (antes, o controle acabava na borda de baixo).
// A interrupção é medida diretamente: o site rolar antes do scrollend. Só a posição não basta, porque o
// WebKit, com a máquina lenta, às vezes termina no destino do link e ignora a rolagem do foco; o site então
// completa o que falta, e o controle fica inteiro, mas perto da borda de baixo (L-20). O registro só vê
// window.scroll, scrollTo e scrollBy, que é o que a correção de A10 usa.
for (const width of [1440, 390]) {
  test(`A10 com rolagem suave: Tab logo depois do menu deixa o controle onde o navegador o pôs, ${width}px`, async ({ page, browserName }) => {
    await page.addInitScript(() => {
      window.__scrolls = [];
      for (const name of ['scroll', 'scrollTo', 'scrollBy']) {
        const native = window[name];
        window[name] = function (...args) { window.__scrolls.push({ by: 'site' }); return native.apply(this, args); };
      }
      window.addEventListener('scrollend', (e) => {
        if (e.target !== document) return;
        const section = document.getElementById('skills');
        const start = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + parseFloat(getComputedStyle(section).scrollMarginTop);
        window.__scrolls.push({ by: 'scrollend', atLink: Math.abs(section.getBoundingClientRect().top - start) <= 1 });
      }, true);
      // Só interessa o que vem depois do Tab.
      window.addEventListener('keydown', (e) => { if (e.key === 'Tab') window.__scrolls = []; }, true);
    });
    await open(page, { width, height: 900, motion: 'no-preference' });
    if (width <= 860) await page.locator('[data-menu-toggle]').press('Enter');
    const link = page.locator('.site-nav__link[href="#skills"]');
    await link.focus();
    await link.press('Enter');
    await page.keyboard.press(`${browserName === 'webkit' ? 'Alt+' : ''}Tab`);
    await page.waitForFunction(() => window.__scrolls.length > 0);
    await page.waitForFunction(() => new Promise((done) => { let y = scrollY; let still = 0; const f = () => { still = scrollY === y ? still + 1 : 0; y = scrollY; if (still >= 20) done(true); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
    const r = await page.evaluate(() => { const b = document.activeElement.getBoundingClientRect(); const c = getComputedStyle(document.activeElement); return { ring: parseFloat(c.outlineWidth) + parseFloat(c.outlineOffset), top: b.top, bottom: b.bottom, middle: (b.top + b.bottom) / 2 / innerHeight }; });
    expect(r.top).toBeGreaterThan(64);
    expect(r.bottom).toBeLessThan(900);
    const scrolls = await page.evaluate(() => window.__scrolls);
    expect(scrolls[0], `o site não rola antes de a rolagem do navegador terminar: ${JSON.stringify(scrolls)}`).toMatchObject({ by: 'scrollend' });
    // Sem interrupção, o navegador põe o controle entre 0,48 e 0,70 da altura da janela; a rolagem
    // interrompida o deixava rente à borda de baixo (0,96). Exceção só no WebKit: terminou no destino do link, e o site completou.
    expect(r.middle).toBeGreaterThan(0.3);
    const completed = browserName === 'webkit' && scrolls[0].atLink && scrolls.some((e) => e.by === 'site');
    if (completed) expect(r.bottom + r.ring, 'controle e anel inteiros').toBeLessThanOrEqual(900.5);
    else expect(r.middle).toBeLessThan(0.8);
  });
}

// Nomes das molduras (10.5I.2.R1): tipo e título do case, ou legenda e título quando o tipo se
// repete no case; telas só com nome quando ampliadas; nenhum texto do idioma oculto.
for (const lang of ['pt', 'en']) {
  test(`molduras com nome próprio: título do case, ${lang}`, async ({ page }) => {
    await open(page, { lang });
    await openCases(page);
    const names = () => page.evaluate(() => [...document.querySelectorAll('[data-figure-frame]')].map((f) => {
      const ids = (f.getAttribute('aria-labelledby') ?? '').split(' ').filter(Boolean);
      const text = (e) => [...e.childNodes].map((n) => (n.nodeType === 3 || n.checkVisibility?.() ? n.textContent : '')).join('').trim();
      const visible = (id) => { const e = document.getElementById(id); return e ? text(e) : null; };
      return { id: f.id, role: f.getAttribute('role'), parts: ids.map(visible), title: text(f.closest('.case').querySelector('.case__title')), type: text(f.closest('[data-case-figure]').querySelector('.case-figure__type')) };
    }));
    const check = (list, zoomed) => {
      for (const n of list) {
        const diagram = n.role === 'region' && !zoomed.has(n.id);
        if (!diagram && !zoomed.has(n.id)) { expect(n.parts, n.id).toEqual([]); continue; }
        expect(n.parts.length, n.id).toBe(2);
        expect(n.parts[1], n.id).toBe(n.title);
        expect(n.parts[0].startsWith(n.type), n.id).toBe(true);
      }
      const full = list.filter((n) => n.parts.length).map((n) => n.parts.join(' '));
      expect(new Set(full).size).toBe(full.length);
      return full.length;
    };
    const before = await names();
    const diagrams = new Set(before.filter((n) => n.role === 'region').map((n) => n.id));
    check(before, new Set());
    expect(diagrams.size).toBeGreaterThan(0);
    await zoomAll(page);
    const zoomed = await names();
    const zoomedIds = new Set(zoomed.filter((n) => n.role === 'region' && !diagrams.has(n.id)).map((n) => n.id));
    expect(check(zoomed, zoomedIds)).toBe(9);
    // Reduzir de novo tira o nome das telas.
    await page.evaluate(() => document.querySelectorAll('[data-figure-zoom]').forEach((b) => b.click()));
    await expect(page.locator('.case-figure.is-zoomed')).toHaveCount(0);
    check(await names(), new Set());
    const broken = await page.evaluate(() => [...document.querySelectorAll('[aria-labelledby]')].flatMap((e) => e.getAttribute('aria-labelledby').split(' ').filter((id) => !document.getElementById(id))));
    expect(broken).toEqual([]);
  });
}

test('impressão: header só na primeira página e atalho oculto, sem nada fixo sobre o texto (T-05, HV.R4)', async ({ page }) => {
  await open(page, { theme: 'dark', lang: 'pt', width: 1440 });
  await page.emulateMedia({ media: 'print' });
  const r = await page.evaluate(() => ({
    fixed: [...document.querySelectorAll('body *')].filter((e) => e.checkVisibility() && getComputedStyle(e).position === 'fixed').map((e) => e.className),
    skip: getComputedStyle(document.querySelector('.skip-link')).display,
    header: getComputedStyle(document.querySelector('.site-header')).position,
  }));
  expect(r.fixed).toEqual([]);
  expect(r.skip).toBe('none');
  expect(r.header).toBe('absolute');
  // Na largura do papel, com o menu aberto: o painel também não cobre o texto.
  await page.emulateMedia({ media: 'screen' });
  await page.setViewportSize({ width: 760, height: 900 });
  await openMenu(page);
  await expect(page.locator('.site-nav')).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.site-nav')).toBeHidden();
});

test('impressão durante a entrada do hero: textos e pipeline completos, e a entrada não se repete depois (T-05, HV.R4)', async ({ page }) => {
  await open(page, { theme: 'dark', lang: 'pt', width: 1440, motion: 'no-preference' });
  const hidden = () => page.evaluate(() => [...document.querySelectorAll('.hero__text *, .pipeline__svg--full .pipe-in:not(.pipe-halo), .hero .k-seg')].filter((e) => getComputedStyle(e).opacity !== '1').length);
  // Entrada recomeçada: é o que o navegador pode fazer ao montar as páginas.
  await page.evaluate(() => document.getAnimations().forEach((a) => { if (a.effect.getComputedTiming().iterations !== Infinity) a.currentTime = 0; }));
  expect(await hidden()).toBeGreaterThan(0);
  await page.emulateMedia({ media: 'print', reducedMotion: 'no-preference' });
  expect(await hidden()).toBe(0);
  await page.emulateMedia({ media: 'screen', reducedMotion: 'no-preference' });
  await page.waitForTimeout(1800);
  await page.emulateMedia({ media: 'print', reducedMotion: 'no-preference' });
  await page.emulateMedia({ media: 'screen', reducedMotion: 'no-preference' });
  expect(await hidden()).toBe(0);
});

for (const [scheme, theme] of [['light', 'dark'], ['dark', 'light'], ['light', 'light'], ['dark', 'dark']]) {
  test(`contraste forçado ${scheme}, tema ${theme}: logo inteiro, idioma e seção ativos identificados (T-06, HV.R4)`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'a emulação de contraste forçado só existe no Chrome');
    await open(page, { theme, lang: 'pt', width: 1440 });
    await page.emulateMedia({ forcedColors: 'active', colorScheme: scheme });
    const read = () => page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement('i'));
      probe.style.color = 'CanvasText';
      const ink = getComputedStyle(probe).color;
      probe.remove();
      return {
        ink: [...new Set([...document.querySelectorAll('.k-seg:not(.k-pipeline)')].map((e) => getComputedStyle(e).fill === ink))],
        lang: Object.fromEntries([...document.querySelectorAll('[data-lang-option]')].map((b) => [b.dataset.langOption, getComputedStyle(b).textDecorationLine])),
      };
    });
    expect(await read()).toEqual({ ink: [true], lang: { pt: 'underline', en: 'none' } });
    await page.locator('[data-lang-option="en"]').click();
    expect((await read()).lang).toEqual({ pt: 'none', en: 'underline' });
    // Seção ativa: o traço existe só nela e não se confunde com o fundo.
    await page.evaluate(() => document.querySelector('#work').scrollIntoView({ behavior: 'instant' }));
    await expect(page.locator('.site-nav__link[aria-current="location"]')).toHaveAttribute('href', '#work');
    const lines = () => page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement('i'));
      probe.style.backgroundColor = 'Canvas';
      const canvas = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return [...document.querySelectorAll('.site-nav__link')].filter((a) => {
        const line = getComputedStyle(a, '::after');
        return new DOMMatrix(line.transform).a === 1 && line.backgroundColor !== canvas;
      }).map((a) => a.hash);
    });
    await expect.poll(lines).toEqual(['#work']);
    // Fora desse modo, nada muda.
    await page.emulateMedia({ forcedColors: 'none' });
    expect((await read()).lang).toEqual({ pt: 'none', en: 'none' });
  });
}
