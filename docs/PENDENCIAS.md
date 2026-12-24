# Inventário de pendências

Lista única do que falta até a publicação, consolidada na 10.5I.5 e atualizada na 10.6 (2026-12-22). A validação local e as dispensas estão em [`ROTEIRO_10_6.md`](ROTEIRO_10_6.md); o percurso da homologação visual, em [`ROTEIRO_HV.md`](ROTEIRO_HV.md). Os detalhes de medida e de comparação com as capturas continuam em [`HOMOLOGACAO_VISUAL_FINAL.md`](HOMOLOGACAO_VISUAL_FINAL.md); as decisões, em [`agent-memory/DECISIONS.md`](agent-memory/DECISIONS.md). Aqui ficam só as situações em aberto: ao resolver uma, registre a decisão, retire a linha e cite o identificador.

**Naturezas**, que não se misturam:
- **T, defeito técnico:** o site faz algo errado, com reprodução conhecida.
- **L, limitação:** comportamento conhecido e aceito, ou que depende de terceiros.
- **V, validação pendente:** funciona nos testes; falta conferir onde os testes não alcançam.
- **ED, editorial:** alinhamento de conteúdo entre o site, o showcase, o LinkedIn e os currículos, em rodada própria antes da publicação.
- **P, publicação:** necessário para publicar; depende de decisão do proprietário.
- **H, homologação:** falta a aprovação do proprietário.
- **E, refinamento estético:** diferença sem regra violada; aceita como está desde a HV.H.

**Prioridade:** alta (impede a publicação), média (afeta o uso de parte das pessoas ou uma etapa seguinte), baixa (pode ficar como está).

## Defeitos técnicos

Nenhum em aberto. T-04 (ampliar sem efeito no Analytics Assistant), T-05 (impressão com texto coberto e hero incompleto) e T-06 (logo, idioma ativo e, no menu largo, seção ativa no contraste forçado) foram corrigidos na HV.R4, em 2026-12-22, com testes, e aprovados na homologação visual da mesma data.

T-01 (salto na troca das fontes) e T-02 (salto do header na inicialização) foram corrigidos na 10.5I.5; o que resta deles é V-01. O deslocamento de cerca de 50 px do header, que seria reavaliado antes do deploy, era o T-02. T-03 (link direto para um case mudava a página depois da pintura) foi corrigido na 10.5I.6.

## Limitações

| Id | Descrição | Evidência e impacto | Prioridade | Etapa | Critério de aceite | Dependências e decisões |
|---|---|---|---|---|---|---|
| L-01 | A fonte de reserva ajustada depende das fontes do aparelho | Sem Arial, Liberation Sans nem Roboto acessível pelo nome, o texto salta como antes. O WebKit do Linux não acha o negrito pelo nome: 62 px a 390 e 11 px a 1440, contra 575 e 310 | Baixa | Nenhuma | Medido no Windows real (10.6); os outros sistemas, dispensados | Nenhuma |
| L-02 | Texto a 200% em tela de 320 px: "Competências" e outras palavras longas quebram no meio, sem hífen | Medido na 10.5G; o texto continua legível e nada transborda | Baixa | Encerrada | **Aceito como está (HV.H, 2026-12-22)** | Nenhuma |
| L-03 | Diagramas com rolagem interna entre 761 e cerca de 1130 px | Largura mínima de 720 px mantida pela legibilidade, com dica de rolagem | Baixa | Encerrada | **Aceito como está (HV.H, 2026-12-22)** | Nenhuma |
| L-04 | Colunas das galerias a 619 px, contra 520 (duas imagens) e 720 px (três) previstos antes no `DESIGN.md` | Os 619 px são o limite atual, registrado no `DESIGN.md` e no JSON; a ampliação a 200% das galerias usa o mesmo limite (a tela única do Analytics Assistant, 900 px) | Média | Encerrada | **Aceito como está (HV.H, 2026-12-22)** | Nenhuma |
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
| L-19 | Menu reaberto e janela alargada além de 860 px antes do fim da navegação anterior | O foco do link vai para a seção. Exige navegar pelo menu recolhido, reabri-lo e alargar a janela antes de o navegador entregar o `hashchange`, um intervalo de milissegundos. Anterior à 10.7.2; identificado na leitura do código, na revisão independente, sem reprodução em navegador. O menu não se fecha sobre a pessoa, porque nessa largura não há painel | Baixa | Nenhuma | Rever se o header mudar ou se houver relato | **Limitação conhecida, registrada a pedido do proprietário (2026-12-23)** |
| L-20 | Tab logo depois de um link do menu, no WebKit com a máquina lenta | O WebKit às vezes termina a rolagem no destino do link, e não no do foco; o site então a completa, e o controle fica inteiro na tela, perto da borda de baixo (0,97 da altura, e não 0,53). O teste "A10 com rolagem suave" tomava isso por rolagem interrompida e reprovava às vezes. Reprovou o ensaio de 2026-12-24 | Alta | Antes de repetir o ensaio | O teste acusa a interrupção de verdade, e não essa diferença do navegador | **Corrigida em 2026-12-24**, só no teste; prova em `DECISIONS.md` |
| L-21 | Header pintado por um quadro no layout de recuperação, no Chrome até 860 px, com a máquina ocupada | Um lampejo na abertura da página: o header aparece mais alto e encolhe. O teste "o header já nasce pronto" o acusa às vezes; reprovou o segundo ensaio, em 2026-12-24 | Alta | Antes de repetir o ensaio | Altura final em todo quadro e nenhum controle inoperante à vista, com o teste estável sob carga (critério aprovado em 2026-12-24) | **Corrigida em 2026-12-24** com uma espera curta (`data-header-wait`), aprovada pelo proprietário. Limitação aceita: se o script do header demorar mais de 300 ms depois do CSS, o salto ainda pode ocorrer. Provas em `DECISIONS.md` |

