import { CartShippingMethodIssue } from '@pimiento/backend-cart-application';
import { CartShippingMethodIssue as CartShippingMethodIssueMessage } from '@pimiento/backend-cart-grpc';

export const CART_SHIPPING_METHOD_ISSUE_MESSAGES: Readonly<
  Record<CartShippingMethodIssue, CartShippingMethodIssueMessage>
> = {
  [CartShippingMethodIssue.priceNotFound]:
    CartShippingMethodIssueMessage.CART_SHIPPING_METHOD_ISSUE_PRICE_NOT_FOUND,
  [CartShippingMethodIssue.shippingAddressNotCovered]:
    CartShippingMethodIssueMessage.CART_SHIPPING_METHOD_ISSUE_SHIPPING_ADDRESS_NOT_COVERED,
  [CartShippingMethodIssue.shippingOptionNotFound]:
    CartShippingMethodIssueMessage.CART_SHIPPING_METHOD_ISSUE_SHIPPING_OPTION_NOT_FOUND,
  [CartShippingMethodIssue.shippingProfileNotUsed]:
    CartShippingMethodIssueMessage.CART_SHIPPING_METHOD_ISSUE_SHIPPING_PROFILE_NOT_USED,
};
