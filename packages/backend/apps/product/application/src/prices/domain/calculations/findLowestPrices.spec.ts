import { beforeAll, describe, expect, it } from 'vitest';

import { type LowestPrice } from '../models/LowestPrice.js';
import { findLowestPrices } from './findLowestPrices.js';

describe(findLowestPrices, () => {
  describe.each<[string, readonly LowestPrice[], readonly LowestPrice[]]>([
    ['no prices', [], []],
    [
      'several prices in two currencies',
      [
        { currencyCode: 'usd', decimals: 2, value: 1500n },
        { currencyCode: 'eur', decimals: 2, value: 1200n },
        { currencyCode: 'eur', decimals: 2, value: 900n },
        { currencyCode: 'eur', decimals: 2, value: 1000n },
      ],
      [
        { currencyCode: 'eur', decimals: 2, value: 900n },
        { currencyCode: 'usd', decimals: 2, value: 1500n },
      ],
    ],
  ])(
    'having %s',
    (
      _: string,
      pricesFixture: readonly LowestPrice[],
      expected: readonly LowestPrice[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findLowestPrices(pricesFixture);
        });

        it('should return the lowest price of each currency', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
