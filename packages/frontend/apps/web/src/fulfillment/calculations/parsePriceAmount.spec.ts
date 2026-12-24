import { beforeAll, describe, expect, it } from 'vitest';

import { type ShippingOptionPrice } from '@pimiento/backend-http';

import { parsePriceAmount } from './parsePriceAmount.ts';

describe(parsePriceAmount, () => {
  describe.each<
    [
      string,
      string,
      Pick<ShippingOptionPrice, 'decimals' | 'value'> | undefined,
    ]
  >([
    ['a whole amount', '10', { decimals: 0, value: 10 }],
    ['an amount with decimals', '10.50', { decimals: 2, value: 1050 }],
    ['an amount below one', '0.05', { decimals: 2, value: 5 }],
    ['a zero amount', '0', { decimals: 0, value: 0 }],
    [
      'an amount that is inexact in binary',
      '1.15',
      { decimals: 2, value: 115 },
    ],
    ['the most decimals', '1.12345678', { decimals: 8, value: 112345678 }],
    ['surrounding spaces', ' 3.5 ', { decimals: 1, value: 35 }],
    ['too many decimals', '1.123456789', undefined],
    ['a negative amount', '-1', undefined],
    ['a decimal comma', '1,5', undefined],
    ['a trailing point', '1.', undefined],
    ['no amount', '', undefined],
    ['an amount above the safe integers', '9007199254740992', undefined],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: string,
      expected: Pick<ShippingOptionPrice, 'decimals' | 'value'> | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = parsePriceAmount(inputFixture);
        });

        it('should return the amount', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
