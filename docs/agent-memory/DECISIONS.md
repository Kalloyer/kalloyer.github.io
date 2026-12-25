# DECISIONS

Decisões duráveis. Formato: data, decisão, motivo, impacto.

## 2026-12-07: repositório público sem material privado

Decisão: publicar apenas assets autorizados e documentação técnica sanitizada; conteúdo editorial, protótipo e evidências ficam fora.
Motivo: o histórico do Git é público e permanente.
Impacto: a implementação recebe o conteúdo aprovado como dados fornecidos pelo proprietário.

## 2026-12-07: ícones

Decisão: Lucide para a interface, Simple Icons para marcas autorizadas, SVGs locais monocromáticos; Bash e Git como texto; Kubernetes e Helm adiados. (Superado na 10.5E.R1: todas as etiquetas com ícones genéricos do Lucide, sem logotipos.)
Motivo: licenças verificadas e política de marcas pendente.
Impacto: `DESIGN.md` seção 11.1 e `THIRD_PARTY_NOTICES.md`.

## 2026-12-07: idioma por URL

Decisão: `?lang=pt` e `?lang=en` prevalecem sobre a preferência salva e não a gravam.
Motivo: links explícitos devem ser previsíveis; a preferência muda só por ação do usuário.
Impacto: critério AC-I8 em `DESIGN.md` seção 9.

## 2026-12-07: Pages e licença

Decisão: Pages com fonte GitHub Actions e publicação inicial retirada; sem workflow de deploy até a 10.7. Sem licença de reutilização por enquanto, preservando as licenças de terceiros.
Motivo: o GitHub habilita e não permite desativar o Pages em repositórios `usuário.github.io`.
Impacto: README, PROJECT_MEMORY e AGENTS.md.

## 2026-12-07: versões da stack

Decisão: Node 26.13.1 (LTS instalada), Astro 7.4.14, TypeScript 6.0.3, Tailwind 4.3.5 com @tailwindcss/vite, @lucide/astro 1.88.0, versões exatas e lockfile.
Motivo: Astro 7 exige Node >=22.23.4; @astrojs/check aceita TypeScript ^5 ou ^6 (não o 7); a integração legada @astrojs/tailwind não é usada.
Impacto: README, `.nvmrc` e `package.json`.

## 2026-12-07: fontes

Decisão: fontes copiadas dos repositórios oficiais; Hanken Grotesk variável e JetBrains Mono estático (Regular e Medium), sem subconjunto.
Motivo: o JetBrains Mono oficial não publica WOFF2 variável; não há ferramenta de subconjunto instalada.
Impacto: `public/fonts/` e `THIRD_PARTY_NOTICES.md`; homologação visual na 10.5.

## 2026-12-07: operação local

Decisão: o Makefile usa o modo `--background` nativo do Astro 7 (`astro dev|preview --background`, com `.astro/*.json` e `.astro/*.log`) e `scripts/devctl.sh` acrescenta a verificação de identidade antes de encerrar (a partir da 10.4D sem o stop nativo, só sinais verificados); dev na 5177 e preview na 4177, ambos em loopback e com `strictPort`.
Motivo: evitar gerenciar PID próprio e nunca matar processos de terceiros; o Astro já limpa locks obsoletos.
Impacto: README e `Makefile`; sem resíduos versionados (`.astro/` já é ignorado).

## 2026-12-07: testes e controle de processos

Decisão: testes com `node:test` (unitários) e `@playwright/test` 1.65.2 usando o Chrome do sistema, com servidor estático próprio na porta 4178; `devctl.sh` só sinaliza um PID que comprove cwd, comando `astro`, posse da porta e mesmo instante de início, refazendo a prova antes de cada sinal e falhando de forma segura quando não comprova.
Motivo: nenhum navegador baixado, nenhuma interferência no servidor real, e nenhum processo de terceiros encerrado por engano.
Impacto: `Makefile`, `package.json`, `playwright.config.mjs`, `tests/`, `scripts/devctl.sh`. Limitações: só a página técnica; janela residual de TOCTOU; termos restritos só com `RESTRICTED_TERMS_FILE`.

## 2026-12-08: fundação visual e A13

Decisão: A13 implementada (homologação pendente na 10.5B.H) com tokens semânticos `space.component.*` no JSON, que apontam por alias para os valores existentes (88, 44, 28, 30 e 56 em `layout`/`target`) e só nomeiam os que estavam em texto (36, 52, 56 compacto); a escala de 4 px não foi alterada. O 40 px não consta em nenhuma fonte, então não recebeu token. `global.css` ganhou variáveis, classes `.type-*` e primitivas geradas do JSON; a verificação de `npm run check` e os testes comparam CSS e a tabela 3.2 do DESIGN.md com o JSON. A família mono do JSON passou a `JetBrains Mono` (estático).
Motivo: preservar os valores homologados sem criar segunda fonte de verdade.
Impacto: `design-tokens.json`, `DESIGN.md`, `src/styles/global.css`, `scripts/lib/tokens.mjs`, `tests/`. A13 só é homologada na 10.5B.H.

## 2026-12-20: override de css-what

Decisão (aprovada pelo proprietário em 2026-12-20; descartadas: override também de css-select 7.0.0, aceitar o alerta e esperar o upstream, `npm audit fix --force` ou rebaixar o Astro): `package.json` fixa `"overrides": { "css-what": "8.1.0" }` (versão exata), sem alterar Astro nem outra dependência; no lockfile só muda `node_modules/css-what` (7.0.0 → 8.1.0).
Motivo: `npm audit` acusava 4 ocorrências moderadas de 3 advisories (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff) em astro 7.4.14 → svgo 4.1.0 → css-select 6.0.0 → css-what 7.0.0; nenhuma versão de svgo (até 4.1.0) nem de Astro 7 (até 7.5.2) resolve, e a correção sugerida pelo npm é rebaixar o Astro. Os símbolos usados por svgo (`parse`, `isTraversal`) e pelo build ESM do css-select 6 (`parse`, `isTraversal`, `SelectorType`, `AttributeAction`) existem com a mesma semântica no 8.1.0; testes sintéticos de integração e de regressão dos três advisories passaram.
Risco residual: svgo 4.1.0 e css-select 6.0.0 rodam com css-what fora da faixa que declaram (`^7`); o 8.1.0 é só ESM, e os builds CommonJS de svgo e css-select dependeriam de `require(esm)` (presente no Node da `.nvmrc`), mas não são alcançados pelo `import("svgo")` do Astro. Exposição efetiva nula na configuração atual: o Astro só importa o svgo (`astro/dist/assets/svg/svgo.js`) quando `experimental.svgOptimizer` está ativo, em dev ou build, e `astro.config.mjs` não o ativa.
Remoção: testar retirando o override e regerando só o lockfile (`npm install --package-lock-only`); retirá-lo de vez quando, sem ele, `npm ls css-what` resolver só versões ≥ 8.1.0 (sob svgo e css-select) e `npm audit` continuar limpo; a cada atualização do Astro, conferir `npm view svgo@<versão resolvida> dependencies` e `npm view css-select@<versão resolvida> dependencies`.
Impacto: `package.json`, `package-lock.json`, `AGENTS.md`. `THIRD_PARTY_NOTICES.md` sem alteração: css-what não integra o `dist/`. `core.autocrlf=input` (aprovado pelo proprietário) foi definido só no `.git/config` local, no lugar do `true` herdado do Windows na migração para WSL2, sem renormalização.

## 2026-12-20: ambiente local em WSL2

Decisão: o desenvolvimento local passa a Ubuntu no WSL2, com o Node da `.nvmrc` via nvm, o Google Chrome do sistema e `core.autocrlf=input` só no `.git/config` local; nenhuma configuração global do Git, do Node ou do Windows foi alterada.
Motivo: operação Linux nativa para `make`, `devctl.sh`, ShellCheck e Playwright, sem conversão de fim de linha.
Impacto: nenhum arquivo de operação mudou; o navegador do Windows alcança o dev e o preview em loopback pelo encaminhamento de localhost do WSL (modo NAT). Riscos residuais: esse acesso depende da configuração de rede do WSL (outro modo ou `localhostForwarding=false` exigiria revisão); a automação de navegador no WSL roda sem interface e com renderização por software, então a homologação visual segue no navegador do Windows; o Astro consulta o registro npm para avisar de versões novas mesmo com a telemetria desligada.

## 2026-12-20: homologação visual final (HV)

Decisão: o roadmap ganha uma etapa de homologação visual humana final, com as subetapas HV.01 a HV.15, depois da implementação completa e antes do deploy da 10.7. As homologações intermediárias continuam valendo. Cada subetapa disponibiliza o site localmente, recebe apontamentos e capturas, consolida as solicitações e propõe rodadas independentes de correção. Cada rodada tem escopo, critérios de aceite, implementação, testes, revisão independente e nova homologação humana.
Motivo: pedido do proprietário. A validação automatizada não substitui a avaliação visual humana.
Impacto: `docs/HOMOLOGACAO_VISUAL_FINAL.md`, `AGENTS.md` (homologações obrigatórias) e `DESIGN.md` seção 12. A posição exata em relação à 10.6 segue o roadmap do proprietário.

## 2026-12-20: decisões da 10.5B (A1, idiomas e navegação ativa)

Decisão:
- **A1:** token semântico próprio para os nós e as conexões inativas do pipeline no tema claro, começando em `#838E92` (3,13:1 sobre o fundo e 3,36:1 sobre a superfície), sem tirar a primazia da rota ativa em ciano. O token é criado na 10.5B.3 e o tom é confirmado na 10.5B.H.
- **Idiomas:** estratégia A da arquitetura de conteúdo desde a 10.5B. Os textos ficam em pares por idioma, o `<html>` seleciona o par visível e o seletor PT/EN funciona, só com conteúdo aprovado. O par inativo não pode chegar às tecnologias assistivas.
- **Navegação ativa:** nenhum link ativo enquanto o hero domina a tela. Ficam mantidos a regra dos 35% e o `aria-current="location"` só no link ativo.
Motivo: aprovação do proprietário sobre as três alternativas apresentadas. A regra da navegação segue a arquitetura revisada na 10.3.Z.2, no lugar do padrão `about` do protótipo.
Impacto: `DESIGN.md` seções 7 e 9; implementação na 10.5B.1 (idiomas e navegação) e na 10.5B.3 (A1). A homologação do A13 e a decisão dos 40 px continuam na 10.5B.H. Na 10.5B.1, `space.component.navItemGap` (36px) entrou no mapeamento do A13 pelo mesmo método, para ser homologado junto.

## 2026-12-20: decisões complementares da 10.5B.1 (rodada 10.5B.1.R1)

Decisão:
1. PT/EN e tema ficam ocultos sempre que não funcionam, inclusive sem JavaScript.
2. Aprimoramento progressivo da navegação: se o script do header falhar na inicialização, os links continuam acessíveis e nenhum botão de menu inoperante aparece.
3. Ao navegar pelo menu, o foco vai para a seção de destino quando ela existe. Sem destino, a navegação do navegador é preservada e o foco volta ao botão de menu. Nenhuma seção provisória é criada.
4. O desfoque do header (8px) e a sombra do painel ficam com os valores atuais até a 10.5B.H.
5. As pendências visuais, o A13 (com `navItemGap`) e a decisão dos 40px continuam para a 10.5B.H.
Motivo: aprovação do proprietário sobre os pontos da revisão independente da 10.5B.1.
Implementação: o script do `<head>` aplica `data-js`. O header aplica `data-header-ready` ao fim de uma inicialização completa. No `DOMContentLoaded`, que só dispara depois dos módulos, o script do `<head>` retira `data-js` se o header não estiver pronto. A página volta então ao layout sem JavaScript, com os rótulos e o título no idioma ativo. Antes da prontidão, os controles reservam espaço, mas ficam invisíveis. Ao recolher a janela com o foco na navegação, o foco vai ao botão de menu.

## 2026-12-20: decisões da 10.5B.2 (D1 a D4)

Decisão:
- **D1:** restaurar a rolagem suave prevista na arquitetura de conteúdo (3.7), só nas âncoras do header e do hero e só com `prefers-reduced-motion: no-preference`. Corrige a remoção feita na 10.5B.1, que se apoiou numa afirmação errada da primeira revisão.
- **D2:** a animação de entrada do hero entra na 10.5B.2, em CSS e com os tokens `motion.hero`. O conteúdo fica completo e visível sem JavaScript, com movimento reduzido ou se a animação falhar. A homologação completa do A7 continua na 10.5H.
- **D3:** a grade pontilhada, a máscara e o brilho do hero entram junto com o pipeline, na 10.5B.3.
- **D4:** contêineres que recebem foco programático (`main` e seções) têm `tabindex="-1"` no HTML e um indicador de foco discreto, sobretudo na navegação por teclado. Os elementos interativos mantêm o anel de foco completo.
Motivo: aprovação do proprietário sobre as quatro dúvidas apresentadas após a 10.5B.1.R1.
Impacto: 10.5B.2 (hero) e 10.5B.3 (pipeline e decorações). A limitação do header durante uma inicialização interrompida ou pendente continua registrada, para validação específica antes da 10.5B.H.

## 2026-12-20: decisões da 10.5B.3 (pipeline, A1 e decorações do hero)

Decisão (recomendações 1A a 5A aprovadas pelo proprietário):
1. **Espaço entre o texto e o pipeline no hero em duas linhas:** `space.component.heroRowGap` (40px, de 761 a 1279px) e `heroRowGapCompact` (28px, até 760px), medidos nas capturas de 1024 e 390px. Os 40px são a provável origem do valor sem token do A13, ainda sujeita à homologação na 10.5B.H.
2. **Ícones dos nós (Lucide):** entradas `panels-top-left`, `code-xml` e `file-text`; núcleo `layers-2`; saídas `chart-no-axes-column`, `panel-top` (nó ativo, a silhueta mais próxima, sem o traço do protótipo) e `message-square`.
3. **Pulsos:** curtos, nas seis conexões, entradas a partir de 1,7s e saídas a partir de 2,4s, ciclo de 3,6s, duas passadas e repouso. Valores inferidos, para o A7: percurso de 0,7s (a diferença entre 1,7 e 2,4s) e pulso de 18% do comprimento de cada conexão.
4. **Entrada do pipeline:** cada nó (caixa e ícone juntos, núcleo incluído) entra com opacidade e escala discreta; linhas, anéis e brilho só com opacidade. O artefato do protótipo (ícones visíveis antes das caixas) não é reproduzido.
5. **Grade pontilhada, máscara, faixa diagonal e brilho:** em todas as larguras, com a composição adaptada a cada faixa do layout.
6. **A1:** token `pipelineInactive`, `#838E92` no tema claro (bordas dos nós inativos e conexões inativas) e igual a `borderStrong` no escuro. A rota ativa mantém o ciano.
Motivo: os documentos dão tempos e composição, mas não esses valores; as medições foram feitas nas capturas homologadas.
Impacto: 10.5B.3. Os valores inferidos e as divergências seguem para a 10.5B.H e para o A7 (10.5H). A homologação do A13 continua na 10.5B.H.

## 2026-12-20: correções da 10.5B.4 (integração do header, do hero e do pipeline)

Decisão (correções funcionais autorizadas pelo proprietário na abertura da rodada):
1. **Navegação durante a inicialização pendente ou interrompida:** até 860px, o menu recolhido passa a depender de `data-header-ready`, e não de `data-js`. Enquanto o header não está pronto (inicialização pendente, HTML interrompido ou falha), vale o layout sem JavaScript (A9), com os cinco links visíveis e pelo teclado e nenhum controle inoperante. Acima de 860px nada muda: a navegação já era visível e os controles continuam reservando espaço, invisíveis, até o header ficar pronto.
   - Evidência: os scripts são inline e sem importações, então a janela pendente dura só a análise do HTML. Em carregamentos rápido, 4G e 3G lento nenhum quadro é pintado com o header pendente, porque ele fica pronto antes da primeira pintura. A troca de layout não aparece em uso normal (**corrigido na 10.5I.5:** aparecia em aparelhos lentos; ver a seção da 10.5I.5). Com o HTML interrompido depois do header, antes desta rodada só o logo ficava visível.
2. **Indicador de foco do `#home`:** o contorno de 1px tracejado (D4) é desenhado por um elemento decorativo do hero que começa na borda de baixo do header fixo (`--hero-overlap`), e não mais pela seção, cuja borda de cima ficava sob o header. A aparência é a mesma, e o anel de 2px dos controles não muda.
3. **Espaço duplicado:** até 860px, sem o header pronto, o header fica no fluxo; o hero deixa de somar a altura do header (`--hero-overlap: 0`) e mantém os 80px (36px até 760px) abaixo dele. Pela mesma causa, `scroll-padding-top` fica só com a folga de 16px nesse estado.
Motivo: pendências registradas nas rodadas 10.5B.1.R1, 10.5B.2 e 10.5B.3.
4. **Foco na transição:** se o foco estava num link durante a inicialização pendente, ele passa ao botão de menu quando o header fica pronto (até 860px), em vez de cair no `body`.
Impacto: substitui, no estado "data-js sem data-header-ready" da R1, o layout recolhido até 860px pelo layout de recuperação; o restante da R1 continua valendo. Nenhum valor visual novo.
Limitações registradas: num carregamento que pinte a página antes do fim do HTML (rede travada e retomada), a troca para o header pronto até 860px desloca o conteúdo em cerca de 50px e recolhe a lista; o indicador do `#home` fica inteiro com a página no topo (com rolagem entre 0 e 64px a borda de cima volta a ficar sob o header). Ponto da revisão para decisão do proprietário: o mesmo indicador encoberto existe no `main` (destino do link "pular para o conteúdo"), fora do escopo literal da rodada.

## 2026-12-20: rodada 10.5B.4.R1 (acessibilidade)

Decisão (correções autorizadas pelo proprietário; sem mudança de contrato, arquitetura ou token):
1. **Indicador de foco dos contêineres (`#main` e `#home`, também com rolagem parcial):** o D4 passa a ser desenhado pelo componente `FocusFrame`, último filho de cada contêiner com `tabindex="-1"`, e não pelo outline do contêiner. Laterais e base são a borda tracejada de 1px do quadro; o topo é um filete com `position: sticky` que para logo abaixo do header fixo enquanto o topo do contêiner está sob ele, com qualquer rolagem. A aparência continua a do D4. O anel de 2px dos controles não muda. Substitui o `span.hero__focus` da 10.5B.4.
2. **Altura coberta pelo header:** a variável global `--header-cover` (altura do header, zero até 860px sem header pronto) substitui o `--hero-overlap` do hero e o ajuste próprio do `scroll-padding-top`, com os mesmos valores.
3. **Rótulos em EN com o HTML interrompido:** a investigação mostrou que só o rótulo da navegação, o do grupo de idioma (oculto nesse estado) e o título dependiam do `DOMContentLoaded`, que não dispara com o HTML interrompido. O script do `<head>` que já existia passa a aplicá-los durante a análise do HTML, com um `MutationObserver` que só existe em EN e é desligado no `DOMContentLoaded`. Não há script novo nem mudança de contrato; o número de scripts e a política P5 não mudam.
Salvaguardas da revisão independente: o contêiner só dispensa o outline se tiver o `FocusFrame` (`:has(> .focus-frame)`), e uma seção futura sem o componente mantém o anel de 2px; o observador não reaplica EN se o idioma já mudou antes do `DOMContentLoaded`. Contrato para as próximas seções: toda seção com `tabindex="-1"` inclui `<FocusFrame />` como último filho.
Para a homologação visual: com o contêiner quase fora da tela, o filete de cima encosta na base tracejada; nos cantos de cima, o filete fica entre as bordas laterais.
Motivo: pendências da 10.5B.4 (revisão independente e limitações registradas).

