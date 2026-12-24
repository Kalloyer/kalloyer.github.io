// Comportamento do header (idioma, tema, menu, foco e seção ativa).
//
// Roda embutido no HTML logo depois do </header>, como script comum e bloqueante (10.5I.5;
// SiteHeader.astro): antes, como módulo, só rodava com o HTML inteiro lido, e um aparelho lento
// pintava a página com o header ainda no layout de recuperação (141px) para depois encolher a
// 64px. Aqui o header fica pronto na primeira pintura ou logo depois, sem mudar de altura (L-21:
// data-header-wait, em HeadPreferences.astro). O HTML pode parar em qualquer ponto
// depois dele: nada do que vem adiante na página pode ser lido ao iniciar.
//
// Vira script clássico no build (lib/inline-script.js), sem tipos nem comentários: aqui não
// cabem await no nível superior nem outro import além de lib/, embutido na mesma função.

import { activeSection } from './lib/nav.js';

type Lang = 'pt' | 'en';
const root = document.documentElement;
const header = document.getElementById('site-header');
const nav = document.getElementById('site-nav');
const menuButton = header?.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const themeButton = header?.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const langButtons = [...(header?.querySelectorAll<HTMLButtonElement>('[data-lang-option]') ?? [])];
const navLinks = [...(nav?.querySelectorAll<HTMLAnchorElement>('a[href^="#"]') ?? [])];
const collapsed = window.matchMedia('(max-width: 53.75em)');

// Armazenamento protegido contra falha (modo privado, bloqueio): a página segue sem persistir.
const store = {
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // sem persistência
    }
  },
};

const currentLang = (): Lang => (root.dataset.lang === 'en' ? 'en' : 'pt');
const pick = (el: HTMLElement, base: string, lang: Lang) => el.dataset[`${base}${lang === 'en' ? 'En' : 'Pt'}`] ?? '';

/** Rótulos em atributo (não alternam por CSS), botões pressionados e título do documento. */
function applyLanguage(lang: Lang) {
  for (const el of document.querySelectorAll<HTMLElement>('[data-label-pt]')) {
    el.setAttribute('aria-label', pick(el, 'label', lang));
  }
  for (const button of langButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.langOption === lang));
  }
  if (header) document.title = pick(header, 'title', lang);
}

function setLanguage(lang: Lang) {
  // Fica depois do header no HTML: ainda não existe quando este script roda.
  const status = document.getElementById('lang-status');
  const changed = lang !== currentLang();
  root.dataset.lang = lang;
  root.lang = lang === 'en' ? 'en-US' : 'pt-BR';
  applyLanguage(lang);
  if (changed && status && header) {
    status.textContent = '';
    status.lang = root.lang;
    status.textContent = pick(header, 'status', lang);
  }
  updateActive();
}

function syncTheme() {
  const light = root.dataset.theme === 'light';
  themeButton?.setAttribute('aria-pressed', String(light));
  const color = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (color) color.content = (light ? color.dataset.light : color.dataset.dark) ?? color.content;
}

// Menu recolhido: abre com foco no primeiro link; fecha ao navegar, com Esc, acima de 860px e
// (10.5I.2.R1) quando o foco vai para fora do header. O conjunto é o header inteiro, e não só o
// painel: entre os links e o botão de menu ficam idioma e tema, e Shift+Tab do conteúdo volta
// pelo botão e pelas ferramentas até os links. O foco segue para onde a pessoa o levou, por
// teclado, leitor de tela, clique ou toque (o clique no conteúdo foca a seção, tabindex="-1").
document.addEventListener('focusin', (event) => {
  if (isOpen() && !header?.contains(event.target as Node)) closeMenu();
});
const isOpen = () => nav?.classList.contains('is-open') ?? false;
function openMenu() {
  nav?.classList.add('is-open');
  menuButton?.setAttribute('aria-expanded', 'true');
  navLinks[0]?.focus();
}
function closeMenu(returnFocus = false) {
  if (!isOpen()) return;
  nav?.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
  if (returnFocus) menuButton?.focus();
}

/**
 * Depois de navegar pelo painel, o link focado some com o painel. Quem leva o foco à seção
 * (tabindex="-1") e posiciona o próximo Tab é a navegação nativa por fragmento: focar a seção
 * também por aqui desfazia um Tab imediato e, no Firefox, que navega depois do clique, devolvia
 * o Tab ao começo da página (10.5I.2). Esta função só age, terminada a navegação, se o foco
 * ficou sem lugar: destino que o navegador não focou ou, se ele não existe ou está oculto, o
 * botão de menu. Num link do painel aberto o foco tem lugar: o hashchange pode chegar depois
 * de a pessoa reabrir o menu, e tirar o foco dali fecharia o painel dela (L-16).
 */
