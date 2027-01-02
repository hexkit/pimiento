import {
  type Cart,
  type CartShippingMethod,
  type CartShippingMethodIssue,
} from '@pimiento/backend-http';

import { type CheckoutIssue } from '../models/CheckoutIssue.ts';

const ISSUE_MESSAGES: Readonly<Record<CartShippingMethodIssue, string>> = {
  'price-not-found':
    'It has no price in the currency of your cart. Choose another one.',
  'shipping-address-not-covered':
    'It does not reach this address. Choose another one.',
  'shipping-option-not-found':
    'The store no longer offers it. Choose another one.',
  'shipping-profile-not-used':
    'No item needs it any more. It is removed when you continue.',
};

/** One for each shipping method, because a method that no item needs has nothing else to fix. */
export function listShippingMethodIssues({
  shippingMethods,
}: Cart): CheckoutIssue[] {
  return shippingMethods.flatMap(
    ({ issues, name }: CartShippingMethod): CheckoutIssue | CheckoutIssue[] => {
      const issue: CartShippingMethodIssue | undefined = issues.includes(
        'shipping-profile-not-used',
      )
        ? 'shipping-profile-not-used'
        : issues[0];

      return issue === undefined
        ? []
        : { message: ISSUE_MESSAGES[issue], place: 'delivery', subject: name };
    },
  );
}
