# Plano até a homologação definitiva

Escrito em 2026-12-22, depois do encerramento da HV.R (`9d393b4`). **O roteiro e as recomendações foram aprovados na mesma data; cada etapa ainda depende de autorização própria para começar.** As pendências, com critério de aceite, estão em [`PENDENCIAS.md`](PENDENCIAS.md); a política de segurança, em [`SEGURANCA_E_PUBLICACAO.md`](SEGURANCA_E_PUBLICACAO.md). Este é o roadmap consolidado das etapas restantes.

## Checklist

- [x] 10.4 a 10.5I: fundação, seções, animações e validação integrada
- [x] 10.6 e 10.6.H: validação local, com as dispensas registradas
- [x] HV.R: ajustes da homologação, com a composição visual definitiva aprovada
- [x] HV.H: HV.01 a HV.15 encerradas em 2026-12-22, com a composição atual
- [x] ED.1 a ED.3: showcase alinhado e publicado (`323f039`)
- [x] ED.4: refinamentos aprovados aplicados no LinkedIn e conferidos
- [x] ED-06 a ED-08: modelagem, Real Estate e Healthcare alinhados no site e no LinkedIn
- [x] ED-05: PDFs dos currículos regenerados e comparados
- [x] ED-09 no site: "execução dos pipelines com dbt e Orchest, em conjunto com o time"
- [x] ED-09 no showcase: publicado e conferido (`5348dd3`)
- [x] ED.H: rodada editorial aceita pelo proprietário em 2026-12-22
- [x] 10.7.1: licença, implementada e aceita pelo proprietário em 2026-12-22
- [ ] 10.7.2: segurança de conteúdo
- [ ] 10.7.3: metadados, página 404 e arquivo de avisos de terceiros (P-09)
- [ ] 10.7.4: integração contínua
- [ ] 10.7.5: workflow de deploy, sem publicar
- [ ] 10.7.6: auditoria final antes de publicar
- [ ] 10.7.7: publicação
- [ ] 10.7.H: aceite do site publicado
- [ ] 10.8: validação depois do deploy
- [ ] 10.9 e 10.9.H: homologação definitiva

## HV.H: encerramento da homologação visual

Concedido pelo proprietário em 2026-12-22 para HV.01 a HV.15, com a composição atual. L-02, L-03, L-04, A1, A13 e os refinamentos E-01 a E-08 ficam como estão. **Dispensado, e não testado:** aparelhos reais, Safari real, macOS, iOS, Android e Edge, leitor de tela, temas de contraste do Windows, bateria e aquecimento. L-13 segue em monitoramento; L-14 e L-15, como registradas. Visual congelado até nova autorização.

## ED: rodada editorial

Antes da publicação, porque o site aponta para o showcase e para o LinkedIn. O showcase é outro repositório, e o LinkedIn só muda pela mão ou com autorização do proprietário. **Currículos: só a redação do Healthcare e da modelagem, autorizada em 2026-12-22.**

**Situação em 2026-12-22:** ED.1 a ED.3 aplicadas; ED.4 com os refinamentos aprovados aplicados; ED-05 a ED-09 aplicadas. **ED.H concedida pelo proprietário na mesma data: rodada editorial encerrada.** A tabela traz o levantamento inicial.

| Id | Item | Situação conferida (só leitura) | Trabalho |
|---|---|---|---|
| ED.1 | Healthcare Data Product | O showcase diz "predominantly my development"; o site, "Project I developed" e "Projeto autoral" | Alinhar tipo e abertura ao site, mantendo a participação na coleta do CFM, na migração e na capacitação |
| ED.2 | Real Estate Data Platform | O showcase lista a modelagem em camadas como individual; o site, sob orientação do time. O site junta o compartilhado e o feito com a equipe num só grupo | Definir uma separação única (individual, orientada, compartilhada) e aplicá-la ao showcase; mudar o site só se a definição exigir |
| ED.3 | Analytics Assistant | O site já separa componentes individuais e integração coletiva; o showcase diz só que foram integrados | Explicitar no showcase |
| ED.4 | LinkedIn | Faltava o PDF do perfil | Comparar com o site e com os currículos e entregar as divergências; o proprietário edita |
| ED.5 | Currículos | Usam "responsável predominante" (PT) e "primary developer" (EN) no case de saúde, diferente do site | Alinhados em 2026-12-22 (ED-05), com autorização |

Ordem: diff proposto, aprovação, edição autorizada, conferência cruzada, ED.H.

**Critérios de aceite da ED:**
1. O showcase só muda nos arquivos e nas linhas do diff aprovado; imagens, tecnologias, entregas, arquitetura e contexto ficam iguais.
2. Nenhum fato acrescentado, retirado ou reatribuído além da separação aprovada; as contribuições coletivas continuam declaradas.
3. Tipo e autoria de cada case dizem o mesmo no site, no caso do showcase e na tabela do README dele.
4. Os links do site para os três cases continuam válidos, com os mesmos nomes de arquivo.
5. Nenhum nome de cliente, termo restrito ou dado pessoal.
6. LinkedIn comparado por inteiro com o site e os currículos, com as divergências entregues ao proprietário.
7. Currículos: só as frases autorizadas do Healthcare e da modelagem.
8. ED.H concedida pelo proprietário; commit e push do showcase com autorização própria.

## 10.7: publicação

