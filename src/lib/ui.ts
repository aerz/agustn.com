export const DESKTOP_MEDIA_QUERY = '(min-width: 48rem)';

export const afterTwoAnimationFrames = (callback: () => void) => {
  requestAnimationFrame(() => requestAnimationFrame(callback));
};
