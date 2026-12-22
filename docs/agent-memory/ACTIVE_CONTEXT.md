# ACTIVE_CONTEXT

Estado atual de trabalho.

## Branch e fase

- `main`. Etapas 10.4B (stack), 10.4C (Makefile, porta 5177, hot reload), 10.4D (testes e validação) e 10.5A (fundação visual: tipografia, espaçamento A13, primitivas) concluídas; migração do ambiente para WSL2 concluída.
- Migração para WSL2 (10.5A.W) encerrada e confirmada no commit `e8955f20`.
- 10.5B (header, hero e pipeline) **encerrada em 2026-12-20**: rodadas 10.5B.1, 10.5B.1.R1, 10.5B.2, 10.5B.3, 10.5B.4 e 10.5B.4.R1, num único commit local de encerramento (sem push). O proprietário aprovou visualmente o visual geral, a composição e as animações atuais e encerrou a 10.5B.H por transferência (`DECISIONS.md`): os itens específicos não estão homologados.
- 10.5C (Sobre e Experiência) implementada em 2026-12-20 nas subrodadas 10.5C.1 (estrutura das seções e Sobre), 10.5C.2 (Experiência e linha do tempo) e 10.5C.3 (integração, validação e revisão independente), **encerrada tecnicamente em 2026-12-20** com commit local (sem push). Não está homologada visualmente: a homologação detalhada fica para a HV; o alinhamento das colunas de 901 a 1050px foi transferido para a HV.10 e a HV.11.
- 10.5D (Projetos e cases) implementada em 2026-12-20 nas subrodadas 10.5D.1 a 10.5D.5 e na rodada complementar 10.5D.R1 (nome acessível dos links do showcase, dica nas telas ampliadas), **encerrada tecnicamente em 2026-12-20** com o commit local `FEAT: implementar projetos e cases profissionais` (sem push). A 10.5D.H foi encerrada por transferência em 2026-12-20: nada da 10.5D está homologado visualmente; os itens seguem nas subetapas HV.
- 10.5E (Competências técnicas) implementada em 2026-12-20 nas subrodadas 10.5E.1 a 10.5E.3, e a 10.5E.R1 (ícones genéricos do Lucide em todas as etiquetas de tecnologia; ícones de marca retirados; pendência de Kubernetes e Helm encerrada), resultado técnico aprovado e encerrado em commit local em 2026-12-20 (etiquetas dos cases a 0,75rem até 760 px corrigidas no encerramento); não homologadas visualmente.
- 10.5F (Contato e rodapé) implementada em 2026-12-21 nas subrodadas 10.5F.1 a 10.5F.3, resultado técnico aprovado e encerrado em commit local em 2026-12-21 (sem push); não homologada visualmente. Não antecipar outras rodadas.
- 10.5G (editorial, texto a 200% e metadados) implementada e encerrada tecnicamente em commit local em 2026-12-21 (sem push); não homologada em detalhe. 10.5H.1 (transições entre as seções: `Section.astro`, `About.astro`, `Case.astro`, `Contact.astro`, `src/scripts/reveal.ts`, `global.css`, `tests/e2e/reveal.spec.mjs`) encerrada tecnicamente em commit local em 2026-12-21 (sem push); não homologada em detalhe. 10.5H.2 (pipeline contínuo: `Pipeline.astro`, `src/scripts/pipeline.ts`, `hero.json`, `tests/e2e/pipeline.spec.mjs`) encerrada tecnicamente em commit local em 2026-12-21 (sem push); não homologada em detalhe. 10.5H.3 (grade do hero que reage ao cursor: `Hero.astro`, `src/scripts/hero-grid.ts`, `tests/e2e/hero-grid.spec.mjs`) encerrada tecnicamente em commit local em 2026-12-21 (sem push); não homologada em detalhe. 10.5H.4 (desempenho, acessibilidade e compatibilidade das animações: `hero-grid.ts`, `Hero.astro`, `tests/e2e/hero-grid.spec.mjs`, `tests/e2e/motion.spec.mjs`) encerrada tecnicamente em commit local em 2026-12-21 (sem push); não homologada em detalhe. Encerramento técnico da 10.5H aprovado em 2026-12-21 (`56af079`); 10.5H.H encerrada por transferência no mesmo dia, sem homologação visual. 10.5I: plano aprovado em 2026-12-21; 10.5I.1 (suíte em Firefox e WebKit, `make validate-browsers`) aprovada e encerrada em 2026-12-21; comportamentos reais de foco (REAL-1 a REAL-4) para a I.2 (`DECISIONS.md`); 10.5I.2 e 10.5I.2.R1 (foco, axe, contraste, A10, menu que fecha quando o foco sai do header, nomes das molduras) aprovadas e encerradas em commit local em 2026-12-21 (sem push); não homologadas em detalhe. 10.5I.3 (`src/scripts/reading-position.ts`, `src/scripts/lib/reading.js`, `tests/e2e/language.spec.mjs`, `tests/unit/reading.test.mjs`, cenário da seção ativa em `tests/e2e/header.spec.mjs`) e 10.5I.3.R1 (`src/scripts/menu-travel.ts`) aprovadas e encerradas em commit local (sem push); não homologadas em detalhe. Plano da 10.5I.4 apresentado, aguardando autorização. Roadmap em `DECISIONS.md`.

## Arquivos relevantes

