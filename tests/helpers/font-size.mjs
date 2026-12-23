// Página com a fonte padrão do navegador ampliada (WCAG 1.4.4), por navegador (10.5I.1):
// - Chrome: tamanho padrão da fonte pelo protocolo de depuração;
// - Firefox: a preferência real do navegador, num processo próprio;
// - WebKit: simulação, porque ele não expõe a configuração. A raiz recebe o tamanho e os pontos de
//   quebra em em são multiplicados, já que em numa consulta de mídia segue a fonte do navegador.
import { test as base, expect } from '@playwright/test';
import { checkHtml, insertPolicy } from '../../scripts/lib/csp.mjs';

const FONT_SHEET = '/__fonte-ampliada.css';

const EM_WIDTH = /((?:min-|max-)?width\s*(?::|[<>]=?)\s*)([\d.]+)em/g;
const EM_MEDIA = /@media[^{]*?[\d.]em\b/;

async function simulate(page, font) {
  await page.route('**/*', async (route) => {
    if (new URL(route.request().url()).pathname === FONT_SHEET) return route.fulfill({ contentType: 'text/css', body: `html{font-size:${font}px!important}` });
    const type = route.request().resourceType();
    if (!['document', 'stylesheet', 'script'].includes(type)) return route.fallback();
    const response = await route.fetch();
    const source = await response.text();
    let body = source.replace(EM_WIDTH, (_, prefix, n) => `${prefix}${(n * font) / 16}em`);
    // Uma consulta em em que a simulação não reconheça tornaria o teste falso: falha aqui.
    if (EM_MEDIA.test(source.replace(EM_WIDTH, ''))) throw new Error(`consulta em em não simulada: ${route.request().url()}`);
    if (type === 'document') {
      // A política servida precisa estar certa antes de ser refeita, senão a troca esconderia o erro.
      if (checkHtml(source).length) throw new Error(`política servida inválida: ${checkHtml(source).join('; ')}`);
      // A política continua ligada (10.7.2): a regra vem de um arquivo da origem, e os hashes são refeitos,
      // porque a simulação muda os pontos de quebra também nos scripts embutidos.
      body = body.replace('</head>', `<link rel="stylesheet" href="${FONT_SHEET}"></head>`).replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '');
      body = insertPolicy(body);
    }
    const headers = { ...response.headers() };
    delete headers['content-length'];
    return route.fulfill({ status: response.status(), headers, body });
  });
}

export const test = base.extend({
  /** fontPage({ font, js }): página nova, ainda sem navegar, com a fonte padrão pedida. */
  fontPage: async ({ browser, browserName, playwright, baseURL }, use, testInfo) => {
    const open = [];
    await use(async ({ font, js = true }) => {
      const options = { baseURL, javaScriptEnabled: js };
      if (browserName === 'firefox') {
        const own = await playwright.firefox.launch({
          firefoxUserPrefs: { 'font.size.variable.x-western': font, 'font.size.variable.x-unicode': font },
        });
        open.push(own);
        return (await own.newContext(options)).newPage();
      }
      const context = await browser.newContext(options);
      open.push(context);
      const page = await context.newPage();
      if (browserName === 'webkit') {
        testInfo.annotations.push({ type: 'simulação', description: 'fonte padrão ampliada simulada: o WebKit não expõe essa configuração' });
        await simulate(page, font);
      } else {
        const cdp = await context.newCDPSession(page);
        await cdp.send('Page.enable');
        await cdp.send('Page.setFontSizes', { fontSizes: { standard: font, fixed: Math.round(font * 0.8125) } });
      }
      return page;
    });
    for (const item of open.reverse()) await item.close();
  },
});

export { expect };
