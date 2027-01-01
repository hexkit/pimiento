import { beforeAll, describe, expect, it } from 'vitest';

import { CartAddressFixtures } from '../../../application/fixtures/CartAddressFixtures.js';
import { CartFixtures } from '../../../application/fixtures/CartFixtures.js';
import { type Cart } from '../../../domain/models/Cart.js';
import { CartWithRelationsFixtures } from '../fixtures/CartWithRelationsFixtures.js';
import { type CartWithRelations } from '../models/CartWithRelations.js';
import { buildCart } from './buildCart.js';

describe(buildCart, () => {
  describe.each<[string, CartWithRelations, Cart]>([
    ['an open cart', CartWithRelationsFixtures.any, CartFixtures.any],
    [
      'a completed cart with a billing address',
      CartWithRelationsFixtures.withCompletedAt,
      {
        ...CartFixtures.withCompletedAt,
        billingAddress: CartAddressFixtures.any,
        shippingAddress: null,
      },
    ],
  ])(
    'having %s',
    (_: string, cartFixture: CartWithRelations, expected: Cart) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildCart(cartFixture);
        });

        it('should return the cart', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
