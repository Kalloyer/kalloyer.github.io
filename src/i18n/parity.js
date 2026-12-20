// Paridade entre idiomas (critério AC-I1 da arquitetura de conteúdo): as mesmas seções e
// chaves nos dois idiomas, sem valor vazio, sem marcador de pendência e com os mesmos
// marcadores técnicos {...}. JavaScript puro para servir ao build e aos testes unitários.

const PLACEHOLDER = /\{[^{}]+\}/g;
// Só em maiúsculas: "todo" e "pendente" são palavras comuns no conteúdo em português.
const PENDING = /\b(TODO|TBD|FIXME|PENDENTE|PENDING)\b|\[\s*\.\.\.\s*\]/;

/**
 * @param {Record<string, Record<string, Record<string, string>>>} dicts
 *   idioma -> seção -> chave -> texto
 * @returns {string[]} erros encontrados (vazio quando há paridade)
 */
export function checkParity(dicts) {
  const errors = [];
  const langs = Object.keys(dicts);
  if (langs.length !== 2) return [`esperados 2 idiomas, encontrados ${langs.length}`];
  const [a, b] = langs;
  const sections = new Set([...Object.keys(dicts[a]), ...Object.keys(dicts[b])]);
  for (const section of sections) {
    const sa = dicts[a][section];
    const sb = dicts[b][section];
    if (!sa || !sb) {
      errors.push(`seção ${section}: ausente em ${sa ? b : a}`);
      continue;
    }
    const keys = new Set([...Object.keys(sa), ...Object.keys(sb)]);
    for (const key of keys) {
      const va = sa[key];
      const vb = sb[key];
      if (va === undefined || vb === undefined) {
        errors.push(`${section}/${key}: ausente em ${va === undefined ? a : b}`);
        continue;
      }
      for (const [lang, value] of [[a, va], [b, vb]]) {
        if (typeof value !== 'string' || value.trim() === '') errors.push(`${section}/${key} (${lang}): valor vazio`);
        else if (PENDING.test(value)) errors.push(`${section}/${key} (${lang}): marcador pendente`);
      }
      const pa = String(va).match(PLACEHOLDER)?.sort().join(',') ?? '';
      const pb = String(vb).match(PLACEHOLDER)?.sort().join(',') ?? '';
      if (pa !== pb) errors.push(`${section}/${key}: marcadores técnicos diferentes (${pa || 'nenhum'} / ${pb || 'nenhum'})`);
    }
  }
  return errors;
}
