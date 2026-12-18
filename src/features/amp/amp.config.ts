import { palette } from '@/config/design';
import { hexToRgb } from '@/lib/color';

export const KNOB_MAX = 10;

export const initialLevels = {
  gain: 6,
  bass: 5,
  middle: 5,
  treble: 6,
  presence: 5,
  master: 7,
};

export type KnobLevels = typeof initialLevels;
export type KnobId = keyof KnobLevels;
export type SwitchName = 'power' | 'standby';

type Knob = {
  id: KnobId;
  label: string;
};

export const knobs: readonly Knob[] = [
  { id: 'gain', label: 'Gain' },
  { id: 'bass', label: 'Bass' },
  { id: 'middle', label: 'Middle' },
  { id: 'treble', label: 'Treble' },
  { id: 'presence', label: 'Presence' },
  { id: 'master', label: 'Master' },
];

export const channels = [
  { id: 'clean', label: 'Clean', glowRgb: [240, 205, 150], sparkDrive: 0.25, selectBurst: 1 },
  {
    id: 'crunch',
    label: 'Crunch',
    glowRgb: hexToRgb(palette.accent),
    sparkDrive: 0.7,
    selectBurst: 4,
  },
  { id: 'higain', label: 'Hi-gain', glowRgb: [240, 96, 44], sparkDrive: 1.5, selectBurst: 10 },
] as const;

export type Channel = (typeof channels)[number];
type ChannelId = Channel['id'];

export const initialChannel: ChannelId = 'crunch';

export function getChannel(id: string | undefined): Channel {
  const channel = channels.find((candidate) => candidate.id === id);
  if (!channel) throw new Error(`Unknown amp channel: ${id}`);
  return channel;
}

export function getKnob(id: string | undefined): Knob {
  const knob = knobs.find((candidate) => candidate.id === id);
  if (!knob) throw new Error(`Unknown amp knob: ${id}`);
  return knob;
}
