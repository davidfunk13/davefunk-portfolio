import { expect, it } from 'vitest';
import { distance } from './geometry';
import { createRope, ropeLength, settleRope, type Rope, type RopeForces } from './rope';

const LENGTH = 300;
const SEGMENT = 15;
const FLOOR_Y = 500;
const UNTIL_STILL = { movement: 0.01, forSteps: 30, mostSteps: 3000 };
const hook = { x: 100, y: 0 };

const forces = (pins: RopeForces['pins']): RopeForces => ({
  gravity: 0.6,
  drag: 0.98,
  floorY: FLOOR_Y,
  floorGrip: 0.5,
  stiffness: 0.3,
  walls: { left: -1000, right: 1000 },
  pins,
});

const lengthOf = ({ points }: Rope): number =>
  points
    .slice(1)
    .reduce((total, point, index) => total + distance(points[index] ?? point, point), 0);

it('hangs straight down from its hook without stretching', () => {
  const rope = createRope(hook, { x: 300, y: 0 }, LENGTH, SEGMENT);
  settleRope(rope, forces(new Map([[0, hook]])), UNTIL_STILL);

  const end = rope.points.at(-1) ?? hook;
  expect(lengthOf(rope) / ropeLength(rope)).toBeCloseTo(1, 1);
  expect(end.x).toBeCloseTo(hook.x, 0);
  expect((end.y - hook.y) / LENGTH).toBeCloseTo(1, 1);
});

it('comes to rest on the floor once it is let go', () => {
  const rope = createRope(hook, { x: 300, y: 0 }, LENGTH, SEGMENT);
  const falling = forces(new Map());
  settleRope(rope, falling, UNTIL_STILL);

  expect(Math.max(...rope.points.map(({ y }) => y))).toBeCloseTo(FLOOR_Y);
  expect(rope.points.at(-1)?.y).toBeCloseTo(FLOOR_Y);
});
