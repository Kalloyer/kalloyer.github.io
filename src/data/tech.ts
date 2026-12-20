// Etiquetas de tecnologia compartilhadas pelos cases (10.5D) e por Competências (10.5E).
// 10.5E.R1: toda etiqueta tem um ícone genérico do Lucide que representa a função da
// tecnologia, nunca o logotipo da marca (nenhuma marca autoriza o tratamento monocromático
// do site; inventário e políticas em DESIGN.md 11). Ícones que lembrariam um logotipo
// (atom, snowflake, zap, wind, ship-wheel) foram evitados de propósito.
import Code from '@lucide/astro/icons/code';
import Database from '@lucide/astro/icons/database';
import Warehouse from '@lucide/astro/icons/warehouse';
import Cpu from '@lucide/astro/icons/cpu';
import Blocks from '@lucide/astro/icons/blocks';
import Workflow from '@lucide/astro/icons/workflow';
import ChartColumn from '@lucide/astro/icons/chart-column';
import Server from '@lucide/astro/icons/server';
import Braces from '@lucide/astro/icons/braces';
import CirclePlay from '@lucide/astro/icons/circle-play';
import Cloud from '@lucide/astro/icons/cloud';
import Component from '@lucide/astro/icons/component';
import SquareCode from '@lucide/astro/icons/square-code';
import Hammer from '@lucide/astro/icons/hammer';
import Palette from '@lucide/astro/icons/palette';
import Container from '@lucide/astro/icons/container';
import Boxes from '@lucide/astro/icons/boxes';
import Package from '@lucide/astro/icons/package';
import ArrowRightLeft from '@lucide/astro/icons/arrow-right-left';
import Plug from '@lucide/astro/icons/plug';
import GitBranch from '@lucide/astro/icons/git-branch';
import SquareTerminal from '@lucide/astro/icons/square-terminal';

export type TechIcon = typeof Code;

/**
 * Tecnologia (nome sem o qualificador entre parênteses) e ícone. As 22 tecnologias do
 * inventário aprovado; "AWS S3" e "AWS (ECR, Secrets Manager)" usam o mesmo ícone.
 */
export const TECH_ICONS: Readonly<Record<string, TechIcon>> = {
  Python: Code,
  SQL: Database,
  Snowflake: Warehouse,
  Snowpark: Cpu,
  dbt: Blocks,
  Orchest: Workflow,
  Metabase: ChartColumn,
  FastAPI: Server,
  JavaScript: Braces,
  'GitHub Actions': CirclePlay,
  'AWS S3': Cloud,
  AWS: Cloud,
  React: Component,
  TypeScript: SquareCode,
  Vite: Hammer,
  'Tailwind CSS': Palette,
  Docker: Container,
  Kubernetes: Boxes,
  Helm: Package,
  OData: ArrowRightLeft,
  MCP: Plug,
  Git: GitBranch,
  Bash: SquareTerminal,
};

/** Separa uma lista aprovada ("A, B (C, D)") por vírgulas fora de parênteses. */
export function splitTech(list: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of list) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      out.push(current.trim());
      current = '';
    } else current += ch;
  }
  if (depth !== 0) throw new Error(`parênteses desbalanceados em "${list}"`);
  out.push(current.trim());
  return out.filter(Boolean);
}

/** Ícone da etiqueta; o qualificador final entre parênteses não muda a tecnologia. */
export function techIcon(label: string): TechIcon {
  const icon = TECH_ICONS[label] ?? TECH_ICONS[label.replace(/\s*\([^)]*\)$/, '')];
  if (!icon) throw new Error(`etiqueta de tecnologia sem ícone: "${label}"`);
  return icon;
}

export interface TechChip {
  label: string;
  Icon: TechIcon;
}

export function techChips(list: string): TechChip[] {
  return splitTech(list).map((label) => ({ label, Icon: techIcon(label) }));
}