| Subetapa | Escopo | Critério de aceite | Pendências |
|---|---|---|---|
| 10.7.1 Decisões e licença | Registrar as decisões abaixo; licença no README, no `THIRD_PARTY_NOTICES.md` e, se houver, em `LICENSE` | Todas registradas; código, textos, imagens e marca tratados em separado | P-06 |
| 10.7.2 Segurança de conteúdo | Trocar os cinco `style` do hero por regras de CSS; gerar a política e verificá-la no build | Zero violação nos três navegadores; build falha com hash errado; hero idêntico | P-02, depois P-01 |
| 10.7.3 Metadados | Canonical, `robots.txt`, `sitemap`, `404.html`, arquivo de texto com os avisos de terceiros (P-09); o `noindex` fica | Uma URL canônica; 404 nos dois idiomas e temas, com a mesma política | P-04 e P-09 |
| 10.7.4 Integração contínua | Workflow de validação, sem deploy: permissões só de leitura, actions fixadas por SHA; ajustar o teste que hoje proíbe workflows | `make validate` e os três navegadores verdes no GitHub; falha proposital barrada | P-05 |
| 10.7.5 Deploy | Workflow manual, só da `main`, com o ambiente `github-pages`, usando o mesmo build validado; plano de retorno | Ensaio sem publicar; retorno documentado | P-05 |
| 10.7.6 Auditoria final | Privacidade do diff **e do histórico inteiro a enviar**, assets, dependências, suítes, revisão independente | Nenhum achado aberto | Todas |
| 10.7.7 Publicação | Retirar o `noindex`, enviar a `main`, publicar | Página servida igual ao build aprovado | P-03, P-09 e P-10 |
| 10.7.H | O proprietário confere o site no endereço real | Aprovação explícita | H-15 |

**Ordem proposta (só a 10.7.1 foi autorizada e implementada, em 2026-12-22; o resto aguarda autorização):**
1. 10.7.1, 10.7.2 e 10.7.3 em commits locais, sem push. Na 10.7.2, primeiro os cinco `style` do hero, depois a política.
2. 10.7.4 e 10.7.5 escritas e conferidas localmente.
3. Auditoria integral do histórico (parte da 10.7.6), antecipada, porque a CI só roda no GitHub depois de um push.
4. Primeiro push, com autorização própria e ainda com `noindex`; não publica o site, porque o deploy é manual. CI verde.
5. Restante da 10.7.6; autorização de publicação; 10.7.7; 10.7.H.

**Textos da 404, aprovados pelo proprietário em 2026-12-22 (a implementar na 10.7.3):**

| | PT | EN |
|---|---|---|
| Título | Página não encontrada | Page not found |
| Texto | O endereço pode ter mudado ou não existir. | The address may have changed or may not exist. |
| Link | Voltar ao início | Back to home |

Três cuidados:
- **O repositório é público.** O primeiro push expõe todos os commits locais, mesmo sem deploy. A auditoria do histórico vem antes dele; se a 10.7.4 exigir push para testar a CI, essa parte da 10.7.6 é antecipada.
- **A lista de termos restritos é privada** e não vai para o GitHub. A varredura continua local, obrigatória antes de cada push.
- **Alertas novos do `npm audit` surgem sem mudança no projeto**, como os do `domutils`. Os de gravidade alta ou crítica bloqueiam o deploy.

## 10.8: validação depois do deploy

- Página, 404, `robots.txt`, `sitemap`, currículos, fontes e imagens respondem no endereço real; HTTPS forçado.
- A política servida é a do build, sem violação no console.
- Suítes de navegador contra o endereço público; CLS real, inclusive o L-13.
- Prévia de compartilhamento e links externos.
- Indexação solicitada e acompanhada, se o proprietário quiser.
- Correções em rodada própria e, se preciso, retorno à versão anterior.

## 10.9: homologação definitiva

Leitura final do proprietário no endereço real, no computador e, se quiser, no celular. Limitações aceitas, dispensas e critérios de manutenção (overrides, Astro) ficam registrados. Encerra com a 10.9.H.

## Decisões do proprietário

Aprovadas em 2026-12-22. HV.H e a rodada editorial já foram aplicadas; da 10.7, só a licença (10.7.1, aceita).

| # | Decisão | Aplicação |
|---|---|---|
| 1 | HV.01 a HV.15 encerradas com a composição atual | HV.H |
| 2 | Showcase, Healthcare: "Implementation — project I developed", com o contexto profissional e as contribuições coletivas preservados | ED.1 |
| 3 | Real Estate: contribuições individuais, sob orientação técnica e compartilhadas com o time | ED.2 |
| 4 | Analytics Assistant: componentes gráficos individuais, integração coletiva | ED.3 |
| 5 | Currículos preservados; a divergência no case de saúde se reavalia depois do LinkedIn (reavaliada e resolvida na ED-05) | ED.5 |
| 6 | MIT só para o código próprio; textos, imagens, currículos e identidade visual reservados; licenças de terceiros preservadas | 10.7.1 |
| 7 | Endereço definitivo: `https://kalloyer.github.io/` | 10.7.3 |
| 8 | Política gerada por integração própria pequena, sem dependência | 10.7.2 |
| 9 | Deploy manual, depois da validação completa | 10.7.5 |
| 10 | Vulnerabilidade alta ou crítica bloqueia o deploy | 10.7.4 e 10.7.5 |
| 11 | Auditoria integral do histórico antes de qualquer push do portfólio | 10.7.6, ou antes, se a CI exigir push |
| 12 | Escopo da 10.8 como descrito acima | 10.8 |

Os textos PT e EN da página 404 foram aprovados em 2026-12-22 (seção 10.7), ainda não implementados. A P-09 (arquivo de avisos de terceiros no site) foi aprovada na mesma data, para a 10.7.3. Em aberto: P-10 (direito de publicar cinco das seis telas ilustrativas), em `PENDENCIAS.md`.
