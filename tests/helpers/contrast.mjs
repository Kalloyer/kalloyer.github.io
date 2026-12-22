// Contraste pelo que é de fato desenhado (10.5I.2). A cor da frente vem do estilo calculado, com a
// opacidade dos ancestrais; o fundo vem dos pixels de uma captura sem texto nem ícones. Assim valem
// os gradientes, as camadas, o clip-path e o canvas, que o axe declara não conseguir resolver.
// A razão é a do pior pixel do fundo sob cada texto ou ícone, e não uma média.

const HIDE = `*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important;
  text-shadow: none !important; caret-color: transparent !important; transition: none !important; }
  svg { visibility: hidden !important; } svg * { visibility: hidden !important; }`;

const STEP = 4000;

/** Mede textos e ícones visíveis dentro de `scope`; `fullPage` cobre a página inteira. */
export async function measureContrast(page, { scope = 'body', fullPage = true } = {}) {
  // No topo: fora dele, o header fixo cobriria um trecho do conteúdo na captura da página inteira.
  if (fullPage) await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  const items = await page.evaluate(([sel, whole]) => {
    const seen = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const opacity = (e) => { let o = 1; for (let a = e; a; a = a.parentElement) o *= Number(getComputedStyle(a).opacity); return o; };
    const clipped = (e) => { for (let a = e; a; a = a.parentElement) { const r = a.getBoundingClientRect(); if (getComputedStyle(a).position === 'absolute' && r.width <= 1.5 && r.height <= 1.5) return true; } return false; };
    const name = (e) => { let a = e; while (a && !(typeof a.className === 'string' && a.className)) a = a.parentElement; return (a?.className ?? e.tagName).replace(/\s*astro-\w+/g, '').trim(); };
    const dx = whole ? scrollX : 0;
    const dy = whole ? scrollY : 0;
    const out = [];
    const pseudo = (e) => {
      for (const which of ['::before', '::after']) {
        const s = getComputedStyle(e, which);
        const text = s.content.match(/^"(.*[^\s].*)"/)?.[1];
        if (!text || s.display === 'none') continue;
        const r = e.getBoundingClientRect();
        out.push({ kind: 'texto', name: `${name(e)}${which}`, text, color: s.color, opacity: opacity(e) * Number(s.opacity), min: 4.5, hidden: false, rects: [[r.x + dx, r.y + dy, r.width, r.height]] });
      }
    };
    for (const e of document.querySelectorAll(sel === 'body' ? 'body *' : `${sel}, ${sel} *`)) {
      if (!seen(e) || clipped(e)) continue;
      pseudo(e);
      const s = getComputedStyle(e);
      const texts = [...e.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE && n.data.trim());
      if (texts.length && !e.closest('svg')) {
        const px = parseFloat(s.fontSize);
        const large = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700);
        const rects = texts.flatMap((n) => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()]; })
          .map((r) => [r.x + dx, r.y + dy, r.width, r.height]);
        out.push({ kind: 'texto', name: name(e), text: texts[0].data.trim().slice(0, 30), color: s.color, opacity: opacity(e), min: large ? 3 : 4.5, hidden: Boolean(e.closest('[aria-hidden="true"]')), rects });
      } else if (e.tagName.toLowerCase() === 'svg' && !e.parentElement.closest('svg')) {
        const control = e.closest('a, button, summary');
        const alone = Boolean(control) && ![...control.querySelectorAll('*'), control].some((x) => !x.closest('svg') && seen(x) && !clipped(x) && [...x.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.data.trim()));
        // A tinta de cada forma, e não a cor de texto do SVG: há desenhos com traço próprio.
        const inks = new Map();
        for (const shape of e.querySelectorAll('path, line, circle, ellipse, rect, polyline, polygon, use')) {
          const c = getComputedStyle(shape);
          const box = shape.getBoundingClientRect();
          if (!seen(shape) || shape.closest('defs, clipPath, mask') || (!box.width && !box.height)) continue;
          for (const ink of [c.stroke, c.fill]) {
            // Transparente: rgba com alfa 0 ou color(... / 0); rgb(0, 0, 0) é preto, não transparente.
            if (ink === 'none' || ink.startsWith('url') || /^rgba\(.*,\s*0\)$|\/\s*0\)$/.test(ink)) continue;
            // Só o segmento ciano do logo K Pipeline (.k-pipeline), cor de marca reservada
            // (DESIGN.md 1.1 e 2.2), é parte secundária: o K, em text ou logoInk, identifica o logo.
            const brand = shape.matches('.k-pipeline');
            const key = `${ink}|${opacity(shape)}|${brand}`;
            if (!inks.has(key)) inks.set(key, { ink, opacity: opacity(shape), brand, rects: [] });
            inks.get(key).rects.push([box.x + dx, box.y + dy, Math.max(1, box.width), Math.max(1, box.height)]);
          }
        }
        const purpose = alone ? 'ícone de controle' : e.closest('[aria-hidden="true"]') ? 'ícone decorativo' : 'ícone informativo';
        for (const ink of inks.values()) {
          out.push({ kind: ink.brand ? 'segmento de marca do logo' : purpose, name: name(e.parentElement), text: name(e), color: ink.ink, opacity: ink.opacity, min: 3, hidden: ink.brand || Boolean(e.closest('[aria-hidden="true"]')), rects: ink.rects });
        }
      }
    }
    return out;
  }, [scope, fullPage]);
  const style = await page.addStyleTag({ content: HIDE });
  // Em trechos, porque a página com tudo aberto passa do limite de altura de uma captura única.
  const [width, height] = await page.evaluate((whole) => (whole ? [document.documentElement.clientWidth, document.documentElement.scrollHeight] : [innerWidth, innerHeight]), fullPage);
  const pngs = [];
  for (let y = 0; y < height; y += STEP) {
    const clip = { x: 0, y, width, height: Math.min(STEP, height - y) };
    pngs.push((await page.screenshot({ fullPage, clip, animations: 'allow', scale: 'css' })).toString('base64'));
  }
  await style.evaluate((e) => e.remove());
  return page.evaluate(async ([list, parts, step]) => {
    const canvas = document.createElement('canvas');
    const images = await Promise.all(parts.map(async (data) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      return image;
    }));
    canvas.width = images[0].naturalWidth;
    canvas.height = images.reduce((sum, i) => sum + i.naturalHeight, 0);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    images.forEach((image, i) => ctx.drawImage(image, 0, i * step));
    const one = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const rgba = (c) => { one.clearRect(0, 0, 1, 1); one.fillStyle = c; one.fillRect(0, 0, 1, 1); return one.getImageData(0, 0, 1, 1).data; };
    const lum = (c) => { const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    return list.map(({ rects, ...item }) => {
      const fg = rgba(item.color);
      const alpha = (fg[3] / 255) * item.opacity;
      let ratio = Infinity;
      let background = '';
      const cache = new Set();
      for (const [x, y, w, h] of rects) {
        const x0 = Math.max(0, Math.round(x));
        const y0 = Math.max(0, Math.round(y));
        const ww = Math.min(canvas.width, Math.round(x + w)) - x0;
        const hh = Math.min(canvas.height, Math.round(y + h)) - y0;
        if (ww <= 0 || hh <= 0) continue;
        const d = ctx.getImageData(x0, y0, ww, hh).data;
        for (let i = 0; i < d.length; i += 4) {
          const id = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
          if (cache.has(id)) continue;
          cache.add(id);
          const bg = [d[i], d[i + 1], d[i + 2]];
          const a = lum([0, 1, 2].map((k) => fg[k] * alpha + bg[k] * (1 - alpha)));
          const z = lum(bg);
          const v = (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05);
          if (v < ratio) { ratio = v; background = `rgb(${bg.join(', ')})`; }
        }
      }
      // Sem nenhum pixel dentro da captura: devolvido como não medido, para quem chama decidir.
      return { ...item, ratio, background, measured: Number.isFinite(ratio) };
    });
  }, [items, pngs, STEP]);
}

