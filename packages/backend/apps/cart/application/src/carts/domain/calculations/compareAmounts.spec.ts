import { beforeAll, describe, expect, it } from 'vitest';

import { type MoneyAmount } from '../models/MoneyAmount.js';
import { compareAmounts } from './compareAmounts.js';

describe(compareAmounts, () => {
  describe.each<[string, MoneyAmount, MoneyAmount, number]>([
    [
      'the same amount with other decimals',
      { decimals: 1, value: 105n },
      { decimals: 2, value: 1050n },
      0,
    ],
    [
      'a lower amount',
      { decimals: 2, value: 1049n },
      { decimals: 1, value: 105n },
      -1,
    ],
    [
      'a higher amount',
      { decimals: 2, value: 1051n },
      { decimals: 1, value: 105n },
      1,
    ],
  ])(
    'having %s',
    (
      _: string,
      amountFixture: MoneyAmount,
      otherAmountFixture: MoneyAmount,
      expected: number,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = compareAmounts(amountFixture, otherAmountFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
