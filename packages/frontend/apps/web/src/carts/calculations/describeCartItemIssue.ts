import { type CartItemIssue } from '@pimiento/backend-http';

/** Answers nothing for an issue that the cart page cannot fix. */
export function describeCartItemIssue(
  issue: CartItemIssue,
): string | undefined {
  switch (issue) {
    case 'price-not-found':
      return 'This has no price in the country of the cart.';
    case 'product-not-published':
      return 'The store does not sell this now.';
    case 'product-variant-not-found':
      return 'This is no longer sold.';
    case 'shipping-method-missing':
      return undefined;
    case 'shipping-profile-not-found':
      return 'This cannot be sent yet.';
  }
}
