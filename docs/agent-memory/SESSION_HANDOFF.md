# SESSION_HANDOFF

## Última sessão (2026-12-24)

- Primeiro ensaio de publicação no GitHub reprovado por um teste do WebKit (L-20), sem publicar nada. Teste corrigido e revisado (`29e400b`), CI verde. Segundo ensaio reprovado por um defeito do header no Chrome (L-21), corrigido com uma espera curta aprovada pelo proprietário, com novo hash homologado (`DECISIONS.md`). Terceiro ensaio autorizado.
- 10.7.3, 10.7.4 e 10.7.5 aceitas, cada uma em commit local único: `e53e5e4`, `7742d5c` e `0c163a5`.
- 10.7.6: auditoria final e ajustes de documentação homologados, em commit único (`6b32c63`). Primeiro push feito e CI verde no GitHub, com o hash homologado. Resultado em `DECISIONS.md`.

As etapas anteriores estão no checklist de `docs/PLANO_PUBLICACAO.md`, e as decisões de cada uma, em `DECISIONS.md`.

## Não executado de propósito

- Falha proposital no GitHub, dispensada em 2026-12-24; configurações do ambiente `github-pages`; publicação.
- Validações dispensadas pelo proprietário, que continuam não testadas: `docs/PENDENCIAS.md`, "Validações da 10.6".

## Próximos passos

Cada um depende de autorização própria:

1. Repetir o ensaio sem publicar (`docs/PUBLICACAO.md`), já autorizado, uma única vez.
2. 10.7.7: retirar o `noindex` da principal, homologar o novo hash e publicar.

## Lembretes

- O hash do `dist/` muda na virada do ano, por causa do rodapé: homologar de novo.
- A cada atualização do Astro, conferir o critério de remoção dos overrides (`DECISIONS.md`).
