import { beforeAll, describe, expect, it } from 'vitest';

import { type Cart, type CartAddress } from '@pimiento/backend-http';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { findSuggestedAddress } from './findSuggestedAddress.ts';

const OLDER_ADDRESS_FIXTURE: CartAddress = {
  ...CheckoutFixtures.bilbaoAddress,
  address1: 'Calle Mayor 1',
};

function buildCart(shippingAddress: CartAddress | null): Cart {
  return { ...CartFixtures.any, shippingAddress };
}

describe(findSuggestedAddress, () => {
  describe.each<[string, Cart[], CartAddress | undefined]>([
    ['no cart', [], undefined],
    ['a cart without an address', [buildCart(null)], undefined],
    [
      'an address in another country',
      [buildCart(CartFixtures.anyAddress)],
      undefined,
    ],
    [
      'several addresses',
      [
        buildCart(null),
        buildCart(CartFixtures.anyAddress),
        buildCart(CheckoutFixtures.bilbaoAddress),
        buildCart(OLDER_ADDRESS_FIXTURE),
      ],
      CheckoutFixtures.bilbaoAddress,
    ],
  ])(
    'having %s',
    (
      _: string,
      cartsFixture: Cart[],
      expectedResult: CartAddress | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findSuggestedAddress(cartsFixture, 'ES');
        });

        it('should return the newest one in the country', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});
