# Homologação visual humana final (HV)

> **Encerrada pelo proprietário em 2026-12-22 (HV.H):** HV.01 a HV.15, com a composição atual. Tudo o que está abaixo é registro histórico: "não homologado", "a homologar" e "a decidir" descrevem a situação anterior. As dispensas da 10.6 continuam **não testadas**.

Etapa do roadmap do proprietário, incluída em 2026-12-20. Acontece depois da implementação completa do site e antes do deploy da 10.7. Vem depois da 10.6 (validação local; dispositivos físicos dispensados em 2026-12-22, `ROTEIRO_10_6.md`), por decisão do proprietário de 2026-12-21. Em 2026-12-21 o proprietário aprovou visualmente a identidade geral e a composição do portfólio completo, incluindo o currículo; essa aprovação não substitui as subetapas abaixo. Não substitui as homologações intermediárias (10.5I.H, 10.6.H, 10.7.H e 10.9.H; a 10.5B.H e a 10.5D.H foram encerradas por transferência em 2026-12-20, e a 10.5H.H, em 2026-12-21), que continuam valendo. A 10.5I.H é só o aceite técnico da validação integrada: seus critérios visuais foram transferidos para as subetapas abaixo em 2026-12-21. Só o proprietário homologa, e testes automatizados não substituem a avaliação visual. Percurso para o proprietário: [`ROTEIRO_HV.md`](ROTEIRO_HV.md). Onde as tabelas abaixo remetem aparelho, Safari ou bateria à 10.6, vale a dispensa.

Lista única de pendências, com natureza, prioridade, etapa e critério de aceite: [`PENDENCIAS.md`](PENDENCIAS.md). As tabelas abaixo trazem o detalhe de cada item visual.

## Subetapas

| Id | Escopo |
|---|---|
| HV.01 | Identidade visual, logotipo e cores |
| HV.02 | Tipografia, hierarquia, espaçamentos e alinhamentos |
| HV.03 | Header e navegação |
| HV.04 | Hero, pipeline e animações |
| HV.05 | Apresentação profissional e experiência |
| HV.06 | Projetos, cases, imagens e diagramas |
| HV.07 | Demais seções, contatos e rodapé |
| HV.08 | Temas claro e escuro |
| HV.09 | Idiomas PT-BR e EN-US |
| HV.10 | Responsividade desktop |
| HV.11 | Responsividade tablet |
| HV.12 | Responsividade mobile |
| HV.13 | Interações, transições e acessibilidade |
| HV.14 | Revisão visual integrada |
| HV.15 | Homologação final após os refinamentos |

## Ciclo de cada subetapa

1. Disponibilizar o site localmente para a avaliação: `make preview` (build de produção em `http://127.0.0.1:4177/`), que o navegador do Windows abre pelo WSL.
2. Receber os apontamentos e as capturas do proprietário. As capturas ficam fora do repositório.
3. Consolidar as solicitações numa lista numerada, com a referência da captura, o local, o tema, o idioma e a largura.
4. Propor rodadas independentes de correção, agrupadas por escopo coerente, e aguardar a aprovação.
5. Encerrar a subetapa só com a aprovação registrada pelo proprietário.

## Ciclo de cada rodada de correção

Escopo (itens consolidados atendidos e o que fica de fora), critérios de aceite verificáveis, implementação, testes automatizados pertinentes e `make validate`, revisão independente e nova homologação humana do mesmo item. A rodada não amplia o escopo aprovado. Uma divergência com `DESIGN.md` ou com `design-tokens.json` é decisão do proprietário antes de editar.

## Registro

A aprovação de cada subetapa e de cada rodada fica em `docs/agent-memory/ACTIVE_CONTEXT.md`, com a data. Uma decisão durável vai para `docs/agent-memory/DECISIONS.md`. As concessões finais entram na lista de homologações concedidas do `AGENTS.md`.

## Pendências trazidas da 10.5B

