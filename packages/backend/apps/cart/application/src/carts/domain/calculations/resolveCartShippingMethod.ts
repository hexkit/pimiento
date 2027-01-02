import { type ShippingOption } from '../../../fulfillment/domain/models/ShippingOption.js';
import { type Cart } from '../models/Cart.js';
import { type CartResolutionContext } from '../models/CartResolutionContext.js';
import { type CartShippingMethod } from '../models/CartShippingMethod.js';
import { CartShippingMethodIssue } from '../models/CartShippingMethodIssue.js';
import { type MoneyAmount } from '../models/MoneyAmount.js';
import { type ResolvedCartItem } from '../models/ResolvedCartItem.js';
import { type ResolvedCartShippingMethod } from '../models/ResolvedCartShippingMethod.js';
import { findRoundedPrice } from './findRoundedPrice.js';

function findProfileIssues(
  shippingProfileId: string,
  items: readonly ResolvedCartItem[],
): CartShippingMethodIssue[] {
  return items.some(
    (item: ResolvedCartItem): boolean =>
      item.shippingProfileId === shippingProfileId,
  )
    ? []
    : [CartShippingMethodIssue.shippingProfileNotUsed];
}

function findShippingOptionAmount(
  shippingOption: ShippingOption,
  { currency, pricesByPriceSetId }: CartResolutionContext,
): MoneyAmount | null {
  return currency === null
    ? null
    : findRoundedPrice(
        pricesByPriceSetId.get(shippingOption.priceSetId) ?? [],
        currency,
      );
}

export function resolveCartShippingMethod(
  cart: Cart,
  shippingMethod: CartShippingMethod,
  items: readonly ResolvedCartItem[],
  context: CartResolutionContext,
): ResolvedCartShippingMethod {
  const shippingOption: ShippingOption | undefined =
    context.shippingOptionById.get(shippingMethod.shippingOptionId);

  if (shippingOption?.storeId !== cart.storeId) {
    return {
      ...shippingMethod,
      amount: null,
      issues: [
        CartShippingMethodIssue.shippingOptionNotFound,
        ...findProfileIssues(shippingMethod.shippingProfileId, items),
      ],
    };
  }

  const amount: MoneyAmount | null = findShippingOptionAmount(
    shippingOption,
    context,
  );
  const issues: CartShippingMethodIssue[] = [];

  if (!context.coveringServiceZoneIds.has(shippingOption.serviceZoneId)) {
    issues.push(CartShippingMethodIssue.shippingAddressNotCovered);
  }

  if (context.currency !== null && amount === null) {
    issues.push(CartShippingMethodIssue.priceNotFound);
  }

  issues.push(...findProfileIssues(shippingOption.shippingProfileId, items));

  return {
    amount,
    id: shippingMethod.id,
    issues,
    name: shippingOption.name,
    originAddress: null,
    shippingOptionId: shippingOption.id,
    shippingProfileId: shippingOption.shippingProfileId,
    stockLocationId: shippingOption.stockLocationId,
  };
}
