// D1 (2026-12-20; CONTENT_ARCHITECTURE 3.7): rolagem suave só nas âncoras do header e do
// hero (marcadas com data-smooth-anchor) e só sem movimento reduzido. A navegação continua
// sendo a nativa por fragmento; aqui só se liga scroll-behavior durante essa rolagem.
const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
let timer = 0;

function reset() {
  root.style.removeProperty('scroll-behavior');
  window.clearTimeout(timer);
}

// Um único listener: o fim de qualquer rolagem desliga o modo suave.
window.addEventListener('scrollend', reset);

document.addEventListener(
  'click',
  (event) => {
    const link = (event.target as Element | null)?.closest?.('a[data-smooth-anchor]');
    if (!link || reduce.matches) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    reset();
    root.style.scrollBehavior = 'smooth';
    // Reserva para quando não há rolagem (já no destino) ou sem scrollend.
    timer = window.setTimeout(reset, 1500);
  },
  { capture: true },
);
