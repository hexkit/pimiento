import { beforeAll, describe, expect, it } from 'vitest';

import { type Cart } from '@pimiento/backend-http';

import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { isDeliveryChosen } from './isDeliveryChosen.ts';

describe(isDeliveryChosen, () => {
  describe.each<[string, Cart, boolean]>([
    ['no shipping method', CheckoutFixtures.cartWithAddress, false],
    [
      'a shipping method that no longer fits',
      CheckoutFixtures.cartWithUncoveredDelivery,
      false,
    ],
    [
      'a shipping method for one of two groups',
      CheckoutFixtures.cartWithOneOfTwoDeliveries,
      false,
    ],
    [
      'a shipping method that no item needs',
      CheckoutFixtures.cartWithUnusedDelivery,
      false,
    ],
    [
      'a shipping method for each item',
      CheckoutFixtures.cartWithDelivery,
      true,
    ],
  ])('having %s', (_: string, cartFixture: Cart, expectedResult: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isDeliveryChosen(cartFixture);
      });

      it(`should return ${String(expectedResult)}`, () => {
        expect(result).toBe(expectedResult);
      });
    });
  });
});