## 2026-12-20: aprovação visual geral da composição da 10.5B

Decisão do proprietário: aprova visualmente a composição geral atual do header, do hero e do pipeline (preview da 10.5B.4.R1). A homologação visual detalhada fica para depois da implementação de todas as seções e funcionalidades (HV.01 a HV.15).
Alcance: a aprovação é geral. Não homologa A1, A5, A9 nem A13, os valores medidos ou inferidos, nem os refinamentos listados em `docs/HOMOLOGACAO_VISUAL_FINAL.md` (seção "Pendências trazidas da 10.5B"). Nada disso fica aprovado automaticamente. A transferência de qualquer item da 10.5B.H para uma homologação posterior depende de aprovação explícita.

## 2026-12-20: encerramento da 10.5B e transferência da 10.5B.H

Decisão do proprietário (opção A): a 10.5B.H fica encerrada por transferência, sem homologar os itens. A1 vai para a HV.04 e a HV.08; A9 para a HV.03 e a HV.13; A13, com a decisão definitiva dos 40px, para a HV.02; a conferência inicial do A5 para a 10.5I.H e a HV.02. A7 continua na 10.5H.H e na HV.04. O visual geral, a composição e as animações atuais estão aprovados; não há refinamentos estéticos antes da HV. A limitação do carregamento interrompido (deslocamento de cerca de 50px até 860px) será reavaliada na validação integrada do site completo, antes do deploy. P3, P4, P5 e `theme-color` seguem nas etapas previstas. A próxima rodada é a 10.5C, "Sobre e Experiência". Commit local de encerramento autorizado, sem push.

## 2026-12-20: rodada 10.5C (Sobre e Experiência)

Decisões do proprietário: 10.5C confirmada como "Sobre e Experiência", em três subrodadas (10.5C.1 estrutura das seções e Sobre; 10.5C.2 Experiência e linha do tempo; 10.5C.3 integração, validação e revisão). Opção A para os links dos cases na experiência da Dadosfera: criados agora com os destinos definitivos (`#work-real-estate` e `#work-healthcare`), sem cases provisórios.
**Critério obrigatório de aceite da 10.5D, antes da publicação:** os dois links da Experiência levam aos cases correspondentes e os abrem (abertura por fragmento e pelos links da experiência, `CONTENT_ARCHITECTURE` 4.6 e P3). Até lá, os links não têm destino na página, como o botão "Projetos" do hero.
Implementação (decisões técnicas internas, sem mudança de contrato):
- `Section.astro` concentra a estrutura das seções de conteúdo (rótulo com número decorativo, filete e `h2`; conteúdo com filete vertical; coluna única até 900px; contêiner de consulta; `tabindex="-1"` e `FocusFrame`). `About.astro` e `Experience.astro` a usam.
- Revelação por rolagem em `src/scripts/reveal.ts`, no mesmo módulo de página das âncoras: a página continua com três scripts. O reforço de 4s existe também em CSS, para o caso de o script não rodar.
- Períodos aprovados renderizados sem alteração, com `<time datetime>` a partir das chaves `start` e `end`.
- `.slash-list` e `.text-link` em `global.css`, para as próximas seções.
Valores novos pelo método do A13 (a homologar na HV.02): `sectionLabelRule` (28px), `aboutLeadGap` (44px), `aboutFactsGap` (28px). Valores inferidos do movimento registrados no A7 (`design-tokens.json`).
Revisão independente (sem achado crítico ou alto), aplicado: a ocultação da revelação vale só na tela (a impressão mostra tudo); testes da revelação sem espera fixa, com o reforço em CSS testado sozinho, carga direta em `#experience`, ausência de `IntersectionObserver` e tema claro da linha do tempo; o teste de seção ativa do header simula só as seções ainda inexistentes; o critério da 10.5D ficou como `test.fixme` em `sections.spec.mjs`. Aceito: sem `:has()` o filete erra por poucos pixels (Baseline desde 2023, já usado no projeto).
Colunas de 901 a cerca de 1050px: o título "Experiência profissional" (EN "Professional experience") não cabe na coluna 4fr e o rótulo alarga até 30px, deslocando o filete vertical da Experiência em relação ao do Sobre (os mockups não cobrem a faixa).

## 2026-12-20: encerramento técnico da 10.5C

Decisão do proprietário (opção A): o layout atual de 901 a 1050px fica como está e a decisão sobre o alinhamento das colunas das seções vai para a HV.10 e a HV.11. Não mudar o ponto de quebra de 900px, não introduzir hifenização e não antecipar refinamentos estéticos. A transferência não homologa visualmente Sobre nem Experiência: a homologação visual detalhada continua na HV.
Encerramento técnico e commit local da 10.5C autorizados, sem push.
Testes pendentes da 10.5D: um único teste, `test.fixme` em `tests/e2e/sections.spec.mjs` ("10.5D: os links da Experiência levam aos cases correspondentes e os abrem"), que o `make validate` mostra como 1 skipped. A 10.5D deve ativá-lo e ampliá-lo para os dois links (`#work-real-estate` e `#work-healthcare`); a conexão funcional continua critério obrigatório de aceite antes da publicação. (Os "2 skipped" relatados na rodada vieram da execução com `--repeat-each=2`, que roda o mesmo teste duas vezes.)

## 2026-12-20: rodada 10.5D (Projetos e cases)

Decisões do proprietário: implementação em cinco subrodadas (10.5D.1 estrutura dos cartões; 10.5D.2 expansão e conteúdo; 10.5D.3 imagens, diagramas e ampliação; 10.5D.4 fragmentos e links; 10.5D.5 integração, validação e revisão).
- P3, opção A: abrir ou fechar um case manualmente não altera a URL; a abertura por fragmento (`#work-<slug>`, na carga e na mudança de fragmento) e pelos links diretos, inclusive os da Experiência, é preservada.
- A2: dica com ícone e texto (`img.scroll.hint`) só quando o diagrama precisa rolar.
- A3: ampliada, a imagem mostra "Reduzir imagem" junto ao ícone do controle.
- A4: "Recolher detalhes" ao final dos quatro cases, devolvendo o foco ao summary correspondente.
- Textos novos de interface aprovados com os equivalentes em inglês já presentes no conteúdo aprovado (`case.collapse`, `a11y.case_collapse`, `img.zoom`, `img.zoom.close`, `img.scroll.hint`); sem dúvida de tradução. O nome acessível do recolhimento é o texto visível mais o nome do case, como o `a11y.case_toggle`.
- Homologação visual detalhada preservada para as etapas HV e a 10.5D.H (a 10.5D.H foi depois encerrada por transferência; ver a seção da 10.5D.R1).
Implementação (decisões técnicas internas, sem mudança de contrato):
- Dados dos cases em `src/data/cases.ts` (estrutura, grupos de contribuição, imagens e dimensões); textos só em `src/i18n/<idioma>/work.json`, gerados das chaves aprovadas.
- `Section.astro` ganhou o slot `wide` (largura do contêiner abaixo da grade de colunas) para os cartões.
- Imagens: cada figura tem as duas versões (`.pt-br` e `.en-us`) com `loading="lazy"`; a do idioma inativo fica em `display: none` e não é requisitada (provado por requisições de rede nos dois idiomas). Os SVGs entram como `<img>` (sem script e sem referências externas, verificado em teste); as fontes do texto interno caem nas fontes do sistema.
- Ampliação e recolhimento só aparecem com JavaScript (`hidden` no HTML). A ampliação não abre modal nem muda a URL.
- `src/scripts/cases.ts` reposiciona o case sob o header durante a expansão animada (`ResizeObserver` nos cases, até `duration.expand` mais 100 ms), porque perto do fim da página não há rolagem suficiente antes de a expansão terminar; rolagem, toque ou tecla do usuário encerram o reposicionamento. O case chega revelado, sem os 14 px da revelação. A duração é lida do CSS em ms ou s (o CSS minificado traz `.4s`).
- Revelação por rolagem na introdução, na nota e em cada case, como na Experiência.
- A transição de `::details-content` é desligada explicitamente com movimento reduzido (a regra global não alcança o pseudoelemento).
Valores novos pelo método do A13 (a homologar na HV.02): `caseGapCompact` (20 px), `casePaddingCompact` (22/20/6 px), `caseBlockGap` (`clamp(24px, 3vw, 44px)`, medido a 1440 e 768), e os inferidos `caseLimitPaddingX` (20 px), `caseFigurePadding` (10 px) e `chipPadding` (6/10 px). Larguras das figuras inferidas: 900 px para a figura principal de uma galeria e 820 px para a figura única. Valores inferidos do movimento e dos tons no A7 (`design-tokens.json`).
Revisão independente (sem achado crítico ou alto), aplicado: folga lateral de 6 px no corpo dos cases para o anel de foco não ser recortado por `::details-content`; reposicionamento também quando o navegador já abriu o case (alvo interno, como `#fig-*`); clique no link do fragmento já presente na URL segue a navegação nativa (o Tab seguinte vai ao summary) e cliques com modificadores não são interceptados; reposicionamento sem espera com movimento reduzido e cancelado também por `pointerdown`; ao ampliar uma tela alta, o botão continua visível. Testes acrescentados para esses casos.
Para decisão do proprietário (não alterado): `aria-expanded` no botão de ampliar junto do rótulo que muda (A3); os quatro links do showcase com o mesmo nome acessível; molduras de diagrama focáveis mesmo sem rolagem (PROTOTYPE_NOTES 4.8); telas ampliadas a 200% até 619 px rolam sem a dica do A2 (o A2 cita diagramas); ao fechar, o par volta a duas colunas antes do fim da animação de altura.

## 2026-12-20: rodada complementar 10.5D.R1 e encerramento da 10.5D.H por transferência

Decisões do proprietário sobre os pontos da revisão independente:
1. O botão de ampliar mantém `aria-expanded` com o rótulo que muda (A3). Coerência verificada: o estado descreve a imagem controlada (`aria-controls` aponta a moldura, sempre presente) e o rótulo, a ação; estado, classe visual e nome mudam juntos (testes em `work.spec.mjs`).
2. Cada link do showcase tem o nome do case no nome acessível ("Estudo de caso completo no showcase (em inglês): <case>"), sem mudar o texto visível: o texto visível fica `aria-hidden` e uma variante `sr-only` por idioma começa por ele (mesmo padrão do summary e do recolhimento).
3. Molduras dos diagramas continuam focáveis mesmo sem rolagem (comportamento aprovado).
4. Telas ampliadas que transbordam (200% até 619 px de largura do valor) mostram a dica do A2 com texto próprio. Nova chave aprovada pelo proprietário em 2026-12-20: `img.scroll.hint.image`, "Role para os lados para ver a imagem inteira" / "Scroll sideways to see the whole image"; os diagramas mantêm `img.scroll.hint`. A chave foi acrescentada em 2026-12-20 aos documentos de conteúdo mantidos fora do repositório (só a linha da chave; a nota de contagem de chaves desses documentos não foi alterada).
A 10.5D.H foi encerrada por transferência: A2, A3, A4, A6 (cases), a dica das telas e a composição dos cases seguem pendentes nas subetapas HV indicadas em `docs/HOMOLOGACAO_VISUAL_FINAL.md`, sem homologação visual concedida e sem refinamentos estéticos antecipados.

## 2026-12-20: encerramento técnico da 10.5D e escopo das próximas rodadas

Encerramento técnico e commit local da 10.5D autorizados pelo proprietário, sem push (mensagem `FEAT: implementar projetos e cases profissionais`). A 10.5D não está homologada visualmente (10.5D.H transferida para a HV).
Escopo aprovado: 10.5E exclusivamente para Competências técnicas, em três subrodadas (10.5E.1 estrutura e conteúdo; 10.5E.2 etiquetas e ícones; 10.5E.3 responsividade e integração); ícones de categoria Lucide equivalentes aos dos mockups, apresentados ao proprietário antes da implementação; Kubernetes e Helm só como texto até a 10.6.H. Contato e rodapé são a 10.5F. Testes de navegação usam só seções implementadas; `#contact` não é criado de forma provisória.

## 2026-12-20: rodada 10.5E (Competências técnicas)

Decisões do proprietário: ícones Lucide `layers-2` (Data Pipelines), `network` (Data Modeling), `code-xml` (System Integration), `box` (Solution Architecture) e `sun` (Automation), aprovados como equivalentes aos dos mockups, inclusive o sol de Automation, que repete o glifo do botão de tema; Kubernetes e Helm só como texto até a 10.6.H.
Implementação (decisões técnicas internas, sem mudança de contrato):
- Textos só em `src/i18n/<idioma>/skills.json`, copiados das chaves aprovadas; as etiquetas vêm das listas aprovadas, separadas por vírgulas fora de parênteses ("AWS (ECR, Secrets Manager)" é uma etiqueta). "Orchest (proposta de arquitetura)" tem texto por idioma.
- `src/data/tech.ts` concentra os ícones de marca autorizados (FastAPI, TypeScript e MCP) e a separação das listas, usado pelos cases e por Competências; nos cases o resultado não muda (nenhum case lista MCP).
- Valores medidos nas capturas (método do A13, a homologar na HV.02): `layout.skillRow.paddingY` (28 px, alias `skillRowPaddingY`), `titleSize` (1,125rem, peso 600, linha 1,3), `chipPadding` (4 px 8 px; as etiquetas de Competências têm 27 a 28 px de altura contra 33 px nos cases); colunas com 24 px entre si e 16 px no contêiner estreito; 12 px entre o texto e as etiquetas.
- Testes de navegação passam a usar só seções reais: as simulações de `#work`, `#skills` e `#contact` foram retiradas; `#contact` serve apenas como destino ainda inexistente. A regra de Contato forçado no fim da página continua coberta pelos testes unitários de `nav.js` e será testada no navegador com a seção real na 10.5F.
Divergência apontada: as etiquetas dos cases seguiam a 0,78rem também até 760 px, enquanto o `DESIGN.md` prevê 0,75rem em todas as etiquetas até 760 px (10.5D). Corrigida no encerramento da 10.5E (ver abaixo).
Revisão independente da 10.5E (sem achado bloqueante ou alto), aplicado: carga direta em `#skills` testada numa página nova; matriz compara a largura de conteúdo usada pela consulta de contêiner; cor dos ícones testada nos dois temas; árvore de acessibilidade sem o outro idioma também em PT; troca de idioma com a página aberta; sem JavaScript, textos PT visíveis, EN ocultos e ícones presentes; ícone de marca recusado se o SVG tiver mais de um `path`, outro elemento gráfico ou transformação; descrições de tokens e do A6 atualizadas. Não aplicado: teste unitário de `splitTech` e `iconPath` (módulo TypeScript com importações `?raw` do Vite, fora do alcance do `node --test` sem nova dependência; coberto pelo build e pelos testes de navegador).

## 2026-12-20: rodada 10.5E.R1 (padronização dos ícones de tecnologia)

Decisão do proprietário: aprovado o inventário de 22 tecnologias e 24 etiquetas e as quatro recomendações. Toda etiqueta tem ícone genérico do Lucide (nenhum logotipo de marca); os ícones de marca FastAPI, TypeScript e MCP foram retirados; Git e Bash com genérico (sem obrigação de crédito); as duas etiquetas da AWS com `cloud`. A pendência de marca de Kubernetes e Helm (10.6.H) foi encerrada pela adoção de genéricos, sem homologação visual.
Investigação (2026-12-20, leitura das páginas oficiais; o mapeamento está em `DESIGN.md` 11):
- Linux Foundation (Kubernetes, Helm; o cncf/artwork remete a ela): "A logo should not be displayed with color variations"; logotipo em sites que promovam serviços só com permissão escrita.
- AWS: uso legítimo "in plain text only (no logos)". Docker: "word Marks (but not logo marks…)". Meta (React): o nome, "not the stylized wording or the logo". GitHub: "prior written permission"; proíbe mudar a cor.
- PSF (Python): mudar as cores exige permissão. Metabase: "Please don't modify it, including adjusting colors". dbt Labs: logotipo só com permissão escrita (PDF decodificado; conferir antes de qualquer reintrodução).
- OData: ícone oficial em cor; cinza só se a cor for inviável. Git: logotipo CC BY 3.0 (crédito). Bash: Free Art License 1.3 (crédito).
- Snowflake, Snowpark, Orchest, FastAPI, MCP, Vite e JavaScript: sem autorização verificável; TypeScript e Tailwind CSS: tolerado ou ambíguo; SQL: sem logotipo.
- Simple Icons (CC0) e Devicon (MIT) licenciam arquivos, não marcas.
Implementação (decisões técnicas internas): mapa único `TECH_ICONS` em `src/data/tech.ts`, por nome da tecnologia sem o qualificador entre parênteses; o build falha se uma etiqueta não tiver ícone ou se o ícone diferir entre idiomas; 14 px, traço de 1,5 px que não escala, `currentColor`, `aria-hidden`. `public/icons/tech/` removida após verificar que só `src/data/tech.ts` a referenciava; manifesto, testes de ativos, `THIRD_PARTY_NOTICES.md` (histórico com avisos MIT mantidos para as cópias no histórico do Git) e `DESIGN.md` 11.1 (SHA-256 completos) atualizados.
Correção de atribuição: o aviso do Feather citava só `moon`; também derivam do Feather `arrow-up-right`, `chevron-down`, `chevron-up`, `minimize-2` e `x` (rodadas anteriores) e `code`, `database` e `server` (10.5E.R1). Lista corrigida e coberta por teste unitário contra o `LICENSE` do pacote.

## 2026-12-20: encerramento da 10.5E e da 10.5E.R1

Decisão do proprietário: resultado técnico da 10.5E e da 10.5E.R1 aprovado, sem homologação visual; antes do encerramento, corrigida só a divergência tipográfica das etiquetas dos cases até 760 px, que passam a 0,75rem como prevê o `DESIGN.md` (token novo `layout.chip.sizeCompact`, `--chip-size-compact`; nenhum outro valor, ícone, texto ou componente alterado). Teste de navegador confere cases e Competências a 1440, 761, 760 e 390 px (0,78rem e 0,72rem acima de 760 px; 0,75rem nas duas até 760 px; mesma família, peso e espaçamento). Pendências visuais de ícones, legibilidade, espaçamentos e quebras de linha seguem para as HV correspondentes (`docs/HOMOLOGACAO_VISUAL_FINAL.md`). Commit único local de encerramento autorizado, com a mensagem "FEAT: implementar competências técnicas e padronizar ícones".

## 2026-12-21: rodada 10.5F (Contato e rodapé)

