import { beforeAll, describe, expect, it } from 'vitest';

import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.ts';
import { findLowestPrice } from './findLowestPrice.ts';

describe(findLowestPrice, () => {
  describe.each<
    [
      string,
      Parameters<typeof findLowestPrice>,
      ReturnType<typeof findLowestPrice>,
    ]
  >([
    [
      'several variants with a price in the currency',
      [PublishedProductFixtures.anyVariants, 'eur'],
      { currencyCode: 'eur', decimals: 2, value: 1500 },
    ],
    [
      'one variant with a price in the currency',
      [[PublishedProductFixtures.redMediumVariant], 'usd'],
      { currencyCode: 'usd', decimals: 2, value: 2150 },
    ],
    [
      'variants without a price in the currency',
      [PublishedProductFixtures.anyVariants, 'gbp'],
      undefined,
    ],
    ['no variants', [[], 'eur'], undefined],
  ])(
    'having %s',
    (
      _: string,
      argumentsFixture: Parameters<typeof findLowestPrice>,
      expectedResult: ReturnType<typeof findLowestPrice>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findLowestPrice(...argumentsFixture);
        });

        it('should return the lowest price in the currency, or else undefined', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});
