import { type CartShippingOption } from '../models/CartShippingOption.js';

/** Orders by name and then by identifier. */
export function compareCartShippingOptions(
  cartShippingOption: CartShippingOption,
  otherCartShippingOption: CartShippingOption,
): number {
  return (
    cartShippingOption.name.localeCompare(otherCartShippingOption.name) ||
    cartShippingOption.id.localeCompare(otherCartShippingOption.id)
  );
}
