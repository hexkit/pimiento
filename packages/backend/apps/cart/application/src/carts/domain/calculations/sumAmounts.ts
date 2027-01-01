import { type MoneyAmount } from '../models/MoneyAmount.js';

/** Adds amounts that have the same decimals. An unknown one makes the sum unknown. */
export function sumAmounts(
  amounts: readonly (MoneyAmount | null)[],
  decimals: number,
): MoneyAmount | null {
  let value: bigint = 0n;

  for (const amount of amounts) {
    if (amount === null) {
      return null;
    }

    value += amount.value;
  }

  return { decimals, value };
}
