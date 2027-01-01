import { type Cart } from '../models/Cart.js';
import { CartIssue } from '../models/CartIssue.js';
import { type CartItem } from '../models/CartItem.js';
import { type CartResolutionContext } from '../models/CartResolutionContext.js';
import { type CartShippingMethod } from '../models/CartShippingMethod.js';
import { type ResolvedCart } from '../models/ResolvedCart.js';
import { type ResolvedCartItem } from '../models/ResolvedCartItem.js';
import { type ResolvedCartShippingMethod } from '../models/ResolvedCartShippingMethod.js';
import { buildResolvedCart } from './buildResolvedCart.js';
import { resolveCartItem } from './resolveCartItem.js';
import { resolveCartShippingMethod } from './resolveCartShippingMethod.js';

function findIssues(cart: Cart, context: CartResolutionContext): CartIssue[] {
  const issues: CartIssue[] = [];

  if (context.currency === null) {
    issues.push(CartIssue.countryNotServed);
  }

  if (cart.items.length === 0) {
    issues.push(CartIssue.noItems);
  } else if (cart.shippingAddress === null) {
    issues.push(CartIssue.shippingAddressMissing);
  }

  return issues;
}

/** Decides both what an open cart shows as wrong and what stops its completion. */
export function resolveCart(
  cart: Cart,
  context: CartResolutionContext,
): ResolvedCart {
  const items: ResolvedCartItem[] = cart.items.map(
    (item: CartItem): ResolvedCartItem => resolveCartItem(cart, item, context),
  );

  return buildResolvedCart(cart, {
    currency: context.currency,
    issues: findIssues(cart, context),
    items,
    shippingMethods: cart.shippingMethods.map(
      (shippingMethod: CartShippingMethod): ResolvedCartShippingMethod =>
        resolveCartShippingMethod(cart, shippingMethod, items, context),
    ),
  });
}
