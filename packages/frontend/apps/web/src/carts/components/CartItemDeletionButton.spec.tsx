import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/deleteCartItem.ts'), () => ({
  deleteCartItem: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { deleteCartItem } from '../actions/deleteCartItem.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { CartItemDeletionButton } from './CartItemDeletionButton.tsx';

function readSentFields(): unknown {
  return Object.fromEntries(
    (deleteCartItem as Mock<typeof deleteCartItem>).mock.calls[0]?.[1] ?? [],
  );
}

describe(CartItemDeletionButton, () => {
  describe('when confirmed, and deleteCartItem() resolves a failure', () => {
    beforeAll(async () => {
      (deleteCartItem as Mock<typeof deleteCartItem>).mockResolvedValueOnce({
        failureCode: 'cart-item-not-found',
      });
      render(
        <CartItemDeletionButton
          cartId={CartFixtures.any.id}
          cartItemId={CartFixtures.anyItem.id}
          itemName="Linen shirt M Red"
        />,
      );

      await userEvent.click(
        screen.getByRole('button', { name: 'Delete Linen shirt M Red' }),
      );
      await userEvent.click(
        screen.getByRole('button', { name: 'Yes, delete it' }),
      );
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should ask about the item', () => {
      expect(
        screen.getByText('Take “Linen shirt M Red” out of the cart?'),
      ).toBeDefined();
    });

    it('should send the item', () => {
      expect(readSentFields()).toStrictEqual({
        cartId: CartFixtures.any.id,
        cartItemId: CartFixtures.anyItem.id,
      });
    });

    it('should show the failure', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'We could not find that item in your cart.',
      );
    });
  });
});
