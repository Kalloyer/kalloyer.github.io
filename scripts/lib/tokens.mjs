// Verificações de tokens compartilhadas por `npm run check` e pelos testes.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function loadTokens(root = '.') {
  return JSON.parse(readFileSync(join(root, 'docs/design/design-tokens.json'), 'utf8'));
}

function colorEntries(tokens, theme) {
  return Object.entries(tokens.color[theme]).filter(
    ([, token]) => token && typeof token === 'object' && '$value' in token,
  );
}

/** Compara src/styles/global.css com design-tokens.json. Retorna a lista de erros. */
export function checkCssAgainstTokens(root = '.') {
  const tokens = loadTokens(root);
  const css = readFileSync(join(root, 'src/styles/global.css'), 'utf8');
  const blocks = {
    dark: css.match(/:root \{([\s\S]*?)\n\}/)?.[1] ?? '',
    light: css.match(/:root\[data-theme='light'\] \{([\s\S]*?)\n\}/)?.[1] ?? '',
  };
  const errors = [];
  for (const theme of ['dark', 'light']) {
    for (const [key, token] of colorEntries(tokens, theme)) {
      const want = `--c-${key}: ${token.$value};`;
      if (!blocks[theme].includes(want)) errors.push(`${theme}.${key}: esperado "${want}"`);
    }
  }
  const pairs = [
    ['--brand-cyan', tokens.color.brand.cyan.$value],
    ['--container', tokens.layout.container.$value],
    ['--gutter', tokens.layout.gutter.$value],
    ['--radius-sm', tokens.radius.sm.$value],
    ['--radius-md', tokens.radius.md.$value],
    ['--radius-lg', tokens.radius.lg.$value],
    ['--focus-width', tokens.focus.width.$value],
    ['--focus-offset', tokens.focus.offset.$value],
    ['--focus-offset-inset', tokens.focus.offsetInset.$value],
    ['--header-height', tokens.layout.header.height.$value],
    ['--header-offset', tokens.layout.header.scrollOffset.$value],
    ['--hero-columns', tokens.layout.hero.columns.$value],
    ['--hero-logo-width', tokens.layout.hero.logoWidth.$value],
    ['--hero-logo-width-compact', tokens.layout.hero.logoWidthCompact.$value],
    ['--hero-pipeline-max', tokens.layout.hero.pipelineMaxWidth.$value],
    ['--hero-pipeline-max-stacked', tokens.layout.hero.pipelineMaxWidthStacked.$value],
    ['--hero-pipeline-max-compact', tokens.layout.hero.pipelineMaxWidthCompact.$value],
    ['--section-label-column', tokens.layout.labelColumn.$value],
    ['--section-content-column', tokens.layout.contentColumn.$value],
    ['--timeline-period', tokens.layout.timeline.periodColumn.$value],
    ['--timeline-node', tokens.layout.timeline.nodeSize.$value],
    ['--timeline-gap', tokens.layout.timeline.columnGap.$value],
    ['--case-label-column', tokens.layout.case.labelColumn.$value],
    ['--case-icon-width', tokens.layout.case.iconWidth.$value],
    ['--case-icon-width-stacked', tokens.layout.case.iconWidthStacked.$value],
    ['--case-icon-width-compact', tokens.layout.case.iconWidthCompact.$value],
    ['--case-bar-width', tokens.layout.case.barWidth.$value],
    ['--case-diagram-min', tokens.layout.case.diagramMinWidth.$value],
    ['--case-diagram-zoom', tokens.layout.case.diagramZoomWidth.$value],
    ['--case-figure-max', tokens.layout.case.figureMax.$value],
    ['--case-figure-lead-max', tokens.layout.case.figureLeadMax.$value],
    ['--border-chamfer', tokens.border.chamfer.$value],
    ['--icon-tech-size', tokens.icon.tech.size],
    ['--icon-tech-gap', tokens.icon.tech.gap],
    ['--c-frame', tokens.color.frame.background.$value],
    ['--skill-row-columns', tokens.layout.skillRow.columns.$value],
    ['--skill-title-size', tokens.layout.skillRow.titleSize.$value],
    ['--skill-chip-size', tokens.layout.skillRow.chipSize.$value],
    ['--skill-chip-size-compact', tokens.layout.skillRow.chipSizeCompact.$value],
    ['--chip-size-compact', tokens.layout.chip.sizeCompact.$value],
    ['--skill-chip-padding', tokens.layout.skillRow.chipPadding.$value],
    ['--icon-skill-size', tokens.icon.skill.size],
    ['--icon-skill-size-compact', tokens.icon.skill.sizeCompact],
    ['--contact-triangle-width', tokens.layout.contact.triangleWidth.$value],
    ['--contact-triangle-height', tokens.layout.contact.triangleHeight.$value],
    ['--contact-triangle-width-compact', tokens.layout.contact.triangleWidthCompact.$value],
    ['--contact-triangle-height-compact', tokens.layout.contact.triangleHeightCompact.$value],
    ['--contact-triangle-opacity', tokens.layout.contact.triangleOpacity.$value],
    ['--contact-sheen-width', tokens.layout.contact.sheenWidth.$value],
    ['--footer-logo-height', tokens.layout.footer.logoHeight.$value],
    ['--footer-note-max', tokens.layout.footer.noteMax.$value],
    ['--footer-rule-step', tokens.layout.footer.ruleStep.$value],
    ['--easing-out', tokens.motion.easing.out],
    ...Object.entries(tokens.motion.duration)
      .filter(([k]) => !k.startsWith('$'))
      .map(([k, v]) => [`--duration-${kebab(k)}`, v]),
    ...Object.entries(tokens.motion.distance)
      .filter(([k]) => !k.startsWith('$'))
      .map(([k, v]) => [`--distance-${kebab(k)}`, v]),
  ];
  for (const [name, value] of pairs) {
    if (!blocks.dark.includes(`${name}: ${value};`)) errors.push(`${name}: esperado ${value}`);
  }
  for (const [name, value] of expectedVars(tokens)) {
    if (!blocks.dark.includes(`${name}: ${value};`)) errors.push(`${name}: esperado ${value}`);
  }
  errors.push(...checkFonts(tokens, css));
  return errors;
}

