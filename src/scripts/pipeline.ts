// Pipeline contínuo do hero (10.5H.2; DESIGN.md 6 e 7). A animação é toda do CSS; aqui ficam só
// a pausa pedida pelo visitante (data-paused) e a suspensão automática fora da janela ou com a
// aba inativa (data-idle). Os pulsos e o botão dependem de data-pipeline-ready: sem este script
// não há movimento contínuo sem controle, e o diagrama fica estático. A pausa vive no próprio
// elemento: vale durante a visita, nas duas versões do desenho, e nada é gravado no navegador.
const box = document.querySelector<HTMLElement>('[data-pipeline]');
const toggle = box?.querySelector<HTMLButtonElement>('[data-pipeline-toggle]');

if (box && toggle) {
  let inView = true;
  // Tempo de fluxo já decorrido, sem contar pausas e suspensões.
  let elapsed = 0;
  let since: number | null = null;
  const flowTime = () => elapsed + (since === null ? 0 : performance.now() - since);

  const update = () => {
    box.toggleAttribute('data-idle', document.hidden || !inView);
    elapsed = flowTime();
    since = box.matches('[data-idle], [data-paused]') ? null : performance.now();
  };
  toggle.addEventListener('click', () => {
    box.toggleAttribute('data-paused');
    update();
  });
  document.addEventListener('visibilitychange', update);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      update();
    }).observe(box);
  }

  // A versão do desenho que estava oculta começa do zero ao aparecer (outra largura, celular
  // girado, movimento reduzido desligado): segue do ponto em que o fluxo está, mesmo em pausa.
  const align = () => {
    const time = flowTime();
    for (const el of box.querySelectorAll('.pipe-beam, .pipe-glow')) {
      for (const animation of el.getAnimations()) animation.currentTime = time;
    }
  };
  for (const query of ['(max-width: 47.5em)', '(prefers-reduced-motion: reduce)']) {
    window.matchMedia(query).addEventListener('change', align);
  }

  update();
  box.setAttribute('data-pipeline-ready', '');
}
