# PROJECT_MEMORY

Memória estável do projeto. Atualize só com informação durável e confirmada.

## Projeto

- Site profissional bilíngue de Kalleu Ribeiro (PT-BR padrão, EN-US na mesma URL), página única, Astro estático planejado, sem backend.
- Repositório público `Kalloyer/kalloyer.github.io`, branch `main`. Pages: o serviço foi habilitado automaticamente pelo GitHub e não pode ser desativado; está configurado para a fonte GitHub Actions e a publicação inicial foi retirada. Sem workflow de deploy; publicação definitiva só na etapa 10.7, com autorização.
- Licença: sem licença de reutilização por enquanto (decisão do autor); preservar avisos e licenças de terceiros (`THIRD_PARTY_NOTICES.md`).
- Stack instalada (10.4B, versões exatas): Astro 7.4.14, TypeScript 6.0.3 (strict), @astrojs/check 0.9.12, Tailwind CSS 4.3.5 via @tailwindcss/vite, @lucide/astro 1.88.0; Simple Icons para marcas (SVGs locais). Node 26.13.1 (`.nvmrc`; mínimo 22.23.4), npm 11.20.0. Override `css-what` 8.1.0 para os advisories da cadeia svgo (ver `docs/agent-memory/DECISIONS.md`).
- Ambiente local (migração concluída em 2026-12-20): Ubuntu no WSL2, rede NAT com encaminhamento de localhost (o navegador do Windows abre `127.0.0.1:5177` e `:4177`), Google Chrome do sistema para testes e automação, `core.autocrlf=input` só no `.git/config` local (o `.gitattributes` fixa `eol=lf`) e lista de termos restritos fora do repositório via `RESTRICTED_TERMS_FILE`.
- Fontes auto-hospedadas em `public/fonts/` (Hanken Grotesk variável; JetBrains Mono Regular e Medium estáticos), OFL-1.1; origem e hashes em `THIRD_PARTY_NOTICES.md`.
- Operação local (10.4C): `make setup|up|down|restart|status|logs|check|build|preview|preview-down`. Dev em `http://127.0.0.1:5177/` (strictPort, loopback, segundo plano, logs em `.astro/dev.log`); preview em `http://127.0.0.1:4177/`. Node da `.nvmrc` via `scripts/with-node.sh`, telemetria do Astro desligada. `make down` só encerra o processo verificado como do projeto (PID do `.astro/dev.json`, cwd, comando e dono da porta); nunca mata terceiros pela porta.
- Fundação visual (10.5A): `global.css` expõe `--space-*`, `--space-<componente>` (A13), `--measure-*`, `--text-<papel>-{size,lh,ls,weight}`, `.type-*`, `.container-page`, `.section-y`, `.measure-*`, tudo derivado de `design-tokens.json` e conferido por `npm run check`. A13: implementada, aguardando 10.5B.H; 40 px sem origem.
- Testes (10.4D): `make test` (build, `node --test tests/unit/`, Playwright em `tests/e2e/` com servidor estático na 4178 e Chrome do sistema) e `make validate` (check, build, testes, `npm audit`, `bash -n`/ShellCheck, `git diff --check`). `@playwright/test` 1.65.2 (Apache-2.0) é a única dependência de desenvolvimento. `scripts/devctl.sh` prova posse da porta (PID, cwd, comando `astro`, dono da porta, instante de início) antes de qualquer sinal e falha de forma segura se não comprovar. Termos restritos: só com `RESTRICTED_TERMS_FILE`.

## Fontes de verdade

- `docs/DESIGN.md`, `docs/design/design-tokens.json`, `docs/design/IMAGE_INVENTORY.md`, `public/`.
- Conteúdo editorial aprovado (251 chaves por idioma): fornecido pelo proprietário fora do repositório; não versionar.

## Decisões estáveis

- `?lang=pt` e `?lang=en`; o parâmetro vale mais que a preferência salva e não grava; só os controles gravam; PT-BR por padrão.
- Scroll-spy em 35% da janela, sujeito à validação do header (A10); `aria-current="location"` só no link ativo.
- Bash e Git são texto; Kubernetes e Helm fora do Git até confirmar as marcas.
- Container fluido de até 1280 px; tema escuro padrão.

## Regras críticas

- Sem materiais privados, sem novas dependências nem overrides sem aprovação e sem publicação sem autorização (ver `AGENTS.md`).
- `src/styles/global.css` espelha `design-tokens.json`; `npm run check` falha se divergirem.
- Pendências de design: A1 a A10 a implementar; A13 implementada, com homologação pendente na 10.5B.H e o 40 px sem origem a decidir (`DESIGN.md` seção 12).
