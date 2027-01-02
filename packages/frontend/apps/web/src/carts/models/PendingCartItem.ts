import { type CartItemChoice } from './CartItemChoice.ts';

/** A choice that waits for the shopper to sign in or to answer. It is claimed once. */
export interface PendingCartItem extends CartItemChoice {
  id: string;
}
