import type { Point } from '@/lib/geometry';
import { clamp } from '@/lib/number';

export const NUT_Y = 580;
export const BRIDGE_Y = 2690;
export const FRETBOARD_END_Y = 2174;
export const FRET_COUNT = 24;
export const INLAY_FRETS = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24] as const;
export const STRING_SHADE_COLOR = '#8f8a80';
export const MAX_BEND = 22;

const SCALE_LENGTH = BRIDGE_Y - NUT_Y;
const SEMITONES_PER_OCTAVE = 12;
const DRAG_DISTANCE_PER_BEND = 3;
const RING_DECAY_MS = 420;
const RING_RADIANS_PER_MS = 0.09;
const SILENT_BELOW_BEND = 0.4;

type GuitarString = {
  nutX: number;
  bridgeX: number;
  tunerPost: readonly [x: number, y: number];
  fineTunerY: number;
  gauge: number;
};

export const stringsLowToHigh: readonly GuitarString[] = [
  { nutX: 542, bridgeX: 509, tunerPost: [524, 416], fineTunerY: 2825, gauge: 6 },
  { nutX: 562, bridgeX: 542, tunerPost: [540, 316], fineTunerY: 2823, gauge: 5.2 },
  { nutX: 583, bridgeX: 576, tunerPost: [557, 217], fineTunerY: 2818, gauge: 4.5 },
  { nutX: 604, bridgeX: 611, tunerPost: [624, 203], fineTunerY: 2825, gauge: 4 },
  { nutX: 625, bridgeX: 646, tunerPost: [641, 304], fineTunerY: 2820, gauge: 3.5 },
  { nutX: 645, bridgeX: 680, tunerPost: [659, 400], fineTunerY: 2815, gauge: 3 },
];

export const fretY = (fret: number): number =>
  NUT_Y + SCALE_LENGTH * (1 - 2 ** (-fret / SEMITONES_PER_OCTAVE));

const stringX = ({ nutX, bridgeX }: GuitarString, y: number): number =>
  nutX + ((y - NUT_Y) / SCALE_LENGTH) * (bridgeX - nutX);

export function stringPath({ nutX, bridgeX }: GuitarString, bendAtMiddle = 0): string {
  const controlX = (nutX + bridgeX) / 2 + bendAtMiddle * 2;
  return `M${nutX} ${NUT_Y}Q${controlX.toFixed(1)} ${(NUT_Y + BRIDGE_Y) / 2} ${bridgeX} ${BRIDGE_Y}`;
}

export function crossedStrings(from: Point, to: Point): number[] {
  if (to.y < NUT_Y || to.y > BRIDGE_Y) return [];
  return stringsLowToHigh.flatMap((string, index) => {
    const x = stringX(string, to.y);
    return from.x < x !== to.x < x ? [index] : [];
  });
}

export const pluckBend = (from: Point, to: Point): number =>
  clamp((to.x - from.x) / DRAG_DISTANCE_PER_BEND, -MAX_BEND, MAX_BEND);

const ringStrength = (bend: number, elapsedMs: number): number =>
  bend * Math.exp(-Math.max(0, elapsedMs) / RING_DECAY_MS);

export const hasRungOut = (bend: number, elapsedMs: number): boolean =>
  Math.abs(ringStrength(bend, elapsedMs)) < SILENT_BELOW_BEND;

export const ringingBend = (bend: number, elapsedMs: number): number =>
  hasRungOut(bend, elapsedMs)
    ? 0
    : ringStrength(bend, elapsedMs) * Math.cos(Math.max(0, elapsedMs) * RING_RADIANS_PER_MS);
