import { type CartItemToAdd } from './CartItemToAdd.js';

export interface CartItemsToAdd {
  readonly cartId: string;
  readonly expectedCountryCode?: string | undefined;
  readonly items: readonly Omit<CartItemToAdd, 'id'>[];
  readonly userId: string;
}
