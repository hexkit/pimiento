import { type CartItem } from './CartItem.js';
import { type CartItemIssue } from './CartItemIssue.js';
import { type MoneyAmount } from './MoneyAmount.js';

export interface ResolvedCartItem extends CartItem {
  readonly issues: readonly CartItemIssue[];
  readonly subtotal: MoneyAmount | null;
}
