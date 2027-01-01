import { beforeAll, describe, expect, it } from 'vitest';

import { type Price } from '../../../prices/domain/models/Price.js';
import { type MoneyAmount } from '../models/MoneyAmount.js';
import { findRoundedPrice } from './findRoundedPrice.js';

describe(findRoundedPrice, () => {
  describe.each<[string, Price[], MoneyAmount | null]>([
    ['no price in the currency', [], null],
    [
      'a price with more decimals than the currency',
      [
        {
          currencyCode: 'eur',
          decimals: 3,
          priceSetId: 'price-set',
          value: 4955n,
        },
      ],
      { decimals: 2, value: 496n },
    ],
  ])(
    'having %s',
    (_: string, pricesFixture: Price[], expected: MoneyAmount | null) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findRoundedPrice(pricesFixture, {
            code: 'eur',
            decimalDigits: 2,
          });
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
