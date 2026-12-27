import { beforeAll, describe, expect, it } from 'vitest';

import { isValidTaxRuleRank } from './isValidTaxRuleRank.js';

describe(isValidTaxRuleRank, () => {
  describe.each<[number, boolean]>([
    [0, true],
    [10, true],
    [-1, false],
    [1.5, false],
  ])('having %s', (rankFixture: number, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidTaxRuleRank(rankFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
