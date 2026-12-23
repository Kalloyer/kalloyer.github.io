# IMAGE_INVENTORY.md: imagens dos cases

Inventário das nove imagens públicas autorizadas e dos assets finais adaptados, em PT-BR e EN-US; os diagramas têm ainda uma variante por tema. Os caminhos `assets/...` da coluna de originais pertencem ao showcase público e não existem neste repositório. Não repete textos alternativos nem legendas, que ficam no conteúdo bilíngue mantido fora deste repositório (chaves `img.*`).

Os assets ficam em `public/images/cases/<case>/`; o site ainda não está publicado. Nome: `<nome-original>.<idioma>.<formato>`, com idioma `pt-br` ou `en-us`; a variante clara dos diagramas acrescenta `.light` antes do formato (HV.R3).

## 1. Mapeamento: originais para assets finais

Origem de todos os originais: showcase público (`main` em `0031271`). O hash do blob e o tamanho foram conferidos contra o showcase. Os originais estão em inglês. Os PNG originais em inglês não foram alterados; não foram copiados para o projeto.

| # | Case | Original no showcase | Blob | Original | Natureza | Assets finais |
|---|---|---|---|---|---|---|
| 1 | Real Estate Data Platform | `assets/real-estate/architecture-conceptual.png` | `cccbbdb097fc` | PNG 2000x1617, 293 KB | Diagrama conceitual | `real-estate/architecture-conceptual.pt-br.svg`, `real-estate/architecture-conceptual.en-us.svg` |
| 2 | Real Estate Data Platform | `assets/real-estate/unit-dashboard-synthetic.png` | `d52f15887e47` | PNG 2560x1775, 314 KB | Demonstração sintética (tela reconstruída com dados fictícios) | `real-estate/unit-dashboard-synthetic.pt-br.webp`, `real-estate/unit-dashboard-synthetic.en-us.webp` |
| 3 | Real Estate Data Platform | `assets/real-estate/executive-data-app-synthetic.png` | `93c241952ead` | PNG 1800x1310, 281 KB | Demonstração sintética (tela reconstruída com dados fictícios) | `real-estate/executive-data-app-synthetic.pt-br.webp`, `real-estate/executive-data-app-synthetic.en-us.webp` |
| 4 | Healthcare Data Product | `assets/healthcare/architecture-conceptual.png` | `0e023932e072` | PNG 2000x1617, 338 KB | Diagrama conceitual | `healthcare/architecture-conceptual.pt-br.svg`, `healthcare/architecture-conceptual.en-us.svg` |
| 5 | Healthcare Data Product | `assets/healthcare/establishments-explorer-synthetic.png` | `b7558143e6bd` | PNG 1584x2202, 327 KB | Demonstração sintética (tela reconstruída com dados fictícios) | `healthcare/establishments-explorer-synthetic.pt-br.webp`, `healthcare/establishments-explorer-synthetic.en-us.webp` |
| 6 | Healthcare Data Product | `assets/healthcare/professionals-explorer-synthetic.png` | `a9c7829c27f6` | PNG 1584x1929, 246 KB | Demonstração sintética (tela reconstruída com dados fictícios) | `healthcare/professionals-explorer-synthetic.pt-br.webp`, `healthcare/professionals-explorer-synthetic.en-us.webp` |
| 7 | Healthcare Data Product | `assets/healthcare/professional-lookup-synthetic.png` | `3d71e4488e8d` | PNG 1390x1190, 213 KB | Demonstração sintética (tela reconstruída com dados fictícios) | `healthcare/professional-lookup-synthetic.pt-br.webp`, `healthcare/professional-lookup-synthetic.en-us.webp` |
| 8 | Analytics Assistant | `assets/analytics-assistant/chart-responses-mockup-conceptual.png` | `20dce0b87b6d` | PNG 1586x992, 836 KB | Mockup conceitual (interface e dados fictícios) | `analytics-assistant/chart-responses-mockup-conceptual.pt-br.webp`, `analytics-assistant/chart-responses-mockup-conceptual.en-us.webp` |
| 9 | Data Automation Architecture | `assets/automation/architecture-proposal.png` | `b28904e6db39` | PNG 2000x1225, 206 KB | Diagrama de proposta (não é implementação) | `data-automation/architecture-proposal.pt-br.svg`, `data-automation/architecture-proposal.en-us.svg` |

## 2. Assets finais

24 arquivos: 12 SVG (3 diagramas por 2 idiomas e 2 temas) e 12 WebP (6 telas por 2 idiomas). Todos os textos visíveis dependem do idioma, então nenhuma imagem é compartilhada entre os idiomas. Peso total: 1507 KB.

