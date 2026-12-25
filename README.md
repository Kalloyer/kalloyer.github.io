# kalloyer.github.io

Professional portfolio of Kalleu Ribeiro, focused on Data Engineering and Solutions Engineering.

Site pessoal bilíngue (PT-BR padrão, EN-US na mesma URL), página única, em Astro estático com Tailwind e componentes próprios, sem backend.

## Estado

O site está completo e com a composição visual homologada: header, hero com o pipeline, Sobre, Experiência, Projetos com quatro cases, Competências, Contato e rodapé, mais a página 404 bilíngue. Tem política de segurança de conteúdo, metadados de indexação e avisos de licenças de terceiros. **No ar desde 2026-12-24**, em <https://kalloyer.github.io/>; o `noindex` fica só na 404, e cada publicação depende de autorização própria. **Projeto encerrado em 2026-12-24**, em manutenção. Etapas e checklist em [`docs/PLANO_PUBLICACAO.md`](docs/PLANO_PUBLICACAO.md).

**GitHub Pages:** o GitHub habilitou o serviço automaticamente ao primeiro push (repositórios `usuário.github.io`) e não permite desativá-lo. A configuração foi corrigida para a fonte **GitHub Actions** e a publicação inicial foi retirada (Unpublish site). A publicação é só pelo workflow manual, com aprovação do proprietário; HTTPS é obrigatório.

## Estrutura

```text
AGENTS.md                 regras permanentes para agentes de código
package.json              dependências (versões exatas) e scripts; package-lock.json versionado
astro.config.mjs          Astro estático, site https://kalloyer.github.io/, base /
src/                      página principal, 404 e avisos de terceiros (src/pages), componentes (src/components), textos bilíngues (src/i18n),
                          links (src/data), scripts (src/scripts) e src/styles/global.css (tokens)
scripts/artefato.mjs      hash do build e conferências da publicação
scripts/check-tokens.mjs  confere global.css contra design-tokens.json
scripts/csp-integration.mjs  insere e confere a política de segurança de conteúdo no fim do build
scripts/lib/csp.mjs       hashes, política e verificadores usados pela integração
scripts/with-node.sh      executa comandos com o Node da .nvmrc (telemetria desligada)
scripts/devctl.sh         controle seguro dos servidores de dev e preview
Makefile                  comandos de operação local
.nvmrc                    versão do Node
.github/workflows/        validação e publicação manual
CLAUDE.md                 integração com Claude Code (aponta para AGENTS.md)
LICENSE                   MIT só para o código próprio, com o escopo e o que fica reservado
THIRD_PARTY_NOTICES.md    origem e licenças de materiais de terceiros
docs/
  PLANO_PUBLICACAO.md     etapas, checklist e decisões
  PENDENCIAS.md           lista única de pendências, limitações e validações não feitas
  PUBLICACAO.md           primeiro push, ensaio, publicação e recuperação
  SEGURANCA_E_PUBLICACAO.md  política de segurança e metadados
  DESIGN.md               design system: marca, cor, tipografia, layout, movimento, ícones, ajustes
  design/
    design-tokens.json    tokens (fonte de verdade dos valores)
    IMAGE_INVENTORY.md    inventário das imagens dos cases, com SHA-256
  resume-src/             fontes dos currículos (Quarto/Typst)
  agent-memory/           memória operacional dos agentes
public/
  fonts/                  Hanken Grotesk e JetBrains Mono (WOFF2) com as licenças OFL
  brand/                  logo K Pipeline, favicons
  images/cases/           imagens dos quatro cases, em PT-BR e EN-US
  resume/                 currículos públicos em PDF
```

## Ambiente e comandos

Pré-requisitos: GNU make, nvm com o Node da `.nvmrc` já instalado (**26.13.1**, LTS; mínimo exigido pelo Astro 7: 22.23.4) e npm 11.20.0. Nada é instalado nem atualizado pelo Makefile. Todos os comandos usam o Node da `.nvmrc`, mesmo que a shell esteja em outra versão, sem alterar o Node padrão, e rodam com a telemetria do Astro desligada.

```bash
make help       # lista os comandos
make setup      # npm ci, exatamente como o package-lock.json
make up         # dev em http://127.0.0.1:5177/ (segundo plano, hot reload)
make status     # estado do dev (5177) e do preview (4177)
make logs       # últimas 50 linhas do log (FOLLOW=1 acompanha; LINES_N=100)
make restart    # down e up
make down       # encerra o servidor de dev do projeto
make check      # astro check (strict) e conferência dos tokens
make build      # gera dist/ estático
make preview    # build e dist/ em http://127.0.0.1:4177/ (segundo plano)
make preview-down
make test      # build e testes: unitários (node:test) e de navegador (Playwright, porta 4178)
make validate  # git diff --check, bash -n/ShellCheck, npm audit, check, build e testes (cerca de 11 min)
make validate-browsers  # build e a mesma suíte em Firefox e WebKit (cerca de 17 min)
```

