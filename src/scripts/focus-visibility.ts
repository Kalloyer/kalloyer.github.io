// A10 (critério de 2026-12-21; 10.5I.2): quem navega com Tab vê o controle focado por inteiro, com
// o anel, entre o header fixo e o fim da janela. A rolagem é a do navegador; aqui só se completa
// o que faltou (o Firefox deixa controles cortados embaixo e molduras sob o header). O painel do
// menu fecha quando o foco sai do header (SiteHeader). O que não cabe no espaço livre só precisa
// aparecer em boa parte.
const siteHeader = document.querySelector<HTMLElement>('.site-header');
let byTab = false;

function showWhole(el: Element) {
  if (document.activeElement !== el) return;
  const { top, bottom, height } = el.getBoundingClientRect();
  const style = getComputedStyle(el);
  const ring = Math.max(0, parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset)) || 0;
  let from = Math.max(0, siteHeader?.getBoundingClientRect().bottom ?? 0);
  let to = window.innerHeight;
  if (height > to - from) {
    // Maior que o espaço livre: basta que boa parte apareça. Se menos da metade desse espaço
    // mostra o elemento, o topo dele (com o anel) vai para logo abaixo do header.
    const shown = Math.min(bottom, to) - Math.max(top, from);
    if (shown < (to - from) / 2) window.scrollBy({ top: Math.floor(top - from - ring), behavior: 'instant' });
    return;
  }
  if (height + 2 * ring <= to - from) {
    from += ring;
    to -= ring;
  }
  const by = top < from ? top - from : bottom > to ? bottom - to : 0;
  if (Math.abs(by) >= 0.5) window.scrollBy({ top: by < 0 ? Math.floor(by) : Math.ceil(by), behavior: 'instant' });
}

document.addEventListener('keydown', (event) => {
  byTab = event.key === 'Tab';
}, true);
document.addEventListener('pointerdown', () => {
  byTab = false;
}, true);
document.addEventListener('focusin', (event) => {
  const el = event.target as Element;
  // O header é fixo; main e seções (foco programático) têm indicador próprio.
  if (!byTab || el.closest('.site-header') || !el.closest('main, footer') || el.getAttribute('tabindex') === '-1') return;
  // Depois da rolagem do navegador para o foco: no quadro seguinte ou, se ela for suave (âncoras
  // do menu e do hero, src/scripts/smooth-anchors.ts), no fim dela, para não cortar a animação.
  if (getComputedStyle(document.documentElement).scrollBehavior !== 'smooth') {
    requestAnimationFrame(() => showWhole(el));
    return;
  }
  let done = false;
  const once = () => {
    if (done) return;
    done = true;
    window.removeEventListener('scrollend', once);
    showWhole(el);
  };
  window.addEventListener('scrollend', once);
  // Sem rolagem não há scrollend; o mesmo limite das âncoras.
  window.setTimeout(once, 1500);
});
