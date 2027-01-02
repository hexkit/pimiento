import { type CheckoutStep } from './CheckoutStep.ts';

export interface CheckoutIssue {
  message: string;
  /** Where it can be fixed. */
  place: CheckoutStep | 'cart';
  /** The item or the shipping method it is about. */
  subject: string | undefined;
}
