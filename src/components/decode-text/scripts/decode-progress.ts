import { clamp } from '@/lib/number';

export const TICK_MILLISECONDS = 70;

const DECODE_STARTS_AT_VIEWPORT_SHARE = 0.92;
const DECODE_ENDS_AT_VIEWPORT_SHARE = 0.45;
const PARKED_DECODE_MILLISECONDS = 1500;
const PARKED_PROGRESS_PER_TICK = TICK_MILLISECONDS / PARKED_DECODE_MILLISECONDS;
const MAX_PROGRESS_PER_TICK = 0.08;
const JUST_STARTED = 0.001;

export function decodeProgress(top: number, bottom: number, viewportHeight: number): number {
  const scrolled = clamp(
    (DECODE_STARTS_AT_VIEWPORT_SHARE - top / viewportHeight) /
      (DECODE_STARTS_AT_VIEWPORT_SHARE - DECODE_ENDS_AT_VIEWPORT_SHARE),
    0,
    1,
  );
  const isFullyInView = top >= 0 && bottom <= viewportHeight;
  return isFullyInView ? Math.max(scrolled, JUST_STARTED) : scrolled;
}

export function nextProgress(current: number, target: number): number {
  const hasStartedDecoding = current > 0 || target > 0;
  if (!hasStartedDecoding) return current;
  const step = clamp(target - current, PARKED_PROGRESS_PER_TICK, MAX_PROGRESS_PER_TICK);
  return Math.min(1, current + step);
}

export function solvePoints(count: number): number[] {
  return Array.from({ length: count }, (_, index) => ({ index, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .reduce<number[]>((points, { index }, position) => {
      points[index] = (position + 1) / count;
      return points;
    }, []);
}
