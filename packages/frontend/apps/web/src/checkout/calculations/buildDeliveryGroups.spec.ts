import { beforeAll, describe, expect, it } from 'vitest';

import { type Cart, type CartShippingOption } from '@pimiento/backend-http';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { type DeliveryGroup } from '../models/DeliveryGroup.ts';
import { buildDeliveryGroups } from './buildDeliveryGroups.ts';

const SHIRT_OPTIONS_FIXTURE: CartShippingOption[] = [
  CheckoutFixtures.expressShippingOption,
  CheckoutFixtures.standardShippingOption,
];

describe(buildDeliveryGroups, () => {
  describe.each<[string, Cart, CartShippingOption[], DeliveryGroup[]]>([
    [
      'items of one shipping profile',
      CheckoutFixtures.cartWithAddress,
      SHIRT_OPTIONS_FIXTURE,
      [CheckoutFixtures.group],
    ],
    [
      'items of two shipping profiles, and a shipping method for one',
      CheckoutFixtures.cartWithOneOfTwoDeliveries,
      [
        CheckoutFixtures.chairShippingOption,
        CheckoutFixtures.standardShippingOption,
      ],
      [
        {
          ...CheckoutFixtures.group,
          items: [CheckoutFixtures.sentShirts],
          options: [CheckoutFixtures.standardShippingOption],
          storedOptionId: CheckoutFixtures.standardShippingOption.id,
        },
        CheckoutFixtures.groupWithOneOption,
      ],
    ],
    [
      'a shipping method that no longer fits, and no option',
      CheckoutFixtures.cartWithUncoveredDelivery,
      [],
      [
        {
          ...CheckoutFixtures.group,
          items: [CheckoutFixtures.sentShirts],
          options: [],
        },
      ],
    ],
    [
      'an item that nothing can send',
      {
        ...CheckoutFixtures.cartWithAddress,
        items: [{ ...CartFixtures.anyItem, shippingProfileId: null }],
      },
      SHIRT_OPTIONS_FIXTURE,
      [],
    ],
  ])(
    'having %s',
    (
      _: string,
      cartFixture: Cart,
      shippingOptionsFixture: CartShippingOption[],
      expectedResult: DeliveryGroup[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildDeliveryGroups(cartFixture, shippingOptionsFixture);
        });

        it('should return the items that are sent together, with their options', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});
