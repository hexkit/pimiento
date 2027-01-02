import { type CheckoutPlace } from './CheckoutPlace.ts';

export interface CheckoutIssue {
  message: string;
  /** `undefined` when only the store can fix it. */
  place: CheckoutPlace | undefined;
  /** The item or the shipping method it is about. */
  subject: string | undefined;
}
