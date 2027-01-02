import { beforeAll, describe, expect, it } from 'vitest';

import { isLowerPrice } from './isLowerPrice.ts';

describe(isLowerPrice, () => {
  describe.each<
    [string, Parameters<typeof isLowerPrice>, ReturnType<typeof isLowerPrice>]
  >([
    [
      'a lower price',
      [
        { currencyCode: 'eur', decimals: 2, value: 1500 },
        { currencyCode: 'eur', decimals: 2, value: 1999 },
      ],
      true,
    ],
    [
      'a higher price',
      [
        { currencyCode: 'eur', decimals: 2, value: 1999 },
        { currencyCode: 'eur', decimals: 2, value: 1500 },
      ],
      false,
    ],
    [
      'the same price with other decimals',
      [
        { currencyCode: 'eur', decimals: 0, value: 15 },
        { currencyCode: 'eur', decimals: 2, value: 1500 },
      ],
      false,
    ],
    [
      'a lower price with fewer decimals',
      [
        { currencyCode: 'eur', decimals: 0, value: 15 },
        { currencyCode: 'eur', decimals: 2, value: 1501 },
      ],
      true,
    ],
    [
      'a lower price by less than a floating point number can tell',
      [
        { currencyCode: 'eur', decimals: 8, value: 9007199254740990 },
        { currencyCode: 'eur', decimals: 8, value: 9007199254740991 },
      ],
      true,
    ],
  ])(
    'having %s',
    (
      _: string,
      argumentsFixture: Parameters<typeof isLowerPrice>,
      expectedResult: ReturnType<typeof isLowerPrice>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isLowerPrice(...argumentsFixture);
        });

        it('should return the expected result', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});
