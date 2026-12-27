import { beforeAll, describe, expect, it } from 'vitest';

import { type Decimal } from '../models/Decimal.js';
import { isValidDecimal } from './isValidDecimal.js';

describe(isValidDecimal, () => {
  describe.each<[string, Decimal, boolean]>([
    ['zero', { decimals: 0, value: 0n }, true],
    ['eight decimals', { decimals: 8, value: 1n }, true],
    ['nine decimals', { decimals: 9, value: 1n }, false],
    ['negative decimals', { decimals: -1, value: 1n }, false],
    ['a negative value', { decimals: 2, value: -1n }, false],
  ])('having %s', (_: string, decimalFixture: Decimal, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidDecimal(decimalFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
