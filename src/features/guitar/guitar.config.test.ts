import { expect, it } from 'vitest';
import { BRIDGE_Y, NUT_Y, crossedStrings, stringPath, stringsLowToHigh } from './guitar.config';

const MIDDLE_Y = (NUT_Y + BRIDGE_Y) / 2;
const CLEAR_OF_THE_STRINGS = 50;
const stringMiddles = stringsLowToHigh.map((string) => curveMiddleX(stringPath(string)));
const LEFT_OF_ALL_STRINGS = Math.min(...stringMiddles) - CLEAR_OF_THE_STRINGS;
const RIGHT_OF_ALL_STRINGS = Math.max(...stringMiddles) + CLEAR_OF_THE_STRINGS;
const everyStringIndex = stringsLowToHigh.map((_, index) => index);

function curveMiddleX(path: string): number {
  const [startX = NaN, , controlX = NaN, , endX = NaN] = (path.match(/-?\d+(\.\d+)?/g) ?? []).map(
    Number,
  );
  return (startX + 2 * controlX + endX) / 4;
}

it('moves the middle of the string by exactly the bend', () => {
  const bend = 10;
  stringsLowToHigh.forEach((string) => {
    const restingMiddleX = curveMiddleX(stringPath(string));
    expect(curveMiddleX(stringPath(string, bend)) - restingMiddleX).toBeCloseTo(bend);
  });
});

it('finds every string a swipe crosses, in either direction', () => {
  expect(
    crossedStrings(
      { x: RIGHT_OF_ALL_STRINGS, y: MIDDLE_Y },
      { x: LEFT_OF_ALL_STRINGS, y: MIDDLE_Y },
    ),
  ).toEqual(everyStringIndex);
  expect(
    crossedStrings(
      { x: LEFT_OF_ALL_STRINGS, y: MIDDLE_Y },
      { x: RIGHT_OF_ALL_STRINGS, y: MIDDLE_Y },
    ),
  ).toEqual(everyStringIndex);
});

it('finds nothing above the nut or below the bridge', () => {
  expect(
    crossedStrings(
      { x: LEFT_OF_ALL_STRINGS, y: NUT_Y - 1 },
      { x: RIGHT_OF_ALL_STRINGS, y: NUT_Y - 1 },
    ),
  ).toEqual([]);
  expect(
    crossedStrings(
      { x: LEFT_OF_ALL_STRINGS, y: BRIDGE_Y + 1 },
      { x: RIGHT_OF_ALL_STRINGS, y: BRIDGE_Y + 1 },
    ),
  ).toEqual([]);
});
