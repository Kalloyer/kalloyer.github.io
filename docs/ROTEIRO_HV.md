# Roteiro da homologação visual (HV.01 a HV.15)

Para o proprietário percorrer o site no computador, enviar capturas e dizer o que quer mudar. **Encerrado em 2026-12-22 (HV.H):** o proprietário manteve a composição atual em todas as perguntas marcadas com "decidir". Fica como registro. O detalhe de cada item, com medidas, está em [`HOMOLOGACAO_VISUAL_FINAL.md`](HOMOLOGACAO_VISUAL_FINAL.md); a lista única, em [`PENDENCIAS.md`](PENDENCIAS.md).

## Como fazer

1. Abrir `http://127.0.0.1:4177/` no Chrome do Windows, com zoom de 100%.
2. Para celular e tablet: F12, depois Ctrl+Shift+M, e digitar a largura. Recarregar depois de mudar.
3. Fazer as passagens abaixo na ordem. As animações se avaliam em movimento, não por captura.
4. Para cada ajuste, mandar a captura e uma linha: **`seção | largura | tema | idioma | o que mudar`**. Basta "como está" para aprovar um bloco.
5. As capturas ficam fora do repositório. Depois, os pedidos viram uma lista numerada e subrodadas, a aprovar antes da implementação.

As perguntas marcadas com **decidir** precisam de resposta; o resto é livre.

## Passagem 1: seções, em 1440 px, tema escuro, PT

| Seção | Olhar | Decidir | HV |
|---|---|---|---|
| Página inteira | Logo, cores, ritmo entre seções, tamanhos de texto, alinhamentos | Textos corridos a 16 px (cargo, introdução de Projetos, parágrafos dos cases) ou como nas capturas; o espaço de 40 px entre texto e pipeline (A13) | HV.01, HV.02 |
| Header | Altura, espaço entre itens, item ativo ao rolar, ícone de tema | Nenhum item ativo sobre o hero: manter? | HV.03 |
| Hero | Tamanho do K, nome, quebras da descrição, botões, pipeline | Altura do K e do pipeline; 12 px entre os botões | HV.04 |
| Sobre | Quebra da primeira frase, quatro parágrafos, destaques | Nenhuma | HV.05 |
| Experiência | Linha do tempo, nós, listas, os dois links para cases | Traço dos nós e tamanho das setas | HV.05 |
| Projetos, cartões fechados | Ícones, títulos, resumo, bordas chanfradas | Espaço entre título e resumo; fundo do cartão | HV.06 |
| Projetos, os quatro cases abertos | Blocos, listas, diagramas, telas, etiquetas, "Recolher detalhes" | Posição do botão de ampliar; "Recolher detalhes" ao final (A4) | HV.06 |
| Competências | Cinco categorias, ícones, etiquetas | Ícones genéricos em todas as etiquetas (A6); o sol de Automation, igual ao do tema | HV.07 |
| Contato e rodapé | Frase, botões, triângulo ciano, faixa diagonal, filete, nota | Nenhuma | HV.07 |

## Passagem 2: comportamento, em 1440 px

| Comportamento | Fazer | Decidir | HV |
|---|---|---|---|
| Entrada | Recarregar no topo: K, divisor, nós, textos | Ritmo e ordem (A7) | HV.04 |
| Pipeline | Se abrir parado, "Ativar animações" no rodapé (o Windows pode estar com os efeitos desligados); olhar por 1 min | Velocidade, quantidade de pulsos, brilho; lugar do controle no rodapé | HV.04 |
| Grade ao cursor | Mover o mouse pelo hero | Alcance e intensidade do ciano | HV.04, HV.13 |
| Rolagem | Descer devagar até o fim | Surgimento das seções e halo contínuo do cargo atual | HV.04, HV.13 |
| Cases | Abrir e fechar; passar o mouse | Velocidade; ao fechar, o par volta a duas colunas antes do fim da animação (E-08) | HV.04, HV.06 |
| Imagens | Ampliar e reduzir; Esc | "Reduzir imagem" (A3) | HV.06, HV.13 |
| Menu e links | Ir a cada seção; abrir `/#work-healthcare` | Nenhuma | HV.03, HV.13 |
| Teclado | Tab pela página inteira | Aparência do foco, inclusive o tracejado das seções | HV.13 |

## Passagem 3: tema claro, em 1440 px

Repetir a passagem 1 olhando só cor e contraste, inclusive a variante clara dos três diagramas (HV.R3). **Decidir:** tom das conexões inativas do pipeline, hoje mais fortes que a rota ativa (A1); fundo do botão de ampliar; triângulo e faixa do Contato. HV.08.

## Passagem 4: inglês, em 1440 e 390 px

Quebras do hero, dos títulos, das etiquetas e dos botões. HV.09.

## Passagem 5: larguras

| Largura | Olhar | Decidir | HV |
|---|---|---|---|
| 1920 | Conteúdo centrado, sobras laterais | Nenhuma | HV.10 |
| 1280 e 1024 | Hero, colunas das seções, cases abertos | Galerias: passar a uma coluna em qual largura (L-04) | HV.10, HV.11 |
| 768 | Menu recolhido, ícone do cartão acima do texto, rodapé | Diagramas com rolagem interna, para o texto ficar legível, ou inteiros e menores (L-03) | HV.11 |
| 430 e 390 | Menu, hero empilhado, cases, dica de rolagem, imagens ampliadas | Dicas "Role para os lados" (A2) | HV.12 |
| 320 | Nada espremido; títulos longos | "Competências" quebra com o texto a 200% (L-02) | HV.12 |

A emulação serve para composição e tamanhos. Aparelho real foi dispensado, e o resultado da HV vale para o que foi visto.

## Passagem 6: fechamento

- **HV.14:** página inteira de uma vez, nos dois temas, a 1440 e 390 px, depois de decididas as anteriores.
- **HV.15:** a mesma leitura depois dos ajustes, com as suítes repetidas. Só ela libera a 10.7.
