export const DESKTOP_MEDIA_QUERY = '(min-width: 48rem)';

export const afterTwoAnimationFrames = (callback: () => void) => {
  requestAnimationFrame(() => requestAnimationFrame(callback));
};

export const iconButtonClass =
  'flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-transparent text-foreground transition-colors duration-200 hover:border-border hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none';

export const navigationLinkClass =
  'inline-flex items-center gap-1 rounded-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none max-md:w-full max-md:py-3.5 md:py-1';

export const textButtonClass =
  'cursor-pointer text-muted transition-colors duration-200 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none';

export const rowLinkClass =
  'rounded-md border border-transparent transition-colors duration-200 hover:border-border hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none';
