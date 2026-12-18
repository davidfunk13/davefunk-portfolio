import { expect, it } from 'vitest';
import { decodeProgress, nextProgress, TICK_MILLISECONDS } from './decode-progress';

const STILL_FEELS_PROMPT_MILLISECONDS = 3000;

it('starts once the whole heading is in view, even at the bottom edge', () => {
  expect(decodeProgress(940, 1000, 1000)).toBeGreaterThan(0);
  expect(decodeProgress(960, 1020, 1000)).toBe(0);
});

it('finishes on its own when the page stops scrolling', () => {
  const justStarted = 0.01;
  const elapsed = countTicksToFinish(justStarted, justStarted) * TICK_MILLISECONDS;
  expect(elapsed).toBeLessThan(STILL_FEELS_PROMPT_MILLISECONDS);
});

it('never goes backwards when the heading scrolls back down', () => {
  expect(nextProgress(0.6, 0.1)).toBeGreaterThan(0.6);
});

function countTicksToFinish(start: number, target: number): number {
  const tickLimit = 1000;
  let progress = start;
  let ticks = 0;
  while (progress < 1 && ticks < tickLimit) {
    progress = nextProgress(progress, target);
    ticks += 1;
  }
  return ticks;
}