Composição geral do header, do hero e do pipeline aprovada visualmente pelo proprietário em 2026-12-20; os itens abaixo **não** estão aprovados e devem ser decididos na subetapa indicada. A 10.5B.H foi encerrada por transferência com aprovação explícita do proprietário em 2026-12-20 (`docs/agent-memory/DECISIONS.md`).

### Homologação específica ainda não decidida

| Item | Situação | Subetapa sugerida |
|---|---|---|
| A1: tom `pipelineInactive` (`#838E92`) no claro; a rota ativa em ciano tem contraste menor que as conexões inativas | Implementado, não homologado | HV.04 e HV.08 |
| A13: tokens de espaçamento fora da escala, inclusive os acrescentados na 10.5B (20, 36, 40, 80 e 28 px) e o 40 px com origem provável em `heroRowGap` | Implementado, não homologado; decisão definitiva dos 40 px pendente | HV.02 |
| A5: conferência inicial do hero com Hanken Grotesk (cargo, descrição, ritmo vertical) | Revalidação técnica completa na 10.5I.4; visual não homologado | HV.02 e HV.09 (visual transferido da 10.5I.H) |
| A9: navegação sem JavaScript até 860 px (lista visível, também no layout de recuperação) | Implementado e testado, não homologado | HV.03 e HV.13 |
| A7: valores inferidos de movimento (direção e escala da entrada do K, divisor, escala de entrada dos nós, pulsos de 0,7 s, cerca de 9,6 s no total, reinício ao cruzar 760 px) | Implementado, não homologado | HV.04 (transferido da 10.5H.H) |

### Refinamentos estéticos a avaliar

1. Header: desfoque de 8 px e sombra do painel; espaço de 36 px entre os itens da navegação (navegação cerca de 17 px mais estreita que na captura de 1440); texto do painel a 40 px da borda contra cerca de 38 px; composição do header sem JavaScript.
2. Hero: cargo em `body` (16 px, peso 500) contra cerca de 17 px no protótipo; largura da descrição (`measure.highlightMax`) e as quebras a 1024 e 1440 px; 12 px entre os botões contra 14 px; padding lateral dos botões de 20 px; espaço entre as colunas.
3. Pipeline: raios dos nós e tamanhos dos ícones; ícone `panel-top` no nó ativo, sem o traço do protótipo; máscara da grade, faixa diagonal e brilho do núcleo; espessura da rota ativa no tema claro; pipeline de 4 a 8 px mais baixo que no protótipo.
4. Foco dos contêineres: o indicador de 1 px tracejado; com o contêiner quase fora da tela, o filete de cima encosta na base; nos cantos de cima, o filete fica entre as bordas laterais.

## Pendências trazidas da 10.5C

Sobre e Experiência implementados na 10.5C a partir das capturas homologadas de 1440, 768 e 390. Nada abaixo está aprovado.

### Homologação específica ainda não decidida

| Item | Situação | Subetapa sugerida |
|---|---|---|
| A13: `sectionLabelRule` (28 px), `aboutLeadGap` (44 px) e `aboutFactsGap` (28 px), medidos nas capturas | Implementado, não homologado | HV.02 |
| A7: pulso do nó do cargo atual (halo de 1 a 2,5 vezes, contínuo, 2,4 s por ciclo desde a HV.R1) e unidades de revelação da Experiência (texto de abertura e cada item, 60 ms entre os que entram juntos) | Implementado, não homologado | HV.04 (transferido da 10.5H.H) |
| Links dos cases na Experiência | Resolvido na 10.5D: os dois links abrem os cases correspondentes sob o header (teste ativo em `sections.spec.mjs`) | HV.05 e HV.06 (transferido da 10.5D.H) |

### Refinamentos estéticos a avaliar

