import { type CheckoutFailureCode } from './CheckoutFailureCode.ts';

export interface CheckoutFormState {
  failureCode: CheckoutFailureCode | undefined;
}
