import { type MoneyAmount } from '../models/MoneyAmount.js';

const DECIMAL_BASE: bigint = 10n;

/** The value of an amount written with as many decimals as it has, or more. */
export function scaleAmountValue(
  amount: MoneyAmount,
  decimals: number,
): bigint {
  return amount.value * DECIMAL_BASE ** BigInt(decimals - amount.decimals);
}
