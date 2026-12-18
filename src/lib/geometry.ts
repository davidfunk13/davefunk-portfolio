export type Point = {
  x: number;
  y: number;
};

export type Size = {
  width: number;
  height: number;
};

export type Box = Point & Size;

export const ORIGIN: Point = { x: 0, y: 0 };

export const relativeTo = (origin: Point, point: Point): Point => ({
  x: point.x - origin.x,
  y: point.y - origin.y,
});

export const between = (start: Point, end: Point, share: number): Point => ({
  x: start.x + (end.x - start.x) * share,
  y: start.y + (end.y - start.y) * share,
});

export const centerOf = ({ x, y, width, height }: Box): Point => ({
  x: x + width / 2,
  y: y + height / 2,
});

export const distance = (a: Point, b: Point): number => Math.hypot(b.x - a.x, b.y - a.y);

export function withinReach(origin: Point, point: Point, reach: number): Point {
  const stretch = distance(origin, point) / reach;
  if (stretch <= 1) return point;
  return {
    x: origin.x + (point.x - origin.x) / stretch,
    y: origin.y + (point.y - origin.y) / stretch,
  };
}

export const byDistance = (target: Point, points: readonly Point[]): Point[] =>
  points.toSorted((a, b) => distance(target, a) - distance(target, b));

export function fitPoints(points: readonly Point[], viewBox: Size, box: Box): Point[] {
  const scale = Math.min(box.width / viewBox.width, box.height / viewBox.height);
  const left = box.x + (box.width - viewBox.width * scale) / 2;
  const top = box.y + (box.height - viewBox.height * scale) / 2;
  return points.map(({ x, y }) => ({ x: left + x * scale, y: top + y * scale }));
}
