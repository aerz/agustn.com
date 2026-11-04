export type Point = {
  x: number;
  y: number;
  shade: number;
  energy: number;
};

const glyphs = ['·', ':', '+', '*', '#'];
const textureGlyphs = ['·', ':', '+'];

function getAppearance(
  point: Point,
  textureAt: (point: Point, seconds: number) => number,
  seconds: number,
) {
  const texture = textureAt(point, seconds);
  const position = texture * (textureGlyphs.length - 1);
  const index = Math.floor(position);
  const override =
    point.energy > 0.4
      ? glyphs[Math.min(4, Math.floor(point.energy * 5))]
      : undefined;

  return {
    shade: Math.min(
      1,
      point.shade * (0.55 + texture * 0.9) + point.energy * 0.3,
    ),
    glyph: override ?? textureGlyphs[index],
    nextGlyph: override ?? textureGlyphs[Math.min(index + 1, 2)],
    blend: override ? 0 : position - index,
    fontScale: 1 + Math.max(0, texture - 0.5) * 1.4,
  };
}

function drawPoints(
  context: CanvasRenderingContext2D,
  points: Point[],
  textureAt: (point: Point, seconds: number) => number,
  seconds: number,
  pointerX = 120,
  pointerY = 120,
) {
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  context.setTransform(2, 0, 0, 2, 0, 0);
  context.textAlign = 'center';
  context.textBaseline = 'middle';

  for (const point of points) {
    const style = getAppearance(point, textureAt, seconds);
    const pull = point.energy * 0.12;
    const x = point.x + (pointerX - point.x) * pull;
    const y = point.y + (pointerY - point.y) * pull;
    context.font = `${10 * style.fontScale}px monospace`;
    // Cross-fade adjacent glyphs so the plasma flows without abrupt swaps.
    context.globalAlpha = style.shade * (1 - style.blend);
    context.fillText(style.glyph, x, y);
    if (style.blend > 0) {
      context.globalAlpha = style.shade * style.blend;
      context.fillText(style.nextGlyph, x, y);
    }
  }
}

export function mountStaticFigure(
  canvas: HTMLCanvasElement,
  points: Point[],
  textureAt: (point: Point, seconds: number) => number,
): (() => void) | undefined {
  const context = canvas.getContext('2d');
  if (!context) return;

  const render = () => {
    context.fillStyle = getComputedStyle(canvas).color;
    drawPoints(context, points, textureAt, 0);
  };
  const mutationObserver = new MutationObserver(render);
  const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');

  mutationObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  colorScheme.addEventListener('change', render);
  render();

  return () => {
    mutationObserver.disconnect();
    colorScheme.removeEventListener('change', render);
  };
}

export function mountFigure(
  canvas: HTMLCanvasElement,
  points: Point[],
  textureAt: (point: Point, seconds: number) => number,
): (() => void) | undefined {
  const context = canvas.getContext('2d');
  if (!context) return;

  const viewport = window.matchMedia('(min-width: 48rem)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
  let frame = 0;
  let previousTime = 0;
  let pointerX = 120;
  let pointerY = 120;
  let inView = true;
  let disposed = false;
  let color = '';

  const draw = (time: number) => {
    frame = 0;
    if (disposed || document.hidden || !viewport.matches || !inView) return;

    const decay = Math.exp(-Math.min(time - previousTime, 64) / 220);
    previousTime = time;
    context.fillStyle = color;

    let active = false;
    for (const point of points) {
      point.energy *= decay;
      if (point.energy < 0.01) point.energy = 0;
      active ||= point.energy > 0;
    }
    const seconds = reducedMotion.matches ? 0 : time / 1000;
    drawPoints(context, points, textureAt, seconds, pointerX, pointerY);

    if (active || !reducedMotion.matches) {
      frame = requestAnimationFrame(draw);
    }
  };

  const reset = () => {
    if (disposed) return;
    cancelAnimationFrame(frame);
    color = getComputedStyle(canvas).color;
    points.forEach((point) => (point.energy = 0));
    draw(performance.now());
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (reducedMotion.matches || event.pointerType === 'touch') return;
    const bounds = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - bounds.left) / bounds.width) * 240;
    pointerY = ((event.clientY - bounds.top) / bounds.height) * 240;

    for (const point of points) {
      const distance = Math.hypot(point.x - pointerX, point.y - pointerY);
      point.energy = Math.max(point.energy, Math.max(0, 1 - distance / 48));
    }

    if (!frame) {
      previousTime = performance.now();
      draw(previousTime);
    }
  };

  const handleVisibilityChange = () => reset();
  const mutationObserver = new MutationObserver(reset);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    reset();
  });

  canvas.addEventListener('pointermove', handlePointerMove);

  viewport.addEventListener('change', reset);
  reducedMotion.addEventListener('change', reset);
  colorScheme.addEventListener('change', reset);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  mutationObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  visibilityObserver.observe(canvas);
  reset();

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    canvas.removeEventListener('pointermove', handlePointerMove);
    viewport.removeEventListener('change', reset);
    reducedMotion.removeEventListener('change', reset);
    colorScheme.removeEventListener('change', reset);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    mutationObserver.disconnect();
    visibilityObserver.disconnect();
  };
}
