import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./AddressForm.tsx'), () => ({
  AddressForm: vitest.fn<() => React.JSX.Element>(),
}));
vitest.mock(import('./CheckoutReview.tsx'), () => ({
  CheckoutReview: vitest.fn<() => React.JSX.Element>(),
}));
vitest.mock(import('./DeliveryForm.tsx'), () => ({
  DeliveryForm: vitest.fn<() => React.JSX.Element>(),
}));

import { type Cart, type CartAddress } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { type Checkout } from '../models/Checkout.ts';
import { AddressForm } from './AddressForm.tsx';
import { CheckoutOverview } from './CheckoutOverview.tsx';
import { CheckoutReview } from './CheckoutReview.tsx';
import { DeliveryForm } from './DeliveryForm.tsx';

const CHECKOUT_HREF: string = `/cart/${CartFixtures.any.id}/checkout`;
const STORE_NAME_FIXTURE: string = StoreFixtures.any.name;

function renderOverview(checkout: Checkout): void {
  render(<CheckoutOverview checkout={checkout} />);
}

function readHref(linkText: string): string | null | undefined {
  return screen.queryByRole('link', { name: linkText })?.getAttribute('href');
}

describe(CheckoutOverview, () => {
  describe('having an item that cannot be bought', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderOverview({
          cart: CartFixtures.withDeletedVariant,
          openSection: 'items',
          storeName: STORE_NAME_FIXTURE,
        });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say so, link to the cart, and ask for nothing', () => {
        expect(screen.getByRole('alert').textContent).toBe(
          '“Linen shirt, Linen shirt M Red”: This is no longer sold.',
        );
        expect(readHref('Go to your cart')).toBe('/cart');
        expect(AddressForm).not.toHaveBeenCalled();
        expect(screen.queryByRole('region', { name: '1. Address' })).toBeNull();
      });
    });
  });

  describe.each<[string, Cart, CartAddress | undefined, string | undefined]>([
    ['no address', CartFixtures.any, undefined, undefined],
    [
      'no address, and a suggestion',
      CartFixtures.any,
      CartFixtures.anyAddress,
      undefined,
    ],
    [
      'an address that the shopper changes',
      CheckoutFixtures.cartWithAddress,
      undefined,
      CHECKOUT_HREF,
    ],
  ])(
    'having %s',
    (
      _: string,
      cartFixture: Cart,
      suggestedAddressFixture: CartAddress | undefined,
      expectedKeepHref: string | undefined,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          renderOverview({
            canChangeCountry: true,
            cart: cartFixture,
            openSection: 'address',
            storeName: STORE_NAME_FIXTURE,
            suggestedAddress: suggestedAddressFixture,
          });
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should open the address', () => {
          expect((AddressForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
            billingAddress: null,
            canChangeCountry: true,
            cartId: CartFixtures.any.id,
            countryCode: 'PT',
            issues: [],
            shippingAddress: cartFixture.shippingAddress,
            suggestedAddress: suggestedAddressFixture,
          });
          expect(DeliveryForm).not.toHaveBeenCalled();
          expect(CheckoutReview).not.toHaveBeenCalled();
        });

        it('should let the shopper keep an address that is stored', () => {
          expect(readHref('Keep the address as it was')).toBe(expectedKeepHref);
        });
      });
    },
  );

  describe('having an address that does not decide the taxes', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderOverview({
          canChangeCountry: true,
          cart: CheckoutFixtures.cartWithIncompleteAddress,
          openSection: 'address',
          storeName: STORE_NAME_FIXTURE,
          suggestedAddress: undefined,
        });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should open the address with what is missing', () => {
        expect((AddressForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
          billingAddress: null,
          canChangeCountry: true,
          cartId: CartFixtures.any.id,
          countryCode: 'PT',
          issues: [CheckoutFixtures.incompleteAddressIssue],
          shippingAddress:
            CheckoutFixtures.cartWithIncompleteAddress.shippingAddress,
          suggestedAddress: undefined,
        });
      });

      it('should not offer to keep the address', () => {
        expect(readHref('Keep the address as it was')).toBeUndefined();
      });

      it('should show the subtotals, and say that the taxes come later', () => {
        expect(
          screen
            .getAllByRole('term')
            .map((term: HTMLElement): string | null => term.textContent),
        ).toStrictEqual(['Sum of the items', 'Delivery']);
        expect(
          screen.getByText(
            'You see the taxes and the total here once the steps before are done.',
          ),
        ).toBeDefined();
      });
    });
  });

  describe.each<[string, Cart, string | undefined, string | undefined]>([
    ['no delivery', CheckoutFixtures.cartWithAddress, undefined, undefined],
    [
      'a delivery that no longer fits',
      CheckoutFixtures.cartWithUncoveredDelivery,
      '“Standard”: It does not reach this address. Choose another one.',
      undefined,
    ],
    [
      'a delivery that the shopper changes',
      CheckoutFixtures.cartWithDelivery,
      undefined,
      CHECKOUT_HREF,
    ],
  ])(
    'having %s',
    (
      _: string,
      cartFixture: Cart,
      expectedIssue: string | undefined,
      expectedKeepHref: string | undefined,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          renderOverview({
            cart: cartFixture,
            openSection: 'delivery',
            shippingOptionsResult: {
              isSuccess: true,
              value: [CheckoutFixtures.standardShippingOption],
            },
            storeName: STORE_NAME_FIXTURE,
          });
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should open the delivery', () => {
          expect((DeliveryForm as Mock).mock.calls[0]?.[0]).toMatchObject({
            cartId: CartFixtures.any.id,
            groups: [{ options: [CheckoutFixtures.standardShippingOption] }],
            hasPostalCode: true,
          });
          expect(AddressForm).not.toHaveBeenCalled();
        });

        it('should show the address, and let the shopper change it', () => {
          expect(screen.getByText(/Rua Augusta 1/)).toBeDefined();
          expect(readHref('Change the address')).toBe(
            `${CHECKOUT_HREF}?step=address`,
          );
        });

        it('should say what no longer fits', () => {
          expect(screen.queryByRole('alert')?.textContent).toBe(expectedIssue);
        });

        it('should let the shopper keep a delivery that fits', () => {
          expect(readHref('Keep the delivery as it was')).toBe(
            expectedKeepHref,
          );
        });
      });
    },
  );

  describe('having an address without a postal code', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderOverview({
          cart: {
            ...CheckoutFixtures.cartWithAddress,
            shippingAddress: { ...CartFixtures.anyAddress, postalCode: null },
          },
          openSection: 'delivery',
          shippingOptionsResult: { isSuccess: true, value: [] },
          storeName: STORE_NAME_FIXTURE,
        });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should tell the form', () => {
        expect((DeliveryForm as Mock).mock.calls[0]?.[0]).toMatchObject({
          hasPostalCode: false,
        });
      });
    });
  });

  describe.each<[string, Cart, string]>([
    ['no delivery', CheckoutFixtures.cartWithAddress, CHECKOUT_HREF],
    [
      'a delivery that the shopper changes',
      CheckoutFixtures.cartWithDelivery,
      `${CHECKOUT_HREF}?step=delivery`,
    ],
  ])(
    'having shipping options that cannot be read, and %s',
    (_: string, cartFixture: Cart, expectedHref: string) => {
      describe('when called', () => {
        beforeAll(() => {
          renderOverview({
            cart: cartFixture,
            openSection: 'delivery',
            shippingOptionsResult: HttpApiResultFixtures.anyFailure,
            storeName: STORE_NAME_FIXTURE,
          });
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should ask to try the same section again', () => {
          expect(DeliveryForm).not.toHaveBeenCalled();
          expect(screen.getByRole('alert').textContent).toBe(
            'We cannot show how this can be sent. Something went wrong on our side. Please try again in a moment.',
          );
          expect(readHref('Try again')).toBe(expectedHref);
        });
      });
    },
  );

  describe('having an address and a delivery', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderOverview({
          cart: CheckoutFixtures.cartWithDelivery,
          openSection: 'review',
          storeName: STORE_NAME_FIXTURE,
        });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should open the review', () => {
        expect((CheckoutReview as Mock).mock.calls[0]?.[0]).toStrictEqual({
          cart: CheckoutFixtures.cartWithDelivery,
        });
      });

      it('should show both, and let the shopper change them', () => {
        expect(screen.getByText(/Rua Augusta 1/)).toBeDefined();
        expect(screen.getByText('Standard')).toBeDefined();
        expect(readHref('Change the address')).toBe(
          `${CHECKOUT_HREF}?step=address`,
        );
        expect(readHref('Change the delivery')).toBe(
          `${CHECKOUT_HREF}?step=delivery`,
        );
      });
    });
  });
});
