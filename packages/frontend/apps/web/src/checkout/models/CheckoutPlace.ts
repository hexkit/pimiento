import { type CheckoutStep } from './CheckoutStep.ts';

/** Where a shopper can fix an issue. */
export type CheckoutPlace = CheckoutStep | 'cart';
