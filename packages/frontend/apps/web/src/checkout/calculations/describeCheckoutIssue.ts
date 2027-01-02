import { type CheckoutIssue } from '../models/CheckoutIssue.ts';

export function describeCheckoutIssue({
  message,
  subject,
}: CheckoutIssue): string {
  return subject === undefined ? message : `“${subject}”: ${message}`;
}
