// Grade do hero que reage ao cursor (10.5H.3; DESIGN.md 6, 7 e 9): os pontos a até 120px se
// afastam até 6px e ganham ciano, e voltam ao lugar quando o cursor sai. Em repouso quem aparece
// é a grade em CSS (.hero::before) e nada roda aqui. Durante a interação, um canvas só do tamanho
// da região em uso a substitui ali (data-grid-active): um canvas do hero inteiro obrigava o
// navegador a copiar e recompor tudo a cada quadro (10.5H.4). Atrás do logo e do texto a grade fica
// parada. O quadro seguinte só é pedido enquanto algum ponto se move.
// Só com mouse e movimento permitido; a pausa do pipeline vale também para a grade.
const CELL = 28;
const RADIUS = 120;
const PUSH = 6;
const FOLLOW_MS = 100;
const RETURN_MS = 180;
// Diferença em px abaixo da qual o ponto é dado como parado: não se vê e encurta o retorno.
const STILL = 0.15;
const LIGHT_ALPHA = 0.75;
const MAX_RATIO = 2;
// Folga em volta dos pontos em uso. Redimensionar o canvas custa caro com placa de vídeo: a região
// só cresce durante a interação e recomeça no repouso.
const MARGIN = 4 * CELL;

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
  const moved = new Map<number, Dot>();
  let pointer: { x: number; y: number } | null = null;
  let active = false;
  let frame = 0;
  let last = 0;
  let ratio = 1;
  // Limites da área parada (logo e texto), em células inteiras.
  let stillRight = 0;
  let stillBottom = 0;
  // Máscara da grade, em px: raios e centro (--dots-mask-size e --dots-mask-at).
  let mask = [1, 1, 0, 0];
  let size = [0, 0];
  // Região coberta pelo canvas, em células inteiras: esquerda, topo, direita e base.
  let view: number[] | null = null;
  // Medidas ou cores mudaram desde a última medição.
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
    const side = gray.width / ratio;
    const left = x + dx - side / 2;
    const top = y + dy - side / 2;
    ctx!.globalAlpha = alpha * (1 - light);
    ctx!.drawImage(gray, left, top, side, side);
    if (light > 0) {
      ctx!.globalAlpha = alpha * light;
      ctx!.drawImage(cyan, left, top, side, side);
    }
  }

  const isStill = (x: number, y: number) => x < stillRight && y < stillBottom;

  const pixelRatio = () => Math.min(window.devicePixelRatio || 1, MAX_RATIO);

  /** Mede o hero e prepara os desenhos dos pontos. Sem a máscara no CSS ou com o contexto perdido,
   * devolve falso, e a grade do CSS continua valendo. */
  function measure(): boolean {
    const box = hero!.getBoundingClientRect();
    const style = getComputedStyle(hero!);
    mask = ['--dots-mask-size', '--dots-mask-at']
      .flatMap((name) => style.getPropertyValue(name).trim().split(/\s+/))
      .map((value, i) => (parseFloat(value) / 100) * (i % 2 ? box.height : box.width));
    if (mask.length !== 4 || !mask.every(Number.isFinite) || ctx!.isContextLost?.()) return false;
    const inner = canvas!.closest('.hero__inner')!.getBoundingClientRect();
    const still = text!.getBoundingClientRect();
    size = [box.width, box.height];
    // Canto do hero, que pode cair em fração de pixel: por left e top o navegador o alinha à tela.
    canvas!.style.left = `${box.left - inner.left}px`;
    canvas!.style.top = `${box.top - inner.top}px`;
    stillRight = Math.ceil((still.right - box.left) / CELL) * CELL;
    stillBottom = Math.ceil((still.bottom - box.top) / CELL) * CELL;
    ratio = pixelRatio();
    gray = sprite(themeColor('--c-dots'), 1);
    cyan = sprite(themeColor('--brand-cyan'), LIGHT_ALPHA);
    view = null;
    stale = false;
    return true;
  }

  /** Mantém o canvas sobre os pontos em uso; ao mudar de região, desenha nela a grade em repouso. */
  function fitView() {
    let [left, top, right, bottom] = [Infinity, Infinity, 0, 0];
    for (const { x, y } of moved.values()) {
      left = Math.min(left, x - CELL / 2);
      top = Math.min(top, y - CELL / 2);
      right = Math.max(right, x + CELL / 2);
      bottom = Math.max(bottom, y + CELL / 2);
    }
    if (view && left >= view[0] && top >= view[1] && right <= view[2] && bottom <= view[3]) return;
    const cells = (v: number) => Math.ceil(v / CELL) * CELL;
    view = [
      Math.min(view?.[0] ?? Infinity, Math.max(0, left - MARGIN)),
      Math.min(view?.[1] ?? Infinity, Math.max(0, top - MARGIN)),
      Math.max(view?.[2] ?? 0, Math.min(cells(size[0]), right + MARGIN)),
      Math.max(view?.[3] ?? 0, Math.min(cells(size[1]), bottom + MARGIN)),
    ];
    const [x0, y0, x1, y1] = view;
    canvas!.width = Math.round((x1 - x0) * ratio);
    canvas!.height = Math.round((y1 - y0) * ratio);
    Object.assign(canvas!.style, {
      // Por transform: mudar left e top a cada região contaria como deslocamento de layout. Eles só
      // mudam em measure(), com o canvas oculto ou no mesmo lugar.
      transform: `translate(${x0}px, ${y0}px)`,
      width: `${x1 - x0}px`,
      height: `${y1 - y0}px`,
    });
    ctx!.setTransform(ratio, 0, 0, ratio, -x0 * ratio, -y0 * ratio);
    for (let y = y0 + CELL / 2; y < y1; y += CELL) {
      for (let x = x0 + CELL / 2; x < x1; x += CELL) {
        if (!isStill(x, y)) draw({ x, y, dx: 0, dy: 0, light: 0 });
      }
    }
    // A grade do CSS sai da região do canvas, menos na área parada (regra par-ímpar).
    const rect = (l: number, t: number, r: number, b: number) => `M${l} ${t}H${r}V${b}H${l}Z`;
    const kept = x0 < stillRight && y0 < stillBottom ? rect(x0, y0, Math.min(x1, stillRight), Math.min(y1, stillBottom)) : '';
    const whole = rect(0, 0, size[0], size[1]);
    const hole = rect(x0, y0, Math.min(x1, size[0]), Math.min(y1, size[1]));
    hero!.style.setProperty('--grid-hole', `path(evenodd, '${whole}${hole}${kept}')`);
  }

  function rest() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    view = null;
    hero!.removeAttribute('data-grid-active');
    active = false;
  }

  /** Volta imediata à grade em CSS: fora da janela, aba inativa, outra largura ou outro tema. */
  function reset() {
    pointer = null;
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
      if ((stale || ratio !== pixelRatio()) && !measure()) {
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
          const key = row * 1000 + col;
          if (!isStill(x, y) && !moved.has(key) && Math.hypot(x - px, y - py) < RADIUS) moved.set(key, { x, y, dx: 0, dy: 0, light: 0 });
        }
      }
    }

    if (moved.size) fitView();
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
      if (Math.abs(tx - dot.dx) + Math.abs(ty - dot.dy) < STILL && Math.abs(light - dot.light) < 0.03) {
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
    if (!active) hero!.setAttribute('data-grid-active', '');
    active = true;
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
