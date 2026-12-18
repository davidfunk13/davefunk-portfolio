import { expect, it } from 'vitest';
import { KNOB_MAX } from '@/features/amp/amp.config';
import { toKnobValue } from './knob-value';

it('keeps a knob between 0 and its maximum, in tenths', () => {
  expect(toKnobValue(-3)).toBe(0);
  expect(toKnobValue(KNOB_MAX + 40)).toBe(KNOB_MAX);
  expect(toKnobValue(6.26)).toBe(6.3);
});
