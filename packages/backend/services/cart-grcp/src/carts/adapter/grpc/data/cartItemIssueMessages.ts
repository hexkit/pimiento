import { CartItemIssue } from '@pimiento/backend-cart-application';
import { CartItemIssue as CartItemIssueMessage } from '@pimiento/backend-cart-grpc';

export const CART_ITEM_ISSUE_MESSAGES: Readonly<
  Record<CartItemIssue, CartItemIssueMessage>
> = {
  [CartItemIssue.priceNotFound]:
    CartItemIssueMessage.CART_ITEM_ISSUE_PRICE_NOT_FOUND,
  [CartItemIssue.productNotPublished]:
    CartItemIssueMessage.CART_ITEM_ISSUE_PRODUCT_NOT_PUBLISHED,
  [CartItemIssue.productVariantNotFound]:
    CartItemIssueMessage.CART_ITEM_ISSUE_PRODUCT_VARIANT_NOT_FOUND,
  [CartItemIssue.shippingMethodMissing]:
    CartItemIssueMessage.CART_ITEM_ISSUE_SHIPPING_METHOD_MISSING,
  [CartItemIssue.shippingProfileNotFound]:
    CartItemIssueMessage.CART_ITEM_ISSUE_SHIPPING_PROFILE_NOT_FOUND,
};