1. Sobre: a primeira frase em três linhas a 1440 px (quatro no protótipo, que usava Inter; A5); 48 px acima dos destaques (cerca de 41 a 44 px na captura); 32 px entre o título e o conteúdo até 900 px (cerca de 30 px).
2. Rótulo das seções: ao rolar, para 16 px abaixo do header (valor inferido); o número e o filete alinhados ao título pela linha de base.
3. Linha do tempo: o cargo em `body` (16 px) contra cerca de 18 px no protótipo, mesma escolha do cargo no hero; marcador "/" das listas em mono, peso 500 (inferido para aproximar o traço da captura); borda de 2 px do nó vazado e halo de 4 px do nó atual, medidos aproximadamente.
4. Colunas das seções de 901 a cerca de 1050 px: o título da Experiência não cabe na coluna 4fr e o rótulo alarga até 30 px, com o filete vertical alguns pixels à direita do filete do Sobre. Decisão transferida pelo proprietário para a HV.10 e a HV.11 em 2026-12-20, sem mudar o ponto de quebra de 900 px nem hifenizar.
5. Links dos cases: seta de 20 px (glifo de cerca de 10 px na captura), sublinhado a 0,25em do texto; abaixo de 1100 px, com o alvo de 44 px, o espaço até o cargo seguinte conta a partir da caixa do link (cerca de 8 px a mais que no protótipo a 390 px).

## Pendências trazidas da 10.5D

Projetos e cases implementados na 10.5D e na rodada complementar 10.5D.R1, a partir das capturas homologadas de 1440, 768 e 390 (cartões fechados e abertos, tema claro e ampliação). Em 2026-12-20 o proprietário encerrou a 10.5D.H por transferência: as homologações visuais específicas seguem pendentes nas subetapas abaixo. Nada abaixo está aprovado.

### Homologação específica ainda não decidida

| Item | Situação | Subetapa sugerida |
|---|---|---|
| A2: dica de rolagem dos diagramas (ícone e texto, só quando há rolagem) | Implementado, não homologado (transferido da 10.5D.H) | HV.06, HV.12 e HV.13 |
| Dica nas telas ampliadas que transbordam (10.5D.R1, chave `img.scroll.hint.image`) | Implementado, não homologado | HV.06, HV.09, HV.12 e HV.13 |
| A3: "Reduzir imagem" junto ao ícone, com `aria-expanded` | Implementado, não homologado (transferido da 10.5D.H) | HV.06 e HV.13 |
| A4: "Recolher detalhes" ao final dos quatro cases | Implementado, não homologado (transferido da 10.5D.H) | HV.06 e HV.13 |
| A6: etiquetas com e sem ícone nos cases (desde a 10.5E.R1, todas com ícone genérico) | Implementado nos cases, não homologado (transferido da 10.5D.H); Competências na 10.5E (ver abaixo) | HV.06 (visual transferido da 10.5I.H) |
| Composição dos cartões e dos detalhes (grade dos pares, ícones, figuras, molduras) nos dois temas, idiomas e larguras | Implementado, não homologado (transferido da 10.5D.H) | HV.06, HV.08, HV.09, HV.10, HV.11 e HV.12 |
| A13: `caseGapCompact`, `casePaddingCompact` e `caseBlockGap`, medidos; `caseFigurePadding` e `chipPadding`, inferidos (`caseLimitPaddingX` retirado na HV.R2) | Implementado, não homologado | HV.02 |
| A7: altura animada dos cases (400 ms), ícone do cartão subindo 4 px com brilho, transição da borda, giro dos chevrons, revelação dos cases | Implementado, não homologado | HV.04 (transferido da 10.5H.H) |
| Larguras das figuras (900 px a principal de uma galeria, 820 px a única) e largura mínima do valor (619 px) abaixo da qual galeria e grupos viram coluna única | Inferidas, não homologadas | HV.10 e HV.11 |

### Refinamentos estéticos a avaliar

