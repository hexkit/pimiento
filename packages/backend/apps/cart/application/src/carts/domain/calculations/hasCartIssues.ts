import { type ResolvedCart } from '../models/ResolvedCart.js';
import { type ResolvedCartItem } from '../models/ResolvedCartItem.js';
import { type ResolvedCartShippingMethod } from '../models/ResolvedCartShippingMethod.js';

export function hasCartIssues(cart: ResolvedCart): boolean {
  return (
    cart.issues.length > 0 ||
    cart.items.some(
      (item: ResolvedCartItem): boolean => item.issues.length > 0,
    ) ||
    cart.shippingMethods.some(
      (shippingMethod: ResolvedCartShippingMethod): boolean =>
        shippingMethod.issues.length > 0,
    )
  );
}