Decisões do proprietário: (1) o ano do aviso de direitos é gerado no build, com o HTML completo sem JavaScript; (2) o filete do rodapé reproduz o degrau suave do mockup homologado, e a descrição do `DESIGN.md` foi corrigida; (3) os direitos ficam em uma linha quando há espaço, sem transbordar em telas estreitas ou com texto ampliado. Sem e-mail nem formulário; currículo só no hero.
Implementação (decisões técnicas internas, sem mudança de contrato):
- `Contact.astro` e `SiteFooter.astro` (fora do `main`); textos em `src/i18n/<idioma>/contact.json` e `footer.json`, copiados das chaves aprovadas. O build falha se um destino de contato diferir entre idiomas ou se o aviso de direitos não tiver ano de referência.
- Links na mesma aba, com nome acessível por idioma que contém o texto visível; `hreflang="en"` só no showcase.
- `Section.astro` ganhou `stickyLabel` (padrão `true`); só o Contato usa `false`, como prevê o `DESIGN.md` 4.
- `#contact` agora é seção real: os testes de destino inexistente usam outro fragmento ou removem a seção só dentro do teste, e a regra de Contato forçado no fim da página é testada no navegador.
Carga direta de `#contact` a 390 px: a página às vezes para 87 px antes do fim. Causa medida: a troca da fonte encolhe a página de 8851 para 8300 px depois do alinhamento, e a ancoragem de rolagem do Chrome ajusta a posição além do necessário; em 25 cargas por variante, parou antes em 19 e em 12 com a ancoragem e em nenhuma com `overflow-anchor: none`. As outras quatro seções param a 80 px do topo nas três larguras medidas (390, 768 e 1440 px). Comportamento mantido e registrado para a HV; nenhuma correção foi aplicada, porque desligar a ancoragem afetaria a página inteira.
Revisão independente da 10.5F (sem achado bloqueante ou alto), aplicado: causa acima medida; carga direta testada com limite por largura (fim da página a 768 e 1440 px; até 90 px a 390 px, com anotação no relatório); transbordamento conferido também à esquerda; largura do logo do rodapé testada; redação de `AGENTS.md` e `README.md`.

## 2026-12-21: encerramento técnico da 10.5F

Decisão do proprietário: resultado técnico da 10.5F aprovado, sem homologação visual. Commit único local de encerramento autorizado, sem push, com a mensagem "FEAT: implementar contato e rodapé do portfólio".
1. `overflow-anchor: none` não é aplicado à página inteira.
2. A rolagem na carga direta de `#contact` no mobile vai para a HV.12, que busca uma solução localizada e sem regressões.
3. O transbordamento com texto a 200% (ferramentas do header e títulos `h2` a 390 e 320 px) é correção obrigatória de acessibilidade antes da homologação final e do deploy. A rodada dessa correção ainda não foi definida.

## 2026-12-21: roadmap até a publicação

Decisão do proprietário:
- 10.5G: refinamento editorial, acessibilidade, texto a 200% e metadados.
- 10.5H.1: transições suaves entre seções, acionadas pela rolagem, com revelação progressiva de títulos, conteúdos e divisores, sem interferir na rolagem nativa.
- 10.5H.2: pipeline com transferência contínua no lugar das duas passadas, pulsos alternados nas entradas e saídas, brilho discreto do núcleo, controle acessível de pausa e suspensão fora da janela ou com a aba inativa.
- 10.5H.3: grade pontilhada do hero responsiva ao cursor (afastamento, iluminação e retorno), só no hero e com ponteiro preciso, preservando grade, máscara e faixa diagonal.
- 10.5H.4: fluidez, consumo de recursos, deslocamentos de layout e acessibilidade das animações. 10.5H.H: validação técnica das animações.
- 10.5I: validação integrada. 10.6: dispositivos físicos. HV.01 a HV.15: depois da 10.6 e antes da 10.7. 10.8: sem escopo definitivo.
Sem biblioteca de animação; sem JavaScript e com `prefers-reduced-motion`, tudo continua funcionando. A implementação da 10.5H dependia de nova autorização (H.1 e H.2 autorizadas em 2026-12-21). Todas as pendências anteriores e seus critérios de aceite continuam valendo.
A 10.5H.2 altera regras vigentes do A7: "duas passadas e depois repouso" e "nunca decora em loop contínuo" (`DESIGN.md` 6). Os textos só mudam quando a implementação for autorizada. Textos alterados na implementação da 10.5H.2 (2026-12-21).
O proprietário aprovou visualmente a identidade geral e a composição do portfólio completo, incluindo o currículo, sem substituir as homologações detalhadas.

## 2026-12-21: rodada 10.5G

1. **Editorial:** `about.fact1` com o texto definido pelo proprietário nos dois idiomas, igual no conteúdo aprovado externo. No case de saúde, por decisão do proprietário: `hc.type.qualifier` passa a "Projeto autoral" / "Project I developed" e `hc.contrib.scope`, a "Desenvolvi o projeto, da ingestão e da modelagem ao Data App." / "I developed the project, from ingestion and modeling to the data app." Na Experiência, `exp.dadosfera.data.4` segue o mesmo padrão ("desenvolvi o projeto" / "I developed the project"). As contribuições conjuntas do case seguem listadas, sem mudança. Os currículos mantêm a redação anterior, por decisão. Currículos não alterados.
2. **Texto a 200%:** breakpoints em `em` e consultas de contêiner de texto em `rem` (mesmos valores com a fonte padrão), `overflow-wrap: break-word` no `body`, título de seção que desce para baixo do número quando a palavra não cabe, medidas do header que não passam da barra de 64 px, menu com rolagem interna, hero que também empilha pela largura do contêiner em `rem` (`72.5rem`, só com texto ampliado) e legenda das figuras com largura limitada. Medido com a fonte padrão do navegador em 32 px. O defeito era maior que o registrado: também atingia o header de 861 a 1100 px, o nome no hero a partir de 1280 px e textos dos cases. Com a fonte padrão, a geometria ficou idêntica à do commit `cdbbef3` em 24 combinações (12 larguras, dois idiomas), fora o texto alterado.
3. **Metadados:** descrição, autor e Open Graph aprovados, em PT-BR no HTML estático, mais `og:type`, `og:url`, `favicon.ico` e `apple-touch-icon`. `noindex` mantido. Imagem de compartilhamento própria, `public/brand/og-image.png` (1200 x 630), homologada pelo proprietário no lugar do `logo.png`, cujos segmentos brancos somem em fundo claro.
4. **`theme-color`:** `#0B0F14` no escuro e `#F6F7F5` no claro, lidos dos tokens e atualizados no script do `head` e ao trocar o tema. A P5 continua aberta.
Revisão independente da 10.5G (sem achado bloqueante ou alto), aplicado: hero com fonte de 24 e 32 px em janelas largas; folga para o anel de foco no menu; `100vh` como alternativa a `100dvh`; testes do menu e dos títulos mais precisos. Revisão do complemento, aplicado: hero em quatro colunas mantido na janela de 1280 px com barra de rolagem clássica.

## 2026-12-21: decisões da 10.5H

1. Movimento contínuo permitido só no pipeline, como exceção à regra "nunca decora em loop contínuo" (`DESIGN.md` 6).
2. Textos do botão: "Pausar animação" / "Retomar animação" e "Pause animation" / "Resume animation".
3. Botão discreto, só com ícone, acessível por teclado, no canto inferior direito do pipeline.
4. A pausa vale só durante a visita atual, sem gravação no navegador.
5. H.1, reforço de 4 s: passa a valer só se o script de revelação não rodar. Antes, revelava todas as seções 4 s depois da abertura, e quem ficava mais tempo no Hero não via transição alguma.
6. H.1, implementação (sem dependências): `data-reveal` no divisor, no rótulo e no corpo (filete vertical) de `Section.astro` e nos blocos do Sobre; divisores desenhados com `transform` sobre a borda transparente, sem mudar medidas. O módulo de scripts da página está a poucos bytes do limite de 4 KB que o Astro embute no HTML: a H.2 e a H.3 vão ultrapassá-lo, o que tira o script do HTML e se liga à P5. Decisão do proprietário (2026-12-21): o JavaScript de aplicação pode ir para arquivo próprio quando necessário, pelo processamento nativo do Astro; o script crítico de tema e idioma continua no `head` e a P5 segue aberta.
7. H.1, revisão independente (sem achado crítico ou alto), aplicado: transição de 200 ms da borda dos cartões, perdida desde a 10.5D porque a regra de revelação a substituía; divisores na impressão; testes de falha real do script e de carga direta em um case.

8. H.2, escolhas do proprietário (2026-12-21): até 760 px o botão fica logo abaixo do desenho, à direita, no espaço já vazio; fluxo em velocidade constante, com partidas alternadas; a pausa congela os pulsos onde estão.
9. H.2, implementação: o JavaScript de aplicação passou do limite do Astro e saiu do HTML para um arquivo em `/_astro/` (os scripts do `head` e do header continuam embutidos; P5 aberta). Pulsos e botão dependem de `data-pipeline-ready`: sem o script não há movimento contínuo sem controle.
10. H.2, revisão independente (sem achado crítico ou alto), aplicado: pulsos alinhados ao trocar de versão do desenho, atrasos na folha de estilo em vez de `style` no HTML (P5), impressão estática e testes com script lento. Fica registrado: com o header em falha e o arquivo da aplicação lento, a recuperação do header espera esse arquivo. A verificar na 10.5H.4 e na 10.6: troca de versão do desenho em Firefox e Safari e volta à tela depois de imprimir.
11. H.2, baseline de consumo para a H.3 e a H.4 (2026-12-21; Chrome sem janela, renderização por software, WSL2 com 8 núcleos; CPU somada de todos os processos do navegador, em % de um núcleo; amostras de 4 s, só comparáveis no mesmo ambiente). Resultado técnico aprovado pelo proprietário, com as limitações acima.

| Largura | Estado | Quadros/s | Thread principal | CPU |
|---|---|---|---|---|
| 1440 px | pipeline em movimento | 60 | 5,5% | 33,9% |
| 1440 px | pausado | 60 | 2,1% | 7,7% |
| 1440 px | fora da janela | 60 | 2,3% | 7,7% |
| 390 px | pipeline em movimento | 60 | 6,6% | 31,1% |
| 390 px | pausado | 60 | 2,5% | 10,2% |
| 390 px | fora da janela | 60 | 2,4% | 8,5% |

12. H.3, escolhas do proprietário (2026-12-21): a luz ciano fica só nos pontos, sem halo no fundo; a pausa do pipeline para também a grade. Raio de 120 px e afastamento de até 6 px são valores iniciais, sujeitos à validação visual.
13. H.3, implementação (sem dependências): a grade do CSS continua sendo a do repouso e o fallback; um canvas a substitui só enquanto há ponto fora do lugar, e `requestAnimationFrame` só é pedido enquanto algum se move. `devicePixelRatio` até 2. A máscara é aplicada ponto a ponto no canvas, com os raios e o centro lidos do CSS (`--dots-mask-size`, `--dots-mask-at`): como máscara do CSS sobre o canvas, custava cerca de 25 pontos de CPU a mais. O canvas fica depois do texto no HTML: antes dele, o Chrome trocava a suavização das letras a cada interação. Por isso a grade não reage atrás do logo e do texto.
14. H.3, consumo (mesmo ambiente e método do item 11, 1440 px, amostras de 3,5 s; mouse em movimento contínuo, o pior caso). Sem deslocamento de layout em nenhum caso; na H.2, com o mouse em movimento e o pipeline ativo, 36,2%.

| Estado | Quadros/s | Thread principal | CPU |
|---|---|---|---|
| tudo em repouso | 60 | 2,0% | 7,7% |
| só o pipeline | 60 | 5,2% | 33,4% |
| só a grade, com o mouse em movimento | 60 | 12,0% | 49,8% |
| pipeline e grade | 60 | 14,6% | 67,6% |
| pipeline e grade, densidade 2 | 60 | 22,7% | 89,6% |
| pipeline e grade, 1920 px | 60 | 17,1% | 75,8% |

15. H.3, revisão independente (sem achado crítico ou alto), aplicado: comparação automática do canvas com a grade do CSS em densidade 1 e 2, inclusive na borda da área parada; retorno à grade do CSS se faltar a máscara ou se o contexto do canvas se perder (comprovado no Chrome na H.4, item 20); densidade relida ao trocar de monitor; toque em aparelho híbrido não apaga a reação ao mouse. Fica registrado: ao pausar, os pontos voltam ao lugar aos poucos (cerca de 1 s; 0,7 s desde a H.4), enquanto os pulsos congelam; caneta não aciona a grade.

16. H.3, resultado técnico aprovado pelo proprietário (2026-12-21), com as áreas paradas atrás do logo e do texto e as limitações registradas: medições só no Chrome com renderização por software (repetidas na versão final: 68 a 70% com pipeline e grade juntos, 90% em densidade 2); falta medir com placa de vídeo, em Firefox e em Safari; recuperação do contexto do canvas não testada em navegador (feita na H.4, item 20).

17. H.4, diagnóstico (2026-12-21). Medido em Chrome com renderização por software e com a placa de vídeo do computador (Intel Iris Xe, por D3D12 no WSL2, em tela virtual). Os 90% em densidade 2 do item 16 (86,5% no método do item 19, com navegador aquecido e mediana) são da renderização por software: o navegador recompunha na CPU o canvas do hero inteiro a cada quadro. Com a placa, a densidade não pesa. Sem tarefa longa, sem deslocamento de layout e sem crescimento de memória em nenhum estado; repouso, pausa, fora da janela e segundo plano ficam entre 2 e 11%. O pipeline sozinho custa 32 a 33% em software e 37% com a placa, onde o maior item é a apresentação do quadro, fixa para qualquer animação.
18. H.4, otimização aplicada: o canvas cobre só a região em uso, em células inteiras, com folga de 4 células, e só cresce até o repouso (redimensionar a todo momento custava caro com a placa de vídeo); posição por `transform`, porque mudar `left` e `top` a cada região contava como deslocamento de layout (0,1); eles guardam só a origem, medida com o canvas oculto; a grade do CSS sai só dessa região (`--grid-hole`); ponto a menos de 0,15 px do lugar é dado como parado. Avaliadas e descartadas por falta de ganho: canvas sem aceleração e folga menor. Densidade continua limitada a 2: um limite menor deixaria o ponto do canvas diferente do ponto do CSS nas telas de densidade 2.
19. H.4, antes e depois (mediana de 3 amostras de 2 s, navegador aquecido, versões alternadas, 1440 px, pipeline e grade juntos, mouse em movimento; CPU em % de um núcleo), repetido na versão final. As duas versões ficam em 60 quadros por segundo, com 95% dos quadros em até 16,8 ms, sem tarefa longa e sem deslocamento de layout na interação (o 0,0104 que aparece em parte das cargas é a troca de fonte, igual desde a H.2). Em software com densidade 2, uma das sete amostras da H.4 teve quadro de 33 ms; a repetição não teve nenhum. O ganho é da renderização por software; com a placa as duas versões empatam, dentro da variação das amostras.

| Cenário | H.3 | H.4 |
|---|---|---|
| software, densidade 1 | 66,0% | 61,1% |
| software, densidade 2 | 86,5% | 73,1% |
| placa de vídeo, densidade 1 | 59,1% | 59,6% |
| placa de vídeo, densidade 2 | 59,6% | 59,6% |

20. H.4, compatibilidade: Firefox 159 e WebKit 27.2 do Playwright instalados fora do repositório, com autorização do proprietário; WebKit automatizado não substitui o Safari em aparelho real (10.6). Nenhum defeito do site nas animações. A suíte do projeto continua só no Chrome: parte dos testes usa recursos exclusivos dele. Na versão final, os testes que falham neles (25 no Firefox, 13 no WebKit) são do teste, não do site: protocolo exclusivo do Chrome, abertura do menu por mouse seguida de teclado, zero negativo, aspas no nome da fonte, arredondamento, contorno incluído na medida do SVG, espera de fontes sem JavaScript e o ponto em que cada navegador começa a carregar imagens; adaptados fora do repositório, passam (menos o da seção oculta à força, abaixo). Texto a 200% verificado nos dois, sem transbordar nas 12 larguras: no Firefox pela fonte padrão do navegador; no WebKit por simulação (fonte raiz e pontos de quebra ajustados), porque ele não expõe essa configuração. No Firefox, uma seção oculta à força não devolve o foco ao botão de menu; o site não tem esse caso. Recuperação gráfica comprovada no Chrome ao encerrar o processo da placa de vídeo: a grade do CSS reassume e a reação volta.
21. H.4, acessibilidade das animações contínuas: um só botão para pulsos, brilho e grade (WCAG 2.2.2), menos de um ciclo por segundo (2.3.1), nome nos dois idiomas, foco preservado; movimento reduzido, impressão, falha do script e carregamento interrompido sem conteúdo invisível (`tests/e2e/motion.spec.mjs`).
22. H.4, revisão independente (sem achado crítico ou alto), aplicado: origem do canvas alinhada à tela quando cai em meio pixel (1441 px com densidade 1,5 borrava os pontos), com teste. Não aplicado: cancelar `contextlost`, porque em canvas 2D isso impede a restauração, ao contrário do WebGL. Medido e descartado: logo fora da área parada. Revisão complementar da versão final: só ajustes de comentário e registro. Canvas e grade do CSS iguais em 18 combinações de largura e densidade, inclusive ímpares e fracionárias; em densidade 1,1 a diferença chega a 6 em 255, imperceptível.
23. H.4, contornos finos do pipeline com falhas na placa de vídeo: são do driver gráfico virtual do WSL2 (Mesa `d3d12`), não do SVG nem do CSS. Com o mesmo Chrome e a mesma página parada, o desenho sai íntegro com outro driver (`llvmpipe`) e com o `d3d12` sem rasterização pela placa; quebra só com o `d3d12` rasterizando, igual na H.2. Nada mudou no site. Não foi possível capturar no Chrome do Windows; conferir em tela real na 10.6.

Para as próximas subrodadas, sem antecipar: H.2 experimenta pulsos simultâneos e alternados, com fluxo contínuo natural e controle de pausa; H.3 afasta suavemente os pontos próximos ao cursor, com iluminação ciano localizada e discreta; H.4 cuida de integração, desempenho e acessibilidade. A H.2, a H.3 e a H.4 foram autorizadas em 2026-12-21.

## 2026-12-21: encerramento da 10.5H e da 10.5H.H

O proprietário aprovou o encerramento técnico da 10.5H, com as limitações registradas (itens 1 a 23 acima), no commit local `56af079`. A 10.5H.H fica encerrada por transferência, sem homologação visual: a homologação das animações acontece depois da implementação completa e da validação em aparelhos físicos (10.6). O A7 vai para a HV.04, a HV.08 e a HV.13. Critérios, pendências e limitações preservados em `docs/HOMOLOGACAO_VISUAL_FINAL.md` ("Pendências trazidas da 10.5H.H").

## 2026-12-21: 10.5I, plano e 10.5I.1 (navegadores)

Decisões do proprietário:
1. `@axe-core/playwright` 4.14.1 aprovado como dependência de desenvolvimento para a I.2, depois de conferir versão, licença, integridade e transitivas. Não instalado na I.1.
2. `make validate-browsers`, separado do `make validate` e obrigatório ao fim de cada subrodada.
3. P4: ao trocar o idioma, preservar a posição do bloco em leitura, com foco, cases, URL e estados (I.3).
4. A10: controles comuns inteiros à vista; moldura maior que a janela pode ficar em parte coberta, com indicador perceptível e navegação funcional (I.2).
5. Foco por mouse segue o navegador; quem passa ao teclado precisa ver o indicador. Investigar antes de alterar.
6. P5: só a preparação da análise, na I.5.
7. Header no carregamento interrompido: diagnosticar e apresentar a solução antes de implementar.
8. 10.5I.H só como aceite técnico; critérios visuais nas HV.

I.1, classificação das 38 falhas da suíte (25 no Firefox, 13 no WebKit), nenhuma verificação retirada:

