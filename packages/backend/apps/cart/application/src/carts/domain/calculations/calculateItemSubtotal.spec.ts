import { beforeAll, describe, expect, it } from 'vitest';

import { type Currency } from '../../../prices/domain/models/Currency.js';
import { type MoneyAmount } from '../models/MoneyAmount.js';
import { calculateItemSubtotal } from './calculateItemSubtotal.js';

describe(calculateItemSubtotal, () => {
  describe.each<
    [string, MoneyAmount | null, Currency | null, MoneyAmount | null]
  >([
    ['no unit price', null, { code: 'eur', decimalDigits: 2 }, null],
    ['no currency', { decimals: 3, value: 1459n }, null, null],
    [
      'a unit price with more decimals than the currency',
      { decimals: 3, value: 1459n },
      { code: 'eur', decimalDigits: 2 },
      { decimals: 2, value: 438n },
    ],
  ])(
    'having %s',
    (
      _: string,
      unitPriceFixture: MoneyAmount | null,
      currencyFixture: Currency | null,
      expected: MoneyAmount | null,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = calculateItemSubtotal(unitPriceFixture, 3, currencyFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
