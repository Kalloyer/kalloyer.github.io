# ACTIVE_CONTEXT

Estado atual de trabalho.

## Branch e fase

- `main`. Etapas 10.4B (stack), 10.4C (Makefile, porta 5177, hot reload), 10.4D (testes e validação) e 10.5A (fundação visual: tipografia, espaçamento A13, primitivas) concluídas; migração do ambiente para WSL2 concluída.
- Migração para WSL2 (10.5A.W) encerrada e confirmada no commit `e8955f20`.
- 10.5B (header, hero e pipeline) **encerrada em 2026-12-20**: rodadas 10.5B.1, 10.5B.1.R1, 10.5B.2, 10.5B.3, 10.5B.4 e 10.5B.4.R1, num único commit local de encerramento (sem push). O proprietário aprovou visualmente o visual geral, a composição e as animações atuais e encerrou a 10.5B.H por transferência (`DECISIONS.md`): os itens específicos não estão homologados.
- Próxima: 10.5C ("Sobre e Experiência"), confirmada pelo proprietário; plano apresentado, implementação só com autorização.

## Arquivos relevantes

- `AGENTS.md`, `docs/DESIGN.md`, `docs/design/design-tokens.json`, `THIRD_PARTY_NOTICES.md`.
- 10.5B.1: `src/components/` (`SiteHeader`, `Logo`, `T`, `HeadPreferences`), `src/i18n/`, `src/scripts/lib/nav.js`, `tests/e2e/header.spec.mjs`, `tests/unit/header.test.mjs`.
- 10.5B.2: `src/components/Hero.astro`, `src/data/links.ts`, `src/scripts/smooth-anchors.ts`, `src/i18n/*/hero.json`, `tests/e2e/hero.spec.mjs`.
- 10.5B.3: `src/components/Pipeline.astro`, decorações em `Hero.astro`, `tests/e2e/pipeline.spec.mjs`.
- 10.5B.4: `tests/e2e/integration.spec.mjs`; correções em `SiteHeader.astro`, `Hero.astro` e `global.css`.
- 10.5B.4.R1: `src/components/FocusFrame.astro`, `HeadPreferences.astro`, `global.css`, `index.astro`. Contrato: toda seção futura com `tabindex="-1"` inclui `<FocusFrame />` como último filho (sem ele, vale o anel de 2px).

## Bloqueios e pendências

- Confirmar regras de marca de Kubernetes e Helm antes de versionar os ícones.
- Pages com fonte Actions e sem publicação; workflow de deploy só na 10.7. Licença do código: sem licença por enquanto.
- Homologações transferidas da 10.5B.H (não homologadas): A1 (HV.04 e HV.08), A9 (HV.03 e HV.13), A13 com a decisão definitiva dos 40px (HV.02), conferência inicial do A5 (10.5I.H e HV.02); A7 segue na 10.5H.H e na HV.04. Lista de refinamentos estéticos a avaliar em `docs/HOMOLOGACAO_VISUAL_FINAL.md` ("Pendências trazidas da 10.5B"); não iniciar refinamentos estéticos antes da HV.
- Limitação a reavaliar na validação integrada do site completo, antes do deploy: até 860px, num carregamento que pinte a página antes do fim do HTML, a troca para o header pronto desloca o conteúdo em cerca de 50px.
- Pendências da arquitetura nas etapas previstas: P3 (fragmento ao abrir um case, 10.5D); P4 (rolagem ao trocar de idioma, 10.5I); P5 (script do head inline com hash ou arquivo próprio, junto da política de segurança de conteúdo; o script do head precisa de hash ou nonce, senão `data-js` não é aplicado e PT/EN e tema ficam ocultos); metadado `theme-color` por tema (seção 6.2 da arquitetura).
- Contratos internos da 10.5B para as próximas seções: toda seção com `tabindex="-1"` inclui `<FocusFrame />` como último filho; textos só aprovados em `src/i18n/<idioma>/<seção>.json` com paridade; `--header-cover` para a área coberta pelo header.
- Homologações humanas futuras: 10.5D.H, 10.5H.H, 10.5I.H, 10.6.H, HV.01 a HV.15 (antes do deploy da 10.7), 10.7.H, 10.9.H.