## Validações da 10.6

O proprietário dispensou em 2026-12-22 os aparelhos físicos, os testes extensivos de bateria, a instalação de navegadores e o acesso pela rede. **Dispensada não quer dizer testada**: o que falta segue como limitação conhecida.

| Id | Conferido na 10.6 | Dispensado, sem conferência |
|---|---|---|
| V-01, fontes e header | Chrome do Windows com as fontes reais: CLS até 0,028 no topo e nas seções e 0,098 nos cases | macOS, iOS, Android e Edge |
| V-02, Safari real | Nada: só o WebKit automatizado | Todo o Safari, inclusive o L-06 e a política de segurança (10.7.2) |
| V-03, acessibilidade manual | Teclado, zoom equivalente a 200% e 400%, contraste forçado emulado, movimento reduzido | Leitor de tela real, inclusive na correção do foco do menu (L-16), e temas de contraste do Windows |
| V-04, aparelhos (A8) | Sete resoluções com toque emulado | Celular e tablet reais |
| V-05, consumo | Fluidez no Chrome do Windows: 16,7 ms por quadro | Bateria e aquecimento |
| V-06, troca de versão e impressão | Pipeline alinhado depois das duas, no Chrome | Firefox e Safari |

## Editoriais

Rodada editorial encerrada em 2026-12-22 (**ED.H**): ED-01 a ED-09 resolvidas, salvo a ED-04e, no site, no showcase (`323f039` e `5348dd3`), no LinkedIn e nos currículos, com autorização e conferência; decisões em `agent-memory/DECISIONS.md`. LinkedIn e currículos só mudam com autorização do proprietário.

| Id | Descrição | Prioridade | Etapa | Critério de aceite |
|---|---|---|---|---|
| ED-04e | Site na seção Em destaque | Baixa | Depois do deploy (10.8) | Link para `https://kalloyer.github.io/` |

## Publicação

