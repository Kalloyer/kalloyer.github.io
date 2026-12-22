# Inventário de pendências

Lista única do que falta até a publicação, consolidada na 10.5I.5 (2026-12-22). Os detalhes de medida e de comparação com as capturas continuam em [`HOMOLOGACAO_VISUAL_FINAL.md`](HOMOLOGACAO_VISUAL_FINAL.md); as decisões, em [`agent-memory/DECISIONS.md`](agent-memory/DECISIONS.md). Aqui ficam só as situações em aberto: ao resolver uma, registre a decisão, retire a linha e cite o identificador.

**Naturezas**, que não se misturam:
- **T, defeito técnico:** o site faz algo errado, com reprodução conhecida.
- **L, limitação:** comportamento conhecido e aceito, ou que depende de terceiros.
- **V, validação pendente:** funciona nos testes; falta conferir onde os testes não alcançam.
- **P, publicação:** necessário para publicar; depende de decisão do proprietário.
- **H, homologação:** implementado e testado; falta a aprovação visual do proprietário.
- **E, refinamento estético:** diferença sem regra violada; nada muda antes da HV correspondente.

**Prioridade:** alta (impede a publicação), média (afeta o uso de parte das pessoas ou uma etapa seguinte), baixa (pode ficar como está).

## Defeitos técnicos

| Id | Descrição | Evidência e impacto | Prioridade | Etapa | Critério de aceite | Dependências e decisões |
|---|---|---|---|---|---|---|
| T-03 | Link direto para um case (`#work-<slug>`) muda a página depois da primeira pintura | O case é aberto pelo arquivo da aplicação, que roda no fim do HTML. Chrome, CLS de 0,16 a 0,91, conforme largura e case; igual antes da 10.5I.5. A posição final está certa (80 px do topo). Afeta quem chega por um link compartilhado | Média | 10.5I.6 (proposta) | CLS abaixo de 0,1 nos quatro cases, a 390 e 1440 px, com e sem movimento reduzido e CPU 4x mais lenta; posição final e abertura sem JavaScript iguais | **Decisão:** abrir o case antes da pintura e, só na chegada pelo link, sem a animação de abertura. Protótipo: CLS 0 com movimento reduzido; com a animação, ainda até 0,53 em CPU lenta |

T-01 (salto na troca das fontes) e T-02 (salto do header na inicialização) foram corrigidos na 10.5I.5; o que resta deles é V-01. O deslocamento de cerca de 50 px do header, que seria reavaliado antes do deploy, era o T-02.

## Limitações

| Id | Descrição | Evidência e impacto | Prioridade | Etapa | Critério de aceite | Dependências e decisões |
|---|---|---|---|---|---|---|
| L-01 | A fonte de reserva ajustada depende das fontes do aparelho | Sem Arial, Liberation Sans nem Roboto acessível pelo nome, o texto salta como antes. O WebKit do Linux não acha o negrito pelo nome: 62 px a 390 e 11 px a 1440, contra 575 e 310 | Baixa | 10.6 | Medida registrada em cada sistema (V-01) | V-01 |
| L-02 | Texto a 200% em tela de 320 px: "Competências" e outras palavras longas quebram no meio, sem hífen | Medido na 10.5G; o texto continua legível e nada transborda | Baixa | HV.12 | Aceite ou nova regra de quebra | Decisão na HV.12 |
| L-03 | Diagramas com rolagem interna entre 761 e cerca de 1130 px | Largura mínima de 720 px mantida pela legibilidade, com dica de rolagem | Baixa | HV.06 e HV.11 | Confirmação do proprietário | Decisão de 2026-12-22, a confirmar |
| L-04 | Colunas das galerias a 619 px, contra 520 (duas imagens) e 720 px (três) do `DESIGN.md` | Mantido temporariamente; a ampliação a 200% usa o mesmo limite | Média | HV.10 e HV.11 | Um valor definitivo, igual no CSS, no JSON e no `DESIGN.md` | Decisão do proprietário |
| L-05 | Texto dentro dos diagramas SVG usa as fontes do sistema | São carregados como imagem; a aparência varia por sistema | Baixa | HV.06 | Aceite, ou nova versão dos arquivos | Novo arquivo exige novo SHA-256 e aprovação |
| L-06 | Rolagem suave do logo e do link do hero pode parar no meio, no WebKit automatizado, ao trocar o idioma durante a viagem | Suspensão da ancoragem só na navegação pelo menu, por decisão da 10.5I.3.R1 | Baixa | 10.6 e HV.12 | Sem interrupção no Safari real, ou aceite | V-02 |
| L-07 | Recarga completa de uma entrada antiga do histórico volta ao `?lang` que ela tinha | É um novo acesso, e o parâmetro da URL prevalece (A11) | Baixa | Nenhuma | Aceito na 10.5I.3.R1 | Nenhuma |
| L-08 | No Firefox, foco no destino oculto cujo fragmento já está na URL (REAL-2b) | Cenário inexistente no site; dispensado só no Firefox | Baixa | Nenhuma | Aceito em 2026-12-21; rever se surgir destino oculto | Nenhuma |
| L-09 | Contornos dos nós do pipeline com falhas na placa de vídeo do WSL2 | Causa no driver virtual, não no site | Baixa | 10.6 | Contornos íntegros em tela real | V-04 |
| L-10 | Com o header em falha e o arquivo da aplicação lento, a volta ao layout sem JavaScript espera esse arquivo | Só em falha dupla; a lista de links fica visível o tempo todo | Baixa | Nenhuma | Links acessíveis durante a espera (testado) | Nenhuma |
| L-12 | Caneta não aciona a grade do hero | A grade responde só a mouse; é decoração, sem perda de conteúdo | Baixa | 10.6 | Aceite, ou suporte pedido pelo proprietário | V-04 |
| L-11 | Override `css-what` 8.1.0 | Corrige advisories da cadeia do svgo | Baixa | A cada atualização do Astro | Remover quando a versão nativa for segura | Critério em `DECISIONS.md` |

