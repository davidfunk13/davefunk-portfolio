export const clamp = (value: number, min: number, max: number): number =>
  Number.isNaN(value) ? min : Math.min(max, Math.max(min, value));

export const twoDigits = (value: number): string => String(value).padStart(2, '0');

export const randomBetween = (min: number, max: number): number =>
  min + Math.random() * (max - min);

export const randomItem = <T>(items: readonly T[]): T | undefined =>
  items[Math.floor(Math.random() * items.length)];