| Causa | Firefox | WebKit | Tipo | Tratamento |
|---|---|---|---|---|
| Fonte ampliada pelo protocolo do Chrome (`text-resize`) | 10 | 10 | específico do Chromium | preferência real no Firefox; simulação no WebKit, com geometria idêntica à real quando aplicada no Chrome |
| Aspas no nome da fonte (`foundation`, `technical-page`) | 3 | 3 | medição | primeira família comparada por igualdade |
| Fonte em 1/60 px (`skills`) | 3 | 0 | medição | valor exato que o Firefox deve produzir, sem tolerância |
| `document.fonts.ready` sem JavaScript (`reveal`, `sections`) | 3 | 0 | limite da ferramenta | leitura do estado das fontes |
| Contorno somado à caixa do SVG (`pipeline`) | 1 | 0 | medição | geometria do desenho, nos três navegadores |
| Zero negativo (`contact`) | 1 | 0 | medição | normalizado |
| Imagem preguiçosa pedida mais perto da tela (`work`) | 1 | 0 | diferença legítima | rolar até a imagem só no Firefox |
| Menu pelo mouse e Enter (`contact`, `sections`) | 2 | 0 | real (REAL-1) | caminho só de teclado e caminho misto em testes separados |
| Seção de destino oculta (`header`) | 1 | 0 | real (REAL-2) | sintoma registrado |

Além delas, um teste da rolagem com movimento reduzido (`hero`) passava ou falhava no Firefox conforme o momento: exigia o salto já no quadro seguinte ao clique, e o Firefox navega de forma assíncrona. Agora exige que não haja posição intermediária em 40 quadros, nos três; o quadro seguinte continua exigido no Chrome e no WebKit. O teste de troca de densidade, antes só do Chrome, roda nos outros por simulação, e o de deslocamento da grade ganhou uma verificação que não depende do Chrome.

Comportamentos reais do Firefox, sem correção na I.1 (seis testes de `header.spec.mjs` com o sintoma registrado por `knownFailure`, a decidir na I.2):
- **REAL-1:** menu aberto com o mouse e Enter sem nenhum Tab: a seção recebe o foco sem indicador. Com um Tab antes, o indicador aparece nos três navegadores.
- **REAL-2:** destino oculto: o foco vai ao botão de menu e a navegação nativa o retira em seguida. O site não tem seção oculta.
- **REAL-3** (novo; a suíte não o cobria): até 860 px, depois de ir pelo menu a uma seção sem controles (Sobre e Competências), o Tab volta ao começo da página. Afeta quem usa só o teclado. Pela navegação do desktop não acontece.
- **REAL-4** (Chrome; achado ao fechar a I.1): o site foca a seção outra vez logo depois do foco nativo; um Tab entre os dois é desfeito (23 de 120 com Tab imediato; 0 de 120 sem o foco extra). O teste espera esse segundo foco; a espera sai quando a causa for corrigida na I.2.1.
- REAL-2 e REAL-3 têm a mesma causa provável: `SiteHeader.astro` move o foco (`setTimeout` de 0) antes de o Firefox terminar a navegação por fragmento; numa cópia do build, esperar 150 ms resolveu os dois. A REAL-1 sumiu numa cópia com `focusVisible`, que não pode valer para quem usa só o mouse. São pistas, não a correção.

Prova de detecção: 17 defeitos propositais em cópias do `dist/` fora do repositório, todos acusados pelos testes correspondentes em Firefox e WebKit; os testes de falha conhecida acusaram quando o defeito sumiu.

Revisão independente da I.1 (sem achado crítico ou alto), aplicado: só o sintoma de cada falha real é aceito, com pré-condições valendo também no Firefox (antes, `test.fail` aceitaria qualquer falha); na revisão complementar, o sintoma passou a ser medido antes, para que erro de seletor ou de página não conte como falha conhecida, e o resumo passou a mostrar o total por navegador; testes interrompidos contados como não executados; tolerância do teste de 12 larguras da grade reduzida de 0,01 para 0,001 px (a rolagem no Firefox muda até 0,00006 px); resumo sem "OK" quando há falha conhecida. Não aplicado: comparar a lista inteira de fontes, porque o teste original também só conferia a primeira, e agora por igualdade. A suíte de Firefox e WebKit usa 3 processos; o teste de rolagem corrigido passou 30 de 30 vezes nessa carga.

## 2026-12-21: 10.5I.2 (acessibilidade)

I.1 aprovada e encerrada; I.2 autorizada (I.2.1 a I.2.5), com instalação exata de `@axe-core/playwright` 4.14.1. Commit da I.2 e início da I.3 só com autorização.

**Foco (REAL-1 a REAL-4 corrigidas; testes normais, sem falha conhecida).** Causa raiz: o site focava a seção por conta própria depois do clique no menu. A navegação nativa por fragmento já leva o foco à seção e posiciona o próximo Tab nos três navegadores. No Firefox, que navega depois do clique, o foco extra chegava antes e o Tab voltava ao começo; no Chrome, chegava depois e desfazia um Tab imediato.
- O site só recupera o foco que ficou sem lugar (destino oculto, ausente ou não focado), ao receber `hashchange`, sem espera fixa.
- Destino visível com o fragmento já atual fica com o foco nativo.
- Indicador: a seção aberta por link acionado pelo teclado recebe `data-keyboard-focus`. O sinal é `pointerType` vazio no clique; `detail` não serve, porque o Firefox informa 1.
- Destino oculto com o fragmento que já está na URL: não há `hashchange`; o site recupera o foco no ciclo seguinte (`setTimeout` de 0, uma vez, sem medir tempo). Funciona no Chrome e no WebKit; no Firefox, a navegação tira o foco depois, sem evento (REAL-2b; dispensada na 10.5I.2.R1, abaixo).

**axe 4.14.1** (MPL-2.0; só ele e `axe-core` 4.14.1 entraram no lockfile, integridade e assinaturas conferidas, sem script de instalação, ausente do `dist/`). Nenhuma violação A ou AA nos dois temas, dois idiomas, 1440, 768 e 390 px, nos estados página, animação pausada, menu, cases abertos e imagens ampliadas, em Chrome, Firefox e WebKit; sem exclusões.
- Incompletas: só `color-contrast` (fundo com gradiente ou pseudo-elemento), cobertas pela medição por pixels.
- Boa prática, fora de A/AA: `landmark-unique`, molduras de diagrama com o mesmo nome acessível em cases diferentes; resolvida na 10.5I.2.R1 (abaixo).
- Avaliação manual pendente: leitor de tela, contraste forçado, zoom do navegador; etapa de execução definida na 10.5I.2.R1 (abaixo).

**Contraste por pixels:** valores em `DESIGN.md` 2.3; nenhuma cor ou token mudou.

**Anel de foco nos cases (achado):** `::details-content` recortava as laterais do anel do link, das molduras e do botão de ampliar; a folga de 6 px da 10.5D ficava dentro do recorte e não tinha efeito. Agora recorta só na vertical, e a folga saiu. Geometria do conteúdo idêntica em 12 larguras, dois temas, com e sem ampliação.

**A10:** o Firefox deixava controles até 19 px abaixo da janela e molduras que cabiam na tela em parte sob o header. `src/scripts/focus-visibility.ts` completa a rolagem depois do Tab: o que cabe no espaço livre (entre o header e o fim da janela; o painel do menu aberto também contava, até a 10.5I.2.R1) fica inteiro, com o anel; o que não cabe precisa mostrar ao menos metade desse espaço, senão o topo vai para logo abaixo do header. Com rolagem suave, espera o `scrollend` (ou 1,5 s) para não interrompê-la. Nenhum controle cortado em Tab e Shift+Tab, em cinco cenários e com texto a 200% (simulado no WebKit).

**Menu recolhido aberto (achado):** Shift+Tab levava o foco a controles inteiramente atrás do painel, nos três navegadores. O contrato do menu (CONTENT_ARCHITECTURE 3) define quando ele fecha, e perder o foco não está entre os casos; por isso o painel aberto passou a contar como área coberta na rolagem depois do Tab, sem mudar o contrato. Substituído na 10.5I.2.R1 pelo fechamento do painel (abaixo).

**Revisão independente (sem achado crítico ou alto), aplicado:** ícones medidos pela tinta real, com o motivo de cada exclusão; nada visível deixa de ser medido em silêncio; o percurso A10 exige a volta completa e nenhum controle esquecido; marca de teclado limpa quando o foco não chega; 24 posições de rolagem para o header. Dois testes antigos corrigidos: o do anel nos cases supunha o recorte na caixa do corpo e passava com o anel cortado (agora acusa a versão anterior); o do par de cases media durante a revelação e falhava 2 em 20 no Firefox também na versão anterior.

**Revisão complementar (sem achado crítico ou alto), aplicado:** a correção de A10 interrompia a rolagem suave das âncoras quando o Tab vinha logo depois (o controle acabava na borda de baixo, e não centralizado como o navegador o põe); a isenção de "parte secundária" de ícone ficou só para o segmento `.k-pipeline` do logo; o teste do medidor achou e corrigiu um defeito dele (o preto `rgb(0, 0, 0)` era tomado por transparente); contraste por pixels também em EN a 768 px; hover e pressionado exigem medição. Limite: com o menu aberto em paisagem (844x390) o painel ocupa 353 px e os controles ficam só em parte visíveis (31 a 37 de 44 px); a correção é a decisão de fechar o painel quando o foco sai dele. Teste intermitente anterior corrigido: barra do card lida no meio da transição no WebKit (0,000004), agora com espera pelo valor exato.

**Prova de detecção:** foco extra, marca de teclado, recorte do anel, visibilidade, contraste sólido e em gradiente, controle sem nome, imagem sem alternativa e rolagem suave interrompida (no Chrome e no WebKit; o Firefox não a interrompia): todos acusados em cópias do `dist/`.

## 2026-12-21: 10.5I.2.R1 (ajustes finais da I.2)

O proprietário aprovou o resultado técnico da I.2 e as três recomendações.

**Menu recolhido fecha quando o foco sai** (muda o contrato do menu, CONTENT_ARCHITECTURE 3, por decisão do proprietário). O conjunto é o header inteiro, e não só o painel: entre os links e o botão de menu ficam PT, EN e tema, e o Shift+Tab que vem do conteúdo passa pelo botão e pelas ferramentas antes dos links. Fecha no `focusin` fora do header, sem mover o foco (a ordem de Tab e Shift+Tab é a nativa; nada volta ao botão), venha o foco do teclado, do leitor de tela, de clique ou de toque. Clicar no conteúdo que recebe foco (`main` e seções, `tabindex="-1"`) fecha o painel: segue a letra do critério aprovado. Clique em área que não recebe foco (texto do rodapé, fundo do header) não move o foco e não fecha; fechar também nesses casos ampliaria o contrato (não feito). Uma primeira versão mantinha o painel aberto no clique; a revisão independente apontou que isso contrariava o critério e deixava o painel aberto com leitor de tela por toque, e ela saiu. Botão de menu, clique em link, clique com modificador, Esc, âncoras e redimensionamento seguem como antes; clicar dentro do header não fecha. Com isso o painel saiu da área coberta de `focus-visibility.ts`. Em 844x390, antes 31 a 37 de 44 px visíveis: agora nenhum controle cortado em Tab e Shift+Tab, também a 390x844 e com texto a 200%, nos três navegadores.

**Molduras dos diagramas:** nome acessível = tipo da figura + título do case (`aria-labelledby`, textos existentes, nada visível mudou). Quando o tipo se repete no mesmo case (as demonstrações sintéticas), a legenda, que começa pelo tipo, entra no lugar dele. Os 9 nomes ficam únicos nos dois idiomas; o axe passa a exigir `landmark-unique` nos testes.

**REAL-2b dispensada** só no Firefox e só no cenário sintético (destino oculto cujo fragmento já está na URL), que não existe no site: nenhuma seção fica oculta. O teste fica no código com `test.skip` no Firefox e o motivo; o relatório o conta como não aplicável, não como aprovado. Chrome e WebKit continuam testando o caso; destinos existentes, ausentes, não focáveis e ocultos com fragmento novo seguem testados nos três. Limite: no Firefox, se um dia houver seção oculta navegável pelo menu com o fragmento já na URL, o foco se perde (sem evento para corrigir).

**Avaliação manual (leitor de tela, contraste forçado, zoom real do navegador):** execução na 10.6, com os dispositivos e sistemas reais (NVDA ou Narrador no Windows, TalkBack no Android, VoiceOver no iOS, temas de contraste do Windows, zoom de 200% e 400% no navegador); registro e homologação na HV.13. Não substituída pelos testes automatizados.

**Prova de detecção:** menu que não fecha (8 acusações por navegador) e moldura sem o título do case (12), em cópias do `dist/`, Firefox e WebKit. Testes diretos dos 9 nomes em PT e EN, com telas ampliadas e reduzidas; o teste antigo da árvore em EN passou a esperar o novo nome.

## 2026-12-21: 10.5I.3 (idioma, navegação e estados)

I.2 encerrada (`4c174a2`). I.3 autorizada em cinco subrodadas, com três decisões: 1-B (fração do bloco em leitura), 2-B (`?lang` atualizado só quando já existe) e contrato do menu sem ampliação.

**P4, causa:** os textos em PT e EN têm alturas diferentes, e tudo o que está acima da leitura muda de tamanho na troca. A ancoragem de rolagem do navegador compensa só em parte no Chrome e no WebKit, e nada no Firefox neste caso.

**P4, implementação:** `src/scripts/lib/reading.js` (regra pura, com testes unitários) e `src/scripts/reading-position.ts`. Fica no arquivo da aplicação, e não no script do header, que passaria do limite de 4 KB do Astro e deixaria de ser embutido (a suíte acusou): mede na captura do clique, antes de o header trocar o idioma, e corrige na subida do mesmo evento. Se o arquivo falhar, o idioma troca sem a correção. Mede o bloco, troca e corrige na mesma tarefa, com rolagem explícita e sem espera; não mexe em `overflow-anchor` (decisão da 10.5F; a exceção da R1, abaixo, vale só para a navegação pelo menu). As animações de entrada não entram na conta. Custo: até 3 ms na mediana da troca (20 a 22 ms no Chrome e no Firefox, 47 ms no WebKit, com todos os cases abertos). Sem `checkVisibility` (Safari anterior ao 17.4), usa a existência de caixa.

Maior deslocamento do bloco em leitura, em px, antes (`4c174a2`) → depois; 14 trocas por caso, movimento reduzido, imagens carregadas, 200% simulado no WebKit:

| Caso | Chrome | Firefox | WebKit |
|---|---|---|---|
| 320 px, página | 169 → 0 | 145 → 0 | 121 → 0 |
| 320 px, cases abertos e telas ampliadas | 1279 → 0 | 1228 → 0 | 473 → 0 |
| 320 px, texto a 200%, cases abertos | 2388 → 0 | 2388 → 0 | 2172 → 0 |
| 390 px, página | 125 → 1 | 125 → 0 | 101 → 0 |
| 390 px, cases abertos e telas ampliadas | 805 → 0 | 805 → 0 | 528 → 0 |
| 390 px, texto a 200%, cases abertos | 3123 → 0 | 3444 → 0 | 2766 → 0 |
| 768 px, página | 24 → 0 | 24 → 0 | 24 → 0 |
| 768 px, cases abertos e telas ampliadas | 80 → 0 | 419 → 0 | 79 → 0 |
| 768 px, texto a 200%, cases abertos | 1308 → 0 | 1308 → 0 | 1143 → 0 |
| 1024 px, página | 36 → 0 | 36 → 0 | 36 → 0 |
| 1024 px, cases abertos e telas ampliadas | 34 → 0 | 275 → 1 | 33 → 0 |
| 1024 px, texto a 200%, cases abertos | 568 → 0 | 587 → 0 | 385 → 0 |
| 1440 px, página | 48 → 0 | 36 → 0 | 48 → 0 |
| 1440 px, cases abertos e telas ampliadas | 17 → 0 | 44 → 0 | 17 → 0 |
| 1440 px, texto a 200%, cases abertos | 283 → 0 | 313 → 0 | 244 → 0 |

**Troca durante a rolagem suave do menu:** a primeira versão da correção parava a viagem no Firefox e no WebKit; agora, com uma âncora a caminho, o site não rola. Só conta como viagem se houve evento de rolagem nos últimos 150 ms: numa âncora já no destino, ou logo depois da chegada num Safari sem `scrollend`, a leitura é preservada. Limite, igual ao de antes: a rolagem nativa vai ao ponto calculado no clique, que pode diferir do início da seção pela mudança de altura dos textos. A interrupção pelo WebKit foi resolvida na R1 (abaixo).

**A11:** `?lang` atualizado com `history.replaceState`, inclusive com o armazenamento bloqueado; parâmetro inválido só é tocado depois de uma escolha. Voltar e avançar: ver a R1 (abaixo).

**Estados:** cases, telas ampliadas, pausa do pipeline, seção ativa, menu aberto, tema, foco, fragmento e histórico ficam na troca de idioma; a troca de tema não desloca a página.

**Revisão independente (sem achado crítico), aplicado:** o uso de `overflow-anchor` no `<html>` saiu; troca segura sem `checkVisibility` e com `replaceState` recusado; âncora parada; testes do limite da página com valor exato, da seção como referência, de um parágrafo conhecido e do menu aberto com a página rolada.

### 10.5I.3.R1 (ajustes finais, 2026-12-21)

O proprietário aprovou os resultados técnicos e as duas recomendações.

**Ancoragem durante a navegação pelo menu** (exceção aprovada à decisão da 10.5F, que segue valendo: nada de `overflow-anchor: none` permanente na página). `src/scripts/menu-travel.ts` suspende a ancoragem no `<html>` do clique num link do menu até a página ficar parada por 10 quadros, ou até a pessoa interromper (roda, toque ou tecla de rolagem), com limite de 1,5 s. Não vale para o logo nem para o link do hero, nem com movimento reduzido, e não rola a página. Arrastar a barra de rolagem não tem evento próprio: aí valem a parada ou o limite. A carga direta de `#contact` (HV.12) não muda. O `scrollend` não serve de sinal: o WebKit emite um logo depois da troca, com a rolagem em curso. No WebKit, a viagem com troca de idioma parava no meio em 28 de 40 medições; agora, em nenhuma. No logo e no link do hero, a interrupção do WebKit continua possível.

**WebKit automatizado não é o Safari.** Os testes usam o WebKit 27.2 do Playwright, que tem ancoragem de rolagem. As tabelas públicas de compatibilidade não indicam `overflow-anchor` no Safari estável até o 26.5: nele, a suspensão não teria efeito, e a causa da interrupção também não existiria. Falta conferir no Safari real (10.6, HV.12).

**Idioma no histórico (comportamento aprovado).** Ao voltar ou avançar dentro da página, o idioma na tela continua o escolhido, e o `?lang` que a entrada já tiver passa a dizer o mesmo, com `replaceState`: nenhuma entrada nova, demais parâmetros e fragmento iguais. Vale também depois de recarregar no meio do histórico e com o armazenamento bloqueado. Entrada sem `?lang` não ganha o parâmetro; `?lang` inválido só é tocado depois de uma escolha feita desde o último carregamento. Num novo acesso, o `?lang` explícito da URL prevalece (A11). Limite: se o navegador recarregar por completo uma entrada antiga (voltar de outro site sem a página em memória, por exemplo), é um novo acesso, e vale o `?lang` que ela tinha.

**O defeito que o WebKit não acusava** (modo suave tomado como viagem): naquela posição, a ancoragem do WebKit devolvia a página ao lugar durante a própria troca (36 px) e escondia a falta da correção do site. Medido com e sem ancoragem. Os dois testes passaram a desligá-la, para medir só o site, e o defeito é acusado nos dois navegadores.

**Ajuste nativo do WebKit na entrada dos blocos:** sem nenhuma troca de idioma, a ancoragem dele move a rolagem de 1 a 6 px enquanto um bloco entra na tela com animação (12 de 45 páginas); fez um teste falhar uma vez por 1 px. Com a troca, o erro final do bloco lido ficou em até 0,2 px (90 páginas). O teste espera a entrada terminar e segue exigindo posição exata.

