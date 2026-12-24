# Segurança de conteúdo e metadados de publicação

Estratégia definida na 10.5I.5 (2026-12-22), a aplicar na **10.7**. **As seções 1 a 5 (política) foram implementadas na 10.7.2 e aceitas pelo proprietário em 2026-12-23**; o Safari real segue não testado; a seção 6 foi implementada na 10.7.3, aceita na mesma data. Pendências correspondentes: P-03 a P-05 em [`PENDENCIAS.md`](PENDENCIAS.md).

## 1. O que o build tem

| Item | Situação | Efeito na política |
|---|---|---|
| Scripts embutidos | 3 (o terceiro desde a 10.5I.6): o do `<head>` (`HeadPreferences.astro`), o do header (`src/scripts/header.ts`, logo depois do `</header>`) e o da chegada por link direto a um case (`src/scripts/case-arrival.ts`, antes dos cases) | Um hash para cada |
| Scripts externos | 1 arquivo próprio em `/_astro/` | `'self'` |
| Folhas de estilo | 1 arquivo próprio em `/_astro/`; nenhum `<style>` embutido | `'self'` |
| Atributos `style` | Nenhum desde a 10.7.2; eram 5, no hero (`--in: 4` a `8`) | Proibidos por `style-src 'self'` (seção 4) |
| Atributos `on*`, `data:`, recursos externos | Nenhum | Nenhuma exceção |
| Fontes, imagens | 3 WOFF2 em `/fonts/`; 12 SVG e 12 WebP em `/images/`; ícones em `/brand/` e `/favicon.ico` | `'self'`; as fontes de reserva são do aparelho e não passam pela política |
| Conexões de script (`fetch`, WebSocket), workers, quadros, mídia, formulários | Nenhum | Sem diretiva própria: caem em `default-src 'none'`, `base-uri` ou `form-action` |
| Currículos (2 PDFs) e links externos | Só navegação e download em `<a>` | Não passam pela política |

## 2. Política

```
default-src 'none'; script-src 'self' 'sha256-<head>' 'sha256-<header>' 'sha256-<cases>'; style-src 'self';
img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'
```

Sem `'unsafe-inline'`, `'unsafe-hashes'` nem `'unsafe-eval'`. Entra como `<meta http-equiv="Content-Security-Policy">` logo depois do `<meta charset>` e antes de qualquer script: uma política por `<meta>` só vale para o que vem depois dela.

**Hashes gerados e verificados pelo build:**
1. Depois do build, ler cada HTML final de `dist/` e calcular o SHA-256 em base64 do conteúdo exato de cada `<script>` sem `src`. Não calcular a partir do código-fonte: o build pode mudar um espaço, e um byte diferente invalida o hash.
2. Escrever o `<meta>` com esses hashes.
3. Numa etapa separada, reler o `dist/` e falhar o build se: faltar o `<meta>`, ele não vier antes do primeiro script, houver script embutido sem hash, hash sem script, atributo `style` ou `on*`, `<style>` embutido, `data:` ou recurso de outra origem.

O texto dos scripts do header e dos cases é determinístico (`src/scripts/lib/inline-script.js`, com teste).

**Decidido em 2026-12-22: opção (a), sem dependência nova.** Opções avaliadas: (a) integração própria pequena, no fim do build; (b) `security.csp` do Astro, que calcula os hashes dos scripts e estilos que ele processa. Os três scripts embutidos daqui são `is:inline`, que o Astro não processa: em (b), os hashes deles teriam de ser informados à parte. **Recomendação: (a)**, com um só cálculo sobre o arquivo final e sem dependência nova. A verificação do passo 3 vale para as duas.

**Implementação (10.7.2):**
- `scripts/lib/csp.mjs`: funções puras que calculam os hashes, montam a política, inserem o `<meta>` e conferem o HTML e o CSS.
- `scripts/csp-integration.mjs`: integração do Astro no fim do build (`astro:build:done`), aplicada a todo HTML de `dist/`, inclusive a `404.html`. Relê os arquivos do disco e falha o build com a lista dos problemas. Precisa continuar a última em `integrations`.
- Os hashes não ficam escritos em lugar nenhum do código: mudar um script embutido basta para o próximo build gerar o hash novo.
- Recurso de um tipo novo (vídeo, `fetch`, manifesto, página em quadro) faz o verificador ou os testes falharem. Ampliar a política é decisão do proprietário.
- A política existe só no build: `make up` não a aplica; `make preview` e os testes, sim.

## 3. Limitações

