import { expect, it } from 'vitest';
import { wrapIndex } from './wrap-index';

it('wraps past either end of the list', () => {
  expect(wrapIndex(2, 1, 3)).toBe(0);
  expect(wrapIndex(0, -1, 3)).toBe(2);
});