**Preparo dos testes com cases abertos:** uma falha intermitente no WebKit (5 em 200) vinha da preparação, antes de qualquer troca de idioma. Ela fixava a altura da página 250 ms depois de abrir os cases, no meio da animação de abertura (350 a 510 ms no WebKit). Agora espera a altura ficar parada por 300 ms e exige que haja imagens carregadas; nenhuma verificação do comportamento mudou. Depois do ajuste, 150 repetições sem falha.

**Encerramento (2026-12-22):** medições repetidas na versão final, 184 trocas por navegador (as cinco larguras, os três estados, interrupção e fim da página): erro máximo de 0,5 px em Chrome, Firefox e WebKit, sem salto posterior. `make validate` com 443 testes de navegador aprovados; `make validate-browsers` sem falha nova, com um cenário não aplicável no Firefox (REAL-2b, já dispensada). Segunda revisão independente sem bloqueio; os três pontos baixos, todos em testes, foram corrigidos.

**Prova de detecção:** 15 defeitos em cópias do `dist/`, todos acusados no Firefox e no WebKit: os nove anteriores (sem correção, bloco errado, correção durante a viagem, modo suave tomado como viagem, `checkVisibility` obrigatório, `?lang` não atualizado, nova entrada no histórico, voltar sem ajuste e ajuste sem escolha) e seis da R1 (ancoragem não suspensa, devolvida só no limite, nunca devolvida, interrupção ignorada, suspensa fora do menu e voltar depois de recarregar). Os dois cenários antes não aplicáveis no WebKit agora são testes normais.

## 2026-12-22: rodada 10.5I.4 (tipografia, etiquetas, tokens e comparação com as capturas)

Decisões do proprietário: corrigir só violações de tokens, contratos ou regras documentadas, com as divergências estéticas transferidas para as HV; preservar os tamanhos e espaçamentos documentados das etiquetas; medir o carregamento das fontes e só propor.

**Corrigido (regra escrita, sem mudança de contrato):** listas dos cases em `bodyCompact` (`Case.astro`) e fundo `zoomBg` no botão de ampliar (`CaseFigure.astro`). Teste em `work.spec.mjs`, que falha no código anterior.

**A5:** todo texto num papel tipográfico, salvo as ênfases de peso e o nome da categoria registrados no `DESIGN.md` 3.2, em 12 larguras, dois temas e dois idiomas; só Hanken Grotesk e JetBrains Mono desenhadas (Chrome, 390 e 1440 px).

**A6:** etiquetas uniformes em Chrome, Firefox e WebKit: ícone de 14 px, traço de 1,5 px, 6 px até o texto, uma linha, 8 px entre etiquetas; 6/10 px de preenchimento nos cases e 4/8 px em Competências.

**Limites de largura:** sem rolagem horizontal da página, com cases abertos, em 22 larguras nos dois lados de cada ponto de quebra (320 a 1440 px), PT e EN. Os limites das galerias e a largura mínima do diagrama divergem ou têm fontes em conflito (`docs/HOMOLOGACAO_VISUAL_FINAL.md`); ver o encerramento, abaixo.

**Carregamento das fontes (Chrome; proposta, nada implementado).** Em carga normal **com a página aberta no topo**, deslocamento acumulado (CLS) de até 0,040, abaixo de 0,1; os links diretos saltavam também em rede normal (medido na 10.5I.5). Com rede lenta simulada (150 ms e cerca de 200 KB/s), a carga direta de `#contact` chega a 0,67 a 390 px e 0,22 a 1440 px, com a posição final correta. O preload sozinho não reduz o deslocamento. Uma fonte de reserva com `size-adjust` o leva a 0,001 e 0,002 em `#contact`, e a 0,019 e 0,002 na abertura da página. O ajuste foi calculado para a DejaVu Sans, a reserva deste computador: Windows, macOS, Android e iOS pedem fatores próprios, ainda não medidos. Transferido para a 10.5I.5 (abaixo).

**Validação (2026-12-22):** `make validate` com 444 testes de navegador aprovados e nenhuma vulnerabilidade; `make validate-browsers` sem falha nova em Firefox e WebKit (REAL-2b não aplicável no Firefox, já dispensada). Revisão independente sem bloqueio; os pontos de documentação foram corrigidos e os que dependem de decisão estão em `docs/HOMOLOGACAO_VISUAL_FINAL.md`.

**Encerramento (2026-12-22):** o proprietário aprovou os resultados técnicos e decidiu:
1. Manter temporariamente os limites atuais das galerias (619 px); a divergência com o `DESIGN.md` 5.2 e com os tokens é decidida na HV.10 e na HV.11.
2. Manter a largura mínima e a rolagem dos diagramas no tablet, pela legibilidade; confirmar na HV.06 e na HV.11.
3. Levar o diagnóstico e a proposta da fonte de reserva para a 10.5I.5: o CLS de 0,67 em rede lenta é pendência técnica, não só estética.
4. As demais divergências seguem para as respectivas HV. Nada foi homologado visualmente.

## 2026-12-22: rodada 10.5I.5 (carregamento, header, segurança, metadados e inventário)

Decisões do proprietário: aprovar a fonte de reserva ajustada e o tratamento próprio do Firefox, se justificado; executar o script do header logo depois dele e atualizar o contrato da 10.5B.4; documentar a CSP sem aplicá-la; reservar canonical, `robots.txt`, `sitemap` e 404 para a 10.7, preservando o `noindex`; reunir as pendências num só documento.

**Fontes de reserva (I.5.1).** Três `@font-face` só com `local()`, em `global.css`, iguais a `font.fallback` nos tokens (o `npm run check` agora confere pilhas e faces). Nenhum arquivo nem dependência nova; a aparência com as fontes definitivas não muda.
- Fatores: largura dos textos do site na Hanken dividida pela da Arial, 100,05% até o peso 550 e 94,65% acima. Quatro faixas não melhoraram o resultado, nem o ajuste da altura (`ascent-override`), que o Safari não aceita.
- Mono: a JetBrains tem 0,6em por caractere, como Menlo, DejaVu Sans Mono, Liberation Mono e Courier New. Sem ajuste; evita a Consolas, mais estreita (0,55em).
- Roboto (Android) e Menlo (macOS) entraram sem medição: V-01 em `docs/PENDENCIAS.md`.
- **Firefox:** enquanto a primeira família da pilha carrega, ele não ativa outra `@font-face` ainda sem uso e pula a reserva: sem o tratamento, 575 px de diferença, como antes. Três caracteres invisíveis em pseudo-elementos, só no Firefox (`@supports (-moz-appearance: none)`), a ativam antes da primeira pintura.

**Header (I.5.2), substitui em parte a 10.5B.4.** O script saiu do módulo do fim do HTML e roda embutido e bloqueante logo depois do `</header>` (`src/scripts/header.ts`, com a checagem de tipos de sempre; `src/scripts/lib/inline-script.js` o monta no build com o TypeScript do projeto e mantém `lib/nav.js` como fonte única da seção ativa). O registro anterior dizia que a troca de layout não aparecia em uso normal; com CPU 4x mais lenta ela aparecia em todas as cargas a 390 px, até com cache quente (141 para 64 px, CLS de 0,18). Contrato novo:
1. HTML parado **antes** do script, falha dele ou ausência de JavaScript: lista de links visível, nenhum controle inoperante (10.5B.4, igual).
2. HTML parado **depois** do script: header pronto, com menu, idioma e tema funcionando. Se o destino do link ainda não chegou, o menu fecha e o foco vai ao botão.
3. Ao fim do HTML, rótulos, título e seção ativa são reaplicados conforme o idioma em vigor. Se o idioma foi trocado antes de o arquivo da aplicação chegar, o `?lang` da URL é acertado quando ele chega (A11).
No WebKit automatizado, com o HTML parado nada é pintado; os controles respondem ao mouse e ao teclado. No Firefox, às vezes um quadro é calculado entre o CSS e o script, com o header pendente, e não se observou pintura dele: com 800 ms de trabalho acrescentados ao script só para medir, isso ocorreu em 27 de 90 cargas e nenhuma pintou antes de o header ficar pronto; no controle, com o HTML parado antes do script, a pintura apareceu em 12 de 12.

**Medições (Chrome; versão final; maior CLS em 8 cargas por condição: topo, `#experience`, `#work` e `#contact`; fontes e header somados).** Rede lenta: 150 ms e cerca de 200 KB/s. Windows simulado: fontes reais do Windows no navegador do Linux.

| Largura, rede, CPU, cache | Linux antes | Linux depois | Windows simulado antes | Windows simulado depois |
|---|---|---|---|---|
| 390, normal, 1x, frio | 0,311 | 0,000 | 0,167 | 0,001 |
| 390, normal, 4x, frio | 0,340 | 0,000 | 0,179 | 0,001 |
| 390, normal, 4x, quente | 0,340 | 0,000 | 0,179 | 0,000 |
| 390, lenta, 1x, frio | 0,674 | 0,008 | 0,170 | 0,009 |
| 390, lenta, 4x, frio | 0,698 | 0,008 | 0,185 | 0,009 |
| 390, lenta, 4x, quente | 0,340 | 0,000 | 0,179 | 0,000 |
| 1440, normal, 1x, frio | 0,199 | 0,001 | 0,031 | 0,019 |
| 1440, normal, 4x, frio | 0,199 | 0,000 | 0,000 | 0,000 |
| 1440, lenta, 1x, frio | 0,220 | 0,008 | 0,018 | 0,020 |
| 1440, lenta, 4x, frio | 0,220 | 0,008 | 0,018 | 0,020 |

Com cache quente e CPU normal, 0 antes e depois; a 1440 px, com CPU lenta e cache quente, 0,014 antes e 0 depois no Linux. Nas cargas em rede normal, o valor de antes varia de uma medição para outra (até 0,842 nas intermediárias), porque depende da ordem de chegada dos arquivos. A primeira pintura não ficou mais lenta (a 390 px em rede lenta, mediana de 488 para 436 ms). Firefox e WebKit não medem CLS; diferença de altura da página na troca das fontes, a 390 e 1440 px: Firefox no Linux de 575 e 309 para 0; Firefox no Windows simulado de 154 e 71 para 46 e 68; WebKit no Linux de 575 e 310 para 62 e 11 (não acha o negrito pelo nome; não representa o Safari).

**Firefox com Windows simulado, antes inconclusivo:** o isolamento do processo do Firefox impedia a leitura das fontes simuladas, e a página era desenhada sem glifos (1em por caractere). Com a leitura liberada só para essa pasta, no navegador do teste, as medidas acima passaram a valer. As anteriores foram descartadas.

**Achado fora do escopo:** os links diretos para cases (`#work-<slug>`) deslocam a página de 0,16 a 0,91, igual antes e depois. O case abre depois da pintura. T-03, corrigido na 10.5I.6 (abaixo).

**Limitação do `#contact` (10.5F, HV.12):** a causa era a troca das fontes. A 390 px, parou antes do fim em 3 de 40 cargas antes e em nenhuma de 40 depois.

**Segurança e metadados (I.5.3):** estratégia, limites do GitHub Pages, troca dos cinco atributos `style` e testes em `docs/SEGURANCA_E_PUBLICACAO.md`. Nada aplicado. **Inventário (I.5.4):** `docs/PENDENCIAS.md`.

**Validação:** `make validate` com 461 testes de navegador e 57 unitários aprovados, nenhuma vulnerabilidade e nenhum termo restrito; `make validate-browsers` sem falha nova: Firefox com 456 aprovados e 5 não aplicáveis (REAL-2b e os quatro de CLS, que só o Chrome mede), WebKit com 457 e 4. Revisão independente em três passadas, sem bloqueio; achados corrigidos, entre eles o `?lang` depois de uma troca de idioma antecipada e os pseudo-elementos do Firefox fixados no topo. Um teste da 10.5H (`reveal.spec.mjs`) passou a esperar a página inteira antes de contar os blocos: a contagem dava zero sem nenhum bloco lido. Medido só em Linux e em Windows simulado: aparelhos reais na 10.6 (V-01). Nada homologado visualmente.

**Testes não aplicáveis, classificados um a um (encerramento, 2026-12-22).** Nenhum conta como aprovado.

| Teste | Navegadores | Classe | O que cobre o risco | O que fica sem cobertura |
|---|---|---|---|---|
| CLS, 390 px, rede normal | Firefox e WebKit | Limitação de medição: `layout-shift` e CPU limitada só existem no Chrome | Posição das seções no topo e do destino de `#experience` durante a troca das fontes; header pronto antes do resto da página | CPU lenta e cache quente |
| CLS, 390 px, rede lenta | Firefox e WebKit | A mesma | As fontes seguradas pelo teste reproduzem a chegada tardia | Rede e CPU lentas somadas |
| CLS, 1440 px, rede normal | Firefox e WebKit | A mesma | Como a 390 px | CPU lenta e cache quente |
| CLS, 1440 px, rede lenta | Firefox e WebKit | A mesma | Como a 390 px | Rede e CPU lentas somadas |
| REAL-2b, destino oculto com o fragmento já na URL | Só Firefox | **Falha real**, dispensada em 2026-12-21: o cenário não existe no site | Passa no Chrome e no WebKit; nenhuma seção fica oculta | O próprio cenário no Firefox (L-08) |

No WebKit, a tolerância é de 80 px, porque ele não acha o negrito da reserva no Linux (62 px medidos). O que falta fica em V-01 e V-02.

**Prova de detecção:** com o script do header devolvido ao fim do HTML, numa cópia, os testes falham em Firefox e WebKit. No Firefox, quem acusa é o teste da ordem de execução.

**Encerramento (2026-12-22):** o proprietário aprovou os resultados técnicos. Depois da validação completa mudaram só testes e documentos, sem alterar o build; repetidos os testes unitários e os de carregamento nos três navegadores. As validações em aparelhos físicos (V-01 a V-06) seguem pendentes. Nada foi homologado visualmente.

## 2026-12-22: rodada 10.5I.6 (links diretos para cases, roteiro da 10.6 e integração final)

Decisão do proprietário: abrir o case do fragmento antes da primeira pintura, sem animação só nessa abertura, preservando as animações normais e os contratos de fragmentos, histórico e foco; preparar o roteiro da 10.6; nenhuma funcionalidade nem refinamento estético.

**T-03 (I.6.1).** `src/scripts/case-arrival.ts`, embutido antes dos cases (`Work.astro`), observa a leitura do HTML e abre o case do link antes de pintá-lo. Vale para `#work-<slug>` e as nove figuras; outro id de dentro do case, que o site não usa em links, só é reconhecido quando lido.
- O navegador pode pintar no meio da leitura de um case. Por isso ele é reconhecido já na tag de abertura, também pelas figuras que contém (`data-case-figures`), e a linha da grade recebe `data-arrival` na mesma hora: tudo que chega a ser pintado já está na largura final. Ele fica oculto, com ou sem movimento reduzido, até o cabeçalho estar completo, porque tipo e ícone, posteriores no HTML, aparecem acima do título; se o HTML terminar antes disso, aparece assim mesmo.
- `data-arrival` no case: `instant` desliga as transições dele; dois quadros depois da abertura, `done` as devolve. `data-arrival-used`: a pessoa rolou, tocou ou teclou antes de `cases.ts` chegar, que então não reabre o case nem reposiciona a página.
- A posição final continua com `cases.ts`, e a rolagem até o fragmento, com o navegador, que só a faz no fim da leitura do HTML, para qualquer seção. Foco e histórico não são tocados.
- Sem JavaScript, o case fica fechado e abre pelo resumo, como antes. Sem o arquivo da aplicação, o case agora abre, e ampliar e recolher continuam ocultos.
- Limites: antes de a aplicação chegar, arrastar a barra de rolagem não conta como uso (não tem evento próprio), e um case fechado não reabre pelo link da Experiência. Imprimir no instante em que o cabeçalho do case ainda está chegando deixa esse case em branco.
- Descartado: um script depois dos cases. Em CPU lenta, o case chegava a ser pintado fechado, e a abertura animava (0,53).
- São agora três scripts embutidos: a CSP da 10.7 precisa de três hashes (`docs/SEGURANCA_E_PUBLICACAO.md`).

**Defeito achado na medição final e corrigido.** A primeira versão esperava o `<details>`, ou a figura, para abrir o case, e deixava a largura da linha só com o `:has()`, que o Chrome pode aplicar um quadro depois. Em cerca de 1 carga em 100 (1440 px, CPU 4x mais lenta, cache quente), o CLS ia de 0,31 a 0,68; as medições com poucas cargas não o viram, e o link para figura chegou a ser registrado como limite aceitável. Os testes com o HTML interrompido reproduzem isso sempre: na primeira leva, 12 de 14 reprovaram aquela versão.

**Defeito achado na revisão do encerramento e corrigido.** Com movimento reduzido, o case ficava à vista desde a tag de abertura, e o título podia descer quando tipo e ícone chegassem. Também, rolar ou teclar nesse intervalo devolvia a animação à abertura. Os cortes passaram a 48 (8 pontos, 3 larguras, 2 preferências de movimento); 18 reprovaram a versão anterior.

Maior CLS no Chrome, a 390 e 1440 px, com e sem movimento reduzido, rede normal e lenta, CPU normal e 4x mais lenta, cache frio e quente:

| Case | Antes (10.5I.5) | Depois |
|---|---|---|
| Real Estate | 0,708 | 0,003 |
| Healthcare | 0,910 | 0,020 |
| Analytics Assistant | 0,755 | 0,010 |
| Data Automation | 0,945 | 0,020 |
| As nove figuras | não medido | 0,075 (`#fig-hc-lookup`, 390 px) |

Repetições no cenário do defeito, na versão final: 1.330 cargas (520 com os 13 links, 250 só de `#fig-re-app` e 560 com sete links e mais carga simultânea), nenhuma acima de 0,1. Todas ficaram em até 0,020, menos uma de `#fig-re-app`, com 0,090: não se repetiu nas 330 cargas seguintes desse link, e a causa não foi identificada. Ao recarregar, com a rolagem restaurada, eram 78 de 120 cargas acima de 0,1 (até 1,065); agora nenhuma, até 0,020. O que resta nas figuras a 390 px vem dos botões de ampliar, que só aparecem quando funcionam. Topo e seções sem regressão, em Linux e em Windows simulado: até 0,008.

**Desempenho** (390 px, rede lenta, CPU 4x, mediana de 7 cargas): LCP do topo de 1.604 para 1.596 ms; do link direto, de 752 para 700 ms, com tarefas longas de 15 para 39 ms, porque o case agora abre durante a leitura do HTML. Transferência de 292 para 293 KB.

**Roteiro da 10.6 (I.6.2):** `docs/ROTEIRO_10_6.md`. Nada executado. Dependem do proprietário: os aparelhos disponíveis e o acesso deles ao site antes da publicação.

**Validação (I.6.3):** sobre o código final do site, `make validate` com 532 testes de navegador e 58 unitários aprovados, nenhuma vulnerabilidade e nenhum termo restrito; `make validate-browsers` sem falha nova: Firefox com 523 aprovados e 9 não aplicáveis, WebKit com 524 e 8. Depois disso só entrou o teste do HTML que termina antes do `<details>`, executado nos três navegadores com o resto do arquivo. Acessibilidade automatizada: axe A/AA em 12 combinações de tema, idioma e largura, em todos os estados, contraste por pixels, foco inteiro e nomes das molduras. CSP de três hashes conferida nos três navegadores. Revisão independente em quatro passadas, a última sem defeito que impeça o commit. Nenhuma dependência nova.

