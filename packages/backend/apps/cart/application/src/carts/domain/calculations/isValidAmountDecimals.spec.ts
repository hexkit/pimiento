import { beforeAll, describe, expect, it } from 'vitest';

import { isValidAmountDecimals } from './isValidAmountDecimals.js';

describe(isValidAmountDecimals, () => {
  describe.each<[string, number, boolean]>([
    ['zero', 0, true],
    ['the maximum', 20, true],
    ['more than the maximum', 21, false],
    ['a negative number', -1, false],
    ['a fraction', 0.5, false],
  ])('having %s', (_: string, valueFixture: number, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidAmountDecimals(valueFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
