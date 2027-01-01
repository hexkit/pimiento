import {
  type CartIssue,
  type CartItemIssue,
  type CartShippingMethodIssue,
  type Currency,
  type ResolvedCart,
  type ResolvedCartItem,
  type ResolvedCartShippingMethod,
} from '@pimiento/backend-cart-application';
import {
  type Cart as CartMessage,
  type CartIssue as CartIssueMessage,
  type CartItem as CartItemMessage,
  type CartItemIssue as CartItemIssueMessage,
  type CartShippingMethod as CartShippingMethodMessage,
  type CartShippingMethodIssue as CartShippingMethodIssueMessage,
} from '@pimiento/backend-cart-grpc';

import { CART_ISSUE_MESSAGES } from '../data/cartIssueMessages.js';
import { CART_ITEM_ISSUE_MESSAGES } from '../data/cartItemIssueMessages.js';
import { CART_SHIPPING_METHOD_ISSUE_MESSAGES } from '../data/cartShippingMethodIssueMessages.js';
import { buildCartAddressMessage } from './buildCartAddressMessage.js';
import { buildCartMoneyMessage } from './buildCartMoneyMessage.js';

function buildItemMessage(
  item: ResolvedCartItem,
  currency: Currency | null,
  isCompleted: boolean,
): CartItemMessage {
  return {
    id: item.id,
    issues: item.issues.map(
      (issue: CartItemIssue): CartItemIssueMessage =>
        CART_ITEM_ISSUE_MESSAGES[issue],
    ),
    productId: item.productId,
    productTitle: item.productTitle,
    productVariantId: item.productVariantId,
    quantity: item.quantity,
    shippingProfileId: item.shippingProfileId ?? undefined,
    sku: isCompleted ? (item.sku ?? undefined) : undefined,
    subtotal: buildCartMoneyMessage(item.subtotal, currency),
    thumbnail: item.thumbnail ?? undefined,
    unitPrice: buildCartMoneyMessage(item.unitPrice, currency),
    variantTitle: item.variantTitle,
  };
}

function buildShippingMethodMessage(
  shippingMethod: ResolvedCartShippingMethod,
  currency: Currency | null,
): CartShippingMethodMessage {
  return {
    amount: buildCartMoneyMessage(shippingMethod.amount, currency),
    id: shippingMethod.id,
    issues: shippingMethod.issues.map(
      (issue: CartShippingMethodIssue): CartShippingMethodIssueMessage =>
        CART_SHIPPING_METHOD_ISSUE_MESSAGES[issue],
    ),
    name: shippingMethod.name,
    shippingOptionId: shippingMethod.shippingOptionId,
    shippingProfileId: shippingMethod.shippingProfileId,
  };
}

export function buildCartMessage(cart: ResolvedCart): CartMessage {
  return {
    billingAddress: buildCartAddressMessage(cart.billingAddress),
    completedAt: cart.completedAt ?? undefined,
    countryCode: cart.countryCode,
    createdAt: cart.createdAt,
    currency: cart.currency ?? undefined,
    id: cart.id,
    issues: cart.issues.map(
      (issue: CartIssue): CartIssueMessage => CART_ISSUE_MESSAGES[issue],
    ),
    items: cart.items.map((item: ResolvedCartItem): CartItemMessage =>
      buildItemMessage(item, cart.currency, cart.completedAt !== null),
    ),
    itemsSubtotal: buildCartMoneyMessage(cart.itemsSubtotal, cart.currency),
    shippingAddress: buildCartAddressMessage(cart.shippingAddress),
    shippingMethods: cart.shippingMethods.map(
      (shippingMethod: ResolvedCartShippingMethod): CartShippingMethodMessage =>
        buildShippingMethodMessage(shippingMethod, cart.currency),
    ),
    shippingSubtotal: buildCartMoneyMessage(
      cart.shippingSubtotal,
      cart.currency,
    ),
    storeId: cart.storeId,
    total: buildCartMoneyMessage(cart.total, cart.currency),
    updatedAt: cart.updatedAt,
    userId: cart.userId,
  };
}
