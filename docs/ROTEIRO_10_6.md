# Roteiro da 10.6: validação manual em aparelhos reais

Preparado na 10.5I.6 (2026-12-22). **Nada daqui foi executado.** Cobre V-01 a V-06 de [`PENDENCIAS.md`](PENDENCIAS.md) e confere, de passagem, L-01, L-05, L-06, L-09 e L-12. A 10.6 só começa com autorização do proprietário; o aceite é a 10.6.H. Este roteiro procura **defeitos**: gosto, medida e composição ficam para as HV.

## 1. Antes de começar

### Recursos necessários

A coluna "Disponível?" é do proprietário: nenhum aparelho é dado como certo. O que faltar fica **não executado**, e a pendência continua aberta.

| Id | Sistema e navegadores | Para quê | Prioridade | Disponível? |
|---|---|---|---|---|
| D1 | Windows real: Chrome, Edge e Firefox | V-01, V-03, V-04, V-05 | Essencial | A informar |
| D2 | iPhone: Safari | V-01 a V-05 | Essencial | A informar |
| D3 | Celular Android: Chrome; Firefox ou Samsung Internet, se houver | V-01, V-03 a V-05 | Essencial | A informar |
| D4 | Mac: Safari; Chrome e Firefox, se houver | V-01, V-02, V-05 (M3), V-06 | Essencial para todas elas | A informar |
| D5 | Tablet, iPad ou Android | V-04 | Essencial para V-04 | A informar |
| D6 | Um aparelho lento ou antigo de qualquer tipo | V-01, V-05 | Desejável | A informar |

- **Leitores de tela:** Narrador (já vem no Windows) ou NVDA (gratuito, mas é instalação: depende de autorização), TalkBack (Android) e VoiceOver (iOS e macOS), já incluídos.
- **Outros:** cronômetro, caneta (só se houver, para L-12) e impressora ou "salvar em PDF".
- Emulador, modo de celular do navegador e janela estreita **não substituem** aparelho.

### Como abrir o site nos aparelhos (decisão do proprietário)

O preview só atende o próprio computador (`127.0.0.1:4177`), e o site ainda não está publicado.

| Opção | Atende | Exige |
|---|---|---|
| A. Navegador do Windows no mesmo computador | D1 | Nada: `make preview` e `http://127.0.0.1:4177/` |
| B. Android por cabo, com o redirecionamento de portas do Chrome (`chrome://inspect`) | D3 e tablet Android, no Chrome | Depuração USB ligada no aparelho e, talvez, driver no Windows |
| C. Preview aberto na rede local | Todos na mesma rede | Escutar fora do `127.0.0.1` e liberar a porta no Windows e no firewall: **mudança de configuração, a autorizar**; desfazer ao final |
| D. Serviço de aparelhos remotos | D2 a D5 | Conta e envio do site a terceiro: **a autorizar**. Não serve para toque, bateria nem aquecimento |
| E. Conferir depois da publicação | Todos | Deixa a 10.6 para depois da 10.7: **contraria o roadmap** |

**Recomendação:** A e B primeiro; C só pelo tempo do teste, numa rede de confiança, para iPhone, iPad e Mac.

O servidor do preview confere o cache a cada carga, sem o prazo de 10 min do GitHub Pages, e está no próprio computador ou na rede local. Os tempos medidos nele não são os do site publicado; saltos e comportamento valem.

### Registro e evidências

Uma vez por aparelho: commit testado, data, sistema e versão, tamanho e escala da tela, forma de acesso (A a D). Depois, uma linha por passo: `passo | aparelho, sistema e versão | navegador e versão | passou, falhou ou não executado | observação`.
- **Falha:** repetir três vezes e anotar quantas ocorreu; vídeo da tela se houver movimento, captura se for estático; tema, idioma, orientação e endereço com o fragmento.
- As evidências ficam **fora do repositório**: podem mostrar notificações, contas e nomes de rede. Aqui entra só o resultado.
- Uma falha vira pendência T em `PENDENCIAS.md`, com o identificador do passo. Nada é corrigido durante a execução.

**Gravidade:** *impede* (perda de conteúdo, navegação ou função), *corrigir* (incômodo claro, com contorno), *avaliar* (aparência: vai para a HV).

## 2. Percurso básico (todos os aparelhos, cerca de 15 min cada)

