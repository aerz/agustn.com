import {
  parseContributionLevel,
  type ContributionLevel,
} from '@lib/contributions/levels';

const TAP_SLOP = 10;
const TOOLTIP_GAP = 5;
const TOOLTIP_EDGE_INSET = 4;

type Point = {
  x: number;
  y: number;
};

type Cell = {
  element: SVGRectElement;
  level: ContributionLevel;
  x: number;
  y: number;
};

type LevelButton = {
  element: HTMLButtonElement;
  level: ContributionLevel;
};

type InspectionMode = 'preview' | 'pinned';

type Inspection = {
  cell: Cell;
  mode: InspectionMode;
} | null;

type Tap = {
  pointerId: number;
  x: number;
  y: number;
};

export interface ContributionGraphController {
  destroy(): void;
}

const getDistance = (event: PointerEvent, tap: Tap) =>
  Math.hypot(event.clientX - tap.x, event.clientY - tap.y);

const resolveElements = (svg: SVGSVGElement) => {
  const figure = svg.closest<HTMLElement>('figure');

  if (!figure) return null;

  const tooltip = figure.querySelector<HTMLElement>('[data-tooltip-panel]');
  const tooltipText = figure.querySelector<HTMLElement>('[data-tooltip-text]');

  if (!tooltip || !tooltipText) return null;

  const highlight = svg.querySelector<SVGRectElement>(
    '[data-contribution-highlight]',
  );

  const cells = Array.from(
    svg.querySelectorAll<SVGRectElement>('.contribution-cell'),
  ).flatMap((element) => {
    const level = parseContributionLevel(element.dataset.level);

    if (level === null) return [];

    return [
      {
        element,
        level,
        x: element.x.baseVal.value + element.width.baseVal.value / 2,
        y: element.y.baseVal.value + element.height.baseVal.value / 2,
      },
    ];
  });

  const cellMap = new Map(cells.map((cell) => [cell.element, cell]));

  const levelButtons = Array.from(
    figure.querySelectorAll<HTMLButtonElement>('[data-contribution-level]'),
  ).flatMap((element) => {
    const level = parseContributionLevel(element.dataset.contributionLevel);

    if (level === null) return [];

    return [{ element, level }];
  });

  return {
    figure,
    tooltip,
    tooltipText,
    highlight,
    cells,
    cellMap,
    levelButtons,
  };
};

const createGeometry = (svg: SVGSVGElement, cells: Cell[]) => {
  const toSvgPoint = (clientX: number, clientY: number): Point | null => {
    const rect = svg.getBoundingClientRect();
    const viewBox = svg.viewBox.baseVal;

    if (!rect.width || !rect.height || !viewBox.width || !viewBox.height) {
      return null;
    }

    return {
      x: viewBox.x + ((clientX - rect.left) / rect.width) * viewBox.width,
      y: viewBox.y + ((clientY - rect.top) / rect.height) * viewBox.height,
    };
  };

  const setLens = (x: number, y: number) => {
    svg.style.setProperty('--lens-x', `${x}px`);
    svg.style.setProperty('--lens-y', `${y}px`);
  };

  const setLensFromPointer = (event: PointerEvent) => {
    const point = toSvgPoint(event.clientX, event.clientY);

    if (point) setLens(point.x, point.y);
  };

  const setLensToCell = (cell: Cell) => setLens(cell.x, cell.y);

  const findNearestCell = (clientX: number, clientY: number) => {
    const point = toSvgPoint(clientX, clientY);

    if (!point) return null;

    let nearest: Cell | null = null;
    let nearestDistance = Infinity;

    for (const cell of cells) {
      const dx = point.x - cell.x;
      const dy = point.y - cell.y;
      const distance = dx * dx + dy * dy;

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = cell;
      }
    }

    return nearest;
  };

  return { findNearestCell, setLensFromPointer, setLensToCell };
};

