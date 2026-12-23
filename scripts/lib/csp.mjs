// Política de segurança de conteúdo (P-01, 10.7.2; docs/SEGURANCA_E_PUBLICACAO.md). Funções puras, sem dependência:
// calculam os hashes dos scripts embutidos no HTML final, inserem o <meta> e conferem o resultado.
import { createHash } from 'node:crypto';

/** Diretivas fixas; os hashes entram em script-src. O que não está aqui cai em default-src 'none'. */
const DIRECTIVES = {
  'default-src': ["'none'"],
  'script-src': ["'self'"],
  'style-src': ["'self'"],
  'img-src': ["'self'"],
  'font-src': ["'self'"],
  'base-uri': ["'none'"],
  'form-action': ["'none'"],
};
const CHARSET = /<meta charset="?utf-8"?\s*\/?>/i;
// Elementos cujo conteúdo é texto, não marcação.
const RAW_TEXT = new Set(['script', 'style', 'textarea', 'title']);
// Elementos que a política bloqueia ou que mudariam o alcance dela.
const FORBIDDEN = new Set(['applet', 'audio', 'base', 'embed', 'form', 'frame', 'iframe', 'object', 'style', 'track', 'video']);
const LINK_RELS = new Set(['stylesheet', 'icon', 'apple-touch-icon', 'canonical', 'preload', 'modulepreload']);
const URL_ATTRS = new Set(['action', 'background', 'data', 'formaction', 'href', 'imagesrcset', 'ping', 'poster', 'src', 'srcset', 'xlink:href']);
const ENTITIES = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', colon: ':', sol: '/', Tab: '\t', NewLine: '\n' };

const decode = (s) => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));?/gi, (all, hex, dec, name) => {
  if (hex || dec) {
    const code = parseInt(hex ?? dec, hex ? 16 : 10);
    return code <= 0x10ffff ? String.fromCodePoint(code) : all;
  }
  return ENTITIES[name] ?? all;
});