**Os 17 não aplicáveis, classificados (encerramento, 2026-12-22).** Nenhum conta como aprovado.

| Testes | Navegadores | Execuções | Classe | Sem cobertura |
|---|---|---|---|---|
| CLS do carregamento (`loading`): 390 e 1440 px, rede normal e lenta | Firefox e WebKit | 8 | Limitação instrumental: `layout-shift` e CPU limitada só existem no Chrome | CPU lenta e cache quente (V-01, V-02) |
| CLS da chegada aos cases (`case-arrival`): 390 e 1440 px, com e sem movimento reduzido | Firefox e WebKit | 8 | A mesma. A causa do salto é coberta nos dois pelos 48 cortes do HTML, que comparam a geometria | O valor do CLS e a CPU lenta (V-01, V-02) |
| REAL-2b, destino oculto com o fragmento já na URL | Só Firefox | 1 | **Falha real** do cenário sintético, dispensada em 2026-12-21: o site não tem destino oculto | O próprio cenário (L-08) |

**Encerramento e aceite técnico (10.5I.H, 2026-12-22).** O proprietário aprovou os resultados da 10.5I.6, autorizou o commit local único, sem push, e deu o aceite técnico da implementação completa, conforme as evidências disponíveis. Encerra a 10.5I e o aceite técnico de A5, A6, A10 e A11. O aceite **não** é homologação visual (HV.01 a HV.15 seguem todas pendentes), nem conformidade manual integral de acessibilidade, nem compatibilidade com aparelhos físicos e Safari real, ainda não testados (V-01 a V-06, na 10.6).

## 2026-12-22: 10.6 simplificada

- O proprietário aprovou o encerramento da 10.5I no commit `6937aef` e reduziu a 10.6: site estático pessoal, já muito validado. Escopo: Chrome do Windows, celular por emulação nas sete resoluções, e reuso das evidências automatizadas sem repetir suítes quando o código não muda.
- **Dispensas:** testes físicos em iPhone, Android, Mac e iPad; testes extensivos de bateria; instalação de navegadores; preview na rede, hotspot ou firewall; roteiro manual de 35 passos. Superam o roteiro anterior. Dispensa não é homologação: plataforma não testada não se declara homologada, nem há conformidade manual integral de acessibilidade.
- **Execução:** `docs/ROTEIRO_10_6.md`, sem alteração de código. Chrome real do Windows com perfil temporário, já removido, por ponte local; nada foi exposto na rede.
- **Achados, sem correção:** T-04 (ampliar sem efeito), T-05 (impressão), T-06 (contraste forçado) e L-13 (CLS sem folga). Os três primeiros escaparam das suítes: elas não comparavam o tamanho da imagem antes e depois em 1024 px, não olhavam páginas impressas nem o contraste forçado.
- **HV:** o proprietário navega no computador por `docs/ROTEIRO_HV.md`, envia capturas e pedidos; depois, subrodadas de ajuste. Nenhum refinamento estético foi antecipado.
- **10.6.H, 2026-12-22:** aceita com as limitações reportadas. O proprietário aprovou a composição visual geral, ressalvados os ajustes HV.R1 (animações), HV.R2 (conteúdo), HV.R3 (diagramas) e HV.R4 (T-04 a T-06). Não é a aprovação visual definitiva, que antecede a publicação.

## 2026-12-22: rodada HV.R

Pedido do proprietário depois da 10.6.H. Quatro subrodadas, cada uma com revisão independente; encerrada em 2026-12-22 com a homologação visual definitiva (abaixo).

- **Causa do pipeline parado:** o Windows do proprietário está com "Efeitos de animação" desligado, o Chrome informa `prefers-reduced-motion: reduce` e o site obedecia. Não era defeito de inicialização. O Playwright impõe "sem preferência" mesmo por CDP: para ler a preferência real, usar o protocolo direto.
- **HV.R1, decisões do proprietário:** controle único no rodapé para pipeline, cargo atual e grade; o padrão é o sistema, mas a pessoa pode ativar por cima dele; a escolha é lembrada no navegador (`kr-motion`) e apagada ao voltar ao padrão. Só o movimento contínuo tem essa exceção (`.motion-loop`).
- **HV.R2:** bloco "Limite" retirado, com as chaves `case.limit.label` e `da.limit` e o token `caseLimitPaddingX`. O case continua declarado como proposta no tipo, no resumo, nos títulos do detalhe, na legenda e no diagrama. Conteúdo aprovado externo sincronizado.
- **HV.R3:** variantes claras dos três diagramas, por decisão do proprietário (o pedido citava o Data Automation; os outros dois tinham a mesma necessidade). Substitui a decisão da 10.2.Z, "sem variante clara". Só cores mudam, por papel; as capturas das aplicações não foram tocadas.
- **HV.R4:** T-04 (tela única amplia a 200% até 900 px de conteúdo), T-05 (header só na primeira página, atalho oculto e entradas concluídas no papel) e T-06 (`CanvasText` no logo e sublinhado no idioma ativo). L-13 em monitoramento.
- **Correções finais (2026-12-22), resultados técnicos aprovados:**
  - **L-14:** o proprietário aceitou até 1 px só no cenário comprovado (WebKit, 320 px, texto a 200%, posição 3/6, para EN); os demais seguem exatos. Ao verificar o acúmulo, apareceu um defeito do site, igual em `a905afb`: com o destino em meio pixel exato, `Math.round` subia na ida e na volta (1 px por ida e volta; 20 px em 20). `nearestScroll` (`lib/reading.js`) passa a escolher o menor movimento no empate.
  - **Contraste forçado:** o traço da seção ativa ficava da cor do fundo no menu largo; passa a `LinkText` só nesse modo. No menu recolhido, a "/" já aparecia.
  - **Validação final (2026-12-22):** `make validate` OK (Chrome 546 de 546, unitários 60 de 60, `npm audit` com 0 vulnerabilidades) e `make validate-browsers` sem falhas (Firefox 533 e WebKit 534 aprovados; 13 e 12 não aplicáveis). Revisão independente sem achado grave.

## 2026-12-22: override de domutils

Decisão (correção pontual autorizada pelo proprietário; sem `npm audit fix --force`): `overrides` ganha `"domutils": "4.1.2"`, ao lado do `css-what`.
Motivo: GHSA-42h4-gpjh-8xhf (alta), GHSA-qx47-vpjg-465w, GHSA-f3vc-4w2g-4762, GHSA-5pwf-qwq7-cwxj e GHSA-pvqx-4ghw-x6gp, publicados na mesma data, em astro 7.4.14 → svgo 4.1.0 → css-select 6.0.0 → domutils 3.2.2; corrigidos a partir da 4.1.0. Entre a 4.1.0 e a 4.1.2 só muda a leitura de feeds.
Lockfile: domutils 3.2.2 → 4.1.2 e o que só ele usa (dom-serializer 2.0.0 → 3.2.0, entities 4.5.0 → 9.0.0, domhandler 6.0.1 e domelementtype 3.0.0 aninhados). Nenhuma outra dependência muda.
Compatibilidade: svgo com saída idêntica antes e depois em 17 SVGs e 21 seletores; ele passa o próprio adaptador ao css-select.
Risco residual: domutils 4 não exporta mais `isTag`, e o css-select 6 com o adaptador padrão falha com erro. O projeto não o usa assim, e o svgo nem é carregado (`experimental.svgOptimizer` desligado). Se um dia for preciso, avaliar css-select 7.
Remoção: testar retirando o override e regerando só o lockfile; retirá-lo de vez quando, sem ele, `npm ls domutils` resolver só versões ≥ 4.1.0 e `npm audit` continuar limpo.
Impacto: `package.json`, `package-lock.json`, `AGENTS.md`. Não integra o `dist/`.

## 2026-12-22: homologação visual definitiva e encerramento da HV.R

- **Concessão do proprietário:** aprovação definitiva da composição visual apresentada, com base nos PDFs que ele revisou e na validação dele das animações e do controle no rodapé. Encerra a HV.R e autoriza um commit local único, sem push nem deploy.
- **Evidências:** comparativos antes e depois das quatro subrodadas (fora do repositório), preview em `127.0.0.1:4177`, `make validate` e `make validate-browsers` sem falhas, revisão independente de cada subrodada e dos ajustes finais.
- **O que a concessão não muda:** aparelhos reais, Safari real, leitor de tela e temas de contraste do Windows seguem dispensados, e não testados; L-13 segue em monitoramento; L-14 e a compatibilidade do override de `domutils` (L-15) seguem como registradas.
- **Sem registro item a item:** o proprietário não citou as subetapas HV.01 a HV.15 nem as decisões marcadas em `ROTEIRO_HV.md` (L-02, L-03, L-04, A1, A13 e os refinamentos E). O site fica como está; a confirmação veio em seguida (HV.H, abaixo).
- Design, animações, textos e currículos ficam congelados até nova autorização.

## 2026-12-22: HV.H, decisões de publicação e rodada editorial

- **HV.H:** o proprietário encerrou HV.01 a HV.15 com a composição atual; L-02, L-03, L-04 (619 px nas galerias), A1, A13 e E-01 a E-08 ficam como estão. Dispensas continuam não testadas.
- **Publicação, decidido e não implementado:** MIT só para o código próprio, com textos, imagens, currículos e identidade visual reservados e as licenças de terceiros preservadas; endereço `https://kalloyer.github.io/`; deploy manual depois da validação completa; vulnerabilidade alta ou crítica bloqueia o deploy; auditoria integral do histórico antes de qualquer push; CSP por gerador próprio, sem dependência nova (confirmado); escopo da 10.8 como em `PLANO_PUBLICACAO.md` (confirmado).
- **ED.1 a ED.3:** textos aprovados, aplicados e publicados no showcase (`323f039`), com revisão independente: três grupos de contribuição no Real Estate, projeto desenvolvido pelo autor no Healthcare e individual contra coletivo no Analytics Assistant. "Project I developed" descreve o desenvolvimento, não propriedade intelectual exclusiva.
- **ED.4:** o proprietário revisou os PDFs do perfil do LinkedIn em PT e EN e confirmou a coerência de cargos, períodos, formação, idiomas e experiências principais. O perfil só muda com autorização explícita.

## 2026-12-22: alinhamento editorial (ED.4 e ED-05 a ED-08)

- **Resultado:** a redação sobre tipo de projeto e autoria foi revisada e alinhada no site, no showcase, no LinkedIn e nos currículos, com autorização do proprietário e conferência nos dois idiomas. Revisão independente sem achado fora do aprovado; nada foi publicado no feed nem avisado à rede. Registro resumido em 2026-12-23.
- **Healthcare:** projeto desenvolvido pelo autor, em contexto profissional. Validação da coleta do CFM, migração dos pipelines e capacitação do cliente são contribuições coletivas.
- **Real Estate:** o proprietário confirmou que executou a modelagem em camadas sob orientação técnica do time. No Data App, são individuais o filtro visual por usuário e a cobertura de testes e CI; os componentes de interface e a integração são compartilhados. Migração, integração de APIs e reorganização do DAG são participação ou entrega coletiva.
- **Analytics Assistant:** componentes gráficos individuais; integração coletiva.
- **Data Automation Architecture:** proposta de arquitetura, não implementada.
- **Currículos (ED-05):** autorizadas só as frases do Healthcare e da modelagem. Fontes e PDFs atualizados (abaixo).

## 2026-12-22: PDFs dos currículos (ED-05) e execução dos pipelines (ED-09)

- **Ferramenta (download autorizado pelo proprietário para esta geração):** Quarto 1.11.9 (Typst 0.15.1, a mesma versão dos PDFs anteriores), baixado do GitHub oficial para uma pasta temporária, com SHA-256 conferido, sem instalação nem dependência nova, e removido ao final.
- **Fidelidade:** os PDFs anteriores, regenerados das fontes antigas, saíram idênticos pixel a pixel aos publicados; no arquivo, só mudam a data e os metadados. Assim a comparação dos novos mede apenas o texto.
- **Resultado:** duas páginas por idioma; página 2 idêntica; na página 1 só mudam as linhas das duas frases autorizadas. Fontes, tamanhos, links e papel iguais. Hashes atualizados em `tests/fixtures/assets.sha256`.
- **ED-09:** o proprietário confirmou que "execução com dbt e Orchest" é rodar os pipelines com o time. Site (`re.contrib.shared.3`): "Execução dos pipelines com dbt e Orchest, em conjunto com o time" / "Running data pipelines with dbt and Orchest, together with the team". A modelagem segue como executada pelo autor, sob orientação. Showcase, caso 1, grupo "Shared with the team": "running data pipelines with dbt and Orchest", publicado em `5348dd3` com o diff aprovado e conferido no GitHub.

## 2026-12-22: ED.H, aceite da rodada editorial

- **Concessão do proprietário:** ED.H concedida, com base no parecer consolidado. Encerra a rodada editorial (ED.1 a ED.5 e ED-05 a ED-09).
- **Evidências:** portfólio em `4a37b8f` (local, sem push) e showcase em `5348dd3` (publicado, conteúdo servido idêntico ao commit); links do site para o GitHub e links internos do showcase válidos; 39 hashes de assets conferidos; nenhum termo restrito nos commits locais, no showcase nem no texto dos PDFs; 60 unitários e 546 testes no Chrome aprovados (3 processos), Firefox e WebKit sem falhas.
- **Limite:** o LinkedIn não foi reaberto nesta conferência; vale a da ED.4 e da ED-05 a ED-08.
- **O que a concessão não muda:** L-16 segue em monitoramento (a falha não se repetiu; causa não identificada); ED-04e fica para depois da publicação (`PENDENCIAS.md`); os textos da 404 ainda aguardam aprovação. Não autoriza iniciar a 10.7, enviar a `main` nem publicar.

## 2026-12-22: 10.7.1, licença, e textos da 404

- **Autorização:** o proprietário autorizou só a 10.7.1, sem commit, push nem deploy. Substitui a decisão de 2026-12-07 ("sem licença de reutilização por enquanto").
- **Escopo:** `LICENSE` com a delimitação antes do texto integral da MIT, para que o repositório inteiro não seja lido como MIT. Cobre o código de `src/`, `scripts/`, `tests/`, `Makefile` e as configurações da raiz. Reservados: textos (também os valores de `src/i18n/` e os trechos no código e nos testes), `docs/`, imagens, desenhos SVG dos componentes, currículos com as fontes, logo em qualquer forma e identidade visual. O que não estiver claramente coberto fica reservado.
- **Classificações feitas na implementação, apresentadas ao proprietário e incluídas no aceite:** `design-tokens.json` e os desenhos do pipeline e dos cases ficam reservados; o CSS, inclusive `global.css` e seus valores, é MIT sem condição adicional; a licença não dá direito ao nome, ao logo nem à identidade visual.
- **Inventário:** nenhuma incompatibilidade entre a MIT do código e as licenças de terceiros. LGPL e MPL só em ferramentas de build e teste, não distribuídas.
- **Correções nos avisos:** copyright do modelcontextprotocol/docs igual ao do arquivo de origem (estava traduzido e sem os anos); Liberation Sans, embutida nos PDFs, declarada; `panels-top-left` acrescentado aos ícones derivados do Feather (o teste só compara nomes atuais e não acusa renomeações); retirada a afirmação de que o CSS gerado mantém o aviso do Tailwind, que não se confirma no build.
- **Revisão independente:** nenhum bloqueante. Aplicado: retirada de uma condição extra sobre o CSS que contrariava a MIT; reserva limitada aos direitos do autor; `LICENSE` e README alinhados.
- **Aceite do proprietário (2026-12-22):** 10.7.1 aceita. P-09 aprovada: um arquivo de texto com os avisos de terceiros entra no site na 10.7.3, sem mudança visual. Não autoriza iniciar a 10.7.2 nem a 10.7.3, enviar a `main` nem publicar.
- **P-10, autoria do mockup:** o proprietário confirmou em 2026-12-22 que criou a imagem-base do mockup do Analytics Assistant. A P-10 continua aberta, antes da 10.7.7, só pela confirmação do direito de publicar as cinco reconstruções (`docs/design/IMAGE_INVENTORY.md`, seção 7).
- **Textos da 404 aprovados, a implementar só na 10.7.3:** "Página não encontrada" / "O endereço pode ter mudado ou não existir." / "Voltar ao início"; "Page not found" / "The address may have changed or may not exist." / "Back to home".

## 2026-12-22: 10.7.2, política de segurança de conteúdo

- **Autorização:** o proprietário autorizou o commit local da 10.7.1 (`478b070`) e a implementação da 10.7.2, sem commit, push nem deploy. **Aguarda a homologação dele.**
- **Aplicado:** integração própria no fim do build, sem dependência nova, com a política aprovada na 10.5I.5, sem nenhuma exceção. Hashes calculados sobre o HTML final; verificação que relê o `dist/` e falha o build. Detalhes em `docs/SEGURANCA_E_PUBLICACAO.md`.
- **Hero:** os cinco atributos `style` viraram `data-in` e cinco regras de CSS. Antes e depois iguais em geometria e em pixels, em 3 larguras, 2 temas e 2 idiomas, no Chrome, no Firefox e no WebKit; atrasos de 0,62 a 0,82 s nos três. Fora da política e do `data-in`, o HTML é o mesmo; no CSS entraram só as cinco regras.
- **Testes com a política ligada:** nenhum a desliga. Os que inseriam `<style>` ou imagem `data:` passaram a usar `adoptedStyleSheets` e `createImageBitmap`, com as mesmas asserções. A simulação de texto ampliado do WebKit confere a política servida antes de refazer os hashes, porque muda os scripts embutidos. Só os controles dos testes de bloqueio retiram a política, para provar que é ela que bloqueia.
- **O Tailwind lê também testes e documentos** ao gerar o CSS: um seletor como `[atributo]` seguido de `:visible`, num teste, criou uma regra inútil no CSS do site. Conferir o CSS do build quando um teste ou documento novo usar essa forma.
- **Revisão independente:** aprovada com ressalvas, todas aplicadas: `srcset` sem espaço depois da vírgula, `image-set()` com texto e endereço com escape no CSS, e a conferência da política na simulação do WebKit.
- **Validação:** build reproduzível; 69 unitários com a varredura de termos restritos; nenhuma vulnerabilidade; Chrome com 569 aprovados; Firefox com 555 aprovados, 13 não aplicáveis e 1 falha; WebKit com 556, 12 e 1. A falha do Firefox era do teste novo de formulário (`form.submit()` bloqueado lança exceção), corrigida e aprovada nos três. A do WebKit é a L-17, anterior a esta etapa e resolvida na rodada complementar, abaixo, com todas as suítes repetidas.
- **L-16:** não se repetiu; segue em monitoramento.

### Rodada complementar da 10.7.2: L-17

