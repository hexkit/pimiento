import { beforeAll, describe, expect, it } from 'vitest';

import { type Cart } from '@pimiento/backend-http';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { type CheckoutSection } from '../models/CheckoutSection.ts';
import { type CheckoutStep } from '../models/CheckoutStep.ts';
import { findOpenSection } from './findOpenSection.ts';

describe(findOpenSection, () => {
  describe.each<[string, Cart, CheckoutStep | undefined, CheckoutSection]>([
    [
      'an item that cannot be bought, and a step',
      CartFixtures.withDeletedVariant,
      'address',
      'items',
    ],
    ['no address', CartFixtures.any, undefined, 'address'],
    [
      'no address, and a step that the cart is not ready for',
      CartFixtures.any,
      'delivery',
      'address',
    ],
    ['an address', CheckoutFixtures.cartWithAddress, undefined, 'delivery'],
    [
      'an address that the shopper wants to change',
      CheckoutFixtures.cartWithAddress,
      'address',
      'address',
    ],
    [
      'a delivery that no longer fits',
      CheckoutFixtures.cartWithUncoveredDelivery,
      undefined,
      'delivery',
    ],
    [
      'an address that does not decide the taxes',
      CheckoutFixtures.cartWithIncompleteAddress,
      undefined,
      'address',
    ],
    [
      'an address that does not decide the taxes, and a delivery that the shopper wants to change',
      CheckoutFixtures.cartWithIncompleteAddress,
      'delivery',
      'delivery',
    ],
    ['a delivery', CheckoutFixtures.cartWithDelivery, undefined, 'review'],
    [
      'taxes that the store cannot calculate',
      CheckoutFixtures.cartWithUnknownTaxes,
      undefined,
      'review',
    ],
    [
      'a delivery that the shopper wants to change',
      CheckoutFixtures.cartWithDelivery,
      'delivery',
      'delivery',
    ],
    [
      'a delivery, and an address that the shopper wants to change',
      CheckoutFixtures.cartWithDelivery,
      'address',
      'address',
    ],
  ])(
    'having %s',
    (
      _: string,
      cartFixture: Cart,
      stepFixture: CheckoutStep | undefined,
      expectedResult: CheckoutSection,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findOpenSection(cartFixture, stepFixture);
        });

        it('should return the section to open', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
