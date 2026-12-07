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
