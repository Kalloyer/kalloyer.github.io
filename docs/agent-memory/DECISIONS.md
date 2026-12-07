# DECISIONS

Decisões duráveis. Formato: data, decisão, motivo, impacto.

## 2026-12-07: repositório público sem material privado

Decisão: publicar apenas assets autorizados e documentação técnica sanitizada; conteúdo editorial, protótipo e evidências ficam fora.
Motivo: o histórico do Git é público e permanente.
Impacto: a implementação recebe o conteúdo aprovado como dados fornecidos pelo proprietário.

## 2026-12-07: ícones

Decisão: Lucide para a interface, Simple Icons para marcas autorizadas, SVGs locais monocromáticos; Bash e Git como texto; Kubernetes e Helm adiados.
Motivo: licenças verificadas e política de marcas pendente.
Impacto: `DESIGN.md` seção 11.1 e `THIRD_PARTY_NOTICES.md`.

## 2026-12-07: idioma por URL

Decisão: `?lang=pt` e `?lang=en` prevalecem sobre a preferência salva e não a gravam.
Motivo: links explícitos devem ser previsíveis; a preferência muda só por ação do usuário.
Impacto: critério AC-I8 em `DESIGN.md` seção 9.

## 2026-12-07: Pages e licença

Decisão: Pages com fonte GitHub Actions e publicação inicial retirada; sem workflow de deploy até a 10.7. Sem licença de reutilização por enquanto, preservando as licenças de terceiros.
Motivo: o GitHub habilita e não permite desativar o Pages em repositórios `usuário.github.io`.
Impacto: README, PROJECT_MEMORY e AGENTS.md.

## 2026-12-07: versões da stack

Decisão: Node 26.13.1 (LTS instalada), Astro 7.4.14, TypeScript 6.0.3, Tailwind 4.3.5 com @tailwindcss/vite, @lucide/astro 1.88.0, versões exatas e lockfile.
Motivo: Astro 7 exige Node >=22.23.4; @astrojs/check aceita TypeScript ^5 ou ^6 (não o 7); a integração legada @astrojs/tailwind não é usada.
Impacto: README, `.nvmrc` e `package.json`.

## 2026-12-07: fontes

Decisão: fontes copiadas dos repositórios oficiais; Hanken Grotesk variável e JetBrains Mono estático (Regular e Medium), sem subconjunto.
Motivo: o JetBrains Mono oficial não publica WOFF2 variável; não há ferramenta de subconjunto instalada.
Impacto: `public/fonts/` e `THIRD_PARTY_NOTICES.md`; homologação visual na 10.5.

## 2026-12-07: operação local

Decisão: o Makefile usa o modo `--background` nativo do Astro 7 (`astro dev|preview --background`, com `.astro/*.json` e `.astro/*.log`) e `scripts/devctl.sh` acrescenta a verificação de identidade antes de encerrar; dev na 5177 e preview na 4177, ambos em loopback e com `strictPort`.
Motivo: evitar gerenciar PID próprio e nunca matar processos de terceiros; o Astro já limpa locks obsoletos.
Impacto: README e `Makefile`; sem resíduos versionados (`.astro/` já é ignorado).
