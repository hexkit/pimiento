import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../../../taxes/application/fixtures/TaxFixtures.js';
import { CartFixtures } from '../../application/fixtures/CartFixtures.js';
import { type CartItem } from '../models/CartItem.js';
import { type CartShippingMethod } from '../models/CartShippingMethod.js';
import { type ResolvedCartItem } from '../models/ResolvedCartItem.js';
import { type ResolvedCartShippingMethod } from '../models/ResolvedCartShippingMethod.js';
import { resolveCompletedCart } from './resolveCompletedCart.js';

describe(resolveCompletedCart, () => {
  describe('having a completed cart', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCompletedCart(CartFixtures.withCompletedAt);
      });

      it('should return what the cart kept, without issues', () => {
        expect(result).toStrictEqual({
          ...CartFixtures.withCompletedAt,
          issues: [],
          items: CartFixtures.withCompletedAt.items.map(
            (item: CartItem): ResolvedCartItem => ({
              ...item,
              issues: [],
              subtotal: { decimals: 2, value: 2100n },
              taxClassId: null,
            }),
          ),
          itemsSubtotal: { decimals: 2, value: 2100n },
          shippingMethods: CartFixtures.withCompletedAt.shippingMethods.map(
            (
              shippingMethod: CartShippingMethod,
            ): ResolvedCartShippingMethod => ({
              ...shippingMethod,
              issues: [],
            }),
          ),
          shippingSubtotal: { decimals: 2, value: 495n },
          taxes: [TaxFixtures.any],
        });
      });
    });
  });
});
