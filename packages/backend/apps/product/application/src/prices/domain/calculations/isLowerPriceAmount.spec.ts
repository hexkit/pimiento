import { beforeAll, describe, expect, it } from 'vitest';

import { type PriceAmount } from '../models/PriceAmount.js';
import { isLowerPriceAmount } from './isLowerPriceAmount.js';

describe(isLowerPriceAmount, () => {
  describe.each<[string, PriceAmount, PriceAmount, boolean]>([
    [
      'a lower amount',
      { decimals: 2, value: 999n },
      { decimals: 2, value: 1000n },
      true,
    ],
    [
      'a higher amount',
      { decimals: 2, value: 1001n },
      { decimals: 2, value: 1000n },
      false,
    ],
    [
      'the same amount with other decimals',
      { decimals: 1, value: 100n },
      { decimals: 2, value: 1000n },
      false,
    ],
    [
      'a lower amount with a higher value and more decimals',
      { decimals: 3, value: 9999n },
      { decimals: 2, value: 1000n },
      true,
    ],
  ])(
    'having %s',
    (
      _: string,
      amountFixture: PriceAmount,
      otherAmountFixture: PriceAmount,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isLowerPriceAmount(amountFixture, otherAmountFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