| Arquivo | Idioma | Formato | Dimensões (px) | Tamanho | SHA-256 |
|---|---|---|---|---|---|
| `real-estate/architecture-conceptual.pt-br.svg` | PT-BR | SVG vetorial | 1200x970 (viewBox) | 7 KB | `3c13306069b5fd76fccaa61ad0ea8f1f47b13884a56e6a4cbee941de9509b7f3` |
| `real-estate/architecture-conceptual.pt-br.light.svg` | PT-BR | SVG vetorial, tema claro | 1200x970 (viewBox) | 7 KB | `650f633bf9e8f2e68ca31231981b32a848da3172638c867a84ad1d597d072dfc` |
| `real-estate/architecture-conceptual.en-us.svg` | EN-US | SVG vetorial | 1200x970 (viewBox) | 7 KB | `1c6df62e4133966729c990692d61ccd8540f5962928d7732f6903c91d3cc9de5` |
| `real-estate/architecture-conceptual.en-us.light.svg` | EN-US | SVG vetorial, tema claro | 1200x970 (viewBox) | 7 KB | `0ab5c3a05f750f74c2452bce156f5af98740877c71796ef6f5dcf97f545d67c8` |
| `real-estate/unit-dashboard-synthetic.pt-br.webp` | PT-BR | WebP | 2560x1775 | 124 KB | `e4a38fed1bf56ccb0cccd35dba17f37cd15e1bd68b166e162d430ea320c90917` |
| `real-estate/unit-dashboard-synthetic.en-us.webp` | EN-US | WebP | 2560x1775 | 117 KB | `c31b968a5c73e779a7e534f67ae068939cce453efebc208207ffa00c6e548993` |
| `real-estate/executive-data-app-synthetic.pt-br.webp` | PT-BR | WebP | 1800x1310 | 137 KB | `95a992e28f6b7470f062be77d99fe5e84a8d98054b810a0af8685452e6dc066f` |
| `real-estate/executive-data-app-synthetic.en-us.webp` | EN-US | WebP | 1800x1310 | 126 KB | `04e6403502c9578968136075a56a999b4ab39cdedf4b3284d846acfb967b230a` |
| `healthcare/architecture-conceptual.pt-br.svg` | PT-BR | SVG vetorial | 1200x970 (viewBox) | 7 KB | `4a926137c28fc1b3530181f9043045270276f0eb8cf871d85f5ba836bf4bf83a` |
| `healthcare/architecture-conceptual.pt-br.light.svg` | PT-BR | SVG vetorial, tema claro | 1200x970 (viewBox) | 7 KB | `5a8c24d24d621c52870b05b427169fd82e4807e8d3b15a8992d1c5ac95436f91` |
| `healthcare/architecture-conceptual.en-us.svg` | EN-US | SVG vetorial | 1200x970 (viewBox) | 7 KB | `694b0a4f43ea5eaedc91d9fbf955a5b196ea982692fd4940e62d4e60c1c06393` |
| `healthcare/architecture-conceptual.en-us.light.svg` | EN-US | SVG vetorial, tema claro | 1200x970 (viewBox) | 7 KB | `58218f3d136965ad055edcaf62ec1b9b1997d3ed6fabd59070b18065ab7593fe` |
| `healthcare/establishments-explorer-synthetic.pt-br.webp` | PT-BR | WebP | 1584x2202 | 133 KB | `f4aa5c2cb3657b88184a579b3d973747955adcb96edda5a01f4e60220e5a824b` |
| `healthcare/establishments-explorer-synthetic.en-us.webp` | EN-US | WebP | 1584x2202 | 128 KB | `dac9fc5e0c62ee2a2acca6cb87483ee2d7fe9ed0ac8c2fbdaa0ab30c0ca3a291` |
| `healthcare/professionals-explorer-synthetic.pt-br.webp` | PT-BR | WebP | 1584x1929 | 111 KB | `9c4ccbf241d0f4933a6bad015011ba67dcc32fd328dd138d0eb5164c9c0bb6e2` |
| `healthcare/professionals-explorer-synthetic.en-us.webp` | EN-US | WebP | 1584x1929 | 105 KB | `ed1da79b7c2e30ea1db096f18e272bee030235fa4f0b256a2931fcc422165bb7` |
| `healthcare/professional-lookup-synthetic.pt-br.webp` | PT-BR | WebP | 1390x1190 | 78 KB | `b24fe3ed4b203194dd4a1a4872dc26bb208da2c983fce8e9a274f5608f41ecee` |
| `healthcare/professional-lookup-synthetic.en-us.webp` | EN-US | WebP | 1390x1190 | 74 KB | `58ca2fed0a6df4a94ecf9fbc7b35b756456ca27696300547fac7a86ed4afeb03` |
| `analytics-assistant/chart-responses-mockup-conceptual.pt-br.webp` | PT-BR | WebP | 1586x992 | 146 KB | `98b7aa3ed8a041407509b7900af755b9562004592ace658e783742f5c610b263` |
| `analytics-assistant/chart-responses-mockup-conceptual.en-us.webp` | EN-US | WebP | 1586x992 | 153 KB | `c0bc3ba293720839542ee385dbf3d9977ccecf484031d3756dea1a3f39a7975c` |
| `data-automation/architecture-proposal.pt-br.svg` | PT-BR | SVG vetorial | 1200x735 (viewBox) | 5 KB | `8fdbf577345190b8e1dd06926a656c37f57f517ff0ac9b0025286ca92d577e71` |
| `data-automation/architecture-proposal.pt-br.light.svg` | PT-BR | SVG vetorial, tema claro | 1200x735 (viewBox) | 5 KB | `4c585ea6918f230c3e7870669880cf8a22e3f65259670cc13deb66ebd802b5cb` |
| `data-automation/architecture-proposal.en-us.svg` | EN-US | SVG vetorial | 1200x735 (viewBox) | 5 KB | `d0d0d7143aaa54938efddc040a96d56b73b1a985ab0f0a5851328d4d405fa658` |
| `data-automation/architecture-proposal.en-us.light.svg` | EN-US | SVG vetorial, tema claro | 1200x735 (viewBox) | 5 KB | `395f43b394a8c3051170fa28e055d7c315832e320f1807092a2511bed172b11b` |

