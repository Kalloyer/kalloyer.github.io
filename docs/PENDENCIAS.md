# Inventário de pendências

Lista única do que falta até a publicação, consolidada na 10.5I.5 e atualizada na 10.6 (2026-12-22). A validação local e as dispensas estão em [`ROTEIRO_10_6.md`](ROTEIRO_10_6.md); o percurso da homologação visual, em [`ROTEIRO_HV.md`](ROTEIRO_HV.md). Os detalhes de medida e de comparação com as capturas continuam em [`HOMOLOGACAO_VISUAL_FINAL.md`](HOMOLOGACAO_VISUAL_FINAL.md); as decisões, em [`agent-memory/DECISIONS.md`](agent-memory/DECISIONS.md). Aqui ficam só as situações em aberto: ao resolver uma, registre a decisão, retire a linha e cite o identificador.

**Naturezas**, que não se misturam:
- **T, defeito técnico:** o site faz algo errado, com reprodução conhecida.
- **L, limitação:** comportamento conhecido e aceito, ou que depende de terceiros.
- **V, validação pendente:** funciona nos testes; falta conferir onde os testes não alcançam.
- **P, publicação:** necessário para publicar; depende de decisão do proprietário.
- **H, homologação:** implementado e testado; falta a aprovação visual do proprietário.
- **E, refinamento estético:** diferença sem regra violada; nada muda antes da HV correspondente.

**Prioridade:** alta (impede a publicação), média (afeta o uso de parte das pessoas ou uma etapa seguinte), baixa (pode ficar como está).

## Defeitos técnicos

Nenhum em aberto. T-04 (ampliar sem efeito no Analytics Assistant), T-05 (impressão com texto coberto e hero incompleto) e T-06 (logo, idioma ativo e, no menu largo, seção ativa no contraste forçado) foram corrigidos na HV.R4, em 2026-12-22, com testes, e aprovados na homologação visual da mesma data.

T-01 (salto na troca das fontes) e T-02 (salto do header na inicialização) foram corrigidos na 10.5I.5; o que resta deles é V-01. O deslocamento de cerca de 50 px do header, que seria reavaliado antes do deploy, era o T-02. T-03 (link direto para um case mudava a página depois da pintura) foi corrigido na 10.5I.6.

## Limitações

