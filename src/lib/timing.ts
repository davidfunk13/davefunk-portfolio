export const stagger = (
  count: number,
  gap: number,
  run: (index: number) => void,
  delay = 0,
): number[] =>
  Array.from({ length: count }, (_, index) =>
    window.setTimeout(() => run(index), delay + index * gap),
  );

export function cancelTimers(timers: readonly number[]): void {
  timers.forEach((timer) => window.clearTimeout(timer));
}
