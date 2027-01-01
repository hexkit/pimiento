import { beforeAll, describe, expect, it } from 'vitest';

import { type MoneyAmount } from '../models/MoneyAmount.js';
import { scaleAmountValue } from './scaleAmountValue.js';

describe(scaleAmountValue, () => {
  describe.each<[string, MoneyAmount, number, bigint]>([
    ['the decimals of the amount', { decimals: 2, value: 1050n }, 2, 1050n],
    ['more decimals', { decimals: 2, value: 1050n }, 4, 105000n],
  ])(
    'having %s',
    (
      _: string,
      amountFixture: MoneyAmount,
      decimalsFixture: number,
      expected: bigint,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = scaleAmountValue(amountFixture, decimalsFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
