import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { LogoStorm } from './logo-storm';

const grille = { width: 900, height: 390 };
const logo = { x: 27, y: 16, width: 846, height: 358 };
const DELAYED_STRIKES = 3;
const DELAY_MS = 200;
const IMMEDIATE_STRIKES = 2;
const LONG_AFTER_EVERY_BURST = 10_000;

const createStorm = () => {
  const lightning = { resize: vi.fn(), strike: vi.fn(), clear: vi.fn() };
  const storm = new LogoStorm(lightning);
  storm.layout(grille, logo);
  return { lightning, storm };
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('window', globalThis);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('fires nothing after stop, even from a burst that a later burst overlapped', () => {
  const { lightning, storm } = createStorm();
  storm.burst(DELAYED_STRIKES, DELAY_MS);
  storm.burst(IMMEDIATE_STRIKES);
  storm.stop();

  vi.advanceTimersByTime(LONG_AFTER_EVERY_BURST);
  expect(lightning.strike).not.toHaveBeenCalled();
  expect(lightning.clear).toHaveBeenCalledOnce();
});

it('stops the idle strikes too', () => {
  const { lightning, storm } = createStorm();
  storm.start(() => 1);
  expect(lightning.strike).toHaveBeenCalledOnce();
  storm.stop();

  vi.advanceTimersByTime(LONG_AFTER_EVERY_BURST);
  expect(lightning.strike).toHaveBeenCalledOnce();
});
