import { beforeAll, describe, expect, it } from 'vitest';

import { isValidCartItemQuantity } from './isValidCartItemQuantity.js';

describe(isValidCartItemQuantity, () => {
  describe.each<[string, number, boolean]>([
    ['zero', 0, false],
    ['one', 1, true],
    ['the maximum', 999, true],
    ['more than the maximum', 1000, false],
    ['a fraction', 1.5, false],
  ])('having %s', (_: string, valueFixture: number, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidCartItemQuantity(valueFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
