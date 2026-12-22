// Posição de leitura ao trocar o idioma (P4, 10.5I.3; decisão 1-B de 2026-12-21).
// O bloco em leitura é o menor bloco de texto visível que cruza a linha logo abaixo do header;
// a troca preserva a fração dele que já estava acima da linha. Sem bloco na linha (margens,
// áreas sem texto), vale o primeiro bloco abaixo dela, à mesma distância; sem ele, a seção que
// cruza a linha, também pela fração. Sem nada disso, nada muda.

/**
 * @typedef {{ top: number, height: number }} Box caixa relativa à janela
 * @typedef {{ index: number, mode: 'fraction' | 'offset', fraction: number }} Anchor
 */

/**
 * @param {Box[]} blocks blocos de texto visíveis, na ordem do documento
 * @param {Box[]} sections seções visíveis, na ordem do documento
 * @param {number} line linha de leitura (fim do header)
 * @param {number} viewportHeight altura da janela
 * @returns {{ kind: 'block' | 'below' | 'section', anchor: Anchor } | null}
 */
export function chooseAnchor(blocks, sections, line, viewportHeight) {
  let best = -1;
  blocks.forEach((b, i) => {
    if (b.height > 0 && b.top <= line && b.top + b.height > line && (best < 0 || b.height < blocks[best].height)) best = i;
  });
  if (best >= 0) return { kind: 'block', anchor: { index: best, mode: 'fraction', fraction: (line - blocks[best].top) / blocks[best].height } };
  const below = blocks.findIndex((b) => b.height > 0 && b.top > line && b.top < viewportHeight);
  if (below >= 0) return { kind: 'below', anchor: { index: below, mode: 'offset', fraction: 0 } };
  const section = sections.findIndex((s) => s.height > 0 && s.top <= line && s.top + s.height > line);
  if (section >= 0) return { kind: 'section', anchor: { index: section, mode: 'fraction', fraction: (line - sections[section].top) / sections[section].height } };
  return null;
}

/**
 * Quanto rolar para que o ponto preservado volte ao mesmo lugar da janela.
 * @param {Box} before caixa do bloco antes da troca
 * @param {Box} after caixa do mesmo bloco depois da troca
 * @param {Anchor} anchor
 */
export function correction(before, after, anchor) {
  const point = (b) => b.top + (anchor.mode === 'fraction' ? anchor.fraction * b.height : 0);
  return point(after) - point(before);
}

/**
 * Troca o valor do primeiro parâmetro lang da query, se ele existir (decisão 2-B); o resto da
 * query fica igual, byte a byte. Sem o parâmetro, devolve null (nada a atualizar).
 * @param {string} search location.search
 * @param {'pt' | 'en'} lang
 */
export function withLang(search, lang) {
  const match = /([?&])lang(?:=[^&]*)?(?=&|$)/.exec(search);
  if (!match) return null;
  return `${search.slice(0, match.index)}${match[1]}lang=${lang}${search.slice(match.index + match[0].length)}`;
}

/**
 * Posição inteira de rolagem mais próxima do destino. No empate de meio pixel, a de menor
 * movimento: assim a ida e a volta se anulam, e trocas seguidas não acumulam 1 px (L-14).
 * A folga de 0,01 absorve o ruído da conta em ponto flutuante.
 */
export function nearestScroll(from, target) {
  const start = Math.round(from);
  const by = target - start;
  return start + Math.sign(by) * Math.max(0, Math.ceil(Math.abs(by) - 0.51));
}