1. Ícones dos cartões: desenho próprio medido nas capturas de 1440; tons (texto suave a 60%, `accent`, `accent` a 75%, `borderStrong`) inferidos.
2. Fundo do cartão: gradiente diagonal de texto a 4% sobre a superfície, amostrado na captura; borda em `accent` a 55% no hover, no foco e aberto.
3. "Recolher detalhes" acrescenta uma linha de 48 px ao final do case aberto, ausente nos mockups (A4).
4. Texto interno dos diagramas SVG: carregados como `<img>`, usam as fontes do sistema, não as fontes do site.
5. Etiquetas de Kubernetes e Helm só com texto até a confirmação das regras de marca (seção 11 do `DESIGN.md`); o Analytics Assistant lista as tecnologias em frase, sem etiquetas. Superado na 10.5E.R1: todas as etiquetas têm ícone genérico (ver "Pendências trazidas da 10.5E.R1").
6. Até 760 px, o ícone do cartão fica ao lado do título (84 px); de 761 a 1100 px, acima do texto (104 px).

## Pendências trazidas da 10.5E

Competências técnicas implementadas na 10.5E a partir das capturas homologadas de 1440, 768 e 390 (e das capturas claras de página completa). Nada abaixo está aprovado.

### Homologação específica ainda não decidida

| Item | Situação | Subetapa sugerida |
|---|---|---|
| Ícones Lucide das categorias (`layers-2`, `network`, `code-xml`, `box`, `sun`), escolhidos pelo proprietário como equivalentes aos dos mockups; o de Automation repete o sol do botão de tema | Implementado, não homologado | HV.07 e HV.13 |
| A13: `skillRowPaddingY` (28 px, medido; cerca de 26 px abaixo das etiquetas na captura) | Implementado, não homologado | HV.02 |
| Nome da categoria a 1,125rem, peso 600, linha 1,3; etiquetas com preenchimento de 4 px 8 px; 12 px entre o texto e as etiquetas (cerca de 14 px na captura) | Medidos, não homologados | HV.02 |
| A6: etiquetas de Competências (desde a 10.5E.R1, todas com ícone genérico) | Implementado, não homologado | HV.07 (visual transferido da 10.5I.H) |
| Composição nos dois temas, idiomas e larguras | Implementado, não homologado | HV.07, HV.08, HV.09, HV.10, HV.11 e HV.12 |
| A7: revelação da introdução e de cada categoria | Implementado, não homologado | HV.04 (transferido da 10.5H.H) |

### Refinamentos estéticos a avaliar

1. As capturas de desktop são anteriores aos ícones de tecnologia (texto em todas as etiquetas); as da 10.3B mostram Kubernetes, Helm e Bash com ícone de marca. Desde a 10.5E.R1 todas as etiquetas têm ícone genérico do Lucide, o que difere das duas referências (ver abaixo).
2. Quebras de linha dos textos e do título diferem das capturas pela fonte (Hanken Grotesk no site, Inter no protótipo; A5).
3. Etiquetas dos cases a 0,75rem até 760 px, como em Competências (divergência da 10.5D corrigida no encerramento da 10.5E, por decisão do proprietário). A quebra das linhas das etiquetas nos cases e o espaçamento seguem pendentes para a HV.06 e a HV.07.

## Pendências trazidas da 10.5E.R1

Padronização dos ícones de tecnologia aprovada pelo proprietário em 2026-12-20: as 24 etiquetas (22 tecnologias) dos cases e de Competências têm ícone genérico do Lucide, sem logotipos de marca (`DESIGN.md`, seção 11). A pendência de marca de Kubernetes e Helm foi encerrada pela adoção de ícones genéricos; isso não é homologação visual. Nada abaixo está aprovado.

| Item | Situação | Subetapa sugerida |
|---|---|---|
| Os 22 ícones genéricos escolhidos (legibilidade a 14 px, adequação semântica, ausência de semelhança com logotipos) | Implementado, não homologado | HV.06, HV.07 e HV.13 |
| Traço de 1,5 px que não escala a 14 px (mais encorpado que o padrão do Lucide nessa medida), na cor do texto da etiqueta | Implementado, não homologado | HV.02 e HV.07 |
| A6: todas as etiquetas com ícone; nos cases, a etiqueta mais larga muda a quebra das linhas em relação às capturas | Implementado, não homologado | HV.06 e HV.07 (visual transferido da 10.5I.H) |
| Ícones de marca retirados (FastAPI, TypeScript e MCP) e diferença em relação às capturas da 10.3B | Implementado, não homologado | HV.06 e HV.07 |