| Passo | Fazer | Aceite |
|---|---|---|
| B1 | Abrir o início em aba anônima | Página completa, em PT e tema escuro; nada salta depois de aparecer |
| B2 | Percorrer a página inteira devagar e voltar ao topo | Tudo aparece ao rolar; nada cortado; sem rolagem lateral da página |
| B3 | Ir a cada item do menu e ao logo | O título para logo abaixo do header; o item certo fica marcado; o menu fecha |
| B4 | Abrir e fechar os quatro cases; usar "Recolher detalhes" | Abre e fecha com animação curta; ao recolher, o case continua à vista |
| B5 | Nos dois links de case da Experiência, tocar e depois voltar | O case abre sob o header; voltar retorna sem fechar nada |
| B6 | Ampliar uma tela e um diagrama; rolar dentro da moldura; reduzir | Só a moldura rola; a dica aparece quando há rolagem; "Reduzir imagem" funciona |
| B7 | Trocar para EN no meio de um case aberto; recarregar; voltar a PT | O trecho lido fica no lugar; textos, imagens e título no idioma; a escolha se mantém |
| B8 | Trocar para o tema claro, percorrer a página inteira nele e recarregar | Sem trecho ilegível; a barra do navegador acompanha onde o sistema permite; a escolha se mantém |
| B9 | Abrir o currículo em PT e em EN | O PDF abre ou baixa, no idioma certo e legível; voltar funciona |
| B10 | Abrir os links externos (cases e Contato) | Endereço certo |

## 3. Carregamento e estabilidade: V-01 e L-01 (D1 a D4, D6)

Abrir cada endereço numa **aba anônima nova** (cache frio) e recarregar uma vez (cache quente). Gravar a tela.

| Passo | Endereço | Aceite |
|---|---|---|
| C1 | `/` | Header com a mesma altura desde que aparece; nenhum texto muda de linha depois |
| C2 | `/#experience`, `/#skills`, `/#contact` | Para no título; em Contato, vai até o fim da página |
| C3 | `/#work-real-estate`, `/#work-healthcare`, `/#work-analytics-assistant`, `/#work-data-automation` | O case já aparece aberto, sem animação, logo abaixo do header |
| C4 | `/#fig-hc-lookup`, `/#fig-re-app` | O case abre e a figura fica à vista |
| C5 | Repetir C1 a C4 com internet lenta: a limitação de rede do navegador no computador; no celular, uma rede ruim real, se houver | Os mesmos; o header responde assim que aparece |
| C6 | Chrome e Edge do Windows, e Chrome do Android por cabo: painel Desempenho, cache desligado, `/`, `/#contact` e `/#work-healthcare` | CLS abaixo de 0,1; anotar os três valores |

**Fonte de reserva:** se houver salto visível de texto, anotar o sistema e quais linhas mudaram. Suspeitos já conhecidos: Roboto (Android) e Menlo (macOS e iOS), que entraram sem medição, e Arial no macOS e no iOS.

## 4. Safari: V-02 e L-06 (D2 e D4)

| Passo | Fazer | Aceite |
|---|---|---|
| S1 | Tocar num item do menu e, com a página ainda rolando, trocar o idioma (5 vezes) | Chega ao destino nas 5 |
| S2 | O mesmo pelo logo e pelo link "Ver projetos" | Anotar quantas param no meio (L-06: aceite ou correção) |
| S3 | Trocar o idioma parado, no meio de três seções | O trecho lido não sai do lugar |
| S4 | Percorrer a página com Tab no Mac (com "Tab destaca cada item" ligado) e com teclado no iPhone ou iPad, se houver | Foco sempre visível e nunca sob o header |
| S5 | Voltar e avançar entre dois cases; sair para um link externo e voltar | O case certo, sob o header; idioma e tema mantidos |
| S6 | Texto maior: `aA` a 200% no iPhone; Cmd e + no Mac | Nada cortado nem sobreposto |

## 5. Acessibilidade: V-03 (registro na HV.13)

| Passo | Onde | Fazer | Aceite |
|---|---|---|---|
| A1 | Narrador ou NVDA em D1; TalkBack em D3; VoiceOver em D2 (e D4, se houver) | Percorrer por títulos e por regiões | Um título principal; seções em ordem; navegação, conteúdo e rodapé identificados |
| A2 | Os mesmos | Menu: abrir, percorrer, fechar | Anuncia "Menu" e se está aberto; ao sair do header, fecha sem perder o lugar |
| A3 | Os mesmos | Trocar o idioma | A troca é anunciada; o conteúdo passa a ser lido com a voz do novo idioma |
| A4 | Os mesmos | Abrir um case, ampliar e reduzir uma imagem, recolher | Nome do case nos botões; estado aberto ou fechado; o foco volta ao lugar |
| A5 | Os mesmos | Ouvir a página do hero ao Contato | Nada decorativo é lido; nada é lido duas vezes nem no idioma inativo |
| A6 | D1, temas de contraste do Windows, um claro e um escuro | Percurso básico com o teclado | Texto, ícones, bordas, foco e item ativo visíveis |
| A7 | D1, zoom do navegador a 200% e 400% em janela de 1280 px | Percurso básico | Sem perda de conteúdo ou função; rolagem lateral só nas molduras |
| A8 | Todos, com movimento reduzido no sistema | Percurso básico | Tudo visível e parado; cases abrem sem animação |

