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
