# PROJECT_MEMORY

Memória estável do projeto. Atualize só com informação durável e confirmada.

## Projeto

- Site profissional bilíngue de Kalleu Ribeiro (PT-BR padrão, EN-US na mesma URL), página única, Astro estático planejado, sem backend.
- Repositório público `Kalloyer/kalloyer.github.io`, branch `main`. Pages: o serviço foi habilitado automaticamente pelo GitHub e não pode ser desativado; está configurado para a fonte GitHub Actions e a publicação inicial foi retirada. Sem workflow de deploy; publicação definitiva só na etapa 10.7, com autorização.
- Licença: sem licença de reutilização por enquanto (decisão do autor); preservar avisos e licenças de terceiros (`THIRD_PARTY_NOTICES.md`).
- Stack planejada (não instalada): Astro, Tailwind, componentes próprios, Lucide (interface), Simple Icons (marcas).

## Fontes de verdade

- `docs/DESIGN.md`, `docs/design/design-tokens.json`, `docs/design/IMAGE_INVENTORY.md`, `public/`.
- Conteúdo editorial aprovado (251 chaves por idioma): fornecido pelo proprietário fora do repositório; não versionar.

## Decisões estáveis

- `?lang=pt` e `?lang=en`; o parâmetro vale mais que a preferência salva e não grava; só os controles gravam; PT-BR por padrão.
- Scroll-spy em 35% da janela, sujeito à validação do header (A10); `aria-current="location"` só no link ativo.
- Bash e Git são texto; Kubernetes e Helm fora do Git até confirmar as marcas.
- Container fluido de até 1280 px; tema escuro padrão.

## Regras críticas

- Sem materiais privados, sem dependências e sem publicação sem autorização (ver `AGENTS.md`).
- Pendências de design: A1 a A10 e A13 (`DESIGN.md` seção 12).
