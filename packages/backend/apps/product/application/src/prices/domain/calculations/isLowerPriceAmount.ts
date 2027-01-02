import { type PriceAmount } from '../models/PriceAmount.js';

const DECIMAL_BASE: bigint = 10n;

export function isLowerPriceAmount(
  amount: PriceAmount,
  otherAmount: PriceAmount,
): boolean {
  return (
    amount.value * DECIMAL_BASE ** BigInt(otherAmount.decimals) <
    otherAmount.value * DECIMAL_BASE ** BigInt(amount.decimals)
  );
}
