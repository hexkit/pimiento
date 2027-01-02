import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { describeCartAdditionFailure } from './describeCartAdditionFailure.ts';

/** For the cart page, which cannot show the product of an item that is gone. */
export function describeLostCartItem(code: CartAdditionFailureCode): string {
  switch (code) {
    case 'addition-in-doubt':
      return 'We could not tell whether an item you chose was added. Check whether it is in your cart.';
    case 'item-no-longer-waiting':
      return describeCartAdditionFailure(code, 'an item you chose');
    default:
      return 'An item you chose was not added to your cart. The store no longer sells it.';
  }
}
