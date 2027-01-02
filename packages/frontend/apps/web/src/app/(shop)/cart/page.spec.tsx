import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../../carts/components/CartOverview.tsx'), () => ({
  CartOverview: vitest.fn<() => React.JSX.Element>(),
}));
vitest.mock(
  import('../../../carts/components/WaitingCartItemsNotice.tsx'),
  () => ({ WaitingCartItemsNotice: vitest.fn<() => React.JSX.Element>() }),
);
vitest.mock(import('../../../carts/server/getOpenCarts.ts'), () => ({
  getOpenCarts: vitest.fn(),
}));
vitest.mock(import('../../../carts/server/pendingCartItemsCookie.ts'), () => ({
  readPendingCartItemsCookie: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { CartOverview } from '../../../carts/components/CartOverview.tsx';
import { WaitingCartItemsNotice } from '../../../carts/components/WaitingCartItemsNotice.tsx';
import { CartFixtures } from '../../../carts/fixtures/CartFixtures.ts';
import { type OpenCartPage } from '../../../carts/models/OpenCartPage.ts';
import { getOpenCarts } from '../../../carts/server/getOpenCarts.ts';
import { readPendingCartItemsCookie } from '../../../carts/server/pendingCartItemsCookie.ts';
import CartPage from './page.tsx';

const MESSAGES_HREF_FIXTURE: string =
  '/cart?addition=item-no-longer-waiting&addition=product-variant-not-found';
const PAGE_FIXTURE: OpenCartPage = {
  carts: [CartFixtures.anyOpenCart],
  hasNextPage: false,
  page: 2,
};

describe(CartPage, () => {
  describe('when called, and getOpenCarts() resolves the carts', () => {
    beforeAll(async () => {
      (getOpenCarts as Mock<typeof getOpenCarts>).mockResolvedValueOnce({
        isSuccess: true,
        value: PAGE_FIXTURE,
      });
      (readPendingCartItemsCookie as Mock).mockResolvedValueOnce([
        CartFixtures.anyPendingItem,
      ]);

      render(
        await CartPage({
          params: Promise.resolve({}),
          searchParams: Promise.resolve({ page: '2' }),
        }),
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should ask for the page of the address', () => {
      expect(getOpenCarts).toHaveBeenCalledExactlyOnceWith(2, '/cart?page=2');
    });

    it('should render the carts', () => {
      expect((CartOverview as Mock).mock.calls[0]?.[0]).toStrictEqual({
        openCartPage: PAGE_FIXTURE,
      });
    });

    it('should show the items that wait, and no failure', () => {
      expect((WaitingCartItemsNotice as Mock).mock.calls[0]?.[0]).toStrictEqual(
        { items: [CartFixtures.anyPendingItem] },
      );
      expect(screen.queryByRole('alert')).toBeNull();
    });
  });

  describe('having an item that no longer waits, and one whose product is gone', () => {
    describe('when called', () => {
      beforeAll(async () => {
        (getOpenCarts as Mock<typeof getOpenCarts>).mockResolvedValueOnce({
          isSuccess: true,
          value: PAGE_FIXTURE,
        });
        (readPendingCartItemsCookie as Mock).mockResolvedValueOnce([]);

        render(
          await CartPage({
            params: Promise.resolve({}),
            searchParams: Promise.resolve({
              addition: ['item-no-longer-waiting', 'product-variant-not-found'],
            }),
          }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should return to the same messages after a sign-in', () => {
        expect(getOpenCarts).toHaveBeenCalledExactlyOnceWith(
          1,
          MESSAGES_HREF_FIXTURE,
        );
      });

      it('should say both', () => {
        expect(
          screen
            .getAllByRole('alert')
            .map(({ textContent }: HTMLElement): string => textContent),
        ).toStrictEqual([
          'An item you chose no longer waits to be added. Check whether it is in your cart.',
          'An item you chose was not added to your cart. The store no longer sells it.',
        ]);
      });
    });
  });

  describe('when called, and getOpenCarts() resolves a failure', () => {
    beforeAll(async () => {
      (getOpenCarts as Mock<typeof getOpenCarts>).mockResolvedValueOnce({
        code: 'service-unavailable',
        isSuccess: false,
      });
      (readPendingCartItemsCookie as Mock).mockResolvedValueOnce([]);

      render(
        await CartPage({
          params: Promise.resolve({}),
          searchParams: Promise.resolve({ page: '2' }),
        }),
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should ask to try the same page again, and show no cart', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'We cannot show your cart. We are having trouble right now. Please try again in a few minutes.',
      );
      expect(
        screen.getByRole('link', { name: 'Try again' }).getAttribute('href'),
      ).toBe('/cart?page=2');
      expect(CartOverview).not.toHaveBeenCalled();
    });
  });
});
