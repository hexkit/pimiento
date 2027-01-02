import { CART_PATH } from '../../carts/data/cartPath.ts';
import { type CheckoutStep } from '../models/CheckoutStep.ts';

export function buildCheckoutHref(cartId: string, step?: CheckoutStep): string {
  const path: string = `${CART_PATH}/${encodeURIComponent(cartId)}/checkout`;

  return step === undefined ? path : `${path}?step=${step}`;
}