## 6. Toque, telas e orientação: V-04 e L-05 (D2, D3 e D5; T7 em D1)

| Passo | Fazer | Aceite |
|---|---|---|
| T1 | Girar o aparelho no meio de um case aberto, com o menu aberto e com uma imagem ampliada | Nada some nem fica sobreposto; o menu cabe ou rola por dentro |
| T2 | Celular deitado, menu aberto | Os cinco links alcançáveis |
| T3 | Tocar em PT, EN, tema, menu, pausa e ampliar com o polegar | Acerta de primeira, sem ativar o vizinho |
| T4 | Arrastar diagramas para o lado; pinça para ampliar a página | A moldura rola sem prender a página; a pinça funciona |
| T5 | Contornos do pipeline, ícones pequenos e texto dentro dos diagramas, de perto | Traços íntegros (L-09) e texto legível (L-05) |
| T6 | Barra do navegador que some ao rolar; recorte da câmera; barra inferior do iPhone | Nada importante coberto |
| T7 | D1: escala da tela em 100%, 125% e 150%; estreitar a janela aos poucos, de tela cheia até o mínimo | Sem sobreposição nem corte em nenhuma largura; bordas e ícones nítidos |
| T8 | Caneta sobre o hero, se houver | Só anotar (L-12) |

## 7. Animações e consumo: V-05 (D1 a D4, D6)

| Passo | Fazer | Aceite |
|---|---|---|
| M1 | Hero por 1 min, no brilho normal | Fluxo contínuo, sem engasgo perceptível |
| M2 | Pausar e retomar o pipeline | Para e volta na hora |
| M3 | Em D1 e em D4 (tela de alta densidade), mouse sobre o hero por 30 s | A grade acompanha e volta ao repouso |
| M4 | Rolar rápido do topo ao fim e voltar | Sem quadros presos nem áreas em branco |
| M5 | Celular fora da tomada, com 50% ou mais de bateria e o bloqueio automático de tela desligado. Ficar 10 min no hero e anotar a bateria antes e depois. Repetir com a animação pausada | Diferença entre os dois de até 2 pontos; aparelho no máximo morno |
| M6 | Em D1: Gerenciador de Tarefas por 1 min no hero, com a animação pausada e com a aba escondida | Com a aba escondida, uso perto de zero; anotar os valores |

O limite de 2 pontos do M5 é proposta deste roteiro, a confirmar pelo proprietário: a leitura de bateria varia, e um resultado perto do limite pede repetição.

## 8. Pipeline ao mudar de versão e impressão: V-06 (D4; Firefox em D1)

| Passo | Fazer | Aceite |
|---|---|---|
| P1 | Estreitar a janela até abaixo de 760 px e alargar, 3 vezes | A versão certa aparece; os pulsos seguem as linhas |
| P2 | Imprimir ou salvar em PDF e cancelar | Prévia com todo o conteúdo dos blocos e sem áreas vazias; na volta, a animação continua alinhada |

## 9. Encerramento

- Cada pendência só fecha com todos os seus passos executados nos aparelhos obrigatórios dela. O que faltar exige **dispensa explícita** do proprietário, registrada com o motivo.

| Pendência | Passos | Aparelhos obrigatórios |
|---|---|---|
| V-01 | C1 a C6 | D1, D2, D3 e D4 |
| V-02 | S1 a S6 e B1 a B10 no Safari | D2 e D4 |
| V-03 | A1 a A8 | D1, D2 e D3 |
| V-04 | B1 a B10 e T1 a T7 (T8, se houver caneta) | D1, D2, D3 e D5 |
| V-05 | M1 a M6 | D1, D2, D3 e D4 (só M3) |
| V-06 | P1 e P2 | D4 e o Firefox de D1 |

- Critério para a 10.6.H: nenhuma falha *impede* em aberto; cada falha *corrigir* com decisão; o que não foi executado listado com o motivo.
- Desfazer o acesso pela rede local, se foi usado, e conferir com `make status`.
- Tempo estimado de execução: cerca de um dia para D1 a D5, sem contar o preparo do acesso.