- `AGENTS.md`, `docs/DESIGN.md`, `docs/design/design-tokens.json`, `THIRD_PARTY_NOTICES.md`.
- 10.5B.1: `src/components/` (`SiteHeader`, `Logo`, `T`, `HeadPreferences`), `src/i18n/`, `src/scripts/lib/nav.js`, `tests/e2e/header.spec.mjs`, `tests/unit/header.test.mjs`.
- 10.5B.2: `src/components/Hero.astro`, `src/data/links.ts`, `src/scripts/smooth-anchors.ts`, `src/i18n/*/hero.json`, `tests/e2e/hero.spec.mjs`.
- 10.5B.3: `src/components/Pipeline.astro`, decorações em `Hero.astro`, `tests/e2e/pipeline.spec.mjs`.
- 10.5B.4: `tests/e2e/integration.spec.mjs`; correções em `SiteHeader.astro`, `Hero.astro` e `global.css`.
- 10.5C: `src/components/Section.astro`, `About.astro`, `Experience.astro`, `src/scripts/reveal.ts`, `src/i18n/*/about.json` e `experience.json`, `.slash-list` e `.text-link` em `global.css`, `tests/e2e/sections.spec.mjs`.
- 10.5D: `src/components/Work.astro`, `Case.astro`, `CaseFigure.astro`, `CaseIcon.astro`, `src/data/cases.ts`, `src/scripts/cases.ts`, `src/i18n/*/work.json`, slot `wide` em `Section.astro`, `tests/e2e/work.spec.mjs`, `tests/unit/images.test.mjs`.
- 10.5E: `src/components/Skills.astro`, `src/data/tech.ts`, `src/i18n/*/skills.json`, `tests/e2e/skills.spec.mjs`.
- 10.5F: `src/components/Contact.astro`, `SiteFooter.astro`, `stickyLabel` em `Section.astro`, `src/i18n/*/contact.json` e `footer.json`, `tests/e2e/contact.spec.mjs`.
- 10.5B.4.R1: `src/components/FocusFrame.astro`, `HeadPreferences.astro`, `global.css`, `index.astro`. Contrato: toda seção futura com `tabindex="-1"` inclui `<FocusFrame />` como último filho (sem ele, vale o anel de 2px).

## Bloqueios e pendências

- Pages com fonte Actions e sem publicação; workflow de deploy só na 10.7. Licença do código: sem licença por enquanto.
- Homologações transferidas da 10.5B.H (não homologadas): A1 (HV.04 e HV.08), A9 (HV.03 e HV.13), A13 com a decisão definitiva dos 40px (HV.02), conferência do A5 (HV.02 e HV.09); A7 na HV.04, na HV.08 e na HV.13 (transferido da 10.5H.H em 2026-12-21). Lista de refinamentos estéticos a avaliar em `docs/HOMOLOGACAO_VISUAL_FINAL.md` ("Pendências trazidas da 10.5B"); não iniciar refinamentos estéticos antes da HV.
- Limitação a reavaliar na validação integrada do site completo, antes do deploy: até 860px, num carregamento que pinte a página antes do fim do HTML, a troca para o header pronto desloca o conteúdo em cerca de 50px.
- Pendências da arquitetura nas etapas previstas: P4 (rolagem ao trocar de idioma, 10.5I); P5 (script do head inline com hash ou arquivo próprio; o da aplicação já é arquivo próprio desde a 10.5H.2, junto da política de segurança de conteúdo; o script do head precisa de hash ou nonce, senão `data-js` não é aplicado e PT/EN e tema ficam ocultos).
- Critério de aceite da 10.5D cumprido: os links da Experiência (`#work-real-estate`, `#work-healthcare`) abrem os cases sob o header; o antigo `test.fixme` de `sections.spec.mjs` está ativo e cobre os dois links e o teclado (0 skipped no `make validate`). P3 decidida (opção A, `DECISIONS.md`).
- Transbordamento com texto a 200%: corrigido na 10.5G e coberto por `tests/e2e/text-resize.spec.mjs`; aguarda homologação na HV.
- HV.12: rolagem na carga direta de `#contact` no mobile, com solução localizada; `overflow-anchor: none` na página inteira foi recusado.
- Pendências da 10.5F para a HV e a 10.5I.H: `docs/HOMOLOGACAO_VISUAL_FINAL.md` ("Pendências trazidas da 10.5F").
- Pendências da 10.5E e da 10.5E.R1 para a HV, a 10.5I.H e o A7: `docs/HOMOLOGACAO_VISUAL_FINAL.md` ("Pendências trazidas da 10.5E" e "da 10.5E.R1").
- Pendências da 10.5D (transferidas da 10.5D.H) para a HV, a 10.5I.H e o A7: `docs/HOMOLOGACAO_VISUAL_FINAL.md` ("Pendências trazidas da 10.5D").
- Pendências da 10.5C para a HV e o A7: `docs/HOMOLOGACAO_VISUAL_FINAL.md` ("Pendências trazidas da 10.5C").
- Contratos internos para as próximas seções: usar `Section.astro` (já inclui o `FocusFrame`) e `data-reveal` para a revelação; contratos da 10.5B: toda seção com `tabindex="-1"` inclui `<FocusFrame />` como último filho; textos só aprovados em `src/i18n/<idioma>/<seção>.json` com paridade; `--header-cover` para a área coberta pelo header.
- Homologações humanas futuras: 10.5I.H, 10.6.H, HV.01 a HV.15 (antes do deploy da 10.7), 10.7.H, 10.9.H.
