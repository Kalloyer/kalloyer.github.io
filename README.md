# kalloyer.github.io

Professional portfolio of Kalleu Ribeiro, focused on Data Engineering and Solutions Engineering.

Site pessoal bilíngue (PT-BR padrão, EN-US na mesma URL), página única, previsto em Astro estático com Tailwind e componentes próprios, sem backend.

## Estado

Etapas 10.4A e 10.4A.1: repositório público criado com a documentação de design e os assets autorizados. **Ainda não há código do site, dependências nem build.**

**GitHub Pages:** o GitHub habilitou o serviço automaticamente ao primeiro push (repositórios `usuário.github.io`) e não permite desativá-lo. A configuração foi corrigida para a fonte **GitHub Actions** e a publicação inicial foi retirada (Unpublish site); o domínio não serve conteúdo. O serviço continua existente. Não há workflow de deploy; a publicação definitiva fica condicionada à etapa 10.7.

## Estrutura

```text
AGENTS.md                 regras permanentes para agentes de código
CLAUDE.md                 integração com Claude Code (aponta para AGENTS.md)
THIRD_PARTY_NOTICES.md    origem e licenças de materiais de terceiros
docs/
  DESIGN.md               design system: marca, cor, tipografia, layout, movimento, ícones, ajustes
  design/
    design-tokens.json    tokens (fonte de verdade dos valores)
    IMAGE_INVENTORY.md    inventário das imagens dos cases, com SHA-256
  resume-src/             fontes dos currículos (Quarto/Typst)
  agent-memory/           memória operacional dos agentes
public/
  brand/                  logo K Pipeline, favicons
  icons/tech/             ícones de tecnologia (Simple Icons)
  images/cases/           imagens dos quatro cases, em PT-BR e EN-US
  resume/                 currículos públicos em PDF
```

## Decisões principais

- Idioma: `?lang=pt` e `?lang=en`; o parâmetro válido prevalece sobre a preferência salva e não a altera; só os controles PT e EN gravam a preferência.
- Ícones: Lucide para a interface (ainda não instalado), Simple Icons para marcas autorizadas, SVGs locais e monocromáticos; Bash e Git são texto.
- Detalhes em [`docs/DESIGN.md`](docs/DESIGN.md).

## Conteúdo e privacidade

O conteúdo editorial aprovado, o protótipo e as evidências de desenvolvimento são mantidos fora deste repositório. Os cases usam imagens sintéticas ou conceituais, sem dados reais, e clientes e produtos restritos são generalizados. Detalhes em [`AGENTS.md`](AGENTS.md).

## Licenças

Decisão do autor: sem licença de reutilização por enquanto. O código e o conteúdo autorais ficam com todos os direitos reservados até nova decisão; o repositório público não concede permissão de reuso. Materiais de terceiros mantêm suas licenças; veja [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md). O logo e os currículos são do autor, sem licença de reuso.
