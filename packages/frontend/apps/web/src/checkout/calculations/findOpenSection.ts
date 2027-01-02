import { type Cart } from '@pimiento/backend-http';

import { type CheckoutSection } from '../models/CheckoutSection.ts';
import { type CheckoutStep } from '../models/CheckoutStep.ts';
import { canEveryItemBeBought } from './canEveryItemBeBought.ts';
import { isDeliveryChosen } from './isDeliveryChosen.ts';

/** The first section that is not done, unless the shopper asks to change an earlier one. */
export function findOpenSection(
  cart: Cart,
  step: CheckoutStep | undefined,
): CheckoutSection {
  if (!canEveryItemBeBought(cart)) {
    return 'items';
  }

  const isAddressDone: boolean =
    cart.shippingAddress !== null &&
    (!cart.issues.includes('address-incomplete') || step === 'delivery');

  if (!isAddressDone || step === 'address') {
    return 'address';
  }

  return !isDeliveryChosen(cart) || step === 'delivery' ? 'delivery' : 'review';
}