## 3. Adaptação aplicada

| Grupo | Tratamento | Justificativa |
|---|---|---|
| Diagramas de arquitetura (3 por idioma) | Redesenhados em SVG com os tokens do tema escuro (fundo, superfície, borda, texto, texto secundário e ciano), cartões com canto chanfrado de 14 px, numeração em fonte mono e destaque ciano nos nós de consumo e de consolidação. Mesma composição, mesma ordem de etapas e mesmos rótulos dos originais | Preservar o significado técnico e adotar a identidade Tech Geométrico em Ciano |
| Variante clara dos diagramas (3 por idioma; HV.R3, 2026-12-22) | Cópia do SVG escuro em que só as cores mudam, cada uma para o mesmo papel no tema claro: fundo `#F6F7F5`, superfície `#FFFFFF`, superfície de destaque `#EEF0ED`, borda `#D3D9D5`, texto `#0B0F14`, texto secundário e setas `#4A5663`, números e bordas de destaque `#005A9E`. A barra do topo continua no ciano `#00AAFC`, como a decoração da marca no tema claro | Acompanhar o tema com contraste adequado, sem mudar geometria, conexões, textos ou proporções; um teste compara os dois arquivos sem as cores |
| Demonstrações sintéticas e mockup (6 por idioma) | Sem mudança de composição, cor ou conteúdo: conversão do PNG para WebP, sem perdas quando isso reduz o arquivo a até metade do PNG, e com perdas (qualidade 92) nas duas telas restantes (Data App executivo e mockup do assistente) | Cada tela representa a aparência de um produto de terceiros com dados fictícios; recolori-las na identidade do site as faria passar por produto do autor ou por captura estilizada |
| Rótulo de natureza, moldura e adaptação ao tema | Não embutidos nos arquivos: ficam no componente da implementação, que usa o rótulo de tipo e a legenda do conteúdo bilíngue | Uma moldura em CSS vale para os dois temas e para os dois idiomas |

Detalhes da conversão e da compressão:

| Item | Resultado |
|---|---|
| Sem perdas (WebP) | 8 arquivos; PSNR 99 dB em relação ao PNG de origem (idêntico) |
| Com perdas, qualidade 92 (WebP) | 4 arquivos: Data App executivo (PSNR 35,6 dB em EN-US) e mockup do assistente (32,7 dB em EN-US); texto conferido a 100% sem perda de legibilidade |
| Texto nos SVG | Texto vivo, pilha `Hanken Grotesk`, `Helvetica Neue`, Arial, `Liberation Sans`; números em `JetBrains Mono` com alternativas. As fontes não são embutidas: como `<img>`, o SVG usa a fonte do sistema; inline na página, usa as fontes do site |
| Tamanho: originais (9 PNG, um idioma) | 3 054 KB (soma dos nove PNG) |
| Tamanho: finais por idioma | cerca de 748 KB (PT-BR) e 721 KB (EN-US) |
| Metadados | Nenhum EXIF, XMP ou perfil de cor nos WebP; os SVG não têm script, imagem embutida, `href` nem referência externa |

