export const wrapIndex = (index: number, step: number, count: number): number =>
  (((index + step) % count) + count) % count;
