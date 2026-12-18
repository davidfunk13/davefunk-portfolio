import { distance, type Point } from '@/lib/geometry';
import { randomBetween } from '@/lib/number';

const SUBDIVISIONS = 6;
const DISPLACEMENT_FALLOFF_PER_ROUND = 0.54;

export function createBolt(from: Point, to: Point, roughness: number): Point[] {
  let points = [from, to];
  let offset = distance(from, to) * roughness;

  for (let round = 0; round < SUBDIVISIONS; round++, offset *= DISPLACEMENT_FALLOFF_PER_ROUND) {
    points = points.flatMap((start, index) => {
      const end = points[index + 1];
      return end ? [start, displacedMidpoint(start, end, offset)] : [start];
    });
  }
  return points;
}

function displacedMidpoint(start: Point, end: Point, offset: number): Point {
  const length = distance(start, end) || 1;
  const shift = randomBetween(-0.5, 0.5) * offset;
  return {
    x: (start.x + end.x) / 2 - ((end.y - start.y) / length) * shift,
    y: (start.y + end.y) / 2 + ((end.x - start.x) / length) * shift,
  };
}
