import { type CheckoutStep } from './CheckoutStep.ts';

/** `items` comes before the others while the cart has an item that cannot be bought. */
export type CheckoutSection = CheckoutStep | 'items' | 'review';
