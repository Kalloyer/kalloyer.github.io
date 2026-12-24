# PROJECT_MEMORY

Memória estável do projeto. Atualize só com informação durável e confirmada.

## Projeto

- Site profissional bilíngue de Kalleu Ribeiro (PT-BR padrão, EN-US na mesma URL), página única, Astro estático, sem backend. Implementado por inteiro, homologado visualmente e publicado em 2026-12-24. Projeto encerrado na mesma data (10.9.H), em manutenção: README, "Manutenção".
- Repositório público `Kalloyer/kalloyer.github.io`, branch `main`. Pages: o serviço foi habilitado automaticamente pelo GitHub e não pode ser desativado; está configurado para a fonte GitHub Actions e a publicação inicial foi retirada. Publicação só pelo workflow manual, com autorização própria e aprovação do proprietário no GitHub.
- Política de segurança de conteúdo (10.7.2): gerada e conferida no build por `scripts/csp-integration.mjs`, sem dependência; não usar atributo `style`, `on*`, `<style>` embutido nem recurso externo. Nos testes, estilos entram por `addStyle` (`tests/helpers/page-tools.mjs`), sem desligar a política.
- As seis telas ilustrativas estão autorizadas para publicação no GitHub, no showcase e no portfólio (P-10 encerrada em 2026-12-23). Imagem nova ou alterada exige nova confirmação.
- Páginas (10.7.3): a principal e a 404, com uma só folha de estilo (`cssCodeSplit: false`; separar quebra o build pela política). Na 404, `#site-header` com `data-title-en` é o contrato do script do `<head>`, que troca o título. Material de terceiros distribuído entra em `src/pages/third-party-notices.txt.ts`.
- CI (10.7.4): `.github/workflows/validacao.yml` só valida; o arquivo inteiro é comparado por hash em `tests/helpers/workflow-policy.mjs`. O Tailwind lê o repositório todo, e palavras comuns viram regras de CSS: os arquivos da CI ficam fora por `@source not` em `global.css`. Depois de criar ou mudar qualquer texto, comparar o hash do `dist/`. `make validate` roda o Chrome em dois grupos, o de CPU limitada sempre sozinho (`npm run test:chrome`).
- Publicação (10.7.5): `publicacao.yml` só publica o artefato testado, com o hash homologado e a principal sem `noindex`; conferências em `scripts/artefato.mjs`, recuperação em `docs/PUBLICACAO.md`. O ano do rodapé é gerado no build: na virada do ano o hash muda.
- Menu recolhido: o `hashchange` pode chegar depois de a pessoa reabrir o menu. Nada que ele acione pode tirar o foco de um painel aberto (L-16, `header.ts`).
- Licença (10.7.1): MIT só para o código próprio; textos, imagens, currículos, logo e identidade visual com direitos reservados. O escopo que vale é o do `LICENSE`; terceiros, em `THIRD_PARTY_NOTICES.md`.
- Stack instalada (10.4B, versões exatas): Astro 7.4.14, TypeScript 6.0.3 (strict), @astrojs/check 0.9.12, Tailwind CSS 4.3.5 via @tailwindcss/vite, @lucide/astro 1.88.0 (interface e, desde a 10.5E.R1, todas as etiquetas de tecnologia; nenhum logotipo de marca). Node 26.13.1 (`.nvmrc`; mínimo 22.23.4), npm 11.20.0. Overrides `css-what` 8.1.0 e `domutils` 4.1.2 para os advisories da cadeia svgo (ver `docs/agent-memory/DECISIONS.md`).
- Ambiente local (migração concluída em 2026-12-20): Ubuntu no WSL2, rede NAT com encaminhamento de localhost (o navegador do Windows abre `127.0.0.1:5177` e `:4177`), Google Chrome do sistema para testes e automação, `core.autocrlf=input` só no `.git/config` local (o `.gitattributes` fixa `eol=lf`) e lista de termos restritos fora do repositório via `RESTRICTED_TERMS_FILE`.
- Fontes auto-hospedadas em `public/fonts/` (Hanken Grotesk variável; JetBrains Mono Regular e Medium estáticos), OFL-1.1; origem e hashes em `THIRD_PARTY_NOTICES.md`.
- Operação local (10.4C): `make setup|up|down|restart|status|logs|check|build|preview|preview-down`. Dev em `http://127.0.0.1:5177/` (strictPort, loopback, segundo plano, logs em `.astro/dev.log`); preview em `http://127.0.0.1:4177/`. Node da `.nvmrc` via `scripts/with-node.sh`, telemetria do Astro desligada. `make down` só encerra o processo verificado como do projeto (PID do `.astro/dev.json`, cwd, comando e dono da porta); nunca mata terceiros pela porta.
- Fundação visual (10.5A): `global.css` expõe `--space-*`, `--space-<componente>` (A13), `--measure-*`, `--text-<papel>-{size,lh,ls,weight}`, `.type-*`, `.container-page`, `.section-y`, `.measure-*`, tudo derivado de `design-tokens.json` e conferido por `npm run check`. A13 homologada na HV.H.
- Idiomas (desde a 10.5B.1): textos em `src/i18n/<pt-BR|en-US>/<seção>.json`, só com conteúdo aprovado, renderizados em par por `T.astro` (`data-l` e `lang` próprios); `data-lang` no `<html>` escolhe o par visível; o build falha sem paridade (`src/i18n/parity.js`). Preferências em `localStorage`: `kr-theme` e `kr-lang`; `?lang` não grava. Texto igual nos dois idiomas é renderizado uma vez (nome, tecnologias); o posicionamento leva `lang="en-US"`. Hrefs por idioma ficam em `src/data/links.ts`, não em `src/i18n`.
- Testes (10.4D): `make test` (build, `node --test tests/unit/`, Playwright em `tests/e2e/` com servidor estático na 4178 e Chrome do sistema) e `make validate` (check, build, testes, `npm audit`, `bash -n`/ShellCheck, `git diff --check`). Dependências de desenvolvimento: `@playwright/test` 1.65.2 e `@axe-core/playwright` 4.14.1. `scripts/devctl.sh` prova posse da porta (PID, cwd, comando `astro`, dono da porta, instante de início) antes de qualquer sinal e falha de forma segura se não comprovar. Termos restritos: só com `RESTRICTED_TERMS_FILE`. Desde a 10.5I.1, `make validate-browsers` roda a suíte em Firefox e WebKit (navegadores do Playwright instalados fora do repositório, com autorização); diferenças entre navegadores em `tests/helpers/engines.mjs` e `font-size.mjs`.

