const alphabet = '!<>-_\\/[]{}=+*^?#%&$@0123456789abcdefxyz';
const duration = 2400;
const excluded =
  'script, style, noscript, svg, canvas, textarea, input, select, [hidden], [inert], [aria-hidden="true"], .sr-only, [contenteditable], astro-dev-toolbar';

type Character = {
  text: string;
  x: number;
  y: number;
  width: number;
  font: string;
  color: string;
  breakAt: number;
  settleAt: number;
};

export function initScramble(button: HTMLButtonElement): () => void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const supportsScramble = typeof Intl.Segmenter === 'function';
  let frame = 0;
  let overlay: HTMLCanvasElement | undefined;
  let covers: HTMLSpanElement[] = [];

  const finish = () => {
    cancelAnimationFrame(frame);
    covers.forEach((cover) => cover.replaceWith(...cover.childNodes));
    covers = [];
    overlay?.remove();
    overlay = undefined;
    button.removeAttribute('aria-busy');
  };

  const syncAvailability = () => {
    if (reducedMotion.matches) finish();
    button.disabled = reducedMotion.matches || !supportsScramble;
  };

  const start = () => {
    finish();
    if (reducedMotion.matches || !supportsScramble) return;

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const scale = window.devicePixelRatio || 1;
    canvas.width = width * scale;
    canvas.height = height * scale;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.dataset.asciiScramble = '';
    canvas.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1000';
    context.scale(scale, scale);
    context.textAlign = 'center';

    const characters: Character[] = [];
    const nodes: Text[] = [];
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: 'grapheme',
    });
    const range = document.createRange();

    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      const parent = node.parentElement;
      if (!node.textContent?.trim() || !parent || parent.closest(excluded))
        continue;

      const style = getComputedStyle(parent);
      if (style.visibility !== 'visible' || style.opacity === '0') continue;

      context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const font = context.font;
      const segments = [...segmenter.segment(node.data)];
      let hasVisibleText = false;

      segments.forEach(({ segment, index }, position) => {
        if (!segment.trim()) return;
        range.setStart(node, index);
        range.setEnd(node, index + segment.length);
        const rect = range.getBoundingClientRect();
        if (
          !rect.width ||
          !rect.height ||
          rect.bottom <= 0 ||
          rect.top >= height ||
          rect.right <= 0 ||
          rect.left >= width
        )
          return;

        const metrics = context.measureText(segment);
        const ascent = metrics.fontBoundingBoxAscent;
        const descent = metrics.fontBoundingBoxDescent;
        const progress = position / Math.max(1, segments.length - 1);
        const jitter = (characters.length * 73) % 130;

        characters.push({
          text:
            style.textTransform === 'uppercase'
              ? segment.toLocaleUpperCase()
              : style.textTransform === 'lowercase'
                ? segment.toLocaleLowerCase()
                : segment,
          x: rect.left + rect.width / 2,
          y: rect.top + (rect.height - ascent - descent) / 2 + ascent,
          width: rect.width,
          font,
          color: style.color,
          breakAt: progress * 160 + jitter / 3,
          settleAt: 650 + progress * 1450 + jitter,
        });
        hasVisibleText = true;
      });

      if (hasVisibleText) nodes.push(node);
    }

    if (!characters.length) return;

    // Keep the real text accessible and in place; only its painted glyphs change.
    nodes.forEach((node) => {
      const cover = document.createElement('span');
      cover.dataset.scrambleCover = '';
      cover.style.cssText =
        'display:contents;color:transparent;text-shadow:none';
      node.replaceWith(cover);
      cover.append(node);
      covers.push(cover);
    });

    overlay = canvas;
    document.body.append(canvas);
    button.setAttribute('aria-busy', 'true');
    const startedAt = performance.now();
    let lastTick = -1;

    const draw = (now: number) => {
      const elapsed = now - startedAt;
      if (elapsed >= duration) {
        finish();
        return;
      }

      const tick = Math.floor(elapsed / 50);
      if (tick !== lastTick) {
        context.clearRect(0, 0, width, height);
        characters.forEach((character) => {
          const scrambled =
            elapsed >= character.breakAt && elapsed < character.settleAt;
          const glyph = scrambled
            ? alphabet[Math.floor(Math.random() * alphabet.length)]
            : character.text;
          context.font = character.font;
          context.fillStyle = character.color;
          context.fillText(glyph, character.x, character.y, character.width);
        });
        lastTick = tick;
      }
      frame = requestAnimationFrame(draw);
    };

    draw(startedAt);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') finish();
  };
  const handlePointerDown = (event: PointerEvent) => {
    if (event.target instanceof Node && !button.contains(event.target))
      finish();
  };
  const handleVisibilityChange = () => {
    if (document.hidden) finish();
  };
  const handleReducedMotionChange = () => syncAvailability();

  syncAvailability();
  button.addEventListener('click', start);
  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('pointerdown', handlePointerDown);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('scroll', finish, { passive: true, capture: true });
  window.addEventListener('resize', finish);
  window.addEventListener('pagehide', finish);
  reducedMotion.addEventListener('change', handleReducedMotionChange);

  return () => {
    finish();
    button.removeEventListener('click', start);
    document.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('pointerdown', handlePointerDown);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('scroll', finish, true);
    window.removeEventListener('resize', finish);
    window.removeEventListener('pagehide', finish);
    reducedMotion.removeEventListener('change', handleReducedMotionChange);
  };
}
