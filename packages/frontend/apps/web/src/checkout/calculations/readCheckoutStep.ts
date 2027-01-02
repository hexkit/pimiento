import { type CheckoutStep } from '../models/CheckoutStep.ts';

export function readCheckoutStep(
  value: string | string[] | undefined,
): CheckoutStep | undefined {
  return value === 'address' || value === 'delivery' ? value : undefined;
}
