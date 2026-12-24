# Plano até a homologação definitiva

Escrito em 2026-12-22, depois do encerramento da HV.R (`9d393b4`). **Concluído em 2026-12-24, com a 10.9.H; fica como registro.** Manutenção no [`README.md`](../README.md#manutenção). As pendências, com critério de aceite, estão em [`PENDENCIAS.md`](PENDENCIAS.md); a política de segurança, em [`SEGURANCA_E_PUBLICACAO.md`](SEGURANCA_E_PUBLICACAO.md). Este é o roadmap consolidado das etapas restantes.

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
- [x] 10.7.2: segurança de conteúdo, com as rodadas complementares da L-17 e da L-16 (10.7.2.R2), aceita pelo proprietário em 2026-12-23
- [x] P-10: publicação das seis telas ilustrativas autorizada pelo proprietário em 2026-12-23
- [x] 10.7.3: metadados, página 404 e arquivo de avisos de terceiros (P-09), aceita pelo proprietário em 2026-12-23
- [x] 10.7.4, implementação local: workflow de validação e validação mais rápida, homologados pelo proprietário e encerrados em 2026-12-23
- [x] 10.7.4, no GitHub (P-05): CI verde nos três navegadores, com o hash homologado, em 2026-12-23 (`6b32c63`)
- [x] 10.7.4, no GitHub (P-05): falha proposital **dispensada** pelo proprietário em 2026-12-24, com base nas evidências locais. O ensaio reprovado do mesmo dia demonstrou o bloqueio por falha na validação
- [x] 10.7.5, implementação local: workflow de publicação manual, homologado pelo proprietário e encerrado em 2026-12-23
- [x] 10.7.5, no GitHub (P-05): ensaio completo sem publicar, **aprovado em 2026-12-24** (`1914dd7`), na terceira execução. **Primeira execução reprovada em 2026-12-24**, por um teste no WebKit (L-20); nada foi publicado. Teste corrigido na mesma data. **Segunda execução também reprovada**, por um defeito do header no Chrome (L-21), corrigido na mesma data
- [x] 10.7.6: auditoria final, com parecer GO COM LIMITAÇÕES para o primeiro push, homologada pelo proprietário em 2026-12-23, com as limitações aceitas
- [x] Primeiro push da `main`, autorizado e conferido em 2026-12-23: 30 commits, sem force, site fora do ar
- [x] P-05 encerrada pelo proprietário em 2026-12-24; ensaio sobre o commit final da 10.7.7 dispensado
- [x] 10.7.7, preparação local: `noindex` retirado só da principal
- [x] 10.7.7, hash homologado e ambiente `github-pages` protegido em 2026-12-24
- [x] 10.7.7, publicação: `4dbf6e7` no ar em 2026-12-24, aprovada pelo proprietário no GitHub, com "Verificar" aprovado
- [x] 10.7.H: site publicado homologado pelo proprietário em 2026-12-24
- [x] 10.8, site: conferido no ar em 2026-12-24, no Chrome do Windows, sem repetir as suítes, por decisão do proprietário
- [x] 10.8, LinkedIn: portfólio em primeiro na seção Em destaque (ED-04e), conferido em 2026-12-24
- [x] 10.8: homologada pelo proprietário em 2026-12-24
- [x] 10.9 e 10.9.H: homologação definitiva concedida em 2026-12-24. **Projeto encerrado**

## HV.H: encerramento da homologação visual

Concedido pelo proprietário em 2026-12-22 para HV.01 a HV.15, com a composição atual. L-02, L-03, L-04, A1, A13 e os refinamentos E-01 a E-08 ficam como estão. **Dispensado, e não testado:** aparelhos reais, Safari real, macOS, iOS, Android e Edge, leitor de tela, temas de contraste do Windows, bateria e aquecimento. L-13 segue em monitoramento; L-14 e L-15, como registradas. Visual congelado até nova autorização.

## ED: rodada editorial

**Encerrada em 2026-12-22, com a ED.H concedida pelo proprietário.** Alinhou site, showcase, LinkedIn e currículos quanto ao tipo e à autoria de cada case:

| Id | Item | Resultado |
|---|---|---|
| ED.1 | Healthcare Data Product | Projeto desenvolvido pelo autor, em contexto profissional; validação da coleta do CFM, migração e capacitação como contribuições coletivas |
| ED.2 | Real Estate Data Platform | Três grupos: individual, sob orientação técnica e compartilhado com o time |
| ED.3 | Analytics Assistant | Componentes gráficos individuais; integração coletiva |
| ED.4 | LinkedIn | Comparado com o site e os currículos, e alinhado |
| ED.5 | Currículos | Só as frases autorizadas do Healthcare e da modelagem |

Os links do site dependem dos nomes dos arquivos dos cases no showcase, que é outro repositório. Ele, o LinkedIn e os currículos só mudam com autorização do proprietário. Decisões em `agent-memory/DECISIONS.md`.

## 10.7: publicação

| Subetapa | Escopo | Critério de aceite | Pendências |
|---|---|---|---|
| 10.7.1 Decisões e licença | Registrar as decisões abaixo; licença no README, no `THIRD_PARTY_NOTICES.md` e, se houver, em `LICENSE` | Todas registradas; código, textos, imagens e marca tratados em separado | P-06 |
| 10.7.2 Segurança de conteúdo | Trocar os cinco `style` do hero por regras de CSS; gerar a política e verificá-la no build | Zero violação nos três navegadores; build falha com hash errado; hero idêntico | P-02, depois P-01 |
| 10.7.3 Metadados | Canonical, `robots.txt`, `sitemap`, `404.html`, arquivo de texto com os avisos de terceiros (P-09); o `noindex` fica | Uma URL canônica; 404 nos dois idiomas e temas, com a mesma política | P-04 e P-09 |
| 10.7.4 Integração contínua | Workflow de validação, sem deploy: permissões só de leitura, actions fixadas por SHA; ajustar o teste que hoje proíbe workflows | `make validate` e os três navegadores verdes no GitHub; falha proposital barrada (dispensada em 2026-12-24) | P-05 |
| 10.7.5 Deploy | Workflow manual, só da `main`, com o ambiente `github-pages`, usando o mesmo build validado; plano de retorno | Ensaio sem publicar; retorno documentado | P-05 |
| 10.7.6 Auditoria final | Privacidade do diff **e do histórico inteiro a enviar**, assets, dependências, suítes, revisão independente | Nenhum achado aberto | Todas |
| 10.7.7 Publicação | Retirar o `noindex`, enviar a `main`, publicar | Página servida igual ao build aprovado | P-03 e P-09 |
| 10.7.H | O proprietário confere o site no endereço real | Aprovação explícita | H-15 |

**Ordem (10.7.1 a 10.7.5 aceitas, a 10.7.4 e a 10.7.5 como implementação local):**
1. 10.7.1, 10.7.2 e 10.7.3 em commits locais, sem push. Na 10.7.2, primeiro os cinco `style` do hero, depois a política.
2. 10.7.4 e 10.7.5 escritas e conferidas localmente.
3. Auditoria integral do histórico (parte da 10.7.6), antecipada, porque a CI só roda no GitHub depois de um push.
4. Primeiro push, com autorização própria e ainda com `noindex`, só depois de homologada a 10.7.6 (decisão de 2026-12-23); não publica o site, porque o deploy é manual. CI verde e ensaio do deploy, separados da autorização de publicar.
5. Autorização de publicação; 10.7.7; 10.7.H.

**Textos da 404, aprovados pelo proprietário em 2026-12-22 e aplicados na 10.7.3:**

| | PT | EN |
|---|---|---|
| Título | Página não encontrada | Page not found |
| Texto | O endereço pode ter mudado ou não existir. | The address may have changed or may not exist. |
| Link | Voltar ao início | Back to home |

Três cuidados:
- **O repositório é público.** O primeiro push expõe todos os commits locais, mesmo sem deploy. A auditoria do histórico vem antes dele; se a 10.7.4 exigir push para testar a CI, essa parte da 10.7.6 é antecipada.
- **A lista de termos restritos é privada** e não vai para o GitHub. A varredura continua local, obrigatória antes de cada push.
- **Alertas novos do `npm audit` surgem sem mudança no projeto**, como os do `domutils`. Qualquer um, de qualquer gravidade, reprova a validação e bloqueia o deploy; exceção só com autorização.

### Plano detalhado da 10.7.3 (aprovado, implementado e aceito em 2026-12-23)

**Fora do escopo:** retirar o `noindex` (10.7.7), workflows (10.7.4 e 10.7.5), dependências, currículos, imagens e a aparência da página principal.

| Parte | O que fazer | Arquivos |
|---|---|---|
| A. Canonical | `<link rel="canonical">` para `https://kalloyer.github.io/`, sem `?lang`, só na página principal; igual ao `og:url` | `src/pages/index.astro` |
| B. `robots.txt` e `sitemap.xml` | Estáticos, sem dependência. O primeiro permite tudo, para que o `noindex` possa ser lido, e aponta o segundo, que tem uma só URL, sem data | `public/` |
| C. Página 404 | Textos aprovados, nos dois idiomas e temas, com logo, título, texto e link para `/`. Caminhos absolutos, porque o GitHub Pages a serve em qualquer endereço. Mantém o `noindex` depois da publicação; sem canonical e fora do `sitemap`. A política entra sozinha no build | `src/pages/404.astro`, `src/i18n/*/404.json` |
| D. Avisos de terceiros (P-09) | Texto puro, em `/third-party-notices.txt`: Lucide (ISC), Feather (MIT) e Tailwind (MIT), com copyright e licença completos, e a indicação dos `OFL.txt` das fontes | `src/pages/third-party-notices.txt.ts` (gerado no build, e não um arquivo fixo em `public/`, para nunca diferir dos pacotes), `THIRD_PARTY_NOTICES.md` |
| E. Servidor de teste | Responder com a `404.html` e o status 404, como o GitHub Pages, e servir `.xml` | `tests/helpers/serve-dist.mjs` |

**Cuidados já identificados:**
- O script do `<head>` só troca o título para o inglês quando há um `#site-header` com `data-title-en`. A 404 precisa de um header mínimo com esse atributo; sem isso, o título ficaria em português. Assim o script, e o hash dele, não mudam.
- Com uma segunda página, o Astro pode dividir o CSS em outros arquivos. A página principal precisa continuar igual, conferida por comparação de geometria e pixels.
- O texto dos avisos é comparado, em teste, com o `LICENSE` dos pacotes instalados, para acusar a atualização de um deles.

**Testes e critérios de aceite:**
1. Uma só URL canônica, igual ao `og:url` e à do `sitemap`; `robots.txt` aponta para um arquivo existente; `noindex` presente nas duas páginas.
2. Endereço inexistente, também com subpastas, devolve a 404 com status 404, estilos, fontes e logo carregados.
3. 404 em PT e EN, temas escuro e claro, sem JavaScript, de 320 a 1440 px, com texto a 200%, contraste forçado e teclado; auditoria do axe sem achados; zero violação da política nos três navegadores.
4. Avisos acessíveis no build e iguais às licenças dos pacotes; todo ícone do Feather usado no site está coberto.
5. Página principal idêntica à da 10.7.2, em geometria e pixels, nos três navegadores, fora o canonical.
6. Cada teste novo provado contra o defeito que deve acusar; `make validate` e `make validate-browsers` completos; revisão independente.
7. Aparência da 404 aprovada pelo proprietário por capturas, nos dois idiomas e temas, antes do commit.

**Ordem:** E, A e B; depois D; depois C, com as capturas para aprovação; por fim, validação, documentos e pedido de homologação.

**Decisões do proprietário, as quatro aprovadas como recomendado em 2026-12-23:**

| # | Decisão | Recomendação | Alternativa |
|---|---|---|---|
| 1 | Idioma da 404 para quem não tem preferência salva | A regra do site: português, com `?lang` e preferência respeitados | Mostrar os dois idiomas juntos |
| 2 | Título na aba, texto ainda não aprovado | "Página não encontrada \| Kalleu Ribeiro" e "Page not found \| Kalleu Ribeiro" | Só o texto aprovado, sem o nome |
| 3 | Controles de idioma e tema na 404 | Sem controles: usa a preferência salva | Header completo, com mais código e mais testes |
| 4 | Como chegar ao arquivo de avisos | Comentário no HTML das duas páginas, invisível | Link no rodapé, que muda o visual congelado |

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

Aprovadas em 2026-12-22 e todas aplicadas; o escopo da 10.8 foi reduzido pelo proprietário em 2026-12-24 (`agent-memory/DECISIONS.md`).

| # | Decisão | Aplicação |
|---|---|---|
| 1 | HV.01 a HV.15 encerradas com a composição atual | HV.H |
| 2 | Showcase, Healthcare: "Implementation — project I developed", com o contexto profissional e as contribuições coletivas preservados | ED.1 |
| 3 | Real Estate: contribuições individuais, sob orientação técnica e compartilhadas com o time | ED.2 |
| 4 | Analytics Assistant: componentes gráficos individuais, integração coletiva | ED.3 |
| 5 | Currículos preservados, salvo as frases autorizadas do Healthcare e da modelagem | ED.5 |
| 6 | MIT só para o código próprio; textos, imagens, currículos e identidade visual reservados; licenças de terceiros preservadas | 10.7.1 |
| 7 | Endereço definitivo: `https://kalloyer.github.io/` | 10.7.3 |
| 8 | Política gerada por integração própria pequena, sem dependência | 10.7.2 |
| 9 | Deploy manual, depois da validação completa | 10.7.5 |
| 10 | Qualquer vulnerabilidade do `npm audit` bloqueia o deploy (2026-12-22: alta ou crítica; ampliada na 10.7.5) | 10.7.4 e 10.7.5 |
| 11 | Auditoria integral do histórico antes de qualquer push do portfólio | 10.7.6, ou antes, se a CI exigir push |
| 12 | Escopo da 10.8 como descrito acima | 10.8 |

Os textos PT e EN da página 404 (seção 10.7) e a P-09 (arquivo de avisos de terceiros no site) foram aprovados em 2026-12-22 e implementados na 10.7.3, aceita em 2026-12-23. P-10 encerrada em 2026-12-23, com a autorização das seis telas ilustrativas.
