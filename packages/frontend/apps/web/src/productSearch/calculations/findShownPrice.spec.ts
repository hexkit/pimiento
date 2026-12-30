import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductVariantPrice } from '@pimiento/backend-http';

import { SearchFixtures } from '../fixtures/SearchFixtures.ts';
import { findShownPrice } from './findShownPrice.ts';

describe(findShownPrice, () => {
  describe.each<
    [string, ProductVariantPrice[], string, ProductVariantPrice | undefined]
  >([
    ['no prices', [], 'eur', undefined],
    [
      'a price in the currency',
      SearchFixtures.anyProduct.prices,
      'usd',
      { currencyCode: 'usd', decimals: 2, value: 2150 },
    ],
    [
      'prices in other currencies',
      SearchFixtures.anyProduct.prices,
      'gbp',
      { currencyCode: 'eur', decimals: 2, value: 1999 },
    ],
  ])(
    'having %s',
    (
      _: string,
      pricesFixture: ProductVariantPrice[],
      currencyCodeFixture: string,
      expected: ProductVariantPrice | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findShownPrice(pricesFixture, currencyCodeFixture);
        });

        it('should return the price to show', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
