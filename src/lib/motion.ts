const reducedMotionQuery = (): MediaQueryList =>
  window.matchMedia('(prefers-reduced-motion: reduce)');

export const prefersReducedMotion = (): boolean => reducedMotionQuery().matches;

export function onMotionPreferenceChange(callback: () => void, signal: AbortSignal): void {
  reducedMotionQuery().addEventListener('change', callback, { signal });
}
