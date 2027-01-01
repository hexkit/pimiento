import { type CartItemToAdd } from './CartItemToAdd.js';

export interface CartItemsToAdd {
  readonly cartId: string;
  readonly items: readonly Omit<CartItemToAdd, 'id'>[];
  readonly userId: string;
}
