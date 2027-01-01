import { CartShippingMethodIssue } from '@pimiento/backend-cart-grpc';
import { type CartShippingMethodIssue as HttpCartShippingMethodIssue } from '@pimiento/backend-http';

export function buildHttpCartShippingMethodIssue(
  issue: CartShippingMethodIssue,
): HttpCartShippingMethodIssue {
  switch (issue) {
    case CartShippingMethodIssue.CART_SHIPPING_METHOD_ISSUE_PRICE_NOT_FOUND:
      return 'price-not-found';
    case CartShippingMethodIssue.CART_SHIPPING_METHOD_ISSUE_SHIPPING_ADDRESS_NOT_COVERED:
      return 'shipping-address-not-covered';
    case CartShippingMethodIssue.CART_SHIPPING_METHOD_ISSUE_SHIPPING_OPTION_NOT_FOUND:
      return 'shipping-option-not-found';
    case CartShippingMethodIssue.CART_SHIPPING_METHOD_ISSUE_SHIPPING_PROFILE_NOT_USED:
      return 'shipping-profile-not-used';
    case CartShippingMethodIssue.CART_SHIPPING_METHOD_ISSUE_UNSPECIFIED:
    case CartShippingMethodIssue.UNRECOGNIZED:
      throw new Error(
        `The cart service answered with the cart shipping method issue ${issue}`,
      );
  }
}