## Pendências trazidas da 10.5F

Contato e rodapé implementados em 2026-12-21, sem homologação visual. Valores medidos nas capturas homologadas de 1440, 768 e 390 px (`layout.contact`, `layout.footer` e `space.component`).

| Item | Situação | Subetapa sugerida |
|---|---|---|
| Medidas novas: 28 px entre a frase e os botões; rodapé com 36 px na vertical e 20 px entre os itens; nota com até 572 px | Implementado, não homologado | HV.02 e HV.07 |
| 12 px entre os botões, como no hero, contra 14 px na captura | Divergência registrada | HV.02 e HV.07 |
| Triângulo ciano (174 x 107 px; 94 x 57 px até 760 px; opacidade 0,92 nos dois temas) | Implementado, não homologado | HV.07 e HV.08 |
| Faixa clara diagonal do Contato (base de 360 px), aproximação da captura | Implementado, não homologado | HV.07 e HV.08 |
| Filete do rodapé com degrau suave de 13 px, entre 72% e 78% do comprimento; ausente até 760 px | Implementado, não homologado | HV.07 |
| Direitos em uma linha a 768 px (a captura quebra em duas), por decisão do proprietário | Divergência aprovada, não homologada no resultado | HV.07 e HV.11 |
| Quebras de linha da frase e da nota com a Hanken Grotesk; em EN não há captura de desktop | Implementado, não homologado | HV.02 e HV.09 (visual transferido da 10.5I.H) |
| Revelação da frase e dos botões ao rolar | Implementado, não homologado | HV.13 (transferido da 10.5H.H) |

Limitação de navegação transferida para a HV.12 por decisão do proprietário (2026-12-21): na carga direta de `#contact` a 390 px, a troca da fonte de reserva pela definitiva encolhe a página depois do alinhamento e, com a ancoragem de rolagem do Chrome, ela às vezes para 87 px antes do fim. `overflow-anchor: none` na página inteira eliminou o efeito nas medições, mas foi recusado; a HV.12 busca uma solução localizada e sem regressões. O título fica à vista e Contato fica ativo. **Resolvida na 10.5I.5:** com a fonte de reserva ajustada, a página não encolhe mais; no Chrome, a 390 px, parou antes do fim em 3 de 40 cargas antes e em nenhuma de 40 depois. Falta conferir em celular real (V-01 em `PENDENCIAS.md`).

**Trazido da 10.5I.2 (2026-12-21), para a HV.06 e a HV.13:** anel de foco agora inteiro nos controles dos cases (antes cortado dos lados); quadro tracejado da seção aberta pelo menu com o teclado; pequena rolagem extra depois do Tab quando o controle ficaria cortado; o menu recolhido fecha quando o foco sai do header (teclado, leitor de tela ou clique em conteúdo que recebe foco; 10.5I.2.R1); molduras de diagrama nomeadas com o título do case; no resumo do case ("Ver detalhes"), o anel interno encosta na primeira letra (já era assim). Avaliação manual de leitor de tela, contraste forçado do sistema e zoom real do navegador: execução na 10.6, registro e homologação na HV.13. Verificado de forma automatizada, não homologado.

**Trazido da 10.5I.3 (2026-12-21), para a HV.12 e a HV.13:** troca de idioma no meio da leitura sem salto do trecho lido, no toque e com o teclado; troca de idioma durante a rolagem suave do menu, a conferir no Safari real do iOS e do macOS (o WebKit automatizado tem ancoragem de rolagem, que o Safari estável até o 26.5 não indica ter), e durante a rolagem do logo e do link do hero, sem a suspensão da ancoragem. Verificado de forma automatizada, não homologado.

