import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/updateCartItem.ts'), () => ({
  updateCartItem: vitest.fn(),
}));

import {
  cleanup,
  render,
  type RenderResult,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { updateCartItem } from '../actions/updateCartItem.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { CartItemQuantityForm } from './CartItemQuantityForm.tsx';

function buildForm(quantity: number): React.JSX.Element {
  return (
    <CartItemQuantityForm
      cartId={CartFixtures.any.id}
      cartItemId={CartFixtures.anyItem.id}
      itemName={CartFixtures.anyItem.variantTitle}
      quantity={quantity}
    />
  );
}

async function submitFourUnits(): Promise<void> {
  const quantityField: HTMLElement = screen.getByLabelText('Quantity');

  await userEvent.clear(quantityField);
  await userEvent.type(quantityField, '4');
  await userEvent.click(
    screen.getByRole('button', { name: 'Update Linen shirt M Red' }),
  );
}

function readSentFields(): unknown {
  return Object.fromEntries(
    (updateCartItem as Mock<typeof updateCartItem>).mock.calls[0]?.[1] ?? [],
  );
}

function readQuantity(): string {
  return screen.getByLabelText<HTMLInputElement>('Quantity').value;
}

describe(CartItemQuantityForm, () => {
  describe('when submitted, and updateCartItem() resolves a success', () => {
    beforeAll(async () => {
      (updateCartItem as Mock<typeof updateCartItem>).mockResolvedValueOnce({
        failureCode: undefined,
      });
      render(buildForm(2));

      await submitFourUnits();
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should send the quantity of the item', () => {
      expect(readSentFields()).toStrictEqual({
        cartId: CartFixtures.any.id,
        cartItemId: CartFixtures.anyItem.id,
        quantity: '4',
      });
    });

    it('should show no failure', () => {
      expect(screen.queryByRole('alert')).toBeNull();
    });
  });

  describe('when submitted, and updateCartItem() resolves a failure', () => {
    beforeAll(async () => {
      (updateCartItem as Mock<typeof updateCartItem>).mockResolvedValueOnce({
        failureCode: 'cart-item-not-found',
      });
      render(buildForm(2));

      await submitFourUnits();
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should show the failure and keep the quantity that was typed', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'We could not find that item in your cart.',
      );
      expect(readQuantity()).toBe('4');
    });
  });

  describe('when rendered again with another quantity', () => {
    beforeAll(() => {
      const { rerender }: RenderResult = render(buildForm(2));

      rerender(buildForm(7));
    });

    afterAll(() => {
      cleanup();
    });

    it('should show it', () => {
      expect(readQuantity()).toBe('7');
    });
  });
});
