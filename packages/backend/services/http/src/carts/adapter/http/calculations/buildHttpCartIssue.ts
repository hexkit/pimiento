import { CartIssue } from '@pimiento/backend-cart-grpc';
import { type CartIssue as HttpCartIssue } from '@pimiento/backend-http';

export function buildHttpCartIssue(issue: CartIssue): HttpCartIssue {
  switch (issue) {
    case CartIssue.CART_ISSUE_ADDRESS_INCOMPLETE:
      return 'address-incomplete';
    case CartIssue.CART_ISSUE_AMOUNT_TOO_LARGE:
      return 'amount-too-large';
    case CartIssue.CART_ISSUE_COUNTRY_NOT_SERVED:
      return 'country-not-served';
    case CartIssue.CART_ISSUE_NO_ITEMS:
      return 'no-items';
    case CartIssue.CART_ISSUE_SHIPPING_ADDRESS_MISSING:
      return 'shipping-address-missing';
    case CartIssue.CART_ISSUE_TAXES_UNKNOWN:
      return 'taxes-unknown';
    case CartIssue.CART_ISSUE_UNSPECIFIED:
    case CartIssue.UNRECOGNIZED:
      throw new Error(`The cart service answered with the cart issue ${issue}`);
  }
}
