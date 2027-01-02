import { type CartAdditionFailureCode } from './CartAdditionFailureCode.ts';
import { type CartCountryQuestion } from './CartCountryQuestion.ts';

export type CartAdditionOutcome =
  | { status: 'added' }
  | { status: 'already-claimed' }
  | { failureCode: CartAdditionFailureCode; status: 'failed' }
  | { question: CartCountryQuestion; status: 'question' };
