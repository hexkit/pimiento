import { CartIssue } from '@pimiento/backend-cart-application';
import { CartIssue as CartIssueMessage } from '@pimiento/backend-cart-grpc';

export const CART_ISSUE_MESSAGES: Readonly<
  Record<CartIssue, CartIssueMessage>
> = {
  [CartIssue.amountTooLarge]: CartIssueMessage.CART_ISSUE_AMOUNT_TOO_LARGE,
  [CartIssue.countryNotServed]: CartIssueMessage.CART_ISSUE_COUNTRY_NOT_SERVED,
  [CartIssue.noItems]: CartIssueMessage.CART_ISSUE_NO_ITEMS,
  [CartIssue.shippingAddressMissing]:
    CartIssueMessage.CART_ISSUE_SHIPPING_ADDRESS_MISSING,
};