- **Autorização:** só a L-17 e a validação final da CSP; sem commit, push nem deploy. A 10.7.2 continua aberta até a homologação.
- **Causa demonstrada:** a espera do teste (`settle`) contava os quadros pedidos em 150 ms e tomava zero por "animação parada". Com o computador ocupado, o WebKit atrasou quadros em até 266 ms: o pedido seguia pendente, e o teste media no meio do caminho. Em 40 repetições sob carga, as 38 sem quadro pendente já tinham o valor final (4,13 px); as 2 liberadas com um quadro pendente mediram 1,98 e 2,82 px e chegaram depois a 4,13. O código da grade está certo e não mudou.
- **Correção, só no teste:** `settle` espera a página receber a última posição do cursor, nenhum quadro ficar pendente e dois quadros do navegador passarem sem novo pedido. É o próprio sinal de fim da grade, que só deixa de pedir quadros quando todos os pontos chegam. Sem espera fixa, repetição automática nem asserção menor; o limite de 15 s só encerra um laço que nunca para. Três esperas fixas de 200 ms no mesmo arquivo, antes de asserções de "não reage", passaram a usar a mesma condição: sob carga, poderiam aprovar uma regressão.
- **Prova sob a mesma carga** (4 processos de teste e 5 laços de CPU em 8 núcleos): WebKit com 80 de 80; antes, 22 de 28. Firefox e Chrome com 20 de 20 cada.
- **Prova de que ainda detecta regressões:** oito defeitos introduzidos em cópias fora do projeto, todos acusados: parar cedo, nunca parar, empurrão fraco, direção invertida, reação pela metade, não voltar, ignorar a pausa e o movimento reduzido, e reagir ao toque.
- **Revisão independente complementar:** aprovada com ressalvas de baixa severidade, todas aplicadas: escape e gradientes dentro de `image-set()`, comentário fechado com `--!>`, coordenada inteira do cursor e as três esperas fixas.
- **P-10 bloqueante:** por decisão do proprietário, nenhum push público que inclua as telas sem direito de publicação confirmado. Constatado na mesma rodada: os 10 arquivos das cinco telas já estão na `origin/main` desde o commit `10c2bfe` (2026-12-07), e as versões em inglês, no showcase público. O que fazer com o que já está público é decisão dele.
- **P-09:** segue prevista para a 10.7.3.
- **L-16 voltou:** `#experience` sem foco em 5 s (`sections.spec.mjs:578`), nas duas execuções do `make validate` da versão final. Já ocorria antes da política. Causa desconhecida; tentativas e hipótese descartada em `PENDENCIAS.md`. Nada foi alterado no teste nem no `header.ts`. Continua em monitoramento, com prioridade média; a próxima tentativa exige registrar o estado da página no teste, o que depende de autorização.
- **Validação final, sobre a mesma versão (código, testes e assets com o mesmo hash do começo ao fim):**
  - `make validate`: **não terminou verde em nenhuma das duas execuções**, 568 de 569 no Chrome cada, sempre pela L-16. Uma terceira execução da suíte do Chrome, sem alterações, passou com 569 de 569. O comando para na falha; auditoria de dependências (0 vulnerabilidades), ShellCheck e `git diff --check` foram conferidos à parte, e os 69 unitários passaram com a varredura de termos restritos.
  - `make validate-browsers`: Firefox com 556 aprovados e 13 não aplicáveis; WebKit com 557 e 12; nenhuma falha.

### Rodada 10.7.2.R2: L-16 e L-18 (2026-12-23)

- **Autorização:** investigar e resolver a L-16 e classificar a L-18, sem commit, push nem deploy. A P-10 continua aberta e bloqueante.
- **L-16, defeito do site:** com o menu recolhido, quem navegava por um link e reabria o menu antes de o navegador entregar o `hashchange` tinha o foco levado de volta à seção, e o painel se fechava. `recoverFocus` (`header.ts`) tomava por perdido qualquer foco num link da navegação, mesmo com o painel aberto. Afeta quem navega pelo teclado ou por leitor de tela, mais provável em aparelho ocupado.
- **Anterior à política:** com o mesmo cenário, 1 falha em 135 na `478b070` e 1 em 135 na versão com a política. Forçando a ordem dos eventos, o defeito aparece nas duas versões, no Chrome, no Firefox e no WebKit. A hipótese tinha sido descartada por engano na rodada anterior: aqueles testes acionavam o segundo link antes do `hashchange`, o que escondia o caso.
- **Correção:** uma condição em `focusIsLost`: foco num link só conta como perdido com o painel fechado. Os demais contratos (foco na seção, no botão se o destino não existe ou está oculto, Tab imediato, Esc) não mudam. O hash do script do header mudou sozinho no build.
- **Provas da L-16:** teste novo em `header.spec.mjs`, que força a ordem e falha nos três navegadores com o código antigo. No cenário com teclado e `hashchange` atrasado de 0 a 60 ms, 18 falhas em 149 antes e 0 em 198 depois. Duas regressões simuladas na recuperação do foco, ambas acusadas.
- **L-18, do teste, risco baixo:** se algo calcula o estilo antes de a folha do site chegar, o Chrome inicia os links com o azul padrão e faz a transição de 120 ms para a cor do site (12 de 12 forçando isso; 3 em 151 sob carga, também na versão anterior). O teste, que procura o pulso e a revelação, contava essa transição. Agora admite só ela, só sem JavaScript, e exige que termine; todo o resto continua proibido na primeira leitura. Com a transição presente, o teste antigo falha em 5 de 5 e o novo passa em 5 de 5; pulso e revelação ligados sem JavaScript são acusados. O CSS não mudou.
- **Visual:** antes e depois iguais em geometria e pixels, em 12 combinações por navegador.
- **Revisão independente:** aprovada; aplicada a sugestão de não admitir a transição com movimento reduzido. Resíduo antigo, sem ação: reabrir o menu e alargar a janela além de 860 px antes do `hashchange` ainda leva o foco à seção.
- **Validação final, sobre a mesma versão do começo ao fim:** `make validate` completo e aprovado: 570 no Chrome, 69 unitários com a varredura de termos restritos, nenhuma vulnerabilidade, ShellCheck e `git diff --check`. `make validate-browsers` sem falha: Firefox com 557 aprovados e 13 não aplicáveis; WebKit com 558 e 12. Sob a carga que causava as falhas: L-17 com 40 de 40 no WebKit; L-16 e L-18 com 90 de 90 no Chrome. **A 10.7.2 aguarda a homologação do proprietário.**

### Aceite da 10.7.2 e encerramento da P-10 (2026-12-23)

- **Aceite do proprietário:** 10.7.2 homologada, com as rodadas complementares e as correções da L-16, da L-17 e da L-18. As menções acima a homologação pendente ficam superadas.
- **P-10 encerrada:** o proprietário confirmou expressamente que as seis imagens demonstrativas dos projetos estão autorizadas para publicação no GitHub, no showcase e no portfólio. São as seis telas de `docs/design/IMAGE_INVENTORY.md`, seção 7, em dois idiomas (12 arquivos).
- **Evidências:** valem as da validação final registrada acima, feita sobre a versão aceita. Depois dela só mudaram documentos.
- **Limitação conhecida:** reabrir o menu e alargar a janela durante a navegação (L-19 em `PENDENCIAS.md`), sem correção nem reprodução em navegador.
- **Não testado:** Safari real e leitor de tela real.
- **Autorizado:** um único commit local, sem push nem deploy. A 10.7.3 não foi iniciada: só o plano, com quatro decisões em aberto, em `docs/PLANO_PUBLICACAO.md`.

## 2026-12-23: 10.7.3, metadados, página 404 e avisos de terceiros

- **Autorização:** implementar a 10.7.3 com as quatro recomendações do plano (português por padrão, títulos com o nome, sem controles, avisos citados em comentário), sem commit, push nem deploy e sem iniciar a 10.7.4.
- **Indexação:** canonical só na página principal, igual ao `og:url` e à única URL do `sitemap`; `robots.txt` permite a leitura; `noindex` nas duas páginas até a publicação e, na 404, também depois.
- **404:** os textos aprovados, a composição do hero sem o pipeline e os tokens existentes. Endereços absolutos, um link e nenhum script além do que já existia no `<head>`. O título em inglês usa o contrato que o script já tinha (`#site-header` com `data-title-en`), então o hash dele não mudou.
- **Avisos (P-09):** gerados no build a partir das licenças dos pacotes instalados e dos `OFL.txt`. O plano previa um arquivo fixo; gerado, ele nunca difere do que é distribuído. O texto de abertura e os rótulos, em inglês, são novos.
- **Uma só folha de estilo:** com duas páginas, o Astro dividiria o CSS e embutiria um `<style>` na 404, que a política recusa. Com `cssCodeSplit: false`, a página principal segue com um só arquivo; a ordem das regras mudou, sem empate de cascata que a afete.
- **Servidor de teste:** entrega a `404.html` com status 404 no endereço pedido, como o GitHub Pages.
- **Testes ajustados:** a conferência de recursos externos deixa de contar o canonical, que é um endereço, e a lista de links passa a exigi-lo; o manifesto de `public/` ganhou os dois arquivos novos.
- **Limitação:** num endereço inexistente com `?lang`, a volta ao início usa a preferência salva, e não o parâmetro, que por regra não é gravado.
- **Página principal preservada:** geometria e pixels iguais em 12 combinações por navegador, nos três; no Chrome, estilos calculados de todos os elementos e pseudo-elementos iguais em três larguras, com e sem JavaScript, com movimento reduzido, impressão e contraste forçado. O arquivo JavaScript é idêntico.
- **Regressões simuladas:** 16, todas acusadas (15 pelos testes, uma pelo build). Trocar o script do `<head>` muda o hash sozinho, e a política continua válida.
- **Revisão independente:** aprovada com ressalvas, todas aplicadas: a preferência do teste era regravada a cada página e escondia a perda dela na volta; um nome de teste prometia o divisor; um aviso desatualizado em `THIRD_PARTY_NOTICES.md`. Em contraste forçado, o divisor decorativo pode sumir, como no hero.
- **Validação final, sobre a mesma versão do começo ao fim:** `make validate` aprovado, com 601 no Chrome, 69 unitários com a varredura de termos restritos e nenhuma vulnerabilidade; `make validate-browsers` sem falha: Firefox com 588 aprovados e 13 não aplicáveis, WebKit com 588 e 13. Não testados: Safari real, leitor de tela real e o GitHub Pages real.

### Aceite da 10.7.3 e encerramento da P-04 e da P-09 (2026-12-23)

- **Aceite do proprietário:** 10.7.3 homologada, com a página 404 nas quatro combinações de idioma e tema, os metadados e a resolução da P-09. As quatro capturas foram revistas e aprovadas, sem ajustes.
- **Evidências:** valem as da validação final registrada acima, feita sobre a versão aceita. Depois dela só mudaram documentos, e o build refeito tem os mesmos arquivos, byte a byte.
- **Limitações mantidas:** a volta ao início a partir de um endereço inexistente com `?lang` usa a preferência salva; o divisor decorativo pode sumir em contraste forçado; o `noindex` fica nas duas páginas até a publicação autorizada.
- **Não testado:** GitHub Pages real (10.8), Safari real e leitor de tela real.
- **Autorizado:** um único commit local, sem push nem deploy. A 10.7.4 não foi iniciada: só o planejamento, a apresentar ao proprietário.

## 2026-12-23: 10.7.4, integração contínua, e piloto da validação

- **Autorização:** implementar a CI localmente e medir o piloto numa cópia, sem commit, push, deploy nem 10.7.5, e sem mudar os scripts oficiais antes da aprovação dos resultados. `actionlint` 1.7.12 usado uma vez, fora do projeto.
- **Workflow:** push na `main`, pull request e manual; dois jobs, com `make validate` e `make validate-browsers`; só leitura; uma action, `actions/checkout` v7.0.1, fixada por SHA; limites de 45 e 60 minutos. Execução em andamento só é cancelada em pull request.
- **Ambiente:** Node da `.nvmrc` pelo nvm da máquina; navegadores da versão do Playwright, porque o Chrome da máquina muda a cada semana; fontes Liberation e DejaVu, exigidas pelos testes de carregamento.
- **Política:** a primeira versão, por linhas, foi reprovada na revisão independente (aceitava `if: false` com outro recuo). Agora o arquivo inteiro é comparado com o aprovado, com regras nomeadas para o diagnóstico; 20 defeitos simulados, todos acusados pela regra esperada. A nova revisão aprovou, com ressalvas baixas.
- **CSS preservado:** o Tailwind leu o workflow e criou uma regra sem uso. Três linhas `@source not` em `global.css` tiram os arquivos da CI da leitura, e o `dist/` voltou a ser igual ao da 10.7.3, byte a byte.
- **CI simulada** com os passos do próprio arquivo, em clone limpo, ambiente vazio, 4 núcleos, Node e dependências baixados do zero: 601 no Chrome em 17 min; Firefox e WebKit com 588 aprovados e 13 não aplicáveis cada, em 19 min. Um teste quebrado e um `test.only` reprovam os respectivos comandos. A simulação usou o CSS com a regra a mais; a versão final tem o `dist/` e os testes de navegador já validados na 10.7.3.
- **Não conferido:** execução no GitHub, com a instalação dos navegadores e das fontes e o "Chrome for Testing"; a falha proposital lá, que exige uma branch temporária autorizada.
- **GitHub Pages, conferido por leitura:** fonte em GitHub Actions, nenhum deploy por workflow próprio e endereço respondendo 404.
- **Piloto, três execuções completas seguidas do `make validate`:** 11 min 19 s, 11 min 09 s e 10 min 38 s, contra 16 min 33 s (uma medição), com os mesmos 601 testes, nenhuma falha e o mesmo `dist/`. Três processos nos 593 testes comuns; um processo nos 8 de deslocamento de layout, com CPU limitada. Com as verificações rápidas primeiro, um espaço sobrando reprova em 4 ms, e não depois de 16 min. O `test.only`, que hoje passa com um teste só, é bloqueado.
- **Validação proporcional adotada** (`AGENTS.md`).

### Aceite local da 10.7.4 e scripts definitivos (2026-12-23)

- **Aceite do proprietário:** implementação local da 10.7.4 e resultados do piloto aprovados, com a aplicação definitiva das melhorias. A validação no GitHub continua pendente na P-05 e não está aprovada. Todo push segue exigindo a auditoria integral do histórico (P-08).
- **Aplicado:** dois grupos no Chrome, verificações rápidas primeiro e bloqueio de `test.only`. Diferença do piloto: os dois grupos sempre rodam, mesmo que o primeiro falhe, para não esconder resultados, e `test:e2e` continua servindo para um arquivo só.
- **Guarda:** `tests/unit/validation.test.mjs` exige os grupos complementares, nenhuma nova tentativa, `test.only` bloqueado e todo teste que limita a CPU ou a rede no grupo isolado, também por ajudante ou subpasta (achado da revisão independente, corrigido).
- **Cobertura:** a união dos grupos é a mesma lista de 601 testes, sem repetição; a lista do Firefox e do WebKit não mudou. Nenhum arquivo de `tests/e2e/` mudou, e o `dist/` é igual ao da 10.7.3, byte a byte. Por isso a suíte do Firefox e do WebKit não foi repetida.
- **Versão definitiva com quatro núcleos**, em clone limpo, pelos passos do workflow, três execuções seguidas: 11 min 44 s, 11 min 02 s e 10 min 35 s, contra 16 min 56 s com um processo só; 601 aprovados em todas. O teste comum mais lento levou 26 s, com limite de 90 s. A mesma configuração serve à CI, sem ajuste; não mudou o workflow.
- **Limitações:** a máquina do GitHub pode ser mais lenta que esta com quatro núcleos; falha do `npm audit`, inclusive de rede, agora aparece antes e impede os testes de rodar; com `test.only`, a reprovação leva cerca de 3 min, porque o segundo grupo ainda roda.
- **Encerramento local (2026-12-23):** o proprietário homologou a implementação local da 10.7.4 e a otimização definitiva, com um único commit local, sem push. As evidências e as limitações acima continuam valendo, e a P-05 segue pendente. A 10.7.5 não foi iniciada: só o planejamento, a aprovar.

## 2026-12-23: 10.7.5, workflow de publicação manual

- **Autorização:** plano e sete recomendações aprovados; implementação local, sem commit, push, deploy, mudança de configuração remota nem 10.7.6. Primeiro push só depois da 10.7.6 e da auditoria do histórico; validação remota separada da autorização de publicar.
- **Sete decisões:** validação inteira no próprio deploy; qualquer vulnerabilidade reprova, e exceção só com autorização; hash homologado obrigatório; trava enquanto a principal tiver `noindex`; ambiente com revisor e sem desvio por administradores, a configurar com autorização própria; artefato guardado por 30 dias; sem atestado de procedência.
- **Fluxo:** pedido, validação (o workflow da 10.7.4, agora também chamável), conferência do artefato, publicação e verificação no ar. O ensaio, que é o padrão, para antes de publicar. Só o job de publicação tem escrita, e nele não entra código do projeto.
- **Mesmo artefato:** o build testado no Chrome é guardado uma vez, baixado, comparado com o hash dos dois jobs e com o homologado, e entregue sem novo build. Depois, cada arquivo servido é comparado com ele.
- **Além do plano:** `actions/download-artifact` v8.0.2, por SHA, para conferir o próprio arquivo que seria publicado.
- **Proteções do GitHub:** revisor obrigatório, restrição de branch e bloqueio do desvio por administradores existem para repositório público em qualquer plano atual (documentação oficial). Hoje só a restrição à `main` está ativa.
- **Provas locais:** ensaio com o build real aceito; publicar com `noindex` e hash errado recusados; um site de teste sem `noindex` liberado; 48 endereços servidos localmente iguais ao artefato; arquivo trocado, ausente, 404 errada e redirecionamento acusados. 45 defeitos simulados nos dois workflows, todos acusados pela regra esperada.
- **Revisão independente:** nenhum caminho de publicação indevida; três achados médios e seis baixos, todos corrigidos (fila separada da CI, artefatos a apagar em caso de vazamento, teste do sinal de liberação e outros).
- **Site preservado:** `dist/` igual ao da 10.7.3, byte a byte; testes de navegador e scripts de validação sem mudança, por isso as suítes completas não foram repetidas.
- **Não conferido:** nada rodou no GitHub; lista em `docs/PUBLICACAO.md`, "A confirmar no GitHub".
- **Aceite (2026-12-23):** o proprietário homologou a implementação local, com um único commit local, sem push, e autorizou a 10.7.6 em modo de leitura, sem novo commit durante a auditoria. A P-05 segue pendente até a CI e o ensaio rodarem no GitHub.

## 2026-12-23: 10.7.6, auditoria final

