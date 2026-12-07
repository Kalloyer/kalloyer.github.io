// Aplicado antes do modelo do Quarto: sem hifenização e bloco de título alinhado à esquerda
// (o do Quarto é centralizado; HTML e DOCX são à esquerda). A autoria não aparece no texto; fica nos metadados do PDF.
#set text(hyphenate: false)
#let article = {
  let base = article
  (..args) => {
    let n = args.named()
    set text(font: n.font) if n.at("font", default: none) != none  // inclui o número de página
    let names = if n.at("authors", default: none) == none { () } else { n.authors.map(a => content-to-string(a.name)) }
    block(width: 100%, below: 1.4em)[
      #text(size: 20pt, weight: "bold")[#n.at("title", default: none)]
      #if n.at("subtitle", default: none) != none [
        #v(0.2em)
        #text(size: 12.5pt)[#n.subtitle]
      ]
    ]
    let meta = (title: n.at("title", default: none), author: if names.len() > 0 { names.join(", ") } else { () })
    // metadados do PDF: definidos dentro do conteúdo, porque o modelo base os redefine
    base(..(n + (title: none, subtitle: none, authors: none)), { set document(..meta); args.pos().first() })
  }
}
