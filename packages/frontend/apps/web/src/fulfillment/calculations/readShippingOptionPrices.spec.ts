import { beforeAll, describe, expect, it } from 'vitest';

import { type ShippingOptionPrice } from '@pimiento/backend-http';

import { readShippingOptionPrices } from './readShippingOptionPrices.ts';

function buildFormData(prices: [string, string][]): FormData {
  const formData: FormData = new FormData();

  for (const [currencyCode, amount] of prices) {
    formData.append('priceCurrencyCode', currencyCode);
    formData.append('priceAmount', amount);
  }

  return formData;
}

describe(readShippingOptionPrices, () => {
  describe.each<
    [string, [string, string][], ShippingOptionPrice[] | undefined]
  >([
    ['no prices', [], []],
    [
      'several prices',
      [
        ['usd', '10.50'],
        ['jpy', '1500'],
      ],
      [
        { currencyCode: 'usd', decimals: 2, value: 1050 },
        { currencyCode: 'jpy', decimals: 0, value: 1500 },
      ],
    ],
    [
      'a price with an invalid amount',
      [
        ['usd', '10.50'],
        ['jpy', 'a lot'],
      ],
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: [string, string][],
      expected: ShippingOptionPrice[] | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readShippingOptionPrices(buildFormData(inputFixture));
        });

        it('should return the prices', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );

  describe('having a currency without an amount', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        const formData: FormData = new FormData();

        formData.append('priceCurrencyCode', 'usd');

        result = readShippingOptionPrices(formData);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });
});
