import { KNOB_MAX, type Channel, type KnobLevels } from '@/features/amp/amp.config';

export type AmpMode = 'off' | 'standby' | 'on';

export function getMode(power: boolean, ready: boolean): AmpMode {
  if (!power) return 'off';
  return ready ? 'on' : 'standby';
}

export const getDrive = (gain: number, channel: Channel): number =>
  (gain / KNOB_MAX) * channel.sparkDrive;

export function getLighting(levels: KnobLevels): Record<string, string> {
  return {
    'amp-level': String(levels.master / KNOB_MAX),
    'amp-spread': String((levels.bass + levels.middle) / (2 * KNOB_MAX)),
    'amp-presence': String(levels.presence / KNOB_MAX),
  };
}