**Desenvolvimento (5177) e preview (4177) são independentes.** O dev serve `src/` com hot reload (o Astro recarrega a página ao salvar); o preview serve o `dist/` já gerado, sem hot reload: use-o para inspecionar o resultado do build. Os dois escutam só em `127.0.0.1` e rodam em segundo plano; os logs ficam em `.astro/dev.log` e `.astro/preview.log` (ignorados pelo Git). `npm run dev` e `npm run preview` continuam disponíveis em primeiro plano.

**Segurança dos processos.** `make up` é idempotente. `make down` e `make preview-down` só encerram o processo cujo PID consta no arquivo de controle do Astro (`.astro/dev.json`) **e** que tem o diretório do projeto como diretório de trabalho, comando `astro` e é o dono da porta; um PID obsoleto é apenas limpo. A porta é estrita (`strictPort`): se 5177 ou 4177 estiver ocupada por outro processo, `make up` falha com o dono da porta identificado e nada é encerrado. Diagnóstico de conflito: `ss -ltnp 'sport = :5177'`; `make status` informa o dono quando visível.

## Testes e validação (10.4D)

`make test` gera o `dist/` e roda `npm test`: `node --test tests/unit/` (tokens, assets, política, `devctl`) e `playwright test` (specs em `tests/e2e/`, com servidor estático próprio em `127.0.0.1:4178`, distinto do dev e do preview). `make validate` encadeia `git diff --check`, `bash -n` e ShellCheck (se instalado) em `scripts/*.sh`, `npm audit`, check, build e testes, com as verificações de segundos primeiro; qualquer falha interrompe com código de saída diferente de zero e só uma execução completa imprime `validate: OK`.

No Chrome, a suíte roda em dois grupos (`npm run test:chrome`): os testes comuns com três processos e, depois, os de deslocamento de layout, que limitam a CPU, com um só. Os dois sempre rodam, e a falha de qualquer um reprova. Teste novo que limite a CPU ou a rede entra no segundo grupo, pelo nome do `describe`; `tests/unit/validation.test.mjs` acusa se não entrar. `test.only` e novas tentativas são recusados. Para um arquivo só: `./scripts/with-node.sh npm run test:e2e -- <arquivo>`.

Cobertura atual, com a etapa em que cada parte entrou:

- tokens: `global.css` e as tabelas 2.1 e 2.2 do `DESIGN.md` iguais a `design-tokens.json`;
- assets: manifesto SHA-256 (`tests/fixtures/assets.sha256`), hashes do inventário de imagens e de fontes, ausência dos ícones de marca retirados e de referências a eles, avisos do Feather em dia;
- 10.5E.R1: toda etiqueta de tecnologia com o ícone genérico do inventário, o mesmo nos cases e em Competências, nos dois temas; mapa de `src/data/tech.ts` sem tecnologia faltando ou sobrando (`tech-icons` em `tests/unit/`);
- política: Astro estático sem adapter, versões exatas, só os workflows de validação e de publicação manual em `.github/`, sem material privado, caminhos locais, e-mails ou credenciais versionados;
- `devctl.sh`: estados parado, obsoleto, terceiro, sem posse da porta, comprovado, com o diretório de estado e as portas injetados para nunca tocar o servidor real;
- fundação (10.5A): `global.css` e a tabela 3.2 do `DESIGN.md` iguais ao JSON (a verificação falha em divergência, provado por mutação), mapeamento A13, fontes só locais; no navegador, os 12 estilos tipográficos em 320 e 1440 px, as variáveis e as primitivas, e as três faces carregadas de `/fonts/`;
- 10.5B: header (navegação, idiomas, tema, menu, A9 e recuperação da inicialização), hero, pipeline (A1, animações, estado estático), integração em 12 larguras nos dois temas e idiomas, foco dos contêineres (`FocusFrame`), teclado, ausência de JavaScript e HTML interrompido (`header`, `hero`, `pipeline` e `integration` em `tests/e2e/`);
- 10.5C: seções Sobre e Experiência (estrutura, textos aprovados nos dois idiomas, consultas de contêiner, linha do tempo, revelação e pulso, links dos cases, foco, seção ativa, sem JavaScript e movimento reduzido) e matriz de 12 larguras nos dois temas e idiomas (`sections` em `tests/e2e/`);
- 10.5D: cases (estrutura, expansão independente, conteúdo e textos aprovados, etiquetas A6, sem JavaScript, recolhimento A4, estados ao trocar idioma e tema, imagens só do idioma ativo por requisições de rede, moldura, dica de rolagem A2, ampliação A3 com Esc, fragmentos e links da Experiência, matriz de 12 larguras nos dois temas e idiomas com os cases abertos e ampliados, árvore de acessibilidade e ordem de foco; `work` em `tests/e2e/`; na 10.5D.R1, nome acessível dos links do showcase e dica de rolagem das telas ampliadas) e integridade das 24 imagens por hash (`tests/unit/images.test.mjs`);
- 10.5E: Competências (estrutura, textos e etiquetas aprovados nos dois idiomas, enquadramento de proposta, sem BI nem observabilidade, ícones de categoria, tamanhos das etiquetas, grade e contêiner estreito, navegação e seção ativa, revelação, sem JavaScript, matriz de 12 larguras nos dois temas e idiomas, árvore de acessibilidade; `skills` em `tests/e2e/`);
- 10.5F: Contato e rodapé (estrutura, textos aprovados nos dois idiomas, destinos dos links, ano gerado no build, filete, navegação e fim da página, carga direta, foco, landmarks e IDs, sem JavaScript, matriz de 12 larguras nos dois temas e idiomas; `contact` em `tests/e2e/`);
- 10.5G: texto a 200% com a fonte do navegador em 32 px, em 12 larguras, nos dois idiomas e sem JavaScript (`text-resize` em `tests/e2e/`), e metadados do `head` (`technical-page`);
- 10.5I.2: acessibilidade (`accessibility` em `tests/e2e/`): axe com as regras WCAG A e AA em dois temas, dois idiomas e três larguras, com menu, pausa, cases e imagens ampliadas; contraste medido nos pixels (`tests/helpers/contrast.mjs`: textos, ícones de controles, hover, pressionado, anel de foco, header sobre o conteúdo e hero com o cursor); Tab e Shift+Tab com o controle inteiro à vista (A10), também com texto a 200%;
- 10.5I.3: idioma e estados (`language` em `tests/e2e/` e `reading` em `tests/unit/`): posição de leitura na troca de idioma em cinco larguras, com cases, telas ampliadas e texto a 200%; `?lang` e histórico; ancoragem suspensa só na navegação pelo menu; estados preservados na troca de idioma e tema;
- 10.5I.6: chegada por link direto aos cases (`case-arrival` em `tests/e2e/`): quatro cases abertos desde o primeiro quadro, nove figuras, HTML interrompido no meio do case já na geometria final, recarregar, voltar e avançar, idioma, tema, ampliação, sem JavaScript e sem o arquivo da aplicação, CLS abaixo de 0,1 no Chrome;
- HV.R1 a HV.R4: controle das animações no rodapé e preferência do sistema (`pipeline`, `motion`), variantes claras dos diagramas (`images` em `tests/unit/`, `work`), ampliação que sempre aumenta, impressão e contraste forçado (`work`, `accessibility`).
- 10.5I.5: carregamento (`loading` em `tests/e2e/` e `inline-script` em `tests/unit/`): fontes de reserva iguais ao JSON e só do aparelho, seções paradas na troca das fontes, header pronto e com a mesma altura desde a primeira pintura, também com texto a 200%, CLS abaixo de 0,1 no Chrome com rede e CPU limitadas; HTML interrompido antes e depois do script do header (`integration`);
- 10.7.2: política de segurança de conteúdo (`csp` em `tests/unit/` e `tests/e2e/`): política exata, hash novo quando o script muda, build que falha com violação; nenhuma violação nos fluxos do site, nos dois idiomas e temas; script, estilo, imagem, fonte, conexão, quadro, base e formulário estranhos bloqueados, com controle sem a política; hash errado em cada script embutido;
- 10.7.3: página 404 (`not-found` em `tests/e2e/`): status 404 em cinco endereços, textos aprovados, preferências, sem JavaScript, axe, contraste, foco, contraste forçado, 12 larguras, texto a 200% e política própria; indexação e avisos (`publication`): canonical, `og:url`, `sitemap`, `robots.txt` e `noindex` coerentes, licenças iguais às dos pacotes instalados;
- 10.5I.4: regras tipográficas das listas e fundo do botão de ampliar, lidos dos tokens, nos dois temas (`work` em `tests/e2e/`).
- navegador: carga 200, só requisições locais (hosts externos abortados e contados), sem falhas, 4xx ou erros de console, fontes locais, ícones Lucide, tokens e contraste nos dois temas, sete larguras do `DESIGN.md` sem rolagem horizontal, `prefers-reduced-motion` (a página técnica não tem animações; o teste confirma que nenhuma roda).

