/**
 * Rolagem suave do menu sem a ancoragem do navegador (10.5I.3.R1; exceção aprovada em 2026-12-21).
 * No WebKit, a ancoragem interrompe a viagem no meio se a página muda de altura (troca de idioma).
 * Ela fica suspensa só da escolha de um link do menu até a página parar, ou até a pessoa
 * interromper a rolagem, com limite de 1,5 s. O scrollend não serve de sinal: o WebKit emite um
 * logo depois da troca, com a rolagem ainda em curso. Sem movimento reduzido apenas; a rolagem
 * continua sendo a nativa (src/scripts/smooth-anchors.ts) e nada aqui rola a página.
 */
const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const LIMIT = 1500;
// Quadros seguidos na mesma posição para considerar que a página parou.
const STILL_FRAMES = 10;
const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];

let frame = 0;
let timer = 0;

function resume() {
  cancelAnimationFrame(frame);
  window.clearTimeout(timer);
  root.style.removeProperty('overflow-anchor');
  window.removeEventListener('wheel', resume);
  window.removeEventListener('touchmove', resume);
  window.removeEventListener('keydown', onKey);
}

function onKey(event: KeyboardEvent) {
  // Espaço num botão o aciona (trocar o idioma, por exemplo); não rola a página.
  const presses = event.key === ' ' && (event.target as Element | null)?.closest?.('button, summary');
  if (SCROLL_KEYS.includes(event.key) && !presses) resume();
}

function suspend() {
  resume();
  root.style.setProperty('overflow-anchor', 'none');
  timer = window.setTimeout(resume, LIMIT);
  window.addEventListener('wheel', resume, { passive: true });
  window.addEventListener('touchmove', resume, { passive: true });
  window.addEventListener('keydown', onKey);
  const start = window.scrollY;
  let last = start;
  let still = 0;
  let started = false;
  const watch = () => {
    const y = window.scrollY;
    started ||= y !== start;
    still = started && y === last ? still + 1 : 0;
    last = y;
    if (still >= STILL_FRAMES) resume();
    else frame = requestAnimationFrame(watch);
  };
  frame = requestAnimationFrame(watch);
}

document.addEventListener('click', (event) => {
  const link = (event.target as Element | null)?.closest?.('.site-nav a[data-smooth-anchor]');
  if (!link || reduce.matches) return;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  suspend();
}, true);

export {};
