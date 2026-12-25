# ACTIVE_CONTEXT

Estado atual de trabalho.

## Branch e fase

- **Projeto encerrado em 2026-12-24, com a 10.9.H.** Nenhuma tarefa em andamento. Trabalho novo só a pedido do proprietário.
- **Site no ar** em `https://kalloyer.github.io/`, publicado a partir do commit `4dbf6e7`. O commit de encerramento só muda documentação e não foi publicado: o build é o mesmo.
- Site, composição visual, textos, currículos e LinkedIn homologados e congelados. As dispensas continuam não testadas (`docs/PENDENCIAS.md`).
- 2026-12-25: materiais históricos da identidade visual guardados no repositório privado do proprietário (`DECISIONS.md`). Só documentação.

## Arquivos relevantes

- `AGENTS.md`, `docs/DESIGN.md`, `docs/design/design-tokens.json`, `THIRD_PARTY_NOTICES.md`.
- 10.5B.1: `src/components/` (`SiteHeader`, `Logo`, `T`, `HeadPreferences`), `src/i18n/`, `src/scripts/lib/nav.js`, `tests/e2e/header.spec.mjs`, `tests/unit/header.test.mjs`.
- 10.5B.2: `src/components/Hero.astro`, `src/data/links.ts`, `src/scripts/smooth-anchors.ts`, `src/i18n/*/hero.json`, `tests/e2e/hero.spec.mjs`.
- 10.5B.3: `src/components/Pipeline.astro`, decorações em `Hero.astro`, `tests/e2e/pipeline.spec.mjs`.
- 10.5B.4: `tests/e2e/integration.spec.mjs`; correções em `SiteHeader.astro`, `Hero.astro` e `global.css`.
- 10.5I.6: `src/scripts/case-arrival.ts`, `cases.ts`, `Work.astro`, `Case.astro`, `tests/e2e/case-arrival.spec.mjs`, `docs/ROTEIRO_10_6.md`.
- 10.5I.5: `src/scripts/header.ts`, `src/scripts/lib/inline-script.js`, `@font-face` de reserva em `global.css` (`font.fallback` nos tokens), `tests/e2e/loading.spec.mjs`, `tests/unit/inline-script.test.mjs`, `docs/PENDENCIAS.md`, `docs/SEGURANCA_E_PUBLICACAO.md`.
- 10.5C: `src/components/Section.astro`, `About.astro`, `Experience.astro`, `src/scripts/reveal.ts`, `src/i18n/*/about.json` e `experience.json`, `.slash-list` e `.text-link` em `global.css`, `tests/e2e/sections.spec.mjs`.
- 10.5D: `src/components/Work.astro`, `Case.astro`, `CaseFigure.astro`, `CaseIcon.astro`, `src/data/cases.ts`, `src/scripts/cases.ts`, `src/i18n/*/work.json`, slot `wide` em `Section.astro`, `tests/e2e/work.spec.mjs`, `tests/unit/images.test.mjs`.
- 10.5E: `src/components/Skills.astro`, `src/data/tech.ts`, `src/i18n/*/skills.json`, `tests/e2e/skills.spec.mjs`.
- 10.5F: `src/components/Contact.astro`, `SiteFooter.astro`, `stickyLabel` em `Section.astro`, `src/i18n/*/contact.json` e `footer.json`, `tests/e2e/contact.spec.mjs`.
- 10.5B.4.R1: `src/components/FocusFrame.astro`, `HeadPreferences.astro`, `global.css`, `index.astro`. Contrato: toda seção futura com `tabindex="-1"` inclui `<FocusFrame />` como último filho (sem ele, vale o anel de 2px).

## Bloqueios e pendências

- Sem bloqueios. Limitações aceitas e validações dispensadas: `docs/PENDENCIAS.md`. Manutenção: README.
- Em aberto a cada push: P-08 (auditoria do que cada novo commit acrescenta, antes do push).
- Pages com fonte Actions; publicação só pelo workflow manual, com aprovação do proprietário no GitHub.
- Contratos internos: seções usam `Section.astro` (já inclui o `FocusFrame`) e `data-reveal`; toda seção com `tabindex="-1"` inclui `<FocusFrame />` como último filho; textos só aprovados, em `src/i18n/<idioma>/<seção>.json`, com paridade; `--header-cover` para a área coberta pelo header.