### Integração contínua (10.7.4)

`.github/workflows/validacao.yml` roda no GitHub `make validate` e `make validate-browsers`, em duas máquinas, a cada push na `main`, em pull request e por acionamento manual. Só confere: não publica, não usa segredos e só lê o código.

- **Ambiente:** Ubuntu 24.04; Node da `.nvmrc`; dependências do lockfile; navegadores da versão do Playwright (o Chrome é o "Chrome for Testing", e não o do sistema); fontes Liberation e DejaVu. A imagem do GitHub, o nvm e as fontes do sistema não têm versão fixa.
- **Mudar o workflow:** `tests/helpers/workflow-policy.mjs` compara o arquivo inteiro com o aprovado. Revise o diff antes de trocar o hash: as regras nomeadas explicam o defeito, mas não substituem a revisão.
- **Publicação (10.7.5):** `.github/workflows/publicacao.yml`, só manual e em modo de ensaio por padrão, chama esta validação e só publica o build testado e homologado. Uso, travas e recuperação em [`docs/PUBLICACAO.md`](docs/PUBLICACAO.md); conferências em `scripts/artefato.mjs`.
- **O que não cobre:** a varredura de termos restritos, cuja lista é privada, e o `git diff --check`, que num checkout limpo não tem o que conferir. Os dois seguem obrigatórios localmente.

### Firefox e WebKit (10.5I.1)

`make validate-browsers` roda a mesma suíte de navegador em Firefox e WebKit (`playwright.browsers.config.mjs`). É separado do `make validate`, que continua só no Chrome, e obrigatório nos marcos, conforme a validação proporcional do [`AGENTS.md`](AGENTS.md). Não rode os dois ao mesmo tempo: usam a porta 4178.

- **Pré-requisito:** os navegadores do Playwright (Firefox e WebKit) já instalados no computador, e, no Linux, as bibliotecas de sistema do WebKit. O comando não baixa nada; avisa se faltar um navegador e, sem as bibliotecas, os testes do WebKit falham ao abrir; instalar exige autorização do proprietário.
- **Resultado:** o resumo separa aprovados, falhas novas, falhas reais conhecidas (`knownFailure`: só o sintoma registrado é aceito, e o teste acusa se ele sumir), não aplicáveis e resultados por simulação. O comando só falha com falha nova; falha conhecida não é aprovação.
- **Diferenças de medição** ficam em `tests/helpers/engines.mjs`, sempre com valor exato por navegador, sem tolerância maior.
- **Texto a 200%** (`tests/helpers/font-size.mjs`): no Chrome, o tamanho de fonte padrão do navegador, mudado pelo protocolo de depuração; no Firefox, a preferência real; no WebKit, simulação.
- WebKit automatizado não é Safari: o aparelho real foi dispensado na 10.6 e segue sem conferência.

Limitações: no `make validate`, o Playwright usa o Google Chrome do sistema (`channel: 'chrome'`; `CHROME_PATH` aponta outro executável), pois nenhum navegador é baixado; a varredura de termos restritos só roda com a variável `RESTRICTED_TERMS_FILE` apontando para a lista privada (nunca versionada; só a contagem é impressa); a prova de identidade do `devctl.sh` tem uma janela residual (TOCTOU) entre a verificação e o sinal, minimizada por refazer a prova antes de cada sinal; o stop nativo do Astro não é usado, só sinais próprios (TERM, depois KILL) com a prova refeita antes de cada um. O modo de teste do `devctl.sh` exige `DEVCTL_STATE_DIR` e a porta do tipo juntos e recusa as portas 5177 e 4177 e o diretório `.astro`.

## Stack (versões exatas)

| Pacote | Versão | Licença |
|---|---|---|
| astro | 7.4.14 | MIT |
| typescript | 6.0.3 | Apache-2.0 |
| @astrojs/check | 0.9.12 | MIT |
| @playwright/test (dev) | 1.65.2 | Apache-2.0 |
| @axe-core/playwright (dev) | 4.14.1 | MPL-2.0 |
| tailwindcss, @tailwindcss/vite | 4.3.5 | MIT |
| @lucide/astro | 1.88.0 | ISC |

