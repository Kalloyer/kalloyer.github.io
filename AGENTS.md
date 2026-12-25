# AGENTS.md

Regras permanentes para agentes de código neste repositório. Contexto dinâmico fica em `docs/agent-memory/`.

## Objetivo e escopo

Site profissional bilíngue de Kalleu Ribeiro (PT-BR padrão, EN-US na mesma URL), com foco em Engenharia de Dados e Engenharia de Soluções. Página única, Astro estático, Tailwind e componentes próprios, sem backend. O site está implementado por inteiro, com a composição visual homologada, e não foi publicado. Estado e próximas etapas em `docs/agent-memory/ACTIVE_CONTEXT.md` e `docs/PLANO_PUBLICACAO.md`.

## Fontes de verdade

1. `docs/DESIGN.md` e `docs/design/design-tokens.json` (tokens, componentes, ajustes A1 a A13, decisões de idioma e navegação). Divergência entre os dois é erro.
2. `docs/design/IMAGE_INVENTORY.md` e `public/images/cases/` (imagens autorizadas, com SHA-256).
3. `public/brand/` (logo e favicons oficiais) e `public/resume/` (currículos públicos; fontes em `docs/resume-src/`).
4. O conteúdo editorial aprovado (textos PT-BR e EN-US, 251 chaves por idioma) é fornecido pelo proprietário fora deste repositório e convertido em dados bilíngues na implementação. Não existe aqui e não deve ser recriado de memória.

Não invente fatos, números, datas, resultados ou responsabilidades. Diferencie contribuição individual, trabalho em equipe e resultado coletivo, e código desenvolvido de validado, publicado ou usado em produção. Data Automation Architecture é sempre proposta de arquitetura.

## Fluxo de implementação e validação

- Projeto encerrado em 2026-12-24, em manutenção (README, "Manutenção"). Uma rodada por vez, só com pedido explícito; não reabrir etapas homologadas.
- Antes de editar, mapear só a área da tarefa. Alterações pequenas, validação mínima relevante após cada uma.
- Antes de cada rodada ou subrodada: consultar mockups, protótipos, notas, tokens, conteúdo aprovado e decisões, começando pelos materiais históricos guardados no repositório privado do proprietário (`acervo/identidade-visual/`); não pedir de novo o que já está documentado; apresentar dúvidas, divergências e decisões numeradas, com contexto, alternativas, impactos e recomendação, e aguardar aprovação explícita das relevantes. Não inventar textos, traduções, medidas, componentes ou comportamentos contrários às referências aprovadas. Decisões técnicas rotineiras que não alteram contratos não interrompem o trabalho.
- Operação local por `make` (`make help`): `make up` (dev em 127.0.0.1:5177), `make check`, `make build`, `make test`, `make validate`, `make validate-browsers` (Firefox e WebKit), `make preview` (127.0.0.1:4177). Nunca encerre processos de terceiros pela porta; use `make down`.
- Validar sempre: `git diff --check`, referências locais, valores de `design-tokens.json` iguais ao `DESIGN.md`, SHA-256 dos assets inalterados, e (com a implementação) build, acessibilidade, `prefers-reduced-motion` e as sete larguras de `DESIGN.md` seção 5.2, nos dois temas e idiomas.
- `make validate` antes de versionar; para a varredura de termos restritos, `RESTRICTED_TERMS_FILE=<lista privada> make test`. Testes usam o Chrome do sistema, porta 4178 e diretório de estado temporário; não toque o servidor real nem baixe navegadores. Nos marcos, rode também `make validate-browsers`, nunca ao mesmo tempo (README, "Firefox e WebKit"); relate as falhas reais conhecidas, que não são aprovações.
- Validação proporcional (aprovada em 2026-12-23): durante o trabalho, só as suítes ligadas à mudança; na dúvida, ou com CSS global, tokens, dependências, configuração ou ajudantes de teste, a completa. Nos marcos (fim de subrodada, commit de código, publicação), a completa é obrigatória e só não se repete quando os hashes do `dist/` e dos testes são iguais aos já validados. Resultados parciais saem assim que existirem, marcados como parciais.
- A validação automatizada não substitui a homologação humana.

## Homologações humanas obrigatórias

O proprietário aprova cada item antes de a próxima fase depender dele. **Em aberto:** nenhuma; o projeto foi encerrado em 2026-12-24. **Concedidas:** 10.7.H, 10.8 e 10.9.H, em 2026-12-24; 10.3A.1.H, 10.3B.H, 10.3.Z.1.H, 10.5I.H (aceite técnico), 10.6.H (com as dispensas de `docs/ROTEIRO_10_6.md`, não testadas) e HV.01 a HV.15, encerradas em 2026-12-22 (HV.H) com a composição atual, o que inclui os itens transferidos da 10.5B.H, da 10.5D.H e da 10.5H.H; ED.H (rodada editorial), em 2026-12-22; e 10.7.6 (auditoria final), em 2026-12-23. O visual está congelado: nenhuma mudança de aparência sem autorização. Nunca declare uma homologação como concedida sem registro do proprietário.

