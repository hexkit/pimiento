import { CartItemIssue } from '@pimiento/backend-cart-grpc';
import { type CartItemIssue as HttpCartItemIssue } from '@pimiento/backend-http';

export function buildHttpCartItemIssue(
  issue: CartItemIssue,
): HttpCartItemIssue {
  switch (issue) {
    case CartItemIssue.CART_ITEM_ISSUE_PRICE_NOT_FOUND:
      return 'price-not-found';
    case CartItemIssue.CART_ITEM_ISSUE_PRODUCT_NOT_PUBLISHED:
      return 'product-not-published';
    case CartItemIssue.CART_ITEM_ISSUE_PRODUCT_VARIANT_NOT_FOUND:
      return 'product-variant-not-found';
    case CartItemIssue.CART_ITEM_ISSUE_SHIPPING_METHOD_MISSING:
      return 'shipping-method-missing';
    case CartItemIssue.CART_ITEM_ISSUE_SHIPPING_PROFILE_NOT_FOUND:
      return 'shipping-profile-not-found';
    case CartItemIssue.CART_ITEM_ISSUE_UNSPECIFIED:
    case CartItemIssue.UNRECOGNIZED:
      throw new Error(
        `The cart service answered with the cart item issue ${issue}`,
      );
  }
}