const createInspector = (
  svg: SVGSVGElement,
  figure: HTMLElement,
  tooltip: HTMLElement,
  tooltipText: HTMLElement,
  highlight: SVGRectElement | null,
  geometry: ReturnType<typeof createGeometry>,
) => {
  let inspection: Inspection = null;

  const positionTooltip = (cell: Cell) => {
    const cellBox = cell.element.getBoundingClientRect();
    const figureBox = figure.getBoundingClientRect();
    const highlightBox = highlight?.getBoundingClientRect();
    const anchorTop = highlightBox?.top ?? cellBox.top;
    const anchorBottom = highlightBox?.bottom ?? cellBox.bottom;

    const halfWidth = tooltip.offsetWidth / 2;
    const x = cellBox.left + cellBox.width / 2 - figureBox.left;
    const minX = halfWidth + TOOLTIP_EDGE_INSET;
    const maxX = figureBox.width - halfWidth - TOOLTIP_EDGE_INSET;
    const clampedX =
      minX > maxX ? figureBox.width / 2 : Math.min(Math.max(x, minX), maxX);

    const tooltipHeight = tooltip.offsetHeight;
    const showBelow =
      anchorTop - tooltipHeight - TOOLTIP_GAP < TOOLTIP_EDGE_INSET;

    tooltip.classList.toggle('-translate-y-full', !showBelow);
    tooltip.style.left = `${clampedX}px`;
    tooltip.style.top = showBelow
      ? `${anchorBottom - figureBox.top + TOOLTIP_GAP}px`
      : `${anchorTop - figureBox.top - TOOLTIP_GAP}px`;
  };

  const hide = () => {
    inspection = null;
    tooltip.style.opacity = '0';
    highlight?.classList.remove('is-active');
  };

  const showLens = () => svg.classList.add('has-lens');
  const hideLens = () => svg.classList.remove('has-lens');

  const showLensForPointer = (event: PointerEvent) => {
    showLens();
    geometry.setLensFromPointer(event);
  };

  const showLensForCell = (cell: Cell) => {
    showLens();
    geometry.setLensToCell(cell);
  };

  const inspect = (cell: Cell, mode: InspectionMode) => {
    const label = cell.element.dataset.tooltip;

    if (!label) return;

    inspection = { cell, mode };
    showLens();

    if (highlight) {
      highlight.classList.add('is-active');
      highlight.style.setProperty(
        '--cell-x',
        `${cell.element.x.baseVal.value}px`,
      );
      highlight.style.setProperty(
        '--cell-y',
        `${cell.element.y.baseVal.value}px`,
      );
    }

    tooltipText.textContent = label;
    positionTooltip(cell);
    tooltip.style.opacity = '1';
  };

  const clear = () => {
    hide();
    hideLens();
  };

  const hidePreview = () => {
    if (inspection?.mode === 'pinned') return;

    hide();
  };

  const releasePinned = () => {
    if (inspection?.mode !== 'pinned') return false;

    hide();

    return true;
  };

  const reposition = () => {
    if (inspection) positionTooltip(inspection.cell);
  };

  return {
    clear,
    hidePreview,
    inspect,
    releasePinned,
    reposition,
    showLensForCell,
    showLensForPointer,
    get activeCell() {
      return inspection?.cell ?? null;
    },
    get isPinned() {
      return inspection?.mode === 'pinned';
    },
  };
};

const createLevelFilter = (cells: Cell[], buttons: LevelButton[]) => {
  let selected: ContributionLevel | null = null;
  let preview: ContributionLevel | null = null;

  const render = () => {
    const level = preview ?? selected;

    cells.forEach((cell) => {
      cell.element.classList.toggle(
        'is-dimmed',
        level !== null && cell.level !== level,
      );
    });

    buttons.forEach(({ element, level: buttonLevel }) => {
      element.setAttribute('aria-pressed', String(buttonLevel === selected));
    });
  };

  return {
    clearPreview(level: ContributionLevel) {
      if (preview !== level) return;

      preview = null;
      render();
    },
    preview(level: ContributionLevel) {
      preview = level;
      render();
    },
    render,
    toggle(level: ContributionLevel) {
      selected = selected === level ? null : level;
      preview = null;
      render();
    },
  };
};

const createTapTracker = () => {
  let start: Tap | null = null;

  const reset = () => {
    start = null;
  };

  const startTap = (event: PointerEvent) => {
    if (!event.isPrimary) {
      reset();
      return;
    }

    start = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
  };

  const move = (event: PointerEvent) => {
    if (!start || start.pointerId !== event.pointerId) return;

    if (getDistance(event, start) > TAP_SLOP) reset();
  };

  const finish = (event: PointerEvent) => {
    if (!start || start.pointerId !== event.pointerId) return null;

    const tap = start;

    reset();

    return getDistance(event, tap) <= TAP_SLOP ? tap : null;
  };

  const cancel = (event: PointerEvent) => {
    if (!start || start.pointerId !== event.pointerId) return;

    reset();
  };

  return { cancel, finish, move, reset, start: startTap };
};

