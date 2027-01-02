import { beforeAll, describe, expect, it } from 'vitest';

import {
  type Tax,
  TaxEffect,
  UntaxedCategory,
} from '@pimiento/backend-cart-application';
import {
  type CartTax,
  CartTaxEffect,
  CartUntaxedCategory,
} from '@pimiento/backend-cart-grpc';

import { ResolvedCartFixtures } from '../fixtures/ResolvedCartFixtures.js';
import { buildCartTaxMessage } from './buildCartTaxMessage.js';

const EXPECTED: CartTax = {
  amount: { currencyCode: 'eur', decimals: 2, value: 450n },
  effect: CartTaxEffect.CART_TAX_EFFECT_CHARGE,
  included: true,
  name: 'IVA',
  taxableAmount: { currencyCode: 'eur', decimals: 2, value: 2145n },
  taxId: '00000010-0000-4000-8000-000000000000',
  treatment: { $case: 'rate', rate: { decimals: 2, value: 21n } },
};

describe(buildCartTaxMessage, () => {
  describe.each<[string, Partial<Tax>, CartTax]>([
    ['a rate', {}, EXPECTED],
    [
      'a fixed amount that the prices do not include',
      { isIncluded: false, rate: null },
      { ...EXPECTED, included: false, treatment: undefined },
    ],
    [
      'an exemption with a code',
      {
        rate: null,
        untaxed: {
          category: UntaxedCategory.exempt,
          reason: null,
          reasonCode: 'VATEX-EU-132',
        },
      },
      {
        ...EXPECTED,
        treatment: {
          $case: 'untaxed',
          untaxed: {
            category: CartUntaxedCategory.CART_UNTAXED_CATEGORY_EXEMPT,
            reason: undefined,
            reasonCode: 'VATEX-EU-132',
          },
        },
      },
    ],
    [
      'an export with a text',
      {
        rate: null,
        untaxed: {
          category: UntaxedCategory.export,
          reason: 'Export outside the EU',
          reasonCode: null,
        },
      },
      {
        ...EXPECTED,
        treatment: {
          $case: 'untaxed',
          untaxed: {
            category: CartUntaxedCategory.CART_UNTAXED_CATEGORY_EXPORT,
            reason: 'Export outside the EU',
            reasonCode: undefined,
          },
        },
      },
    ],
    [
      'an amount that is withheld',
      { effect: TaxEffect.withhold },
      { ...EXPECTED, effect: CartTaxEffect.CART_TAX_EFFECT_WITHHOLD },
    ],
  ])('having %s', (_: string, taxFixture: Partial<Tax>, expected: CartTax) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartTaxMessage(
          { ...ResolvedCartFixtures.anyTax, ...taxFixture },
          { code: 'eur', decimalDigits: 2 },
        );
      });

      it('should return the message', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
