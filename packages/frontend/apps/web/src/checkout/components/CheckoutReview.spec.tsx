import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type Cart } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { CheckoutReview } from './CheckoutReview.tsx';

const CHECKOUT_HREF: string = `/cart/${CheckoutFixtures.cartWithDelivery.id}/checkout`;

function readRow(label: string): string | undefined {
  return screen.queryByText(label)?.parentElement?.textContent;
}

function readLabels(): (string | null)[] {
  return screen
    .getAllByRole('term')
    .map((term: HTMLElement): string | null => term.textContent);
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
      });

      it('should show the total, and the tax that it includes after it', () => {
        expect(readRow('Total')).toBe('Total €44.97');
        expect(readRow('Includes IVA 23%')).toBe('Includes IVA 23% €8.41');
        expect(readLabels()).toStrictEqual([
          'Sum of the items',
          'Delivery',
          'Total',
          'Includes IVA 23%',
        ]);
      });

      it('should show nothing to fix', () => {
        expect(screen.queryByRole('alert')).toBeNull();
        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });

  describe('having taxes that the prices do not include', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <CheckoutReview
            cart={{
              ...CheckoutFixtures.cartWithDelivery,
              taxes: [
                CheckoutFixtures.addedFee,
                CheckoutFixtures.includedTax,
                CheckoutFixtures.withheldTax,
              ],
            }}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should show them between the subtotals and the total', () => {
        expect(readLabels()).toStrictEqual([
          'Sum of the items',
          'Delivery',
          'Plus Delivery fee',
          'Less Retention 1.5%',
          'Total',
          'Includes IVA 23%',
        ]);
        expect(readRow('Plus Delivery fee')).toBe('Plus Delivery fee €0.50');
        expect(readRow('Less Retention 1.5%')).toBe(
          'Less Retention 1.5% −€0.67',
        );
      });
    });
  });

  describe('having taxes that the store cannot calculate', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(<CheckoutReview cart={CheckoutFixtures.cartWithUnknownTaxes} />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should say that the store cannot take the order, and ask for nothing', () => {
        expect(screen.getByRole('alert').textContent).toBe(
          'This store cannot take the order yet, because we cannot calculate its taxes.',
        );
        expect(screen.queryByRole('link')).toBeNull();
      });

      it('should show the subtotals and no total', () => {
        expect(readLabels()).toStrictEqual(['Sum of the items', 'Delivery']);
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
          expect(readRow('Total')).toBeUndefined();
        });
      });
    },
  );
});
