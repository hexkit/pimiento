import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./CartItemDeletionButton.tsx'), () => ({
  CartItemDeletionButton: vitest.fn<() => React.JSX.Element>(),
}));
vitest.mock(import('./CartItemQuantityForm.tsx'), () => ({
  CartItemQuantityForm: vitest.fn<() => React.JSX.Element>(),
}));

import { type CartItem } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { CartItemDeletionButton } from './CartItemDeletionButton.tsx';
import { CartItemQuantityForm } from './CartItemQuantityForm.tsx';
import { CartItemRow } from './CartItemRow.tsx';

const ITEM_FIXTURE: CartItem = CartFixtures.anyItem;

function renderRow(item: CartItem): void {
  render(
    <ul>
      <CartItemRow
        cartId={CartFixtures.any.id}
        item={item}
        storeId={StoreFixtures.any.id}
      />
    </ul>,
  );
}

describe(CartItemRow, () => {
  describe('having an item that can be bought', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderRow(ITEM_FIXTURE);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should link to the variant on the product page', () => {
        expect(
          screen
            .getByRole('link', { name: 'Linen shirt' })
            .getAttribute('href'),
        ).toBe(
          `/stores/${StoreFixtures.any.id}/products/${ITEM_FIXTURE.productId}?variant=${ITEM_FIXTURE.productVariantId}`,
        );
      });

      it('should show the variant, the unit price and the subtotal', () => {
        expect(screen.getByText('Linen shirt M Red')).toBeDefined();
        expect(screen.getByText('€19.99 each')).toBeDefined();
        expect(screen.getByText('€39.98')).toBeDefined();
      });

      it('should let the shopper change the quantity', () => {
        expect((CartItemQuantityForm as Mock).mock.calls[0]?.[0]).toStrictEqual(
          {
            cartId: CartFixtures.any.id,
            cartItemId: ITEM_FIXTURE.id,
            itemName: 'Linen shirt M Red',
            quantity: 2,
          },
        );
      });

      it('should let the shopper delete it', () => {
        expect(
          (CartItemDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          cartId: CartFixtures.any.id,
          cartItemId: ITEM_FIXTURE.id,
          itemName: 'Linen shirt M Red',
        });
      });
    });
  });

  describe('having a deleted variant with the title of its product', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderRow({
          ...(CartFixtures.withDeletedVariant.items[0] as CartItem),
          variantTitle: 'Linen shirt',
        });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say that it is no longer sold', () => {
        expect(screen.getByText('This is no longer sold.')).toBeDefined();
      });

      it('should show its title once, without a link and without a price', () => {
        expect(screen.getAllByText('Linen shirt')).toHaveLength(1);
        expect(screen.queryByRole('link')).toBeNull();
        expect(screen.queryByText(/€/)).toBeNull();
      });
    });
  });
});
