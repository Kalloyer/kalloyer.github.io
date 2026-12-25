# DESIGN.md: identidade visual e design system inicial

Site profissional de Kalleu Ribeiro, página única, bilíngue (PT-BR padrão, EN-US na mesma URL), Astro estático, sem backend inicial.

Fonte de verdade do design system, consolidada sobre a identidade homologada e o protótipo homologado (desktop 10.3A.1.H; mobile, tablet e tema claro 10.3B.H). O protótipo, as capturas e os mockups de desenvolvimento não são versionados neste repositório. Os valores em `docs/design/design-tokens.json` são a fonte dos tokens; qualquer divergência entre os dois é erro. Onde o protótipo homologado difere de uma especificação anterior, vale o protótipo. Os identificadores de rodada (10.5B, A1 etc.) pertencem ao roadmap do autor e são explicados na seção 12.

**Legenda de status**

- **Definitivo**: homologado pelo proprietário (10.1D) ou usado no protótipo homologado (10.3A.1.H e 10.3B.H).
- **Pendente de implementação**: ajuste ou verificação que ainda falta; a lista com a rodada de implementação e a homologação humana de cada item está na seção 12 e em `design-tokens.json > implementationAdjustments`.

Homologações já concedidas: 10.3A.1.H (desktop) e 10.3B.H (mobile, tablet e tema claro). A validação automatizada não substitui a aprovação humana das rodadas futuras (seção 12).

## 1. Identidade da marca

### 1.1 Logo K Pipeline (definitivo)

Quatro segmentos geométricos: três brancos (haste superior, braço diagonal, haste inferior) e um ciano `#00AAFC` (o segmento "pipeline", estágio ativo). A geometria foi reconstruída à mão a partir do PNG original, com ângulos de 45° e coordenadas inteiras. O `potrace` foi usado só para conferir.

Referência de coordenadas (`viewBox="0 0 644 747"`):

| Segmento | Classe CSS | Pontos |
|---|---|---|
| Haste superior | `k-stem-top` | 0,149 149,0 149,267 0,416 |
| Braço diagonal | `k-arm` | 444,27 643,27 269,401 70,401 |
| Haste inferior | `k-stem-bottom` | 72,402 108,438 108,638 0,746 0,474 |
| Pipeline (ciano) | `k-pipeline` | 101,431 291,431 592,730 399,730 |

Conferência por sobreposição com o original (IoU, 4x supersampling): segmentos brancos 0,998; segmento ciano 0,997. A diferença restante vem de irregularidades do próprio PNG original (bordas com resíduo de alfa 1 e variação de 1 a 2 px).

### 1.2 Arquivos e uso

