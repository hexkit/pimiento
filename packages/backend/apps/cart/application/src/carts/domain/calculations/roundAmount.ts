import { type MoneyAmount } from '../models/MoneyAmount.js';
import { scaleAmountValue } from './scaleAmountValue.js';

const DECIMAL_BASE: bigint = 10n;
const HALF_DIVISOR: bigint = 2n;

/** Rounds halves up. An amount is never negative. */
export function roundAmount(
  amount: MoneyAmount,
  decimals: number,
): MoneyAmount {
  if (amount.decimals <= decimals) {
    return { decimals, value: scaleAmountValue(amount, decimals) };
  }

  const divisor: bigint = DECIMAL_BASE ** BigInt(amount.decimals - decimals);

  return {
    decimals,
    value: (amount.value + divisor / HALF_DIVISOR) / divisor,
  };
}