export const createContributionGraphController = (
  svg: SVGSVGElement,
): ContributionGraphController | null => {
  const elements = resolveElements(svg);

  if (!elements) return null;

  const {
    figure,
    tooltip,
    tooltipText,
    highlight,
    cells,
    cellMap,
    levelButtons,
  } = elements;
  const geometry = createGeometry(svg, cells);
  const inspector = createInspector(
    svg,
    figure,
    tooltip,
    tooltipText,
    highlight,
    geometry,
  );
  const levelFilter = createLevelFilter(cells, levelButtons);
  const graphTap = createTapTracker();
  const outsideTap = createTapTracker();
  const abortController = new AbortController();
  const { signal } = abortController;
  let scrollFrame: number | null = null;

  const cellFor = (target: EventTarget | null) => {
    if (!(target instanceof SVGRectElement)) return null;

    return cellMap.get(target) ?? null;
  };

  levelButtons.forEach(({ element, level }) => {
    element.addEventListener('click', () => levelFilter.toggle(level), {
      signal,
    });

    element.addEventListener(
      'focus',
      () => {
        if (!element.matches(':focus-visible')) return;

        levelFilter.preview(level);
      },
      { signal },
    );

    element.addEventListener('blur', () => levelFilter.clearPreview(level), {
      signal,
    });

    element.addEventListener(
      'pointerenter',
      (event) => {
        if (event.pointerType !== 'mouse') return;

        levelFilter.preview(level);
      },
      { signal },
    );

    element.addEventListener(
      'pointerleave',
      (event) => {
        if (event.pointerType !== 'mouse') return;

        levelFilter.clearPreview(level);
      },
      { signal },
    );
  });

  levelFilter.render();

  svg.addEventListener(
    'pointerenter',
    (event) => {
      if (event.pointerType !== 'mouse') return;

      inspector.releasePinned();
      inspector.showLensForPointer(event);
    },
    { signal },
  );

  svg.addEventListener(
    'pointerleave',
    (event) => {
      if (event.pointerType !== 'mouse') return;

      inspector.clear();
    },
    { signal },
  );

  svg.addEventListener(
    'pointerover',
    (event) => {
      if (event.pointerType !== 'mouse') return;

      inspector.releasePinned();

      const cell = cellFor(event.target);

      inspector.showLensForPointer(event);
      if (cell) inspector.inspect(cell, 'preview');
    },
    { signal },
  );

  svg.addEventListener(
    'pointerout',
    (event) => {
      if (event.pointerType !== 'mouse') return;

      const wasPinned = inspector.releasePinned();

      if (wasPinned || cellFor(event.relatedTarget)) return;

      inspector.hidePreview();
    },
    { signal },
  );

  svg.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'mouse') {
        const wasPinned = inspector.releasePinned();

        inspector.showLensForPointer(event);

        if (wasPinned) {
          const cell = cellFor(event.target);

          if (cell) inspector.inspect(cell, 'preview');
        }

        return;
      }

      graphTap.move(event);
    },
    { signal },
  );

  svg.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType === 'mouse') {
        if (!inspector.isPinned) return;

        inspector.releasePinned();
        inspector.showLensForPointer(event);

        const cell = cellFor(event.target);

        if (cell) inspector.inspect(cell, 'preview');

        return;
      }

      graphTap.start(event);
    },
    { signal },
  );

  svg.addEventListener(
    'pointerup',
    (event) => {
      if (event.pointerType === 'mouse' || !event.isPrimary) return;

      const tap = graphTap.finish(event);

      if (!tap) return;

      const cell = geometry.findNearestCell(tap.x, tap.y);

      if (!cell) return;

      inspector.showLensForCell(cell);
      inspector.inspect(cell, 'pinned');
    },
    { signal },
  );

  svg.addEventListener('pointercancel', (event) => graphTap.cancel(event), {
    signal,
  });

  document.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0) return;

      if (!event.isPrimary) {
        outsideTap.reset();
        return;
      }

      if (!inspector.isPinned) return;
      if (event.target instanceof Node && svg.contains(event.target)) return;

      outsideTap.start(event);
    },
    { signal },
  );

  document.addEventListener('pointermove', (event) => outsideTap.move(event), {
    passive: true,
    signal,
  });

  document.addEventListener(
    'pointerup',
    (event) => {
      if (!event.isPrimary) return;

      const tap = outsideTap.finish(event);

      if (!tap) return;
      if (event.target instanceof Node && svg.contains(event.target)) return;
      if (!inspector.isPinned) return;

      inspector.clear();
    },
    { signal },
  );

  document.addEventListener(
    'pointercancel',
    (event) => outsideTap.cancel(event),
    { signal },
  );

  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape' || !inspector.activeCell) return;

      inspector.clear();
    },
    { signal },
  );

  window.addEventListener('resize', () => inspector.reposition(), { signal });

  const repositionOnScroll = () => {
    scrollFrame = null;
    inspector.reposition();
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!inspector.activeCell || scrollFrame !== null) return;

      scrollFrame = requestAnimationFrame(repositionOnScroll);
    },
    { passive: true, signal },
  );

  return {
    destroy() {
      abortController.abort();

      if (scrollFrame !== null) {
        cancelAnimationFrame(scrollFrame);
        scrollFrame = null;
      }
    },
  };
};

const controllers = new Map<SVGSVGElement, ContributionGraphController>();

export const initializeContributionGraphs = () => {
  document
    .querySelectorAll<SVGSVGElement>('[data-contributions-graph]')
    .forEach((svg) => {
      if (controllers.has(svg)) return;

      const controller = createContributionGraphController(svg);

      if (controller) controllers.set(svg, controller);
    });
};

export const destroyContributionGraphs = () => {
  controllers.forEach((controller) => controller.destroy());
  controllers.clear();
};