## Validações pendentes

| Id | Descrição | Evidência e impacto | Prioridade | Etapa | Critério de aceite | Dependências e decisões |
|---|---|---|---|---|---|---|
| V-01 | Troca das fontes e header em Windows, macOS, Android e iOS reais | Medido só em Linux e em Windows simulado (fontes reais do Windows, navegador do Linux). Roboto e Menlo entraram na lista sem medição. Em Firefox e WebKit, CPU lenta e cache quente não são testados | Alta | 10.6 | CLS abaixo de 0,1 no Chrome e no Edge; sem salto visível em Safari e Firefox, no topo e nos links diretos, com cache frio | Aparelhos do proprietário; fator novo exige medição |
| V-02 | Safari real (macOS e iOS) | O WebKit automatizado não é o Safari: ancoragem de rolagem, texto a 200%, troca de idioma na rolagem e menu ainda não conferidos | Alta | 10.6 | Roteiro da 10.6 sem defeito novo | Aparelhos |
| V-03 | Leitor de tela, contraste forçado e zoom de 200% e 400% | Não coberto pelo axe nem pela medição de pixels | Alta | 10.6; registro na HV.13 | NVDA ou Narrador, TalkBack e VoiceOver percorrem a página; controles visíveis no contraste forçado; sem perda a 400% | Execução manual |
| V-04 | Celular, tablet e computador reais (A8) | Toque, celular deitado com o menu aberto, contornos do pipeline e telas de alta densidade | Alta | 10.6.H e 10.9.H | Roteiro da 10.6 aprovado | Aparelhos |
| V-05 | Consumo das animações: bateria, aquecimento e fluidez | Baseline só no computador de desenvolvimento | Média | 10.6 | Fluidez sem engasgo perceptível e sem aquecimento em uso contínuo | V-04 |
| V-06 | Pipeline ao trocar entre a versão completa e a compacta, e ao voltar da impressão | Registrado na 10.5H.2 para Firefox e Safari; sem conferência em navegador real | Baixa | 10.6 | Pulsos alinhados depois da troca de largura e da impressão | V-02 |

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

Prioridade alta em todas, porque são etapas obrigatórias do roadmap. Critério de aceite comum: aprovação explícita do proprietário, item a item, pelo ciclo de `HOMOLOGACAO_VISUAL_FINAL.md`; só ele decide. Nenhuma tem defeito conhecido.

| Id | O que homologar | Evidência e impacto | Etapa | Depende de |
|---|---|---|---|---|
| H-01 | Aceite técnico da validação integrada (A5, A6, A10 e A11) | Suítes nos três navegadores e relatórios da 10.5I; sem ele a 10.6 não começa | 10.5I.H | 10.5I.6 |
| H-02 | Identidade, logotipo e cores | Composição geral aprovada em 2026-12-21; falta o detalhe | HV.01 | 10.6 |
| H-03 | Tipografia e espaçamento: A5, A13 com a decisão dos 40 px, medidas das seções, listas dos cases em `bodyCompact` | Revalidado na 10.5I.4; as capturas usam Inter, e as quebras mudam | HV.02 | 10.6 |
| H-04 | Header: A9 (lista visível sem JavaScript), texto a 200%, menu com rolagem interna, header pronto na primeira pintura | Testado; muda a primeira impressão no celular | HV.03 | 10.6 |
| H-05 | Animações (A7): entrada do hero, fluxo do pipeline, pausa, grade ao cursor, transições entre seções, linha do tempo e cases; A1 | Validado por medição na 10.5H; só se avalia em movimento | HV.04, HV.08 e HV.13 | V-04 e V-05 |
| H-06 | Sobre e Experiência, com o texto do destaque de saúde e os links dos cases | Textos aprovados; quebras não | HV.05 | 10.6 |
| H-07 | Cases: A2, A3, A4, A6, composição, larguras das figuras, fundo do botão de ampliar, dica nas telas ampliadas | Testado; é a parte mais longa da página | HV.06, HV.12 e HV.13 | L-03 e L-04 |
| H-08 | Competências, Contato e rodapé: ícones genéricos, triângulo, faixa, filete, nota | Medido nas capturas; ícones diferem delas por decisão | HV.07 | 10.6 |
| H-09 | Tema claro e escuro, com A1 e `zoomBg` | Contraste medido; aparência não aprovada | HV.08 | 10.6 |
| H-10 | PT e EN: quebras de linha com a Hanken Grotesk | EN sem captura de desktop em parte das seções | HV.09 | 10.6 |
| H-11 | Desktop, tablet e celular, com o alinhamento das colunas de 901 a 1050 px (rótulo até 30 px mais largo na Experiência) | Sem transbordar em 22 larguras; composição não aprovada | HV.10, HV.11 e HV.12 | L-02, L-03, L-04 e V-04 |
| H-12 | Interações e acessibilidade: foco, menu, troca de idioma na leitura, movimento reduzido, nitidez dos ícones a 14 px | Testado com axe, teclado e medição de contraste | HV.13 | V-02 e V-03 |
| H-13 | Revisão integrada e homologação final | Última conferência antes de publicar | HV.14 e HV.15 | H-02 a H-12 |
| H-14 | Dispositivos físicos | Primeira conferência fora do computador de desenvolvimento | 10.6.H | H-01 |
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