## Privacidade

- Não ler nem versionar `.env`, credenciais, tokens, chaves, cookies ou arquivos de autenticação.
- Não versionar código corporativo privado, dados pessoais ou reais, capturas internas, documentos restritos, e-mail ou telefone pessoais. Nomes de empregadores podem constar; clientes e produtos restritos ficam generalizados.
- Ficam fora do repositório: conteúdo editorial bilíngue e seus inventários, notas e capturas do protótipo, mockups de referência, BRAG, matriz, evidências e contatos. Não os copie para o checkout, mesmo que ignorados pelo `.gitignore`: o histórico do Git é público e permanente.
- Antes de cada commit, conferir candidatos, arquivos ignorados e o diff staged, e executar a verificação de termos restritos do proprietário (lista mantida fora do repositório; nunca imprimir os termos).
- Não incluir caminhos pessoais do ambiente de trabalho em documentos versionados.

## Dependências

- Dependências diretas atuais: astro, typescript, @astrojs/check, tailwindcss, @tailwindcss/vite, @lucide/astro e, de desenvolvimento, @playwright/test (10.4D) e @axe-core/playwright (10.5I.2), em versões exatas, com `package-lock.json` versionado. Overrides transitivos vigentes: `css-what` 8.1.0 e `domutils` 4.1.2 (motivo e critério de remoção em `docs/agent-memory/DECISIONS.md`); não acrescente outros sem aprovação. Qualquer outro pacote (React, Motion, lint) só na rodada correspondente, com versão fixa, licença verificada e `npm audit` revisado; nunca `npm audit fix --force`.
- Node via `.nvmrc`; não alterar o Node padrão global.
- Sem CDN, sem fontes remotas, sem scripts de terceiros. Ícones e fontes auto-hospedados (`DESIGN.md` seções 3.1 e 11.1).
- Não atualizar Node nem ferramentas globais. Sem Quarto, LaTeX ou instalações para renderizar os currículos sem autorização.
- Manter `THIRD_PARTY_NOTICES.md` em dia a cada material de terceiros. Etiquetas de tecnologia só com ícones genéricos do Lucide (10.5E.R1); logotipo de marca só com nova decisão do proprietário.
- Licença (10.7.1): MIT só para o código próprio, com o escopo do `LICENSE`; textos, imagens, currículos, logo e identidade visual reservados. Não mudar licença nem escopo, nem publicar no GitHub Pages, criar deploy nem criar ou mudar workflows sem aprovação (existem o de validação, da 10.7.4, e o de publicação manual, da 10.7.5; o site está no ar desde 2026-12-24, com a fonte do Pages em GitHub Actions).

## Git

- Somente `main`. Sem branches auxiliares, WIPs, stashes, worktrees, `.bak`, logs ou `tmp` no projeto.
- Publicação das seis telas ilustrativas autorizada pelo proprietário em 2026-12-23 (P-10 encerrada). Todo push da `main` continua a exigir a auditoria do histórico (P-08) e autorização própria.
- A 10.7.6 foi homologada e o primeiro push, autorizado, em 2026-12-23. A auditoria integral do histórico foi até `0c163a5`; dali em diante, audita-se o que cada commit acrescenta, antes do push. Procedimento em `docs/PUBLICACAO.md`. Autorizar push ou ensaio no GitHub não autoriza publicar: são decisões separadas do proprietário.
- Commit, push, PR e merge somente com pedido ou autorização explícita da rodada. Sem force push e sem contornar hooks.
- Mensagem: `PREFIXO: Descrição objetiva em português` (FEAT, FIX, PERF, REFACTOR, DOCS, TEST, CHORE, CI, BUILD, STYLE, REVERT). Sem trailers (`Co-Authored-By`, sessão ou URL), por decisão do proprietário; os que já existem no histórico ficam.
- Identidade local: e-mail noreply do GitHub da conta, sem alterar configuração global.
- Adicionar por caminho explícito (nunca `git add .`) e revisar o diff staged.
- Commit e push têm autorizações separadas: a rodada pode terminar só com commit local, ou sem commit. O histórico não é reescrito. Todo push autorizado termina com a auditoria pós-push: SHA local igual ao remoto, árvore limpa, visibilidade, identidade noreply, conteúdo remoto no escopo, nenhum material privado no histórico, só a "Validação" iniciada e nenhuma publicação disparada.

## Auditoria e limpeza

Ao fim de cada etapa: auditar o repositório e os arquivos locais sem remover nada (`AUDIT ONLY`), relatar, obter aprovação humana e só então limpar por caminhos exatos. Nunca apagar originais, assets homologados nem arquivos do proprietário. Temporários ficam em diretório fora do projeto e são removidos ao final.

## Estilo e entrega

Respostas diretas, em português. Entrega final compacta: feito, arquivos alterados, validações, não executado, riscos, pendências, commit e push.
