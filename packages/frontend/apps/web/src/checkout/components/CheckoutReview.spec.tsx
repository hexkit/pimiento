import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type Cart } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { CheckoutReview } from './CheckoutReview.tsx';

const CHECKOUT_HREF: string = `/cart/${CheckoutFixtures.cartWithDelivery.id}/checkout`;

function readRow(label: string): string | undefined {
  return screen.queryByText(label)?.parentElement?.textContent;
}

describe(CheckoutReview, () => {
  describe('having nothing left to fix', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(<CheckoutReview cart={CheckoutFixtures.cartWithDelivery} />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should show the items and the sums of the cart', () => {
        expect(screen.getByRole('listitem').textContent).toBe(
          '2 × Linen shirt, Linen shirt M Red €39.98',
        );
        expect(readRow('Sum of the items')).toBe('Sum of the items €39.98');
        expect(readRow('Delivery')).toBe('Delivery €4.99');
        expect(readRow('Sum')).toBe('Sum €44.97');
      });

      it('should show nothing to fix', () => {
        expect(screen.queryByRole('alert')).toBeNull();
        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });

  describe.each<[string, Cart, string, string, string]>([
    [
      'a sum that is too large',
      {
        ...CheckoutFixtures.cartWithDelivery,
        issues: ['amount-too-large'],
        total: null,
      },
      'The sum of this cart is too large. Lower a quantity.',
      'Change your cart',
      '/cart',
    ],
    [
      'no address',
      {
        ...CheckoutFixtures.cartWithDelivery,
        issues: ['shipping-address-missing'],
        total: null,
      },
      'This cart has no shipping address.',
      'Change the address',
      `${CHECKOUT_HREF}?step=address`,
    ],
    [
      'a delivery that no longer fits',
      { ...CheckoutFixtures.cartWithUncoveredDelivery, total: null },
      '“Standard”: It does not reach this address. Choose another one.',
      'Change the delivery',
      `${CHECKOUT_HREF}?step=delivery`,
    ],
  ])(
    'having %s',
    (
      _: string,
      cartFixture: Cart,
      expectedText: string,
      expectedLinkText: string,
      expectedHref: string,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(<CheckoutReview cart={cartFixture} />);
        });

        afterAll(() => {
          cleanup();
        });

        it('should say so, and link to where it can be fixed', () => {
          expect(screen.getByRole('alert').textContent).toBe(expectedText);
          expect(
            screen
              .getByRole('link', { name: expectedLinkText })
              .getAttribute('href'),
          ).toBe(expectedHref);
        });

        it('should leave out a sum that is not known', () => {
          expect(readRow('Sum')).toBeUndefined();
        });
      });
    },
  );
});