**Correção obrigatória de acessibilidade, antes da homologação final (HV.15) e do deploy da 10.7** (decisão do proprietário, 2026-12-21). **Corrigido na 10.5G; homologado na HV.H.** Defeito anterior à 10.5F: com o texto a 200% (simulado pelo tamanho da fonte raiz), as ferramentas do header e os títulos `h2` transbordam a 390 e 320 px.

## Pendências trazidas da 10.5H.H

A 10.5H.H foi encerrada por transferência em 2026-12-21, por decisão do proprietário: nenhuma animação está homologada visualmente. A homologação acontece depois da implementação completa e da 10.6. Os itens estão nas tabelas deste documento, marcados "transferido da 10.5H.H"; valores em `docs/design/design-tokens.json` (`motion` e A7), limitações e medições em `docs/agent-memory/DECISIONS.md`.

Critérios do A7, a avaliar em movimento e não por capturas, nos dois temas:

| Critério | Subetapa |
|---|---|
| Entrada do hero: segmentos do K, divisor, nós e textos | HV.04 |
| Pipeline: ritmo do fluxo contínuo, dois ou três pulsos, brilho do núcleo, versões completa e compacta | HV.04 e HV.08 |
| Controle das animações no rodapé (HV.R1): lugar, texto e efeito sobre pipeline, cargo atual e grade | HV.04 e HV.13 |
| Grade do hero ao cursor: raio, afastamento, ciano, retorno e áreas paradas atrás do logo e do texto | HV.04, HV.08 e HV.13 |
| Transições entre as seções, linha do tempo, cases, Competências e Contato | HV.04 e HV.13 |
| Movimento reduzido: página completa e parada | HV.13 |
| Fluidez, bateria e aquecimento em aparelhos reais; Safari real; contornos do pipeline em tela real | 10.6, antes da HV.04 |

## Pendências trazidas da 10.5G

| Item | Situação | Subetapa sugerida |
|---|---|---|
| Texto a 200%: menu recolhido e hero empilhado também no desktop, número acima do título de seção em telas estreitas, header com medidas fixas | Implementado e testado, não homologado | HV.02, HV.03, HV.12 e HV.13 |
| Em telas muito estreitas com texto a 200%, "Competências" (medido a 320 px) e possivelmente outras palavras longas quebram no meio, sem hífen | Limitação registrada | HV.12 |
| Menu com rolagem interna quando é mais alto que a janela | Implementado e testado, não homologado | HV.03 e HV.12 |
| 10.5H.1: transições entre as seções (divisor, filetes, título e conteúdo; 14 px, 600 ms, 60 ms entre os que entram juntos). Capturas de página inteira sem rolar mostram seções ocultas: rolar antes ou usar movimento reduzido | Implementado, não homologado | HV.04 e HV.13 (transferido da 10.5H.H) |
| 10.5H.2: fluxo contínuo do pipeline (ritmo, dois ou três pulsos, brilho do núcleo) nas versões completa e compacta; o controle passou ao rodapé na HV.R1 | Implementado, não homologado | HV.04, HV.08 e HV.13 (transferido da 10.5H.H) |
| 10.5H.2: consumo do fluxo contínuo em aparelhos reais (bateria, aquecimento e fluidez); baseline em `DECISIONS.md` | Pendente | 10.5H.4 e 10.6 |
| 10.5H.3: grade do hero que reage ao cursor (raio de 120 px, afastamento de 6 px, intensidade do ciano, retorno e área parada atrás do logo e do texto), nos dois temas | Implementado, não homologado | HV.04, HV.08 e HV.13 (transferido da 10.5H.H) |
| 10.5H.3 e 10.5H.4: fluidez e consumo da grade em computadores e celulares reais; Safari em aparelho real. Medido no Chrome com placa de vídeo e testado em Firefox e WebKit automatizados | Pendente nos aparelhos | 10.6 |
| 10.5H.4: contornos finos dos nós do pipeline com falhas nos cantos na placa de vídeo em tela virtual (já na 10.5H.2): defeito do driver virtual do WSL2, não do site (`DECISIONS.md`, item 23); conferir em tela real | Causa identificada; tela real pendente | 10.6 e HV.04 (transferido da 10.5H.H) |
| Texto a 200% em Firefox e Safari: sem transbordar no Firefox e no WebKit automatizados (no WebKit, por simulação) | Verificado de forma automatizada; Safari real pendente | 10.6 e HV.12 |
| Novo texto do destaque de saúde no Sobre, uma linha mais curto em PT em parte das larguras | Texto aprovado; quebra não homologada | HV.05 e HV.09 |