| Id | Descrição | Evidência e impacto | Prioridade | Etapa | Critério de aceite | Dependências e decisões |
|---|---|---|---|---|---|---|
| L-01 | A fonte de reserva ajustada depende das fontes do aparelho | Sem Arial, Liberation Sans nem Roboto acessível pelo nome, o texto salta como antes. O WebKit do Linux não acha o negrito pelo nome: 62 px a 390 e 11 px a 1440, contra 575 e 310 | Baixa | Nenhuma | Medido no Windows real (10.6); os outros sistemas, dispensados | Nenhuma |
| L-02 | Texto a 200% em tela de 320 px: "Competências" e outras palavras longas quebram no meio, sem hífen | Medido na 10.5G; o texto continua legível e nada transborda | Baixa | HV.12 | Aceite ou nova regra de quebra | Decisão na HV.12 |
| L-03 | Diagramas com rolagem interna entre 761 e cerca de 1130 px | Largura mínima de 720 px mantida pela legibilidade, com dica de rolagem | Baixa | HV.06 e HV.11 | Confirmação do proprietário | Decisão de 2026-12-22, a confirmar |
| L-04 | Colunas das galerias a 619 px, contra 520 (duas imagens) e 720 px (três) do `DESIGN.md` | Mantido temporariamente; a ampliação a 200% das galerias usa o mesmo limite (a tela única do Analytics Assistant, 900 px desde a HV.R4) | Média | HV.10 e HV.11 | Um valor definitivo, igual no CSS, no JSON e no `DESIGN.md` | Decisão do proprietário |
| L-05 | Texto dentro dos diagramas SVG usa as fontes do sistema | São carregados como imagem; a aparência varia por sistema | Baixa | HV.06 | Aceite, ou nova versão dos arquivos | Novo arquivo exige novo SHA-256 e aprovação |
| L-06 | Rolagem suave do logo e do link do hero pode parar no meio, no WebKit automatizado, ao trocar o idioma durante a viagem | Suspensão da ancoragem só na navegação pelo menu, por decisão da 10.5I.3.R1 | Baixa | HV.12 | Aceite: Safari real dispensado | Decisão do proprietário |
| L-07 | Recarga completa de uma entrada antiga do histórico volta ao `?lang` que ela tinha | É um novo acesso, e o parâmetro da URL prevalece (A11) | Baixa | Nenhuma | Aceito na 10.5I.3.R1 | Nenhuma |
| L-08 | No Firefox, foco no destino oculto cujo fragmento já está na URL (REAL-2b) | Cenário inexistente no site; dispensado só no Firefox | Baixa | Nenhuma | Aceito em 2026-12-21; rever se surgir destino oculto | Nenhuma |
| L-09 | Contornos dos nós do pipeline com falhas na placa de vídeo do WSL2 | Causa no driver virtual, não no site | Baixa | HV.04 | Contornos íntegros na tela do proprietário | Nenhuma |
| L-10 | Com o header em falha e o arquivo da aplicação lento, a volta ao layout sem JavaScript espera esse arquivo | Só em falha dupla; a lista de links fica visível o tempo todo | Baixa | Nenhuma | Links acessíveis durante a espera (testado) | Nenhuma |
| L-12 | Caneta não aciona a grade do hero | A grade responde só a mouse; é decoração, sem perda de conteúdo | Baixa | HV.04 | Aceite, ou suporte pedido pelo proprietário | Nenhuma |
| L-13 | CLS sem folga em `#fig-hc-lookup` a 390 px, no Windows | 0,098 em 16 de 16 cargas (0,075 no Linux): os botões de ampliar surgem com a aplicação e empurram a legenda. Abaixo da meta de 0,1 | Baixa | HV.12 | Mantido em monitoramento por decisão do proprietário (HV.R4, 2026-12-22): voltar a ele se passar de 0,1 | Nenhuma |
| L-14 | WebKit: 1 px depois da troca de idioma | A 320 px com texto a 200%, na posição 3/6 do teste, ao trocar para EN, o WebKit automatizado reposiciona a página 1 px, uma vez, sem mudança de layout; igual na versão `a905afb` (9992 para 9991). O acúmulo de 1 px por ida e volta, no empate de meio pixel, era do site e foi corrigido | Baixa | Se o navegador mudar | Resíduo de até 1 px, sem repetição | **Aceito pelo proprietário (2026-12-22)**, só nesse cenário |
| L-15 | Override `domutils` 4.1.2 | Corrige cinco advisories da cadeia do svgo. O `css-select` 6 sozinho, sem o adaptador do svgo, não funciona com ele; o projeto não o usa assim | Baixa | A cada atualização do Astro | Remover quando a versão nativa for segura | Critério em `DECISIONS.md` |
| L-11 | Override `css-what` 8.1.0 | Corrige advisories da cadeia do svgo | Baixa | A cada atualização do Astro | Remover quando a versão nativa for segura | Critério em `DECISIONS.md` |

## Validações da 10.6

O proprietário dispensou em 2026-12-22 os aparelhos físicos, os testes extensivos de bateria, a instalação de navegadores e o acesso pela rede. **Dispensada não quer dizer testada**: o que falta segue como limitação conhecida.

| Id | Conferido na 10.6 | Dispensado, sem conferência |
|---|---|---|
| V-01, fontes e header | Chrome do Windows com as fontes reais: CLS até 0,028 no topo e nas seções e 0,098 nos cases | macOS, iOS, Android e Edge |
| V-02, Safari real | Nada: só o WebKit automatizado | Todo o Safari, inclusive o L-06 |
| V-03, acessibilidade manual | Teclado, zoom equivalente a 200% e 400%, contraste forçado emulado, movimento reduzido | Leitor de tela real e temas de contraste do Windows |
| V-04, aparelhos (A8) | Sete resoluções com toque emulado | Celular e tablet reais |
| V-05, consumo | Fluidez no Chrome do Windows: 16,7 ms por quadro | Bateria e aquecimento |
| V-06, troca de versão e impressão | Pipeline alinhado depois das duas, no Chrome | Firefox e Safari |

