// Diferenças de medição entre Chrome, Firefox e WebKit (10.5I.1). Nada aqui afrouxa uma
// verificação: cada função devolve o valor exato que o navegador deve produzir.
import { expect } from '@playwright/test';

/** Primeira família da lista. O CSSOM do Chrome põe aspas nos nomes com espaço; os outros, não. */
export const firstFamily = (list) => list.split(',')[0].trim().replace(/^"(.*)"$/, '$1');

/** font-size calculado: o Firefox guarda o tamanho em unidades de 1/60 px (11,52 px vira 11,5167 px). */
export function fontPx(px, browserName) {
  const value = browserName === 'firefox' ? Math.round(px * 60) / 60 : px;
  return `${Number(value.toFixed(4))}px`;
}

/**
 * Fontes carregadas, também sem JavaScript: no Firefox do Playwright a promessa de
 * document.fonts.ready nunca chega com o JavaScript da página desligado.
 */
export async function fontsLoaded(page) {
  await expect.poll(() => page.evaluate(() => {
    const faces = [...document.fonts].map((f) => f.status);
    return document.fonts.status === 'loaded' && faces.includes('loaded') && !faces.includes('loading');
  })).toBe(true);
}

/**
 * Falha real conhecida de um navegador (DECISIONS.md, 10.5I.1). `ok` é o resultado já medido do
 * sintoma: erro de medição (seletor, página) falha antes de chegar aqui, e o resto do teste vale. Onde a falha existe (`present`), o sintoma precisa
 * continuar igual: se a verificação passar, o teste falha para que o registro seja retirado.
 */
export function knownFailure(testInfo, present, description, ok) {
  if (!present) {
    expect(ok, description).toBe(true);
    return;
  }
  if (ok === false) {
    testInfo.annotations.push({ type: 'falha real', description });
    return;
  }
  throw new Error(`a falha registrada não acontece mais; retire o registro: ${description}`);
}