let pendingHash: string | null = null;
const focusIsLost = () => {
  const active = document.activeElement;
  return !active || active === document.body || (!isOpen() && nav?.contains(active) === true);
};
function recoverFocus(hash: string) {
  if (!focusIsLost()) return;
  document.getElementById(hash.slice(1))?.focus({ preventScroll: true });
  if (!focusIsLost()) return;
  document.querySelector('[data-keyboard-focus]')?.removeAttribute('data-keyboard-focus');
  menuButton?.focus();
}
window.addEventListener('hashchange', () => {
  if (pendingHash !== null && pendingHash === window.location.hash) recoverFocus(pendingHash);
  pendingHash = null;
});

/**
 * Link acionado pelo teclado: a seção mostra o indicador mesmo que o último foco tenha vindo do
 * mouse (menu aberto com o mouse e Enter), caso em que o Firefox não o mostra. Com o mouse, vale
 * a regra do navegador. O clique por teclado tem pointerType vazio nos três navegadores; o
 * detail não serve, porque o Firefox informa 1.
 */
function markKeyboardFocus(target: HTMLElement, event: MouseEvent) {
  target.toggleAttribute('data-keyboard-focus', (event as PointerEvent).pointerType === '');
}
document.addEventListener('focusout', (event) => {
  // Trocar de janela também dispara focusout; o foco volta para a seção depois.
  if (document.hasFocus()) (event.target as Element).removeAttribute('data-keyboard-focus');
});

// Seção ativa: regra dos 35%, Contato no fim e nenhum link sobre o hero.
function updateActive() {
  const sections = navLinks
    .map((a) => document.getElementById(a.hash.slice(1)))
    .filter((el): el is HTMLElement => el !== null)
    .map((el) => ({ id: el.id, top: el.getBoundingClientRect().top }));
  const id = activeSection(sections, {
    viewportHeight: window.innerHeight,
    scrollBottomGap: root.scrollHeight - (window.scrollY + window.innerHeight),
  });
  for (const a of navLinks) {
    if (id !== null && a.hash === `#${id}`) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
}

applyLanguage(currentLang());
syncTheme();
updateActive();
// O resto da página ainda não foi lido: ao fim do HTML, os rótulos fora do header seguem o
// idioma em vigor (que pode ter sido trocado no caminho) e a seção ativa é recalculada.
document.addEventListener('DOMContentLoaded', () => {
  applyLanguage(currentLang());
  updateActive();
});

for (const button of langButtons) {
  button.addEventListener('click', () => {
    const lang: Lang = button.dataset.langOption === 'en' ? 'en' : 'pt';
    store.set('kr-lang', lang);
    setLanguage(lang);
  });
}

themeButton?.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  store.set('kr-theme', next);
  syncTheme();
});

menuButton?.addEventListener('click', () => (isOpen() ? closeMenu() : openMenu()));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && isOpen()) {
    event.preventDefault();
    closeMenu(true);
  }
});
// Ao recolher com o foco num link da navegação, o link some e o navegador devolve o foco
// ao body antes deste evento; por isso o último foco na navegação é acompanhado à parte.
let navHadFocus = false;
document.addEventListener('focusin', (event) => {
  navHadFocus = nav?.contains(event.target as Node) ?? false;
});
document.addEventListener('pointerdown', (event) => {
  if (!nav?.contains(event.target as Node)) navHadFocus = false;
});
collapsed.addEventListener('change', (event) => {
  if (!event.matches) closeMenu();
  else if (navHadFocus && (document.activeElement === document.body || nav?.contains(document.activeElement))) {
    menuButton?.focus();
  }
});
for (const a of navLinks) {
  a.addEventListener('click', (event) => {
    // Clique com modificador abre outra aba ou janela: o painel e o foco ficam como estão.
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!isOpen()) return;
    const target = document.getElementById(a.hash.slice(1));
    if (target) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      markKeyboardFocus(target, event);
    }
    closeMenu();
    if (a.hash !== window.location.hash) pendingHash = a.hash;
    // Fragmento já atual: não há hashchange; só o destino que não aceita foco precisa de ajuda.
    else if (!target?.getClientRects().length) window.setTimeout(() => recoverFocus(a.hash), 0);
  });
}

let ticking = false;
const scheduleActive = () => {
  if (ticking) return;
  ticking = true;
  window.requestAnimationFrame(() => {
    ticking = false;
    updateActive();
  });
};
window.addEventListener('scroll', scheduleActive, { passive: true });
window.addEventListener('resize', scheduleActive, { passive: true });
window.addEventListener('hashchange', updateActive);

// Só um header completo libera controles e menu; sem esta marca, o script do <head>
// devolve a página ao layout sem JavaScript no DOMContentLoaded.
if (header && nav && menuButton && themeButton && langButtons.length === 2 && navLinks.length > 0) {
  // Até 860px a lista some ao recolher (10.5B.4): se o foco estava num link durante a
  // inicialização pendente, ele passa ao botão de menu em vez de cair no body.
  const hadFocus = collapsed.matches && nav.contains(document.activeElement);
  root.setAttribute('data-header-ready', '');
  if (hadFocus) menuButton.focus();
}
