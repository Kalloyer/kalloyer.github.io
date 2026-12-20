# DECISIONS

Decisões duráveis. Formato: data, decisão, motivo, impacto.

## 2026-12-07: repositório público sem material privado

Decisão: publicar apenas assets autorizados e documentação técnica sanitizada; conteúdo editorial, protótipo e evidências ficam fora.
Motivo: o histórico do Git é público e permanente.
Impacto: a implementação recebe o conteúdo aprovado como dados fornecidos pelo proprietário.

## 2026-12-07: ícones

Decisão: Lucide para a interface, Simple Icons para marcas autorizadas, SVGs locais monocromáticos; Bash e Git como texto; Kubernetes e Helm adiados.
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
   - Evidência: os scripts são inline e sem importações, então a janela pendente dura só a análise do HTML. Em carregamentos rápido, 4G e 3G lento nenhum quadro é pintado com o header pendente, porque ele fica pronto antes da primeira pintura. A troca de layout não aparece em uso normal. Com o HTML interrompido depois do header, antes desta rodada só o logo ficava visível.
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
