import { type TaxableItem } from '../../../taxes/domain/models/TaxableItem.js';
import { type TaxableOrder } from '../../../taxes/domain/models/TaxableOrder.js';
import { type TaxableShippingMethod } from '../../../taxes/domain/models/TaxableShippingMethod.js';
import { type ResolvedCart } from '../models/ResolvedCart.js';
import { type ResolvedCartItem } from '../models/ResolvedCartItem.js';
import { type ResolvedCartShippingMethod } from '../models/ResolvedCartShippingMethod.js';

function buildTaxableShippingMethods(
  shippingMethods: readonly ResolvedCartShippingMethod[],
): TaxableShippingMethod[] {
  return shippingMethods.flatMap(
    ({
      amount,
      id,
      originAddress,
    }: ResolvedCartShippingMethod): TaxableShippingMethod[] =>
      amount === null || originAddress === null
        ? []
        : [{ amount, id, origin: originAddress }],
  );
}

function buildTaxableItems({
  items,
  shippingMethods,
}: ResolvedCart): TaxableItem[] {
  return items.flatMap((item: ResolvedCartItem): TaxableItem[] => {
    const shippingMethod: ResolvedCartShippingMethod | undefined =
      shippingMethods.find(
        ({ shippingProfileId }: ResolvedCartShippingMethod): boolean =>
          shippingProfileId === item.shippingProfileId,
      );

    return item.subtotal === null || shippingMethod === undefined
      ? []
      : [
          {
            amount: item.subtotal,
            id: item.id,
            quantity: item.quantity,
            shippingMethodId: shippingMethod.id,
            taxClassId: item.taxClassId,
          },
        ];
  });
}

/** Nothing when the cart lacks a part that its taxes need. */
export function buildTaxableOrder(
  cart: ResolvedCart,
  taxedOn: string,
): TaxableOrder | null {
  const {
    billingAddress,
    currency,
    pricesIncludeTax,
    shippingAddress,
  }: ResolvedCart = cart;
  const items: TaxableItem[] = buildTaxableItems(cart);
  const shippingMethods: TaxableShippingMethod[] = buildTaxableShippingMethods(
    cart.shippingMethods,
  );

  return currency === null ||
    pricesIncludeTax === null ||
    shippingAddress === null ||
    items.length < cart.items.length ||
    shippingMethods.length < cart.shippingMethods.length
    ? null
    : {
        buyerAddress: billingAddress ?? shippingAddress,
        currency,
        destination: shippingAddress,
        items,
        pricesIncludeTax,
        shippingMethods,
        storeId: cart.storeId,
        taxedOn,
      };
}
