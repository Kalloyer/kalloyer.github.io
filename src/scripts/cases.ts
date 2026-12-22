// Cases (CONTENT_ARCHITECTURE 4.1 e 4.6; PROTOTYPE_NOTES 4.2 e 4.6; decisões da 10.5D).
// Os cases abrem e fecham sem JavaScript (details nativo). Este módulo só acrescenta:
// - abertura por fragmento #work-<slug> (ou de algo dentro do case): ao carregar (antes da pintura,
//   em case-arrival.ts; aqui, a posição), ao mudar o
//   fragmento e ao clicar num link para o case (inclusive o mesmo fragmento já ativo); o case
//   fica sob o header (scroll-padding) e o foco não é movido. A URL não muda ao abrir ou fechar
//   um case à mão (P3, opção A).
// - ampliação na página: botões revelados aqui (sem JavaScript ficam ocultos); Esc reduz e o
//   foco volta ao botão; a figura ampliada é trazida à vista; a moldura de uma tela ampliada
//   vira região rolável focável.
// - "Recolher detalhes" (A4): revelado aqui; fecha o case e devolve o foco ao summary.

const caseOf = (target: Element | null) => target?.closest<HTMLElement>('[data-case]') ?? null;
const detailsOf = (c: HTMLElement) => c.querySelector<HTMLDetailsElement>('[data-case-details]');

function targetFromHash(hash: string): Element | null {
  if (!hash || hash === '#') return null;
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}

/** Abre o case que contém o alvo; devolve true se abriu um que estava fechado. */
function openFor(target: Element | null): boolean {
  const c = caseOf(target);
  const details = c && detailsOf(c);
  if (!details || details.open) return false;
  details.open = true;
  return true;
}

/** Chegando por fragmento ou link, o case aparece já revelado (sem os 14px da revelação, que
 *  deslocariam a medida da rolagem). */
function showNow(c: HTMLElement) {
  if (c.classList.contains('is-revealed')) return;
  c.style.transition = 'none';
  c.classList.add('is-revealed');
  void c.offsetHeight;
  c.style.removeProperty('transition');
}

let cancelReveal = () => {};

/** duration.expand em ms; o CSS minificado pode trazer segundos (".4s"). */
function expandMs(): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--duration-expand').trim();
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return 0;
  return raw.endsWith('ms') ? n : raw.endsWith('s') ? n * 1000 : n;
}

function revealTarget(target: Element) {
  // Abrir muda a grade (o par vira coluna única) e a altura do case cresce (duration.expand,
  // 400ms; sem transição com movimento reduzido). Perto do fim da página não há rolagem
  // suficiente antes de a expansão terminar: o alvo é reposicionado sob o header a cada
  // mudança de tamanho do case durante a expansão. A transição de ::details-content não
  // dispara eventos nem aparece em getAnimations(), daí o ResizeObserver. Um novo destino,
  // ou rolagem e teclado do usuário, encerram o reposicionamento anterior.
  cancelReveal();
  const go = () => target.scrollIntoView({ block: 'start' });
  const c = caseOf(target);
  if (c) showNow(c);
  const frame = requestAnimationFrame(go);
  const observer = c && 'ResizeObserver' in window ? new ResizeObserver(() => go()) : null;
  // Também os outros cases: um vizinho ainda em expansão acima desloca o alvo.
  if (c) document.querySelectorAll('[data-case]').forEach((el) => observer?.observe(el));
  const ms = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : expandMs();
  const timer = window.setTimeout(() => {
    stop();
    go();
  }, ms + 100);
  const userEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
  let stopped = false;
  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    observer?.disconnect();
    window.clearTimeout(timer);
    userEvents.forEach((e) => window.removeEventListener(e, stop, true));
    if (cancelReveal === stop) cancelReveal = () => {};
  }
  // Registrado depois do evento que iniciou a navegação (o Enter no link não cancela).
  window.setTimeout(() => {
    if (!stopped) userEvents.forEach((e) => window.addEventListener(e, stop, { capture: true, passive: true }));
  }, 0);
  cancelReveal = stop;
}

function fromLocation() {
  const target = targetFromHash(location.hash);
  // Também quando o navegador já abriu o details (alvo dentro do conteúdo, como #fig-*).
  if (!target || !caseOf(target)) return;
  openFor(target);
  revealTarget(target);
}

// Clique num link para o case (Experiência, por exemplo): abre antes da navegação nativa,
// que então rola até o case aberto. Cobre o clique no fragmento que já está na URL.
document.addEventListener('click', (event) => {
  const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
  if (!link || event.defaultPrevented) return;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = targetFromHash(link.hash);
  if (!target || !caseOf(target)) return;
  showNow(caseOf(target)!);
  if (!openFor(target)) return;
  // A navegação nativa segue (rola e move o ponto de partida do foco); com o mesmo fragmento
  // não há hashchange, e o reposicionamento durante a expansão vem daqui.
  revealTarget(target);
});
window.addEventListener('hashchange', fromLocation);
// Na carga, case-arrival.ts já abriu o case do link direto; aqui se confere a posição, a não ser
// que a pessoa já tenha começado a usar a página.
if (caseOf(targetFromHash(location.hash))?.dataset.arrivalUsed === undefined) fromLocation();

// Ampliação das imagens.
function setZoom(figure: HTMLElement, zoomed: boolean) {
  const button = figure.querySelector<HTMLButtonElement>('[data-figure-zoom]');
  const frame = figure.querySelector<HTMLElement>('[data-figure-frame]');
  if (!button || !frame) return;
  figure.classList.toggle('is-zoomed', zoomed);
  button.setAttribute('aria-expanded', String(zoomed));
  // Diagramas já são região focável; telas só quando ampliadas (PROTOTYPE_NOTES 4.8).
  if (frame.getAttribute('role') !== 'region' || frame.dataset.zoomRegion) {
    if (zoomed) {
      frame.setAttribute('role', 'region');
      frame.setAttribute('tabindex', '0');
      frame.setAttribute('aria-labelledby', frame.dataset.labelledby ?? '');
      frame.dataset.zoomRegion = 'true';
    } else {
      frame.removeAttribute('role');
      frame.removeAttribute('tabindex');
      frame.removeAttribute('aria-labelledby');
      delete frame.dataset.zoomRegion;
    }
  }
  // Ampliada, a figura entra na vista e o botão (no fim dela, em telas altas) continua visível.
  if (zoomed) requestAnimationFrame(() => {
    figure.scrollIntoView({ block: 'nearest' });
    button.scrollIntoView({ block: 'nearest' });
  });
}

for (const figure of document.querySelectorAll<HTMLElement>('[data-case-figure]')) {
  const button = figure.querySelector<HTMLButtonElement>('[data-figure-zoom]');
  if (!button) continue;
  button.hidden = false;
  button.addEventListener('click', () => setZoom(figure, !figure.classList.contains('is-zoomed')));
  figure.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !figure.classList.contains('is-zoomed')) return;
    event.preventDefault();
    setZoom(figure, false);
    button.focus();
  });
}

// Recolher ao final do case.
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-case-collapse]')) {
  button.hidden = false;
  button.addEventListener('click', () => {
    const c = caseOf(button);
    const details = c && detailsOf(c);
    const summary = details?.querySelector<HTMLElement>('[data-case-summary]');
    if (!details || !summary) return;
    details.open = false;
    summary.focus({ preventScroll: true });
    summary.scrollIntoView({ block: 'nearest' });
  });
}
