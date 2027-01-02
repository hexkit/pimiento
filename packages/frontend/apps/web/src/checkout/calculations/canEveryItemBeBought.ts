import {
  type Cart,
  type CartItem,
  type CartItemIssue,
} from '@pimiento/backend-http';

/** No address and no shipping method changes the answer. */
export function canEveryItemBeBought(cart: Cart): boolean {
  return (
    !cart.issues.includes('country-not-served') &&
    cart.items.every(({ issues }: CartItem): boolean =>
      issues.every(
        (issue: CartItemIssue): boolean => issue === 'shipping-method-missing',
      ),
    )
  );
}
