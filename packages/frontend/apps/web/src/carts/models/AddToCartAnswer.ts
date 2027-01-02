import { type CartAdditionOutcome } from './CartAdditionOutcome.ts';

/** When nobody is signed in, the item waits for the sign-in. */
export type AddToCartAnswer = CartAdditionOutcome | { status: 'signed-out' };
