import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./CartCountryForm.tsx'), () => ({
  CartCountryForm: vitest.fn<() => React.JSX.Element>(),
}));
vitest.mock(import('./CartItemRow.tsx'), () => ({
  CartItemRow: vitest.fn<() => React.JSX.Element>(),
}));

import { type Cart } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { StoreCountryFixtures } from '../../countries/fixtures/StoreCountryFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type OpenCart } from '../models/OpenCart.ts';
import { CartCountryForm } from './CartCountryForm.tsx';
import { CartItemRow } from './CartItemRow.tsx';
import { CartSection } from './CartSection.tsx';

function renderSection(overrides: Partial<OpenCart>): void {
  render(
    <CartSection openCart={{ ...CartFixtures.anyOpenCart, ...overrides }} />,
  );
}

describe(CartSection, () => {
  describe('having a cart with items', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderSection({});
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show the store, the country and the sum', () => {
        expect(
          screen.getByRole('region', { name: StoreFixtures.any.name }),
        ).toBeDefined();
        expect(screen.getByText('Delivery to Portugal')).toBeDefined();
        expect(
          screen.getByText('Sum of the items').parentElement?.textContent,
        ).toBe('Sum of the items €39.98');
      });

      it('should link to its checkout', () => {
        expect(
          screen
            .getByRole('link', {
              name: `Go to the checkout of ${StoreFixtures.any.name}`,
            })
            .getAttribute('href'),
        ).toBe(`/cart/${CartFixtures.any.id}/checkout`);
      });

      it('should show its items', () => {
        expect((CartItemRow as Mock).mock.calls[0]?.[0]).toStrictEqual({
          cartId: CartFixtures.any.id,
          item: CartFixtures.anyItem,
          storeId: StoreFixtures.any.id,
        });
      });

      it('should offer the other countries of the store', () => {
        expect((CartCountryForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
          cartId: CartFixtures.any.id,
          countries: [StoreCountryFixtures.withCurrencyUsd],
          hasShippingAddress: false,
        });
      });

      it('should not show an issue that the page cannot fix', () => {
        expect(screen.queryByRole('status')).toBeNull();
      });
    });
  });

  describe('having a cart with a shipping address', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderSection({ cart: CartFixtures.withShippingAddress });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should tell the form of the country', () => {
        expect((CartCountryForm as Mock).mock.calls[0]?.[0]).toMatchObject({
          hasShippingAddress: true,
        });
      });
    });
  });

  describe('having a cart with a deleted variant', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderSection({ cart: CartFixtures.withDeletedVariant });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show no sum', () => {
        expect(screen.queryByText('Sum of the items')).toBeNull();
        expect(
          screen.getByText(
            'There is no sum while the price of an item is unknown.',
          ),
        ).toBeDefined();
      });
    });
  });

  describe.each<[string, Cart, string]>([
    ['no items', CartFixtures.withNoItems, 'This cart is empty.'],
    [
      'a country that the store no longer serves',
      { ...CartFixtures.withNoItems, issues: ['country-not-served'] },
      'This store no longer delivers to Portugal. Change the country of the cart.',
    ],
  ])(
    'having a cart with %s',
    (_: string, cartFixture: Cart, expectedText: string) => {
      describe('when called', () => {
        beforeAll(() => {
          renderSection({ cart: cartFixture });
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should say so', () => {
          expect(screen.getByRole('status').textContent).toBe(expectedText);
        });

        it('should show no list, no sum and no checkout', () => {
          expect(screen.queryByRole('list')).toBeNull();
          expect(screen.queryByRole('link')).toBeNull();
          expect(screen.queryByText('Sum of the items')).toBeNull();
        });
      });
    },
  );

  describe('having countries that cannot be read', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderSection({ storeCountries: undefined });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say so, and still show the cart', () => {
        expect(
          screen.getByText(
            'We cannot show the other countries of this store right now.',
          ),
        ).toBeDefined();
        expect((CartItemRow as Mock).mock.calls[0]?.[0]).toMatchObject({
          item: CartFixtures.anyItem,
        });
      });
    });
  });

  describe('having a store that serves only the country of the cart', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderSection({ storeCountries: [StoreCountryFixtures.any] });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should offer no other country', () => {
        expect(CartCountryForm).not.toHaveBeenCalled();
      });
    });
  });
});
