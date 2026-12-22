// Movimento contínuo (HV.R1; DESIGN.md 6 e 7): pipeline, ponto do cargo atual e grade do cursor
// dependem de data-motion="on" no <html>, definido só aqui, depois de o controle do rodapé estar
// pronto. Sem este script não há movimento contínuo sem controle.
// Vale a preferência do sistema (prefers-reduced-motion), a não ser que a pessoa escolha o
// contrário no rodapé; só essa escolha é gravada, e voltar ao padrão do sistema a apaga.
// Entradas, revelação e rolagem suave seguem sempre o sistema.
const KEY = 'kr-motion';
const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

const isOn = () => root.dataset.motion === 'on';

/** Chama `change` já no início e a cada mudança de data-motion. */
export function onMotionChange(change: (on: boolean) => void) {
  new MutationObserver(() => change(isOn())).observe(root, { attributeFilter: ['data-motion'] });
  change(isOn());
}

/** Marca data-idle no elemento fora da janela ou com a aba inativa; o CSS suspende os laços dele. */
export function suspendWhenHidden(el: Element, change = () => {}) {
  let inView = true;
  const update = () => {
    el.toggleAttribute('data-idle', document.hidden || !inView);
    change();
  };
  document.addEventListener('visibilitychange', update);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      update();
    }).observe(el);
  }
  update();
}

function saved(): string | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'on' || value === 'off' ? value : null;
  } catch {
    return null;
  }
}

const button = document.querySelector<HTMLButtonElement>('[data-motion-toggle]');
if (button) {
  let choice = saved();
  const system = () => (reduce.matches ? 'off' : 'on');
  const apply = () => {
    root.dataset.motion = choice ?? system();
  };
  button.addEventListener('click', () => {
    const next = isOn() ? 'off' : 'on';
    choice = next === system() ? null : next;
    try {
      if (choice) localStorage.setItem(KEY, choice);
      else localStorage.removeItem(KEY);
    } catch {
      // sem persistência
    }
    apply();
  });
  reduce.addEventListener('change', apply);
  document.querySelectorAll('[data-current-node]').forEach((el) => suspendWhenHidden(el));
  apply();
}
