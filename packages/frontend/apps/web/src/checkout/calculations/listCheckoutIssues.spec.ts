import { beforeAll, describe, expect, it } from 'vitest';

import {
  type Cart,
  type CartIssue,
  type CartItemIssue,
} from '@pimiento/backend-http';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { type CheckoutIssue } from '../models/CheckoutIssue.ts';
import { buildCartItemName } from './buildCartItemName.ts';
import { listCheckoutIssues } from './listCheckoutIssues.ts';

function buildCart(issues: CartIssue[], itemIssues: CartItemIssue[]): Cart {
  return {
    ...CheckoutFixtures.cartWithDelivery,
    issues,
    items: [{ ...CartFixtures.anyItem, issues: itemIssues }],
  };
}

describe(listCheckoutIssues, () => {
  describe.each<[CartIssue, CheckoutIssue['place'], string]>([
    [
      'amount-too-large',
      'cart',
      'The sum of this cart is too large. Lower a quantity.',
    ],
    [
      'country-not-served',
      'cart',
      'This store no longer delivers to Portugal. Change the country of the cart.',
    ],
    ['no-items', 'cart', 'This cart is empty.'],
    [
      'shipping-address-missing',
      'address',
      'This cart has no shipping address.',
    ],
    [
      'address-incomplete',
      'address',
      'The taxes there depend on the full postal code. Complete the address.',
    ],
    [
      'taxes-unknown',
      undefined,
      'This store cannot take the order yet, because we cannot calculate its taxes.',
    ],
  ])(
    'having a cart with %s',
    (
      issueFixture: CartIssue,
      expectedPlace: CheckoutIssue['place'],
      expectedMessage: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = listCheckoutIssues(buildCart([issueFixture], []));
        });

        it('should say it, and where it can be fixed', () => {
          expect(result).toStrictEqual([
            {
              message: expectedMessage,
              place: expectedPlace,
              subject: undefined,
            },
          ]);
        });
      });
    },
  );

  describe.each<[CartItemIssue, CheckoutIssue['place'], string]>([
    [
      'price-not-found',
      'cart',
      'This has no price in the country of the cart.',
    ],
    ['product-not-published', 'cart', 'The store does not sell this now.'],
    ['product-variant-not-found', 'cart', 'This is no longer sold.'],
    ['shipping-method-missing', 'delivery', 'Choose how this is sent.'],
    ['shipping-profile-not-found', 'cart', 'This cannot be sent yet.'],
  ])(
    'having an item with %s',
    (
      issueFixture: CartItemIssue,
      expectedPlace: CheckoutIssue['place'],
      expectedMessage: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = listCheckoutIssues(buildCart([], [issueFixture]));
        });

        it('should say it, about which item, and where it can be fixed', () => {
          expect(result).toStrictEqual([
            {
              message: expectedMessage,
              place: expectedPlace,
              subject: buildCartItemName(CartFixtures.anyItem),
            },
          ]);
        });
      });
    },
  );

  describe('having a shipping method that no longer fits', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = listCheckoutIssues(CheckoutFixtures.cartWithUncoveredDelivery);
      });

      it('should say it', () => {
        expect(result).toStrictEqual([
          {
            message: 'It does not reach this address. Choose another one.',
            place: 'delivery',
            subject: 'Standard',
          },
        ]);
      });
    });
  });

  describe('having nothing left to fix', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = listCheckoutIssues(CheckoutFixtures.cartWithDelivery);
      });

      it('should return nothing', () => {
        expect(result).toStrictEqual([]);
      });
    });
  });
});
