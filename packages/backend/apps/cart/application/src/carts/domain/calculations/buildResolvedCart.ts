import { type Currency } from '../../../prices/domain/models/Currency.js';
import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { type Cart } from '../models/Cart.js';
import { CartIssue } from '../models/CartIssue.js';
import { type MoneyAmount } from '../models/MoneyAmount.js';
import { type ResolvedCart } from '../models/ResolvedCart.js';
import { type ResolvedCartItem } from '../models/ResolvedCartItem.js';
import { type ResolvedCartShippingMethod } from '../models/ResolvedCartShippingMethod.js';
import { isTooLargeAmount } from './isTooLargeAmount.js';
import { omitTooLargeAmount } from './omitTooLargeAmount.js';
import { sumAmounts } from './sumAmounts.js';

export interface ResolvedCartParts {
  readonly currency: Currency | null;
  readonly issues: readonly CartIssue[];
  readonly items: readonly ResolvedCartItem[];
  readonly pricesIncludeTax: boolean | null;
  readonly shippingMethods: readonly ResolvedCartShippingMethod[];
  readonly taxes: readonly Tax[] | null;
}

export function buildResolvedCart(
  cart: Cart,
  {
    currency,
    issues,
    items,
    pricesIncludeTax,
    shippingMethods,
    taxes,
  }: ResolvedCartParts,
): ResolvedCart {
  const itemSubtotals: (MoneyAmount | null)[] = items.map(
    (item: ResolvedCartItem): MoneyAmount | null => item.subtotal,
  );
  const shippingAmounts: (MoneyAmount | null)[] = shippingMethods.map(
    (shippingMethod: ResolvedCartShippingMethod): MoneyAmount | null =>
      shippingMethod.amount,
  );
  const itemsSubtotal: MoneyAmount | null =
    currency === null
      ? null
      : sumAmounts(itemSubtotals, currency.decimalDigits);
  const shippingSubtotal: MoneyAmount | null =
    currency === null
      ? null
      : sumAmounts(shippingAmounts, currency.decimalDigits);
  const sumBeforeTaxes: MoneyAmount | null =
    currency === null
      ? null
      : sumAmounts([itemsSubtotal, shippingSubtotal], currency.decimalDigits);
  const hasTooLargeAmount: boolean = [
    ...itemSubtotals,
    ...shippingAmounts,
    itemsSubtotal,
    shippingSubtotal,
    sumBeforeTaxes,
  ].some(isTooLargeAmount);

  return {
    ...cart,
    currency,
    issues: hasTooLargeAmount ? [...issues, CartIssue.amountTooLarge] : issues,
    items: items.map((item: ResolvedCartItem): ResolvedCartItem => ({
      ...item,
      subtotal: omitTooLargeAmount(item.subtotal),
    })),
    itemsSubtotal: omitTooLargeAmount(itemsSubtotal),
    pricesIncludeTax,
    shippingMethods: shippingMethods.map(
      (
        shippingMethod: ResolvedCartShippingMethod,
      ): ResolvedCartShippingMethod => ({
        ...shippingMethod,
        amount: omitTooLargeAmount(shippingMethod.amount),
      }),
    ),
    shippingSubtotal: omitTooLargeAmount(shippingSubtotal),
    taxes,
  };
}
