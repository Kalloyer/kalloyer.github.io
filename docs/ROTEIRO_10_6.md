# 10.6: validação local simplificada

Escopo redefinido pelo proprietário em 2026-12-22: portfólio pessoal estático, já submetido a validação técnica extensa. **Executada em 2026-12-22** sobre o commit `6937aef`, sem alteração de código. **Aceita pelo proprietário (10.6.H) em 2026-12-22**, com as limitações da seção 3.

## 1. O que foi feito

Chrome 160 do Windows 11, instância nova, sem janela e com perfil temporário (já removido), controlada de fora em `http://127.0.0.1:4177/`. Mobile pela emulação de tela e toque do próprio Chrome, a mesma do DevTools. Nas sete resoluções do `DESIGN.md` (320x720, 390x844, 430x932, 768x1024, 1024x768, 1440x900 e 1920x1080), nos dois temas e idiomas: 28 combinações.

| Verificação | Resultado |
|---|---|
| Menu: abrir, ir às cinco seções, fechar; título sob o header; item ativo | 140 de 140 |
| Tema e idioma: troca e persistência depois de recarregar | 28 de 28 |
| Quatro cases: abrir, recolher, foco de volta ao resumo | 28 de 28 |
| Ampliar e reduzir as nove imagens | 248 de 252: ver T-04 |
| Imagens carregadas e no idioma certo | 28 de 28 |
| Rolagem lateral da página, com cases fechados e abertos, e texto fora da tela | Nenhuma |
| Erros de console e de rede | Nenhum |
| Teclado: 41 controles a 1440 px e 37 a 390 px | Todos à vista ao receber foco; Enter, Espaço e Esc funcionam |
| Zoom de 200% e 400% (tela equivalente a 1280 px ampliada), dois temas | Sem perda; último link do menu alcançável |
| Animações: pipeline, pausa, grade ao cursor, revelação, rolagem | Funcionam; 16,7 ms por quadro, máximo de 17,0. Alinhado depois de trocar de versão e de imprimir |
| Movimento reduzido | Nenhuma animação ativa, nada oculto |
| Links | Âncoras íntegras; seis endereços do GitHub respondem; o LinkedIn recusa acesso automático (999): conferir com um clique |
| Currículos | PDF certo em cada idioma, duas páginas, legível |
| CLS com as fontes reais do Windows, 88 cargas | Topo e seções até 0,028; cases e figuras até 0,098: ver L-13 |
| Contraste forçado (emulado, claro e escuro) | Textos, bordas e foco visíveis: ver T-06 |
| Impressão | Todo o texto sai, mas parte fica coberta: ver T-05 |

As suítes não foram repetidas, porque o código não mudou: valem as da 10.5I.6 (532 testes no Chrome, 523 no Firefox, 524 no WebKit, axe A/AA).

## 2. Achados

Nenhum impede o uso. T-04, T-05 e T-06 foram corrigidos depois, na HV.R4; L-13 segue em monitoramento.

**Correção (HV.R1):** o teste de animação desta validação usou o Playwright, que ignora a preferência do sistema. No Windows do proprietário os efeitos de animação estão desligados, então o site abria parado: o teste provou que as animações funcionam, não que apareciam ali.

- **T-04:** na imagem do Analytics Assistant, entre cerca de 1012 e 1240 px de janela, "Ampliar imagem" muda de estado e não amplia.
- **T-05:** na impressão, o header e "Ir para o conteúdo principal" se repetem em toda página e cobrem texto; o pipeline não aparece.
- **T-06:** no contraste forçado claro, com o site no tema escuro, só a parte ciano do logo aparece; nos dois esquemas, o idioma ativo não se distingue pela aparência.
- **L-13:** `#fig-hc-lookup` a 390 px no Windows dá CLS de 0,098 em toda carga: dentro da meta, sem folga.

## 3. Dispensas do proprietário (2026-12-22) e limitações

| Dispensado | O que fica sem conferência |
|---|---|
| iPhone, Android, Mac e iPad reais | Safari real, toque com o dedo, recorte da câmera, barras do sistema, fontes de macOS, iOS e Android |
| Testes extensivos de bateria | Consumo e aquecimento em uso contínuo |
| Instalar navegadores | Edge e Firefox no Windows (o Firefox não foi encontrado na pasta padrão); Firefox só no Linux, automatizado |
| Preview na rede, hotspot e firewall | Nenhum aparelho abriu o site |
| Roteiro manual de 35 passos | Leitor de tela real, temas de contraste do Windows e zoom pelo menu do navegador: só emulados ou equivalentes |

Por isso **não se declara** homologação em plataforma não testada, conformidade manual integral de acessibilidade, nem homologação visual. A emulação de celular do Chrome não é o Safari nem um aparelho.

## 4. Parecer técnico

**Apto a seguir para a HV.** No Chrome do Windows e nas sete resoluções, o site funciona sem erro de console, transbordamento ou perda de função. Os três defeitos são localizados e podem entrar nas subrodadas de ajuste da HV; antes do deploy, precisam de correção ou aceite.
