// Estrutura dos quatro cases (CONTENT_ARCHITECTURE 4.3 e 4.4; IMAGE_INVENTORY 1 e 2).
// Só a forma: os textos vêm das chaves bilíngues aprovadas (src/i18n/*/work.json), e as
// imagens são as nove autorizadas, uma por idioma e, nos três diagramas, também por tema
// (24 arquivos em public/images/cases/).

export type ContribGroup = 'individual' | 'guided' | 'shared' | 'collective';
export type CaseIcon = 'layers' | 'funnel' | 'bars' | 'hub';

export interface CaseImage {
  /** Sufixo das chaves img.<case>.<id>.{type,caption,alt}. */
  id: string;
  /** Diagrama (SVG, rolagem própria) ou tela (WebP, conserva cores e composição). */
  kind: 'diagram' | 'screen';
  /** Caminho sem o idioma e a extensão: <pasta>/<nome>. */
  file: string;
  ext: 'svg' | 'webp';
  width: number;
  height: number;
}

export interface CaseData {
  slug: string;
  /** Prefixo das chaves do case (re, hc, aa, da). */
  key: string;
  proposal: boolean;
  icon: CaseIcon;
  /** Objetivos em lista (proposta) ou parágrafo único. */
  goals: number;
  groups: [ContribGroup, number][];
  solution: number;
  decision: boolean;
  product: boolean;
  /** Tecnologias declaradas como frase, sem etiquetas (Analytics Assistant, CONTENT_ARCHITECTURE 4.4). */
  techAsText: boolean;
  images: CaseImage[];
}

const svg = (file: string, height: number) => ({ file, ext: 'svg' as const, width: 1200, height });

export const CASES: CaseData[] = [
  {
    slug: 'real-estate',
    key: 're',
    proposal: false,
    icon: 'layers',
    goals: 0,
    groups: [
      ['individual', 3],
      ['guided', 1],
      ['shared', 3],
    ],
    solution: 6,
    decision: false,
    product: false,
    techAsText: false,
    images: [
      { id: 'arch', kind: 'diagram', ...svg('real-estate/architecture-conceptual', 970) },
      { id: 'unit', kind: 'screen', file: 'real-estate/unit-dashboard-synthetic', ext: 'webp', width: 2560, height: 1775 },
      { id: 'app', kind: 'screen', file: 'real-estate/executive-data-app-synthetic', ext: 'webp', width: 1800, height: 1310 },
    ],
  },
  {
    slug: 'healthcare',
    key: 'hc',
    proposal: false,
    icon: 'funnel',
    goals: 0,
    groups: [
      ['individual', 4],
      ['shared', 2],
    ],
    solution: 7,
    decision: false,
    product: false,
    techAsText: false,
    images: [
      { id: 'arch', kind: 'diagram', ...svg('healthcare/architecture-conceptual', 970) },
      { id: 'est', kind: 'screen', file: 'healthcare/establishments-explorer-synthetic', ext: 'webp', width: 1584, height: 2202 },
      { id: 'pro', kind: 'screen', file: 'healthcare/professionals-explorer-synthetic', ext: 'webp', width: 1584, height: 1929 },
      { id: 'lookup', kind: 'screen', file: 'healthcare/professional-lookup-synthetic', ext: 'webp', width: 1390, height: 1190 },
    ],
  },
  {
    slug: 'analytics-assistant',
    key: 'aa',
    proposal: false,
    icon: 'bars',
    goals: 0,
    groups: [
      ['individual', 1],
      ['collective', 1],
    ],
    solution: 2,
    decision: true,
    product: false,
    techAsText: true,
    images: [
      { id: 'mockup', kind: 'screen', file: 'analytics-assistant/chart-responses-mockup-conceptual', ext: 'webp', width: 1586, height: 992 },
    ],
  },
  {
    slug: 'data-automation',
    key: 'da',
    proposal: true,
    icon: 'hub',
    goals: 4,
    groups: [
      ['individual', 1],
      ['collective', 1],
    ],
    solution: 1,
    decision: false,
    product: true,
    techAsText: false,
    images: [{ id: 'arch', kind: 'diagram', ...svg('data-automation/architecture-proposal', 735) }],
  },
];

/** Os dois pares da grade (CONTENT_ARCHITECTURE 4.6): Real Estate e Healthcare; Analytics e Data Automation. */
export const PAIRS = [CASES.slice(0, 2), CASES.slice(2, 4)];

export type Theme = 'dark' | 'light';

/** Caminho público do asset no idioma (pt-br ou en-us) e, nos diagramas, no tema (.light no claro). */
export const imageSrc = (img: CaseImage, lang: 'pt' | 'en', theme: Theme = 'dark') =>
  `/images/cases/${img.file}.${lang === 'pt' ? 'pt-br' : 'en-us'}${theme === 'light' ? '.light' : ''}.${img.ext}`;
