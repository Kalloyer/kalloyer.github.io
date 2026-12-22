// Fundação visual (10.5A) no navegador: estilos tipográficos, espaçamento e fontes locais.
import { test, expect } from '@playwright/test';
import { firstFamily } from '../helpers/engines.mjs';
import { readFileSync } from 'node:fs';

const tokens = JSON.parse(readFileSync('docs/design/design-tokens.json', 'utf8'));
const ORIGIN = 'http://127.0.0.1:4178';
const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

// Avalia clamp(Arem, Brem + Cvw, Drem) ou um valor em rem para a largura dada (1rem = 16px).
function px(value, width) {
  const rem = (v) => parseFloat(v) * 16;
  const m = /^clamp\(([\d.]+)rem, ([\d.]+)rem \+ ([\d.]+)vw, ([\d.]+)rem\)$/.exec(value);
  if (!m) return rem(value);
  const preferred = rem(m[2]) + (parseFloat(m[3]) * width) / 100;
  return Math.min(Math.max(preferred, rem(m[1])), rem(m[4]));
}

const WIDTHS = [320, 1440];

for (const width of WIDTHS) {
  test(`estilos tipográficos nomeados em ${width}px conferem com font.size`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const names = Object.keys(tokens.font.size);
    const got = await page.evaluate((list) => {
      const out = {};
      for (const [key, cls] of list) {
        const el = document.createElement('p');
        el.className = `type-${cls}`;
        el.textContent = 'Ação';
        document.body.append(el);
        const c = getComputedStyle(el);
        out[key] = {
          size: parseFloat(c.fontSize), lh: c.lineHeight, ls: c.letterSpacing, weight: c.fontWeight,
          family: c.fontFamily, transform: c.textTransform,
        };
        el.remove();
      }
      return out;
    }, names.map((k) => [k, kebab(k)]));
    for (const key of names) {
      const t = tokens.font.size[key];
      const g = got[key];
      expect(g.size, `${key} tamanho`).toBeCloseTo(px(t.$value, width), 1);
      expect(parseFloat(g.lh) / g.size, `${key} linha`).toBeCloseTo(t.lineHeight, 2);
      const ls = t.letterSpacing === '0' ? 0 : parseFloat(t.letterSpacing) * g.size;
      expect(g.ls === 'normal' ? 0 : parseFloat(g.ls), `${key} tracking`).toBeCloseTo(ls, 1);
      expect(Number(g.weight), `${key} peso`).toBe(t.weight);
      expect(firstFamily(g.family), `${key} família`).toBe(t.family === 'mono' ? 'JetBrains Mono' : 'Hanken Grotesk Variable');
      expect(g.transform, `${key} caixa`).toBe(t.textTransform ?? 'none');
    }
  });
}

test('variáveis de espaçamento, leitura e primitivas de layout resolvem os valores do JSON', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const got = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const v = (n) => root.getPropertyValue(n).trim();
    const box = document.createElement('div');
    box.className = 'section-y measure-reading';
    const wide = document.createElement('div');
    wide.className = 'container-page';
    document.body.append(wide);
    document.body.append(box);
    const c = getComputedStyle(box);
    const r = { caseGap: v('--space-case-gap'), sectionY: v('--space-section-y'), touch: v('--space-touch-target'),
      menu: v('--space-menu-link-target'), measure: v('--measure-reading'), padTop: c.paddingTop, width: wide.getBoundingClientRect().width,
      maxWidth: c.maxWidth, bodyFont: getComputedStyle(document.body).fontSize };
    box.remove();
    wide.remove();
    return r;
  });
  expect(got.caseGap).toBe('28px');
  expect(got.sectionY).toBe('88px');
  expect(got.touch).toBe('44px');
  expect(got.menu).toBe('52px');
  expect(got.measure).toBe('68ch');
  expect(got.padTop).toBe('88px');
  expect(got.width).toBeCloseTo(1280, 0);
  expect(got.bodyFont).toBe('16px');
});

test('seção compacta até 900px usa o espaçamento reduzido', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const pad = await page.evaluate(() => {
    const box = document.createElement('div');
    box.className = 'section-y';
    document.body.append(box);
    return parseFloat(getComputedStyle(box).paddingTop);
  });
  expect(pad).toBeCloseTo(Math.min(Math.max(0.09 * 390, 56), 80), 1); // clamp(56px, 9vw, 80px)
});

test('as três faces auto-hospedadas carregam de /fonts/ e nenhuma requisição sai da origem local', async ({ page }) => {
  const requests = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.goto('/');
  const status = await page.evaluate(async () => {
    const probes = [
      '400 16px "Hanken Grotesk Variable"', '700 16px "Hanken Grotesk Variable"',
      '400 16px "JetBrains Mono"', '500 16px "JetBrains Mono"',
    ];
    for (const p of probes) await document.fonts.load(p, 'Ação');
    // As faces de reserva (10.5I.5) só usam fontes do aparelho: ver loading.spec.mjs.
    return [...document.fonts].filter((f) => !f.family.includes('Reserva')).map((f) => `${f.family}|${f.weight}|${f.status}`);
  });
  expect(status.filter((s) => !s.endsWith('|loaded'))).toEqual([]);
  expect(status.length).toBe(3);
  const fontRequests = requests.filter((u) => u.includes('/fonts/'));
  expect(fontRequests.length).toBe(3);
  expect(requests.filter((u) => !u.startsWith(ORIGIN))).toEqual([]);
});
