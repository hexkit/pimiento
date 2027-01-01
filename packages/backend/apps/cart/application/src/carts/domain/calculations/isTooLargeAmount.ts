import { type MoneyAmount } from '../models/MoneyAmount.js';

/** The largest value the HTTP API can carry. */
const MAXIMUM_AMOUNT_VALUE: bigint = BigInt(Number.MAX_SAFE_INTEGER);

export function isTooLargeAmount(amount: MoneyAmount | null): boolean {
  return amount !== null && amount.value > MAXIMUM_AMOUNT_VALUE;
}
