import type { Proficiency, SkillGroup } from '@/data/skills';
import { hexToRgb, type Rgb } from '@/lib/color';

type FinishColors = {
  plate: string;
  print: string;
  glow: string;
  accent?: string;
  cap?: string;
  pointer?: string;
};

const LED = { red: '#ff4a26', green: '#35e07f', amber: '#ffb02e', yellow: '#ffd23e' } as const;
const SURGE_GLOW = '#ff963c';

export const finishes = {
  gold: { plate: '#c9a24a', print: '#17130a', glow: LED.red },
  charcoal: { plate: '#2d2f33', print: '#f1eee6', glow: LED.red, accent: '#ff6a55' },
  blue: { plate: '#1f5fae', print: '#f4f6fa', glow: LED.yellow, cap: '#c9c9c4', pointer: '#111' },
  black: { plate: '#151517', print: '#e9e6dd', glow: LED.green, accent: '#5db4ff' },
  cream: { plate: '#e2dccb', print: 'var(--color-ink)', glow: LED.red, accent: '#a82015' },
} as const satisfies Record<string, FinishColors>;

export type Finish = keyof typeof finishes;

export const finishByEffect: Record<SkillGroup['effect'], Finish> = {
  Distortion: 'charcoal',
  Compressor: 'blue',
  Reverb: 'black',
  'Noise gate': 'cream',
};

export const lampByLevel: Record<Proficiency, string> = {
  fluent: LED.green,
  familiar: LED.amber,
  learning: LED.amber,
};

export const rackColors = {
  'led-red': LED.red,
  'led-green': LED.green,
  'led-yellow': LED.yellow,
  surge: SURGE_GLOW,
} as const;

export const restingTurns = [62, 18, 96, 44, 118] as const;
export const knobTickCount = 10;

export const surgeGlowRgb: Rgb = hexToRgb(SURGE_GLOW);
