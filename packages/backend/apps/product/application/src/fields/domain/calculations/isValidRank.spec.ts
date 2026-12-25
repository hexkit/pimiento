import { beforeAll, describe, expect, it } from 'vitest';

import { isValidRank } from './isValidRank.js';

describe(isValidRank, () => {
  describe.each<[string, number, boolean]>([
    ['zero', 0, true],
    ['the maximum', 2_147_483_647, true],
    ['a number above the maximum', 2_147_483_648, false],
    ['a negative number', -1, false],
    ['a decimal number', 1.5, false],
  ])('having %s', (_: string, rankFixture: number, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidRank(rankFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
