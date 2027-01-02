import {
  type Cart,
  type CartIssue,
  type CartItem,
  type CartItemIssue,
} from '@pimiento/backend-http';

import { describeCartIssue } from '../../carts/calculations/describeCartIssue.ts';
import { describeCartItemIssue } from '../../carts/calculations/describeCartItemIssue.ts';
import { type CheckoutIssue } from '../models/CheckoutIssue.ts';
import { buildCartItemName } from './buildCartItemName.ts';
import { listShippingMethodIssues } from './listShippingMethodIssues.ts';

export function listCheckoutIssues(cart: Cart): CheckoutIssue[] {
  return [
    ...cart.issues.map((issue: CartIssue): CheckoutIssue =>
      buildCartIssue(issue, cart.countryCode),
    ),
    ...cart.items.flatMap((item: CartItem): CheckoutIssue[] =>
      item.issues.map((issue: CartItemIssue): CheckoutIssue =>
        buildItemIssue(issue, item),
      ),
    ),
    ...listShippingMethodIssues(cart),
  ];
}

function buildCartIssue(issue: CartIssue, countryCode: string): CheckoutIssue {
  const cartPageMessage: string | undefined = describeCartIssue(
    issue,
    countryCode,
  );

  return cartPageMessage === undefined
    ? {
        message: 'This cart has no shipping address.',
        place: 'address',
        subject: undefined,
      }
    : { message: cartPageMessage, place: 'cart', subject: undefined };
}

function buildItemIssue(issue: CartItemIssue, item: CartItem): CheckoutIssue {
  const subject: string = buildCartItemName(item);
  const cartPageMessage: string | undefined = describeCartItemIssue(issue);

  return cartPageMessage === undefined
    ? {
        message: 'Choose how this is sent.',
        place: 'delivery',
        subject,
      }
    : { message: cartPageMessage, place: 'cart', subject };
}
