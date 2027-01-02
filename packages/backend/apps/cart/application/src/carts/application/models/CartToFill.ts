import { type CartOwnership } from './CartOwnership.js';

export interface CartToFill extends CartOwnership {
  /** The items are refused when the cart is for another country. */
  readonly expectedCountryCode?: string | undefined;
}
