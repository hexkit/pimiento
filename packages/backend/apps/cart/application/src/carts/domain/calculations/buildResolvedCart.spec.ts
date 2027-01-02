import { beforeAll, describe, expect, it } from 'vitest';

import { CartFixtures } from '../../application/fixtures/CartFixtures.js';
import { CartIssue } from '../models/CartIssue.js';
import { buildResolvedCart } from './buildResolvedCart.js';

describe(buildResolvedCart, () => {
  describe('having no currency', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildResolvedCart(CartFixtures.withoutItems, {
          currency: null,
          issues: [],
          items: [],
          pricesIncludeTax: null,
          shippingMethods: [],
          taxes: null,
        });
      });

      it('should return no subtotals', () => {
        expect(result).toMatchObject({
          currency: null,
          issues: [],
          itemsSubtotal: null,
          shippingSubtotal: null,
          total: null,
        });
      });
    });
  });

  describe('having subtotals whose sum alone is too large', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildResolvedCart(CartFixtures.any, {
          currency: { code: 'eur', decimalDigits: 2 },
          issues: [],
          items: [
            {
              ...CartFixtures.anyItem,
              issues: [],
              subtotal: { decimals: 2, value: BigInt(Number.MAX_SAFE_INTEGER) },
              taxClassId: null,
            },
          ],
          pricesIncludeTax: true,
          shippingMethods: [
            {
              ...CartFixtures.anyShippingMethod,
              amount: { decimals: 2, value: 1n },
              issues: [],
            },
          ],
          taxes: null,
        });
      });

      it('should return the subtotals and no sum', () => {
        expect(result).toMatchObject({
          issues: [CartIssue.amountTooLarge],
          itemsSubtotal: {
            decimals: 2,
            value: BigInt(Number.MAX_SAFE_INTEGER),
          },
          shippingSubtotal: { decimals: 2, value: 1n },
          total: null,
        });
      });
    });
  });
});