- **Alcance:** os 36 commits da `main` até `0c163a5` (29 a enviar), com os 695 arquivos em todas as versões, inclusive os removidos, mensagens, autoria e metadados de imagens e PDFs. Só leitura no GitHub.
- **Sem achado:** termos restritos, segredos, e-mails, telefones, documentos e caminhos pessoais; identidade noreply em todos os commits. Os dois avisos do gitleaks são falsos positivos (nome de chave de tradução). As seis telas foram vistas nos dois idiomas: só dados fictícios, com aviso, e os mesmos valores em PT e EN. Diferenças sem risco, mantidas porque os assets estão congelados: no mockup do assistente, o menu diz "NPL" em PT e "NLP" em EN, e a versão EN mostra a bandeira do Brasil no seletor; "Parque Horizonte" aparece abaixo da meta no painel da unidade e acima dela no Data App executivo, nos dois idiomas.
- **Correspondência:** clone limpo do commit, com instalação nova, gerou o `dist/` homologado; o preview serve os mesmos 46 arquivos. Suítes completas não repetidas: site, testes de navegador e dependências não mudaram desde a última validação.
- **Parecer:** GO COM LIMITAÇÕES para o primeiro push; publicação bloqueada. Limitações: nada rodou no GitHub (P-05) e as dispensas da 10.6 continuam não testadas.
- **Mudanças de documentação do encerramento:** auditadas antes do commit, sem termo restrito, segredo, dado pessoal nem caminho local; 126 testes unitários aprovados; `npm audit` com 0 vulnerabilidades. Duas revisões independentes, a do histórico e a destes documentos: nenhum bloqueante, e os achados de documentação corrigidos.
- **Hash homologado do `dist/`, com `noindex` e rodapé em 2026:** `8d59042f3e425c35cf537b4805da3a6d6ffeceb2f75f7ea696bc692995053baf`.
- **Hash na 10.7.7:** retirar o `noindex` só da principal muda uma linha do HTML e leva a `a6012e4c692d9327387ec4280ef9fab341c846d74f6c101fc1ec66a496973c36`; com o rodapé em 2027, `9f822cf49a1018f42260a5334f4ad4e2814be4eb5ac6d8e3d20d9db5448228ae`. São simulações: vale o hash homologado na etapa. Os runners usam UTC, e o ano vira às 21h de 31 de dezembro em Brasília. Ajustar na mesma etapa os testes que exigem o `noindex`.
- **Ambiente `github-pages`:** com o proprietário como revisor e o impedimento de autoaprovação desligado, ele aprova a própria execução. Hoje não há revisor; não afeta push nem ensaio.
- **Decisões do proprietário (2026-12-23):** preservar o histórico, sem reescrita, ciente de que as versões anteriores dos documentos continuam nele; atualizar os documentos de apresentação e a memória; resumir os registros editoriais; ver as telas em inglês. Feito, com o mesmo hash do `dist/`.
- **Governança consolidada no `AGENTS.md`:** commits sem trailers; commit, push, ensaio e publicação com autorizações separadas.
- **Não verificado:** comportamento real no GitHub (P-05).
- **Aceite (2026-12-23):** o proprietário homologou a 10.7.6, aceitou as limitações, manteve as imagens como estão e autorizou um único commit local e o primeiro push da `main`, com acompanhamento da CI. Não autorizou branch temporária, ensaio, mudança remota, retirada do `noindex` nem a 10.7.7.
- **Vulnerabilidades:** os documentos passam a descrever a regra implementada desde a 10.7.4 e decidida na 10.7.5: qualquer vulnerabilidade reprova. O comportamento não mudou.

## 2026-12-23: primeiro push e CI no GitHub

- **Push:** `git push origin main`, sem force, de `e8955f20` a `6b32c63` (30 commits); SHA local e remoto iguais; todos os commits remotos com identidade noreply. Antes dele, Pages com fonte Actions e nenhum gatilho de publicação automática.
- **CI (execução 51493100068), os dois jobs aprovados na primeira tentativa:**
  - Chrome: 601 de 601 (593 e 8), em 10 min 36 s; 125 unitários aprovados e 1 ignorado, a varredura de termos restritos, cuja lista é privada e que passou localmente antes do commit.
  - Firefox e WebKit: 588 aprovados e 13 não aplicáveis em cada um, sem falha, em 19 min 31 s.
  - `npm audit` com 0 vulnerabilidades.
- **Build:** nos dois jobs, o hash homologado `8d59042f3e425c35cf537b4805da3a6d6ffeceb2f75f7ea696bc692995053baf`, com os 46 arquivos iguais aos locais. Fica confirmado que o GitHub reproduz o build.
- **Sem publicação:** só a "Validação" rodou; nenhum deployment nem artefato; site em 404; nenhum alerta de segredo.
- **Ainda não feito:** falha proposital e ensaio (P-05), que dependem de autorização própria.

## 2026-12-24: falha proposital dispensada e ensaio de publicação reprovado

- **Dispensa:** o proprietário dispensou a falha proposital no GitHub e aceitou como suficientes as evidências locais. Não é um teste executado.
- **Ensaio (execução 51591640874, sobre `6b32c63`):** autorizado só o modo ensaio. "Conferir o pedido" aprovado; Chrome aprovado, com 601 testes e o hash homologado; Firefox com 588 aprovados; **WebKit com 1 falha em 588**. Com isso, "Conferir", "Publicar" e "Verificar" não rodaram.
- **O que ficou demonstrado:** o workflow de publicação chama o de validação e recebe o resultado; uma validação reprovada impede as etapas seguintes; o artefato guardado tem os 46 arquivos do build homologado, byte a byte. Conferido localmente sobre esse artefato: o ensaio é aceito, e publicar é recusado pela trava do `noindex`. Nenhum deployment; site em 404.
- **O que não ficou:** a passagem dos dois hashes entre os workflows e o job "Conferir", no GitHub.
- **Causa (L-20):** teste "A10 com rolagem suave", 390 px. Com a máquina lenta, o WebKit às vezes conclui a rolagem no destino do link do menu e ignora a do foco. O site completa a rolagem depois de ela terminar, e o controle fica inteiro à vista, a 0,97 da altura. O teste supunha que essa posição só ocorria com a rolagem interrompida. Reproduzido localmente sob carga em cerca de 4% das execuções; em todas as falhas, a rolagem havia terminado no destino do link. Não é efeito do GitHub nem das mudanças recentes: site e teste são os mesmos da execução aprovada em 2026-12-23.
- **Descartado:** esperar a rolagem começar antes do Tab não resolve (4 falhas em 39).
- **Correção aplicada, só no teste (autorizada em 2026-12-24):** o teste observa o próprio defeito, isto é, se o site rola antes de a rolagem do navegador terminar. Continua exigindo o controle inteiro à vista e a posição de antes. A única exceção à posição é no WebKit, quando a rolagem terminou exatamente no destino do link e o site a completou; aí exige também o anel de foco inteiro. Sem retries, sem espera por tempo fixo e sem mudar o site; o hash do `dist/` continua o homologado.
- **Prova, na versão final do teste e com a máquina sobrecarregada:** WebKit, 90 aprovados em 90, 3 deles no caso que a asserção antiga reprovava; Chrome e Firefox, 6 em 6 cada. Com o defeito original reposto em cópia: Chrome, 6 acusados em 6; WebKit, 93 em 100, e nas outras 7 o site não chegou a rolar e o controle ficou no lugar certo, o que a asserção antiga também aprovaria. O Firefox não manifesta o defeito.
- **Revisão independente:** nenhum bloqueante. Incorporados o anel de foco, a ordem das esperas e o filtro de eventos de outros elementos. Limite aceito: o registro só vê `window.scroll`, `scrollTo` e `scrollBy`, que é o que a correção de A10 usa.
- **Falha proposital:** continua formalmente dispensada. O ensaio reprovado demonstrou no GitHub, com uma falha real, que a validação reprovada bloqueia a publicação.

## 2026-12-24: segundo ensaio reprovado por um defeito do header (L-21)

- **Commit e CI:** `29e400b`, com a correção da L-20. "Validação" 51597999295 aprovada: Chrome com 601 testes, Firefox e WebKit com 588 aprovados e 13 não aplicáveis cada, hash homologado nos dois jobs.
- **Ensaio (execução 51603728455, sobre `29e400b`):** Firefox e WebKit aprovados, inclusive o teste da L-20. **Chrome com 1 falha em 601:** "390px, texto a 200%: o header já nasce pronto". O job parou antes de guardar o artefato, e "Conferir", "Publicar" e "Verificar" não rodaram. Nenhum deployment, nenhum alerta de segredo, site em 404.
- **Causa, um defeito do site:** no Chrome, até 860 px, um quadro pode ser pintado entre a chegada do CSS e a execução do script do header. Nele o header aparece no layout de recuperação (141 px; 219 px com texto a 200%) antes de encolher para 64 px. O teste está certo. A conclusão da 10.5I.5, de que o header ficava sempre pronto antes da primeira pintura, não vale para o Chrome com a máquina ocupada.
- **Medição local, a 390 px, sem instrumentar os quadros:** pintura antes do header pronto em 6 de 47 cargas com CPU normal, e em 42 de 88 com CPU 4x mais lenta, com e sem texto ampliado. O teste existente, sob carga, reprovou 13 em 100. O deslocamento medido pelo Chrome é mínimo (0,0001), porque o conteúdo abaixo ainda não existe nesse quadro.
- **Correção proposta, não aplicada:** no `<head>` da página principal, `<link rel="expect" href="#lang-status" blocking="render">`, que faz o Chrome esperar o fim do header e do script dele para pintar. Em cópia: 0 defeito em 88 cargas lentas e em 47 normais; o teste do header, 100 em 100. Exige incluir esse `link` na lista permitida da política de segurança, cujo teste o acusou, como deve.
- **Custos da proposta:** primeira pintura mais tarde, na mediana local de 104 para 172 ms com CPU normal e de 248 para 360 ms com CPU 4x mais lenta; se o HTML parar antes do fim do header, o Chrome não pinta nada até ele chegar; o hash do `dist/` muda e precisa de nova homologação. Firefox e WebKit devem ignorar a marcação, a confirmar.

## 2026-12-24: correção da L-21 (espera curta do header)

- **Não aprovado pelo proprietário:** segurar a primeira pintura até o header ficar pronto (`rel="expect"`).
- **Descartado:** iniciar o header antes do CSS, por script no `<head>`. Elimina o defeito, mas atrasa a primeira pintura tanto quanto o anterior (de 120 para 212 ms).
- **Aprovado e aplicado:** espera curta. O script do `<head>` põe `data-header-wait`; até 860 px, enquanto ele existe, o header tem a altura final, com lista e controles ocultos. Sai 300 ms depois da chegada do CSS ou no fim do HTML; aí, sem header pronto, vale o layout de recuperação. Sem JavaScript, o atributo não existe e nada muda.
- **Medido no Chrome, a 390 px:** nenhum deslocamento do header em 90 cargas (site atual, 4 em 90) nem em 61 de uma primeira versão, que só mudava o início da contagem (site atual, 14 em 61); primeira pintura equivalente à atual. O teste que reprovou o ensaio passou em 100 de 100 sob carga, e o site atual reprovou 12 em 80 com o mesmo teste.
- **Limites aceitos pelo proprietário:** o quadro ainda pode ser pintado antes de o header ficar pronto, só com o logo; com o HTML parado, a lista aparece cerca de 0,3 s depois do CSS, e não de imediato; se o script do header demorar mais de 300 ms depois do CSS, o salto ainda pode ocorrer (maior intervalo medido: 109 ms).
- **Critério do teste, aprovado:** no Chrome, sai a exigência de header pronto antes da primeira pintura; entram a altura final em todo quadro, nenhum controle inoperante à vista e o header pronto no fim. Firefox e WebKit mantêm a exigência anterior.
- **Prova do teste de recuperação:** passa nos três navegadores, com a lista de volta 310 ms depois do CSS no Chrome. Em cópias com build próprio, acusa a recuperação que nunca vem e a falta da espera.
- **Hash homologado do `dist/`, com `noindex` e rodapé em 2026:** `41a497418dcc61a1b815b4a866bda6fc668422fe6ee452728e34a6522fcad82f`. Substitui o da 10.7.6, e os hashes previstos lá para a 10.7.7 deixam de valer.
- **Validação completa local, sobre o texto final da correção:** Chrome com 602 testes, Firefox e WebKit com 589 aprovados e 13 não aplicáveis cada, 126 unitários, 0 vulnerabilidades.
- **Hashes previstos para a 10.7.7, simulados em cópia:** sem o `noindex` da principal, `87eebc7024eef9c6145ed77a5bbd9fe349c1bc322d87d012384bc3e3dca05825`; o mesmo com o rodapé em 2027, `d497ef472a221fea5925c308a8c02da7dc304a4d6c074bcc6f892e8c3b64dd0b`. São previsões: o hash é homologado na 10.7.7.

## 2026-12-24: terceiro ensaio aprovado

- **Commit e CI:** `1914dd7`. "Validação" 51618729793 aprovada nos três navegadores, com o hash homologado nos dois jobs.
- **Ensaio (execução 51621985154, sobre `1914dd7`):** aprovado. Chrome com 602 testes; Firefox e WebKit com 589 aprovados e 13 não aplicáveis cada; "Conferir" recebeu os dois hashes, iguais ao homologado e ao do artefato, e informou a trava do `noindex` ativa. "Publicar" e "Verificar" ignorados.
- **Artefato:** baixado do GitHub, com os 46 arquivos iguais ao `dist/` local. Conferido localmente em modo publicar: recusado pela trava do `noindex`.
- **Remoto:** nenhum deployment, nenhum alerta de segredo, site em 404, configurações inalteradas.

## 2026-12-24: preparação da 10.7.7

- **Decisões do proprietário:** ensaio homologado, P-05 encerrada e ensaio adicional sobre o commit final dispensado. A preparação não autoriza commit, push, configurações remotas nem publicação.
- **`noindex`:** retirado só da página principal; na 404, fica. A trava do workflow não mudou e continua recusando a publicação se ele voltar à principal.
- **Artefato:** dos 46 arquivos, só o `index.html` mudou, e só pela marcação retirada (38 bytes). Sem ela, o arquivo anterior é igual ao novo, byte a byte; logo, a política de segurança, os scripts e os textos são os mesmos.
- **Hash homologado pelo proprietário em 2026-12-24, com rodapé em 2026:** `87eebc7024eef9c6145ed77a5bbd9fe349c1bc322d87d012384bc3e3dca05825`, igual ao previsto. Vale para builds até as 21h de 31/12, horário de Brasília; depois, o ano do rodapé muda o hash.
- **Testes:** os quatro que exigiam o `noindex` na principal agora exigem a ausência dele, e a presença na 404. O da trava prova os dois lados: as páginas atuais podem ser publicadas, e com o `noindex` de volta a publicação é recusada.
- **Validação completa local:** Chrome com 602 testes, Firefox e WebKit com 589 aprovados e 13 não aplicáveis cada, 126 unitários, 0 vulnerabilidades. Depois dela só mudaram um teste unitário e textos, com os unitários repetidos e o mesmo hash.
- **Revisão independente:** nenhum bloqueante. Corrigidos o teste da trava, que não acusava a falta do `noindex` na 404, e as instruções de envio e publicação em `docs/PUBLICACAO.md`, incompletas e com referências superadas.
- **Ambiente `github-pages`:** configurado e conferido antes do push, com autorização. Revisor obrigatório: o proprietário; administradores não ignoram as regras; autoaprovação permitida; só a `main` publica.
- **Autorização:** commit, push e workflow em modo publicar até a espera da aprovação. A aprovação no GitHub é só do proprietário.

## 2026-12-24: CI de `91b3f60` reprovada por dois testes intermitentes

- **Publicação não iniciada.** As duas falhas são anteriores à 10.7.7 e não têm relação com o `noindex`. O proprietário autorizou corrigir só os testes, com o site e o hash homologado preservados.
- **Chrome, L-22:** com a página já carregada, a figura de um case fechado parava em 79,484 px, e não em 80,484 px, porque a entrada dele (600 ms) pode terminar depois do último ajuste da rolagem (500 ms). Diferença de até 2 px aceita só nessa asserção, medida com a página já parada. A correção no site (terminar a entrada antes de medir) foi provada em cópia e não adotada, porque mudaria o hash.
- **WebKit:** a auditoria do axe começava depois de uma espera fixa, e o texto ainda semitransparente reprova o contraste: a 50% de opacidade aparecem os mesmos 16 elementos da CI. Com a entrada alongada em cópia, o teste antigo reprova do mesmo jeito e o novo passa. Agora a auditoria espera, por até 10 s, o fim das animações finitas que o navegador informa (`getAnimations()`, que não inclui a expansão do case; ela segue com a espera fixa que já tinha); as regras e os critérios não mudaram.
- **Validação direcionada:** os dois arquivos de teste aprovados nos três navegadores; o caso da L-22, 60 em 60 no Chrome sob carga; contraste ruim de verdade e case a 4,5 px do ponto continuam reprovando. Revisão independente sem achado material. Mesmo hash.

## 2026-12-24: publicação (10.7.7) e validação no ar (10.8)

- **Publicação:** `4dbf6e7`, com CI aprovada e o hash homologado em todos os jobs; aprovada pelo proprietário no GitHub. "Verificar" confirmou 48 endereços iguais ao artefato, e a repetição de fora do GitHub deu o mesmo.
- **Escopo da 10.8 reduzido pelo proprietário:** verificações objetivas no Chrome do Windows, sem repetir as suítes. Feito no Chrome 160, sem janela, com perfil temporário já removido; celular por emulação (390x844).
- **Aprovado em 1440 e 390 px:** temas, idiomas e a lembrança deles, animações e pausa, menu, links das seções, links diretos (posição certa, CLS de até 0,016), ampliação, 9 imagens, download dos dois currículos, 404 e console sem erro. HTTPS obrigatório, com redirecionamento; metadados, `robots.txt` e `sitemap.xml` certos.
- **Comparação com o build homologado, no mesmo navegador:** 88 capturas; 86 idênticas de primeira e 2 depois de dar tempo às imagens.
- **L-13:** 0,000 em uma abertura a 390 px, bem abaixo dos 0,098 de antes; uma medida só não encerra o monitoramento.
- **Não testado:** aparelho físico, Safari real e a prévia de compartilhamento fora do LinkedIn. O LinkedIn recusa conferência automática do link do perfil (999).
- **10.7.H concedida pelo proprietário em 2026-12-24**, com a inclusão do site no LinkedIn autorizada; título e descrição definidos na autorização.
- **ED-04e, LinkedIn:** portfólio salvo na seção Em destaque com o título, a descrição e a ordem definidos pelo proprietário (portfólio, Healthcare data product, Executive Data App), e com a composição aprovada antes de salvar. Os dois itens anteriores não foram editados. Imagem do `og:image`; o clique no perfil abre o site. A primeira tentativa de prévia do LinkedIn falhou, e a segunda carregou.

## 2026-12-24: homologação definitiva e encerramento (10.9.H)

- **Decisão do proprietário:** 10.8 homologada, 10.9.H concedida e projeto encerrado. Código, design, conteúdo, currículos, assets e LinkedIn preservados; nenhum deploy novo.
- **Executado:** suítes nos três navegadores, local e no GitHub; publicação com "Verificar"; conferência no Chrome do Windows; LinkedIn.
- **Dispensado, e não testado:** aparelhos físicos, Safari real, macOS, iOS, Android e Edge, leitor de tela real, temas de contraste do Windows, bateria e aquecimento, falha proposital na CI e suítes contra o endereço público. A prévia de compartilhamento fora do LinkedIn também não foi testada.
- **Limitações aceitas:** as linhas L de `docs/PENDENCIAS.md`. A L-13 e a P-08 valem para mudanças futuras.

## 2026-12-25: materiais da identidade visual consolidados

- **Decisão do proprietário:** nada novo no repositório público. Os 39 arquivos sem cópia vigente aqui (conteúdo editorial, protótipo, mockups e versões antigas do design system) foram para `acervo/identidade-visual/`, no repositório privado do proprietário, com SHA-256.
- **Motivo:** dispensar a pasta local `kalloyer-identidade-visual`, que não tinha histórico, sem expor decisões internas nem textos substituídos.
- **Já estavam aqui:** logotipo, imagens dos cases e estilos dos currículos, idênticos; ícones e currículos antigos, no histórico do Git.
- **Impacto:** só documentação. Mesmo hash de build e nenhum deploy.
- **Exclusão executada em 2026-12-25**, com autorização expressa do proprietário, depois de conferir os 78 arquivos e recuperar os 39 do acervo por um clone novo do GitHub, idênticos aos originais. Não pode ser desfeita: a pasta não era um repositório Git.
- **Perda aceita, sem cópia exata:** `_quarto.yml` antigo (só um comentário diferente do atual) e os ícones `kubernetes.svg` e `helm.svg`, marcas de terceiros nunca versionadas aqui (origem em `DESIGN.md` 11.1).
- **Limitações:** a ferramenta que criou os três mockups não está registrada, e a renderização Quarto pedida pelo repositório privado não foi executada, porque o Quarto não está instalado; os arquivos mudados lá não entram nela.