/** Pilhas de fontes e @font-face de reserva (10.5I.5) iguais ao JSON. */
function checkFonts(tokens, css) {
  const errors = [];
  const faces = [...css.matchAll(/@font-face \{([^}]*)\}/g)].map((m) => m[1].replace(/\s+/g, ' ').trim());
  const generic = /^(system-ui|sans-serif|ui-monospace|monospace)$/;
  let expected = 0;
  for (const key of ['sans', 'mono']) {
    const stack = tokens.font.family[key].$value.map((f) => (generic.test(f) ? f : `'${f}'`)).join(', ');
    if (!css.includes(`--font-${key}: ${stack};`)) errors.push(`--font-${key}: esperado ${stack}`);
    const { family, faces: wanted } = tokens.font.fallback[key];
    for (const { weight, sizeAdjust, local } of wanted) {
      expected += 1;
      const face = `font-family: '${family}'; src: ${local.map((n) => `local('${n}')`).join(', ')}; font-weight: ${weight}; size-adjust: ${sizeAdjust};`;
      if (!faces.includes(face)) errors.push(`@font-face de reserva ausente ou diferente: ${family} ${weight}`);
    }
  }
  const reserve = faces.filter((f) => f.includes('local(')).length;
  if (reserve !== expected) errors.push(`@font-face de reserva: ${reserve} no CSS, ${expected} no JSON`);
  return errors;
}

const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Resolve um alias DTCG `{caminho.do.token}` até o valor final. */
export function resolveToken(tokens, value) {
  const m = /^\{(.+)\}$/.exec(value);
  if (!m) return value;
  let node = tokens;
  for (const key of m[1].split('.')) node = node?.[key];
  if (!node || !('$value' in node)) throw new Error(`alias sem destino: ${value}`);
  return resolveToken(tokens, node.$value);
}

const leaves = (group) => Object.entries(group).filter(([, t]) => t && typeof t === 'object' && '$value' in t);

