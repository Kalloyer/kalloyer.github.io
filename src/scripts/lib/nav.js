// Seção ativa da navegação (CONTENT_ARCHITECTURE 3.4; decisão de 2026-12-20).
// Ativa é a última seção cujo topo está acima da linha de 35% da altura da janela; no fim
// do documento vale a última seção (Contato); enquanto nenhuma seção cruzou a linha (o hero
// domina a tela), nenhum link fica ativo.

export const ACTIVE_LINE = 0.35;
export const BOTTOM_TOLERANCE = 4;

/**
 * @param {{ id: string, top: number }[]} sections seções na ordem do documento, com o topo
 *   relativo à janela (getBoundingClientRect().top)
 * @param {{ viewportHeight: number, scrollBottomGap: number }} view altura da janela e a
 *   distância restante até o fim do documento
 * @returns {string | null} id da seção ativa ou null
 */
export function activeSection(sections, { viewportHeight, scrollBottomGap }) {
  if (sections.length === 0) return null;
  const line = viewportHeight * ACTIVE_LINE;
  let active = null;
  for (const section of sections) {
    if (section.top <= line) active = section.id;
  }
  if (active !== null && scrollBottomGap <= BOTTOM_TOLERANCE) return sections[sections.length - 1].id;
  return active;
}