## Pendências trazidas da 10.5I.4

Comparação do site com as 27 capturas do protótipo (fora do repositório), na mesma largura, tema, idioma e estado, em 2026-12-22. Nada abaixo está aprovado. Classes: **a** decisão posterior aprovada; **b** diferença legítima de fonte (as capturas usam Inter); **c** violação do design system, corrigida na rodada; **d** refinamento estético pendente.

### Altura das páginas e dos cases

| Estado | Captura | Site | Causas |
|---|---|---|---|
| 1440 PT, cases fechados | 5806 px | 5597 px | b (menos linhas em Sobre, Experiência e Projetos), a (textos da 10.5G, ícones nas etiquetas), d |
| 768 PT, cases fechados | 6677 px | 6491 px | as mesmas |
| 390 PT, cases fechados | 8575 px | 8236 px | as mesmas |
| 390 EN, cases fechados | 8261 px | 8059 px | as mesmas |
| Real Estate aberto, 1440 | cerca de 2996 px | 3077 px (3132 antes da correção) | a (A4, 48 px), c, d (texto dos cases) |
| Healthcare aberto, 1440 | cerca de 3284 px | 3368 px (3464 antes) | as mesmas |
| Healthcare aberto, 768 | cerca de 4973 px | 5341 px (5523 antes) | diagrama a 720 px com rolagem, contra ajustado à moldura; A4; dica do A2; etiquetas com ícone |
| Real Estate aberto, 390 | cerca de 4389 px | 4584 px (4802 antes) | A4, dica do A2, etiquetas com ícone, d |

### Corrigido na 10.5I.4 (classe c)

1. Listas dos cases em `body` (16 px, linha 1,65) contra `bodyCompact` (15 px, linha 1,60) do `DESIGN.md`, seção 3.2. Resultado a homologar na HV.02 e na HV.06.
2. Botão de ampliar com fundo transparente contra o token `zoomBg` do `DESIGN.md`, seção 2. Resultado a homologar na HV.06 e na HV.08.

### Mantido por decisão do proprietário (2026-12-22), a decidir ou confirmar na HV

1. Colunas das galerias, em que o site usa 619 px para todas. **Duas imagens** (Real Estate): `DESIGN.md` 5.2 e `design-tokens.json` concordam em uma coluna abaixo de 520 px; o site diverge dos dois, mas os 619 px já estavam registrados aqui como inferidos, a homologar (10.5D). **Três imagens** (Healthcare): o `DESIGN.md` diz 720 px e o JSON não traz esse valor; a 1024 px o site mostra três colunas em 645 px. A ampliação a 200% usa o mesmo limite de 619 px e precisa ser decidida junto. **Decisão:** limites atuais mantidos temporariamente; valor definitivo na HV.10 e na HV.11.
2. Diagrama entre 761 e cerca de 1130 px de janela: o `DESIGN.md` 5.2 prevê a largura mínima de 720 px "no mobile", mas o token `layout.case.diagramMinWidth` não restringe a largura de tela; o site a aplica sempre, com a dica do A2 quando não cabe; a captura de 768 mostra o diagrama inteiro, menor. **Decisão:** manter a largura mínima e a rolagem no tablet, pela legibilidade; confirmar na HV.06 e na HV.11.

### Inventário por subetapa

