/**
 * P4 (10.5I.3): ao trocar o idioma, o bloco em leitura fica no mesmo lugar da janela, pela
 * fração já lida (src/scripts/lib/reading.js). A medição antes e depois acontece na mesma
 * tarefa da troca, sem espera: o transform das animações de entrada é o mesmo nas duas leituras
 * e não entra na conta. O que a ancoragem do navegador já tiver compensado aparece na segunda
 * leitura; a correção completa o resto. No topo da página, nada muda. O foco não é tocado.
 *
 * Durante a rolagem suave de uma âncora (src/scripts/smooth-anchors.ts), a pessoa está indo a
 * outro lugar: a rolagem nativa segue, sem correção. Só conta como viagem se a página está mesmo
 * rolando: o modo suave pode seguir ligado depois da chegada (Safari sem scrollend) ou numa âncora
 * já no destino, e aí a leitura é preservada.
 *
 * Fica no arquivo da aplicação: se ele falhar, o idioma troca do mesmo jeito, sem esta correção.
 */
import { chooseAnchor, correction, nearestScroll, withLang } from './lib/reading.js';

const root = document.documentElement;
const BLOCKS = 'p, li, h1, h2, h3, h4, dt, dd, figure, blockquote, summary, pre';
const SECTIONS = 'main > section, footer';

const box = (el: Element) => {
  const r = el.getBoundingClientRect();
  return { top: r.top, height: r.height };
};
// Fora: o que não tem caixa (idioma inativo, case recolhido) e o que está dentro de um par de
// idioma ([data-l]), que some na troca. checkVisibility falta no Safari anterior ao 17.4.
const usable = (el: Element) =>
  (el.checkVisibility?.() ?? el.getClientRects().length > 0) && !el.closest('[data-l]');

// A rolagem suave emite scroll a cada quadro; a folga cobre quadros lentos.
const SCROLLING = 150;
let lastScroll = -Infinity;
window.addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });

/** Referência de leitura: o elemento, a caixa dele agora e a regra da posição. */
function readingAnchor(line: number) {
  const blocks = [...document.querySelectorAll(`main :is(${BLOCKS}), footer :is(${BLOCKS})`)].filter(usable);
  const sections = [...document.querySelectorAll(SECTIONS)].filter(usable);
  const found = chooseAnchor(blocks.map(box), sections.map(box), line, window.innerHeight);
  if (!found) return null;
  const el = (found.kind === 'section' ? sections : blocks)[found.anchor.index];
  return { el, before: box(el), anchor: found.anchor };
}

/** Rola para que a referência volte ao lugar que tinha antes da troca. */
function restore(reading: NonNullable<ReturnType<typeof readingAnchor>>) {
  const after = box(reading.el);
  if (after.height === 0) return;
  // Destino arredondado: o WebKit trunca a rolagem fracionária; assim o erro fica em cerca de 0,5 px.
  const top = nearestScroll(window.scrollY, window.scrollY + correction(reading.before, after, reading.anchor));
  if (top !== Math.round(window.scrollY)) window.scrollTo({ top, behavior: 'instant' });
}

/** A11 (decisão 2-B): o ?lang que já existir passa a ser o idioma da tela, sem nova entrada. */
function syncLangParam() {
  const search = withLang(window.location.search, root.dataset.lang === 'en' ? 'en' : 'pt');
  if (search === null || search === window.location.search) return;
  try {
    history.replaceState(history.state, '', `${window.location.pathname}${search}${window.location.hash}`);
  } catch {
    /* o navegador recusou (limite de chamadas do Safari): o idioma já trocou, a URL fica */
  }
}

// Quem troca o idioma é o header (SiteHeader.astro), no clique do botão. No mesmo evento, a
// captura mede antes dele e a subida corrige depois: uma só tarefa, sem pintar o meio do caminho.
const header = document.getElementById('site-header');
const isLangButton = (event: Event) => Boolean((event.target as Element | null)?.closest?.('[data-lang-option]'));
let reading: ReturnType<typeof readingAnchor> = null;
let chosen = false;

document.addEventListener('click', (event) => {
  if (!isLangButton(event)) return;
  const travelling = root.style.scrollBehavior === 'smooth' && performance.now() - lastScroll < SCROLLING;
  reading = window.scrollY > 0 && header && !travelling ? readingAnchor(header.getBoundingClientRect().bottom) : null;
}, true);

document.addEventListener('click', (event) => {
  if (!isLangButton(event)) return;
  if (reading) restore(reading);
  reading = null;
  chosen = true;
  syncLangParam();
});

// O header funciona antes deste arquivo chegar (10.5I.5): se o idioma já foi trocado, o ?lang
// válido difere da tela, porque ao abrir a página os dois são iguais (A11).
const initial = new URLSearchParams(window.location.search).get('lang');
if ((initial === 'pt' || initial === 'en') && initial !== root.dataset.lang) {
  chosen = true;
  syncLangParam();
}

// Voltar ou avançar para uma entrada da mesma página não recarrega: o idioma na tela continua o
// escolhido, e o ?lang dessa entrada passa a dizer o mesmo. Depois de recarregar, um ?lang válido
// e diferente da tela também só pode vir de uma escolha anterior (digitar outra URL abre a página
// de novo, com a precedência da A11). Sem escolha, um ?lang inválido não é tocado.
window.addEventListener('popstate', () => {
  const param = new URLSearchParams(window.location.search).get('lang');
  if (chosen || param === 'pt' || param === 'en') syncLangParam();
});
