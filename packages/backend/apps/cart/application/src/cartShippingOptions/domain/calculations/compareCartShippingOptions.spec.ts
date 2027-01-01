import { beforeAll, describe, expect, it } from 'vitest';

import { type CartShippingOption } from '../models/CartShippingOption.js';
import { compareCartShippingOptions } from './compareCartShippingOptions.js';

describe(compareCartShippingOptions, () => {
  describe.each<[string, CartShippingOption, CartShippingOption, number]>([
    [
      'a name that goes before',
      {
        amount: { decimals: 2, value: 1n },
        currencyCode: 'eur',
        id: '2',
        name: 'Express',
        shippingProfileId: 'profile',
      },
      {
        amount: { decimals: 2, value: 1n },
        currencyCode: 'eur',
        id: '1',
        name: 'Standard',
        shippingProfileId: 'profile',
      },
      -1,
    ],
    [
      'the same name and an identifier that goes after',
      {
        amount: { decimals: 2, value: 1n },
        currencyCode: 'eur',
        id: '2',
        name: 'Express',
        shippingProfileId: 'profile',
      },
      {
        amount: { decimals: 2, value: 1n },
        currencyCode: 'eur',
        id: '1',
        name: 'Express',
        shippingProfileId: 'profile',
      },
      1,
    ],
  ])(
    'having %s',
    (
      _: string,
      cartShippingOptionFixture: CartShippingOption,
      otherCartShippingOptionFixture: CartShippingOption,
      expected: number,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = compareCartShippingOptions(
            cartShippingOptionFixture,
            otherCartShippingOptionFixture,
          );
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