Limitações verificadas: TypeScript 7 ainda não é aceito pelo `@astrojs/check` (peer `^5 || ^6`), por isso o 6.0.3; o JetBrains Mono oficial não publica WOFF2 variável, então usa-se Regular (400) e Medium (500) estáticos; as fontes completas não foram subconjuntadas. As fontes foram homologadas na HV.H. Licenças e hashes em [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

## Decisões principais

- Idioma: `?lang=pt` e `?lang=en`; o parâmetro válido prevalece sobre a preferência salva e não a altera; só os controles PT e EN gravam a preferência.
- Ícones: Lucide (`@lucide/astro`, importação por ícone) para a interface, também para as etiquetas de tecnologia (ícones genéricos, desde a 10.5E.R1); nenhum logotipo de marca é versionado; SVGs locais e monocromáticos.
- Detalhes em [`docs/DESIGN.md`](docs/DESIGN.md).
- Validação local da 10.6 e dispensas em [`docs/ROTEIRO_10_6.md`](docs/ROTEIRO_10_6.md); percurso da homologação visual em [`docs/ROTEIRO_HV.md`](docs/ROTEIRO_HV.md).
- Limitações aceitas e validações dispensadas em [`docs/PENDENCIAS.md`](docs/PENDENCIAS.md); segurança de conteúdo e metadados da 10.7 em [`docs/SEGURANCA_E_PUBLICACAO.md`](docs/SEGURANCA_E_PUBLICACAO.md).
- Plano e checklist concluídos em [`docs/PLANO_PUBLICACAO.md`](docs/PLANO_PUBLICACAO.md).

## Manutenção

O site no ar não depende de manutenção para continuar funcionando. Ao mudar algo:

1. **Push não publica.** Publicar é sempre pelo workflow manual, com o hash homologado e a aprovação do proprietário no GitHub: [`docs/PUBLICACAO.md`](docs/PUBLICACAO.md), que traz também a recuperação.
2. **O hash muda na virada do ano**, por causa do rodapé, a partir das 21h de 31/12 (Brasília). O site no ar segue com o ano da última publicação; a próxima exige homologar o hash novo.
3. **Mudar um texto, mesmo em `docs/`, pode mudar o CSS**, porque o Tailwind lê o repositório: compare o hash do `dist/` depois de cada mudança.
4. **Alertas do `npm audit` surgem sem mudança no projeto** e reprovam a validação. Ao atualizar o Astro, reveja os overrides `css-what` e `domutils` (L-11 e L-15).
5. **Falha intermitente de teste:** ler o registro e achar a causa. Não reexecutar até passar nem afrouxar a verificação.
6. **Textos, imagens, currículos e LinkedIn** só mudam com autorização do proprietário; imagem nova exige confirmação do direito de uso.
7. **Antes de cada push:** auditar o que ele acrescenta (P-08), porque o repositório é público.

## Conteúdo e privacidade

O conteúdo editorial aprovado, o protótipo e as evidências de desenvolvimento são mantidos fora deste repositório, em um repositório privado do proprietário. Os cases usam imagens sintéticas ou conceituais, sem dados reais, e clientes e produtos restritos são generalizados. Detalhes em [`AGENTS.md`](AGENTS.md).

## Licenças

Só o código é aberto. O texto que vale é o do [`LICENSE`](LICENSE); este é o resumo:

| Material | Onde | Condição |
|---|---|---|
| Código próprio | `src/` (componentes, scripts e CSS), `scripts/`, `tests/`, `Makefile` e configurações da raiz | MIT, © 2026 Kalleu Ribeiro |
| Textos | valores de `src/i18n/`, metadados da página, `docs/` e demais documentos, e trechos deles no código e nos testes | Todos os direitos reservados |
| Imagens, diagramas, ilustrações e mockups | `public/images/` e desenhos SVG dos componentes | Todos os direitos reservados |
| Currículos | `public/resume/` e `docs/resume-src/` | Todos os direitos reservados |
| Nome, logo e identidade visual | `public/brand/`, geometria em `src/components/Logo.astro`, `docs/DESIGN.md` e `docs/design/` | Todos os direitos reservados |
| Fontes, ícones e pacotes de terceiros | `public/fonts/`, Lucide e dependências | Licenças próprias, em [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) |

Quem reutilizar o código deve trocar nome, textos, imagens, currículos, logo e identidade visual pelos seus. O CSS e os valores que ele contém são MIT, sem condição adicional, mas a licença não autoriza sugerir vínculo com o autor. O que não estiver claramente coberto pela MIT fica reservado.
