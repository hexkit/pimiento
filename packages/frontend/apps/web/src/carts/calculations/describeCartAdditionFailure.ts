import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { MAXIMUM_PENDING_CART_ITEMS } from '../models/cartLimits.ts';

export function describeCartAdditionFailure(
  code: CartAdditionFailureCode,
  itemName: string,
): string {
  const notAddedMessage: string = `${startWithCapital(itemName)} was not added to your cart.`;

  switch (code) {
    case 'addition-in-doubt':
      return `We could not tell whether ${itemName} was added. Look at your cart before you try again.`;
    case 'item-no-longer-waiting':
      return 'An item you chose no longer waits to be added. Check whether it is in your cart.';
    case 'product-variant-not-found':
      return `${notAddedMessage} The store no longer sells it.`;
    case 'too-many-waiting-items':
      return `${notAddedMessage} Sign in first: ${MAXIMUM_PENDING_CART_ITEMS.toString()} items already wait until you do.`;
    default:
      return `${notAddedMessage} ${describeHttpApiFailure(code)}`;
  }
}

function startWithCapital(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}
