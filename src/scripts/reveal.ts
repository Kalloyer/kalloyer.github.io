// Revelação por rolagem (DESIGN.md 6 e 7; motion.reveal; PROTOTYPE_NOTES 4.5): cada bloco com
// data-reveal recebe .is-revealed uma vez ao entrar na janela (IntersectionObserver, limiar de
// 0,05 e margem inferior de -8%), com 60ms entre os que entram juntos (stagger.reveal). Um
// reforço de 4s revela o que faltar. Com movimento reduzido ou sem IntersectionObserver, tudo
// já fica revelado. O CSS só esconde os blocos com data-js e sem movimento reduzido.
const STAGGER_MS = 60;
const FALLBACK_MS = 4000;

const blocks = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];
const reveal = (el: HTMLElement, delay = 0) => {
  if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`);
  el.classList.add('is-revealed');
};

if (blocks.length > 0) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    blocks.forEach((el) => reveal(el));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
        entering.forEach((el, i) => {
          observer.unobserve(el);
          reveal(el, i * STAGGER_MS);
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -8% 0px' },
    );
    blocks.forEach((el) => observer.observe(el));
    window.setTimeout(() => {
      observer.disconnect();
      blocks.forEach((el) => el.classList.contains('is-revealed') || reveal(el));
    }, FALLBACK_MS);
  }
}