## Publicação

| Id | Descrição | Evidência e impacto | Prioridade | Etapa | Critério de aceite | Dependências e decisões |
|---|---|---|---|---|---|---|
| P-01 | Política de segurança de conteúdo (P5) | Estratégia e testes em [`SEGURANCA_E_PUBLICACAO.md`](SEGURANCA_E_PUBLICACAO.md); nada aplicado | Alta | 10.7 | Os critérios daquele documento | **Decisão:** gerador próprio ou recurso do Astro |
| P-02 | Cinco atributos `style` no hero | Violam `style-src 'self'`; sem eles a política fica sem exceção | Alta | 10.7, antes de P-01 | Entrada do hero idêntica, atrasos de 0,62 a 0,82 s | P-01 |
| P-03 | Retirar o `noindex` | Preservado até a publicação | Alta | 10.7 | Página indexável só no site publicado | Autorização de publicação |
| P-04 | Canonical, `robots.txt`, `sitemap` e página 404 | Ausentes. Sem 404 própria, vale a do GitHub Pages, sem idioma nem tema | Média | 10.7 | Ver `SEGURANCA_E_PUBLICACAO.md` | **Decisão:** endereço definitivo e textos PT e EN da 404 |
| P-05 | CI e workflow de deploy | Sem workflow no repositório; os testes o proíbem hoje | Alta | 10.7 | Publicação reproduzível a partir da `main`, com a validação antes | **Decisão** do proprietário |
| P-06 | Licença do código e do conteúdo | Todos os direitos reservados por enquanto | Média | Antes da 10.7 | Decisão registrada no README e em `THIRD_PARTY_NOTICES.md` | **Decisão** do proprietário |
| P-07 | Escopo da 10.8 | Etapa sem conteúdo definido | Baixa | Antes da 10.8 | Escopo registrado | **Decisão** do proprietário |

## Homologações pendentes

Prioridade alta em todas, porque são etapas obrigatórias do roadmap. A composição visual foi homologada em 2026-12-22; as linhas H-02 a H-12 ficam até a confirmação pedida em H-13. Critério de aceite comum: aprovação explícita do proprietário, item a item, pelo ciclo de `HOMOLOGACAO_VISUAL_FINAL.md`; só ele decide. Nenhuma tem defeito conhecido.

