// Chegada por link direto a um case (10.5I.6; T-03): #work-<slug>, ou algo dentro dele, como
// #fig-hc-arch. Script embutido, antes dos cases (Work.astro): o observador roda assim que o
// navegador lê cada pedaço do HTML e antes de pintá-lo, e o case já nasce aberto e revelado, no
// lugar final. Antes, só o arquivo da aplicação (cases.ts), no fim do HTML, o abria.
//
// O navegador pode pintar no meio da leitura de um case. Por isso ele é reconhecido já na tag de
// abertura, também pelas figuras que contém (data-case-figures), e a linha da grade ganha
// data-arrival na mesma hora: tudo que chega a ser pintado já está na largura final. (Um id de
// dentro do case que não seja de figura só é reconhecido quando lido; o site não tem links assim.)
//
// data-arrival no case: "instant" o mantém fora da vista até o cabeçalho estar completo e desliga
// as transições dele nesta abertura (Case.astro); dois quadros depois, "done" as devolve.
// data-arrival-used: a pessoa rolou, tocou ou teclou antes de cases.ts chegar, que então não reabre
// o case nem reposiciona a página.
let id = '';
try {
  id = decodeURIComponent(location.hash.slice(1));
} catch {
  // fragmento malformado: não há alvo
}

let marked: HTMLElement | null = null;

/** Marca o case do alvo e o abre; devolve false enquanto houver o que esperar do HTML. */
function arrive(): boolean {
  const target = document.getElementById(id);
  const c = marked
    ?? target?.closest<HTMLElement>('[data-case]')
    ?? document.querySelector<HTMLElement>(`[data-case-figures~="${CSS.escape(id)}"]`);
  if (!c) return target !== null;
  const row = c.parentElement;
  if (!marked) {
    marked = c;
    c.dataset.arrival = 'instant';
    row?.setAttribute('data-arrival', '');
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'click']) {
      window.addEventListener(type, () => { c.dataset.arrivalUsed = ''; }, { capture: true, passive: true, once: true });
    }
  }
  const details = c.querySelector<HTMLDetailsElement>('[data-case-details]');
  if (!details) return false;
  // Só agora o cabeçalho está completo: tipo e ícone, que vêm depois no HTML, aparecem acima do
  // título, e revelar antes mostraria o título descendo.
  c.classList.add('is-revealed');
  details.open = true;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    // Daqui em diante, quem decide a largura da linha é o :has, com o case aberto ou fechado.
    row?.removeAttribute('data-arrival');
    c.dataset.arrival = 'done';
  }));
  return true;
}

if (id) {
  const observer = new MutationObserver(() => {
    if (arrive()) observer.disconnect();
  });
  observer.observe(document, { childList: true, subtree: true });
  // Fim do HTML: o fragmento não existe na página, ou o HTML veio incompleto e o case aparece assim.
  document.addEventListener('DOMContentLoaded', () => {
    observer.disconnect();
    marked?.classList.add('is-revealed');
  });
}

export {};
