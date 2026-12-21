// Grade do hero que reage ao cursor (10.5H.3; DESIGN.md 6, 7 e 9): os pontos a até 120px se
// afastam até 6px e ganham ciano, e voltam ao lugar quando o cursor sai. Em repouso quem aparece
// é a grade em CSS (.hero::before) e nada roda aqui; o canvas só a substitui (data-grid-active)
// enquanto há ponto fora do lugar, menos atrás do logo e do texto, onde a grade fica parada; o quadro seguinte só é pedido enquanto algum se move.
// Só com mouse e movimento permitido; a pausa do pipeline vale também para a grade.
const CELL = 28;
const RADIUS = 120;
const PUSH = 6;
const FOLLOW_MS = 100;
const RETURN_MS = 180;
const LIGHT_ALPHA = 0.75;
const MAX_RATIO = 2;

interface Dot {
  x: number;
  y: number;
  dx: number;
  dy: number;
  light: number;
}

const hero = document.querySelector<HTMLElement>('.hero');
const canvas = hero?.querySelector<HTMLCanvasElement>('[data-hero-grid]');
const text = hero?.querySelector('.hero__text');
const ctx = canvas?.getContext('2d');

if (hero && canvas && text && ctx) {
  const root = document.documentElement;
  const pipeline = hero.querySelector('[data-pipeline]');
  const allowed = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const moved = new Map<string, Dot>();
  let pointer: { x: number; y: number } | null = null;
  let frame = 0;
  let last = 0;
  let ratio = 1;
  // Limites da área parada (logo e texto), em células inteiras.
  let stillRight = 0;
  let stillBottom = 0;
  // Máscara da grade, em px: raios e centro (--dots-mask-size e --dots-mask-at).
  let mask = [1, 1, 0, 0];
  // Medidas ou cores mudaram desde o último desenho completo.
  let stale = true;
  let gray: HTMLCanvasElement;
  let cyan: HTMLCanvasElement;

  /** O mesmo ponto do CSS: cor cheia até 1px do centro e transparente a 1,5px. */
  function sprite(color: string, alpha: number): HTMLCanvasElement {
    const image = document.createElement('canvas');
    image.width = image.height = Math.ceil(4 * ratio);
    const c = image.getContext('2d')!;
    const center = image.width / 2;
    const [r, g, b, a = 1] = color.match(/[\d.]+/g)!.map(Number);
    const gradient = c.createRadialGradient(center, center, ratio, center, center, 1.5 * ratio);
    gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${a * alpha})`);
    gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    c.fillStyle = gradient;
    c.fillRect(0, 0, image.width, image.height);
    return image;
  }

  /** Cor resolvida pelo navegador (rgb ou rgba) a partir de uma variável do tema. */
  function themeColor(name: string): string {
    canvas!.style.color = `var(${name})`;
    const value = getComputedStyle(canvas!).color;
    canvas!.style.removeProperty('color');
    return value;
  }

  /** Opacidade da máscara do CSS no ponto. As paradas (1; 0,55 a 45%; 0 a 100%) formam uma reta.
   * Aplicada aqui porque, no canvas, a máscara do CSS seria recomposta inteira a cada quadro. */
  function maskAt(x: number, y: number): number {
    const t = Math.hypot((x - mask[2]) / mask[0], (y - mask[3]) / mask[1]);
    return Math.max(0, 1 - t);
  }

  function draw({ x, y, dx, dy, light }: Dot) {
    const alpha = maskAt(x, y);
    if (!alpha) return;
    const size = gray.width / ratio;
    const left = x + dx - size / 2;
    const top = y + dy - size / 2;
    ctx!.globalAlpha = alpha * (1 - light);
    ctx!.drawImage(gray, left, top, size, size);
    if (light > 0) {
      ctx!.globalAlpha = alpha * light;
      ctx!.drawImage(cyan, left, top, size, size);
    }
  }

  const isStill = (x: number, y: number) => x < stillRight && y < stillBottom;

  const pixelRatio = () => Math.min(window.devicePixelRatio || 1, MAX_RATIO);

  /** Mede o hero, cobre-o com o canvas e desenha a grade em repouso. Sem a máscara no CSS
   * ou com o contexto perdido, devolve falso, e a grade do CSS continua valendo. */
  function drawAll(): boolean {
    const width = hero!.clientWidth;
    const height = hero!.clientHeight;
    const box = hero!.getBoundingClientRect();
    const style = getComputedStyle(hero!);
    mask = ['--dots-mask-size', '--dots-mask-at']
      .flatMap((name) => style.getPropertyValue(name).trim().split(/\s+/))
      .map((value, i) => (parseFloat(value) / 100) * (i % 2 ? box.height : width));
    if (mask.length !== 4 || !mask.every(Number.isFinite) || ctx!.isContextLost?.()) return false;
    const origin = canvas!.closest('.hero__inner')!.getBoundingClientRect();
    const still = text!.getBoundingClientRect();
    stillRight = Math.ceil((still.right - box.left) / CELL) * CELL;
    stillBottom = Math.ceil((still.bottom - box.top) / CELL) * CELL;
    hero!.style.setProperty('--still-right', `${stillRight}px`);
    hero!.style.setProperty('--still-bottom', `${stillBottom}px`);
    Object.assign(canvas!.style, {
      left: `${box.left - origin.left}px`,
      top: `${box.top - origin.top}px`,
      width: `${width}px`,
      height: `${box.height}px`,
    });
    ratio = pixelRatio();
    canvas!.width = Math.round(width * ratio);
    canvas!.height = Math.round(height * ratio);
    ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
    gray = sprite(themeColor('--c-dots'), 1);
    cyan = sprite(themeColor('--brand-cyan'), LIGHT_ALPHA);
    for (let y = CELL / 2; y < height + CELL / 2; y += CELL) {
      for (let x = CELL / 2; x < width + CELL / 2; x += CELL) {
        if (!isStill(x, y)) draw({ x, y, dx: 0, dy: 0, light: 0 });
      }
    }
    stale = false;
    return true;
  }

  function rest() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    hero!.removeAttribute('data-grid-active');
  }

  /** Volta imediata à grade em CSS: fora da janela, aba inativa, outra largura ou outro tema. */
  function reset() {
    pointer = null;
    if (moved.size) stale = true;
    moved.clear();
    rest();
  }

  const request = () => {
    if (!frame) frame = requestAnimationFrame(step);
  };

  function step(now: number) {
    frame = 0;
    const dt = last ? Math.min(now - last, 50) : 16;
    last = now;
    let px = 0;
    let py = 0;
    if (pointer) {
      // A densidade muda sem aviso quando a janela vai para outro monitor.
      if ((stale || ratio !== pixelRatio()) && !drawAll()) {
        reset();
        return;
      }
      const box = hero!.getBoundingClientRect();
      px = pointer.x - box.left;
      py = pointer.y - box.top;
      const from = (v: number) => Math.max(0, Math.floor((v - RADIUS) / CELL));
      for (let row = from(py); row * CELL < Math.min(py + RADIUS, box.height); row += 1) {
        for (let col = from(px); col * CELL < Math.min(px + RADIUS, box.width); col += 1) {
          const x = (col + 0.5) * CELL;
          const y = (row + 0.5) * CELL;
          const key = `${col},${row}`;
          if (!isStill(x, y) && !moved.has(key) && Math.hypot(x - px, y - py) < RADIUS) moved.set(key, { x, y, dx: 0, dy: 0, light: 0 });
        }
      }
    }

    let moving = false;
    for (const [key, dot] of moved) {
      let tx = 0;
      let ty = 0;
      let light = 0;
      const ox = dot.x - px;
      const oy = dot.y - py;
      const distance = Math.hypot(ox, oy);
      if (pointer && distance < RADIUS) {
        light = (1 - (distance / RADIUS) ** 2) ** 2;
        // Perto do centro o empurrão diminui, para o ponto sob o cursor não saltar de lado.
        const push = (PUSH * light * Math.min(1, distance / 12)) / (distance || 1);
        tx = ox * push;
        ty = oy * push;
      }
      const follow = 1 - Math.exp(-dt / (light ? FOLLOW_MS : RETURN_MS));
      dot.dx += (tx - dot.dx) * follow;
      dot.dy += (ty - dot.dy) * follow;
      // A luz apaga no ritmo do cursor, sem deixar rastro.
      dot.light += (light - dot.light) * (1 - Math.exp(-dt / FOLLOW_MS));
      if (Math.abs(tx - dot.dx) + Math.abs(ty - dot.dy) < 0.05 && Math.abs(light - dot.light) < 0.01) {
        Object.assign(dot, { dx: tx, dy: ty, light });
        if (!light) moved.delete(key);
      } else {
        moving = true;
      }
      // Com até 6px, o ponto nunca sai da própria célula: basta redesenhar a célula.
      ctx!.clearRect(dot.x - CELL / 2, dot.y - CELL / 2, CELL, CELL);
      draw(dot);
    }

    if (!moved.size) {
      rest();
      return;
    }
    hero!.setAttribute('data-grid-active', '');
    if (moving) request();
    else last = 0;
  }

  const release = (event?: PointerEvent) => {
    // Em aparelho híbrido, o fim de um toque não apaga a reação ao mouse.
    if (!pointer || (event && event.pointerType !== 'mouse')) return;
    pointer = null;
    request();
  };
  hero.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || !allowed.matches || pipeline?.hasAttribute('data-paused')) return;
    pointer = { x: event.clientX, y: event.clientY };
    request();
  }, { passive: true });
  hero.addEventListener('pointerleave', release);
  hero.addEventListener('pointercancel', release);

  allowed.addEventListener('change', reset);
  document.addEventListener('visibilitychange', () => document.hidden && reset());
  if (pipeline) {
    new MutationObserver(() => pipeline.hasAttribute('data-paused') && release()).observe(pipeline, { attributeFilter: ['data-paused'] });
  }
  const refresh = () => {
    reset();
    stale = true;
  };
  new MutationObserver(refresh).observe(root, { attributeFilter: ['data-theme'] });
  window.addEventListener('resize', refresh);
  canvas.addEventListener('contextlost', refresh);
  canvas.addEventListener('contextrestored', refresh);
  // O texto também: ao trocar de idioma, a área parada pode mudar sem mudar o hero.
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(refresh);
    observer.observe(hero);
    observer.observe(text);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      if (!entries[entries.length - 1].isIntersecting) reset();
    }).observe(hero);
  }
}
