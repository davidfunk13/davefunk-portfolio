import { between, distance, type Point } from '@/lib/geometry';
import { clamp } from '@/lib/number';

export type Rope = {
  points: Point[];
  previous: Point[];
  segmentLength: number;
};

export type Walls = {
  left: number;
  right: number;
};

export type Calm = {
  movement: number;
  forSteps: number;
  mostSteps: number;
};

export type RopeForces = {
  gravity: number;
  drag: number;
  floorY: number;
  floorGrip: number;
  stiffness: number;
  walls: Walls;
  pins: ReadonlyMap<number, Point>;
};

const CONSTRAINT_PASSES = 10;
const WHIP_FALLOFF = 2;
const BEND_SPANS = [2, 4] as const;

export function createRope(from: Point, to: Point, length: number, segmentLength: number): Rope {
  const segments = Math.max(1, Math.round(length / segmentLength));
  const points = Array.from({ length: segments + 1 }, (_, index) =>
    between(from, to, index / segments),
  );
  return { points, previous: [...points], segmentLength: length / segments };
}

export function stepRope(rope: Rope, forces: RopeForces): number {
  const before = rope.points;
  rope.points = before.map((point, index) => carryOn(point, rope.previous[index] ?? point, forces));
  rope.previous = before;

  for (let pass = 0; pass < CONSTRAINT_PASSES; pass++) {
    holdLength(rope);
    BEND_SPANS.forEach((span) => resistFolding(rope, span, forces.stiffness));
    rope.points = rope.points.map((point, index) =>
      keepInside(point, before[index] ?? point, forces),
    );
    forces.pins.forEach((pin, index) => {
      rope.points[index] = pin;
    });
  }

  return Math.max(...rope.points.map((point, index) => distance(point, before[index] ?? point)));
}

export function settleRope(rope: Rope, forces: RopeForces, calm: Calm): void {
  let calmSteps = 0;
  for (let step = 0; step < calm.mostSteps && calmSteps < calm.forSteps; step++) {
    calmSteps = stepRope(rope, forces) < calm.movement ? calmSteps + 1 : 0;
  }
  rope.previous = [...rope.points];
}

export const ropeLength = ({ points, segmentLength }: Rope): number =>
  segmentLength * (points.length - 1);

export function whipRope(rope: Rope, push: Point): void {
  const end = rope.points.length - 1 || 1;
  rope.previous = rope.points.map(({ x, y }, index) => {
    const share = (index / end) ** WHIP_FALLOFF;
    return { x: x - push.x * share, y: y - push.y * share };
  });
}

const carryOn = (point: Point, before: Point, { gravity, drag }: RopeForces): Point => ({
  x: point.x + (point.x - before.x) * drag,
  y: point.y + (point.y - before.y) * drag + gravity,
});

function holdLength({ points, segmentLength }: Rope): void {
  for (let index = 1; index < points.length; index++) {
    const gap = gapBetween(points, index - 1, index);
    shiftApart(points, index - 1, index, (gap - segmentLength) / gap / 2);
  }
}

function resistFolding({ points, segmentLength }: Rope, span: number, stiffness: number): void {
  const reach = segmentLength * span;
  for (let index = span; index < points.length; index++) {
    const gap = gapBetween(points, index - span, index);
    if (gap < reach) shiftApart(points, index - span, index, ((gap - reach) / gap / 2) * stiffness);
  }
}

function gapBetween(points: readonly Point[], startIndex: number, endIndex: number): number {
  const start = points[startIndex];
  const end = points[endIndex];
  return (start && end && distance(start, end)) || 1;
}

function shiftApart(points: Point[], startIndex: number, endIndex: number, slip: number): void {
  const start = points[startIndex];
  const end = points[endIndex];
  if (!start || !end) return;

  const shift = { x: (end.x - start.x) * slip, y: (end.y - start.y) * slip };
  points[startIndex] = { x: start.x + shift.x, y: start.y + shift.y };
  points[endIndex] = { x: end.x - shift.x, y: end.y - shift.y };
}

function keepInside(point: Point, before: Point, forces: RopeForces): Point {
  const { floorY, floorGrip, walls } = forces;
  const x = clamp(point.x, walls.left, walls.right);
  if (point.y < floorY) return { x, y: point.y };
  return { x: clamp(x + (before.x - x) * floorGrip, walls.left, walls.right), y: floorY };
}