| Id | O que homologar | Evidência e impacto | Etapa | Depende de |
|---|---|---|---|---|
| H-01 | Aceite técnico da validação integrada (A5, A6, A10 e A11) | **Dado em 2026-12-22** (`DECISIONS.md`): aceite técnico, sem homologação visual nem validação manual ou em aparelhos | 10.5I.H | Nenhuma |
| H-02 | Identidade, logotipo e cores | Composição geral aprovada em 2026-12-21; falta o detalhe | HV.01 | 10.6 |
| H-03 | Tipografia e espaçamento: A5, A13 com a decisão dos 40 px, medidas das seções, listas dos cases em `bodyCompact` | Revalidado na 10.5I.4; as capturas usam Inter, e as quebras mudam | HV.02 | 10.6 |
| H-04 | Header: A9 (lista visível sem JavaScript), texto a 200%, menu com rolagem interna, header pronto na primeira pintura | Testado; muda a primeira impressão no celular | HV.03 | 10.6 |
| H-05 | Animações (A7): entrada do hero, fluxo do pipeline, pausa, grade ao cursor, transições entre seções, linha do tempo e cases; A1 | Validado por medição na 10.5H; só se avalia em movimento | HV.04, HV.08 e HV.13 | 10.6.H |
| H-06 | Sobre e Experiência, com o texto do destaque de saúde e os links dos cases | Textos aprovados; quebras não | HV.05 | 10.6 |
| H-07 | Cases: A2, A3, A4, A6, composição, larguras das figuras, fundo do botão de ampliar, dica nas telas ampliadas | Testado; é a parte mais longa da página | HV.06, HV.12 e HV.13 | L-03 e L-04 |
| H-08 | Competências, Contato e rodapé: ícones genéricos, triângulo, faixa, filete, nota | Medido nas capturas; ícones diferem delas por decisão | HV.07 | 10.6 |
| H-09 | Tema claro e escuro, com A1 e `zoomBg` | Contraste medido; aparência não aprovada | HV.08 | 10.6 |
| H-10 | PT e EN: quebras de linha com a Hanken Grotesk | EN sem captura de desktop em parte das seções | HV.09 | 10.6 |
| H-11 | Desktop, tablet e celular, com o alinhamento das colunas de 901 a 1050 px (rótulo até 30 px mais largo na Experiência) | Sem transbordar em 22 larguras; composição não aprovada | HV.10, HV.11 e HV.12 | L-02, L-03, L-04 e V-04 |
| H-12 | Interações e acessibilidade: foco, menu, troca de idioma na leitura, movimento reduzido, nitidez dos ícones a 14 px | Testado com axe, teclado e medição de contraste | HV.13 | V-02 e V-03 |
| H-13 | Revisão integrada e homologação final | **Composição visual definitiva aprovada em 2026-12-22** (`DECISIONS.md`). Falta só confirmar se ela encerra H-02 a H-12 como estão, com L-02, L-03, L-04 e os refinamentos E | HV.14 e HV.15 | Confirmação do proprietário |
| H-14 | Aceite da 10.6 simplificada | Parecer em `ROTEIRO_10_6.md`; aparelhos físicos dispensados | 10.6.H | **Dado em 2026-12-22**, com as limitações reportadas |
| H-15 | Publicação e, depois dela, o site publicado | Confirmam no endereço real o que foi aprovado aqui | 10.7.H e 10.9.H | H-13 e P-01 a P-06 |

## Refinamentos estéticos

Prioridade baixa em todos; dependem da 10.6 e da decisão do proprietário na etapa indicada. Critério de aceite: manter como está, ou mudar com token e documentação em dia. O impacto é só de aparência; a comparação completa está em `HOMOLOGACAO_VISUAL_FINAL.md`.

| Id | Descrição | Evidência | Etapa |
|---|---|---|---|
| E-01 | Cargo, introdução de Projetos e parágrafos dos cases; espaço entre itens de lista; filete do número da seção; lista de objetivos do Data Automation | 1 a 3 px de diferença das capturas; lista cerca de 6% mais estreita que os parágrafos | HV.02 |
| E-02 | Header: desfoque, sombra do painel, espaço entre itens, tamanho dos ícones; links do painel em `lead` | O `DESIGN.md` 3.2 cita `bodyCompact` para navegação: exceção a confirmar; navegação cerca de 17 px mais estreita | HV.03 |
| E-03 | Hero e pipeline: altura do K e do pipeline, raios e ícones dos nós, máscara, faixa diagonal, espessura da rota ativa, padding dos botões, largura da descrição | 4 a 8 px na altura; 12 px entre os botões, contra 14 | HV.04 |
| E-04 | Indicador de foco dos contêineres: traço de 1 px e cantos do filete de cima | Visível e testado; aparência discreta | HV.04 e HV.13 |
| E-05 | Linha do tempo: nós, losangos, halo, setas dos links; espaço entre título e conteúdo até 900 px | Traços mais grossos que nas capturas; 32 px, contra cerca de 30 | HV.05 |
| E-06 | Cases: posição do botão de ampliar, espaço entre título e resumo, traço e tons dos ícones, fundo do cartão, altura de "Recolher detalhes" | Botão no alto da legenda, e não embaixo; 48 px a mais no case aberto (A4) | HV.06 |
| E-07 | Competências e Contato: desenho de `layers-2` e `sun`, ângulo da faixa, espaço entre os botões, quebra das etiquetas | Ícones escolhidos como equivalentes; 12 px, contra 14 | HV.07 |
| E-08 | Ao fechar um case, o par de cartões volta a duas colunas antes do fim da animação de altura | Registrado na 10.5D, sem decisão; mudança de lugar perceptível no fechamento | HV.04 e HV.06 |
