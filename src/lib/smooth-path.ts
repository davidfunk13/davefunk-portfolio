type Coordinates = readonly [x: number, y: number];

const TENSION = 6;

const format = (values: readonly number[]): string =>
  values.map((value) => Number(value.toFixed(1))).join(' ');

export function smoothClosedPath(points: readonly Coordinates[]): string {
  const [first] = points;
  if (!first) return '';
  const at = (index: number): Coordinates => points.at(index % points.length) ?? first;

  const curves = points.map((start, index) => {
    const before = at(index - 1);
    const end = at(index + 1);
    const after = at(index + 2);
    const controls = [
      start[0] + (end[0] - before[0]) / TENSION,
      start[1] + (end[1] - before[1]) / TENSION,
      end[0] - (after[0] - start[0]) / TENSION,
      end[1] - (after[1] - start[1]) / TENSION,
    ];
    return `C${format(controls)} ${format(end)}`;
  });
  return `M${format(first)}${curves.join('')}Z`;
}
