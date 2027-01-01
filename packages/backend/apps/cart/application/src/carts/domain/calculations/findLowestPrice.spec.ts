import { beforeAll, describe, expect, it } from 'vitest';

import { type Price } from '../../../prices/domain/models/Price.js';
import { type MoneyAmount } from '../models/MoneyAmount.js';
import { findLowestPrice } from './findLowestPrice.js';

describe(findLowestPrice, () => {
  describe.each<[string, Price[], MoneyAmount | null]>([
    ['no prices', [], null],
    [
      'a price in another currency',
      [
        {
          currencyCode: 'usd',
          decimals: 2,
          priceSetId: 'price-set',
          value: 1050n,
        },
      ],
      null,
    ],
    [
      'several prices in the currency',
      [
        {
          currencyCode: 'eur',
          decimals: 2,
          priceSetId: 'price-set',
          value: 1200n,
        },
        {
          currencyCode: 'eur',
          decimals: 1,
          priceSetId: 'price-set',
          value: 90n,
        },
        {
          currencyCode: 'usd',
          decimals: 2,
          priceSetId: 'price-set',
          value: 1n,
        },
        {
          currencyCode: 'eur',
          decimals: 2,
          priceSetId: 'price-set',
          value: 1000n,
        },
      ],
      { decimals: 1, value: 90n },
    ],
  ])(
    'having %s',
    (_: string, pricesFixture: Price[], expected: MoneyAmount | null) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findLowestPrice(pricesFixture, 'eur');
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