## Fontes de verdade

- `docs/DESIGN.md`, `docs/design/design-tokens.json`, `docs/design/IMAGE_INVENTORY.md`, `public/`.
- Conteúdo editorial aprovado (251 chaves por idioma): fornecido pelo proprietário fora do repositório; não versionar.

## Decisões estáveis

- `?lang=pt` e `?lang=en`; o parâmetro vale mais que a preferência salva e não grava; só os controles gravam; PT-BR por padrão.
- Scroll-spy em 35% da janela; `aria-current="location"` só no link ativo.
- Etiquetas de tecnologia: todas com ícone genérico do Lucide, mapeado em `src/data/tech.ts` (10.5E.R1); nenhum logotipo de marca versionado.
- Container fluido de até 1280 px; tema escuro padrão.
- Git: só `main`, sem reescrever o histórico; commits sem trailers; commit, push, ensaio e publicação com autorizações separadas (`AGENTS.md`).
- Autoria: contribuição individual, sob orientação técnica e coletiva sempre distinguidas, com o mesmo sentido no site, no showcase, no LinkedIn e nos currículos (ED.H).
- Homologação visual final HV.01 a HV.15 encerrada em 2026-12-22 (HV.H); testes não substituem a homologação humana. Etapas, todas concluídas, em `docs/PLANO_PUBLICACAO.md`. Breakpoints em `em` (10.5G): novos `@media` seguem a mesma unidade.

## Regras críticas

- Sem materiais privados, sem novas dependências nem overrides sem aprovação e sem publicação sem autorização (ver `AGENTS.md`).
- Header (10.5I.5): `src/scripts/header.ts` é script clássico embutido logo depois do `</header>`; não pode ler nada que venha depois dele no HTML ao iniciar, nem importar nada além de `lib/`.
- Link direto para um case (10.5I.6): quem abre na carga é `src/scripts/case-arrival.ts`, embutido antes dos cases, que o reconhece na tag de abertura e o abre quando o `<details>` é lido; `cases.ts` cuida da posição e das mudanças de fragmento.
- Pendências: `docs/PENDENCIAS.md` é a lista única; validação local e dispensas: `docs/ROTEIRO_10_6.md`; percurso da HV: `docs/ROTEIRO_HV.md`.
- `src/styles/global.css` espelha `design-tokens.json`; `npm run check` falha se divergirem.
- Ajustes de design A1 a A7, A9, A10 e A13 implementados e encerrados na HV.H (2026-12-22); A8 (aparelhos) dispensado, sem teste (`DESIGN.md` seção 12).
- Componentes da 10.5B: `SiteHeader`, `Hero`, `Pipeline`, `FocusFrame` (indicador de foco de contêineres; obrigatório em seções com `tabindex="-1"`), `T` e `HeadPreferences`. Da 10.5C: `Section` (estrutura das seções de conteúdo, com rótulo, filete, contêiner de consulta e `FocusFrame`), `About` e `Experience`; revelação por rolagem com `data-reveal` (`src/scripts/reveal.ts`). Da 10.5D: `Work`, `Case`, `CaseFigure` (moldura, dica de rolagem e ampliação), `CaseIcon`; dados estruturais em `src/data/cases.ts` (textos só em `src/i18n/*/work.json`); comportamento em `src/scripts/cases.ts` (fragmentos, ampliação, Esc e recolhimento); slot `wide` do `Section` para conteúdo na largura do contêiner. Da 10.5E: `Skills` (cinco categorias com ícones Lucide aprovados) e `src/data/tech.ts` (ícone genérico de cada tecnologia e separação das listas, compartilhados com os cases). Da 10.5F: `Contact` e `SiteFooter` (fora do `main`; ano dos direitos gerado no build); `stickyLabel` em `Section`.
