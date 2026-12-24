# Publicação e recuperação

Workflow `.github/workflows/publicacao.yml` (10.7.5). **Nada foi publicado, e ele ainda não rodou no GitHub**: isso depende do primeiro push, depois da 10.7.6. O ensaio e a publicação têm autorizações separadas do proprietário.

## O que o workflow faz

| Etapa | O que confere | Se falhar |
|---|---|---|
| Pedido | Modo, `main`, hash homologado e, para publicar, a confirmação digitada | Para em segundos |
| Validar | `make validate` e `make validate-browsers` inteiros, com o `npm audit` do momento; qualquer vulnerabilidade reprova | Nada é publicado |
| Conferir | O artefato guardado é, arquivo por arquivo, o testado nos três navegadores e o homologado; a 404 tem `noindex`; a principal não tem | Nada é publicado |
| Publicar | Só no modo publicar, com tudo acima aprovado. Entrega o artefato conferido, sem novo build e sem código do projeto | O site anterior continua no ar |
| Verificar | Cada arquivo servido é igual ao do artefato; o início e um endereço inexistente respondem como devem | Fica vermelho; ver "Recuperação" |

O ensaio, que é o padrão, termina em "Conferir". **Trava do `noindex`:** enquanto a página principal o tiver, o modo publicar é recusado. Ele só sai na 10.7.7.

## Ensaiar

1. Gere o build homologado e anote o hash: `make build` e `./scripts/with-node.sh node scripts/artefato.mjs hash dist`.
2. No GitHub, em Actions, "Publicação", "Run workflow": branch `main`, modo `ensaio`, o hash.
3. Hash diferente do homologado: compare a lista de arquivos do registro de "Validar" com `./scripts/with-node.sh node scripts/artefato.mjs lista dist`. **O ano do rodapé é gerado no build**: na virada do ano o hash muda, e o novo precisa ser homologado.

## Antes da primeira publicação

Exige autorização própria do proprietário (10.7.7). Configurações do ambiente `github-pages`, disponíveis em repositório público em qualquer plano atual do GitHub:

| Configuração | Hoje (lido em 2026-12-23) | Aprovado |
|---|---|---|
| Branches que publicam | Só a `main` | Manter |
| Revisor obrigatório | Nenhum | O proprietário |
| Impedir que a pessoa aprove a própria execução | Desligado | Manter desligado: há um só responsável |
| Administradores ignoram as regras | Sim | Não |

Depois: ensaio aprovado sobre o mesmo commit, modo `publicar`, hash, a frase de confirmação e a aprovação no GitHub.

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

O hash do build gerado lá, a troca de dados entre os workflows, a reexecução só de "Publicar", o status de `/404.html` e o tempo até o site atualizar.
