import { type Cart } from '@pimiento/backend-http';

import { type CartCountryAgreement } from '../models/CartCountryAgreement.ts';
import { type CartCountryQuestion } from '../models/CartCountryQuestion.ts';

/** What the shopper has not agreed to yet, if anything, for the cart to be for the country. */
export function findCartCountryQuestion(
  cart: Cart,
  countryCode: string,
  agreement: CartCountryAgreement,
): CartCountryQuestion | undefined {
  const isShippingAddressRemoved: boolean = cart.shippingAddress !== null;

  if (
    cart.countryCode === countryCode ||
    agreement === 'country-and-address' ||
    (agreement === 'country' && !isShippingAddressRemoved)
  ) {
    return undefined;
  }

  return { cartCountryCode: cart.countryCode, isShippingAddressRemoved };
}
