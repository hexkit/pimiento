import { beforeAll, describe, expect, it } from 'vitest';

import { type ShippingOptionPrice } from '@pimiento/backend-http';

import { formatPriceAmount } from './formatPriceAmount.ts';

describe(formatPriceAmount, () => {
  describe.each<
    [string, Pick<ShippingOptionPrice, 'decimals' | 'value'>, string]
  >([
    ['no decimals', { decimals: 0, value: 10 }, '10'],
    ['decimals', { decimals: 2, value: 1050 }, '10.50'],
    ['a value shorter than its decimals', { decimals: 3, value: 5 }, '0.005'],
    ['a zero value', { decimals: 2, value: 0 }, '0.00'],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: Pick<ShippingOptionPrice, 'decimals' | 'value'>,
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = formatPriceAmount(inputFixture);
        });

        it('should return the amount', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