| Id | Descrição | Evidência e impacto | Prioridade | Etapa | Critério de aceite | Dependências e decisões |
|---|---|---|---|---|---|---|
| P-03 | Retirar o `noindex` | Preservado nas duas páginas até a publicação | Alta | 10.7.7 | Sai só da página principal; na 404, fica | Autorização de publicação |
| P-05 | CI e workflow de deploy | CI implementada na 10.7.4 e aceita como implementação local em 2026-12-23. No GitHub, os dois jobs passaram no primeiro push, em 2026-12-23, com o hash homologado. A falha proposital foi dispensada pelo proprietário em 2026-12-24; o ensaio reprovado mostrou, com uma falha real, que a validação bloqueia a publicação. Workflow de publicação implementado na 10.7.5 e aceito como implementação local na mesma data; **o ensaio de 2026-12-24 foi reprovado pela L-20**, já corrigida, e a repetição, na mesma data, pela L-21, também corrigida; **um terceiro ensaio está autorizado**; antes de publicar, as configurações do ambiente `github-pages` em `PUBLICACAO.md` | Alta | 10.7 | Publicação reproduzível a partir da `main`, com a validação antes | Aprovado em 2026-12-22: deploy manual, depois da validação completa; qualquer vulnerabilidade do `npm audit` reprova a validação e bloqueia o deploy |
| P-07 | Escopo da 10.8 | Proposta em `PLANO_PUBLICACAO.md`, aprovada em 2026-12-22 | Baixa | Antes da 10.8 | Escopo registrado | Nenhuma |
| P-08 | Auditoria do que cada push acrescenta (a integral foi feita antes do primeiro) | O repositório é público: o push expõe todos os commits locais, mesmo sem deploy | Alta | Antes de cada push | Nenhum dado pessoal, termo restrito ou material privado em nenhum commit a enviar | Executada em 2026-12-23 até `0c163a5`, sem achado desse tipo; e nas mudanças de documentação do encerramento. Commit posterior exige auditoria do que acrescenta |

P-01 (política de segurança de conteúdo) e P-02 (atributos `style` do hero) resolvidas na 10.7.2, aceita pelo proprietário em 2026-12-23. Seguem não testados com a política o Safari real (V-02, a conferir na H-15) e o leitor de tela real (V-03).

P-04 (canonical, `robots.txt`, `sitemap` e página 404) e P-09 (avisos de licença de terceiros) resolvidas na 10.7.3, aceita pelo proprietário em 2026-12-23, com a aparência da 404 nos dois idiomas e temas. O comportamento no GitHub Pages real só se confere depois da publicação (10.8). Limitação mantida: num endereço inexistente com `?lang`, a volta ao início usa a preferência salva, e não o parâmetro.

P-11 (acelerar o `make validate`) resolvida em 2026-12-23: scripts aprovados pelo proprietário e aplicados, com os mesmos testes (`agent-memory/DECISIONS.md`).

P-10 (direito de publicar as telas ilustrativas) encerrada em 2026-12-23: o proprietário confirmou expressamente que as seis imagens demonstrativas dos projetos estão autorizadas para publicação no GitHub, no showcase e no portfólio. O bloqueio de push por esse motivo deixa de existir; a auditoria do histórico (P-08) e a autorização própria de cada push continuam obrigatórias.

L-16 e L-18 resolvidas na rodada 10.7.2.R2 (2026-12-23), com causa demonstrada (`agent-memory/DECISIONS.md`). A L-16 era um defeito do site, anterior à política: o menu reaberto logo depois de navegar podia fechar sozinho. A L-18 era do teste: contava como animação a transição de cor dos links na carga.

L-17 (falha intermitente no teste da grade do hero, WebKit sob carga) resolvida em 2026-12-22, na rodada complementar da 10.7.2: causa demonstrada e espera do teste corrigida, sem mudar o site (`agent-memory/DECISIONS.md`).

P-06 (licença) resolvida em 2026-12-22: MIT só para o código próprio, com o escopo do `LICENSE`, aceita pelo proprietário (`agent-memory/DECISIONS.md`).

## Homologações

**HV.01 a HV.15 encerradas pelo proprietário em 2026-12-22 (HV.H)**, com a composição atual, inclusive A1, A5, A7, A9 e A13; com isso saem as linhas H-01 a H-14. O encerramento não declara testado o que foi dispensado: ver "Validações da 10.6". Critério de aceite da que resta: aprovação explícita do proprietário.

| Id | O que homologar | Evidência e impacto | Etapa | Depende de |
|---|---|---|---|---|
| H-15 | Publicação e, depois dela, o site publicado | Confirmam no endereço real o que foi aprovado aqui | 10.7.H e 10.9.H | P-03, P-05 e P-08 |

## Refinamentos estéticos

**Aceitos como estão na HV.H (2026-12-22): nenhum será alterado.** A tabela fica como registro das diferenças conhecidas; a comparação completa está em `HOMOLOGACAO_VISUAL_FINAL.md`.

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