- **GitHub Pages não permite definir cabeçalhos HTTP.** A política só pode ir em `<meta>`.
- **Por `<meta>` não funcionam** `frame-ancestors`, `report-uri`, `report-to`, `sandbox` nem o modo só de relatório. O site não consegue impedir por CSP que outra página o mostre num quadro. O risco é baixo: não há login, formulário nem ação sensível. Também não há aviso de violação em produção; por isso a verificação é toda antes de publicar.
- Também dependem de cabeçalho e ficam de fora: `X-Content-Type-Options`, `Permissions-Policy` e o HSTS próprio. `Referrer-Policy` pode ir em `<meta name="referrer">`.
- Cabeçalhos próprios exigiriam outra hospedagem ou um intermediário (CDN) na frente do Pages: decisão do proprietário, não necessária para publicar.
- **Falha de hash:** se o do `<head>` estiver errado, `data-js` não é aplicado e o site fica no layout sem JavaScript, com os links e sem PT/EN, tema e menu. O site continua legível, mas perde funções sem nenhum aviso. Se o do header estiver errado, o efeito é o mesmo; se for o dos cases, o link direto ainda abre o case, mas depois da pintura. Daí o passo 3 obrigatório.
- O verificador é uma rede de segurança para o conteúdo do próprio projeto, não um filtro de HTML hostil.
- Extensões do navegador podem gerar violações que não são do site.

## 4. Os cinco atributos `style`

Até a 10.7.2, em `Hero.astro`, `style="--in: 4"` a `"--in: 8"` definiam a ordem de entrada dos textos do hero, usada em `calc(420ms + var(--in) * 50ms)`. Com `style-src 'self'`, o navegador os ignoraria, e os cinco textos entrariam sem o atraso escalonado.

**Substituição (10.7.2):** cinco regras na folha de estilo do componente, por um atributo `data-in="4"` a `"8"`, com o mesmo valor de `--in`. Nenhum tempo muda. A alternativa `'unsafe-hashes'` também funcionou, mas abre uma exceção sem necessidade.

**Testes:** nenhum atributo `style` no HTML do build; atraso computado de 0,62, 0,67, 0,72, 0,77 e 0,82 s em cada texto; entrada do hero, movimento reduzido e página sem JavaScript iguais.

Estilos definidos por script (`el.style`) não são bloqueados pela política e não mudam.

## 5. Prova já feita e testes da aplicação

Protótipo em memória sobre o build da 10.5I.5, em Chrome, Firefox e WebKit automatizados:

| Variante | Violações | Resultado |
|---|---|---|
| Hashes e `style-src 'self'`, com os atributos | 1 (`style-src-attr`) | Funciona, sem o atraso dos textos do hero |
| O mesmo, com `'unsafe-hashes'` | 0 | Tudo funciona |
| **Hashes e atributos trocados por regras de CSS** | **0** | **Tudo funciona, sem exceção na política** |
| Hash errado no `<head>` | 1 (`script-src-elem`) | Layout sem JavaScript, com os links |

Conferido em cada variante funcional: idioma, tema, cases, ampliação, imagens e fontes.

Testes (os itens 1 a 4 em `tests/unit/csp.test.mjs` e `tests/e2e/csp.spec.mjs`; pendentes o Safari real, na H-15, e o item 6):
1. Unitário: o verificador do passo 3 acusa cada violação listada, por mutação.
2. Navegador: zero evento `securitypolicyviolation` na carga, na troca de idioma e tema, no menu, nos cases, na ampliação, na grade e no pipeline, nos dois idiomas e temas.
3. Navegador: script embutido estranho e recurso externo inseridos na página são bloqueados.
4. Falha: hash errado do `<head>` e, em separado, do header mantém os links acessíveis; o dos cases, o case aberto pelo arquivo da aplicação.
5. Suítes completas com a política ligada, e conferência no Safari real.
6. Depois da publicação: a página servida tem o mesmo `<meta>` do build.

## 6. Metadados de publicação (10.7.3)

Implementados e aceitos pelo proprietário em 2026-12-23; só o `noindex` muda depois.

| Item | Como está | Observação |
|---|---|---|
| `noindex` | Nas duas páginas | Na publicação autorizada (10.7.7), sai só da principal |
| Canonical | `https://kalloyer.github.io/`, só na página principal | Sem `?lang`, porque PT e EN são a mesma página; igual ao `og:url` e ao `sitemap` |
| `robots.txt` | Permite tudo e aponta o `sitemap` | Bloquear impediria a leitura do `noindex` |
| `sitemap.xml` | Uma URL, sem data | Até a publicação, aponta uma página com `noindex`: sem efeito, porque nada está no ar |
| `404.html` | Página própria, com a mesma política e o hash do script do `<head>` | Fora do `sitemap` e sem canonical |
| `/third-party-notices.txt` | Gerado no build | Citado num comentário do HTML das duas páginas |

As duas páginas usam uma só folha de estilo (`cssCodeSplit: false`): separadas, o Astro embutiria no HTML a folha pequena da 404, que a política bloqueia, e a principal pediria um arquivo a mais.

Decisões em `PLANO_PUBLICACAO.md`: endereço, gerador próprio sem dependência nova, deploy manual, bloqueio por qualquer vulnerabilidade do `npm audit` e licença.
