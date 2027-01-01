import { type MoneyAmount } from '../models/MoneyAmount.js';
import { scaleAmountValue } from './scaleAmountValue.js';

export function compareAmounts(
  amount: MoneyAmount,
  otherAmount: MoneyAmount,
): number {
  const decimals: number = Math.max(amount.decimals, otherAmount.decimals);
  const value: bigint = scaleAmountValue(amount, decimals);
  const otherValue: bigint = scaleAmountValue(otherAmount, decimals);

  if (value === otherValue) {
    return 0;
  }

  return value < otherValue ? -1 : 1;
}
