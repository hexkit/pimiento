import { type Cart } from '../models/Cart.js';
import { type CartItem } from '../models/CartItem.js';
import { type CartShippingMethod } from '../models/CartShippingMethod.js';
import { type ResolvedCart } from '../models/ResolvedCart.js';
import { type ResolvedCartItem } from '../models/ResolvedCartItem.js';
import { type ResolvedCartShippingMethod } from '../models/ResolvedCartShippingMethod.js';
import { buildResolvedCart } from './buildResolvedCart.js';
import { calculateItemSubtotal } from './calculateItemSubtotal.js';
import { sumTaxLines } from './sumTaxLines.js';

/** Answers only what the cart kept when it was completed. */
export function resolveCompletedCart(cart: Cart): ResolvedCart {
  return buildResolvedCart(cart, {
    currency: cart.currency,
    issues: [],
    items: cart.items.map((item: CartItem): ResolvedCartItem => ({
      ...item,
      issues: [],
      subtotal: calculateItemSubtotal(
        item.unitPrice,
        item.quantity,
        cart.currency,
      ),
      taxClassId: null,
    })),
    pricesIncludeTax: cart.pricesIncludeTax,
    shippingMethods: cart.shippingMethods.map(
      (shippingMethod: CartShippingMethod): ResolvedCartShippingMethod => ({
        ...shippingMethod,
        issues: [],
      }),
    ),
    taxes: cart.taxLines === null ? null : sumTaxLines(cart.taxLines),
  });
}
