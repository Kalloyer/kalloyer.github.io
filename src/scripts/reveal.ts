// Revelação por rolagem (DESIGN.md 6 e 7; motion.reveal): cada bloco com data-reveal recebe
// .is-revealed uma vez ao entrar na janela (IntersectionObserver, limiar de 0,05 e margem
// inferior de -8%), com 60ms entre os que entram juntos (stagger.reveal), na ordem do documento:
// divisor, título, filete vertical e conteúdo (10.5H.1). A rolagem é a nativa; aqui só se observa a posição.
// O reforço de 4s é só do CSS e vale enquanto data-reveal-ready não existir, ou seja, se este
// script não rodar. Com movimento reduzido ou sem IntersectionObserver, tudo já fica revelado.
const STAGGER_MS = 60;

const pending = new Set(document.querySelectorAll<HTMLElement>('[data-reveal]'));
let observer: IntersectionObserver | undefined;
const reveal = (el: HTMLElement, order = 0) => {
  pending.delete(el);
  observer?.unobserve(el);
  el.style.setProperty('--reveal-delay', `${order * STAGGER_MS}ms`);
  el.classList.add('is-revealed');
};

// Se o conteúdo já está visível (movimento reduzido, sem data-js ou o reforço de 4s antes de um
// script lento), escondê-lo faria a página piscar. O divisor (valor "rule") não serve de amostra.
const sample = document.querySelector('[data-reveal=""]');
if (!sample || getComputedStyle(sample).opacity === '1' || !('IntersectionObserver' in window)) {
  pending.forEach((el) => reveal(el));
} else {
  observer = new IntersectionObserver(
    (entries) => {
      const entering = entries.filter((e) => e.isIntersecting);
      entering.forEach((e, i) => reveal(e.target as HTMLElement, i));
      // Um salto (link, tecla End) passa por blocos sem que eles entrem na janela: os que
      // começam acima dela aparecem já prontos para quem rolar de volta.
      if (entering.length) pending.forEach((el) => el.getBoundingClientRect().top < 0 && reveal(el));
    },
    { threshold: 0.05, rootMargin: '0px 0px -8% 0px' },
  );
  pending.forEach((el) => observer?.observe(el));
  // Teclado: o bloco que recebe o foco aparece sem esperar a rolagem nem a sequência.
  document.addEventListener('focusin', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-reveal]');
    if (el && pending.has(el)) reveal(el);
  });
}
document.documentElement.setAttribute('data-reveal-ready', '');
