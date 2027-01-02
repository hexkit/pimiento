import {
  type CartIssue,
  type CartItemIssue,
  type CartShippingMethodIssue,
  type Currency,
  type ResolvedCart,
  type ResolvedCartItem,
  type ResolvedCartShippingMethod,
  type StockLocationAddress,
  type Tax,
  type TaxLine,
} from '@pimiento/backend-cart-application';
import {
  type Cart as CartMessage,
  type CartIssue as CartIssueMessage,
  type CartItem as CartItemMessage,
  type CartItemIssue as CartItemIssueMessage,
  type CartOriginAddress as CartOriginAddressMessage,
  type CartShippingMethod as CartShippingMethodMessage,
  type CartShippingMethodIssue as CartShippingMethodIssueMessage,
  type CartTax as CartTaxMessage,
  type CartTaxes as CartTaxesMessage,
  type CartTaxLine as CartTaxLineMessage,
} from '@pimiento/backend-cart-grpc';

import { CART_ISSUE_MESSAGES } from '../data/cartIssueMessages.js';
import { CART_ITEM_ISSUE_MESSAGES } from '../data/cartItemIssueMessages.js';
import { CART_SHIPPING_METHOD_ISSUE_MESSAGES } from '../data/cartShippingMethodIssueMessages.js';
import { buildCartAddressMessage } from './buildCartAddressMessage.js';
import { buildCartMoneyMessage } from './buildCartMoneyMessage.js';
import { buildCartTaxLineMessage } from './buildCartTaxLineMessage.js';
import { buildCartTaxMessage } from './buildCartTaxMessage.js';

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

function buildOriginAddressMessage(
  address: StockLocationAddress,
): CartOriginAddressMessage {
  return {
    city: address.city ?? undefined,
    countryCode: address.countryCode,
    postalCode: address.postalCode ?? undefined,
    provinceCode: address.provinceCode ?? undefined,
  };
}

function buildShippingMethodMessage(
  shippingMethod: ResolvedCartShippingMethod,
  currency: Currency | null,
  isCompleted: boolean,
): CartShippingMethodMessage {
  return {
    amount: buildCartMoneyMessage(shippingMethod.amount, currency),
    id: shippingMethod.id,
    issues: shippingMethod.issues.map(
      (issue: CartShippingMethodIssue): CartShippingMethodIssueMessage =>
        CART_SHIPPING_METHOD_ISSUE_MESSAGES[issue],
    ),
    name: shippingMethod.name,
    originAddress:
      isCompleted && shippingMethod.originAddress !== null
        ? buildOriginAddressMessage(shippingMethod.originAddress)
        : undefined,
    shippingOptionId: shippingMethod.shippingOptionId,
    shippingProfileId: shippingMethod.shippingProfileId,
    stockLocationId: isCompleted
      ? (shippingMethod.stockLocationId ?? undefined)
      : undefined,
  };
}

function buildTaxesMessage(cart: ResolvedCart): CartTaxesMessage | undefined {
  return cart.taxes === null || cart.taxedOn === null
    ? undefined
    : {
        taxedOn: cart.taxedOn,
        taxes: cart.taxes.map((tax: Tax): CartTaxMessage =>
          buildCartTaxMessage(tax, cart.currency),
        ),
      };
}

function buildTaxLineMessages(
  cart: ResolvedCart,
  isCompleted: boolean,
): CartTaxLineMessage[] {
  return isCompleted && cart.taxLines !== null
    ? cart.taxLines.map((taxLine: TaxLine): CartTaxLineMessage =>
        buildCartTaxLineMessage(taxLine, cart.currency),
      )
    : [];
}

export function buildCartMessage(cart: ResolvedCart): CartMessage {
  const isCompleted: boolean = cart.completedAt !== null;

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
      buildItemMessage(item, cart.currency, isCompleted),
    ),
    itemsSubtotal: buildCartMoneyMessage(cart.itemsSubtotal, cart.currency),
    pricesIncludeTax: cart.pricesIncludeTax ?? undefined,
    shippingAddress: buildCartAddressMessage(cart.shippingAddress),
    shippingMethods: cart.shippingMethods.map(
      (shippingMethod: ResolvedCartShippingMethod): CartShippingMethodMessage =>
        buildShippingMethodMessage(shippingMethod, cart.currency, isCompleted),
    ),
    shippingSubtotal: buildCartMoneyMessage(
      cart.shippingSubtotal,
      cart.currency,
    ),
    storeId: cart.storeId,
    taxes: buildTaxesMessage(cart),
    taxLines: buildTaxLineMessages(cart, isCompleted),
    total: buildCartMoneyMessage(cart.total, cart.currency),
    updatedAt: cart.updatedAt,
    userId: cart.userId,
  };
}
