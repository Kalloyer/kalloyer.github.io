# ACTIVE_CONTEXT

Estado atual de trabalho.

## Branch e fase

- `main` no remoto, com CI e ensaio de publicação aprovados em `1914dd7` (2026-12-24). A 10.7.7 está em `91b3f60`, cuja CI reprovou por dois testes intermitentes; a correção, só nos testes, vem no commit seguinte (`DECISIONS.md`).
- 10.4 a 10.6, HV.R, HV.H e ED.H encerradas: site completo, composição visual e textos homologados e congelados.
- 10.7.1 a 10.7.5 aceitas (a 10.7.4 e a 10.7.5, como implementação local). **10.7.6 homologada em 2026-12-23, com o primeiro push da `main` autorizado.** 10.7.7 homologada em 2026-12-24 e autorizada até a espera da aprovação no GitHub; publicar depende da aprovação do proprietário lá.
- Homologações humanas em aberto: 10.7.H e 10.9.H. As dispensas da 10.6 continuam não testadas.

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

- Plano e checklist até a 10.9.H: `docs/PLANO_PUBLICACAO.md`. Lista única de pendências: `docs/PENDENCIAS.md`; em divergência, vale a lista.
- Em aberto para publicar: P-03 (`noindex` já retirado da principal; ambiente `github-pages` configurado; falta a publicação) e P-08 (auditoria do que cada novo commit acrescenta, antes do push).
- Pages com fonte Actions e sem publicação; o workflow de publicação é manual e só rodou em ensaio, aprovado em 2026-12-24.
- Contratos internos: seções usam `Section.astro` (já inclui o `FocusFrame`) e `data-reveal`; toda seção com `tabindex="-1"` inclui `<FocusFrame />` como último filho; textos só aprovados, em `src/i18n/<idioma>/<seção>.json`, com paridade; `--header-cover` para a área coberta pelo header.
