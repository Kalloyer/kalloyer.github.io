// Ajustes de currículo (após typst-body.typ): seção 12,5 pt, cargo 11 pt, espaçamento compacto, sem figuras.
// Com título no YAML, o Quarto mapeia "##" para o nível 1 do Typst e "###" para o nível 2.
#set par(leading: 0.6em, spacing: 0.7em)
#show heading.where(level: 1): set text(size: 12.5pt)
#show heading.where(level: 1): set block(above: 1.5em, below: 0.6em)
#show heading.where(level: 2): set text(size: 11pt)
#show heading.where(level: 2): set block(above: 1.1em, below: 0.35em)
#set list(spacing: 0.55em, indent: 0.4em)
