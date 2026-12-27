import { type Decimal } from '../models/Decimal.js';

const DECIMAL_BASE: bigint = 10n;

export function compareDecimals(first: Decimal, second: Decimal): number {
  const difference: bigint =
    first.value * DECIMAL_BASE ** BigInt(second.decimals) -
    second.value * DECIMAL_BASE ** BigInt(first.decimals);

  if (difference === 0n) {
    return 0;
  }

  return difference < 0n ? -1 : 1;
}
