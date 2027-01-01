import { type Cart } from './Cart.js';
import { type CartIssue } from './CartIssue.js';
import { type MoneyAmount } from './MoneyAmount.js';
import { type ResolvedCartItem } from './ResolvedCartItem.js';
import { type ResolvedCartShippingMethod } from './ResolvedCartShippingMethod.js';

export interface ResolvedCart extends Cart {
  readonly issues: readonly CartIssue[];
  readonly items: readonly ResolvedCartItem[];
  readonly itemsSubtotal: MoneyAmount | null;
  readonly shippingMethods: readonly ResolvedCartShippingMethod[];
  readonly shippingSubtotal: MoneyAmount | null;
  readonly total: MoneyAmount | null;
}
