import { beforeAll, describe, expect, it } from 'vitest';

import {
  type CartTax,
  CartTaxEffect,
  type CartTaxes,
  CartUntaxedCategory,
} from '@pimiento/backend-cart-grpc';
import { type CartTax as HttpCartTax } from '@pimiento/backend-http';

import { CartFixtures } from '../fixtures/CartFixtures.js';
import { buildHttpCartTaxes } from './buildHttpCartTaxes.js';

function buildTaxes(tax: Partial<CartTax>): CartTaxes {
  return {
    taxedOn: '2026-12-31',
    taxes: [{ ...CartFixtures.anyTax, ...tax }],
  };
}

describe(buildHttpCartTaxes, () => {
  describe.each<[string, CartTaxes | undefined, HttpCartTax[] | null]>([
    ['unknown taxes', undefined, null],
    ['no taxes', { taxedOn: '2026-12-31', taxes: [] }, []],
    ['a tax in the prices', buildTaxes({}), [CartFixtures.anyHttpTax]],
    [
      'a tax on top of the prices',
      buildTaxes({ included: false }),
      [{ ...CartFixtures.anyHttpTax, isIncluded: false }],
    ],
    [
      'a fixed amount',
      buildTaxes({ treatment: undefined }),
      [{ ...CartFixtures.anyHttpTax, rate: null }],
    ],
    [
      'a tax that is withheld',
      buildTaxes({ effect: CartTaxEffect.CART_TAX_EFFECT_WITHHOLD }),
      [{ ...CartFixtures.anyHttpTax, effect: 'withhold' }],
    ],
    [
      'a tax that is only reported',
      buildTaxes({ effect: CartTaxEffect.CART_TAX_EFFECT_REPORT }),
      [],
    ],
    [
      'an exemption',
      buildTaxes({
        amount: { currencyCode: 'eur', decimals: 2, value: 0n },
        treatment: {
          $case: 'untaxed',
          untaxed: {
            category: CartUntaxedCategory.CART_UNTAXED_CATEGORY_EXEMPT,
          },
        },
      }),
      [],
    ],
  ])(
    'having %s',
    (
      _: string,
      taxesFixture: CartTaxes | undefined,
      expected: HttpCartTax[] | null,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildHttpCartTaxes(taxesFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );

  describe.each<[string, CartTaxes, string]>([
    [
      'a tax without an amount',
      buildTaxes({ amount: undefined }),
      'The cart service answered with a tax without an amount',
    ],
    [
      'a tax without a taxable amount',
      buildTaxes({ taxableAmount: undefined }),
      'The cart service answered with a tax without an amount',
    ],
    [
      'an unspecified effect',
      buildTaxes({ effect: CartTaxEffect.CART_TAX_EFFECT_UNSPECIFIED }),
      `The cart service answered with the cart tax effect ${CartTaxEffect.CART_TAX_EFFECT_UNSPECIFIED}`,
    ],
  ])(
    'having %s',
    (_: string, taxesFixture: CartTaxes, expectedMessage: string) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(() => {
          try {
            buildHttpCartTaxes(taxesFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw an error', () => {
          expect(thrown).toStrictEqual(new Error(expectedMessage));
        });
      });
    },
  );
});
