// Estilo editorial Typst (aplicado após o modelo do Quarto, que redefine par/justify): hierarquia, tabelas e legendas. Sem divisores sob títulos. Fonte, margens e papel vêm de _quarto.yml.
// Escala (documento): título 20 pt, seção 15 pt, subseção 12,5 pt, demais 11 pt.
// Cores: única fonte em _brand.yml (o Quarto expõe como brand-color).
#let ink = brand-color.ink
#let muted = brand-color.muted
#let rule = brand-color.rule

#set par(justify: false, leading: 0.72em, spacing: 1.0em)
#set text(hyphenate: false)
#show heading: set text(fill: ink, weight: "bold")
#show heading: set block(above: 1.6em, below: 0.7em)
#show heading.where(level: 1): set text(size: 20pt)
#show heading.where(level: 2): set text(size: 15pt)
#show heading.where(level: 3): set text(size: 12.5pt)
#show heading.where(level: 4): set text(size: 11pt)
#show heading.where(level: 5): set text(size: 11pt, style: "italic")

#show figure.caption: set text(size: 9.5pt, fill: muted)
#show figure.caption: set align(left)
#show figure: set block(breakable: false)
#show table: set text(size: 10pt)
#set table(stroke: (x, y) => if y == 0 { (bottom: 1pt + ink) } else { (top: 0.5pt + rule) })
