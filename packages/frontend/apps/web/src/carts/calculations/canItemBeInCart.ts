import { type CartAdditionOutcome } from '../models/CartAdditionOutcome.ts';

export function canItemBeInCart(outcome: CartAdditionOutcome): boolean {
  return (
    outcome.status === 'added' ||
    (outcome.status === 'failed' && outcome.failureCode === 'addition-in-doubt')
  );
}
