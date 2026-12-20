// Inventário aprovado na 10.5E.R1: tecnologia e ícone genérico do Lucide (nunca logotipo).
export const TECH_ICON_CLASSES = {
  Python: 'code', SQL: 'database', Snowflake: 'warehouse', Snowpark: 'cpu', dbt: 'blocks',
  Orchest: 'workflow', Metabase: 'chart-column', FastAPI: 'server', JavaScript: 'braces',
  'GitHub Actions': 'circle-play', 'AWS S3': 'cloud', AWS: 'cloud', React: 'component',
  TypeScript: 'square-code', Vite: 'hammer', 'Tailwind CSS': 'palette', Docker: 'container',
  Kubernetes: 'boxes', Helm: 'package', OData: 'arrow-right-left', MCP: 'plug', Git: 'git-branch',
  Bash: 'square-terminal',
};
/** Classe lucide-* esperada para a etiqueta (o qualificador entre parênteses não conta). */
export const expectedTechIcon = (label) => `lucide-${TECH_ICON_CLASSES[label] ?? TECH_ICON_CLASSES[label.replace(/\s*\([^)]*\)$/, '')]}`;
/** Ícone de cada etiqueta, lido do DOM: rótulo visível, classe, medida, traço e acessibilidade. */
export async function chipIcons(locator) {
  return locator.evaluateAll((els) => els.map((e) => {
    const svg = e.querySelector('svg');
    const visible = [...e.childNodes].filter((n) => n.nodeType === 3 || (n.nodeType === 1 && n.tagName !== 'svg' && getComputedStyle(n).display !== 'none')).map((n) => n.textContent).join('').trim();
    return {
      label: visible,
      svgs: e.querySelectorAll('svg').length,
      cls: svg && [...svg.classList].find((c) => c.startsWith('lucide-') && c !== 'lucide-icon'),
      w: svg && Math.round(svg.getBoundingClientRect().width),
      h: svg && Math.round(svg.getBoundingClientRect().height),
      stroke: svg && svg.getAttribute('stroke'),
      sw: svg && svg.getAttribute('stroke-width'),
      nonScaling: svg && [...svg.querySelectorAll('path, rect, circle, line, polyline, polygon, ellipse')].every((p) => p.getAttribute('vector-effect') === 'non-scaling-stroke'),
      hidden: svg && svg.getAttribute('aria-hidden'),
      fill: svg && svg.getAttribute('fill'),
      color: svg && getComputedStyle(svg).color,
      textColor: getComputedStyle(e).color,
      chipH: Math.round(e.getBoundingClientRect().height),
    };
  }));
}
