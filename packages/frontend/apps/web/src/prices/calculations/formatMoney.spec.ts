import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductVariantPrice } from '@pimiento/backend-http';

import { formatMoney } from './formatMoney.ts';

describe(formatMoney, () => {
  describe.each<[string, ProductVariantPrice, string]>([
    ['euros', { currencyCode: 'eur', decimals: 2, value: 1050 }, '€10.50'],
    [
      'an amount without decimals',
      { currencyCode: 'eur', decimals: 0, value: 10 },
      '€10.00',
    ],
    [
      'an amount with 3 decimals',
      { currencyCode: 'eur', decimals: 3, value: 1055 },
      '€1.055',
    ],
    [
      'a currency without an ISO 4217 code',
      { currencyCode: 'points', decimals: 0, value: 10 },
      '10 POINTS',
    ],
  ])(
    'having %s',
    (_: string, priceFixture: ProductVariantPrice, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = formatMoney(priceFixture);
        });

        it('should return the amount with its currency', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
