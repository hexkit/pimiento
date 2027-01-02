import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./CartSection.tsx'), () => ({
  CartSection: vitest.fn<() => React.JSX.Element>(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type OpenCart } from '../models/OpenCart.ts';
import { type OpenCartPage } from '../models/OpenCartPage.ts';
import { CartOverview } from './CartOverview.tsx';
import { CartSection } from './CartSection.tsx';

const ANOTHER_OPEN_CART_FIXTURE: OpenCart = {
  ...CartFixtures.anyOpenCart,
  cart: {
    ...CartFixtures.any,
    id: 'b0000000-0000-4000-8000-000000000002',
  },
  storeName: 'Book shop',
};

function renderOverview(overrides: Partial<OpenCartPage>): void {
  render(
    <CartOverview
      openCartPage={{ carts: [], hasNextPage: false, page: 1, ...overrides }}
    />,
  );
}

describe(CartOverview, () => {
  describe('having the carts of two stores', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderOverview({
          carts: [CartFixtures.anyOpenCart, ANOTHER_OPEN_CART_FIXTURE],
        });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render a section for each', () => {
        expect(
          (CartSection as Mock).mock.calls.map(
            ([props]: unknown[]): unknown => props,
          ),
        ).toStrictEqual([
          { openCart: CartFixtures.anyOpenCart },
          { openCart: ANOTHER_OPEN_CART_FIXTURE },
        ]);
      });

      it('should not say that there is nothing', () => {
        expect(screen.queryByText('There is nothing in your cart.')).toBeNull();
      });
    });
  });

  describe('having no carts', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderOverview({});
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say so, and link to the search', () => {
        expect(
          screen.getByText('There is nothing in your cart.'),
        ).toBeDefined();
        expect(
          screen
            .getByRole('link', { name: 'Search products' })
            .getAttribute('href'),
        ).toBe('/search');
      });
    });
  });

  describe('having a page whose stores are gone, and a next page', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderOverview({ hasNextPage: true });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should link to the next page, and not say that there is nothing', () => {
        expect(screen.queryByText('There is nothing in your cart.')).toBeNull();
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe('/cart?page=2');
      });
    });
  });
});
