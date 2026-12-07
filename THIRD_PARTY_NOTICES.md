# Avisos de terceiros

Materiais de terceiros versionados neste repositório. O código e o conteúdo autorais não têm licença escolhida (todos os direitos reservados). Marcas pertencem aos seus titulares; o uso identifica a tecnologia e não sugere endosso.

## Ícones de tecnologia (`public/icons/tech/`)

Cópias sem alteração de [Simple Icons](https://simpleicons.org), revisão `51aa779cf8c16e1a902f543be406688d22fa7db9`. Os caminhos SVG do Simple Icons são dedicados ao domínio público (CC0 1.0); as marcas representadas não são cobertas por essa licença.

| Arquivo | Tecnologia | Origem declarada | Condições |
|---|---|---|---|
| `typescript.svg` | TypeScript | typescriptlang.org/branding | Variante de uma cor prevista nas diretrizes oficiais; não alterar a forma, não integrar a logotipo de produto, não sugerir endosso |
| `modelcontextprotocol.svg` | Model Context Protocol | modelcontextprotocol/docs, `logo/light.svg` | Repositório de origem sob licença MIT (aviso abaixo) |
| `fastapi.svg` | FastAPI | tiangolo/fastapi, `docs/en/docs/img/icon-white.svg` | Repositório de origem sob licença MIT (aviso abaixo) |

Os ícones do Kubernetes e do Helm (marcas da Linux Foundation) não são versionados até a confirmação das regras de uso das marcas. Bash e Git aparecem apenas como texto.

### Aviso MIT: modelcontextprotocol/docs

Copyright (c) Anthropic, PBC e colaboradores.

### Aviso MIT: tiangolo/fastapi

Copyright (c) 2018 Sebastián Ramírez.

### Texto da licença MIT (aplicável aos dois avisos acima)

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

## Lucide (`@lucide/astro` 1.88.0)

Ícones genéricos da interface, embutidos no build como SVG local (sem CDN). Licença ISC:

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

Alguns ícones do Lucide derivam do projeto Feather (MIT, Copyright (c) 2013-present Cole Bemis; texto da licença MIT acima). Entre os ícones usados hoje, `moon` está nessa lista; `sun` não. Ao incluir novos ícones, conferir a lista do `LICENSE` do pacote.

## Dependências de desenvolvimento e build

Não são redistribuídas no site gerado (`dist/`): astro 7.4.14 (MIT), typescript 6.0.3 (Apache-2.0), @astrojs/check 0.9.12 (MIT), tailwindcss e @tailwindcss/vite 4.3.5 (MIT). Entre as transitivas instaladas há pacotes sob LGPL-3.0-or-later (binários nativos opcionais do `sharp`) e MPL-2.0 (`lightningcss`), usados só no build. O CSS gerado mantém o aviso MIT do Tailwind. `npm audit`: 0 vulnerabilidades em 2026-12-07.
