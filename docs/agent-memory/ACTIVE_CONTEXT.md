# ACTIVE_CONTEXT

Estado atual de trabalho.

## Branch e fase

- `main`. Etapas 10.4B (stack), 10.4C (Makefile, porta 5177, hot reload), 10.4D (testes e validação) e 10.5A (fundação visual: tipografia, espaçamento A13, primitivas) concluídas; migração do ambiente para WSL2 concluída.
- Próxima: 10.5B (header, hero e pipeline), somente com pedido explícito do proprietário.

## Arquivos relevantes

- `AGENTS.md`, `docs/DESIGN.md`, `docs/design/design-tokens.json`, `THIRD_PARTY_NOTICES.md`.

## Bloqueios e pendências

- Confirmar regras de marca de Kubernetes e Helm antes de versionar os ícones.
- Pages com fonte Actions e sem publicação; workflow de deploy só na 10.7. Licença do código: sem licença por enquanto. Homologação visual das fontes: 10.5.
- Migração para WSL2 (10.5A.W) concluída e homologada visualmente (página técnica) pelo proprietário em 2026-12-20; essa aprovação não cobre as fontes (10.5), A13 nem 10.5B.H. Override `css-what` 8.1.0 e `core.autocrlf=input`: ver `docs/agent-memory/DECISIONS.md` (2026-12-20). Commit e push autorizados e executados em 2026-12-20 (`FIX: corrigir vulnerabilidades do css-what e documentar migração para WSL2`).
- Homologações humanas futuras: 10.5B.H, 10.5D.H, 10.5H.H, 10.5I.H, 10.6.H, 10.7.H, 10.9.H.
