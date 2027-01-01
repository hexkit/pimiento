import { MAXIMUM_CART_ITEM_QUANTITY } from '../data/cartLimits.js';

const MINIMUM_CART_ITEM_QUANTITY: number = 1;

export function isValidCartItemQuantity(quantity: number): boolean {
  return (
    Number.isSafeInteger(quantity) &&
    quantity >= MINIMUM_CART_ITEM_QUANTITY &&
    quantity <= MAXIMUM_CART_ITEM_QUANTITY
  );
}
