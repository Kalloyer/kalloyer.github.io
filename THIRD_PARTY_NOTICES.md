# Avisos de terceiros

Materiais de terceiros versionados neste repositório ou usados por ele. Cada um segue a própria licença: nem a MIT do código próprio nem a reserva de direitos do conteúdo autoral, ambas no [`LICENSE`](LICENSE), valem para eles. Marcas pertencem aos seus titulares; o uso identifica a tecnologia e não sugere endosso.

## Ícones de tecnologia

Desde a 10.5E.R1, as etiquetas de tecnologia usam só ícones genéricos do Lucide (seção Lucide abaixo); nenhum logotipo de marca é versionado ou distribuído. As tecnologias citadas pelo nome são marcas dos seus titulares; o uso identifica a tecnologia e não sugere endosso.

### Histórico: ícones de marca retirados na 10.5E.R1

Até o commit `40c7403`, `public/icons/tech/` continha cópias sem alteração de [Simple Icons](https://simpleicons.org), revisão `51aa779cf8c16e1a902f543be406688d22fa7db9` (caminhos SVG dedicados ao domínio público, CC0 1.0; as marcas não são cobertas por essa licença). Os avisos abaixo continuam valendo para essas cópias no histórico do Git; o site atual não as distribui. Origem e SHA-256 completos (conferidos contra o commit `40c7403`) em `docs/DESIGN.md`, seção 11.1.

| Arquivo | Tecnologia | Origem declarada | Condições |
|---|---|---|---|
| `typescript.svg` | TypeScript | typescriptlang.org/branding | Variante de uma cor prevista nas diretrizes oficiais; não alterar a forma, não integrar a logotipo de produto, não sugerir endosso |
| `modelcontextprotocol.svg` | Model Context Protocol | modelcontextprotocol/docs, `logo/light.svg` | Repositório de origem sob licença MIT (aviso abaixo) |
| `fastapi.svg` | FastAPI | tiangolo/fastapi, `docs/en/docs/img/icon-white.svg` | Repositório de origem sob licença MIT (aviso abaixo) |

Os ícones do Kubernetes, do Helm e do Bash nunca foram versionados ou foram removidos antes (10.3.Z.2); essas tecnologias usam ícones genéricos.

### Aviso MIT: modelcontextprotocol/docs

Copyright (c) 2024–2025 Anthropic, PBC and contributors

### Aviso MIT: tiangolo/fastapi

Copyright (c) 2018 Sebastián Ramírez

## Texto da licença MIT

Aplicável aos avisos MIT de terceiros deste arquivo (o código próprio tem a sua no `LICENSE`): modelcontextprotocol/docs e tiangolo/fastapi (histórico acima), os ícones do Lucide derivados do Feather (seção Lucide abaixo) e o CSS de base do Tailwind (última seção).

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Fontes (`public/fonts/`)

Copiadas sem alteração, em WOFF2, dos repositórios oficiais. Licença SIL Open Font License 1.1 (texto completo em cada pasta, `OFL.txt`, a ser mantido junto das fontes).

| Arquivo | Origem | Versão | SHA-256 |
|---|---|---|---|
| `hanken-grotesk/HankenGrotesk-Variable.woff2` (original `fonts/webfonts/HankenGrotesk[wght].woff2`) | github.com/marcologous/hanken-grotesk | commit `eff37d18946b018ad239cf5fd3992db5d19b82a0` (2026-09-02; o repositório não publica releases) | `170db667e22d3d138440de92431b2a4c7695ad06bef89354e59b25b4114dd7eb` |
| `hanken-grotesk/OFL.txt` | idem, `OFL.txt` | idem | `e02ccb89a86839b22feff7872ff5cc355cc0f58318d29eee20e2cf83a612f16d` |
| `jetbrains-mono/JetBrainsMono-Regular.woff2` | github.com/JetBrains/JetBrainsMono, release `v2.304` (`fonts/webfonts/`) | 2.304 | `a9cb1cd82332b23a47e3a1239d25d13c86d16c4220695e34b243effa999f45f2` |
| `jetbrains-mono/JetBrainsMono-Medium.woff2` | idem | 2.304 | `086c48dfbea9ddaff1320f7e09399b8e2924e88ce67453721255db3bdbb5a353` |
| `jetbrains-mono/OFL.txt` | idem, `OFL.txt` do zip | 2.304 | `30f0c136e3c88e422d0791acd97238870f9054a9729bc34cf2ff0d4ed8cac4ad` |

Avisos de copyright (iguais aos dos `OFL.txt`): "Copyright 2021 The Hanken Grotesk Project Authors (https://github.com/marcologous/hanken-grotesk)" e "Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono)". O zip `JetBrainsMono-2.304.zip` tem SHA-256 `6f6376c6ed2960ea8a963cd7387ec9d76e3f629125bc33d1fdcd7eb7012f7bbf`. O JetBrains Mono oficial só distribui WOFF2 estático; as variantes variáveis oficiais são TTF.

### Fonte embutida nos currículos

Os PDFs de `public/resume/` embutem subconjuntos da Liberation Sans e da Liberation Sans Bold 2.1.5 (SIL Open Font License 1.1). A OFL não se estende aos documentos criados com a fonte, que seguem com direitos reservados. Os arquivos da fonte não são versionados nem distribuídos à parte. Avisos: "Digitized data copyright (c) 2010 Google Corporation." e "Copyright (c) 2012 Red Hat, Inc."; Liberation é marca da Red Hat, Inc.

## Lucide (`@lucide/astro` 1.88.0)

Ícones genéricos da interface, embutidos no build como SVG local (sem CDN). Licença ISC:

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

Alguns ícones do Lucide derivam do projeto Feather (MIT, Copyright (c) 2013-present Cole Bemis; texto em "Texto da licença MIT", acima). Entre os ícones usados hoje, estão nessa lista `arrow-up-right`, `chevron-down`, `chevron-up`, `minimize-2`, `moon` e `x` (interface) e `code`, `database` e `server` (etiquetas de tecnologia, desde a 10.5E.R1); `sun` não. Também deriva do Feather o `panels-top-left` (pipeline), que o pacote lista pelo nome antigo, `layout`. Lista conferida na 10.5E.R1 contra o `LICENSE` do pacote 1.88.0. Ao incluir novos ícones, conferir a lista do `LICENSE` do pacote.

## Dependências de desenvolvimento e build

Os pacotes não são redistribuídos no site gerado (`dist/`), salvo o CSS de base do Tailwind (abaixo) e os ícones do Lucide (acima): astro 7.4.14 (MIT), typescript 6.0.3 (Apache-2.0), @astrojs/check 0.9.12 (MIT), tailwindcss e @tailwindcss/vite 4.3.5 (MIT) e, só nos testes, @playwright/test 1.65.2 (Apache-2.0), @axe-core/playwright e axe-core 4.14.1 (MPL-2.0). Entre as transitivas instaladas há pacotes sob LGPL-3.0-or-later (binários nativos opcionais do `sharp`) e MPL-2.0 (`lightningcss`), usados só no build. As demais transitivas são MIT, ISC, Apache-2.0, BSD-2-Clause, BSD-3-Clause, 0BSD, BlueOak-1.0.0 e CC0-1.0, pelo `package-lock.json`; os pacotes não são versionados aqui. `npm audit`: 0 vulnerabilidades em 2026-12-22.

**Tailwind CSS no site gerado:** o CSS de base do Tailwind entra no arquivo de `dist/_astro/`. Licença MIT (texto acima), Copyright (c) Tailwind Labs, Inc. A compilação não mantém esse aviso no arquivo, nem os do Lucide e do Feather no HTML: por isso o site distribui os avisos à parte (seção seguinte).

## Avisos distribuídos com o site

O build gera `/third-party-notices.txt` (`src/pages/third-party-notices.txt.ts`) com as licenças por inteiro do Lucide, com a parte do Feather, do Tailwind e das duas fontes, copiadas dos pacotes instalados e dos `OFL.txt`. As duas páginas citam o arquivo num comentário do HTML. Ao distribuir material novo de terceiros, incluí-lo ali e aqui.