/** Etiquetas de abertura do HTML, com atributos e, nos elementos de texto, o conteúdo exato. */
export function tags(html) {
  const out = [];
  let at = 0;
  while ((at = html.indexOf('<', at)) >= 0) {
    if (html.startsWith('<!--', at)) {
      const end = /--!?>/g; // <!--> também é um comentário completo, e --!> também o fecha
      end.lastIndex = at + 2;
      if (!end.exec(html)) throw new Error('comentário sem fim no HTML');
      at = end.lastIndex;
      continue;
    }
    const open = /<([a-z][^\s/>]*)/iy;
    open.lastIndex = at;
    const match = open.exec(html);
    if (!match) {
      at += 1;
      continue;
    }
    const tag = { name: match[1].toLowerCase(), attrs: [], start: at };
    const attr = /[\s/]*([^\s/>=][^\s/>=]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?/y;
    let cursor = open.lastIndex;
    for (;;) {
      attr.lastIndex = cursor;
      const found = attr.exec(html);
      if (!found) break;
      tag.attrs.push([found[1].toLowerCase(), decode(found[2] ?? found[3] ?? found[4] ?? '')]);
      cursor = attr.lastIndex;
    }
    const close = /[\s/]*>/y;
    close.lastIndex = cursor;
    if (!close.exec(html)) throw new Error(`etiqueta <${tag.name}> malformada no HTML`);
    at = close.lastIndex;
    if (RAW_TEXT.has(tag.name)) {
      const end = new RegExp(`</${tag.name}[\\s/>]`, 'gi');
      end.lastIndex = at;
      const stop = end.exec(html);
      if (!stop) throw new Error(`<${tag.name}> sem fim no HTML`);
      tag.text = html.slice(at, stop.index);
      at = stop.index + 1;
    }
    out.push(tag);
  }
  return out;
}

const get = (tag, name) => tag.attrs.find(([n]) => n === name)?.[1];
const isPolicy = (tag) => tag.name === 'meta' && /^\s*content-security-policy(-report-only)?\s*$/i.test(get(tag, 'http-equiv') ?? '');
const hash = (text) => `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;

/** Política do HTML dado: um hash por script embutido, sem repetição, na ordem da página. */
export function policyFor(html) {
  const inline = tags(html).filter((tag) => tag.name === 'script' && get(tag, 'src') === undefined);
  for (const { text } of inline) {
    // O navegador normaliza CR e NUL e trata <!-- à parte: o hash do arquivo deixaria de ser o do script.
    if (/[\r\0]|<!--/.test(text)) throw new Error('script embutido com CR, NUL ou <!--: o hash não seria confiável');
  }
  const hashes = [...new Set(inline.map(({ text }) => hash(text)))];
  return Object.entries(DIRECTIVES)
    .map(([name, sources]) => [name, ...sources, ...(name === 'script-src' ? hashes : [])].join(' '))
    .join('; ');
}

/** Insere o <meta> logo depois do charset: a política por <meta> só vale para o que vem depois. */
export function insertPolicy(html) {
  if (tags(html).some(isPolicy)) throw new Error('o HTML já tem uma política de segurança de conteúdo');
  if (!CHARSET.test(html)) throw new Error('o HTML não tem <meta charset="utf-8">');
  const policy = policyFor(html);
  return html.replace(CHARSET, (charset) => `${charset}<meta http-equiv="Content-Security-Policy" content="${policy}">`);
}

/** Problema de um endereço de recurso (`resource`) ou de navegação; null se ele cabe na política. */
function urlProblem(value, resource) {
  // Como o navegador: sem espaços nas pontas, tabulação e quebra de linha ignoradas, \ igual a /.
  const url = value.replace(/^[\0- ]+|[\0- ]+$/g, '').replace(/[\t\n\r]/g, '').replace(/\\/g, '/');
  if (/^(javascript|data|vbscript|blob):/i.test(url)) return `esquema proibido (${url.slice(0, 24)})`;
  if (resource && /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) return `recurso de outra origem (${url.slice(0, 60)})`;
  return null;
}

/** Problemas do HTML final diante da política; lista vazia quando está tudo certo. */
export function checkHtml(html) {
  const problems = [];
  const all = tags(html);
  const policies = all.filter(isPolicy);
  if (policies.length !== 1) problems.push(`esperada 1 política, há ${policies.length}`);
  else {
    const [policy] = policies;
    // Igualdade exata: acusa hash ausente, sobrando ou desatualizado e qualquer permissão a mais.
    if (get(policy, 'http-equiv').trim().toLowerCase() !== 'content-security-policy' || get(policy, 'content') !== policyFor(html)) {
      problems.push('a política difere da esperada para este HTML (hash ou diretiva)');
    }
    const before = all.slice(0, all.indexOf(policy));
    const early = before.filter((tag) => !(['html', 'head'].includes(tag.name) || (tag.name === 'meta' && get(tag, 'charset') !== undefined)));
    if (early.length) problems.push(`a política vem depois de <${early[0].name}>`);
    if (!before.some((tag) => tag.name === 'head')) problems.push('a política está fora do <head>');
  }
  for (const tag of all) {
    if (FORBIDDEN.has(tag.name)) problems.push(`elemento <${tag.name}>`);
    if (tag.name === 'meta' && /^\s*refresh\s*$/i.test(get(tag, 'http-equiv') ?? '')) problems.push('redirecionamento por <meta>');
    if (tag.name === 'link') {
      const rels = (get(tag, 'rel') ?? '').toLowerCase().split(/\s+/).filter(Boolean);
      if (!rels.length || rels.some((rel) => !LINK_RELS.has(rel))) problems.push(`<link rel="${rels.join(' ')}"> não previsto`);
    }
    const navigation = tag.name === 'a' || tag.name === 'area' || (tag.name === 'link' && get(tag, 'rel') === 'canonical');
    for (const [name, value] of tag.attrs) {
      if (name === 'style') problems.push(`atributo style em <${tag.name}>`);
      if (/^on/.test(name)) problems.push(`atributo ${name} em <${tag.name}>`);
      if (name === 'srcdoc') problems.push(`atributo srcdoc em <${tag.name}>`);
      if (!URL_ATTRS.has(name)) continue;
      const urls = name.endsWith('srcset') ? value.split(/[\s,]+/).filter((part) => part && !/^[\d.]+[wx]$/.test(part)) : [value];
      for (const url of urls) {
        const problem = urlProblem(url, !(navigation && name === 'href'));
        if (problem) problems.push(`${problem} em <${tag.name} ${name}>`);
      }
    }
  }
  return problems;
}

const cssUrlProblem = (url) => (url.includes('\\') ? 'endereço com escape, não conferido' : urlProblem(url, true));

/** Problemas de uma folha de estilo: só endereços da própria origem. */
export function checkCss(css) {
  const problems = [];
  if (/@import\b/i.test(css)) problems.push('@import em folha de estilo');
  for (const [, quoted, single, bare] of css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)/gi)) {
    const problem = cssUrlProblem(quoted ?? single ?? bare);
    if (problem) problems.push(`${problem} em url()`);
  }
  // image-set() aceita o endereço como texto, sem url().
  for (const [, body] of css.matchAll(/image-set\(((?:[^()"']|"[^"]*"|'[^']*'|\((?:[^()]|\([^()]*\))*\))*)\)/gi)) {
    for (const [, quoted, single] of body.replace(/url\([^)]*\)/gi, '').matchAll(/"([^"]*)"|'([^']*)'/g)) {
      const problem = cssUrlProblem(quoted ?? single);
      if (problem) problems.push(`${problem} em image-set()`);
    }
  }
  return problems;
}