| Arquivo | Uso | Observação |
|---|---|---|
| `public/brand/logo-dark.svg` | Fundos escuros (tema padrão) | Segmentos `#FFFFFF`, ciano `#00AAFC` |
| `public/brand/logo-light.svg` | Fundos claros | Segmentos `#0B0F14`, ciano `#00AAFC` |
| `public/brand/logo-monochrome.svg` | Uma cor só (impressão, marca d'água, fundo ciano) | Tudo em `#0B0F14` |
| `public/brand/og-image.png` | Preview social (`og:image`) | 1200x630, opaca, fundo `#0B0F14` com logo, nome, posicionamento, grade, faixa e triângulo ciano; homologada em 2026-12-21 (10.5G) |
| `public/brand/logo.png` | Documentos | 1024x1188, transparente, variante escura (segmentos brancos somem em fundo claro) |
| `public/brand/favicon.svg` | Aba do navegador | Fundo próprio `#0B0F14`, frestas adaptadas |
| `public/brand/favicon.ico` | Fallback | 16, 32 e 48 px, PNG embutido |
| `public/brand/apple-touch-icon.png` | iOS | 180x180, opaco, sem cantos arredondados (o iOS arredonda) |

Regras:

- Não recolorir segmentos além das variantes acima. O ciano nunca vira texto sobre fundo claro (contraste 2,40 a 2,57); use `color.light.accent`.
- Espaço livre mínimo: 25% da altura do logo em todos os lados.
- Altura mínima do logo completo: 24 px. Abaixo disso usar o favicon.
- Embutir como SVG inline quando houver animação (um `<img>` não anima segmentos). Ao embutir mais de uma vez na página, as classes não colidem; os arquivos não usam `id`.
- No protótipo, o K usa `currentColor` com a cor do tema (`#FFFFFF` no escuro, `#0B0F14` no claro) e o segmento ciano fixo, equivalente a `logo-dark.svg` e `logo-light.svg`. Aparece em três tamanhos: header (32 px de altura), hero (184 px de largura; 84 px até 760 px) e rodapé (28 px).

### 1.3 Favicon (definitivo)

Nos tamanhos pequenos as frestas originais (menos de 1 px em 16 px) desaparecem. O favicon usa a mesma geometria com três ajustes: haste inferior cortada abaixo do braço, segmento ciano deslocado para baixo e para a direita, e K ocupando 84% do quadrado. Conferido em 16, 32 e 48 px: o K é reconhecível e o segmento ciano aparece desde 16 px; nesse tamanho as frestas entre os brancos viram antialiasing, e a leitura dos quatro segmentos separados só é nítida a partir de 32 px.

## 2. Cor

Estratégia: Restrained no conteúdo (neutros tintados mais um acento) e Committed na marca (o ciano carrega a identidade nos pontos de ação e no pipeline). Valores em `design-tokens.json > color`.

### 2.1 Tema escuro (padrão)

| Token | Valor | Status |
|---|---|---|
| background | `#0B0F14` | Definitivo |
| surface | `#12181F` | Definitivo |
| surfaceAlt | `#161D26` | Definitivo |
| text | `#E8EEF4` | Definitivo |
| muted | `#9AA7B4` | Definitivo |
| accent | `#00AAFC` | Definitivo |
| border | `#1F2933` | Definitivo |
| accentHover | `#33BCFF` | Definitivo (usado no protótipo) |
| accentActive | `#0094DB` | Definitivo (usado no protótipo) |
| onAccent | `#0B0F14` | Definitivo (usado no protótipo) |
| focusRing | `#00AAFC` | Definitivo (usado no protótipo) |
| borderStrong | `#2A3745` | Definitivo (usado no protótipo; divisores e contornos) |
| reading | `#C9D3DD` | Definitivo (usado no protótipo; texto de leitura longa) |
| pipelineInactive | `#2A3745` | Igual a `borderStrong`: bordas dos nós e conexões inativas do pipeline (A1, 10.5B.3) |

### 2.2 Tema claro (alternativa)

| Token | Valor | Status |
|---|---|---|
| background | `#F6F7F5` | Definitivo |
| surface | `#FFFFFF` | Definitivo |
| text | `#0B0F14` | Definitivo |
| muted | `#4A5663` | Definitivo |
| accent | `#005A9E` | Definitivo |
| surfaceAlt | `#EEF0ED` | Definitivo (usado no protótipo) |
| border | `#D3D9D5` | Definitivo (usado no protótipo) |
| accentHover | `#004A82` | Definitivo (usado no protótipo) |
| accentActive | `#003B69` | Definitivo (usado no protótipo) |
| onAccent | `#FFFFFF` | Definitivo (usado no protótipo) |
| focusRing | `#005A9E` | Definitivo (usado no protótipo) |
| borderStrong | `#BCC5C0` | Definitivo (usado no protótipo; decoração, contraste 1,64) |
| reading | `#1F2933` | Definitivo (usado no protótipo; texto de leitura longa) |
| pipelineInactive | `#838E92` | A1, implementado na 10.5B.3 e homologado na HV.H: bordas dos nós e conexões inativas do pipeline; 3,13:1 sobre `background` e 3,36:1 sobre `surface` |

O ciano original `#00AAFC` fica reservado à marca e à decoração no tema claro (segmento do logo, linhas e pulsos do pipeline, triângulo do contato). Textos, links, foco e botões usam `accent` (`#005A9E`). Não é uma inversão de cores: fundo, superfície e bordas do tema claro são tintados em verde-cinza (`#F6F7F5`, `#EEF0ED`, `#D3D9D5`). As telas demonstrativas mantêm moldura escura e as cores originais nos dois temas; os diagramas de arquitetura têm uma variante por tema, com moldura no fundo do tema (HV.R3, 2026-12-22; mapa de cores em `design/IMAGE_INVENTORY.md`, seção 3).

Tokens de superfície e estado que não são uma das cores nomeadas (brilho, grade pontilhada, fundo do header, matizes de hover e ativo, fundo do botão de ampliação `zoomBg`, tinta do logo `logoInk`) estão em `design-tokens.json > color.<tema>`. Destes, só `zoomBg` (hexadecimal no claro) e `logoInk` têm valor hexadecimal em algum tema; são as duas exceções explícitas do verificador de tokens, que exige linha nas tabelas 2.1 e 2.2 para toda outra cor hexadecimal de `color.dark` e `color.light` (10.5B.3). As cores de `color.brand`, `color.frame` e `color.state` ficam fora dessa checagem; `brand.cyan` é conferida à parte, contra a variável `--brand-cyan`.

### 2.3 Contraste (WCAG 2.x, calculado)

Texto normal exige 4,5:1; texto grande e componentes de interface, 3:1.

| Tema | Par | Razão |
|---|---|---|
| Escuro | text sobre background / surface / surfaceAlt | 16,44 / 15,28 / 14,51 |
| Escuro | muted sobre background / surface / surfaceAlt | 7,83 / 7,28 / 6,92 |
| Escuro | accent sobre background / surface / surfaceAlt | 7,46 / 6,93 / 6,59 |
| Escuro | botão primário: onAccent sobre accent / hover / active | 7,46 / 8,95 / 5,73 |
| Claro | text sobre background / surface / surfaceAlt | 17,88 / 19,22 / 16,77 |
| Claro | muted sobre background / surface / surfaceAlt | 6,97 / 7,49 / 6,54 |
| Claro | accent sobre background / surface / surfaceAlt | 6,61 / 7,10 / 6,20 |
| Claro | botão primário: onAccent sobre accent / hover / active | 7,10 / 9,12 / 11,48 |
| Claro | ciano da marca sobre background / surface | 2,40 / 2,57 (só decoração) |
| Claro | `pipelineInactive` (A1) sobre background / surface | 3,13 / 3,36 (decoração do pipeline) |
| Escuro | reading sobre background / surface | 12,67 / 11,77 |
| Claro | reading sobre surface / background | 14,76 / 13,73 |
| Claro | foco (`accent`) sobre background | 6,61 |

As bordas (`border`) têm contraste de 1,30 (escuro) e 1,33 (claro) com o fundo, e `borderStrong` de 1,58 (escuro) e 1,64 (claro). São decorativas: separam seções e cartões, mas nenhum controle depende delas para ser identificado. Botões secundários e links usam `accent` (6,6 a 7,5). Verificação em página nos dois temas, em PT-BR e EN-US, em sete larguras (10.3B): nenhum texto abaixo de 4,5:1 (3:1 em texto grande), exceto o separador decorativo "/" do seletor de idioma (`aria-hidden`).

Medição pelos pixels (10.5I.2, `tests/helpers/contrast.mjs`): pior ponto do fundo de fato desenhado, com gradientes, camadas e `clip-path` dos cases, grade do hero com o cursor e header translúcido sobre o conteúdo; dois temas, 1440 e 390 px, cases abertos e imagens ampliadas. Menores valores: texto 5,35, header sobre o conteúdo 5,37, hover 6,61, pressionado 5,73, anel de foco 4,96 (mínimos de 4,5 e 3). Ícones medidos pela tinta de fato desenhada (traço ou preenchimento); num ícone de várias cores, a de maior área o identifica. Nenhum ícone informativo fica abaixo de 3:1. Abaixo do mínimo, todos decorativos (`aria-hidden`) ou de marca: a "/" do seletor de idioma, o desenho do pipeline, as ilustrações dos cases, a seta do rodapé e o segmento ciano do logo no claro (2,40; o "K" tem 18:1). Nenhuma cor mudou.

A1 (10.5B.3, homologado na HV.H): os nós e as conexões inativas do pipeline no tema claro usam `pipelineInactive` (`#838E92`) no lugar de `borderStrong` (1,64:1); a rota ativa continua em ciano.

## 3. Tipografia

### 3.1 Famílias e licenças (definitivo, licenças verificadas)

- **Hanken Grotesk** para títulos e texto.
- **JetBrains Mono** para rótulos, números de seção, nomes técnicos e códigos.

Ambas são **OFL-1.1**: a API do GitHub confirma `OFL-1.1` nos repositórios `marcologous/hanken-grotesk` e `JetBrains/JetBrainsMono`, o `OFL.txt` do JetBrains Mono foi lido, e o npm declara `OFL-1.1` nos quatro pacotes Fontsource. A OFL permite uso em site e auto-hospedagem; exige manter o aviso de licença junto da distribuição.

No protótipo homologado, Hanken Grotesk não estava instalada e as capturas usam Inter como substituta; JetBrains Mono estava instalada. As quebras de linha e as larguras podem mudar com a fonte real, por isso todas as resoluções devem ser revalidadas na implementação (A5).

Auto-hospedagem (adotada na 10.4B, sem CDN): `public/fonts/hanken-grotesk/HankenGrotesk-Variable.woff2` (WOFF2 variável, eixo `wght`) e `public/fonts/jetbrains-mono/JetBrainsMono-Regular.woff2` e `JetBrainsMono-Medium.woff2`, copiados sem alteração dos repositórios oficiais (origem, versões e SHA-256 em `THIRD_PARTY_NOTICES.md`). O JetBrains Mono oficial não distribui WOFF2 variável, por isso usa os pesos estáticos 400 e 500 (os únicos que os tokens usam em mono). As fontes não foram subconjuntadas. Nos arquivos de `public/fonts/` ficam o texto da OFL e o aviso de copyright. A homologação visual fica para a HV.

- `font-display: swap` (configurado). Sem preload: medido na 10.5I.4, sozinho não reduz o deslocamento. Fontes não subconjuntadas.
- O JetBrains Mono é o estático Regular e Medium (o JSON lista `JetBrains Mono` sem o sufixo Variable).
- **Fontes de reserva ajustadas (10.5I.5; valores em `font.fallback`):** enquanto as definitivas carregam, `Hanken Grotesk Reserva` usa uma fonte do aparelho (Arial, Liberation Sans ou Roboto, só por `local()`) com `size-adjust` de 100,05% no texto e 94,65% do peso 551 em diante, a largura média da Hanken. `JetBrains Mono Reserva` usa uma mono de 0,6em (Menlo, DejaVu Sans Mono, Liberation Mono ou Courier New), sem ajuste. Nada é baixado, e a aparência com as fontes definitivas não muda. Depois delas, `system-ui, sans-serif` e `ui-monospace, monospace`.
- No Firefox, três caracteres invisíveis (`::before` do `html` e do `body`, `::after` do `body`) ativam as reservas: ele não usa uma `@font-face` ainda sem uso enquanto a primeira da pilha carrega.

### 3.2 Hierarquia responsiva (definitivo, usada no protótipo; valores em `font.size`)

| Papel | Tamanho | Linha | Tracking | Peso |
|---|---|---|---|---|
| display (nome no hero) | `clamp(2.75rem, 1.5rem + 5.5vw, 5.5rem)` | 0,95 | -0,04em | 700 |
| h2 (título de seção) | `clamp(1.75rem, 1.2rem + 2vw, 2.75rem)` | 1,10 | -0,03em | 700 |
| h3 (título de case) | `clamp(1.25rem, 1.1rem + 0.6vw, 1.625rem)` | 1,20 | -0,02em | 600 |
| lead (posicionamento) | `clamp(1.125rem, 1.05rem + 0.4vw, 1.375rem)` | 1,50 | -0,01em | 400 |
| body | 1rem | 1,65 | 0 | 400 |
| small | 0,875rem | 1,50 | 0 | 400 |
| label (mono, caixa alta) | 0,75rem | 1,40 | 0,08em | 500 |
| aboutLead (primeira frase do Sobre) | `clamp(1.25rem, 1.05rem + 0.8vw, 1.625rem)` | 1,40 | -0,015em | 500 |
| jobTitle (empresa na linha do tempo) | `clamp(1.375rem, 1.2rem + 0.6vw, 1.75rem)` | 1,15 | -0,02em | 700 |
| bodyCompact (listas, navegação, botões) | 0,9375rem | 1,60 | 0 | 400 |
| caption (legendas, notas do rodapé) | 0,8125rem | 1,50 | 0 | 400 |
| chip (etiquetas de tecnologia, mono) | 0,78rem nos cases e 0,72rem em Competências acima de 760 px; 0,75rem em todas até 760 px (`layout.chip.sizeCompact` e `layout.skillRow.chipSizeCompact`; cases corrigidos no encerramento da 10.5E) | 1,40 | 0 | 400 |

Ênfases em uso sobre os papéis acima, só de peso (registradas na 10.5I.4): 500 no cargo do hero (`body`); 600 nos botões, no controle de abrir e recolher os cases, em "Reduzir imagem", nos títulos dos grupos de contribuição e no nome do rodapé. O nome da categoria em Competências segue `layout.skillRow.titleSize`. Todas as listas de texto usam `bodyCompact`, inclusive as dos cases (corrigidas na 10.5I.4).

Largura de leitura: alvo de 68ch; parágrafos e listas dos cases chegam a 74ch; frases de destaque ficam entre 44 e 60ch. Passos principais com razão acima de 1,25. Texto corrido nunca abaixo de 14 px; legendas de 13 px e o rótulo mono de 12 px só em caixa alta curta ou texto de apoio.

## 4. Espaçamento, layout, superfícies

- **Escala (base de 4 px)**: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 (`space.*`). O protótipo também usa valores fora da escala (28, 30, 36, 40, 44, 52, 56, 88 px); o ajuste A13 os mapeia para tokens nomeados (**implementado na 10.5A, homologado na HV.H**), sem aproximá-los da escala de 4 px:

| Valor | Token (`space.component.*`, variável `--space-*`) | Origem |
|---|---|---|
| 6 px | `chipPadding` (vertical); base de `casePaddingCompact` | etiquetas de tecnologia e cartão de case até 760 px (acrescentados na 10.5D; o preenchimento das etiquetas é inferido) |
| 10 px | `caseFigurePadding`; lateral de `chipPadding` | moldura das imagens dos cases e etiquetas (10.5D, inferidos) |
| 20 px | `buttonPaddingX`, `caseGapCompact`, `footerItemGap`; lateral de `casePaddingCompact` | espaço lateral dos botões de ação (acrescentado na 10.5B.2); espaço entre os cartões até 1100 px, preenchimento lateral do cartão até 760 px (10.5D); espaço entre logo, nome, filete e posicionamento no rodapé (10.5F) |
| 22 px | topo de `casePaddingCompact` | cartão de case até 760 px (10.5D) |
| 28 px | `caseGap`, `heroRowGapCompact`, `sectionLabelRule`, `aboutFactsGap`, `skillRowPaddingY`, `contactActionsGap` | espaço entre cartões de case; entre os botões e o pipeline compacto até 760 px (acrescentado na 10.5B.3); filete do rótulo de seção e espaço dos destaques do Sobre (acrescentados na 10.5C.1); espaço vertical de cada categoria de Competências (acrescentado na 10.5E); entre a frase e os botões do Contato (acrescentado na 10.5F) |
| 30 px | `casePadding` (`30px 32px 8px`) | preenchimento do cartão |
| 36 px | `heroPaddingTopCompact`, `skillIconColumn`, `navItemGap`, `heroColumnGapCompact`, `footerPaddingY` | hero até 760 px; primeira coluna de Competências; espaço entre os itens da navegação acima de 1099 px (acrescentado na 10.5B.1); espaço entre as colunas do hero de 761 a 1279 px (acrescentado na 10.5B.2); espaço vertical do rodapé (acrescentado na 10.5F) |
| 40 px | `space.component.heroRowGap` | provável origem localizada na 10.5B.3: espaço entre o texto e o pipeline de 761 a 1279 px, medido na captura de 1024; mantido na HV.H |
| 44 px | `touchTarget` (alias de `target.min`), `aboutLeadGap`; máximo de `caseBlockGap` | alvo mínimo de toque; espaço depois da primeira frase do Sobre (acrescentado na 10.5C.1); espaço entre rótulo e valor nos detalhes dos cases, `clamp(24px, 3vw, 44px)` medido a 1440 e 768 (10.5D) |
| 52 px | `menuLinkTarget` | âncoras do painel do menu (até 860 px) |
| 56 px | `heroPaddingBottomCompact`; mínimo de `sectionYCompact`; máximo de `sectionIndent` | hero até 760 px; seções |
| 80 px | `heroPaddingTop` | espaço do hero abaixo do header acima de 760 px (`calc(header + 80px)`; acrescentado na 10.5B.2) |
| 88 px | `sectionY` (alias de `layout.section.paddingY`) | espaçamento vertical das seções |

Os tokens que apontam para outro token reaproveitam o valor existente, sem duplicá-lo. Larguras de leitura: `layout.measure.*` (`--measure-*`). Na 10.5A o `global.css` expõe, além disso, os estilos `.type-*` (um por papel da seção 3.2) e as primitivas `.container-page`, `.section-y` e `.measure-*`; `npm run check` e os testes comparam tudo com o JSON.
- **Container**: fluido, `min(1280px, 100% - 2 * gutter)`, com gutter `clamp(16px, 4vw, 48px)`. A 1440 px sobram 80 px de cada lado; a 1920 px o conteúdo fica centrado. Substitui os 1120 px da 10.1D.
- **Header**: 64 px em todas as larguras, fixo no topo; `scroll-padding-top` igual à altura mais 16 px.
- **Seção**: acima de 900 px, duas colunas (`4fr` rótulo com número `01` e título; `8fr` conteúdo) separadas por uma linha vertical de 1 px, com o rótulo fixo ao rolar (exceto em Contato); até 900 px, coluna única, sem a linha vertical e com o título acima do conteúdo. Espaçamento vertical de 88 px, ou `clamp(56px, 9vw, 80px)` até 900 px.
- **Raios**: 2, 4 e 8 px. Nada de pílulas. Botões e etiquetas usam 4 px; molduras de imagem, 8 px.
- **Superfícies**: `background`, `surface` e `surfaceAlt` separadas por borda de 1 px; sem sombras grandes e sem glassmorphism (o header usa fundo translúcido do próprio tema com desfoque leve; o painel do menu mobile tem uma sombra curta).
- **Cartões de case chanfrados (definitivo)**: corte a 45° de 16 px no canto superior direito. Técnica homologada: duas camadas com `clip-path`; a externa pinta a borda (`borderStrong`, ou `accent` a 55% em hover, foco e aberto) e a interna recorta o mesmo chanfro com 0,41 px a mais, de modo que a borda diagonal tenha a mesma espessura. Barra de 88 x 2 px em `accent` no topo cresce em hover, foco e aberto.
- Evitar listras laterais coloridas, texto com gradiente, cartões idênticos em série sem hierarquia e cartões aninhados.

## 5. Interação, foco, responsividade

### 5.1 Estados (definitivos, usados no protótipo)

| Elemento | Repouso | Hover | Active | Foco (`:focus-visible`) | Desabilitado |
|---|---|---|---|---|---|
| Botão primário | fundo `accent`, texto `onAccent` | `accentHover` | `accentActive` | anel 2 px `focusRing`, offset 3 px | n/a no protótipo |
| Botão secundário | borda 1 px `accent`, texto `text` | fundo `tint` (accent a 10%; 8% no claro) | fundo `tintActive` (16%; 14% no claro) | idem | n/a no protótipo |
| Link de texto | `accent`, sublinhado 1 px | sublinhado 2 px | n/a | idem | n/a |
| Item de navegação | `muted` | `text` + sublinhado animado | n/a | idem | n/a |
| Item ativo da navegação | `text`, sublinhado de 2 px em `accent`; no menu mobile, marcador "/" | n/a | n/a | idem | n/a |
| Cartão de case | borda `borderStrong` | borda `accent` a 55%, barra superior, ícone desloca 4 px e ganha brilho | n/a | idem, no cartão inteiro | n/a |
| Resumo (`summary`) do case | `accent`, seta para baixo | `accentHover`, seta desce 2 px | n/a | anel interno (offset -2 px) | n/a |

Alvos de toque de 44 px no mínimo (`target.min`), validados do mobile ao desktop em todos os controles; a exceção são dois links de texto de contribuição na Dadosfera no desktop (32 px, acima do mínimo de 24 px do WCAG 2.5.8), que passam a 44 px abaixo de 1100 px. O foco nunca depende só de cor: o anel tem 2 px; controles de 44 px sem espaço externo (idioma, tema, menu) usam anel interno de -4 px. Dentro dos cases, a expansão recorta só na vertical, para não cortar as laterais do anel (10.5I.2). Seção aberta pelo menu com o teclado mostra o quadro tracejado mesmo que o menu tenha sido aberto com o mouse; com o mouse, vale a regra do navegador. Depois de um Tab, o controle que cabe no espaço livre fica inteiro entre o header e o fim da janela (o painel do menu fecha quando o foco sai do header); moldura maior mostra ao menos metade desse espaço, com o topo do anel (A10, `src/scripts/focus-visibility.ts`). Com rolagem suave, o ajuste espera ela terminar. Estados desabilitados não ocorrem no protótipo; a especificação anterior (40% de opacidade, sem hover) permanece para uso futuro.

### 5.2 Responsividade (definitivo, validada no protótipo)

Os pontos de quebra seguem o conteúdo, não aparelhos. Valores em `max-width`; aplicam-se de baixo para cima nesta ordem. Desde a 10.5G o CSS os escreve em `em` (consultas de contêiner de texto em `rem`), dividindo por 16: com a fonte padrão o resultado é o mesmo, e com o texto ampliado no navegador o layout muda antes de transbordar (WCAG 1.4.4). As consultas das molduras de imagem seguem em px, porque dependem da largura da imagem. O hero também empilha quando o contêiner, que para em 1280 px, tem até `72.5rem`: só ocorre com o texto ampliado. No header, `7.5vw` e `2.5vw` só limitam os espaços quando o texto está ampliado:

| Largura | Mudança | Motivo |
|---|---|---|
| até 1279 px | Hero em duas linhas: logo, divisor e texto na primeira; pipeline (máx. 560 px) na segunda | Quatro colunas deixariam o texto abaixo de 400 px |
| até 1100 px | Cartões de case com o ícone acima do texto (104 px) | A duas colunas o cartão tem de 340 a 460 px |
| até 1099 px | Navegação com 24 px entre itens e 8 px entre controles; links de contribuição com alvo de 44 px | Caber em uma linha |
| até 900 px | Seções em coluna única | Texto e rótulo deixam de caber lado a lado |
| até 860 px | Menu recolhido: botão de 44 px; painel fixo sob o header com as cinco âncoras (alvo de 52 px) | "Experiência" e "Competências" mais as ferramentas não cabem em uma linha |
| até 760 px | Cartões em coluna única, ícone de 84 px à direita do texto, rótulos dos blocos empilhados; hero em coluna com logo de 84 px; pipeline compacto (SVG próprio de 300 x 150, mesmos nós, rota ativa e pulsos); botões do hero e do contato em largura cheia; rodapé em pilha; diagramas com rolagem interna | Largura útil de 288 a 358 px |

**Consultas de contêiner** (largura do próprio bloco, mantidas porque o conteúdo as justifica): Sobre e Competências empilham quando o conteúdo da seção tem menos de 680 px; a linha do tempo põe o período acima do cargo abaixo de 640 px; as duas listas da Dadosfera empilham abaixo de 560 px; os três e dois grupos de contribuição empilham abaixo de 620 px; as galerias de imagens, com duas ou três telas, passam a uma coluna quando o valor do bloco tem até 619 px (limite atual, aceito na HV.H em 2026-12-22; antes, este documento previa 720 e 520 px). Assim 1024 e 1440 px não ficam estreitos nem mudam.

**Resoluções de homologação (as sete)**: 320x720, 390x844, 430x932, 768x1024, 1024x768, 1440x900 e 1920x1080, nos dois temas e nos dois idiomas. Em todas: sem rolagem horizontal da página, inclusive com os quatro cases abertos.

**Header e menu**: logo, âncoras, PT/EN e tema; abaixo de 860 px as âncoras vão para o painel e o botão de menu entra na faixa de ferramentas. O script do header roda embutido logo depois do `</header>` (10.5I.5): o header já tem a altura final na primeira pintura e não muda de altura, e o menu funciona mesmo que o HTML pare adiante. O painel recolhido só existe com o header pronto: se o HTML parar antes desse script, ou se ele falhar, vale o layout sem JavaScript, com os links visíveis (10.5B.4), 300 ms depois da chegada do CSS; nessa espera aparece só o logo (L-21). O painel abre com o foco no primeiro link, fecha ao navegar (o foco vai à seção de destino ou, sem ela, ao botão), com Esc (o foco volta ao botão), ao passar de 860 px e quando o foco vai para fora do header (teclado, leitor de tela ou clique em conteúdo que recebe foco), sem movê-lo (10.5I.2.R1); `aria-expanded` e `aria-controls`; sem modal e sem bloqueio de rolagem. A 320 px logo, idioma, tema e menu cabem em 44 px cada.

**Hero**: logo, nome, posicionamento, cargo, descrição, tecnologias, botões e pipeline sempre presentes; o pipeline mobile é a versão compacta, e a decoração não ocupa mais espaço que o conteúdo.

**Projetos**: duas colunas acima de 760 px (ícone acima do texto até 1100 px); uma coluna até 760 px; expansão inline em largura completa. O grid é formado por dois pares de cartões; quando um cartão abre, o par vira coluna única (seletor `:has`), então o aberto e o vizinho ocupam a largura inteira, na ordem do DOM, sem lacunas (o outro par permanece em duas colunas). Sem suporte a `:has`, o cartão aberto permanece na coluna. Quem chega por um link direto a um case, ou a algo dentro dele, o encontra já aberto desde a primeira pintura, sem animação só nessa abertura (10.5I.6).

**Competências**: cinco categorias com ícone de 28 px (24 px no contêiner estreito), nome, texto e etiquetas; no contêiner estreito texto e etiquetas ocupam a largura toda. Implementado na 10.5E (`Skills.astro`): ícones Lucide aprovados pelo proprietário em 2026-12-20, equivalentes aos dos mockups (`layers-2`, `network`, `code-xml`, `box`, `sun`), traço de 1,5 px em `accent`; grade de 36, 210 px e o restante com 24 px entre as colunas; no contêiner estreito, ícone e nome numa linha (36 px e o restante, 16 px entre eles); nome da categoria a 1,125rem, peso 600 (medido).

**Diagramas e telas no mobile**: o diagrama mantém largura mínima de 720 px dentro da moldura, com rolagem horizontal só na moldura (focável, `role="region"`); ampliado, 1100 px. Telas demonstrativas ampliadas chegam a 200% da moldura, com rolagem na moldura (a tela única do Analytics Assistant, até 900 px de conteúdo; HV.R4); cores e proporção originais. A rolagem é indicada por ícone e texto, só quando existe (A2).

## 6. Movimento

Princípios: o movimento explica estrutura (algo entrou, algo está ativo), nunca decora em loop contínuo, com uma única exceção: o fluxo do pipeline do hero (decisão do proprietário, 2026-12-21; 10.5H.2). Só `transform` e `opacity` nas animações próprias, exceto a altura da expansão dos cases (`::details-content` com `interpolate-size`) e o `stroke-dashoffset` dos pulsos do pipeline. Um único easing exponencial, também com exceção só no pipeline: pulsos em velocidade constante (`linear`) e brilho do núcleo em `ease-in-out`.

| Token | Valor |
|---|---|
| duration.fast / base / slow / entrance | 120 / 200 / 360 / 600 ms |
| duration.underline / chevron / menu / expand / cardBar | 250 / 300 / 220 / 400 / 400 ms |
| easing.out | `cubic-bezier(0.22, 1, 0.36, 1)` |
| distance.reveal / text / logoSegment | 14 / 12 / 36 px |
| stagger.logo / stagger.reveal | 80 / 60 ms |

Sequência do hero (segundos após o carregamento): segmentos do K em 0,05, 0,13, 0,21 e 0,29; divisor 0,35; nome 0,45 e 0,52; texto de 0,62 a 0,82; pipeline de 0,7 a 1,1. Os pulsos do pipeline correm **continuamente** a partir de 1,7 s, contados de quando o movimento é ativado (`data-motion`): ciclo de 3,6 s, percurso de 1,4 s por conexão, uma entrada a cada 1,2 s e uma saída a cada chegada ao núcleo, com dois ou três pulsos ao mesmo tempo a partir da segunda partida (até a 10.5H.1, duas passadas e repouso). O nó do cargo atual pulsa **continuamente**, com um halo suave de 2,4 s por ciclo (HV.R1; antes, duas vezes).

Grade do hero (10.5H.3): os pontos seguem o cursor com suavização de 100 ms (constante de tempo) e voltam com 180 ms; a luz apaga em 100 ms. Ao desativar as animações, a grade volta ao repouso na hora. Só há processamento quando o mouse se move no hero ou enquanto algum ponto volta ao lugar.

### 6.1 `prefers-reduced-motion` (definitivo)

**Controle do movimento contínuo (HV.R1; `src/scripts/motion.ts`):** um botão de texto no rodapé, "Pausar animações" / "Ativar animações", vale para o pipeline, o nó do cargo atual e a grade do hero. O padrão é a preferência do sistema; a escolha da pessoa prevalece, inclusive para ativar com o sistema em movimento reduzido, e fica só no navegador (`kr-motion`), até ela voltar ao padrão. Entradas, revelação, transições e rolagem seguem sempre o sistema. Fora da janela e com a aba inativa, os laços param sozinhos.

Com `prefers-reduced-motion: reduce`: sem animação nem transição, rolagem instantânea, sem revelação por rolagem, sem pulsos (a não ser que a pessoa os ative no rodapé); o estado final aparece desde o primeiro quadro (as regras da revelação não valem, embora `data-js` continue no `html`); trocas de tema e idioma são instantâneas. Nenhuma informação pode depender de movimento. O mesmo vale quando o JavaScript falha: o conteúdo deve estar visível no HTML e a animação é aprimoramento progressivo. Verificado no protótipo (nome de animação `none` e conteúdo visível).

Animações validadas tecnicamente em execução na 10.5H.4 (Chrome, Firefox e WebKit automatizados; `DECISIONS.md`, itens 17 a 23). Aparelhos reais dispensados na 10.6. Homologadas pelo proprietário na HV.H (2026-12-22).

## 7. Componentes e animações (especificação própria)

O 21st.dev serve só como referência visual. Nenhum componente foi instalado e nenhum código de terceiros foi copiado; tudo abaixo é implementação própria, em CSS, SVG e JavaScript nativo (o protótipo usa cerca de 70 linhas de JavaScript). React e Motion só entram se uma interação concreta provar necessidade.

| Componente | Comportamento (definitivo, como no protótipo) | Reduced motion |
|---|---|---|
| Entrada do logo | Os quatro polígonos entram da diagonal (36 px) com opacidade, 600 ms cada, em sequência de 80 ms: haste superior, braço, haste inferior; o ciano por último. Roda uma vez | Logo estático |
| Logo no header | Hover e foco deslocam o segmento ciano na diagonal (18 unidades do `viewBox`, cerca de 1 px a 32 px de altura) em 120 ms | Sem deslocamento |
| Navegação | Sublinhado de 2 px em `accent` escala de 0 a 1 em `scaleX` (250 ms); item ativo é a última seção cujo topo passou de 35% da altura da janela (escuta de rolagem passiva), com Contato forçado no fim da página; nenhum link fica ativo enquanto o hero domina a tela (decisão de 2026-12-20, que substitui o padrão `about` do protótipo); ao navegar pelo menu recolhido, o foco vai à seção de destino ou, sem ela, ao botão de menu; PT/EN, tema e menu só aparecem quando funcionam, e uma falha na inicialização do header devolve a lista visível sem JavaScript (decisões de 2026-12-20, rodada 10.5B.1.R1); a regra de 35% fica sujeita à validação do header fixo (A10); somente o link ativo recebe `aria-current="location"` e os demais não recebem o atributo; no mobile, as âncoras ficam no painel recolhido | Sublinhado sem transição |
| Entrada do nome e do texto | Cada linha sobe 12 px com opacidade (500 ms); texto íntegro no DOM, sem dividir em caracteres | Texto estático |
| Revelação de seções | As cinco seções entram uma vez ao rolar, na ordem divisor, título, filete vertical e conteúdo, com 60 ms entre os que entram juntos: título e conteúdo ganham opacidade e sobem 14 px; o divisor e o filete curto do título se desenham da esquerda para a direita, e o filete vertical, de cima para baixo (600 ms). Sobre, títulos e divisores entraram na 10.5H.1. Reforço de 4 s só se o script não rodar (decisão do proprietário, 2026-12-21; no protótipo, revelava tudo). O destino de um link não se desloca, o foco inicia a revelação do bloco sem espera e um salto deixa pronto o que ficou acima da janela. Implementado na 10.5C.2 (`data-reveal` e `src/scripts/reveal.ts`): na Experiência, o texto de abertura e cada item da linha do tempo, com 60 ms entre os que entram juntos; o reforço de 4 s é só do CSS, e sem `data-js` o conteúdo aparece direto; no Contato (10.5F), a frase e a lista de botões | Sem efeito |
| Pipeline do hero | SVG próprio: três entradas, núcleo, três saídas, rota ativa fixa em ciano, pulsos de luz (Animated Beam como referência, sem código de terceiros); versão compacta até 760 px. Implementado na 10.5B.3: nós entram inteiros com opacidade e escala discreta, o resto só com opacidade; pulsos curtos (18% de cada conexão) nas seis conexões, só com JavaScript. Fluxo contínuo desde a 10.5H.2 (`src/scripts/pipeline.ts`): brilho do núcleo sobe até metade do halo quando um pulso chega; traço do pulso de 3 px (2,5 px na versão compacta), mais grosso que as linhas para se ver também na rota ativa (HV.R1); sem botão no hero: o controle fica no rodapé (seção 6); suspensão automática fora da janela e com a aba inativa, retomando do mesmo ponto; sem o script não há pulsos nem controle. | Pipeline estático completo (também sem JavaScript) |
| Grade do hero | Reage ao cursor desde a 10.5H.3 (`src/scripts/hero-grid.ts`): pontos a até 120 px se afastam até 6 px e passam ao ciano da marca (até 75% de opacidade), só nos pontos, sem halo nem rastro; voltam ao lugar aos poucos. Só com mouse; o controle do rodapé vale também para a grade. Atrás do logo e do texto a grade fica parada. Em repouso, a grade é a do CSS e nada é processado; durante a interação, um canvas local a substitui só na região em uso (10.5H.4) | Grade estática do CSS |
| Cartões de case chanfrados | Borda, barra superior, ícone e seta conforme a seção 5.1; expansão com altura animada em 400 ms; `details`/`summary` nativos, um por case, independentes. Implementado na 10.5D (`Case.astro`, `Work.astro`, `src/scripts/cases.ts`): chanfro de 16 px em duas camadas de `clip-path`; altura animada por `::details-content` e `interpolate-size` (melhoria progressiva: sem suporte, a troca é instantânea); ao abrir, o par vira coluna única; abertura por fragmento (`#work-<slug>`) na carga, na mudança de fragmento e pelos links, com o case sob o header, sem mudar a URL ao abrir ou fechar manualmente (P3); "Recolher detalhes" ao final (A4), só com JavaScript; ícone sobe 4 px com brilho no hover e no foco, borda em `accent` a 55% (valores inferidos, A7) | Troca instantânea |
| Linha do tempo | Período em mono `accent`; nó de 12 px (cheio e com pulso para o cargo atual; vazado para os anteriores; losango cinza para formação e idiomas); filete vertical. Implementado na 10.5C.2: halo suave e contínuo só no cargo atual (anel de 1 a 2,5 vezes, 2,4 s por ciclo; HV.R1), halo de repouso de 4 px em `tintActive`, nó vazado com borda de 2 px | Sem pulso |
| Ampliação de imagem | Botão de 44 px fora da moldura; a figura se expande na própria página até a largura inteira; Esc reduz e o foco permanece no botão; sem modal e sem rota. Implementado na 10.5D (`CaseFigure.astro`): ampliada, o botão mostra "Reduzir imagem" com o ícone (A3); diagrama a 1100 px dentro da moldura; tela demonstrativa a 200% até 619 px de largura do valor, com a moldura focável enquanto ampliada; botão oculto sem JavaScript. Dica de rolagem (ícone e texto) só quando a moldura é mais estreita que o diagrama (A2) e, desde a 10.5D.R1, nas telas ampliadas que transbordam, com texto próprio ("Role para os lados para ver a imagem inteira" / "Scroll sideways to see the whole image") | Sem transição |
| Diagramas dos cases (ícones) | Quatro ícones próprios (camadas, funil, barras, hub) em SVG, traço de 1,5 px, com as cores do tema. Implementados na 10.5D (`CaseIcon.astro`): geometria medida nas capturas de 1440; tons (texto suave, `accent`, `borderStrong`) inferidos | Estático |
| Etiquetas de tecnologia | Mono, borda `borderStrong`; desde a 10.5E.R1, toda etiqueta tem um ícone genérico do Lucide (seção 11), o mesmo para a mesma tecnologia nos cases e em Competências; no Analytics Assistant as tecnologias são uma frase. Em Competências (10.5E): 0,72rem acima de 760 px e 0,75rem até 760 px, preenchimento de 4 px 8 px medido nas capturas | n/a |
| Botões e links | Transição de cor de 120 ms; a seta do botão desloca 2 px | Sem transição |
| Rolagem por âncora | Suave só nas âncoras do header e do hero (D1, 2026-12-20) | Instantânea |
| Foco em contêineres | `main` e seções com `tabindex="-1"` têm indicador discreto (1 px tracejado, interno) quando o foco é visível; controles mantêm o anel de 2 px (D4, 2026-12-20). Desenhado pelo `FocusFrame`, com o topo parando abaixo do header fixo em qualquer rolagem (10.5B.4.R1) | Igual |
| Tema | Botão de 44 px com `aria-pressed`; sol no escuro e lua no claro; escolha salva no armazenamento local | Troca instantânea |

Os efeitos gráficos dos mockups (grade pontilhada do hero, brilho nos nós, triângulos) entraram de forma estática e discreta: grade pontilhada com máscara no hero, brilho no núcleo do pipeline e triângulo ciano no contato. No hero (10.5B.3) a grade tem passo de 28 px, a máscara elíptica acompanha a posição do pipeline em cada faixa e a faixa diagonal (`sheen`) sai a cerca de 18° da vertical; tudo atrás do conteúdo e estático, menos a grade, que reage ao cursor desde a 10.5H.3 (seção 7): durante a interação, o canvas é pintado depois do texto e cobre só a região em uso; na área do logo e do texto ele fica vazio e a grade do CSS continua.

## 8. Composição da página única

Direção visual: **Tech Geométrico em Ciano**. Incorpora o pipeline do mockup **Neon** e a simplicidade editorial do mockup **Minimalista**. Os mockups são referências de desenvolvimento, não versionadas: o logo desenhado neles é uma ilustração e difere do SVG oficial, que prevalece. Os textos de descrição dos cases nos mockups não valem (seção 8.1).

1. **Header**: logo, âncoras (Sobre, Experiência, Projetos, Competências, Contato; EN: About, Experience, Work, Skills, Contact), seletor PT/EN e alternância de tema; menu recolhido até 860 px. Barra fixa de 64 px, sublinhado animado.
2. **Hero**: logo grande à esquerda, divisor vertical fino, nome em `display`, posicionamento "Data Engineering & Solutions Engineering", cargo formal, descrição, tecnologias em mono, botões "Ver projetos" (primário) e "Currículo" (secundário, link do idioma ativo). À direita, o pipeline animado.
3. **Sobre** (`01`): primeira frase em destaque; quatro parágrafos em duas colunas com filete superior; destaques separados por filete.
4. **Experiência** (`02`): linha do tempo vertical minimalista (Dadosfera com as duas frentes lado a lado, Confi, Sicoob Arenito; formação e idiomas ao final). Empregadores nomeados; clientes e produtos restritos generalizados.
5. **Projetos selecionados** (`03`): quatro cartões chanfrados em grade 2x2 no desktop; detalhes por expansão inline em largura completa, sem lacunas.
6. **Competências técnicas** (`04`): cinco categorias (Data Pipelines, Data Modeling, System Integration, Solution Architecture, Automation) com ícone de categoria e etiquetas de tecnologia.
7. **Contato** (`05`): frase de convite e três botões (LinkedIn, GitHub, showcase); sem e-mail nem formulário. Implementado na 10.5F: botões secundários com seta, faixa clara diagonal e triângulo ciano estáticos no canto inferior direito (`layout.contact`), rótulo da seção sem fixação.
8. **Rodapé**: logo pequeno, nome, posicionamento, filete com um degrau suave (como no mockup homologado; correção aprovada na 10.5F, que substitui o "nó de pipeline"), nota de transparência e direitos. Implementado na 10.5F (`layout.footer`): ano dos direitos gerado no build; direitos em uma linha acima de 760 px; até 760 px, em pilha e sem o filete.

### 8.1 Cases homologados

| Case | Enquadramento homologado | Ícone de diagrama |
|---|---|---|
| Real Estate Data Platform | Desenvolvimento e remodelagem de dashboards, com contribuições na modelagem | camadas empilhadas |
| Healthcare Data Product | Desenvolvimento de produto de dados, apresentado como projeto autoral desde a 10.5G (decisão do proprietário), com as contribuições conjuntas listadas | fontes convergindo para um nó |
| Analytics Assistant | Implementação de componentes gráficos e integração coletiva | barras de análise |
| Data Automation Architecture | Discovery, desenho e proposta de arquitetura, sem implementação produtiva comprovada | hub de nós |

O enquadramento acima define o status que cada cartão declara e o limite do que pode ser afirmado. Os textos finais, em PT-BR e EN-US, são mantidos fora deste repositório e serão convertidos nos dados bilíngues na implementação. Data Automation é sempre uma proposta: rótulo "Proposta de arquitetura" no cartão, "Objetivos da proposta" e "Arquitetura proposta" no detalhe, cartão visualmente igual aos demais. O bloco "Limite" foi retirado na HV.R2 (2026-12-22).

Os textos de descrição que aparecem nos mockups **não refletem esse enquadramento** e não devem ser reaproveitados. Exemplos de divergência: o mockup descreve o Real Estate como plataforma que integra múltiplas fontes, o Healthcare como produto que integra e organiza dados, o Analytics Assistant como assistente que simplifica o acesso à informação, e o Data Automation Architecture como arquitetura que reduz trabalho manual e aumenta a confiabilidade operacional, o que sugere resultado obtido. Apenas os títulos dos quatro cases são homologados nos mockups.

Regras de conteúdo (ver também `AGENTS.md`):

- Não inventar fatos, números, datas, resultados ou responsabilidades.
- Cada cartão declara seu status de forma honesta, conforme o enquadramento. O Data Automation Architecture é sempre apresentado como proposta de arquitetura: sem verbos de implementação, sem resultados alegados e sem linguagem de produção. O Analytics Assistant distingue a parte individual (componentes gráficos) da integração coletiva.
- Nomes de clientes e produtos restritos ficam generalizados; sem código corporativo privado, dados reais ou capturas internas.
- Diferenciar contribuição individual, trabalho em equipe e resultado coletivo.

### 8.2 Página 404 (10.7.3, aprovada pelo proprietário em 2026-12-23)

Composição do hero sem o pipeline: logo, divisor, título em `h2`, texto em `lead` e botão primário para o início, no centro da altura da janela, sobre a grade pontilhada e a faixa diagonal, estáticas. Até 760 px, em pilha, com o logo compacto, sem divisor e com o botão na largura toda. Sem header, controles nem animação; usa os tokens existentes.

## 9. Idiomas e tema

PT-BR é o padrão; EN-US na mesma URL, sem novas rotas. Estratégia adotada em 2026-12-20 (opção A da arquitetura de conteúdo): cada texto traduzível é renderizado em par, um por idioma, com o próprio `lang`; um atributo no `<html>` seleciona o par visível, e o par inativo fica fora da árvore de acessibilidade, da busca na página e da ordem de foco. Requisitos: `lang` correto no `<html>` e nos trechos alternados, seletor com `aria-pressed`, conteúdo PT no HTML inicial, fragmentos de navegação (`#about`, `#work-...`) preservados. Limitação conhecida da URL única: mecanismos de busca tendem a indexar apenas o idioma inicial. Os textos PT-BR e EN-US estão homologados e mantidos fora deste repositório, e as imagens por idioma estão em `public/images/cases/`; as imagens e telas demonstrativas conservam as cores e a composição originais, sem recolorir pela paleta do site.

- **O1 (encerrada)**: tema escuro no primeiro acesso; a preferência de tema salva pela pessoa prevalece. Não se segue `prefers-color-scheme` no primeiro acesso.
- **O3 (encerrada)**: PT-BR padrão; `?lang=en` seleciona EN-US; sem novas rotas; os fragmentos de navegação são preservados. A detecção automática pelo idioma do navegador não faz parte da decisão. Precedência (A11, decidida na 10.3.Z.2): parâmetro `?lang` válido (`en` ou `pt`) na URL; depois a preferência salva; depois PT-BR. Parâmetro ausente ou inválido é ignorado. A implementação é verificada pelo critério AC-I8 (abaixo).

- **Parâmetros aceitos (decisão da etapa 10.4A)**: `?lang=pt` e `?lang=en`. Uma URL com parâmetro válido prevalece sobre a preferência salva. O parâmetro não grava preferência: só a seleção explícita nos controles PT e EN grava.
- **AC-I8 (critério de aceite)**: com preferência salva em PT, `?lang=en` abre em EN-US; com preferência salva em EN, `?lang=pt` abre em PT-BR; `?lang=xx` (inválido) é ignorado e vale a preferência salva ou, na falta dela, PT-BR; nenhuma rota nova; abrir uma URL com parâmetro não altera o valor salvo; clicar em PT ou EN grava o novo valor.
- **URL depois da escolha (decisão de 2026-12-21, 10.5I.3)**: ao clicar em PT ou EN, o `?lang` que já estiver na URL passa a ser o idioma escolhido, com o resto da query e o fragmento iguais e sem nova entrada no histórico; sem `?lang`, a URL não ganha o parâmetro. Ao voltar ou avançar na mesma página, o idioma escolhido fica na tela e o `?lang` que a entrada já tiver passa a dizê-lo, também depois de recarregar. Num novo acesso, o `?lang` explícito prevalece.
- **Posição de leitura (P4, 10.5I.3)**: ao trocar o idioma, o menor bloco de texto que cruza o fim do header fica no mesmo lugar da janela, pela fração já lida, com erro de até 1 px, salvo o fim da página. Sem bloco na linha, vale o primeiro abaixo dela, à mesma distância; sem ele, a seção. Rolagem instantânea, foco no seletor, nada muda no topo. Durante a rolagem suave de uma âncora, a rolagem nativa segue, sem correção. Só na navegação pelo menu, a ancoragem de rolagem do navegador fica suspensa até a página parar ou a pessoa interromper, com limite de 1,5 s (10.5I.3.R1, `src/scripts/menu-travel.ts`).

O protótipo validou os dois textos com dois arquivos de estado e não é incorporado; a persistência e a troca no mesmo documento são da implementação.

## 10. Decisões consolidadas

**Definitivo**: página única com âncoras; Tech Geométrico em Ciano com pipeline animado e simplicidade editorial; container fluido de até 1280 px; Hanken Grotesk e JetBrains Mono auto-hospedadas (revalidar com a fonte real); logo K Pipeline oficial em SVG; ciano `#00AAFC`; favicon adaptado; linha do tempo profissional minimalista; cartões chanfrados em grade 2x2 no desktop com expansão inline em largura completa e sem lacunas; categorias de Competências com ícones Lucide e todas as etiquetas de tecnologia com ícone genérico do Lucide (seção 11; 10.5E.R1); tema escuro padrão com alternativa clara; navegação responsiva com menu recolhido até 860 px; animações moderadas e `prefers-reduced-motion`; componentes próprios inspirados no 21st.dev; PT-BR padrão e EN-US na mesma URL; quatro cases na mesma página; Astro estático e sem backend inicialmente; o enquadramento dos quatro cases (seção 8.1).

**Pendente de implementação**: nenhuma. A1 a A7, A9, A10 e A13 implementadas e encerradas na HV.H (2026-12-22); A8 dispensada na 10.6, sem teste em aparelho; A11 e A12 encerradas na 10.3.Z.2.

## 11. Ícones de tecnologia

**Decisão da 10.5E.R1 (aprovada pelo proprietário em 2026-12-20):** toda etiqueta de tecnologia tem um ícone **genérico do Lucide** que representa a função da tecnologia, nunca o logotipo da marca. Nenhuma das 22 marcas do conteúdo autoriza com clareza o tratamento monocromático do site (`currentColor`). O mapeamento fica num só lugar, `src/data/tech.ts` (`TECH_ICONS`), usado pelos cases e por Competências; o build falha se uma etiqueta não tiver ícone. O qualificador entre parênteses não muda a tecnologia ("Orchest (proposta de arquitetura)" usa o ícone do Orchest). Medidas: 14 px, 6 px de espaço até o nome, traço de 1,5 px que não escala, `currentColor` (a cor do texto da etiqueta nos dois temas), `aria-hidden`; o nome continua em texto e é o nome acessível. Evitados de propósito, por lembrarem logotipos: `atom` (React), `snowflake`, `zap` (FastAPI e Vite), `wind` (Tailwind CSS) e `ship-wheel` (Kubernetes e Helm). O Analytics Assistant lista as tecnologias numa frase, sem etiquetas.

| Tecnologia | Onde aparece | Política da marca (resumo, consultada em 2026-12-20) | Ícone Lucide |
|---|---|---|---|
| Python | Real Estate, Health Check, Data Pipelines | PSF: logotipo inalterado livre; mudar as cores exige permissão | `code` |
| SQL | Real Estate, Health Check, Data Pipelines, Data Modeling | linguagem, sem logotipo oficial | `database` |
| Snowflake | Real Estate, Health Check, Data Pipelines, Data Modeling | exige o ® junto ao símbolo; não trata de recolorir; termos do site inacessíveis (403) | `warehouse` |
| Snowpark | Real Estate, Data Pipelines | marca da Snowflake, sem logotipo próprio | `cpu` |
| dbt | Real Estate, Health Check, Data Modeling | logotipo só com permissão escrita, em preto ou branco | `blocks` |
| Orchest | Real Estate, Health Check, Data Automation, Data Pipelines, Solution Architecture | sem política; repositório arquivado | `workflow` |
| Metabase | Real Estate, Data Modeling | proíbe alterar as cores | `chart-column` |
| FastAPI | Real Estate, Health Check, System Integration | sem política; repositório MIT que não trata do logotipo | `server` |
| JavaScript | Real Estate | marca da Oracle (página inacessível); o "JS" comunitário não é oficial | `braces` |
| GitHub Actions | Real Estate, Health Check, Automation | logotipos do GitHub só com permissão escrita; proíbe mudar a cor | `circle-play` |
| AWS (S3; ECR, Secrets Manager) | Health Check, Data Pipelines, Automation | uso legítimo só em texto ("no logos") | `cloud` |
| React | Health Check, System Integration | Meta: o nome, não o logotipo | `component` |
| TypeScript | Health Check, System Integration | variante de cor única prevista, sem permissão explícita a terceiros | `square-code` |
| Vite | Health Check | sem política encontrada | `hammer` |
| Tailwind CSS | Health Check | assets para artigos e tutoriais; não trata de recolorir | `palette` |
| Docker | Health Check, Automation | só a marca nominativa, não o logotipo | `container` |
| Kubernetes | Health Check, Automation | Linux Foundation: sem variação de cor; logotipo em site que promova serviços só com permissão escrita | `boxes` |
| Helm | Health Check, Automation | idem | `package` |
| OData | System Integration | ícone oficial em cor (cinza só se a cor for inviável) | `arrow-right-left` |
| MCP | System Integration | sem política encontrada | `plug` |
| Git | Automation | logotipo CC BY 3.0 (Jason Long), exige crédito | `git-branch` |
| Bash | Automation | logotipo Free Art License 1.3, exige crédito | `square-terminal` |

As fontes e citações estão em `docs/agent-memory/DECISIONS.md` (rodada 10.5E.R1). Simple Icons (CC0) e Devicon (MIT) licenciam os arquivos, não as marcas; a presença de um ícone nessas bibliotecas não autoriza o uso da marca.

**Kubernetes e Helm:** a pendência de marca (prevista para a 10.6.H) foi encerrada na 10.5E.R1 pela adoção de ícones genéricos; a política da Linux Foundation veda variações de cor. Os ícones não estão homologados visualmente.

### 11.1 Histórico: ícones de marca retirados

Nenhum SVG de marca é versionado desde a 10.5E.R1 (`public/icons/tech/` foi removida). Os três primeiros arquivos abaixo eram cópias sem alteração de Simple Icons (caminhos CC0 1.0), revisão `51aa779cf8c16e1a902f543be406688d22fa7db9`, e permanecem no histórico do Git até o commit `40c7403` (SHA-256 conferidos contra esse commit na 10.5E.R1). Kubernetes e Helm foram avaliados no protótipo e nunca versionados aqui (hash do protótipo, abreviado); o Bash foi removido na 10.3.Z.2.

| Arquivo | Tecnologia | Origem upstream (declarada em Simple Icons) | Licença e condições | SHA-256 | Situação |
|---|---|---|---|---|---|
| `typescript.svg` | TypeScript | typescriptlang.org/branding | Variante de uma cor com o "TS" vazado prevista nas diretrizes oficiais; vedado alterar a forma, integrar ao logotipo de produto ou sugerir endosso | `7f023e8d1e767370306ec9437d2de5d5af97491d6208dd7799a3808a7c10a36a` | Retirado na 10.5E.R1 |
| `modelcontextprotocol.svg` | MCP | modelcontextprotocol/docs, `logo/light.svg` (commit `573dc60c2e7aab2605b29d0bf27194aa7b02e4fb`) | Repositório sob MIT, © Anthropic, PBC e colaboradores | `4796bc576053cf2ae4724ea1813d9f4ec05bc671154abdd80a18b790613c7d81` | Retirado na 10.5E.R1 |
| `fastapi.svg` | FastAPI | tiangolo/fastapi, `docs/en/docs/img/icon-white.svg` (commit `ffb4f77a11f83132b521ba0aac6c95792c19e797`) | Repositório sob MIT, © 2018 Sebastián Ramírez; variante monocromática do próprio projeto | `af0bdd5fd3f16a49e341089049418af7b02a04eefdc088b2e26c4524fa8b75d1` | Retirado na 10.5E.R1 |
| `kubernetes.svg` | Kubernetes | kubernetes/kubernetes, pasta `logo` (commit `cac53883f4714452f3084a22e4be20d042a9df33`) | Marca da Linux Foundation | `ceee2f4e87fa1533…` | Nunca versionado; substituído por `boxes` |
| `helm.svg` | Helm | helm.sh | Marca da Linux Foundation | `966f1f065a688194…` | Nunca versionado; substituído por `package` |
| `gnubash.svg` | Bash | odb/official-bash-logo (commit `61eff022f2dad3c7468f5deb4f06652d15f2c143`) | Free Art License 1.3, © 2016 FSF; exigiria crédito | `edee96774ff71b672c429c28eb092ab13373677157c86abe7edb0dd699e07986` | Removido na 10.3.Z.2; substituído por `square-terminal` |

Verificações na 10.3C (então válidas): arquivos idênticos aos do protótipo; XML válido; um `path` cada; sem `script`, `href`, `xlink`, imagem, estilo embutido ou referência externa além do `xmlns`.

### 11.2 Política de ícones (decisão da etapa 10.4A, atualizada na 10.5E.R1)

- **Ícones genéricos** (interface, categorias de Competências e etiquetas de tecnologia): **Lucide**, pelo pacote oficial `@lucide/astro` 1.88.0 (ISC, com ícones derivados do Feather sob MIT, avisos em `THIRD_PARTY_NOTICES.md`), importando um ícone por vez (`@lucide/astro/icons/<nome>`), renderizados no build como SVG local com `currentColor`, sem React e sem CDN. Ao adotar uma nova versão, reverificar a licença.
- **Logotipos de marca**: não são usados. Uma reintrodução exige decisão do proprietário, com política da marca, licença do arquivo e tratamento de cor verificados.
- **Todos os SVGs**: locais, monocromáticos (`currentColor`), sem CDN e sem script ou referência externa.

## 12. Ajustes obrigatórios da implementação

Não executados na 10.3C. As rodadas 10.5x e 10.6 a 10.9 são as do roadmap do autor; a homologação visual final HV.01 a HV.15 foi encerrada em 2026-12-22 (HV.H; `docs/HOMOLOGACAO_VISUAL_FINAL.md`). A validação automatizada não substitui a aprovação humana. Valores completos em `design-tokens.json > implementationAdjustments`.

| Id | Ajuste | Rodada | Homologação humana |
|---|---|---|---|
| A1 | Contraste dos nós e conexões inativas do pipeline no tema claro (**implementado na 10.5B.3 com `pipelineInactive`, `#838E92`; homologado na HV.H**) | 10.5B | HV.04 e HV.08 (transferida da 10.5B.H) |
| A2 | Indicar a rolagem horizontal interna dos diagramas no mobile (**implementado na 10.5D**: ícone e texto só quando há rolagem; na 10.5D.R1, o mesmo padrão nas telas ampliadas que transbordam, com `img.scroll.hint.image`; homologado na HV.H) | 10.5D | HV.06, HV.12 e HV.13 (transferida da 10.5D.H) |
| A3 | Tornar evidente o controle para reduzir imagens ampliadas (**implementado na 10.5D**: "Reduzir imagem" junto ao ícone; homologado na HV.H) | 10.5D | HV.06 e HV.13 (transferida da 10.5D.H) |
| A4 | Ação de recolhimento ao final dos cases longos (**implementado na 10.5D**: "Recolher detalhes" nos quatro cases, foco devolvido ao summary; homologado na HV.H) | 10.5D | HV.06 e HV.13 (transferida da 10.5D.H) |
| A5 | Revalidar todas as resoluções com Hanken Grotesk (**revalidado tecnicamente na 10.5I.4**; homologado na HV.H) | 10.5I (conferência inicial em 10.5B) | HV.02 e HV.09 (visual, transferida da 10.5I.H); 10.5I.H só no aceite técnico |
| A6 | Consistência visual das etiquetas de tecnologia (**implementado nos cases na 10.5D e em Competências na 10.5E; desde a 10.5E.R1 todas têm ícone genérico**; revisão integrada feita na 10.5I.4, sem defeito; homologado na HV.H) | 10.5D e 10.5I | HV.06 e HV.07 (visual, transferida da 10.5D.H e da 10.5I.H); 10.5I.H só no aceite técnico |
| A7 | Validar as animações em execução real (**implementado e validado tecnicamente na 10.5H; homologado na HV.H**) | 10.5H | HV.04, HV.08 e HV.13 (transferida da 10.5H.H) |
| A8 | Validar em dispositivos físicos, quando disponíveis (**dispensado pelo proprietário em 2026-12-22**; validado por emulação no Chrome do Windows, `ROTEIRO_10_6.md`) | 10.6 | 10.6.H |
| A9 | Navegação mobile sem JavaScript (lista visível) (**implementado na 10.5B.1; homologado na HV.H**) | 10.5B | HV.03 e HV.13 (transferida da 10.5B.H) |
| A10 | Provar que o header fixo não cobre elemento focado (critério de 2026-12-21: controles inteiros à vista; moldura maior que a janela pode ficar em parte coberta, com indicador perceptível e navegação funcional). **Implementado na 10.5I.2, nos três navegadores** | 10.5I | 10.5I.H |
| A11 | Precedência entre idioma salvo e `?lang` (**encerrada na 10.3.Z.2**: parâmetro válido, preferência salva, PT-BR; verificar com AC-I8) | 10.5 (i18n) | 10.5I.H |
| A12 | Crédito da Free Art License do logotipo do Bash (**encerrada na 10.3.Z.2**: ícone removido, sem obrigação de crédito) | n/a | n/a |
| A13 | Mapear valores de espaçamento fora da escala (**implementado na 10.5A; auditado na 10.5I.4, sem alteração; homologado na HV.H**; o 40 px tem origem provável desde a 10.5B.3, `heroRowGap`; mantido na HV.H) | 10.5A | HV.02 (transferida da 10.5B.H) |

A9 a A13 foram identificados na consolidação e não constavam na lista de oito itens da rodada. Pendências aplicáveis após a 10.3.Z.2: A1 a A10; A13 implementada na 10.5A e A9 na 10.5B.1; A1 tem decisão de 2026-12-20 (token próprio, valor inicial `#838E92`) e implementação na 10.5B.3. Em 2026-12-20 o proprietário aprovou a composição geral da 10.5B e encerrou a 10.5B.H por transferência: A1, A9 e A13 seguem para as subetapas indicadas na tabela e a conferência inicial do A5 para a 10.5I.H, todos com aprovação humana pendente.

## 13. Materiais fora deste repositório

O conteúdo editorial bilíngue, os inventários de conteúdo, as notas e as capturas do protótipo, os mockups de referência e as evidências profissionais ficam fora do repositório público. A implementação consome o conteúdo aprovado como dados bilíngues fornecidos pelo proprietário; nada disso é versionado aqui. O material de identidade, conteúdo e protótipo está no repositório privado do proprietário desde 2026-12-25; a identidade vigente é a deste documento, dos tokens e de `public/brand/`.
