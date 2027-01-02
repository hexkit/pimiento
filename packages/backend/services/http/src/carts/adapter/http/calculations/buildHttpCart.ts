import {
  type Cart,
  type CartItem,
  type CartShippingMethod,
} from '@pimiento/backend-cart-grpc';
import {
  type Cart as HttpCart,
  type CartItem as HttpCartItem,
  type CartShippingMethod as HttpCartShippingMethod,
} from '@pimiento/backend-http';

import { buildHttpCartAddress } from './buildHttpCartAddress.js';
import { buildHttpCartIssue } from './buildHttpCartIssue.js';
import { buildHttpCartItemIssue } from './buildHttpCartItemIssue.js';
import { buildHttpCartMoney } from './buildHttpCartMoney.js';
import { buildHttpCartShippingMethodIssue } from './buildHttpCartShippingMethodIssue.js';
import { buildHttpCartTaxes } from './buildHttpCartTaxes.js';

function buildHttpCartItem(item: CartItem): HttpCartItem {
  return {
    id: item.id,
    issues: item.issues.map(buildHttpCartItemIssue),
    productId: item.productId,
    productTitle: item.productTitle,
    productVariantId: item.productVariantId,
    quantity: item.quantity,
    shippingProfileId: item.shippingProfileId ?? null,
    subtotal: buildHttpCartMoney(item.subtotal),
    thumbnail: item.thumbnail ?? null,
    unitPrice: buildHttpCartMoney(item.unitPrice),
    variantTitle: item.variantTitle,
  };
}

function buildHttpCartShippingMethod(
  shippingMethod: CartShippingMethod,
): HttpCartShippingMethod {
  return {
    amount: buildHttpCartMoney(shippingMethod.amount),
    id: shippingMethod.id,
    issues: shippingMethod.issues.map(buildHttpCartShippingMethodIssue),
    name: shippingMethod.name,
    shippingOptionId: shippingMethod.shippingOptionId,
    shippingProfileId: shippingMethod.shippingProfileId,
  };
}

export function buildHttpCart(
  cart: Cart | undefined,
  storeName: string | null,
): HttpCart {
  if (cart?.createdAt === undefined) {
    throw new Error(
      'The cart service answered without a cart, or without its creation date',
    );
  }

  return {
    billingAddress: buildHttpCartAddress(cart.billingAddress),
    completedAt: cart.completedAt?.toISOString() ?? null,
    countryCode: cart.countryCode,
    createdAt: cart.createdAt.toISOString(),
    currency:
      cart.currency === undefined
        ? null
        : {
            code: cart.currency.code,
            decimalDigits: cart.currency.decimalDigits,
          },
    id: cart.id,
    issues: cart.issues.map(buildHttpCartIssue),
    items: cart.items.map(buildHttpCartItem),
    itemsSubtotal: buildHttpCartMoney(cart.itemsSubtotal),
    pricesIncludeTax: cart.pricesIncludeTax ?? null,
    shippingAddress: buildHttpCartAddress(cart.shippingAddress),
    shippingMethods: cart.shippingMethods.map(buildHttpCartShippingMethod),
    shippingSubtotal: buildHttpCartMoney(cart.shippingSubtotal),
    store: { id: cart.storeId, name: storeName },
    taxes: buildHttpCartTaxes(cart.taxes),
    total: buildHttpCartMoney(cart.total),
  };
}