| Subetapa | Divergência | Classe |
|---|---|---|
| HV.02 | Quebras de linha e larguras de texto em todas as seções | b |
| HV.02 | Cargo no hero e na linha do tempo a 16 px, contra 17 a 18 px; introdução de Projetos a 16 px, contra 17 a 18 px | d |
| HV.02 | Parágrafos dos cases a 16 px, contra cerca de 15 px | d |
| HV.02 | Objetivos do Data Automation: lista em `bodyCompact` com limite de 74ch cerca de 6% mais estreito que o dos parágrafos, e rótulo cerca de 1 px fora do centro da primeira linha | d |
| HV.02 | 8 px entre itens de lista, contra cerca de 10 px; cerca de 4 px a mais entre rótulo e título; filete do número da seção cerca de 3 px mais baixo | d |
| HV.03 | Nenhum item ativo sobre o hero (nas capturas, "Sobre" ativo) | a |
| HV.03 | Links do painel do menu em `lead` (cerca de 18 px, próximo das capturas), enquanto o `DESIGN.md` 3.2 cita `bodyCompact` para navegação; exceção a confirmar | d |
| HV.03 | Ícones de menu, de fechar e de tema maiores ou mais encorpados | d |
| HV.04 | K do logo e pipeline cerca de 4 px mais baixos; espessura dos ícones e das conexões; ângulo da faixa diagonal; 12 px entre os botões, contra 14 px; ícone de download maior | d |
| HV.05 | Textos revisados na 10.5G | a |
| HV.05 | Nós vazados mais grossos, losangos menores e linha encostada nos nós; seta dos links maior; título e lista de "Em destaque" mais afastados; cerca de 32 px entre título e conteúdo até 900 px | d |
| HV.06 | "Projeto autoral", "Recolher detalhes", dicas de rolagem e "Reduzir imagem" | a |
| HV.06 | Todas as etiquetas com ícone genérico, com outra quebra de linhas | a |
| HV.06 | Botão de ampliar no alto da legenda (nas capturas, embaixo); mais espaço entre título e resumo do cartão; traço dos ícones dos cartões a 768 e 390 px | d |
| HV.07 | Etiquetas com ícone genérico em Competências | a |
| HV.07 | Desenho dos ícones `layers-2` e `sun`; ângulo da faixa no Contato | d |
| HV.08 | Tema claro com as mesmas divergências do escuro; conexões inativas do pipeline mais escuras (A1) | a e d |
| HV.09 | EN: mesmas causas do PT; quebras próprias do idioma | b |
| HV.11 | Direitos do rodapé em uma linha a 768 px | a |
| HV.12 | 320 e 390 px: as mesmas diferenças de fonte, botões e ícones | b e d |

A comparação da imagem ampliada a 390 px e do diagrama rolado usou outra imagem e outra posição de rolagem: vale para a composição, não para o alinhamento exato.

## Rodada HV.R (2026-12-22)

O proprietário aprovou a composição visual geral, ressalvados quatro ajustes. **Homologação visual definitiva da composição concedida em 2026-12-22**, com base nos PDFs revisados pelo proprietário e na validação dele das animações e do controle no rodapé. As subetapas HV.01 a HV.15 foram encerradas em seguida (HV.H).

| Subrodada | O que mudou | O que olhar | HV |
|---|---|---|---|
| HV.R1, animações | Botão de pausa fora do hero; controle no rodapé; pulsos mais grossos; halo contínuo no cargo atual | Com o Windows sem "Efeitos de animação", o site abre parado: usar "Ativar animações" no rodapé. Ritmo e brilho dos pulsos, suavidade do halo, lugar do controle | HV.04, HV.05, HV.07, HV.13 |
| HV.R2, conteúdo | Bloco "Limite" retirado do Data Automation, em PT e EN | Início do detalhe do case | HV.06, HV.09 |
| HV.R3, diagramas | Variante clara dos três diagramas de arquitetura, em PT e EN | Os três diagramas no tema claro, reduzidos e ampliados | HV.06, HV.08 |
| HV.R4, correções | T-04, T-05 e T-06 | Ampliar o Analytics Assistant entre 1010 e 1280 px; impressão | HV.06, HV.10, HV.13 |