/** Anel de foco (outline) de um controle já focado: contraste com o que está sob ele antes do foco
 *  e fração do anel que aparece de fato (um ancestral que recorta reduziria essa fração). */
export async function measureFocusRing(page, locator) {
  await locator.evaluate((e) => { e.blur(); e.scrollIntoView({ block: 'center', behavior: 'instant' }); });
  const shot = async () => (await page.screenshot({ scale: 'css' })).toString('base64');
  // Sem o texto e os ícones do próprio controle: o fundo do anel é a superfície.
  const style = await page.addStyleTag({ content: HIDE });
  const before = await shot();
  await style.evaluate((e) => e.remove());
  await locator.evaluate((e) => e.focus({ preventScroll: true, focusVisible: true }));
  await page.waitForTimeout(250);
  const after = await shot();
  return locator.evaluate(async (e, [b, a]) => {
    const load = async (d) => {
      const i = new Image();
      i.src = `data:image/png;base64,${d}`;
      await i.decode();
      const c = document.createElement('canvas');
      c.width = i.naturalWidth; c.height = i.naturalHeight;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(i, 0, 0);
      return x;
    };
    const [old, now] = [await load(b), await load(a)];
    // O logo desenha o anel no símbolo interno, e não no link.
    const ring = [e, ...e.querySelectorAll('*')].find((x) => getComputedStyle(x).outlineStyle === 'solid' && parseFloat(getComputedStyle(x).outlineWidth) > 0);
    if (!ring) return { ratio: 0, visible: 0, color: 'sem anel' };
    const s = getComputedStyle(ring);
    const r = ring.getBoundingClientRect();
    const o = parseFloat(s.outlineOffset) + parseFloat(s.outlineWidth) / 2;
    const color = s.outlineColor.match(/[\d.]+/g).slice(0, 3).map(Number);
    const lum = (c) => { const [p, q, t] = c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * p + 0.7152 * q + 0.0722 * t; };
    const points = [];
    const [L, T, R, B] = [r.left - o, r.top - o, r.right + o, r.bottom + o];
    // Pontos no meio do traço, fora dos cantos arredondados.
    for (let k = 0.2; k <= 0.8; k += 0.02) points.push([L + (R - L) * k, T], [L + (R - L) * k, B], [L, T + (B - T) * k], [R, T + (B - T) * k]);
    let ratio = Infinity;
    let drawn = 0;
    let total = 0;
    for (const [px, py] of points) {
      const [x, y] = [Math.floor(px), Math.floor(py)];
      if (y < 0 || y >= innerHeight) continue;
      total += 1;
      if (x < 0 || x >= innerWidth) continue;
      const bg = [...old.getImageData(x, y, 1, 1).data].slice(0, 3);
      const near = [...now.getImageData(Math.max(0, x - 1), Math.max(0, y - 1), 3, 3).data];
      let hit = false;
      for (let i = 0; i < near.length; i += 4) if (color.every((v, k2) => Math.abs(v - near[i + k2]) <= 12)) hit = true;
      if (hit) drawn += 1;
      const [m, n] = [lum(color), lum(bg)];
      ratio = Math.min(ratio, (Math.max(m, n) + 0.05) / (Math.min(m, n) + 0.05));
    }
    return { ratio, visible: total ? drawn / total : 0, color: s.outlineColor };
  }, [before, after]);
}
