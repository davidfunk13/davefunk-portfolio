import { KNOB_MAX } from '@/features/amp/amp.config';
import { clamp } from '@/lib/number';

const KNOB_STEPS_PER_UNIT = 10;

export const toKnobValue = (requested: number): number =>
  Math.round(clamp(requested, 0, KNOB_MAX) * KNOB_STEPS_PER_UNIT) / KNOB_STEPS_PER_UNIT;