## 4. Origem e reprodução

| Grupo | Fonte de reprodução |
|---|---|
| SVG | O próprio SVG é a fonte editável. Os textos em inglês vêm dos diagramas publicados; os textos em português traduzem os mesmos rótulos, sem nomes de produtos de infraestrutura além dos já publicados |
| WebP EN-US | PNG do showcase público (blobs da seção 1) |
| WebP PT-BR | Reconstruções sintéticas em português do portfólio profissional, ainda não publicadas fora deste repositório. Os PNG têm as mesmas dimensões dos publicados. Hashes SHA-256 curtos dos PNG: `unit-dashboard-synthetic` `e81622a8c172`, `executive-data-app-synthetic` `18c5ffbb82e6`, `establishments-explorer-synthetic` `ac8fff452413`, `professionals-explorer-synthetic` `d7c83ecbc9ff`, `professional-lookup-synthetic` `facfac0d91a2`, `chart-responses-mockup-conceptual` `9bbf33eac4d2`. As fontes HTML não foram copiadas para este projeto |

Não há arquivos-fonte adicionais neste projeto: o necessário para reproduzir cada asset está no próprio asset ou nos repositórios de origem indicados.

## 5. Uso responsivo e temas (decisões homologadas na 10.2.Z; requisitos para a implementação)

| Asset | Requisito |
|---|---|
| SVG, 1200 px de largura | Texto mínimo de 19 px a 1200 px de largura. Na escala de um container de 1120 px: 17,7 px. A 768 px (container de cerca de 720 px): 11,4 px. A 375 px (cerca de 343 px): 5,4 px, ilegível. Homologado: rolagem horizontal só dentro do contêiner do próprio diagrama (`overflow-x: auto`, largura mínima de 720 px; a página não rola) e ampliação acessível no mobile; o texto alternativo continua sendo o equivalente textual |
| WebP, telas | Mantêm as cores e a composição originais (homologado: não recolorir). Informativas na visão geral e legíveis só ampliadas (por exemplo, o painel de 2560 px de largura a 343 px). Mostrar com ampliação acessível, sem lightbox modal, e dimensões declaradas para evitar deslocamento de layout |
| Tema escuro | Diagramas nativos. Telas escuras (4 de 6) e claras (unidade e mockup) devem ter a mesma moldura de borda, para as claras não parecerem vazamento de fundo |
| Tema claro | Diagramas na variante clara, com moldura no fundo do tema (HV.R3, pedido do proprietário em 2026-12-22; substitui os painéis escuros homologados na 10.2.Z). As telas conservam as cores e a moldura escura |
| Uma variante por idioma e, nos diagramas, por tema | Alternar por par de elementos com `lang` e visibilidade, como na arquitetura, seção 5.6; a imagem oculta com carregamento preguiçoso não é baixada. A imagem do idioma ativo é a prioritária (carregada quando o case abre) |

## 6. Limitações

- As telas conservam a aparência dos produtos que representam; não seguem a paleta do site, por decisão registrada na seção 3.
- Os textos dentro das telas (rótulos e avisos de "dados sintéticos") continuam em dois idiomas porque cada versão foi gerada de forma independente.
- Sem a fonte `Hanken Grotesk` instalada, a renderização dos SVG como imagem usa Arial ou `Liberation Sans`, de largura próxima; o desenho tem folga de largura nos cartões.
- Legibilidade em celular depende da rolagem horizontal descrita na seção 5.

## 7. Origem das telas ilustrativas (2026-12-22)

Seis telas, cada uma em PT-BR e EN-US (12 WebP), com dados, nomes e marcas fictícios. Nenhuma é captura de produto.

| Tela | Origem | Situação |
|---|---|---|
| Real Estate, painel da unidade | Reconstrução própria | Publicação autorizada (2026-12-23) |
| Real Estate, Data App executivo | Reconstrução própria | Publicação autorizada (2026-12-23) |
| Healthcare, explorador de estabelecimentos | Reconstrução própria | Publicação autorizada (2026-12-23) |
| Healthcare, explorador de profissionais | Reconstrução própria | Publicação autorizada (2026-12-23) |
| Healthcare, consulta de profissional | Reconstrução própria | Publicação autorizada (2026-12-23) |
| Analytics Assistant, mockup conceitual | Imagem-base criada pelo proprietário, confirmado por ele em 2026-12-22 | Publicação autorizada (2026-12-23) |

P-10 encerrada: em 2026-12-23, o proprietário confirmou expressamente que as seis telas estão autorizadas para publicação no GitHub, no showcase e no portfólio. A autorização cobre os 12 arquivos da seção 2, com os hashes registrados ali, já públicos em parte desde 2026-12-07.
