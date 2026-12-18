export type Rgb = readonly [red: number, green: number, blue: number];

const CHANNEL_BITS = 8;
const CHANNEL_MAX = 255;

export function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return [
    (value >> (2 * CHANNEL_BITS)) & CHANNEL_MAX,
    (value >> CHANNEL_BITS) & CHANNEL_MAX,
    value & CHANNEL_MAX,
  ];
}
