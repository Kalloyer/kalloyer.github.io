# Publicação e recuperação

Workflow `.github/workflows/publicacao.yml` (10.7.5). **Nada foi publicado.** Rodou três vezes no GitHub em 2026-12-24, sempre em ensaio: as duas primeiras pararam na validação, e a terceira terminou em "Conferir", aprovada. O ensaio e a publicação têm autorizações separadas do proprietário.

## O que o workflow faz

| Etapa | O que confere | Se falhar |
|---|---|---|
| Pedido | Modo, `main`, hash homologado e, para publicar, a confirmação digitada | Para em segundos |
| Validar | `make validate` e `make validate-browsers` inteiros, com o `npm audit` do momento; qualquer vulnerabilidade reprova | Nada é publicado |
| Conferir | O artefato guardado é, arquivo por arquivo, o testado nos três navegadores e o homologado; a 404 tem `noindex`; a principal não tem | Nada é publicado |
| Publicar | Só no modo publicar, com tudo acima aprovado. Entrega o artefato conferido, sem novo build e sem código do projeto | O site anterior continua no ar |
| Verificar | Cada arquivo servido é igual ao do artefato; o início e um endereço inexistente respondem como devem | Fica vermelho; ver "Recuperação" |

O ensaio, que é o padrão, termina em "Conferir". **Trava do `noindex`:** enquanto a página principal o tiver, o modo publicar é recusado. Saiu da principal na 10.7.7; a trava continua valendo se ele voltar.

## Enviar um commit

Cada push exige autorização própria, que não autoriza publicar. O primeiro foi em 2026-12-23 (`6b32c63`); o ensaio foi aprovado em 2026-12-24 (`1914dd7`). O histórico está em `agent-memory/DECISIONS.md`.

1. **Antes:** hash do `dist/` igual ao último homologado (o mais recente em `agent-memory/DECISIONS.md`) e auditoria do que o commit acrescenta: termos restritos, segredos e dados pessoais (P-08).
2. **Enviar:** `git push origin main`, sem force. Se for recusado, parar e investigar.
3. **Conferir:** SHA remoto igual ao local; só a "Validação" iniciada; nenhum alerta de segredo.
4. **CI:** os dois jobs verdes, com o mesmo hash homologado nos dois. Falhou: ler o registro e corrigir em commit novo, autorizado. Não reexecutar até passar.

## Ensaiar

1. Gere o build homologado e anote o hash: `make build` e `./scripts/with-node.sh node scripts/artefato.mjs hash dist`.
2. No GitHub, em Actions, "Publicação", "Run workflow": branch `main`, modo `ensaio`, o hash.
3. Hash diferente do homologado: compare a lista de arquivos do registro de "Validar" com `./scripts/with-node.sh node scripts/artefato.mjs lista dist`. **O ano do rodapé é gerado no build**: na virada do ano o hash muda, e o novo precisa ser homologado.

## Antes da primeira publicação

Exige autorização própria do proprietário (10.7.7). Configurações do ambiente `github-pages`, disponíveis em repositório público em qualquer plano atual do GitHub:

| Configuração | Aplicada e conferida em 2026-12-24 |
|---|---|
| Branches que publicam | Só a `main` |
| Revisor obrigatório | O proprietário |
| Impedir que a pessoa aprove a própria execução | Desligado: há um só responsável |
| Administradores ignoram as regras | Não |

Onde: Settings, Environments, `github-pages`. **Confira o revisor antes de publicar: sem ele, o job "Publicar" segue sem pedir aprovação.**

## Publicar

Exige autorização própria do proprietário. Na primeira publicação, o ensaio sobre o commit final foi dispensado em 2026-12-24: o modo publicar repete a mesma validação e a mesma conferência antes de pedir a aprovação.

1. "Validação" verde no commit a publicar, com o hash homologado nos dois jobs, e o ambiente configurado como na tabela acima.
2. Em Actions, "Publicação", "Run workflow": branch `main`, modo `publicar`, o hash homologado e a confirmação `publicar kalloyer.github.io`. A validação leva cerca de 20 minutos.
3. Com "Conferir" verde, a execução para à espera do revisor. Confira o SHA do commit e, em "Conferir", o hash e a "trava do noindex: inativa".
4. "Review deployments", marcar `github-pages`, "Approve and deploy". Rejeitar encerra sem publicar.
5. "Verificar" verde confirma cada arquivo no endereço real. Depois, o aceite do proprietário (10.7.H).

Rodapé: o ano é o do momento do build, em UTC. A partir das 21h de 31/12, horário de Brasília, o hash muda e "Conferir" recusa o antigo.

## Recuperação

| Situação | O que fazer |
|---|---|
| Primeira publicação com problema | Settings, Pages, menu ao lado do endereço, "Unpublish site": o site sai do ar, e o repositório não muda. A mesma ação retirou a publicação automática inicial deste repositório. Não há versão anterior a restaurar |
| Problema depois disso, com tempo | Reverter o commit na `main` (`git revert`, sem reescrever o histórico), validar, homologar o hash, enviar e publicar pelo fluxo completo |
| Problema urgente | Na última execução **em modo publicar que deu certo** (um ensaio não serve), reexecutar **só o job "Publicar"**. Antes, cancele ou rejeite qualquer execução de "Publicação" em andamento ou à espera de aprovação, porque ela segura a fila. O job entrega de novo o artefato daquela execução, sem repetir validação nem `npm audit`, e refaz a verificação. Vale por 30 dias, o limite do GitHub e da guarda do artefato |
| "Verificar" falhou, site parece certo | A rede do GitHub pode demorar a atualizar: reexecutar só "Verificar". Se repetir, tratar como problema |
| Dado que não podia estar público | "Unpublish site" na hora e apagar todas as execuções de "Publicação" que contêm o dado, inclusive ensaios: o artefato fica guardado por 30 dias, pode ser baixado, e reexecutá-las devolveria o dado ao ar. O histórico do Git continua público: tratar em separado |

- Não use "Re-run all jobs": um segundo artefato com o mesmo nome faz a publicação falhar e pode inutilizar aquela execução para o retorno urgente. Comece uma execução nova.
- Não há retorno automático: quem decide é o proprietário.
- Reverter para uma versão que tinha `noindex` na principal aciona a trava.

## A confirmar no GitHub

"Publicar" e "Verificar" nunca rodaram lá. Faltam conferir a reexecução só de "Publicar", o status de `/404.html` e o tempo até o site atualizar.
