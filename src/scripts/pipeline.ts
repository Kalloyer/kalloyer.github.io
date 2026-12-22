// Pipeline contínuo do hero (10.5H.2; HV.R1; DESIGN.md 6 e 7). A animação é toda do CSS e depende
// de data-motion="on" (motion.ts, com o controle no rodapé) e de data-pipeline-ready. Aqui ficam só
// a suspensão fora da janela ou com a aba inativa (data-idle) e o acerto entre as duas versões.
import { onMotionChange, suspendWhenHidden } from './motion';

const box = document.querySelector<HTMLElement>('[data-pipeline]');

if (box) {
  // Tempo de fluxo já decorrido, sem contar suspensões; recomeça quando o movimento é ativado.
  let elapsed = 0;
  let since: number | null = null;
  let on = false;
  const flowTime = () => elapsed + (since === null ? 0 : performance.now() - since);

  const update = () => {
    elapsed = on ? flowTime() : 0;
    since = on && !box.hasAttribute('data-idle') ? performance.now() : null;
  };

  // A versão do desenho que estava oculta começa do zero ao aparecer (outra largura, celular
  // girado): segue do ponto em que o fluxo está.
  window.matchMedia('(max-width: 47.5em)').addEventListener('change', () => {
    const time = flowTime();
    for (const el of box.querySelectorAll('.pipe-beam, .pipe-glow')) {
      for (const animation of el.getAnimations()) animation.currentTime = time;
    }
  });

  suspendWhenHidden(box, update);
  onMotionChange((value) => {
    on = value;
    update();
  });
  box.setAttribute('data-pipeline-ready', '');
}