/** Variáveis CSS esperadas (nome, valor) para espaçamento, medidas de leitura e tipografia. */
export function expectedVars(tokens) {
  const out = [];
  for (const [k, t] of leaves(tokens.space)) out.push([`--space-${k}`, t.$value]);
  for (const [k, t] of leaves(tokens.space.component)) out.push([`--space-${kebab(k)}`, resolveToken(tokens, t.$value)]);
  for (const [k, t] of leaves(tokens.layout.measure)) out.push([`--measure-${kebab(k)}`, t.$value]);
  for (const [k, t] of leaves(tokens.font.size)) {
    const n = kebab(k);
    out.push([`--text-${n}-size`, t.$value], [`--text-${n}-lh`, String(t.lineHeight)]);
    out.push([`--text-${n}-ls`, t.letterSpacing], [`--text-${n}-weight`, String(t.weight)]);
  }
  return out;
}

const TABLE_EXEMPT = new Set(['zoomBg', 'logoInk']);

/** Compara as tabelas de cor das seções 2.1 e 2.2 do DESIGN.md com o JSON. */
export function checkDesignAgainstTokens(root = '.') {
  const tokens = loadTokens(root);
  const design = readFileSync(join(root, 'docs/DESIGN.md'), 'utf8');
  const sections = {
    dark: design.slice(design.indexOf('### 2.1'), design.indexOf('### 2.2')),
    light: design.slice(design.indexOf('### 2.2'), design.indexOf('### 2.3')),
  };
  const errors = [];
  for (const theme of ['dark', 'light']) {
    const rows = [...sections[theme].matchAll(/^\| (\w+) \| `(#[0-9A-Fa-f]{6})` \|/gm)];
    if (rows.length < 13) errors.push(`${theme}: tabela do DESIGN.md com ${rows.length} cores (esperado 13)`);
    // Toda cor hexadecimal do JSON precisa de linha na tabela (10.5B.3), exceto as que o
    // DESIGN.md 2 lista como só do JSON (zoomBg, fundo do botão de ampliação; logoInk, tinta do
    // logo). Qualquer nova exceção precisa ser nomeada lá também. Escopo: só color.dark e
    // color.light (brand, frame e state ficam fora das tabelas 2.1 e 2.2).
    const listed = new Set(rows.map(([, name]) => name));
    for (const [key, token] of colorEntries(tokens, theme)) {
      if (TABLE_EXEMPT.has(key)) continue;
      if (/^#[0-9A-Fa-f]{6}$/.test(token.$value) && !listed.has(key)) errors.push(`${theme}.${key}: ausente na tabela do DESIGN.md`);
    }
    for (const [, name, hex] of rows) {
      const token = tokens.color[theme][name];
      if (!token) errors.push(`${theme}.${name}: ausente no JSON`);
      else if (token.$value.toUpperCase() !== hex.toUpperCase()) {
        errors.push(`${theme}.${name}: DESIGN.md ${hex} difere do JSON ${token.$value}`);
      }
    }
  }
  return errors;
}

/** Compara a tabela 3.2 (hierarquia tipográfica) do DESIGN.md com font.size do JSON. */
export function checkTypographyAgainstTokens(root = '.') {
  const tokens = loadTokens(root);
  const design = readFileSync(join(root, 'docs/DESIGN.md'), 'utf8');
  const section = design.slice(design.indexOf('### 3.2'), design.indexOf('## 4.'));
  const num = (v) => String(Number(v.replace(',', '.')));
  const errors = [];
  const rows = [...section.matchAll(/^\| (\w+)[^|]*\| ([^|]+) \| ([\d,]+) \| (-?[\d,]+(?:em)?) \| (\d+) \|$/gm)];
  const byName = new Map(rows.map((r) => [r[1], r]));
  for (const [key, t] of leaves(tokens.font.size)) {
    const row = byName.get(key);
    if (!row) { errors.push(`font.size.${key}: ausente na tabela 3.2`); continue; }
    const size = row[2].trim().replace(/^`|`$/g, '');
    if (key !== 'chip' && size.replace(',', '.') !== t.$value.replace(',', '.')) errors.push(`${key}: tamanho ${size} difere de ${t.$value}`);
    if (num(row[3]) !== String(t.lineHeight)) errors.push(`${key}: linha ${row[3]} difere de ${t.lineHeight}`);
    const ls = row[4] === '0' ? '0' : `${num(row[4].replace('em', ''))}em`;
    if (ls !== t.letterSpacing) errors.push(`${key}: tracking ${row[4]} difere de ${t.letterSpacing}`);
    if (Number(row[5]) !== t.weight) errors.push(`${key}: peso ${row[5]} difere de ${t.weight}`);
  }
  return errors;
}
